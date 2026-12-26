#!/usr/bin/env node
// check-unit.mjs — Portable Node acceptance script v2 for Houses (37 v7) and Plays (v3 / Meeting Play v2).
// Draft for playmaking/opera/company/check-unit.mjs (v4.4: also flags links into commissions/ for Houses per Preview Panel 266; v4.3 skipped <unit>/commissions/ + flagged Play links into commissions/; USAGE adds --allow-new-form).
// Zero shell builtins; all paths via path.join.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const USAGE =
  'Usage: node check-unit.mjs <unit-folder> --repo <dir> --revision <full-40-hex-sha> [--source-dir <dir> | --package-dir <dir>] ' +
  '[--kind house|play] [--expect-file <path> ...] [--other-play <plays/slug> | --no-other-play] ' +
  '[--check-o10 | --no-o10] [--allow-new-form] [--expect-legacy-gaps <n>] [--combined-houses] [--test-loan-da] ' +
  '[--lender <house>=<full-40-hex-sha> ...]';

const O10_TERMS = [
  'Savigny',
  'Lennéstraße',
  'Britisch Hotel',
  'Hotel du Nord',
  'Bismark-Bohlen',
  'Horkel',
  'Desong',
  'Weisz',
];
const AUTHOR_NAME_RE = /\b(?:Grimm|Andersen)(?:s|sche[nmrs]?)?\b/gi;
const UNSUPPORTED_FM_KEYS = new Set(['owner', 'kind', 'uses', 'lenders', 'source', 'sources']);
const KNOWN_UNSCOPED_DIAG_RE = /structure-round-14/;
const SHA_RE = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;

function toPosix(p) {
  return p.split(sep).join('/');
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function parseFrontmatter(text) {
  const norm = text.replace(/\r\n/g, '\n');
  const m = /^(?:\uFEFF)?---\n([\s\S]*?)\n---(?:\n|$)/.exec(norm);
  if (!m) return {};
  const fm = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return fm;
}

function stripFrontmatter(text) {
  return text.replace(/\r\n/g, '\n').replace(/^(?:\uFEFF)?---\n[\s\S]*?\n---(?:\n|$)/, '');
}

function stripOriginSection(body) {
  const lines = body.split('\n');
  const out = [];
  let inOrigin = false;
  for (const line of lines) {
    const h = /^(#{1,2})\s+(.+?)\s*$/.exec(line);
    if (h) {
      inOrigin = h[1].length === 2 && h[2].toLowerCase() === 'origin';
      out.push(line);
      continue;
    }
    if (!inOrigin) out.push(line);
  }
  return out.join('\n');
}

// Strip frontmatter, reference-definition lines, and Markdown link targets so O10 checks
// visible prose & link text only (patterns/grimm/... inside link URLs no longer false-fails).
function extractMarkdownLinkTitle(destAndTitle) {
  // Extract optional Markdown link title ("...", '...', or (...)) after whitespace while dropping the URL.
  const m = /\s+(?:"([^"\n]*)"|'([^'\n]*)'|\(([^)\n]*)\))\s*$/.exec(destAndTitle);
  return m ? (m[1] ?? m[2] ?? m[3] ?? '').trim() : '';
}

function visibleMarkdownText(raw, { stripOrigin = false } = {}) {
  let text = stripFrontmatter(raw);
  if (stripOrigin) text = stripOriginSection(text);
  // Keep any hover title from reference definitions while dropping the URL itself.
  text = text.replace(/^ {0,3}\[[^\]\n]+\]:([^\n]*)$/gm, (_, rest) => {
    const t = extractMarkdownLinkTitle(rest);
    return t ? ` ${t}` : '';
  });
  // Replace inline links/images [text](url "title") with visible text plus hover title (URL stripped).
  text = text.replace(/!?\[([^\]\n]*)\]\(((?:\([^)\n]*\)|[^)\n])*)\)/g, (_, label, destAndTitle) => {
    const t = extractMarkdownLinkTitle(destAndTitle);
    return t ? `${label} ${t}` : label;
  });
  // Replace full/collapsed ref links [text][label] with visible text only
  text = text.replace(/!?\[([^\]\n]*)\]\[[^\]\n]*\]/g, '$1');
  return text;
}

