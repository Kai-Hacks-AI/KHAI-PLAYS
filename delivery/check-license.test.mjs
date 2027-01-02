// Tests for delivery/check-license.mjs and its integration into delivery/check-templates.mjs (company/238).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  SPDX_SOURCE,
  SPDX_VERSION,
  checkLicenseSidecar,
  checkMarkdownLicense,
  validateSpdxIdentifier,
} from './check-license.mjs';
import { classifyPath, parseFrontMatter, runTemplateCheck } from './check-templates.mjs';

const checkMd = (rel, text, opts = {}) => checkMarkdownLicense(rel, text, { parseFrontMatter, ...opts });

const DEFAULT_REGISTRY = fileURLToPath(new URL('./units.json', import.meta.url));
const CHECK_TEMPLATES_BIN = fileURLToPath(new URL('./check-templates.mjs', import.meta.url));
const CHECK_LICENSE_PATH = fileURLToPath(new URL('./check-license.mjs', import.meta.url));
const SPDX_DATA_PATH = fileURLToPath(new URL('./spdx-licenses.json', import.meta.url));

const TOOLS_DIR = process.env.TEMPLATE_TOOLS_DIR;
const REGISTRY = process.env.TEMPLATE_REGISTRY;
const HAS_TOOLS = Boolean(TOOLS_DIR && REGISTRY);
if (!HAS_TOOLS && process.env.CI) {
  throw new Error('TEMPLATE_TOOLS_DIR and TEMPLATE_REGISTRY must be set in CI.');
}
const SKIP_REASON = HAS_TOOLS
  ? false
  : 'Set TEMPLATE_TOOLS_DIR and TEMPLATE_REGISTRY to run tool-backed integration tests locally.';

function makeRepo(t, baseFiles, headFiles) {
  const dir = mkdtempSync(join(tmpdir(), 'license-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Test');
  const apply = files => {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(dir, ...rel.split('/'));
      if (content === null) {
        rmSync(full, { force: true });
      } else {
        mkdirSync(dirname(full), { recursive: true });
        writeFileSync(full, content, 'utf8');
      }
    }
  };
  apply(baseFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'base');
  const base = git('rev-parse', 'HEAD');
  apply(headFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'head');
  const revision = git('rev-parse', 'HEAD');
  return { dir, base, revision };
}

test('pinned spdx-licenses.json provenance and baseline entries', () => {
  const data = JSON.parse(readFileSync(SPDX_DATA_PATH, 'utf8'));
  assert.equal(data.source, 'spdx/license-list-data');
  assert.equal(data.version, 'v3.29.0');
  assert.equal(SPDX_SOURCE, data.source);
  assert.equal(SPDX_VERSION, data.version);
  assert.ok(Array.isArray(data.licenses) && data.licenses.length > 600);
  assert.equal(new Set(data.licenses).size, data.licenses.length);
  const sorted = [...data.licenses].sort();
  assert.deepEqual(data.licenses, sorted);
  for (const id of ['CC-BY-NC-SA-4.0', 'MIT', 'CC0-1.0', 'Apache-2.0', 'GPL-3.0-or-later']) {
    assert.ok(data.licenses.includes(id), `missing ${id}`);
  }
  assert.ok(!data.licenses.includes('NOASSERTION'));
  assert.ok(!data.licenses.includes('NONE'));
});

test('validateSpdxIdentifier accepts official SPDX IDs and custom LicenseRef-* IDs', () => {
  for (const id of ['CC-BY-NC-SA-4.0', 'MIT', 'CC0-1.0', 'Apache-2.0', 'GPL-3.0-or-later']) {
    assert.deepEqual(validateSpdxIdentifier(id), { ok: true, kind: 'spdx', value: id });
  }
  for (const id of ['LicenseRef-KHAI-Custom', 'LicenseRef-example.org-1.0']) {
    assert.deepEqual(validateSpdxIdentifier(id), { ok: true, kind: 'custom', value: id });
  }
});

