// Central SPDX licence validator and REUSE .license sidecar checker (company/238).
// Receives the shared yaml 2.9.1 front-matter parser via opts.parseFrontMatter with no sibling-module imports; reads pinned SPDX data from delivery/spdx-licenses.json.
import { readFileSync } from 'node:fs';

const SPDX_DATA = JSON.parse(
  readFileSync(new URL('./spdx-licenses.json', import.meta.url), 'utf8'),
);

export const SPDX_SOURCE = SPDX_DATA.source;
export const SPDX_VERSION = SPDX_DATA.version;

const SPDX_IDS = new Set(SPDX_DATA.licenses);
const SPDX_BY_LOWER = new Map();
for (const id of SPDX_DATA.licenses) {
  const key = id.toLowerCase();
  if (!SPDX_BY_LOWER.has(key)) SPDX_BY_LOWER.set(key, id);
}

const CUSTOM_LICENSE_REF_RE = /^LicenseRef-[A-Za-z0-9.-]+$/;

export function validateSpdxIdentifier(raw) {
  if (typeof raw !== 'string') {
    return {
      ok: false,
      message: 'Licence value must be a single SPDX identifier string, not a non-string value.',
    };
  }
  if (raw.length === 0) {
    return {
      ok: false,
      message: 'Licence value is empty; provide an exact SPDX short identifier or LicenseRef-<id>.',
    };
  }
  if (raw !== raw.trim()) {
    return {
      ok: false,
      message: `Licence value ${JSON.stringify(raw)} has leading or trailing whitespace; provide an exact SPDX short identifier or LicenseRef-<id>.`,
    };
  }
  if (/\s/.test(raw)) {
    return {
      ok: false,
      message: `Licence value ${JSON.stringify(raw)} contains whitespace; provide a single exact SPDX short identifier or LicenseRef-<id>.`,
    };
  }
  if (raw === 'NOASSERTION' || raw === 'NONE') {
    return {
      ok: false,
      message: `Licence value "${raw}" is not allowed; omit the field instead of recording "${raw}".`,
    };
  }
  if (SPDX_IDS.has(raw)) {
    return { ok: true, kind: 'spdx', value: raw };
  }
  if (CUSTOM_LICENSE_REF_RE.test(raw)) {
    return { ok: true, kind: 'custom', value: raw };
  }
  if (raw === 'LicenseRef-') {
    return {
      ok: false,
      message: 'Custom licence identifier "LicenseRef-" is missing its name; use LicenseRef-<id> with letters, digits, dots, or hyphens.',
    };
  }
  const canonical = SPDX_BY_LOWER.get(raw.toLowerCase());
  if (canonical) {
    return {
      ok: false,
      message: `Unknown licence identifier "${raw}" (wrong casing); did you mean "${canonical}"? SPDX identifiers are case-sensitive.`,
    };
  }
  return {
    ok: false,
    message: `Unknown licence identifier "${raw}". Use an exact SPDX ${SPDX_VERSION} short identifier or a custom LicenseRef-<id>.`,
  };
}

export function checkMarkdownLicense(rel, text, opts = {}) {
  if (typeof text !== 'string') return [];
  if (typeof opts.parseFrontMatter !== 'function') {
    throw new TypeError('checkMarkdownLicense requires a parseFrontMatter function in opts.');
  }
  const fm = opts.parseFrontMatter(text, { toolsDir: opts.toolsDir, allowDocumentEnd: true });
  if (!fm.hasFm || fm.unclosed) return [];

  if (fm.errors.length > 0) {
    return fm.errors.map(err => ({
      path: rel,
      line: err.line,
      message: err.message,
    }));
  }

  if (!fm.document || !fm.yaml.isMap(fm.document.contents)) {
    return [];
  }

  const pair = fm.document.contents.items.find(
    item => fm.yaml.isScalar(item.key) && item.key.value === 'license',
  );
  if (!pair) return [];

  const keyLine = Array.isArray(pair.key.range)
    ? fm.lineCounter.linePos(pair.key.range[0]).line + 1
    : 2;

  const valueNode = pair.value;
  if (!valueNode || (fm.yaml.isScalar(valueNode) && (valueNode.value === null || valueNode.value === undefined))) {
    return [{
      path: rel,
      line: keyLine,
      message: 'Front-matter license field is empty; provide a single SPDX identifier or omit the field.',
    }];
  }

  if (fm.yaml.isSeq(valueNode) || fm.yaml.isMap(valueNode)) {
    return [{
      path: rel,
      line: keyLine,
      message: 'Front-matter license field must be a single SPDX identifier string, not a list or mapping.',
    }];
  }

  if (!fm.yaml.isScalar(valueNode)) {
    return [{
      path: rel,
      line: keyLine,
      message: 'Front-matter license field must be a single SPDX identifier string.',
    }];
  }

  if (valueNode.type === 'BLOCK_LITERAL' || valueNode.type === 'BLOCK_FOLDED') {
    return [{
      path: rel,
      line: keyLine,
      message: 'Front-matter license field must be a single SPDX identifier string, not a block scalar.',
    }];
  }

  if (typeof valueNode.value !== 'string') {
    return [{
      path: rel,
      line: keyLine,
      message: 'Licence value must be a single SPDX identifier string, not a non-string value.',
    }];
  }

  if (valueNode.value.length === 0) {
    return [{
      path: rel,
      line: keyLine,
      message: 'Front-matter license field is empty; provide a single SPDX identifier or omit the field.',
    }];
  }

  const res = validateSpdxIdentifier(valueNode.value);
  if (!res.ok) {
    return [{ path: rel, line: keyLine, message: res.message }];
  }

  return [];
}

const SIDECAR_ID_RE = /^\s*(?:#\s*)?SPDX-License-Identifier:\s*(.*)$/;

export function checkLicenseSidecar(rel, text, targetExists) {
  const diagnostics = [];
  if (!targetExists) {
    diagnostics.push({
      path: rel,
      line: 1,
      message: 'Orphan licence sidecar: sibling target file is missing.',
    });
  }
  if (typeof text !== 'string' || text.includes('\0') || !text.trim()) {
    diagnostics.push({
      path: rel,
      line: 1,
      message: 'Licence sidecar must be non-empty UTF-8 text.',
    });
    return diagnostics;
  }

  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const match = SIDECAR_ID_RE.exec(lines[i]);
    if (!match) continue;
    const lineNo = i + 1;
    const value = match[1].trimEnd();
    if (value.length === 0) {
      diagnostics.push({
        path: rel,
        line: lineNo,
        message: 'SPDX-License-Identifier is empty; provide an exact SPDX short identifier or LicenseRef-<id>.',
      });
      continue;
    }
    const res = validateSpdxIdentifier(value);
    if (!res.ok) {
      diagnostics.push({ path: rel, line: lineNo, message: res.message });
    }
  }

  return diagnostics;
}