function unquoteYamlScalar(raw) {
  const t = raw.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function extractFrontmatterProse(raw) {
  const norm = raw.replace(/\r\n/g, '\n');
  const m = /^(?:\uFEFF)?---\n([\s\S]*?)\n---(?:\n|$)/.exec(norm);
  if (!m) return '';
  const lines = m[1].split('\n');
  const out = [];
  let inTitles = false;
  let inBlock = false;
  let inPlainContinuation = false;
  for (const line of lines) {
    if (inBlock) {
      if (/^[ \t]+\S/.test(line)) {
        out.push(line.trim());
        continue;
      }
      inBlock = false;
    }
    if (inPlainContinuation) {
      if (/^[ \t]+\S/.test(line)) {
        out.push(unquoteYamlScalar(line.trim()));
        continue;
      }
      if (line.trim() === '') continue;
      inPlainContinuation = false;
    }
    if (inTitles) {
      const child = /^[ \t]+[A-Za-z0-9_-]+:[ \t]*(.*)$/.exec(line);
      if (child) {
        if (child[1].trim()) out.push(unquoteYamlScalar(child[1]));
        continue;
      }
      if (/^[ \t]+-\s*(.*)$/.test(line)) {
        out.push(unquoteYamlScalar(line.replace(/^[ \t]+-\s*/, '')));
        continue;
      }
      if (line.trim() === '') continue;
      inTitles = false;
    }
    const kv = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, val] = kv;
    if (key === 'title' || key === 'description') {
      if (/^[|>][+-]?$/.test(val.trim())) inBlock = true;
      else {
        if (val.trim()) out.push(unquoteYamlScalar(val));
        inPlainContinuation = true;
      }
    } else if (key === 'titles') {
      const v = val.trim();
      if (!v) inTitles = true;
      else if (v.startsWith('{') && v.endsWith('}')) {
        for (const pair of v.slice(1, -1).split(',')) {
          const ci = pair.indexOf(':');
          if (ci !== -1) out.push(unquoteYamlScalar(pair.slice(ci + 1)));
        }
      }
    }
  }
  return out.join('\n');
}

function parseFrontmatterKeys(text) {
  const norm = text.replace(/\r\n/g, '\n');
  const m = /^(?:\uFEFF)?---\n([\s\S]*?)\n---(?:\n|$)/.exec(norm);
  if (!m) return [];
  const keys = [];
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z0-9_-]+):/.exec(line);
    if (kv) keys.push(kv[1]);
  }
  return keys;
}

function extractEstateSection(body) {
  const lines = body.split('\n');
  const out = [];
  let inEstate = false;
  for (const line of lines) {
    const h = /^(#{1,2})\s+(.+?)\s*$/.exec(line);
    if (h) {
      inEstate = h[1].length === 2 && h[2].toLowerCase() === 'estate';
      continue;
    }
    if (inEstate) out.push(line);
  }
  return out.join('\n');
}

function runNode(scriptPath, args, cwd) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  });
}

function runGit(repo, args) {
  return spawnSync('git', ['-C', repo, ...args], {
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 32 * 1024 * 1024,
  });
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function extractLinks(text) {
  const links = [];
  const inline = /\]\(([^)]+)\)/g;
  let m;
  while ((m = inline.exec(text)) !== null) links.push(m[1].trim());
  const ref = /^ {0,3}\[[^\]]+\]:\s*(\S+)/gm;
  while ((m = ref.exec(text)) !== null) links.push(m[1].trim());
  return links;
}

