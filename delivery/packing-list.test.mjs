import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { startProblem, totals } from './packing-list.mjs';

const script = fileURLToPath(new URL('./packing-list.mjs', import.meta.url));
const sha256 = text => createHash('sha256').update(text).digest('hex');

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'packing-list-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(?:GIT_|NODE_TEST_CONTEXT$)/.test(name)));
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
  const runIn = (folder, ...args) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], { cwd: join(cwd, folder), env, encoding: 'utf8' });
    return { status, stdout, stderr };
  };
  return { cwd, git, commit, run: (...args) => runIn('.', ...args), runIn };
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
    [['--base', base, '--'], /^usage:/],
    [['--read', 'typo:folder/a.md'], /typo:folder\/a\.md is not in .*, and typo is no revision/],
    [['--read', 'HEAD:'], /--read needs a path/],
    [['--base', base, '--read', 'folder/a.md'], /folder\/a\.md is offered/],
    [['--base', base, '--read', 'HEAD:folder/a.md'], /folder\/a\.md is offered/],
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
  assert.equal(f.run('--base', base).stderr.match(/Push it, or its links will not open/g).length, 2);
  f.git('update-ref', 'refs/remotes/origin/workshop/x', base);
  assert.match(f.run('--base', base).stderr, new RegExp(`^packing-list: no remote branch known here holds ${head}[^\\n]*\\n$`));
  f.git('update-ref', 'refs/remotes/origin/workshop/x', head);
  assert.equal(f.run('--base', base).stderr, '');
  // A base or a source beside the pushed line has links of its own.
  f.git('checkout', '-q', '--detach', base);
  const aside = f.commit({ 'b.md': '3' });
  for (const args of [['--base', aside, '--head', head], ['--read', `${aside}:b.md`, '--head', head]]) {
    assert.match(f.run(...args).stderr, new RegExp(`holds ${aside}`));
  }
});

test('offers only what the head itself changed, also when the base has moved on', t => {
  const f = fixture(t);
  const start = f.commit({ 'a.md': 'old\n', 'b.md': 'old\n' });
  const base = f.commit({ 'letter.md': 'landed later\n', 'b.md': 'newer\n' });
  f.git('checkout', '-q', start);
  const head = f.commit({ 'a.md': 'new\n' });
  const { status, stdout } = f.run('--base', base);
  assert.equal(status, 0);
  assert.ok(stdout.includes(`**Commit** \`${head}\`, compared with \`${start}\`, where it left the history of \`${base}\``));
  assert.match(stdout, /\*\*Offered\*\* \(1\)/);
  assert.ok(!stdout.includes('letter.md') && !stdout.includes('b.md'));

  f.git('merge', '-q', '--no-edit', base);
  const synced = f.run('--base', base).stdout;
  assert.ok(synced.includes(`compared with \`${base}\`\n`));
  assert.match(synced, /\*\*Offered\*\* \(1\)/);

  f.git('checkout', '-q', '--orphan', 'alone');
  f.commit({ 'c.md': 'alone\n' });
  const alone = f.run('--base', base);
  assert.equal(alone.status, 2);
  assert.match(alone.stderr, /no history in common/);
});

test('answers when its own path is spelled in another way', t => {
  const f = fixture(t);
  const other = process.platform === 'win32'
    ? script.replace(/^[a-z]/i, drive => (drive === drive.toLowerCase() ? drive.toUpperCase() : drive.toLowerCase()))
    : join(f.cwd, 'linked.mjs');
  if (process.platform !== 'win32') symlinkSync(script, other);
  assert.match(spawnSync(process.execPath, [other], { encoding: 'utf8' }).stderr, /^usage: /);
});

test('takes paths from the root, wherever it is called', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1', 'folder/b.md': '1', 'read.md': '1' });
  f.commit({ 'a.md': '2', 'folder/b.md': '2' });
  for (const args of [['--base', base], ['--base', base, '--only', 'folder/b.md', '--read', 'read.md'], ['--base', base, '--read', `${base}:a.md`]]) {
    const there = f.runIn('folder', ...args);
    assert.equal(there.status, 0, there.stderr);
    assert.equal(there.stdout, f.run(...args).stdout);
  }
  const relative = f.runIn('folder', '--base', base, '--only', 'b.md');
  assert.match(relative.stderr, /nothing differs/);
});

