#!/usr/bin/env node
// Template compliance runner for PRs (#553 decision 1b; hardened per #554 review / dispatch 1195).
// Wraps existing OPERA checkers verbatim (zero duplicate validation parsers, zero artistic judgement):
//   - playmaking/opera/skills/khai-playwright/scripts/check-object.ts (headings, metadata, templates)
//   - playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts (owner, links, loans, sourcebook)
//   - optional: playmaking/opera/shared/lang-check/lang-check.mjs (structural mode only; never --gate-detection)
// Coverage limits (tracked separately; not yet checked here):
//   - Director Promptbook chapter contents (HACKS-structured docs are recognized as authoritative non-P docs)
//   - House/Playhouse repertoire.md templates
//   - Plain Markdown body links (navigation only under #512 v3)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import { parseArgs } from 'node:util';
const licenseModuleUrl = new URL('./check-license.mjs', import.meta.url);
const spdxDataUrl = new URL('./spdx-licenses.json', import.meta.url);
const licenseMissingReason =
  'Licence check skipped: delivery/check-license.mjs or delivery/spdx-licenses.json was not unpacked alongside check-templates.mjs (older Rehearsal workflow).';
const licenseModule = (existsSync(licenseModuleUrl) && existsSync(spdxDataUrl))
  ? await import(licenseModuleUrl.href)
  : null;

const P_TYPES = new Set(['persona', 'place', 'piece', 'plot', 'plan', 'play', 'position', 'process', 'pitch']);
const P_FOLDERS = new Set([
  'persona', 'personas', 'place', 'places', 'piece', 'pieces', 'plot', 'plots',
  'plan', 'plans', 'position', 'positions', 'process', 'processes', 'pitch', 'pitches',
]);
const P_ENTRY_FILES = new Set(['play.md', 'house.md', 'playhouse.md']);
const P_COLLECTIONS = new Set(['patterns', 'plays', 'houses', 'playhouses', 'company']);
const NON_P_COLLECTIONS = new Set(['productions', 'performances', 'publications']);
const ACTIVE_COLLECTIONS = new Set([...P_COLLECTIONS, ...NON_P_COLLECTIONS]);
const SKIP_PREFIXES = ['delivery/', '.github/', '.kaal/', 'kaal/', 'playmaking/'];
const LORE_HEADINGS = ['line-of-work', 'origin', 'restrictions', 'encoding'];
const HACKS_HEADINGS = ['human', 'agent', 'collaboration', 'knowledge', 'system'];
const NODE_TS_ARGS = Number(process.versions.node.split('.')[0]) < 24 ? ['--experimental-strip-types'] : [];

const globToRegExp = pattern => {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const body = escaped.replaceAll('**', '\0').replaceAll('*', '[^/]*').replaceAll('\0', '.*');
  return new RegExp(`^${body}$`);
};

const escapeRegExp = str => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function readUnitsConfig(registryPath) {
  const data = JSON.parse(readFileSync(registryPath, 'utf8'));
  const patterns = (data.historicalEvidence ?? []).map(globToRegExp);
  const depths = {};
  for (const [k, v] of Object.entries(data.collections ?? {})) {
    if (typeof v === 'number') depths[k] = v;
  }
  return { patterns, depths };
}

function isHistorical(rel, patterns) {
  return patterns.some(re => re.test(rel));
}

function unitRootOf(rel, depths = {}) {
  const parts = rel.split('/');
  const col = parts[0];
  // company/ is one unit by itself, also before the registry names it.
  const d = depths[col] ?? (col === 'company' ? 0 : col === 'performances' || col === 'publications' ? 2 : 1);
  return parts.length > d + 1 ? parts.slice(0, d + 1).join('/') : null;
}

