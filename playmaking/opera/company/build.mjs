import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const companyDir = dirname(fileURLToPath(import.meta.url));
const operaDir = resolve(companyDir, '..');
const repoRoot = resolve(operaDir, '..', '..');
const skillsDir = join(operaDir, 'skills');
const sharedDir = join(operaDir, 'shared');
const distDir = join(companyDir, 'dist');

const INCLUDED_SKILLS = ['khai-director', 'khai-dramaturg', 'khai-playwright'];
const SCRIPT_SKILLS = ['khai-dramaturg', 'khai-playwright'];
const BIN_JS_FILES = [
  'skills/khai-playwright/scripts/check-object.js',
  'skills/khai-playwright/scripts/check-persona.js',
  'skills/khai-dramaturg/scripts/build-lore-index.js',
  'skills/khai-dramaturg/scripts/query-lore.js',
];

const FORBIDDEN_PATTERNS = [
  /\.test\.[cm]?[jt]s$/,
  /\.ts$/,
  /(?:^|\/)fixtures(?:\/|$)/,
  /(?:^|\/)test(?:\/|$)/,
  /(?:^|\/)node_modules(?:\/|$)/,
  /(?:^|\/)shared\.json$/,
  /(?:^|\/)tsconfig[^/]*\.json$/,
  /(?:^|\/)(?:10-intent|evaluation|rehearsals|material|foundations|architecture)(?:\/|$)/,
  /(?:^|\/)package-lock\.json$/,
];

const DIST_PACKAGE_JSON = {
  name: '@kaihacksai/khai-plays-opera',
  version: '0.0.0-draft.0',
  license: 'CC-BY-NC-SA-4.0',
  type: 'module',
  engines: { node: '>=24' },
  files: ['AGENTS.md', 'README.md', 'LICENSE.md', 'skills/', 'tools/'],
  bin: {
    'khai-lang-check': 'tools/lang-check/lang-check.mjs',
    'khai-check-object': 'skills/khai-playwright/scripts/check-object.js',
    'khai-check-persona': 'skills/khai-playwright/scripts/check-persona.js',
    'khai-build-lore-index': 'skills/khai-dramaturg/scripts/build-lore-index.js',
    'khai-query-lore': 'skills/khai-dramaturg/scripts/query-lore.js',
  },
  dependencies: {
    franc: '6.2.0',
    'github-slugger': '2.0.0',
    'iso-639-2': '3.0.2',
    'language-subtag-registry': '0.4.2',
    'mdast-util-from-markdown': '2.1.0',
    'mdast-util-gfm': '3.1.0',
    'micromark-extension-gfm': '3.0.0',
    parse5: '8.1.1',
    'parse5-sax-parser': '8.0.1',
    yaml: '2.9.1',
  },
};

function toPosix(path) {
  return path.split(sep).join('/');
}

function isInside(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
}