test('validateSpdxIdentifier rejects invalid values with plain-English messages and casing hints', () => {
  const mit = validateSpdxIdentifier('mit');
  assert.equal(mit.ok, false);
  assert.match(mit.message, /MIT/);

  const cc = validateSpdxIdentifier('cc-by-nc-sa-4.0');
  assert.equal(cc.ok, false);
  assert.match(cc.message, /CC-BY-NC-SA-4\.0/);

  for (const bad of [
    null,
    undefined,
    42,
    '',
    ' MIT',
    'MIT ',
    'MIT  ',
    'Apache 2.0',
    'NOASSERTION',
    'NONE',
    'LicenseRef-',
    'LicenseRef-bad space',
    'LicenseRef-bad_underscore',
    'Proprietary',
  ]) {
    const res = validateSpdxIdentifier(bad);
    assert.equal(res.ok, false, `expected ${JSON.stringify(bad)} to be rejected`);
    assert.equal(typeof res.message, 'string');
    assert.ok(res.message.length > 0);
  }
});

test('checkMarkdownLicense accepts valid, quoted, commented, and absent license fields', { skip: SKIP_REASON }, () => {
  assert.deepEqual(checkMd('a.md', '# No front matter\n\nBody.\n'), []);
  assert.deepEqual(checkMd('a.md', '---\ntitle: Demo\n---\n\nBody.\n'), []);
  assert.deepEqual(checkMd('a.md', '---\ntitle: Demo\nlicense: MIT\n---\n'), []);
  assert.deepEqual(checkMd('a.md', '---\nlicense: CC-BY-NC-SA-4.0\n...\n'), []);
  assert.deepEqual(checkMd('a.md', "---\nlicense: 'MIT'\n---\n"), []);
  assert.deepEqual(checkMd('a.md', '---\nlicense: "CC-BY-NC-SA-4.0"\n---\n'), []);
  assert.deepEqual(checkMd('a.md', '---\nlicense: MIT # repo notice\n---\n'), []);
  assert.deepEqual(checkMd('a.md', '---\nlicense: "Apache-2.0" # quoted note\n---\n'), []);
  assert.deepEqual(checkMd('a.md', '---\nlicense: LicenseRef-KHAI-Custom\n---\n'), []);
  assert.deepEqual(checkMd('a.md', '\uFEFF---\r\nlicense: CC0-1.0\r\n---\r\n'), []);
  // Unclosed front matter is skipped cleanly (template compliance owns malformed front matter).
  assert.deepEqual(checkMd('a.md', '---\nlicense: bogus\n'), []);
});

test('checkMarkdownLicense rejects empty, block, list, mapping, duplicate, malformed, and invalid values', { skip: SKIP_REASON }, () => {
  const cases = [
    ['empty value', '---\nlicense:\n---\n', 2],
    ['empty with comment', '---\nlicense: # nothing\n---\n', 2],
    ['list block', '---\nlicense:\n  - MIT\n---\n', 2],
    ['unindented dash list', '---\nlicense:\n- MIT\n---\n', 2],
    ['mapping block', '---\nlicense:\n  id: MIT\n---\n', 2],
    ['inline array', '---\nlicense: [MIT]\n---\n', 2],
    ['inline map', '---\nlicense: { id: MIT }\n---\n', 2],
    ['block scalar', '---\nlicense: |\n  MIT\n---\n', 2],
    ['duplicate keys', '---\nlicense: MIT\nlicense: Apache-2.0\n---\n', 3],
    ['unclosed single quote', "---\nlicense: 'MIT\n---\n", 2],
    ['unclosed double quote', '---\nlicense: "MIT\n---\n', 2],
    ['trailing text after quote', '---\nlicense: "MIT" extra\n---\n', 2],
    ['comment without space after quote', '---\nlicense: "MIT"#note\n---\n', 2],
    ['wrong case', '---\ntitle: X\nlicense: mit\n---\n', 3],
    ['NOASSERTION', '---\nlicense: NOASSERTION\n---\n', 2],
    ['NONE', '---\nlicense: NONE\n---\n', 2],
    ['padded quote', '---\nlicense: " MIT "\n---\n', 2],
    ['bare LicenseRef-', '---\nlicense: LicenseRef-\n---\n', 2],
    ['invented name', '---\nlicense: Proprietary\n---\n', 2],
    ['escaped whitespace', '---\nlicense: "MIT\\n"\n---\n', 2],
  ];

  for (const [label, text, expectedLine] of cases) {
    const diags = checkMd('plays/demo/doc.md', text);
    assert.ok(diags.length >= 1, `expected failure for ${label}`);
    assert.equal(diags[0].path, 'plays/demo/doc.md', `wrong path for ${label}`);
    assert.equal(diags[0].line, expectedLine, `wrong line for ${label}: ${JSON.stringify(diags)}`);
  }
  const dup = checkMd('plays/demo/doc.md', '---\nlicense: MIT\nlicense: Apache-2.0\n---\n');
  assert.match(dup[0].message, /Duplicate/i);
  const wrongCase = checkMd('plays/demo/doc.md', '---\nlicense: mit\n---\n');
  assert.match(wrongCase[0].message, /MIT/);
});

