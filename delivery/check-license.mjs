// Central SPDX licence validator and REUSE .license sidecar checker (company/238).
// Pure Node built-ins only; reads pinned SPDX data from delivery/spdx-licenses.json.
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

function parseQuotedScalar(raw, quote) {
  let value = '';
  let i = 1;
  while (i < raw.length) {
    const ch = raw[i];
    if (quote === "'") {
      if (ch === "'") {
        if (raw[i + 1] === "'") {
          value += "'";
          i += 2;
          continue;
        }
        const rest = raw.slice(i + 1);
        if (!/^(?:[ \t]*|[ \t]+#.*)$/.test(rest)) {
          return { ok: false, message: 'Unexpected trailing text after the closing single quote in license.' };
        }
        return { ok: true, value };
      }
      value += ch;
      i += 1;
    } else {
      if (ch === '\\') {
        if (i + 1 >= raw.length) {
          return { ok: false, message: 'The license value has an unclosed double quote.' };
        }
        const esc = raw[i + 1];
        if (esc === 'n') value += '\n';
        else if (esc === 'r') value += '\r';
        else if (esc === 't') value += '\t';
        else if (esc === '0') value += '\0';
        else value += esc;
        i += 2;
        continue;
      }
      if (ch === '"') {
        const rest = raw.slice(i + 1);
        if (!/^(?:[ \t]*|[ \t]+#.*)$/.test(rest)) {
          return { ok: false, message: 'Unexpected trailing text after the closing double quote in license.' };
        }
        return { ok: true, value };
      }
      value += ch;
      i += 1;
    }
  }
  const label = quote === "'" ? 'single' : 'double';
  return { ok: false, message: `The license value has an unclosed ${label} quote.` };
}

function parseYamlLicenseScalar(rawAfterColon) {
  const trimmedStart = rawAfterColon.replace(/^[ \t]+/, '');
  if (trimmedStart.length === 0 || trimmedStart.startsWith('#')) {
    return { ok: false, empty: true, message: 'Front-matter license field is empty; provide a single SPDX identifier or omit the field.' };
  }
  if (trimmedStart[0] === "'" || trimmedStart[0] === '"') {
    return parseQuotedScalar(trimmedStart, trimmedStart[0]);
  }
  const unquoted = trimmedStart.replace(/[ \t]+#.*$/, '').trimEnd();
  if (unquoted.length === 0) {
    return { ok: false, empty: true, message: 'Front-matter license field is empty; provide a single SPDX identifier or omit the field.' };
  }
  if (unquoted.startsWith('[') || unquoted.startsWith('{') || unquoted === '-' || unquoted.startsWith('- ')) {
    return {
      ok: false,
      message: 'Front-matter license field must be a single SPDX identifier string, not a list or mapping.',
    };
  }
  if (/^[|>][+-]?\d*$/.test(unquoted)) {
    return {
      ok: false,
      message: 'Front-matter license field must be a single SPDX identifier string, not a block scalar.',
    };
  }
  return { ok: true, value: unquoted };
}

export function checkMarkdownLicense(rel, text) {
  if (typeof text !== 'string') return [];
  const norm = text.replace(/^\uFEFF/, '');
  const lines = norm.split(/\r?\n/);
  if (!/^---[ \t]*$/.test(lines[0] ?? '')) return [];

  const end = lines.findIndex((line, i) => i > 0 && /^(?:---|\.\.\.)[ \t]*$/.test(line));
  if (end === -1) return [];

  const diagnostics = [];
  let seen = false;

  for (let i = 1; i < end; i += 1) {
    const line = lines[i];
    const lineNo = i + 1;
    const match = /^license[ \t]*:(.*)$/.exec(line);
    if (!match) continue;

    if (seen) {
      diagnostics.push({
        path: rel,
        line: lineNo,
        message: 'Duplicate license key in front matter; only one license field is allowed.',
      });
      continue;
    }
    seen = true;

    const rawAfterColon = match[1];
    const parsed = parseYamlLicenseScalar(rawAfterColon);

    // Inspect the next non-blank, non-comment line to catch block/list/mapping continuations.
    let nextNonEmpty = '';
    for (let j = i + 1; j < end; j += 1) {
      const candidate = lines[j];
      if (!candidate.trim() || /^[ \t]*#/.test(candidate)) continue;
      nextNonEmpty = candidate;
      break;
    }
    const hasContinuation = /^[ \t]+/.test(nextNonEmpty) || /^-[ \t]*(?:$|[^-])/.test(nextNonEmpty);

    if (!parsed.ok) {
      if (parsed.empty && hasContinuation) {
        diagnostics.push({
          path: rel,
          line: lineNo,
          message: 'Front-matter license field must be a single SPDX identifier string, not a list, mapping, or block value.',
        });
      } else {
        diagnostics.push({ path: rel, line: lineNo, message: parsed.message });
      }
      continue;
    }

    if (hasContinuation) {
      diagnostics.push({
        path: rel,
        line: lineNo,
        message: 'Front-matter license field must be a single SPDX identifier string without continuation lines.',
      });
      continue;
    }

    const res = validateSpdxIdentifier(parsed.value);
    if (!res.ok) {
      diagnostics.push({ path: rel, line: lineNo, message: res.message });
    }
  }

  return diagnostics;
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