function isStrictlyInside(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

function canonicalForCompare(target) {
  let current = resolve(target);
  const suffix = [];
  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) return resolve(target);
    suffix.unshift(relative(parent, current));
    current = parent;
  }
  try {
    return join(realpathSync.native(current), ...suffix);
  } catch {
    return resolve(target);
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync.native(resolve(process.argv[1])) === realpathSync.native(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

function readNormalizedUtf8(file) {
  return readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
}

function findTscScript() {
  const candidates = [
    join(companyDir, 'node_modules', 'typescript', 'bin', 'tsc'),
    join(skillsDir, 'khai-playwright', 'node_modules', 'typescript', 'bin', 'tsc'),
    join(skillsDir, 'khai-dramaturg', 'node_modules', 'typescript', 'bin', 'tsc'),
  ];
  const found = candidates.find(candidate => existsSync(candidate));
  if (!found) {
    throw new Error(`TypeScript compiler script (typescript/bin/tsc) not found. Checked:\n${candidates.join('\n')}`);
  }
  return found;
}

function listFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out.sort();
}

function replaceExact(text, from, to, label) {
  if (!text.includes(from)) {
    throw new Error(`Expected passage not found while rewriting ${label}: ${from.slice(0, 80)}`);
  }
  return text.replace(from, to);
}

/**
 * Points a Skill's shipped pages and scripts at the compiled files, wherever a source file is named.
 * A script that the package doesn't hold keeps its name, and the audit refuses it.
 */
function rewriteScriptNames(targetDir, skill) {
  const skillDir = join(targetDir, 'skills', skill);
  const compiled = name => existsSync(join(skillDir, 'scripts', `${name}.js`));
  for (const file of listFiles(skillDir)) {
    const text = readNormalizedUtf8(file);
    const rewritten = file.endsWith('.md')
      ? text.replace(/\bnode scripts\/([a-z0-9-]+)\.ts\b/g, (command, name) => compiled(name)
        ? `node node_modules/${DIST_PACKAGE_JSON.name}/skills/${skill}/scripts/${name}.js` : command)
      : text.replace(/\b([a-z0-9-]+)\.ts\b/g, (source, name) => compiled(name) ? `${name}.js` : source);
    if (rewritten !== text) writeFileSync(file, rewritten);
  }
}

function rewriteShippedFiles(targetDir) {
  const pwSkillPath = join(targetDir, 'skills', 'khai-playwright', 'SKILL.md');
  let pw = readNormalizedUtf8(pwSkillPath);
  pw = replaceExact(
    pw,
    'Run the shared [object checker](scripts/check-object.ts) from this Skill directory with Node.js 24 or later. It accepts a mixed batch and selects each reference from the file\'s YAML `type`. With `--type`, it challenges each file against the specified type and still requires its YAML declaration.\n\n```sh\nnpm ci --ignore-scripts\nnode scripts/check-object.ts /path/to/first-object.md /path/to/second-object.md\nnode scripts/check-object.ts --type plan /path/to/plan.md\n```\n\nFollow the applicable canonical template and verify its required headings, metadata and structural relationships before handoff. Where a required CI check covers the file, it must pass too; where none does, this duty is yours alone. Run this final check sequence:\n\n1. Run `node scripts/check-object.ts` (from this Skill directory) on each authored object.\n2. From a KHAI PLAYS checkout, after `npm ci` in `playmaking/opera/shared/lang-check`, run the separate language checker (`playmaking/opera/shared/lang-check/lang-check.mjs`) on the Play or Pattern root — first advisory (`node lang-check.mjs /path/to/play.md`), then gated (`node lang-check.mjs --gate-detection /path/to/play.md`).\n3. Check the Sourcebook in its own language-checker run (`node lang-check.mjs /path/to/sourcebook.md`, then with `--gate-detection`).',
    'Run the shared [object checker](scripts/check-object.js) from the installed package (`@kaihacksai/khai-plays-opera`) with Node.js 24 or later. It accepts a mixed batch and selects each reference from the file\'s YAML `type`. With `--type`, it challenges each file against the specified type and still requires its YAML declaration.\n\n```sh\nnode node_modules/@kaihacksai/khai-plays-opera/skills/khai-playwright/scripts/check-object.js /path/to/first-object.md /path/to/second-object.md\nnode node_modules/@kaihacksai/khai-plays-opera/skills/khai-playwright/scripts/check-object.js --type plan /path/to/plan.md\n```\n\nFollow the applicable canonical template and verify its required headings, metadata and structural relationships before handoff. Where a required CI check covers the file, it must pass too; where none does, this duty is yours alone. Run this final check sequence using the installed package (or its `khai-check-object` and `khai-lang-check` binaries):\n\n1. Run `node node_modules/@kaihacksai/khai-plays-opera/skills/khai-playwright/scripts/check-object.js` on each authored object.\n2. Run the bundled language checker on the Play or Pattern root — first advisory (`node node_modules/@kaihacksai/khai-plays-opera/tools/lang-check/lang-check.mjs /path/to/play.md`), then gated (`node node_modules/@kaihacksai/khai-plays-opera/tools/lang-check/lang-check.mjs --gate-detection /path/to/play.md`).\n3. Check the Sourcebook in its own language-checker run (`node node_modules/@kaihacksai/khai-plays-opera/tools/lang-check/lang-check.mjs /path/to/sourcebook.md`, then with `--gate-detection`).',
    'dist/skills/khai-playwright/SKILL.md',
  );
  pw = replaceExact(
    pw,
    'Existing integrations can still use the [Persona checker](scripts/check-persona.ts) with one or more Persona paths. Run `npm test` for the checker tests and `npm run typecheck` for strict TypeScript checking.',
    'Existing integrations can still use the [Persona checker](scripts/check-persona.js) (or the `khai-check-persona` binary) with one or more Persona paths.',
    'dist/skills/khai-playwright/SKILL.md (Persona checker)',
  );
  writeFileSync(pwSkillPath, pw);

  const loreDocPath = join(targetDir, 'skills', 'khai-dramaturg', 'references', 'lore-index.md');
  let lore = readNormalizedUtf8(loreDocPath);
  lore = replaceExact(
    lore,
    'Use Node.js 24 and Git. From the Dramaturg Skill directory install the locked dependencies with `npm ci --ignore-scripts`. Run these scripts against a supplied repository. The scripts read tracked Markdown at a full commit SHA and write JSON to standard output. Save the output outside the authored holdings when you need to reuse it.\n\n```sh\nnode scripts/build-lore-index.ts --repo "$REPOSITORY" --revision "$REVISION" > lore-index.json\nnode scripts/query-lore.ts --index lore-index.json --kind publication --key \'doi:10.1037/0022-3514.81.1.33\'\nnode scripts/query-lore.ts --index lore-index.json --kind claim --key \'playmaking/opera/foundations/common-pool-governance.md#self-governance\'\n```',
    'Use Node.js 24 and Git. Run these scripts from the installed package `@kaihacksai/khai-plays-opera` (or its `khai-build-lore-index` and `khai-query-lore` binaries) against a supplied repository. The scripts read tracked Markdown at a full commit SHA and write JSON to standard output. Save the output outside the authored holdings when you need to reuse it.\n\n```sh\nnode node_modules/@kaihacksai/khai-plays-opera/skills/khai-dramaturg/scripts/build-lore-index.js --repo "$REPOSITORY" --revision "$REVISION" > lore-index.json\nnode node_modules/@kaihacksai/khai-plays-opera/skills/khai-dramaturg/scripts/query-lore.js --index lore-index.json --kind publication --key \'doi:10.1037/0022-3514.81.1.33\'\nnode node_modules/@kaihacksai/khai-plays-opera/skills/khai-dramaturg/scripts/query-lore.js --index lore-index.json --kind claim --key \'playmaking/opera/foundations/common-pool-governance.md#self-governance\'\n```',
    'dist/skills/khai-dramaturg/references/lore-index.md',
  );
  writeFileSync(loreDocPath, lore);
  rewriteScriptNames(targetDir, 'khai-dramaturg');

  const lcReadmePath = join(targetDir, 'tools', 'lang-check', 'README.md');
  let lc = readNormalizedUtf8(lcReadmePath);
  lc = replaceExact(
    lc,
    'From the shared unit, install the locked dependencies with `npm ci --offline` if the local npm cache already contains them. Otherwise, run `npm ci`.\n\n```sh\nnpm ci --offline\nnode lang-check.mjs [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...\nnpm test\n```',
    'Run the bundled checker from the installed package `@kaihacksai/khai-plays-opera` (or its `khai-lang-check` binary):\n\n```sh\nnode node_modules/@kaihacksai/khai-plays-opera/tools/lang-check/lang-check.mjs [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...\n```',
    'dist/tools/lang-check/README.md',
  );
  writeFileSync(lcReadmePath, lc);

  // Rewrite USAGE in lang-check.mjs so packaged zero-arg runs name the installed bin (F3).
  const lcScriptPath = join(targetDir, 'tools', 'lang-check', 'lang-check.mjs');
  let lcScript = readNormalizedUtf8(lcScriptPath);
  lcScript = replaceExact(
    lcScript,
    "const USAGE = 'usage: node lang-check.mjs [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...';",
    "const USAGE = 'usage: khai-lang-check [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...';",
    'dist/tools/lang-check/lang-check.mjs USAGE',
  );
  writeFileSync(lcScriptPath, lcScript);

  // Rewrite compiled Usage strings in object-structure.js so zero-arg runs never mention missing .ts files (F8).
  const objStructPath = join(targetDir, 'skills', 'khai-playwright', 'scripts', 'object-structure.js');
  let objStruct = readNormalizedUtf8(objStructPath);
  objStruct = replaceExact(
    objStruct,
    'Usage: node scripts/check-persona.ts [--] <persona.md> [<persona.md> ...]',
    'Usage: khai-check-persona [--] <persona.md> [<persona.md> ...]',
    'dist object-structure.js persona usage',
  );
  objStruct = replaceExact(
    objStruct,
    'Usage: node scripts/check-object.ts [--type <${objectTypes.join(\'|\')}>] [--] <file.md> [<file.md> ...]',
    'Usage: khai-check-object [--type <${objectTypes.join(\'|\')}>] [--] <file.md> [<file.md> ...]',
    'dist object-structure.js object usage',
  );
  writeFileSync(objStructPath, objStruct);
}

function addShebangs(targetDir) {
  for (const rel of BIN_JS_FILES) {
    const file = join(targetDir, rel);
    const content = readNormalizedUtf8(file);
    if (!content.startsWith('#!/usr/bin/env node\n')) {
      writeFileSync(file, '#!/usr/bin/env node\n' + content);
    }
    chmodSync(file, 0o755);
  }
  chmodSync(join(targetDir, 'tools', 'lang-check', 'lang-check.mjs'), 0o755);

  // Entrypoint symlink guards are fixed at source (Item 47a lang-check, Item 47b khai-dramaturg), not patched in dist/.
}

function auditShippedFiles(targetDir) {
  const allFiles = listFiles(targetDir);
  const badCommand = /scripts\/[a-z0-9-]+\.ts\b|\bnpm ci\b|KHAI PLAYS checkout|\bbuild\.mjs\b|\bbuild\.test\.mjs\b/;
  const badScriptTs = /scripts\/[a-z0-9-]+\.ts\b/;
  for (const file of allFiles) {
    const rel = toPosix(relative(targetDir, file));
    if (file.endsWith('.md')) {
      const text = readNormalizedUtf8(file);
      const match = badCommand.exec(text);
      if (match) {
        throw new Error(`Shipped doc ${rel} contains repo-only reference: ${match[0]}`);
      }
      const withoutCode = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
      for (const link of withoutCode.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
        const target = link[1].split('#')[0].split('?')[0];
        if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//')) continue;
        const resolved = resolve(dirname(file), target);
        if (!isInside(targetDir, resolved)) {
          throw new Error(`Shipped doc ${rel} links outside dist/: ${link[1]}`);
        }
        if (!existsSync(resolved)) {
          throw new Error(`Shipped doc ${rel} has broken link: ${link[1]}`);
        }
      }
    } else if (file.endsWith('.js') || file.endsWith('.mjs')) {
      const text = readNormalizedUtf8(file);
      const match = badScriptTs.exec(text);
      if (match) {
        throw new Error(`Shipped script ${rel} references missing TypeScript path: ${match[0]}`);
      }
    }
  }
}

export function buildDist(outDir = distDir) {
  const targetDir = resolve(outDir);
  const canonicalDist = canonicalForCompare(distDir);
  const canonicalTarget = canonicalForCompare(targetDir);
  if (canonicalTarget === canonicalDist) {
    rmSync(targetDir, { recursive: true, force: true });
  } else {
    const canonicalTmp = canonicalForCompare(tmpdir());
    if (!isStrictlyInside(canonicalTmp, canonicalTarget)) {
      throw new Error(`Refusing unsafe output dir (must be dist/ or strictly inside temp dir): ${targetDir}`);
    }
    let existing;
    try {
      existing = lstatSync(targetDir);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (existing) {
      if (!existing.isDirectory()) {
        throw new Error(`Refusing non-directory output target: ${targetDir}`);
      }
      if (readdirSync(targetDir).length > 0) {
        throw new Error(`Refusing non-empty output dir outside dist/: ${targetDir}`);
      }
    }
  }
  mkdirSync(targetDir, { recursive: true });

  const tscScript = findTscScript();

  // Copy consumer package metadata (separate shipped README.dist.md)
  cpSync(join(companyDir, 'AGENTS.md'), join(targetDir, 'AGENTS.md'));
  cpSync(join(companyDir, 'README.dist.md'), join(targetDir, 'README.md'));
  cpSync(join(repoRoot, 'LICENSE.md'), join(targetDir, 'LICENSE.md'));
  writeFileSync(join(targetDir, 'package.json'), JSON.stringify(DIST_PACKAGE_JSON, null, 2) + '\n');

  // Copy Skills + shared assets + compiled scripts (never 10-intent/ or evaluation/)
  for (const skill of INCLUDED_SKILLS) {
    const src = join(skillsDir, skill);
    const dst = join(targetDir, 'skills', skill);
    mkdirSync(dst, { recursive: true });
    cpSync(join(src, 'SKILL.md'), join(dst, 'SKILL.md'));
    cpSync(join(src, 'references'), join(dst, 'references'), { recursive: true });

    const manifestPath = join(src, 'shared.json');
    if (existsSync(manifestPath)) {
      const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
      for (const [asset, relTarget] of Object.entries(manifest.shared ?? {})) {
        if (!/^[a-z0-9-]+$/.test(asset)) {
          throw new Error(`Invalid shared asset name in ${skill}/shared.json: ${asset}`);
        }
        const source = join(sharedDir, asset, `${asset}.md`);
        if (!existsSync(source)) {
          throw new Error(`Unknown shared asset "${asset}" referenced by ${skill}/shared.json`);
        }
        const dest = resolve(dst, relTarget);
        if (!isStrictlyInside(dst, dest)) {
          throw new Error(`Shared asset target escapes ${skill} directory: ${relTarget}`);
        }
        mkdirSync(dirname(dest), { recursive: true });
        cpSync(source, dest);
        if (!readFileSync(source).equals(readFileSync(dest))) {
          throw new Error(`Byte mismatch after placing shared asset "${asset}" into ${skill}/${relTarget}`);
        }
      }
    }

    if (SCRIPT_SKILLS.includes(skill)) {
      const scriptsSrc = join(src, 'scripts');
      const scriptsOut = join(dst, 'scripts');
      const typeRoots = join(src, 'node_modules', '@types');
      const sources = readdirSync(scriptsSrc)
        .filter(name => name.endsWith('.ts') && !name.endsWith('.test.ts'))
        .sort()
        .map(name => join(scriptsSrc, name));
      mkdirSync(scriptsOut, { recursive: true });
      execFileSync(process.execPath, [
        tscScript,
        '--module', 'nodenext',
        '--moduleResolution', 'nodenext',
        '--target', 'es2024',
        '--strict',
        '--skipLibCheck',
        '--rewriteRelativeImportExtensions',
        '--outDir', scriptsOut,
        ...(existsSync(typeRoots) ? ['--typeRoots', typeRoots] : []),
        '--types', 'node',
        ...sources,
      ], { cwd: src, stdio: 'inherit', windowsHide: true });
    }
  }

  // Bundle lang-check (D8) — runtime files only
  const langCheckSrc = join(sharedDir, 'lang-check');
  const langCheckDst = join(targetDir, 'tools', 'lang-check');
  mkdirSync(langCheckDst, { recursive: true });
  cpSync(join(langCheckSrc, 'lang-check.mjs'), join(langCheckDst, 'lang-check.mjs'));
  cpSync(join(langCheckSrc, 'README.md'), join(langCheckDst, 'README.md'));

  // Apply shipped-file rewrites and executable bin shebangs
  rewriteShippedFiles(targetDir);
  addShebangs(targetDir);

  // Self-audit exclusions and shipped Markdown/JS references
  const emitted = listFiles(targetDir).map(file => toPosix(relative(targetDir, file)));
  const forbidden = emitted.filter(rel =>
    rel !== 'package.json' && FORBIDDEN_PATTERNS.some(pattern => pattern.test(rel))
  );
  if (forbidden.length) {
    throw new Error(`Forbidden files emitted into dist:\n${forbidden.join('\n')}`);
  }
  auditShippedFiles(targetDir);
  return emitted;
}

if (isMainModule()) {
  const emitted = buildDist(distDir);
  console.log(`Built ${emitted.length} files into ${toPosix(relative(repoRoot, distDir))}/`);
}
