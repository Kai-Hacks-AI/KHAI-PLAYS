// Tests for delivery/check-license.mjs and its integration into delivery/check-templates.mjs (company/238).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
import { classifyPath, runTemplateCheck } from './check-templates.mjs';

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

test('checkMarkdownLicense accepts valid, quoted, commented, and absent license fields', () => {
  assert.deepEqual(checkMarkdownLicense('a.md', '# No front matter\n\nBody.\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\ntitle: Demo\n---\n\nBody.\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\ntitle: Demo\nlicense: MIT\n---\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: CC-BY-NC-SA-4.0\n...\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', "---\nlicense: 'MIT'\n---\n"), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: "CC-BY-NC-SA-4.0"\n---\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: MIT # repo notice\n---\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: "Apache-2.0" # quoted note\n---\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: LicenseRef-KHAI-Custom\n---\n'), []);
  assert.deepEqual(checkMarkdownLicense('a.md', '\uFEFF---\r\nlicense: CC0-1.0\r\n---\r\n'), []);
  // Unclosed front matter is skipped cleanly (template compliance owns malformed front matter).
  assert.deepEqual(checkMarkdownLicense('a.md', '---\nlicense: bogus\n'), []);
});

test('checkMarkdownLicense rejects empty, block, list, mapping, duplicate, malformed, and invalid values', () => {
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
    const diags = checkMarkdownLicense('plays/demo/doc.md', text);
    assert.ok(diags.length >= 1, `expected failure for ${label}`);
    assert.equal(diags[0].path, 'plays/demo/doc.md', `wrong path for ${label}`);
    assert.equal(diags[0].line, expectedLine, `wrong line for ${label}: ${JSON.stringify(diags)}`);
  }
  const dup = checkMarkdownLicense('plays/demo/doc.md', '---\nlicense: MIT\nlicense: Apache-2.0\n---\n');
  assert.match(dup[0].message, /Duplicate/i);
  const wrongCase = checkMarkdownLicense('plays/demo/doc.md', '---\nlicense: mit\n---\n');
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

test('runTemplateCheck integrates license checks for active-collection non-P markdown and .license sidecars', t => {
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
  const okRes = runTemplateCheck({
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
  const badMdRes = runTemplateCheck({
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
  const badSidecarRes = runTemplateCheck({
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
  const skippedRes = runTemplateCheck({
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

test('unit door README.md with front matter is still not exempted even with valid license: MIT', () => {
  const doorWithLicense = '---\nlicense: MIT\n---\n\n# Demo\n\nCome in.\n';
  const cls = classifyPath('plays/demo/README.md', doorWithLicense, []);
  assert.equal(cls.check, true);
  assert.notEqual(cls.reason, 'door');
});

test('runTemplateCheck still rejects unit door README.md carrying front matter with valid license: MIT', { skip: SKIP_REASON }, t => {
  const r = makeRepo(t, {}, {
    'plays/demo/README.md': '---\nlicense: MIT\n---\n\n# Demo\n\nCome in.\n',
  });
  const res = runTemplateCheck({
    repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.deepEqual(res.pFiles, ['plays/demo/README.md']);
  assert.equal(res.objectCheck.exitCode, 1);
  assert.equal(res.licenseCheck.ran, true);
  assert.deepEqual(res.licenseCheck.diagnostics, []);
});

test('runTemplateCheck flags orphan .license sidecar when target file is deleted', t => {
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
  const res = runTemplateCheck({
    repo: r.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.equal(res.licenseCheck.ran, true);
  assert.equal(res.licenseCheck.diagnostics.length, 1);
  assert.equal(res.licenseCheck.diagnostics[0].path, 'plays/demo/source.txt.license');
  assert.match(res.licenseCheck.diagnostics[0].message, /Orphan licence sidecar/);
});

test('runTemplateCheck flags orphan .license sidecar when target file is renamed', t => {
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
  const res = runTemplateCheck({
    repo: r.dir, toolsDir: dummyTools, registry: DEFAULT_REGISTRY,
    base: r.base, revision: r.revision,
  });
  assert.equal(res.ok, false);
  assert.equal(res.licenseCheck.ran, true);
  assert.equal(res.licenseCheck.diagnostics.length, 1);
  assert.equal(res.licenseCheck.diagnostics[0].path, 'plays/demo/source.txt.license');
  assert.match(res.licenseCheck.diagnostics[0].message, /Orphan licence sidecar/);
});

function unpackOlderWorkflow(t, { includeLicenseModule = false, includeSpdx = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'older-workflow-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const deliv = join(dir, 'delivery');
  mkdirSync(deliv, { recursive: true });
  copyFileSync(CHECK_TEMPLATES_BIN, join(deliv, 'check-templates.mjs'));
  copyFileSync(DEFAULT_REGISTRY, join(deliv, 'units.json'));
  if (includeLicenseModule) copyFileSync(CHECK_LICENSE_PATH, join(deliv, 'check-license.mjs'));
  if (includeSpdx) copyFileSync(SPDX_DATA_PATH, join(deliv, 'spdx-licenses.json'));
  return {
    toolsDir: dir,
    checker: join(deliv, 'check-templates.mjs'),
    registry: join(deliv, 'units.json'),
  };
}

test('older workflow unpacking without check-license.mjs or spdx-licenses.json passes with a single-line notice', t => {
  const unpacked = unpackOlderWorkflow(t);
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

test('older workflow unpacking with check-license.mjs but without spdx-licenses.json degrades cleanly', t => {
  const unpacked = unpackOlderWorkflow(t, { includeLicenseModule: true, includeSpdx: false });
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