test('checkLicenseSidecar validates REUSE .license sidecars and preserves unknown rights', () => {
  assert.deepEqual(
    checkLicenseSidecar('plays/demo/img.png.license', 'SPDX-License-Identifier: CC-BY-NC-SA-4.0\n', true),
    [],
  );
  assert.deepEqual(
    checkLicenseSidecar('plays/demo/img.png.license', '# SPDX-License-Identifier: MIT\n', true),
    [],
  );
  assert.deepEqual(
    checkLicenseSidecar('plays/demo/img.png.license', 'SPDX-License-Identifier: LicenseRef-test\n', true),
    [],
  );
  // Attribution/origin only: no SPDX-License-Identifier line -> unknown rights stay unknown.
  assert.deepEqual(
    checkLicenseSidecar(
      'plays/demo/source.txt.license',
      'Origin: Archive copy.\nRights: Unknown; no licence asserted.\n',
      true,
    ),
    [],
  );
  // Multiple valid lines.
  assert.deepEqual(
    checkLicenseSidecar(
      'plays/demo/img.png.license',
      '# SPDX-License-Identifier: MIT\n# SPDX-License-Identifier: CC0-1.0\n',
      true,
    ),
    [],
  );
  // Invalid line reports exact 1-based line number.
  const bad = checkLicenseSidecar(
    'plays/demo/img.png.license',
    'Origin: Example.\n# SPDX-License-Identifier: MIT\n# SPDX-License-Identifier: cc-by-nc-sa-4.0\n',
    true,
  );
  assert.equal(bad.length, 1);
  assert.equal(bad[0].line, 3);
  assert.match(bad[0].message, /CC-BY-NC-SA-4\.0/);

  // Empty SPDX-License-Identifier line fails.
  const emptyId = checkLicenseSidecar('plays/demo/img.png.license', 'SPDX-License-Identifier:   \n', true);
  assert.equal(emptyId.length, 1);
  assert.equal(emptyId[0].line, 1);

  // Empty sidecar fails.
  const emptyFile = checkLicenseSidecar('plays/demo/img.png.license', '   \n\n', true);
  assert.equal(emptyFile.length, 1);
  assert.match(emptyFile[0].message, /non-empty UTF-8/i);

  // NUL byte fails.
  const nulFile = checkLicenseSidecar('plays/demo/img.png.license', 'SPDX-License-Identifier: MIT\0\n', true);
  assert.equal(nulFile.length, 1);
  assert.match(nulFile[0].message, /non-empty UTF-8/i);

  // Orphan sidecar fails.
  const orphan = checkLicenseSidecar(
    'plays/demo/missing.png.license',
    'SPDX-License-Identifier: MIT\n',
    false,
  );
  assert.equal(orphan.length, 1);
  assert.equal(orphan[0].line, 1);
  assert.match(orphan[0].message, /Orphan licence sidecar/);
});