function headingSlug(raw) {
  return raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function hasOrderedHeadings(slugs, expected) {
  let prev = -1;
  for (const target of expected) {
    const idx = slugs.findIndex((slug, i) => i > prev && slug === target);
    if (idx === -1) return false;
    prev = idx;
  }
  return true;
}

function extractHeadings(body) {
  const h1List = [];
  const h2Slugs = [];
  let fence = null;
  for (const line of body.split(/\r?\n/)) {
    const fm = /^([`~]{3,})/.exec(line);
    if (fm) {
      if (!fence) fence = fm[1][0];
      else if (line.trimStart().startsWith(fence.repeat(3))) fence = null;
      continue;
    }
    if (fence) continue;
    const h = /^(#{1,2})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/.exec(line);
    if (!h) continue;
    if (h[1].length === 1) h1List.push(h[2].trim());
    else h2Slugs.push(headingSlug(h[2]));
  }
  return { h1List, h2Slugs };
}

function parseDocMeta(text) {
  const norm = text.replace(/^\uFEFF/, '');
  const lines = norm.split(/\r?\n/);
  let hasFm = false;
  let malformed = false;
  let fmBody = '';
  let body = norm;
  let hasType = false;
  let type;
  let hasLore = false;
  let hasRelations = false;
  let title;

  if (/^---[ \t]*$/.test(lines[0] ?? '')) {
    hasFm = true;
    const end = lines.findIndex((line, i) => i > 0 && /^---[ \t]*$/.test(line));
    if (end === -1) {
      return {
        hasFm: true, malformed: true, fmBody: lines.slice(1).join('\n'), body: '',
        hasType: false, type: undefined, hasLore: false, hasRelations: false, title: undefined,
        h1List: [], h2Slugs: [],
      };
    }
    const fmLines = lines.slice(1, end);
    fmBody = fmLines.join('\n');
    body = lines.slice(end + 1).join('\n');
    for (const line of fmLines) {
      if (/^\t/.test(line)) {
        malformed = true;
        continue;
      }
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const typeMatch = /^type[ \t]*:[ \t]*(.*?)[ \t]*$/.exec(line);
      if (typeMatch) {
        hasType = true;
        type = typeMatch[1].replace(/^["']|["']$/g, '').trim();
        continue;
      }
      if (/^lore[ \t]*:/.test(line)) {
        hasLore = true;
        continue;
      }
      if (/^(?:owner|kind|uses|lenders|source)[ \t]*:/.test(line)) {
        hasRelations = true;
        continue;
      }
      const titleMatch = /^title[ \t]*:[ \t]*(.*?)[ \t]*$/.exec(line);
      if (titleMatch) {
        title = titleMatch[1].replace(/^["']|["']$/g, '').trim();
        continue;
      }
      if (!/^[ \t]/.test(line) && !/^-[ \t]/.test(line) && !/^\.\.\.[ \t]*$/.test(line) && !line.includes(':')) {
        malformed = true;
      }
    }
  }

  const { h1List, h2Slugs } = extractHeadings(body);
  return { hasFm, malformed, fmBody, body, hasType, type, hasLore, hasRelations, title, h1List, h2Slugs };
}

export function classifyPath(rel, text, evidencePatterns, opts = {}) {
  if (!rel.endsWith('.md')) return { check: false, reason: 'not-markdown' };
  if (SKIP_PREFIXES.some(p => rel.startsWith(p))) return { check: false, reason: 'non-solution' };
  const parts = rel.split('/');
  const col = parts[0];
  if (parts.length < 2 || !ACTIVE_COLLECTIONS.has(col)) return { check: false, reason: 'outside-active-collections' };
  if (parts.includes('commissions')) return { check: false, reason: 'commission-doc' };
  // The letters of the Company are correspondence. delivery/check.mjs reads them, on the route post/.
  if (rel.startsWith('company/post/')) return { check: false, reason: 'company-post' };
  // A meeting is the record of one question settled by several seats. delivery/check.mjs reads it, on the route meeting/.
  if (rel.startsWith('company/meetings/')) return { check: false, reason: 'company-meeting' };
  // So is the register, line by line, on the route register/.
  if (rel.startsWith('company/register/')) return { check: false, reason: 'company-register' };
  if (isHistorical(rel, evidencePatterns)) return { check: false, reason: 'historical-evidence' };

  const depths = opts.depths ?? {};
  const base = parts.at(-1).toLowerCase();
  const meta = parseDocMeta(text);
  const unit = unitRootOf(rel, depths);

  // Explicit P-file authority (any active collection, any folder, any filename).
  if (meta.hasType) {
    return P_TYPES.has(meta.type)
      ? { check: true, reason: `front-matter-type:${meta.type}`, type: meta.type, hasRelations: meta.hasRelations }
      : { check: true, reason: `invalid-type:${meta.type}`, type: meta.type, hasRelations: meta.hasRelations };
  }
  if (opts.wasPFile) {
    return { check: true, reason: 'prior-p-file-missing-type', type: undefined, hasRelations: meta.hasRelations };
  }

  // Authoritative Sourcebook (LORE contract, matching lore-index.ts — never by filename alone).
  if (meta.hasLore || (!meta.malformed && hasOrderedHeadings(meta.h2Slugs, LORE_HEADINGS))) {
    return {
      check: false,
      isSourcebook: true,
      reason: meta.hasLore ? 'authoritative-sourcebook' : 'authoritative-sourcebook-legacy',
      hasRelations: meta.hasRelations,
    };
  }

  // Malformed front matter fails closed in all active collections at any path.
  if (meta.malformed) {
    return { check: true, reason: 'malformed-front-matter', type: undefined, hasRelations: meta.hasRelations };
  }

  // Collection-root documentation (e.g. plays/README.md, patterns/README.md).
  if (unit === null) {
    return { check: false, reason: 'collection-root-doc', hasRelations: meta.hasRelations };
  }

  // Authoritative Director Promptbook (HACKS five chapters in order).
  if (hasOrderedHeadings(meta.h2Slugs, HACKS_HEADINGS)) {
    return { check: false, isPromptbook: true, reason: 'authoritative-promptbook', hasRelations: meta.hasRelations };
  }

  const unitDepth = depths[col] ?? 1;

  // The doors of a unit: README.md for people and AGENTS.md for agents, at the unit root alone. A door declares nothing in front matter.
  if (['patterns', 'plays', 'playhouses'].includes(col) && parts.length === unitDepth + 2 &&
      ['README.md', 'AGENTS.md'].includes(parts.at(-1)) && !meta.hasFm && meta.h1List.length > 0) {
    return { check: false, reason: 'door', hasRelations: false };
  }

  // Authoritative House/Playhouse Repertoire at exact unit root.
  if (
    (col === 'houses' || col === 'playhouses') &&
    parts.length === unitDepth + 2 &&
    base === 'repertoire.md' &&
    (meta.h1List.some(h => /\brepertoire\b/i.test(h)) ||
      meta.h2Slugs.includes('repertoire') ||
      Boolean(meta.title && /\brepertoire\b/i.test(meta.title)))
  ) {
    return { check: false, isRepertoire: true, reason: 'authoritative-repertoire', hasRelations: meta.hasRelations };
  }

  // The overview of a Company: company/README.md at the root, and the same in each Playhouse. It may name its casting under uses and lenders, which the lore check reads.
  if (/^(?:playhouses\/[^/]+\/)?company\/README\.md$/.test(rel) && meta.h1List.length > 0 && !/^(?:owner|kind|source)[ \t]*:/m.test(meta.fmBody)) {
    return { check: false, reason: 'authoritative-company-overview', hasRelations: meta.hasRelations };
  }

  // Non-Playwright collections (productions/, performances/, publications/).
  if (NON_P_COLLECTIONS.has(col)) {
    if (P_ENTRY_FILES.has(base) || parts.slice(1, -1).some(seg => P_FOLDERS.has(seg.toLowerCase()))) {
      return { check: true, reason: 'p-path-in-non-p-collection', type: undefined, hasRelations: meta.hasRelations };
    }
    return { check: false, reason: 'non-p-collection-doc', hasRelations: meta.hasRelations };
  }

  // Default inside Playwright-authored units (patterns/, plays/, houses/, playhouses/, company/): fail closed.
  return { check: true, reason: 'authored-unit-p-file-default', type: undefined, hasRelations: meta.hasRelations };
}

function git(repo, args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function readBlobAt(repo, revision, rel) {
  try {
    return execFileSync('git', ['cat-file', '-p', `${revision}:${rel}`], {
      cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

function listDiffEntries(repo, base, head) {
  const out = git(repo, ['diff', '--name-status', '-M', '-C', '-z', base, head]);
  const tokens = out.split('\0').filter(Boolean);
  const entries = [];
  for (let i = 0; i < tokens.length; ) {
    const status = tokens[i++];
    const code = status[0];
    if (code === 'R' || code === 'C') {
      entries.push({ status: code, oldPath: tokens[i++], newPath: tokens[i++] });
    } else if (code === 'D') {
      entries.push({ status: 'D', oldPath: tokens[i++], newPath: null });
    } else if (code === 'A') {
      entries.push({ status: 'A', oldPath: null, newPath: tokens[i++] });
    } else {
      const path = tokens[i++];
      entries.push({ status: code, oldPath: path, newPath: path });
    }
  }
  return entries;
}

function listAll(repo, revision) {
  return git(repo, ['ls-tree', '-r', '-z', '--name-only', revision]).split('\0').filter(Boolean);
}

function hasTopDir(repo, revision, name) {
  const out = git(repo, ['ls-tree', '--name-only', revision, name]).trim();
  return out === name;
}

function isActiveUnitDoc(rel, evidencePatterns) {
  if (!rel.endsWith('.md')) return false;
  if (SKIP_PREFIXES.some(p => rel.startsWith(p))) return false;
  const parts = rel.split('/');
  if (parts.length < 2 || !ACTIVE_COLLECTIONS.has(parts[0])) return false;
  if (parts.includes('commissions')) return false;
  if (isHistorical(rel, evidencePatterns)) return false;
  return true;
}

function isActiveLicensePath(rel, evidencePatterns) {
  if (SKIP_PREFIXES.some(p => rel.startsWith(p))) return false;
  const parts = rel.split('/');
  if (parts.length < 2 || !ACTIVE_COLLECTIONS.has(parts[0])) return false;
  if (parts.includes('commissions')) return false;
  if (rel.startsWith('company/post/')) return false;
  if (rel.startsWith('company/meetings/')) return false;
  if (rel.startsWith('company/register/')) return false;
  if (isHistorical(rel, evidencePatterns)) return false;
  return true;
}

function collectOutgoingUnits(text, fromRel, existingUnits, depths) {
  const out = new Set();
  const addIfUnit = candidate => {
    const normalized = posix.normalize(candidate).replace(/^\.\//, '');
    const u = unitRootOf(normalized, depths);
    if (u && existingUnits.has(u)) out.add(u);
  };
  const activeRe = /(?:^|[\s"'`(:])((?:company|patterns|plays|houses|playhouses|productions|performances|publications)\/[^\s"'`):#]+)/g;
  for (const m of text.matchAll(activeRe)) {
    let target = m[1];
    try { target = decodeURIComponent(target); } catch { /* leave raw */ }
    addIfUnit(target);
  }
  const relLinkRe = /\]\(([^)#\s]+)(?:#[^)\s]*)?\)/g;
  const fromDir = posix.dirname(fromRel);
  for (const m of text.matchAll(relLinkRe)) {
    const raw = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith('/')) continue;
    let decoded = raw;
    try { decoded = decodeURIComponent(raw); } catch { /* leave raw */ }
    if (!decoded.endsWith('.md')) continue;
    addIfUnit(posix.join(fromDir, decoded));
  }
  return out;
}

export function runTemplateCheck(opts) {
  const repo = resolve(opts.repo);
  const toolsDir = resolve(opts.toolsDir);
  const registryPath = resolve(opts.registry);
  const { patterns, depths } = readUnitsConfig(registryPath);
  const revision = opts.revision ?? git(repo, ['rev-parse', 'HEAD']).trim();
  const useDiff = Boolean(opts.base) && !opts.all;
  const entries = useDiff
    ? listDiffEntries(repo, opts.base, revision)
    : listAll(repo, revision).map(rel => ({ status: 'A', oldPath: null, newPath: rel }));

  const pFilesSet = new Set();
  const touchedUnits = new Set();
  const dependentUnits = new Set();
  const deletedPathsSet = new Set();
  const renamedPaths = [];
  const affectedPaths = new Set();
  const skippedHistorical = [];

  const allFiles = listAll(repo, revision);
  const allFilesSet = new Set(allFiles);
  let licenseRan = false;
  const licenseDiagnostics = [];
  const checkedLicensePaths = new Set();

  for (const entry of entries) {
    let oldClass = null;
    if (useDiff && entry.oldPath && entry.oldPath.endsWith('.md')) {
      const oldText = readBlobAt(repo, opts.base, entry.oldPath);
      if (oldText !== null) {
        oldClass = classifyPath(entry.oldPath, oldText, patterns, { depths });
        if (oldClass.check || oldClass.isSourcebook || oldClass.hasRelations) {
          if (entry.status === 'D') {
            deletedPathsSet.add(entry.oldPath);
            affectedPaths.add(entry.oldPath);
            const oldUnit = unitRootOf(entry.oldPath, depths);
            if (oldUnit) touchedUnits.add(oldUnit);
          } else if (entry.status === 'R') {
            affectedPaths.add(entry.oldPath);
            const oldUnit = unitRootOf(entry.oldPath, depths);
            if (oldUnit) touchedUnits.add(oldUnit);
          }
        }
      }
    }

    if (licenseModule && useDiff && (entry.status === 'D' || entry.status === 'R') && entry.oldPath && !entry.oldPath.endsWith('.license')) {
      const orphanSidecar = `${entry.oldPath}.license`;
      if (
        isActiveLicensePath(orphanSidecar, patterns) &&
        allFilesSet.has(orphanSidecar) &&
        !allFilesSet.has(entry.oldPath) &&
        !checkedLicensePaths.has(orphanSidecar)
      ) {
        checkedLicensePaths.add(orphanSidecar);
        licenseRan = true;
        const sidecarText = readBlobAt(repo, revision, orphanSidecar) ?? '';
        licenseDiagnostics.push(...licenseModule.checkLicenseSidecar(orphanSidecar, sidecarText, false));
      }
    }

    let newClass = null;
    if (entry.newPath && (entry.newPath.endsWith('.md') || entry.newPath.endsWith('.license'))) {
      const full = join(repo, ...entry.newPath.split('/'));
      const newText = existsSync(full) ? readFileSync(full, 'utf8') : readBlobAt(repo, revision, entry.newPath);
      if (newText !== null) {
        if (licenseModule && isActiveLicensePath(entry.newPath, patterns)) {
          if (entry.newPath.endsWith('.md')) {
            licenseRan = true;
            licenseDiagnostics.push(...licenseModule.checkMarkdownLicense(entry.newPath, newText));
          } else if (!checkedLicensePaths.has(entry.newPath)) {
            checkedLicensePaths.add(entry.newPath);
            licenseRan = true;
            const targetRel = entry.newPath.slice(0, -'.license'.length);
            const targetExists = targetRel.length > 0 && !targetRel.endsWith('/') && allFilesSet.has(targetRel);
            licenseDiagnostics.push(...licenseModule.checkLicenseSidecar(entry.newPath, newText, targetExists));
          }
        }
        if (entry.newPath.endsWith('.md')) {
          const wasPFile = Boolean(oldClass?.check && entry.status !== 'C');
          newClass = classifyPath(entry.newPath, newText, patterns, { depths, wasPFile });
          if (newClass.reason === 'historical-evidence') {
            skippedHistorical.push(entry.newPath);
          } else if (newClass.check || newClass.isSourcebook || newClass.hasRelations) {
            const newUnit = unitRootOf(entry.newPath, depths);
            if (newUnit) touchedUnits.add(newUnit);
            affectedPaths.add(entry.newPath);
            if (newClass.check) pFilesSet.add(entry.newPath);
          }
        }
      }
    }

    if (
      entry.status === 'R' &&
      (oldClass?.check || oldClass?.isSourcebook || oldClass?.hasRelations ||
        newClass?.check || newClass?.isSourcebook || newClass?.hasRelations)
    ) {
      renamedPaths.push({ from: entry.oldPath, to: entry.newPath });
    }
  }

  // Discover existing active units and dependent units at revision.
  const allActiveMd = allFiles.filter(rel => isActiveUnitDoc(rel, patterns));
  const existingUnits = new Set();
  for (const rel of allActiveMd) {
    const u = unitRootOf(rel, depths);
    if (u) existingUnits.add(u);
  }

  const textCache = new Map();
  const readActiveText = rel => {
    if (textCache.has(rel)) return textCache.get(rel);
    const full = join(repo, ...rel.split('/'));
    const txt = existsSync(full) ? readFileSync(full, 'utf8') : (readBlobAt(repo, revision, rel) ?? '');
    textCache.set(rel, txt);
    return txt;
  };

  if (useDiff && affectedPaths.size > 0) {
    const affectedUnits = new Set();
    const affectedLenderNames = new Set();
    for (const p of affectedPaths) {
      const u = unitRootOf(p, depths);
      if (u) {
        affectedUnits.add(u);
        const m = /^(houses|playhouses|plays)\/([^/]+)$/.exec(u);
        if (m) {
          const [, area, slug] = m;
          affectedLenderNames.add(slug);
          affectedLenderNames.add(`${slug}-${area === 'houses' ? 'house' : area === 'playhouses' ? 'playhouse' : 'play'}`);
        }
      }
    }
    const lenderPatterns = [...affectedLenderNames].map(name => ({
      fm: new RegExp(`^\\s*${escapeRegExp(name)}\\s*:`, 'm'),
      body: new RegExp(`\\bLender:\\s*${escapeRegExp(name)}\\b`),
    }));

    for (const otherRel of allActiveMd) {
      const otherUnit = unitRootOf(otherRel, depths);
      if (!otherUnit || touchedUnits.has(otherUnit) || dependentUnits.has(otherUnit)) continue;
      const otherText = readActiveText(otherRel);
      const otherDir = posix.dirname(otherRel);
      let hit = false;
      for (const p of affectedPaths) {
        const relFromOther = posix.relative(otherDir, p);
        if (
          otherText.includes(p) ||
          otherText.includes(encodeURI(p)) ||
          otherText.includes(relFromOther) ||
          otherText.includes(encodeURI(relFromOther))
        ) {
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const u of affectedUnits) {
          if (otherText.includes(`${u}/`)) {
            hit = true;
            break;
          }
        }
      }
      if (!hit && lenderPatterns.length > 0) {
        const otherMeta = parseDocMeta(otherText);
        for (const lp of lenderPatterns) {
          if ((otherMeta.hasRelations && lp.fm.test(otherMeta.fmBody)) || lp.body.test(otherText)) {
            hit = true;
            break;
          }
        }
      }
      if (hit) dependentUnits.add(otherUnit);
    }
  }

  const pFiles = [...pFilesSet].sort();
  const sortedTouched = [...touchedUnits].sort();
  const sortedDependents = [...dependentUnits].sort();
  const deletedPaths = [...deletedPathsSet].sort();

  const summary = {
    revision,
    candidates: entries.length,
    pFiles,
    touchedUnits: sortedTouched,
    dependentUnits: sortedDependents,
    deletedPaths,
    renamedPaths,
    skippedHistoricalCount: skippedHistorical.length,
    objectCheck: { ran: false, exitCode: 0 },
    loreCheck: { ran: false, exitCode: 0 },
    langCheck: { ran: false, exitCode: 0 },
    licenseCheck: licenseModule
      ? { ran: licenseRan, diagnostics: licenseDiagnostics }
      : { ran: false, skippedReason: licenseMissingReason, diagnostics: [] },
    ok: licenseDiagnostics.length === 0,
  };

  const loreSeedUnits = new Set([...touchedUnits, ...dependentUnits].filter(u => existingUnits.has(u)));
  if (pFiles.length === 0 && loreSeedUnits.size === 0) {
    return summary;
  }

  // 1. Canonical headings, metadata, template compliance (khai-playwright check-object.ts)
  if (pFiles.length > 0) {
    const checkObject = join(toolsDir, 'khai-playwright', 'scripts', 'check-object.ts');
    const absFiles = pFiles.map(rel => join(repo, ...rel.split('/')));
    const res = spawnSync(process.execPath, [...NODE_TS_ARGS, checkObject, '--', ...absFiles], {
      cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
    summary.objectCheck = { ran: true, exitCode: res.status ?? 2, stdout: res.stdout, stderr: res.stderr };
    if (res.status !== 0) summary.ok = false;
  }

  // 2. Structural relationships: owner, kind, source, uses, lenders, sourcebook schema (khai-dramaturg build-lore-index.ts)
  if (loreSeedUnits.size > 0) {
    const buildLore = join(toolsDir, 'khai-dramaturg', 'scripts', 'build-lore-index.ts');
    const scopes = new Set(loreSeedUnits);
    for (const rel of allActiveMd) {
      const u = unitRootOf(rel, depths);
      if (!u || !loreSeedUnits.has(u)) continue;
      for (const targetUnit of collectOutgoingUnits(readActiveText(rel), rel, existingUnits, depths)) {
        scopes.add(targetUnit);
      }
    }
    for (const shared of ['patterns', 'houses', 'playhouses']) {
      if (hasTopDir(repo, revision, shared)) scopes.add(shared);
    }
    const args = [...NODE_TS_ARGS, buildLore, '--repo', repo, '--revision', revision];
    for (const s of [...scopes].sort()) args.push('--scope', s);
    const res = spawnSync(process.execPath, args, {
      cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
    let diagCount = 0;
    let diags = [];
    try {
      const parsed = JSON.parse(res.stdout || '{}');
      diags = parsed.diagnostics ?? [];
      diagCount = diags.length;
    } catch { /* non-JSON error on stderr */ }
    summary.loreCheck = { ran: true, exitCode: res.status ?? 2, diagCount, diagnostics: diags, stderr: res.stderr };
    if (res.status !== 0) summary.ok = false;
  }

  // 3. Optional structural-only language check (never --gate-detection)
  if (opts.langCheck && pFiles.length > 0) {
    const langBin = join(toolsDir, 'lang-check', 'lang-check.mjs');
    const absFiles = pFiles.map(rel => join(repo, ...rel.split('/')));
    const res = spawnSync(process.execPath, [langBin, '--root', repo, ...absFiles], {
      cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
    summary.langCheck = { ran: true, exitCode: res.status ?? 2, stdout: res.stdout, stderr: res.stderr };
    if (res.status !== 0) summary.ok = false;
  }

  return summary;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values } = parseArgs({
    options: {
      repo: { type: 'string', default: '.' },
      'tools-dir': { type: 'string' },
      registry: { type: 'string' },
      base: { type: 'string' },
      revision: { type: 'string' },
      all: { type: 'boolean', default: false },
      'lang-check': { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
    },
  });
  if (!values['tools-dir'] || !values.registry) {
    console.error('usage: node check-templates.mjs --tools-dir <dir> --registry <units.json> [--repo <dir>] [--base <sha>] [--revision <sha>] [--all] [--lang-check] [--json]');
    process.exit(2);
  }
  const res = runTemplateCheck({
    repo: values.repo,
    toolsDir: values['tools-dir'],
    registry: values.registry,
    base: values.base,
    revision: values.revision,
    all: values.all,
    langCheck: values['lang-check'],
  });
  if (values.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(
      `Template compliance: ${res.pFiles.length} P-file(s), ${res.touchedUnits.length} unit(s), ` +
      `${res.dependentUnits.length} dependent unit(s), ${res.deletedPaths.length} deleted, ` +
      `${res.renamedPaths.length} renamed, ${res.skippedHistoricalCount} historical skipped`,
    );
    if (res.objectCheck.ran && res.objectCheck.exitCode !== 0) {
      console.error('--- check-object.ts ---\n' + (res.objectCheck.stderr || res.objectCheck.stdout));
    }
    if (res.loreCheck.ran && res.loreCheck.exitCode !== 0) {
      console.error(`--- build-lore-index.ts (${res.loreCheck.diagCount} diagnostics) ---`);
      for (const d of res.loreCheck.diagnostics) console.error(`${d.location ?? ''}: ${d.code}: ${d.message}`);
      if (res.loreCheck.stderr) console.error(res.loreCheck.stderr);
    }
    if (res.langCheck.ran && res.langCheck.exitCode !== 0) {
      console.error('--- lang-check.mjs ---\n' + (res.langCheck.stderr || res.langCheck.stdout));
    }
    if (res.licenseCheck.skippedReason) {
      console.log(res.licenseCheck.skippedReason);
    } else if (res.licenseCheck.ran && res.licenseCheck.diagnostics.length > 0) {
      console.error(`--- check-license.mjs (${res.licenseCheck.diagnostics.length} diagnostics) ---`);
      for (const d of res.licenseCheck.diagnostics) console.error(`${d.path}:${d.line}: ${d.message}`);
    }
    console.log(res.ok ? 'PASS' : 'FAIL');
  }
  process.exitCode = res.ok ? 0 : 1;
}