function resolveRelativePosix(fromFileRel, targetLink) {
  if (/^[a-z][a-z0-9+.-]*:|^#/i.test(targetLink)) return null;
  const target = targetLink.split('#')[0].split('?')[0];
  if (!target) return null;
  const dir = fromFileRel.includes('/') ? fromFileRel.slice(0, fromFileRel.lastIndexOf('/')) : '.';
  const segs = `${dir}/${target}`.split('/');
  const normSegs = [];
  for (const s of segs) {
    if (!s || s === '.') continue;
    if (s === '..') normSegs.pop();
    else normSegs.push(s);
  }
  return normSegs.join('/');
}

function hasFinding(langJson, code) {
  if (!langJson || !Array.isArray(langJson.files)) return false;
  return langJson.files.some(
    f => Array.isArray(f.findings) && f.findings.some(item => item.code === code),
  );
}

function countFinding(langJson, code) {
  if (!langJson || !Array.isArray(langJson.files)) return 0;
  let n = 0;
  for (const f of langJson.files) {
    if (Array.isArray(f.findings)) {
      for (const item of f.findings) {
        if (item.code === code) n += 1;
      }
    }
  }
  return n;
}

function parseEstateLenders(playBody) {
  const estate = extractEstateSection(playBody);
  const map = new Map();
  const invalid = [];
  for (const line of estate.split('\n')) {
    const m = /^\s*[-*]\s+Lender:\s+(\S+)\s+at\s+(\S+)\s*$/.exec(line);
    if (!m) continue;
    const rawKey = m[1];
    const sha = m[2];
    const normHouse = rawKey.endsWith('-house') ? rawKey.slice(0, -6) : rawKey;
    if (!SHA_RE.test(sha)) {
      invalid.push({ key: rawKey, sha, reason: 'invalid-sha' });
      continue;
    }
    const list = map.get(normHouse) ?? [];
    list.push({ key: rawKey, sha });
    map.set(normHouse, list);
  }
  return { map, invalid };
}

function parseArgsOrExit(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        repo: { type: 'string' },
        revision: { type: 'string' },
        'package-dir': { type: 'string' },
        'source-dir': { type: 'string' },
        kind: { type: 'string' },
        'expect-file': { type: 'string', multiple: true, default: [] },
        'other-play': { type: 'string' },
        'no-other-play': { type: 'boolean', default: false },
        'expect-legacy-gaps': { type: 'string', default: '1' },
        'check-o10': { type: 'boolean', default: false },
        'no-o10': { type: 'boolean', default: false },
        'combined-houses': { type: 'boolean', default: false },
        'test-loan-da': { type: 'boolean', default: false },
        'allow-new-form': { type: 'boolean', default: false },
        lender: { type: 'string', multiple: true, default: [] },
        help: { type: 'boolean', default: false },
      },
    });
  } catch (err) {
    console.error(`${err.message}\n${USAGE}`);
    process.exit(2);
  }
  const { values, positionals } = parsed;
  if (values.help || positionals.length !== 1 || !values.repo || !values.revision) {
    console.error(USAGE);
    process.exit(values.help ? 0 : 2);
  }
  if (values['package-dir'] !== undefined && values['source-dir'] !== undefined) {
    console.error('Error: give --source-dir or --package-dir, not both.');
    process.exit(2);
  }
  if (!SHA_RE.test(values.revision)) {
    console.error('Error: --revision must be a full 40-hex (or 64-hex) Git commit SHA.');
    process.exit(2);
  }
  const expectLegacyGaps = Number(values['expect-legacy-gaps']);
  if (!Number.isInteger(expectLegacyGaps) || expectLegacyGaps < 0) {
    console.error('Error: --expect-legacy-gaps must be a non-negative integer.');
    process.exit(2);
  }
  const unitRel = toPosix(positionals[0]).replace(/\/+$/, '');
  const kind =
    values.kind ||
    (unitRel.startsWith('houses/') ? 'house' : unitRel.startsWith('plays/') ? 'play' : '');
  if (kind !== 'house' && kind !== 'play') {
    console.error('Error: cannot infer --kind; pass --kind house or --kind play.');
    process.exit(2);
  }
  const lenders = [];
  for (const raw of values.lender) {
    const idx = raw.indexOf('=');
    if (idx <= 0 || idx === raw.length - 1) {
      console.error(`Error: invalid --lender "${raw}" (expected <house>=<full-40-hex-sha>).`);
      process.exit(2);
    }
    const house = raw.slice(0, idx);
    const sha = raw.slice(idx + 1);
    if (!SHA_RE.test(sha)) {
      console.error(`Error: invalid SHA in --lender "${raw}".`);
      process.exit(2);
    }
    lenders.push({ house, sha });
  }
  return {
    unitRel,
    kind,
    repo: resolve(values.repo),
    revision: values.revision,
    packageDir: values['package-dir'] === undefined ? '' : resolve(values['package-dir']),
    sourceDir: resolve(values['source-dir'] ?? values.repo),
    expectFiles: values['expect-file'].map(f => {
      const p = toPosix(f).replace(/^\.\//, '');
      return p.startsWith(`${unitRel}/`) ? p : `${unitRel}/${p}`;
    }),
    otherPlay: values['other-play'] ? toPosix(values['other-play']).replace(/\/+$/, '') : '',
    noOtherPlay: values['no-other-play'],
    expectLegacyGaps,
    checkO10: values['check-o10'],
    noO10: values['no-o10'],
    combinedHouses: values['combined-houses'],
    testLoanDa: values['test-loan-da'],
    allowNewForm: values['allow-new-form'],
    lenders,
  };
}

// The tools as an installed Opera Package holds them.
function packageTools(dir) {
  return {
    origin: 'package',
    needInstall: [],
    checkObjectBin: join(dir, 'skills', 'khai-playwright', 'scripts', 'check-object.js'),
    checkPersonaBin: join(dir, 'skills', 'khai-playwright', 'scripts', 'check-persona.js'),
    langCheckBin: join(dir, 'tools', 'lang-check', 'lang-check.mjs'),
    loreIndexBin: join(dir, 'skills', 'khai-dramaturg', 'scripts', 'build-lore-index.js'),
  };
}

// The same tools in a clone of KHAI-PLAYS. Node runs the .ts files itself.
function sourceTools(dir) {
  const opera = join(dir, 'playmaking', 'opera');
  const playwright = join(opera, 'skills', 'khai-playwright');
  const dramaturg = join(opera, 'skills', 'khai-dramaturg');
  const langCheck = join(opera, 'shared', 'lang-check');
  return {
    origin: 'source',
    needInstall: [playwright, dramaturg, langCheck],
    checkObjectBin: join(playwright, 'scripts', 'check-object.ts'),
    checkPersonaBin: join(playwright, 'scripts', 'check-persona.ts'),
    langCheckBin: join(langCheck, 'lang-check.mjs'),
    loreIndexBin: join(dramaturg, 'scripts', 'build-lore-index.ts'),
  };
}