test('runTemplateCheck integrates license checks for active-collection non-P markdown and .license sidecars', { skip: SKIP_REASON }, async t => {
  const dummyTools = mkdtempSync(join(tmpdir(), 'no-tools-'));
  t.after(() => rmSync(dummyTools, { recursive: true, force: true }));

  const valid = makeRepo(t, {}, {
    'plays/README.md': '---\nlicense: CC-BY-NC-SA-4.0\n---\n\n# Plays\n',
    'productions/prod-1/notes.md': '---\nlicense: MIT\n---\n\n# Notes\n',
    'plays/demo/source.bin': 'binary-placeholder\n',
    'plays/demo/source.bin.license': 'Origin: Demo archive.\nRights: Unknown.\n',
    'plays/demo/art.bin': 'art-placeholder\n',
    'plays/demo/art.bin.license': '# SPDX-License-Identifier: CC0-1.0\n',
  });
  const okRes = await runTemplateCheck({
    repo: valid.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: valid.base, revision: valid.revision,
  });
  assert.equal(okRes.ok, true, JSON.stringify(okRes, null, 2));
  assert.equal(okRes.licenseCheck.ran, true);
  assert.deepEqual(okRes.licenseCheck.diagnostics, []);

  // Invalid license in non-P markdown fails without needing OPERA tools.
  const badMd = makeRepo(t, {}, {
    'productions/prod-1/notes.md': '---\nlicense: mit\n---\n\n# Notes\n',
  });
  const badMdRes = await runTemplateCheck({
    repo: badMd.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: badMd.base, revision: badMd.revision,
  });
  assert.equal(badMdRes.ok, false);
  assert.equal(badMdRes.licenseCheck.ran, true);
  assert.equal(badMdRes.licenseCheck.diagnostics.length, 1);
  assert.equal(badMdRes.licenseCheck.diagnostics[0].path, 'productions/prod-1/notes.md');
  assert.match(badMdRes.licenseCheck.diagnostics[0].message, /MIT/);

  // Orphan and invalid .license sidecars fail.
  const badSidecar = makeRepo(t, {}, {
    'plays/demo/orphan.bin.license': 'SPDX-License-Identifier: MIT\n',
    'plays/demo/present.bin': 'ok\n',
    'plays/demo/present.bin.license': 'Origin: Demo.\n# SPDX-License-Identifier: NOASSERTION\n',
  });
  const badSidecarRes = await runTemplateCheck({
    repo: badSidecar.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: badSidecar.base, revision: badSidecar.revision,
  });
  assert.equal(badSidecarRes.ok, false);
  assert.equal(badSidecarRes.licenseCheck.ran, true);
  assert.equal(badSidecarRes.licenseCheck.diagnostics.length, 2);

  // Scope exclusions: delivery/, commissions/, company/post/, company/meetings/, company/register/, historicalEvidence.
  const skipped = makeRepo(t, {}, {
    'delivery/sample.md': '---\nlicense: bogus\n---\n',
    'plays/demo/commissions/c1/brief.md': '---\nlicense: bogus\n---\n',
    'company/post/fly-floor/2027-01/01-test-1.md': '---\nlicense: bogus\n---\n',
    'company/meetings/m1/question.md': '---\nlicense: bogus\n---\n',
    'company/register/demo/1.md': '---\nlicense: bogus\n---\n',
    'plays/demo/rehearsals/r1/note.md': '---\nlicense: bogus\n---\n',
    'plays/demo/rehearsals/r1/orphan.bin.license': 'SPDX-License-Identifier: bogus\n',
  });
  const skippedRes = await runTemplateCheck({
    repo: skipped.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: skipped.base, revision: skipped.revision,
  });
  assert.equal(skippedRes.ok, true);
  assert.equal(skippedRes.licenseCheck.ran, false);
  assert.deepEqual(skippedRes.licenseCheck.diagnostics, []);

  // CLI stderr prints check-license.mjs diagnostics on failure.
  assert.throws(() => {
    execFileSync(process.execPath, [
      CHECK_TEMPLATES_BIN,
      '--repo', badMd.dir,
      '--tools-dir', dummyTools,
      '--registry', DEFAULT_REGISTRY,
      '--base', badMd.base,
      '--revision', badMd.revision,
    ], { encoding: 'utf8', stdio: 'pipe' });
  }, err => {
    assert.equal(err.status, 1);
    assert.match(err.stderr, /check-license\.mjs \(1 diagnostics\)/);
    assert.match(err.stderr, /productions\/prod-1\/notes\.md:2:/);
    return true;
  });
});

test('unit door README.md with front matter is still not exempted even with valid license: MIT', { skip: SKIP_REASON }, () => {
  const doorWithLicense = '---\nlicense: MIT\n---\n\n# Demo\n\nCome in.\n';
  const cls = classifyPath('plays/demo/README.md', doorWithLicense, []);
  assert.equal(cls.check, true);
  assert.notEqual(cls.reason, 'door');
});

