import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./packing-list.mjs', import.meta.url));
const sha256 = text => createHash('sha256').update(text).digest('hex');

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'packing-list-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(?:GIT_|NODE_TEST_CONTEXT$|PACKING_LIST_)/.test(name)));
  Object.assign(env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(cwd, 'no-config') });
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const commit = files => {
    for (const [path, text] of Object.entries(files)) {
      if (text === null) { rmSync(join(cwd, path)); continue; }
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), text);
    }
    git('add', '-A');
    git('commit', '-qm', 'fixture');
    return git('rev-parse', 'HEAD');
  };
  git('init', '-q');
  for (const [key, value] of [['user.name', 'Fixture'], ['user.email', 'fixture@example.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git('config', key, value);
  const run = (...args) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd, env, encoding: 'utf8' });
    return { status, stdout, stderr };
  };
  return { cwd, git, commit, run };
}

test('names every file that was offered, with the hash of its content', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': 'old\n', 'gone.md': 'gone\n', 'same.md': 'same\n' });
  // Windows refuses a pipe in a file name, so no table there can meet one. The umlaut and the spaces are tested everywhere.
  const [file, shown, linked] = process.platform === 'win32' ? ['a b.md', 'a b.md', 'a%20b.md'] : ['a|b.md', 'a\\|b.md', 'a%7Cb.md'];
  const head = f.commit({ 'a.md': 'new\n', 'gone.md': null, [`plays/kö pf/${file}`]: 'ö\r\n' });
  const { status, stdout } = f.run('--base', base);
  assert.equal(status, 0);
  assert.ok(stdout.startsWith('<details><summary>Packing list</summary>\n\n'));
  assert.ok(stdout.includes(`**Commit** \`${head}\`, compared with \`${base}\``));
  assert.match(stdout, /\*\*Offered\*\* \(3\)/);
  assert.ok(stdout.includes(`| [\`a.md\`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/${head}/a.md) | changed | \`${sha256('new\n')}\` |`));
  assert.ok(stdout.includes(`/blob/${base}/gone.md) | removed | \`${sha256('gone\n')}\`, as it was in the base |`));
  assert.ok(stdout.includes(`| [\`plays/kö pf/${shown}\`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/${head}/plays/k%C3%B6%20pf/${linked}) | new | \`${sha256('ö\r\n')}\` |`));
  assert.ok(!stdout.includes('same.md'));
});

test('keeps what was read apart, and says what a selection leaves out', t => {
  const f = fixture(t);
  const base = f.commit({ 'kept/a.md': '1', 'other.md': '1', 'source.md': 'then' });
  f.commit({ 'kept/a.md': '2', 'other.md': '2', 'source.md': 'now' });
  const { stdout } = f.run('--base', base, '--only', 'kept', '--read', `${base}:source.md`, '--read', 'source.md');
  assert.match(stdout, /\*\*Offered\*\* \(1; 2 more changed outside `kept`\)/);
  const [, read] = stdout.split('**Read, not offered** (2)');
  assert.ok(read.includes(`\`${sha256('then')}\` | \`${base}\` |`));
  assert.ok(read.includes(`\`${sha256('now')}\``));
});

test('records a command only when it speaks for the head, and passes its failure on', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1' });
  const passing = "import test from 'node:test'; test('one', () => {});\n";
  const head = f.commit({ 'a.md': '2', 'one.test.mjs': passing });
  const command = ['--', process.execPath, '--test', 'one.test.mjs'];
  const good = f.run('--base', base, ...command);
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /ended with exit code 0 on this commit, with Node v\d+\.\d+\.\d+\. It counted 1 tests: 1 passed, 0 failed, 0 skipped\./);
  const failing = f.run('--base', base, '--', process.execPath, '-e', 'process.exit(3)');
  assert.equal(failing.status, 1);
  assert.match(failing.stdout, /ended with exit code 3 on this commit, with Node [^ ]+\.\n/);

  writeFileSync(join(f.cwd, 'a.md'), 'not committed');
  const dirty = f.run('--base', base, ...command);
  assert.equal(dirty.status, 2);
  assert.equal(dirty.stdout, '');
  assert.match(dirty.stderr, /differs from the head/);
  f.git('checkout', '-q', '--', 'a.md');
  f.git('checkout', '-q', base);
  assert.match(f.run('--base', base, '--head', head, ...command).stderr, /check out the head/);
});

test('refuses what it cannot vouch for', t => {
  const f = fixture(t);
  const base = f.commit({ 'folder/a.md': '1' });
  f.commit({ 'folder/a.md': '2' });
  for (const [args, expected] of [
    [[], /^usage:/],
    [['--only', 'folder', '--read', 'folder/a.md'], /--only needs --base/],
    [['--base', 'nowhere'], /git rev-parse:/],
    [['--base', '--help'], /./],
    [['--base', 'HEAD'], /nothing differs/],
    [['--base', base, '--only', 'fold*'], /nothing differs .* at these paths/],
    [['--read', 'folder'], /is a folder/],
    [['--read', 'missing.md'], /missing\.md is not in/],
    [['--base', base, 'stray'], /^usage:/],
    [['--base', base, '--', 'no-such-program'], /cannot run no-such-program/],
  ]) {
    const { status, stdout, stderr } = f.run(...args);
    assert.equal(status, 2, args.join(' '));
    assert.equal(stdout, '', args.join(' '));
    assert.match(stderr, expected);
  }
});

test('warns while the commit is not on a remote branch known here', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1' });
  const head = f.commit({ 'a.md': '2' });
  assert.match(f.run('--base', base).stderr, /Push it, or the links will not open/);
  f.git('update-ref', 'refs/remotes/origin/workshop/x', head);
  assert.equal(f.run('--base', base).stderr, '');
});