test('keeps odd file names whole', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1' });
  const names = { 'notes (1).md': ['`notes (1).md`', 'notes%20%281%29.md'], "it's!.md": ["`it's!.md`", 'it%27s%21.md'], '`tick.md': ['`` `tick.md ``', '%60tick.md'] };
  // Windows has no such names.
  if (process.platform !== 'win32') Object.assign(names, {
    'line\nbreak.md': ['`"line\\nbreak.md"`', 'line%0Abreak.md'],
    ' both ': ['`  both  `', '%20both%20'],
    'two:parts.md': ['`two:parts.md`', 'two%3Aparts.md'],
    'star*.md': ['`star*.md`', 'star%2A.md'],
  });
  const head = f.commit(Object.fromEntries(Object.keys(names).map(name => [name, name])));
  const { stdout } = f.run('--base', base);
  for (const [name, [shown, linked]] of Object.entries(names)) {
    assert.ok(stdout.includes(`\n| [${shown}](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/${head}/${linked}) | new | \`${sha256(name)}\` |`), `${name}\n${stdout}`);
  }
  if (process.platform !== 'win32') {
    for (const item of ['two:parts.md', 'HEAD:two:parts.md']) assert.equal(f.run('--read', item).status, 0, item);
  }
});

test('hashes the bytes Git keeps, also of links and of a file with Windows line ends', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1' });
  const bytes = Buffer.from([0, 255, 13, 10, 128]);
  const blob = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd: f.cwd, input: 'a.md', encoding: 'utf8' }).trim();
  writeFileSync(join(f.cwd, 'bin.dat'), bytes);
  f.git('add', '-A');
  // Written straight into the index, because not every Windows account may make a link.
  f.git('update-index', '--add', '--cacheinfo', `120000,${blob},link.md`);
  f.git('update-index', '--add', '--cacheinfo', `160000,${base},other`);
  f.git('commit', '-qm', 'fixture');
  const { stdout } = f.run('--base', base);
  assert.ok(stdout.includes(`| new | \`${sha256(bytes)}\` |`));
  assert.ok(stdout.includes(`| new | \`${sha256('a.md')}\`, a link, hashed as its target path |`));
  assert.ok(stdout.includes(`| new | another repository at \`${base}\` |`));
});

test('refuses an answer from a command that changed what it checked', t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1', '.gitignore': 'log\n' });
  f.commit({ 'a.md': '2' });
  const node = text => f.run('--base', base, '--', process.execPath, '-e', text);
  assert.equal(node("require('fs').writeFileSync('log', 'ignored files may come and go')").status, 0);
  for (const [text, expected] of [
    ["require('fs').writeFileSync('a.md', 'changed')", /changed the working copy/],
    ["const git = (...args) => require('child_process').execFileSync('git', args); git('checkout', '-q', '--detach', 'HEAD~1')", /another commit checked out/],
  ]) {
    const { status, stdout, stderr } = node(text);
    f.git('checkout', '-q', '--', 'a.md');
    assert.deepEqual([status, stdout], [2, ''], stderr);
    assert.match(stderr, expected);
  }
});

test('adds up the totals of several test runs, and gives none that is incomplete', () => {
  const block = (...numbers) => ['tests', 'pass', 'fail', 'skipped'].map((name, at) => `# ${name} ${numbers[at]}`).join('\n');
  assert.equal(totals(`${block(5, 0, 5, 0)}\n${block(1, 1, 0, 0)}\n`), ' It counted 6 tests in 2 runs: 1 passed, 5 failed, 0 skipped.');
  assert.equal(totals(`\u001b[34mℹ tests 2\u001b[39m\r\nℹ pass 1\r\nℹ fail 0\r\nℹ skipped 1\r\n`), ' It counted 2 tests: 1 passed, 0 failed, 1 skipped.');
  assert.equal(totals(`${block(5, 0, 5, 0)}\n# tests 1\n# pass 1\n`), '');
  assert.equal(totals('# pass 1\nall good\n'), '');
});

test('says how Windows starts a script such as npm', () => {
  const missing = Object.assign(new Error('spawnSync npm ENOENT'), { code: 'ENOENT' });
  assert.match(startProblem('npm', missing, 'win32'), /write: -- cmd \/c npm \.\.\.$/);
  assert.equal(startProblem('npm', missing, 'linux'), 'cannot run npm: spawnSync npm ENOENT');
});

test('runs npm through the shell of Windows', { skip: process.platform !== 'win32' && 'Windows only' }, t => {
  const f = fixture(t);
  const base = f.commit({ 'a.md': '1' });
  f.commit({ 'a.md': '2' });
  assert.match(f.run('--base', base, '--', 'npm', '--version').stderr, /cmd \/c npm/);
  assert.equal(f.run('--base', base, '--', 'cmd', '/c', 'npm', '--version').status, 0);
});