test('runTemplateCheck still rejects unit door README.md carrying front matter with valid license: MIT', { skip: SKIP_REASON }, async t => {
  const r = makeRepo(t, {}, {
    'plays/demo/README.md': '---\nlicense: MIT\n---\n\n# Demo\n\nCome in.\n',
  });
  const res = await runTemplateCheck({
    repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.deepEqual(res.pFiles, ['plays/demo/README.md']);
  assert.equal(res.objectCheck.exitCode, 1);
  assert.equal(res.licenseCheck.ran, true);
  assert.deepEqual(res.licenseCheck.diagnostics, []);
});

test('runTemplateCheck flags orphan .license sidecar when target file is deleted', { skip: SKIP_REASON }, async t => {
  const dummyTools = mkdtempSync(join(tmpdir(), 'no-tools-'));
  t.after(() => rmSync(dummyTools, { recursive: true, force: true }));

  const r = makeRepo(
    t,
    {
      'plays/demo/source.txt': 'Original source text for deletion test.\n',
      'plays/demo/source.txt.license': 'SPDX-License-Identifier: MIT\n',
    },
    {
      'plays/demo/source.txt': null,
    },
  );
  const res = await runTemplateCheck({
    repo: r.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.equal(res.licenseCheck.ran, true);
  assert.equal(res.licenseCheck.diagnostics.length, 1);
  assert.equal(res.licenseCheck.diagnostics[0].path, 'plays/demo/source.txt.license');
  assert.match(res.licenseCheck.diagnostics[0].message, /Orphan licence sidecar/);
});

test('runTemplateCheck flags orphan .license sidecar when target file is renamed', { skip: SKIP_REASON }, async t => {
  const dummyTools = mkdtempSync(join(tmpdir(), 'no-tools-'));
  t.after(() => rmSync(dummyTools, { recursive: true, force: true }));

  const body = 'Original source text long enough for git rename detection.\n';
  const r = makeRepo(
    t,
    {
      'plays/demo/source.txt': body,
      'plays/demo/source.txt.license': 'SPDX-License-Identifier: MIT\n',
    },
    {
      'plays/demo/source.txt': null,
      'plays/demo/renamed.txt': body,
    },
  );
  const res = await runTemplateCheck({
    repo: r.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.equal(res.licenseCheck.ran, true);
  assert.equal(res.licenseCheck.diagnostics.length, 1);
  assert.equal(res.licenseCheck.diagnostics[0].path, 'plays/demo/source.txt.license');
  assert.match(res.licenseCheck.diagnostics[0].message, /Orphan licence sidecar/);
});

function unpackOlderWorkflow(t, { includeLicenseModule = false, includeSpdx = false, includeLangCheck = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'older-workflow-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const deliv = join(dir, 'delivery');
  mkdirSync(deliv, { recursive: true });
  copyFileSync(CHECK_TEMPLATES_BIN, join(deliv, 'check-templates.mjs'));
  copyFileSync(DEFAULT_REGISTRY, join(deliv, 'units.json'));
  if (includeLicenseModule) copyFileSync(CHECK_LICENSE_PATH, join(deliv, 'check-license.mjs'));
  if (includeSpdx) copyFileSync(SPDX_DATA_PATH, join(deliv, 'spdx-licenses.json'));
  if (includeLangCheck && TOOLS_DIR) symlinkSync(join(TOOLS_DIR, 'lang-check'), join(dir, 'lang-check'));
  return {
    toolsDir: dir,
    checker: join(deliv, 'check-templates.mjs'),
    registry: join(deliv, 'units.json'),
  };
}

test('older workflow unpacking without check-license.mjs or spdx-licenses.json passes with a single-line notice', { skip: SKIP_REASON }, t => {
  const unpacked = unpackOlderWorkflow(t, { includeLangCheck: true });
  const r = makeRepo(
    t,
    { 'plays/demo/notes.txt': 'Initial notes.\n' },
    { 'plays/demo/notes.txt': 'Updated notes.\n' },
  );

  const run = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', r.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', r.base,
    '--revision', r.revision,
  ], { encoding: 'utf8' });
  assert.equal(run.status, 0, `expected exit 0, got ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`);
  const lines = run.stdout.trim().split(/\r?\n/);
  const skipLines = lines.filter(line => /Licence check skipped/i.test(line));
  assert.equal(skipLines.length, 1, `expected single-line skip notice, got stdout:\n${run.stdout}`);
  assert.match(skipLines[0], /check-license\.mjs/);
  assert.match(skipLines[0], /spdx-licenses\.json/);
  assert.equal(lines.at(-1), 'PASS');

  const jsonRun = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', r.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', r.base,
    '--revision', r.revision,
    '--json',
  ], { encoding: 'utf8' });
  assert.equal(jsonRun.status, 0, `expected exit 0 for --json, got ${jsonRun.status}\nstderr: ${jsonRun.stderr}`);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.licenseCheck.ran, false);
  assert.equal(typeof parsed.licenseCheck.skippedReason, 'string');
  assert.ok(!/[\r\n]/.test(parsed.licenseCheck.skippedReason));
  assert.equal(parsed.licenseCheck.skippedReason, skipLines[0]);
  assert.deepEqual(parsed.licenseCheck.diagnostics, []);

  // Also ensure active-collection non-P markdown and orphan .license sidecars do not crash when license files are absent.
  const activeRepo = makeRepo(
    t,
    {
      'plays/demo/source.txt': 'Source.\n',
      'plays/demo/source.txt.license': 'SPDX-License-Identifier: MIT\n',
    },
    {
      'plays/demo/source.txt': null,
      'productions/prod-1/notes.md': '---\nlicense: mit\n---\n\n# Notes\n',
      'plays/demo/other.bin': 'data\n',
      'plays/demo/other.bin.license': 'SPDX-License-Identifier: NOASSERTION\n',
    },
  );
  const activeRun = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', activeRepo.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', activeRepo.base,
    '--revision', activeRepo.revision,
  ], { encoding: 'utf8' });
  assert.equal(activeRun.status, 0, `expected exit 0 on active paths, got ${activeRun.status}\nstderr: ${activeRun.stderr}`);
  assert.match(activeRun.stdout, /Licence check skipped/);
  assert.match(activeRun.stdout, /\bPASS\b/);
});