function main() {
  const opts = parseArgsOrExit(process.argv.slice(2));
  const tools = opts.packageDir ? packageTools(opts.packageDir) : sourceTools(opts.sourceDir);
  const { checkObjectBin, checkPersonaBin, langCheckBin, loreIndexBin } = tools;
  const lcRootArgs = opts.allowNewForm ? ['--root', opts.repo] : [];

  for (const tool of [checkObjectBin, checkPersonaBin, langCheckBin, loreIndexBin]) {
    if (!existsSync(tool)) {
      console.error(`FAIL ${tools.origin}-tools: missing tool ${tool}`);
      process.exit(1);
    }
  }
  for (const dir of tools.needInstall) {
    if (!existsSync(join(dir, 'node_modules'))) {
      console.error(`FAIL source-tools: dependencies missing, run "npm ci --ignore-scripts" in ${dir}`);
      process.exit(1);
    }
  }

  let failed = 0;
  const report = (ok, id, detail) => {
    console.log(`${ok ? 'PASS' : 'FAIL'} ${id}: ${detail}`);
    if (!ok) failed += 1;
  };

  // Fix 1 (Preview 158 #1): Require HEAD === --revision AND clean working folder before reading any files.
  const headRes = runGit(opts.repo, ['rev-parse', 'HEAD']);
  const statusRes = runGit(opts.repo, ['status', '--porcelain']);
  if (headRes.status !== 0 || statusRes.status !== 0) {
    report(false, 'repo-clean', `git check failed in ${opts.repo}`);
    process.exit(1);
  }
  const headSha = headRes.stdout.trim();
  const dirtyLines = statusRes.stdout.split(/\r?\n/).filter(Boolean);
  if (headSha !== opts.revision || dirtyLines.length > 0) {
    report(
      false,
      'repo-clean',
      `head_match=${headSha === opts.revision} (HEAD=${headSha.slice(0, 7)}, revision=${opts.revision.slice(0, 7)}) dirty=${dirtyLines.length}`,
    );
    process.exit(1);
  }
  report(true, 'repo-clean', `HEAD=${headSha.slice(0, 7)} clean=true`);

  const unitDir = join(opts.repo, ...opts.unitRel.split('/'));
  if (!existsSync(unitDir)) {
    report(false, 'unit-exists', `unit directory not found: ${opts.unitRel}`);
    process.exit(1);
  }

  const commissionsPrefix = `${opts.unitRel}/commissions/`;
  const mdFiles = listFiles(unitDir)
    .filter(f => f.endsWith('.md'))
    .map(f => toPosix(relative(opts.repo, f)))
    .filter(rel => !rel.startsWith(commissionsPrefix));
  if (mdFiles.length === 0) {
    report(false, 'unit-files', `no Markdown files found under ${opts.unitRel}`);
    process.exit(1);
  }

  // Fix 3 (Preview 158 #3): Verify expected file list if supplied.
  if (opts.expectFiles.length > 0) {
    const fileSet = new Set(mdFiles);
    const missingExpected = opts.expectFiles.filter(f => !fileSet.has(f));
    report(
      missingExpected.length === 0,
      'expected-files',
      missingExpected.length === 0
        ? `all ${opts.expectFiles.length} expected files present`
        : `missing ${missingExpected.length}: ${missingExpected.join(', ')}`,
    );
  }

  const runLangPair = (id, fileRel, { requireNoAmbiguous = false } = {}) => {
    const abs = join(opts.repo, ...fileRel.split('/'));
    const adv = runNode(langCheckBin, ['--json', ...lcRootArgs, abs]);
    const gated = runNode(langCheckBin, ['--json', '--gate-detection', ...lcRootArgs, abs]);
    const gatedJson = parseJsonSafe(gated.stdout);
    const hasInherit =
      hasFinding(gatedJson, 'LANG_INHERIT_UNRESOLVED') ||
      gated.stdout.includes('LANG_INHERIT_UNRESOLVED');
    const mismatches = countFinding(gatedJson, 'DETECT_MISMATCH');
    const ambiguous = countFinding(gatedJson, 'DETECT_AMBIGUOUS');
    const ok =
      adv.status === 0 &&
      gated.status === 0 &&
      !hasInherit &&
      mismatches === 0 &&
      (!requireNoAmbiguous || ambiguous === 0);
    const detail =
      `adv=${adv.status} gated=${gated.status} inherit_unresolved=${hasInherit ? 1 : 0} ` +
      `mismatch=${mismatches} ambiguous=${ambiguous}` +
      (gated.stderr.trim() ? ` stderr=${gated.stderr.trim().replace(/\s+/g, ' ').slice(0, 140)}` : '');
    report(ok, id, detail);
    return gatedJson;
  };

  const runLoreScope = (id, scopes, mustIncludeFiles) => {
    const args = ['--repo', opts.repo, '--revision', opts.revision];
    for (const s of scopes) args.push('--scope', s);
    const res = runNode(loreIndexBin, args);
    const json = parseJsonSafe(res.stdout);
    const docs = Array.isArray(json?.documents) ? json.documents : [];
    const docSet = new Set(docs);
    const missing = mustIncludeFiles.filter(f => !docSet.has(f));
    const diags = Array.isArray(json?.diagnostics) ? json.diagnostics : [];
    const ambigPub = diags.filter(d => d.code === 'ambiguous-publication');
    const ok = res.status === 0 && missing.length === 0 && ambigPub.length === 0;
    report(
      ok,
      id,
      `exit=${res.status} docs=${docs.length} missing=${missing.length}` +
        (missing.length ? `[${missing.join(',')}]` : '') +
        ` diags=${diags.length}` +
        (ambigPub.length ? ` ambiguous-publication=${ambigPub.length}` : ''),
    );
  };

  const runLoreUnscoped = () => {
    const res = runNode(loreIndexBin, ['--repo', opts.repo, '--revision', opts.revision]);
    const json = parseJsonSafe(res.stdout);
    const diags = Array.isArray(json?.diagnostics) ? json.diagnostics : [];
    const gaps = Array.isArray(json?.gaps) ? json.gaps : [];
    const unknownDiags = diags.filter(d => !KNOWN_UNSCOPED_DIAG_RE.test(JSON.stringify(d)));
    const legacyGaps = gaps.filter(g => g.code === 'legacy-lore');
    const otherGaps = gaps.filter(g => g.code !== 'legacy-lore');
    const ok =
      json !== null &&
      unknownDiags.length === 0 &&
      otherGaps.length === 0 &&
      legacyGaps.length === opts.expectLegacyGaps;
    report(
      ok,
      'lore-unscoped',
      `exit=${res.status} known_diags=${diags.length - unknownDiags.length} unknown_diags=${unknownDiags.length} ` +
        `legacy_gaps=${legacyGaps.length} (expected ${opts.expectLegacyGaps}) other_gaps=${otherGaps.length}`,
    );
  };

  if (opts.kind === 'house') {
    const houseMdRel = `${opts.unitRel}/house.md`;
    const sourcebookRel = `${opts.unitRel}/sourcebook.md`;
    const personasDir = join(unitDir, 'personas');
    const personaRels = listFiles(personasDir)
      .filter(f => f.endsWith('.md'))
      .map(f => toPosix(relative(opts.repo, f)));

    if (!existsSync(join(opts.repo, ...houseMdRel.split('/')))) {
      report(false, 'house-structure', `missing ${houseMdRel}`);
    } else {
      const fm = parseFrontmatter(readFileSync(join(opts.repo, ...houseMdRel.split('/')), 'utf8'));
      const ok = Boolean(fm.title) && Boolean(fm.language) && !Object.hasOwn(fm, 'type') && personaRels.length > 0;
      report(
        ok,
        'house-structure',
        `title=${Boolean(fm.title)} language=${fm.language || 'MISSING'} has_type=${Object.hasOwn(fm, 'type')} personas=${personaRels.length}`,
      );
    }

    if (personaRels.length > 0) {
      const pAbs = personaRels.map(r => join(opts.repo, ...r.split('/')));
      const co = runNode(checkObjectBin, pAbs);
      report(co.status === 0, 'check-object', `exit=${co.status} files=${personaRels.length}`);
      const cp = runNode(checkPersonaBin, pAbs);
      report(cp.status === 0, 'check-persona', `exit=${cp.status} files=${personaRels.length}`);
    } else {
      report(false, 'check-object', 'no personas/*.md files found');
      report(false, 'check-persona', 'no personas/*.md files found');
    }

    if (existsSync(join(opts.repo, ...houseMdRel.split('/')))) {
      runLangPair('lang-house', houseMdRel);
    }

    const daPersonas = [];
    for (const pRel of personaRels) {
      const fm = parseFrontmatter(readFileSync(join(opts.repo, ...pRel.split('/')), 'utf8'));
      if (fm.language === 'da') daPersonas.push(pRel);
      runLangPair(`lang-persona:${pRel.split('/').pop()}`, pRel);
    }

    if (existsSync(join(opts.repo, ...sourcebookRel.split('/')))) {
      const adv = runNode(langCheckBin, ['--json', ...lcRootArgs, join(opts.repo, ...sourcebookRel.split('/'))]);
      const gated = runNode(langCheckBin, ['--json', '--gate-detection', ...lcRootArgs, join(opts.repo, ...sourcebookRel.split('/'))]);
      const gJson = parseJsonSafe(gated.stdout);
      const mismatch = countFinding(gJson, 'DETECT_MISMATCH');
      const ambiguous = countFinding(gJson, 'DETECT_AMBIGUOUS');
      const ok = adv.status === 0 && mismatch === 0;
      report(ok, 'lang-sourcebook', `adv=${adv.status} gated=${gated.status} mismatch=${mismatch} ambiguous=${ambiguous}`);
    } else {
      report(false, 'lang-sourcebook', `missing ${sourcebookRel}`);
    }

    runLoreScope('lore-scoped', [opts.unitRel, 'patterns'], mdFiles);
    if (opts.combinedHouses) {
      runLoreScope('lore-combined-houses', ['houses', 'patterns'], mdFiles);
    }
    runLoreUnscoped();

    // Preview Panel 266 (#297#8094577393): House files (incl. sourcebook.md) must not link into commissions/.
    const houseBadCommLinks = [];
    for (const f of mdFiles) {
      const txt = readFileSync(join(opts.repo, ...f.split('/')), 'utf8');
      for (const link of extractLinks(txt)) {
        const resolvedRel = resolveRelativePosix(f, link);
        if (resolvedRel && /(?:^|\/)commissions(?:\/|$)/.test(resolvedRel)) {
          houseBadCommLinks.push(`${f} -> ${link}`);
        }
      }
    }
    report(
      houseBadCommLinks.length === 0,
      'link-isolation',
      houseBadCommLinks.length === 0
        ? '0 forbidden commissions/ links'
        : `found ${houseBadCommLinks.length}: ${houseBadCommLinks.join('; ')}`,
    );

    // Fix 6 (Preview 158 #6): Danish Persona test loan into a German Play (House 37 v7 §5)
    if (daPersonas.length > 0) {
      if (opts.testLoanDa) {
        const tmpClone = mkdtempSync(join(tmpdir(), 'v7-loan-'));
        try {
          const houseSlug = opts.unitRel.split('/')[1];
          const cloneRes = spawnSync('git', ['clone', '-q', opts.repo, tmpClone], { encoding: 'utf8', windowsHide: true });
          if (cloneRes.status !== 0) throw new Error('clone failed');
          runGit(tmpClone, ['checkout', '-q', opts.revision]);
          const testDir = join(tmpClone, 'plays', '_test-loan-de');
          mkdirSync(testDir, { recursive: true });
          const links = daPersonas.map(p => `- [Gast](../../${p}): geliehene dänische Persona.`).join('\n');
          writeFileSync(join(testDir, 'play.md'), [
            '---',
            'title: Test Loan DE',
            'type: play',
            'description: Temporary German Play testing a canonical Danish House Persona loan.',
            'language: de',
            '---',
            '',
            '## Estate',
            '',
            `- Lender: ${houseSlug}-house at ${opts.revision}`,
            '',
            'Source: [Stub Sourcebook](sourcebook.md#origin)',
            '',
            '## Name',
            '',
            'Test Loan DE',
            '',
            '## Arc',
            '',
            'Ein kurzes deutsches Prüfstück leiht eine dänische Haus-Persona unverändert aus, um die Sprachgrenze zu testen.',
            '',
            '## Company',
            '',
            links,
            '',
            '## Triggers',
            '',
            'Die Tür öffnet sich am Abend und das Gespräch beginnt ruhig im Zimmer.',
            '',
            '## Stakes',
            '',
            'Die geliehene Persona bleibt unverändert auf Dänisch, während das Stück auf Deutsch steht.',
            '',
          ].join('\n'));
          writeFileSync(join(testDir, 'sourcebook.md'), [
            '---',
            'lore: 1',
            'language: de',
            '---',
            '',
            '## Line of Work',
            '',
            'Temporäre Leihprüfung.',
            '',
            '## Origin',
            '',
            '- Testquelle (2024); Language: de; Edition: Prüfstufe, 2024.',
            '',
            '## Restrictions',
            '',
            'Nur für die automatische Leihprüfung.',
            '',
            '## Encoding',
            '',
            'Keine dauerhafte Änderung.',
            '',
          ].join('\n'));
          runGit(tmpClone, ['add', 'plays/_test-loan-de']);
          runGit(tmpClone, ['-c', 'user.name=check-unit', '-c', 'user.email=check@example.invalid', 'commit', '-qm', 'temp loan test']);
          const testRev = runGit(tmpClone, ['rev-parse', 'HEAD']).stdout.trim();
          const lc = runNode(langCheckBin, ['--json', '--gate-detection', join(testDir, 'play.md')]);
          const li = runNode(loreIndexBin, ['--repo', tmpClone, '--revision', testRev, '--scope', 'plays/_test-loan-de', '--scope', 'houses', '--scope', 'patterns']);
          const liJson = parseJsonSafe(li.stdout);
          const diags = Array.isArray(liJson?.diagnostics) ? liJson.diagnostics : [];
          const pLangs = daPersonas.map(p => parseFrontmatter(readFileSync(join(tmpClone, ...p.split('/')), 'utf8')).language);
          const ok = lc.status === 0 && li.status === 0 && diags.length === 0 && pLangs.every(l => l === 'da');
          report(ok, 'v7-test-loan', `lang_exit=${lc.status} lore_exit=${li.status} diags=${diags.length} canonical_da=${pLangs.every(l => l === 'da')}`);
        } finally {
          rmSync(tmpClone, { recursive: true, force: true });
        }
      } else {
        console.log('MANUAL v7-test-loan: pass --test-loan-da or verify Danish Persona loan into a German Play by hand (House 37 v7 §5)');
      }
    }
  } else {
    // Play (literary Play v3 or Meeting Play v2)
    const playMdRel = `${opts.unitRel}/play.md`;
    const sourcebookRel = `${opts.unitRel}/sourcebook.md`;
    const wrongPersonasDir = join(unitDir, 'personas');
    const personaDir = join(unitDir, 'persona');
    const personaRels = listFiles(personaDir)
      .filter(f => f.endsWith('.md'))
      .map(f => toPosix(relative(opts.repo, f)));
    const objectRels = mdFiles.filter(f => f !== sourcebookRel);
    const playText = existsSync(join(opts.repo, ...playMdRel.split('/')))
      ? readFileSync(join(opts.repo, ...playMdRel.split('/')), 'utf8')
      : '';
    const playBody = stripFrontmatter(playText);

    if (!playText) {
      report(false, 'play-structure', `missing ${playMdRel}`);
    } else {
      const fm = parseFrontmatter(playText);
      const hasWrongDir = existsSync(wrongPersonasDir);
      const ok = fm.type === 'play' && Boolean(fm.title) && Boolean(fm.description) && Boolean(fm.language) && !hasWrongDir;
      report(
        ok,
        'play-structure',
        `type=${fm.type || 'MISSING'} title=${Boolean(fm.title)} description=${Boolean(fm.description)} ` +
          `language=${fm.language || 'MISSING'} wrong_personas_dir=${hasWrongDir}`,
      );
    }

    if (objectRels.length > 0) {
      const oAbs = objectRels.map(r => join(opts.repo, ...r.split('/')));
      const co = runNode(checkObjectBin, oAbs);
      report(co.status === 0, 'check-object', `exit=${co.status} files=${objectRels.length}`);
    } else {
      report(false, 'check-object', 'no Play object files found');
    }

    if (personaRels.length > 0) {
      const pAbs = personaRels.map(r => join(opts.repo, ...r.split('/')));
      const cp = runNode(checkPersonaBin, pAbs);
      report(cp.status === 0, 'check-persona', `exit=${cp.status} files=${personaRels.length}`);
    } else {
      report(true, 'check-persona', '0 Play-local persona/*.md files (skipped)');
    }

    let playGatedJson = null;
    if (playText) {
      playGatedJson = runLangPair('lang-play', playMdRel);
    }

    if (existsSync(join(opts.repo, ...sourcebookRel.split('/')))) {
      const adv = runNode(langCheckBin, ['--json', ...lcRootArgs, join(opts.repo, ...sourcebookRel.split('/'))]);
      const gated = runNode(langCheckBin, ['--json', '--gate-detection', ...lcRootArgs, join(opts.repo, ...sourcebookRel.split('/'))]);
      const gJson = parseJsonSafe(gated.stdout);
      const mismatch = countFinding(gJson, 'DETECT_MISMATCH');
      const ambiguous = countFinding(gJson, 'DETECT_AMBIGUOUS');
      const ok = adv.status === 0 && mismatch === 0;
      report(ok, 'lang-sourcebook', `adv=${adv.status} gated=${gated.status} mismatch=${mismatch} ambiguous=${ambiguous}`);
    } else {
      report(false, 'lang-sourcebook', `missing ${sourcebookRel}`);
    }

    // Fix 7 (Preview 158 #7): Verify every unit .md file was actually reached by lang-play (or flag unlinked files & check them!)
    const checkedSet = new Set();
    if (playGatedJson && Array.isArray(playGatedJson.files)) {
      for (const f of playGatedJson.files) {
        if (typeof f.path === 'string') {
          checkedSet.add(toPosix(relative(opts.repo, resolve(f.path))));
        }
      }
    }
    checkedSet.add(sourcebookRel);
    const unlinkedFiles = mdFiles.filter(f => !checkedSet.has(f));
    if (unlinkedFiles.length > 0) {
      for (const uf of unlinkedFiles) {
        runLangPair(`lang-unlinked:${uf.split('/').pop()}`, uf);
      }
      report(false, 'lang-coverage', `unlinked file(s) not checked via play.md: ${unlinkedFiles.join(', ')}`);
    } else {
      report(true, 'lang-coverage', `all ${mdFiles.length} unit files checked`);
    }

    // Fix 2 (Preview 158 #2): Auto-parse Lender: lines from play.md ## Estate & diff each borrowed Persona file individually!
    const borrowedPersonas = new Set();
    for (const link of extractLinks(playBody)) {
      const resolved = resolveRelativePosix(playMdRel, link);
      if (resolved && /^houses\/[a-z0-9-]+\/personas\/[^/]+\.md$/.test(resolved)) {
        borrowedPersonas.add(resolved);
      }
    }
    const estateLenders = parseEstateLenders(playBody);
    const explicitLenderMap = new Map();
    for (const { house, sha } of opts.lenders) {
      const norm = house.endsWith('-house') ? house.slice(0, -6) : house;
      explicitLenderMap.set(norm, sha);
    }

    const scopes = [opts.unitRel, 'patterns'];
    if (borrowedPersonas.size > 0 || estateLenders.map.size > 0 || opts.lenders.length > 0) scopes.push('houses');
    runLoreScope('lore-scoped', scopes, mdFiles);
    runLoreUnscoped();

    // Validate Estate Lender: lines + per-file borrowed Persona diffs
    for (const inv of estateLenders.invalid) {
      report(false, `loan-diff:${inv.key}`, `invalid Lender SHA "${inv.sha}"`);
    }
    if (borrowedPersonas.size > 0) {
      for (const bRel of [...borrowedPersonas].sort()) {
        const houseSlug = bRel.split('/')[1];
        const pName = bRel.split('/').pop();
        const estateEntries = estateLenders.map.get(houseSlug) ?? [];
        const sha = estateEntries[0]?.sha ?? explicitLenderMap.get(houseSlug);
        if (!sha) {
          report(false, `loan-diff:${houseSlug}/${pName}`, `missing - Lender: ${houseSlug}-house at <sha> in Estate`);
          continue;
        }
        const isCommit = runGit(opts.repo, ['cat-file', '-t', sha]);
        if (isCommit.status !== 0 || isCommit.stdout.trim() !== 'commit') {
          report(false, `loan-diff:${houseSlug}/${pName}`, `Lender SHA ${sha.slice(0, 12)} is not a commit`);
          continue;
        }
        const isAnc = runGit(opts.repo, ['merge-base', '--is-ancestor', sha, opts.revision]);
        if (isAnc.status !== 0) {
          report(false, `loan-diff:${houseSlug}/${pName}`, `Lender SHA ${sha.slice(0, 7)} is not an ancestor of ${opts.revision.slice(0, 7)}`);
          continue;
        }
        const gd = runGit(opts.repo, ['diff', '--exit-code', sha, opts.revision, '--', bRel]);
        report(
          gd.status === 0,
          `loan-diff:${houseSlug}/${pName}`,
          gd.status === 0 ? `unchanged since ${sha.slice(0, 7)}` : `exit=${gd.status} modified since ${sha.slice(0, 7)}`,
        );
      }
    } else if (opts.lenders.length > 0) {
      for (const { house, sha } of opts.lenders) {
        const gd = runGit(opts.repo, ['diff', '--exit-code', sha, opts.revision, '--', `houses/${house}/personas/`]);
        report(
          gd.status === 0,
          `loan-diff:${house}`,
          gd.status === 0 ? `unchanged since ${sha.slice(0, 7)}` : `exit=${gd.status} modified since ${sha.slice(0, 7)}`,
        );
      }
    }

    // Fix 4 (Preview 158 #4): Never silently skip --other-play or --check-o10!
    if (!opts.otherPlay && !opts.noOtherPlay) {
      console.log('SKIPPED link-isolation-other-play: pass --other-play <plays/slug> or --no-other-play');
      failed += 1;
    }

    const badLinks = [];
    for (const f of mdFiles) {
      const txt = readFileSync(join(opts.repo, ...f.split('/')), 'utf8');
      for (const link of extractLinks(txt)) {
        const resolvedRel = resolveRelativePosix(f, link);
        if (!resolvedRel) continue;
        if (
          resolvedRel.includes('rehearsals/') ||
          /(?:^|\/)commissions(?:\/|$)/.test(resolvedRel) ||
          /(?:^|\/)house\.md$/.test(resolvedRel) ||
          (opts.checkO10 && (resolvedRel === 'plays/meeting-1845' || resolvedRel.startsWith('plays/meeting-1845/'))) ||
          (opts.otherPlay && (resolvedRel === opts.otherPlay || resolvedRel.startsWith(`${opts.otherPlay}/`)))
        ) {
          badLinks.push(`${f} -> ${link}`);
        }
      }
    }
    report(
      badLinks.length === 0,
      'link-isolation',
      badLinks.length === 0 ? '0 forbidden links' : `found ${badLinks.length}: ${badLinks.join('; ')}`,
    );

    // Fix (Preview 171 #1 + 190 #1/#2): O10 scans visible prose + front-matter title/titles/description (no link targets/ref defs; Sourcebook without Origin).
    if (opts.checkO10) {
      const o10Hits = [];
      for (const f of mdFiles) {
        const raw = readFileSync(join(opts.repo, ...f.split('/')), 'utf8');
        const fmProse = extractFrontmatterProse(raw);
        const visibleAll = `${fmProse}\n${visibleMarkdownText(raw, { stripOrigin: false })}`;
        for (const term of O10_TERMS) {
          if (visibleAll.includes(term)) o10Hits.push(`${f}: ${term}`);
        }
        const scanForNames = f === sourcebookRel
          ? `${fmProse}\n${visibleMarkdownText(raw, { stripOrigin: true })}`
          : visibleAll;
        const nameHits = scanForNames.match(AUTHOR_NAME_RE);
        if (nameHits) {
          for (const h of [...new Set(nameHits)]) o10Hits.push(`${f}: ${h}`);
        }
      }
      report(
        o10Hits.length === 0,
        'o10-check',
        o10Hits.length === 0 ? '0 O10 hits in unit files' : `found ${o10Hits.length}: ${o10Hits.join('; ')}`,
      );
    } else if (!opts.noO10) {
      console.log('SKIPPED o10-check: pass --check-o10 or --no-o10');
      failed += 1;
    }
  }

  // Fix (Preview 171 #2 + 190 #3): Run for BOTH House and Play units; catch all 6 166 v2 front-matter keys before Item 166 lands.
  const fmRelHits = [];
  for (const f of mdFiles) {
    const raw = readFileSync(join(opts.repo, ...f.split('/')), 'utf8');
    const keys = parseFrontmatterKeys(raw).filter(k => UNSUPPORTED_FM_KEYS.has(k));
    if (keys.length > 0) fmRelHits.push(`${f}: ${keys.join(',')}`);
  }
  if (opts.allowNewForm) {
    report(
      true,
      'frontmatter-relations',
      fmRelHits.length > 0 ? `allowed #435 new-form key(s): ${fmRelHits.join('; ')}` : '0 new-form keys (legacy unit)',
    );
  } else if (fmRelHits.length > 0) {
    report(false, 'frontmatter-relations', `unsupported front-matter key(s) before Item 166: ${fmRelHits.join('; ')}`);
  } else {
    report(true, 'frontmatter-relations', '0 unsupported 166 v2 front-matter keys');
  }

  process.exit(failed === 0 ? 0 : 1);
}

main();
