#!/usr/bin/env node
// Draft for delivery/check-templates.mjs (Tech Table 1120, #553 decision 1b).
// Wraps existing OPERA checkers verbatim (zero duplicate parsers, zero artistic judgement):
//   - playmaking/opera/skills/khai-playwright/scripts/check-object.ts (headings, metadata, templates)
//   - playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts (owner, links, loans, sourcebook)
//   - optional: playmaking/opera/shared/lang-check/lang-check.mjs (structural mode only; never --gate-detection)
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const P_TYPES = new Set(['persona', 'place', 'piece', 'plot', 'plan', 'play', 'position', 'process', 'pitch']);
const P_FOLDERS = new Set([
  'persona', 'personas', 'place', 'places', 'piece', 'pieces', 'plot', 'plots',
  'plan', 'plans', 'position', 'positions', 'process', 'processes', 'pitch', 'pitches',
]);
const P_ENTRY_FILES = new Set(['play.md', 'house.md', 'playhouse.md']);
const NON_P_FILES = new Set(['sourcebook.md', 'readme.md', 'repertoire.md']);
const ACTIVE_COLLECTIONS = new Set(['patterns', 'plays', 'houses', 'playhouses', 'productions', 'performances', 'publications']);
const SKIP_PREFIXES = ['delivery/', '.github/', '.kaal/', 'kaal/', 'playmaking/'];
const NODE_TS_ARGS = Number(process.versions.node.split('.')[0]) < 24 ? ['--experimental-strip-types'] : [];

const globToRegExp = pattern => {
  const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  const body = escaped.replaceAll('**', '\0').replaceAll('*', '[^/]*').replaceAll('\0', '.*');
  return new RegExp(`^${body}$`);
};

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

function parseFrontMatterType(text) {
  const norm = text.replace(/^\uFEFF/, '');
  if (!norm.startsWith('---\n') && !norm.startsWith('---\r\n')) return { hasFm: false, type: undefined };
  const lines = norm.split(/\r?\n/);
  const end = lines.findIndex((line, i) => i > 0 && /^---[ \t]*$/.test(line));
  if (end === -1) return { hasFm: true, type: undefined, malformed: true };
  const fmLines = lines.slice(1, end);
  for (const line of fmLines) {
    const m = /^type\s*:\s*(.*?)\s*$/.exec(line);
    if (m) {
      const val = m[1].replace(/^["']|["']$/g, '').trim();
      return { hasFm: true, type: val };
    }
  }
  return { hasFm: true, type: undefined };
}

export function classifyPath(rel, text, evidencePatterns) {
  if (!rel.endsWith('.md')) return { check: false, reason: 'not-markdown' };
  if (SKIP_PREFIXES.some(p => rel.startsWith(p))) return { check: false, reason: 'non-solution' };
  const parts = rel.split('/');
  if (parts.length < 2 || !ACTIVE_COLLECTIONS.has(parts[0])) return { check: false, reason: 'outside-active-collections' };
  if (parts.includes('commissions')) return { check: false, reason: 'commission-doc' };
  if (isHistorical(rel, evidencePatterns)) return { check: false, reason: 'historical-evidence' };
  const base = parts.at(-1).toLowerCase();
  if (NON_P_FILES.has(base)) return { check: false, reason: 'non-p-file', isSourcebook: base === 'sourcebook.md' };

  const fm = parseFrontMatterType(text);
  if (fm.type !== undefined) {
    return P_TYPES.has(fm.type)
      ? { check: true, reason: `front-matter-type:${fm.type}`, type: fm.type }
      : { check: true, reason: `invalid-type:${fm.type}`, type: fm.type };
  }
  if (P_ENTRY_FILES.has(base)) return { check: true, reason: 'entry-file', type: undefined };
  if (parts.slice(1, -1).some(seg => P_FOLDERS.has(seg.toLowerCase()))) {
    return { check: true, reason: 'p-folder', type: undefined };
  }
  return { check: false, reason: 'untyped-non-p-markdown' };
}

function unitRootOf(rel, depths) {
  const parts = rel.split('/');
  const col = parts[0];
  const d = depths[col] ?? (col === 'performances' || col === 'publications' ? 2 : 1);
  return parts.length > d ? parts.slice(0, d + 1).join('/') : null;
}

function git(repo, args) {
  return execFileSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}

function listChanged(repo, base, head) {
  const out = git(repo, ['diff', '--name-status', '--diff-filter=AMR', '-z', base, head]);
  const tokens = out.split('\0').filter(Boolean);
  const files = [];
  for (let i = 0; i < tokens.length; i++) {
    const status = tokens[i];
    if (status.startsWith('R')) {
      i += 1; // skip old path
      files.push(tokens[i + 1]);
      i += 1;
    } else {
      files.push(tokens[i + 1]);
      i += 1;
    }
  }
  return files;
}

function listAll(repo, revision) {
  return git(repo, ['ls-tree', '-r', '-z', '--name-only', revision]).split('\0').filter(Boolean);
}

function hasTopDir(repo, revision, name) {
  const out = git(repo, ['ls-tree', '--name-only', revision, name]).trim();
  return out === name;
}

export function runTemplateCheck(opts) {
  const repo = resolve(opts.repo);
  const toolsDir = resolve(opts.toolsDir);
  const registryPath = resolve(opts.registry);
  const { patterns, depths } = readUnitsConfig(registryPath);
  const revision = opts.revision ?? git(repo, ['rev-parse', 'HEAD']).trim();
  const candidates = opts.all
    ? listAll(repo, revision)
    : opts.base
      ? listChanged(repo, opts.base, revision)
      : listAll(repo, revision);

  const pFiles = [];
  const touchedUnits = new Set();
  const skippedHistorical = [];

  for (const rel of candidates) {
    if (!rel.endsWith('.md')) continue;
    const full = join(repo, ...rel.split('/'));
    if (!existsSync(full)) continue;
    const text = readFileSync(full, 'utf8');
    const c = classifyPath(rel, text, patterns);
    if (c.reason === 'historical-evidence') {
      skippedHistorical.push(rel);
      continue;
    }
    if (c.check || c.isSourcebook) {
      const unit = unitRootOf(rel, depths);
      if (unit) touchedUnits.add(unit);
    }
    if (c.check) pFiles.push(rel);
  }

  const summary = {
    revision,
    candidates: candidates.length,
    pFiles,
    touchedUnits: [...touchedUnits].sort(),
    skippedHistoricalCount: skippedHistorical.length,
    objectCheck: { ran: false, exitCode: 0 },
    loreCheck: { ran: false, exitCode: 0 },
    langCheck: { ran: false, exitCode: 0 },
    ok: true,
  };

  if (pFiles.length === 0 && touchedUnits.size === 0) {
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

  // 2. Structural relationships: owner, links, loans, sourcebook schema (khai-dramaturg build-lore-index.ts)
  if (touchedUnits.size > 0) {
    const buildLore = join(toolsDir, 'khai-dramaturg', 'scripts', 'build-lore-index.ts');
    const scopes = new Set(touchedUnits);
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
    console.log(`Template compliance: ${res.pFiles.length} P-file(s), ${res.touchedUnits.length} unit(s), ${res.skippedHistoricalCount} historical skipped`);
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
    console.log(res.ok ? 'PASS' : 'FAIL');
  }
  process.exitCode = res.ok ? 0 : 1;
}