test('older workflow unpacking with check-license.mjs but without spdx-licenses.json degrades cleanly', { skip: SKIP_REASON }, t => {
  const unpacked = unpackOlderWorkflow(t, { includeLicenseModule: true, includeSpdx: false, includeLangCheck: true });
  const r = makeRepo(
    t,
    { 'plays/demo/notes.txt': 'Initial notes.\n' },
    { 'plays/demo/notes.txt': 'Updated notes.\n' },
  );

  const run = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', r.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', r.base,
    '--revision', r.revision,
  ], { encoding: 'utf8' });
  assert.equal(run.status, 0, `expected exit 0, got ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}`);
  const lines = run.stdout.trim().split(/\r?\n/);
  const skipLines = lines.filter(line => /Licence check skipped/i.test(line));
  assert.equal(skipLines.length, 1, `expected single-line skip notice, got stdout:\n${run.stdout}`);
  assert.match(skipLines[0], /check-license\.mjs/);
  assert.match(skipLines[0], /spdx-licenses\.json/);
  assert.equal(lines.at(-1), 'PASS');
});

test('checkMarkdownLicense uses yaml 2.9.1 for flow style, escapes, comments, block strip, aliases, and duplicate non-license keys', { skip: SKIP_REASON }, () => {
  // Flow-style front matter
  assert.deepEqual(
    checkMd('plays/demo/doc.md', '---\n{ type: piece, title: "Act I: The Pea", license: MIT }\n---\n'),
    [],
  );
  const flowBad = checkMd('plays/demo/doc.md', '---\n{ type: piece, license: mit }\n---\n');
  assert.equal(flowBad.length, 1);
  assert.equal(flowBad[0].line, 2);
  assert.match(flowBad[0].message, /MIT/);

  // Double-quoted Unicode escapes and inline comments
  assert.deepEqual(
    checkMd('plays/demo/doc.md', '---\nlicense: "\\u004d\\u0049\\u0054"\n---\n'),
    [],
  );
  assert.deepEqual(
    checkMd('plays/demo/doc.md', '---\nlicense: "\\u004d\\u0049\\u0054" # unicode MIT\n---\n'),
    [],
  );
  assert.deepEqual(
    checkMd('plays/demo/doc.md', '---\ntitle: "Act I: \\"The Pea\\"" # quoted colon and escaped quotes\nlicense: MIT\n---\n'),
    [],
  );

  // Strip block scalar (|-) has no trailing newline, still must be rejected as a block scalar
  const blockStrip = checkMd('plays/demo/doc.md', '---\nlicense: |-\n  MIT\n---\n');
  assert.equal(blockStrip.length, 1);
  assert.equal(blockStrip[0].line, 2);
  assert.match(blockStrip[0].message, /block scalar/i);

  // YAML anchors & aliases refused (maxAliasCount: 0)
  const aliasLicense = checkMd('plays/demo/doc.md', '---\na: &x MIT\nlicense: *x\n---\n');
  assert.equal(aliasLicense.length, 1);
  assert.match(aliasLicense[0].message, /alias/i);
  const aliasOther = checkMd('plays/demo/doc.md', '---\na: &x foo\nb: *x\n---\n');
  assert.equal(aliasOther.length, 1);
  assert.match(aliasOther[0].message, /alias/i);

  // Duplicate non-license key refused (uniqueKeys: true)
  const dupOther = checkMd('plays/demo/doc.md', '---\nlanguage: en\nlanguage: de\nlicense: MIT\n---\n');
  assert.equal(dupOther.length, 1);
  assert.equal(dupOther[0].line, 3);
  assert.match(dupOther[0].message, /Duplicate/i);
});

test('standalone check-templates.mjs CLI without yaml exits non-zero with one plain sentence and no stack trace', t => {
  const unpacked = unpackOlderWorkflow(t);
  const r = makeRepo(
    t,
    {},
    { 'plays/demo/cast/hero.md': '---\ntitle: Demo\ntype: persona\n---\n' },
  );
  const env = { ...process.env };
  delete env.TEMPLATE_TOOLS_DIR;
  delete env.TEMPLATE_REGISTRY;

  const run = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', r.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', r.base,
    '--revision', r.revision,
  ], { encoding: 'utf8', env });

  assert.notEqual(run.status, 0, `expected non-zero exit when yaml is absent, got ${run.status}\nstdout: ${run.stdout}`);
  const errText = run.stderr.trim();
  assert.ok(errText.length > 0, 'expected an error message on stderr');
  assert.ok(!/[\r\n]/.test(errText), `expected one plain sentence without stack trace, got:\n${run.stderr}`);
  assert.match(errText, /yaml/i);
  assert.match(errText, /npm ci/i);
  assert.doesNotMatch(errText, /ERR_MODULE_NOT_FOUND|MODULE_NOT_FOUND|^\s*at /);
});

test('older workflow unpacking with only check-templates.mjs, units.json, and lang-check parses via yaml 2.9.1 and skips license cleanly', { skip: SKIP_REASON }, t => {
  const unpacked = unpackOlderWorkflow(t, { includeLicenseModule: false, includeSpdx: false, includeLangCheck: true });
  const env = { ...process.env };
  delete env.TEMPLATE_TOOLS_DIR;
  delete env.TEMPLATE_REGISTRY;

  const flowRepo = makeRepo(
    t,
    {},
    { 'plays/README.md': '---\n{ title: "Act I: The Pea" }\n---\n\n# Plays\n' },
  );
  const okRun = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', flowRepo.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', flowRepo.base,
    '--revision', flowRepo.revision,
  ], { encoding: 'utf8', env });
  assert.equal(okRun.status, 0, `expected exit 0, got ${okRun.status}\nstdout: ${okRun.stdout}\nstderr: ${okRun.stderr}`);
  const lines = okRun.stdout.trim().split(/\r?\n/);
  const skipLines = lines.filter(line => /Licence check skipped/i.test(line));
  assert.equal(skipLines.length, 1, `expected single-line skip notice, got:\n${okRun.stdout}`);
  assert.equal(lines.at(-1), 'PASS');

  // Duplicate key in a sourcebook must be caught as malformed-front-matter by yaml 2.9.1 (not bypassed as sourcebook).
  const sbBody = '\n## Line of Work\n\nDemo.\n\n## Origin\n\nOriginal.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNone.\n';
  const dupRepo = makeRepo(
    t,
    {},
    { 'plays/demo/sourcebook.md': `---\nlanguage: en\nlanguage: de\n---\n${sbBody}` },
  );
  const dupRun = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', dupRepo.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', dupRepo.base,
    '--revision', dupRepo.revision,
    '--json',
  ], { encoding: 'utf8', env });
  const parsed = JSON.parse(dupRun.stdout);
  assert.deepEqual(parsed.pFiles, ['plays/demo/sourcebook.md']);
  assert.equal(parsed.ok, false);
  assert.match(parsed.licenseCheck.skippedReason ?? '', /Licence check skipped/i);
});

test('standalone check-license.mjs works without check-templates.mjs on disk', t => {
  const dir = mkdtempSync(join(tmpdir(), 'standalone-license-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  copyFileSync(CHECK_LICENSE_PATH, join(dir, 'check-license.mjs'));
  copyFileSync(SPDX_DATA_PATH, join(dir, 'spdx-licenses.json'));

  const script = `
    import assert from 'node:assert/strict';
    import { pathToFileURL } from 'node:url';
    import { join } from 'node:path';
    const mod = await import(pathToFileURL(join(process.argv[1], 'check-license.mjs')).href);

    // 1 & 2. validateSpdxIdentifier works standalone
    assert.deepEqual(mod.validateSpdxIdentifier('MIT'), { ok: true, kind: 'spdx', value: 'MIT' });
    const badCase = mod.validateSpdxIdentifier('mit');
    assert.equal(badCase.ok, false);
    assert.match(badCase.message, /MIT/);

    // 3. checkLicenseSidecar passes valid sidecar and fails invalid/orphan sidecars
    assert.deepEqual(
      mod.checkLicenseSidecar('plays/demo/a.bin.license', 'SPDX-License-Identifier: MIT\\n', true),
      [],
    );
    const badSidecar = mod.checkLicenseSidecar('plays/demo/a.bin.license', 'SPDX-License-Identifier: NOASSERTION\\n', true);
    assert.equal(badSidecar.length, 1);
    const orphan = mod.checkLicenseSidecar('plays/demo/missing.bin.license', 'SPDX-License-Identifier: MIT\\n', false);
    assert.equal(orphan.length, 1);
    assert.match(orphan[0].message, /Orphan licence sidecar/);

    // 4. Missing opts.parseFrontMatter throws TypeError
    assert.throws(
      () => mod.checkMarkdownLicense('a.md', '---\\nlicense: MIT\\n---\\n'),
      err => err instanceof TypeError,
    );

    // 5. Injected stub parser validates valid SPDX and rejects invalid SPDX
    const makeStub = value => () => {
      const key = { value: 'license', range: [0, 7] };
      const val = { value, type: 'PLAIN' };
      return {
        hasFm: true,
        unclosed: false,
        errors: [],
        yaml: {
          isMap: node => node && node.kind === 'MAP',
          isSeq: () => false,
          isScalar: node => node && node.kind !== 'MAP',
        },
        document: { contents: { kind: 'MAP', items: [{ key, value: val }] } },
        lineCounter: { linePos: () => ({ line: 1, col: 1 }) },
      };
    };
    assert.deepEqual(
      mod.checkMarkdownLicense('a.md', '---\\nlicense: MIT\\n---\\n', { parseFrontMatter: makeStub('MIT') }),
      [],
    );
    const badMd = mod.checkMarkdownLicense('a.md', '---\\nlicense: mit\\n---\\n', { parseFrontMatter: makeStub('mit') });
    assert.equal(badMd.length, 1);
    assert.equal(badMd[0].line, 2);
    assert.match(badMd[0].message, /MIT/);
  `;

  const run = spawnSync(process.execPath, ['--input-type=module', '-e', script, dir], { encoding: 'utf8' });
  assert.equal(run.status, 0, `standalone check-license.mjs failed:\nstdout: ${run.stdout}\nstderr: ${run.stderr}`);
});

test('standalone check-templates.mjs without check-license.mjs still fails malformed YAML and prints skip notice', { skip: SKIP_REASON }, t => {
  const unpacked = unpackOlderWorkflow(t, { includeLicenseModule: false, includeSpdx: false, includeLangCheck: true });
  symlinkSync(join(TOOLS_DIR, 'khai-playwright'), join(unpacked.toolsDir, 'khai-playwright'));
  symlinkSync(join(TOOLS_DIR, 'khai-dramaturg'), join(unpacked.toolsDir, 'khai-dramaturg'));
  const env = { ...process.env };
  delete env.TEMPLATE_TOOLS_DIR;
  delete env.TEMPLATE_REGISTRY;

  const badRepo = makeRepo(
    t,
    {},
    { 'plays/demo/cast/hero.md': '---\ntype: play\ntype: persona\n---\n\n## Broken\n' },
  );
  const run = spawnSync(process.execPath, [
    unpacked.checker,
    '--repo', badRepo.dir,
    '--tools-dir', unpacked.toolsDir,
    '--registry', unpacked.registry,
    '--base', badRepo.base,
    '--revision', badRepo.revision,
  ], { encoding: 'utf8', env });

  assert.notEqual(run.status, 0, `expected non-zero exit, got ${run.status}\nstdout: ${run.stdout}`);
  const lines = run.stdout.trim().split(/\r?\n/);
  const skipLines = lines.filter(line => /Licence check skipped/i.test(line));
  assert.equal(skipLines.length, 1, `expected single-line skip notice, got:\n${run.stdout}`);
  assert.equal(lines.at(-1), 'FAIL');
});


