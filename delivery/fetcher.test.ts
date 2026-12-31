import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { write, type Envelope } from './queue/envelope.ts';
import { letterName } from './queue/letters.ts';

const here = dirname(fileURLToPath(import.meta.url));
const ids = 'abcdefgh'.split('').map(sign => `${sign.repeat(8)}-0000-4000-8000-000000000000`);

/** An origin with the default branch and the letter queue, a writer's clone that pushes to it, and a seat's clone that only reads. */
function post(t: TestContext, clone: string[] = []) {
  const root = realpathSync.native(mkdtempSync(join(tmpdir(), 'post-fetcher-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(root, 'none'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'test@example.invalid' };
  const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const origin = join(root, 'origin.git');
  const writer = join(root, 'writer');
  const seat = join(root, 'seat');
  git(root, 'init', '-q', '--bare', origin);
  git(root, 'init', '-q', writer);
  writeFileSync(join(writer, 'README.md'), 'KHAI PLAYS\n');
  git(writer, 'add', '.');
  git(writer, 'commit', '-q', '-m', 'start');
  git(writer, 'remote', 'add', 'origin', origin);
  git(writer, 'push', '-q', 'origin', 'HEAD:refs/heads/repertoire', 'HEAD:refs/heads/queue/communication');
  git(root, 'clone', '-q', ...clone, origin, seat);
  /** Puts files on a branch of the origin, on top of what it has. */
  const push = (branch: string, files: Record<string, string>) => {
    git(writer, 'fetch', '-q', 'origin');
    git(writer, 'checkout', '-q', '-f', '--detach', `origin/${branch}`);
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(writer, path)), { recursive: true });
      writeFileSync(join(writer, path), text);
      git(writer, 'add', '--', path);
    }
    git(writer, 'commit', '-q', '--allow-empty', '-m', 'letter');
    git(writer, 'push', '-q', 'origin', `HEAD:refs/heads/${branch}`);
  };
  /** The queue lands: the default branch takes it as it is. */
  const land = () => {
    git(writer, 'fetch', '-q', 'origin');
    git(writer, 'checkout', '-q', '-f', '--detach', 'origin/repertoire');
    git(writer, 'merge', '-q', '--no-edit', 'origin/queue/communication');
    git(writer, 'push', '-q', 'origin', 'HEAD:refs/heads/repertoire');
  };
  const run = (command: 'fetcher' | 'inbox', ...args: string[]) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(here, `${command}.ts`), ...args], { cwd: seat, env, encoding: 'utf8', timeout: 30_000 });
    return { status, stdout, stderr };
  };
  const box = join(seat, '.git', 'khai-post');
  return { push, land, run, box, seat, git: (...args: string[]) => git(seat, ...args) };
}

/** A letter: its path and its text. */
function letter(n: number, fields: Envelope = {}): Record<string, string> {
  const envelope: Envelope = { id: ids[n], from: 'impresario', to: ['critic'], sent: `2026-12-31T09:0${n}:00Z`, subject: `matter ${n}`, ...fields };
  return { [letterName(envelope.sent as string, envelope.subject as string)]: write('letter', envelope, 'Some words.\n') };
}
const pathOf = (files: Record<string, string>) => Object.keys(files)[0];

test('until the switch there are only old letters: the fetcher runs, finds nothing, and leaves its sign of life', t => {
  const { push, run, box } = post(t);
  push('queue/communication', { 'company/post/critic/2026-12/31-impresario-1.md': 'Position: Impresario, news | x | for the record\n' });
  const { status, stderr } = run('fetcher', '--once');
  assert.equal(status, 0, stderr);
  assert.equal(stderr, '');
  assert.ok(!existsSync(join(box, 'inbox')));
  assert.equal(readFileSync(join(box, 'sorted'), 'utf8'), '');
  assert.match(readFileSync(join(box, 'alive'), 'utf8'), /^\d{4}-\d\d-\d\dT/);
});

test('one fetch fills the inboxes; a seat waits on its own with no network, is told once, and after a stop of what came meanwhile', t => {
  const { push, land, run, box } = post(t);
  const asked = letter(0, { wants: 'judge it' });
  const news = letter(1);
  const answered = letter(2, { wants: 'read it' });
  const reply = letter(3, { from: 'critic', to: ['impresario'], answers: [ids[2]] });
  push('repertoire', { ...asked, ...news, ...answered, ...reply });
  // A new clone: only what still wants the critic's answer.
  assert.equal(run('fetcher', '--once').status, 0);
  let told = run('inbox', 'critic', '--once', '--every', '0.05');
  assert.equal(told.status, 0, told.stderr);
  assert.equal(told.stdout.split(' ')[0], pathOf(asked));
  assert.match(told.stdout, new RegExp(`^${pathOf(asked)} [0-9a-f]{40}\\n$`));
  // A letter in the queue; the waiter names it and not the one before.
  const next = letter(4);
  push('queue/communication', next);
  assert.equal(run('fetcher', '--once').status, 0);
  told = run('inbox', 'critic', '--once', '--every', '0.05');
  assert.equal(told.stdout.split(' ')[0], pathOf(next));
  // The queue lands: the letter now lies in both places and is not named again.
  land();
  assert.equal(run('fetcher', '--once').status, 0);
  assert.equal(readFileSync(join(box, 'inbox', 'critic'), 'utf8').split('\n').filter(Boolean).length, 2);
  // Stopped. A letter arrives and is fetched. Started again, the waiter names it at once, and nothing older.
  const meanwhile = letter(5, { to: ['critic', 'postmaster'] });
  push('queue/communication', meanwhile);
  assert.equal(run('fetcher', '--once').status, 0);
  told = run('inbox', 'critic', '--once', '--every', '0.05');
  assert.equal(told.stdout, `${pathOf(meanwhile)} ${readFileSync(join(box, 'inbox', 'critic'), 'utf8').trim().split('\n').at(-1)!.split('\t')[1]}\n`);
  assert.equal(told.stderr, '');
  // Another seat's inbox holds its own letters only.
  assert.deepEqual(readFileSync(join(box, 'inbox', 'postmaster'), 'utf8').trim().split('\n').map(line => line.split('\t')[0]), [ids[5]]);
});

test('one bad letter is named by the fetcher and in its sign of life, and the others are sorted all the same', t => {
  const { push, run, box } = post(t);
  push('repertoire', {});
  assert.equal(run('fetcher', '--once').status, 0);
  push('queue/communication', { ...letter(0), 'company/post/26/12/31/0901-broken.md': 'no envelope\n' });
  const { status, stderr } = run('fetcher', '--once');
  assert.equal(status, 0);
  assert.match(stderr, /Can't be read: company\/post\/26\/12\/31\/0901-broken\.md/);
  assert.match(readFileSync(join(box, 'alive'), 'utf8'), /0901-broken\.md\t/);
  assert.equal(readFileSync(join(box, 'inbox', 'critic'), 'utf8').split('\t')[0], ids[0]);
});

test('one fetcher per clone: a second ends at once; a lock of a dead one, or one not renewed in time, is taken over', t => {
  const { push, run, box } = post(t);
  push('repertoire', {});
  mkdirSync(box, { recursive: true });
  const later = new Date(Date.now() + 3_600_000).toISOString();
  writeFileSync(join(box, 'fetcher.lock'), `${process.pid}\t${later}\n`);
  const second = run('fetcher', '--once');
  assert.equal(second.status, 3);
  assert.match(second.stderr, new RegExp(`already runs.*${process.pid}`));
  writeFileSync(join(box, 'fetcher.lock'), `2147483646\t${later}\n`);
  assert.equal(run('fetcher', '--once').status, 0, 'its process is gone');
  assert.ok(!existsSync(join(box, 'fetcher.lock')), 'it leaves no lock behind');
  // A living process that only happens to have the number: the lock wasn't renewed, so it belongs to nobody.
  writeFileSync(join(box, 'fetcher.lock'), `${process.pid}\t${new Date(Date.now() - 1000).toISOString()}\n`);
  assert.equal(run('fetcher', '--once').status, 0, 'not renewed in time');
});

test('a clone of one branch hears the queue all the same, also where it holds an old copy of it', t => {
  const { push, run, box, git } = post(t, ['--single-branch', '--branch', 'repertoire']);
  // The first sorting of a new clone; it has never seen the queue.
  assert.equal(run('fetcher', '--once').status, 0);
  const first = letter(0);
  push('queue/communication', first);
  assert.equal(run('fetcher', '--once').status, 0);
  assert.equal(readFileSync(join(box, 'inbox', 'critic'), 'utf8').split('\t')[0], ids[0]);
  // Its copy of the queue is now old; a fetch that brought only what the clone follows would sort that again.
  const second = letter(1);
  push('queue/communication', second);
  assert.equal(run('fetcher', '--once').status, 0);
  assert.deepEqual(readFileSync(join(box, 'inbox', 'critic'), 'utf8').trim().split('\n').map(line => line.split('\t')[0]), [ids[0], ids[1]]);
  assert.equal(git('rev-parse', 'refs/remotes/origin/queue/communication'), git('ls-remote', 'origin', 'refs/heads/queue/communication').split('\t')[0]);
});

test('the place is the last letter told: an inbox made anew and shorter is told from its start, not left silent', t => {
  const { run, box } = post(t);
  mkdirSync(join(box, 'inbox'), { recursive: true });
  mkdirSync(join(box, 'read'), { recursive: true });
  writeFileSync(join(box, 'alive'), `${new Date().toISOString()}\n`);
  const line = (n: number) => `${ids[n]}\t${'a'.repeat(40)}\tcompany/post/26/12/31/090${n}-matter-${n}.md\n`;
  writeFileSync(join(box, 'inbox', 'critic'), line(0) + line(1));
  writeFileSync(join(box, 'read', 'critic'), `${ids[7]}\n`);
  const told = run('inbox', 'critic', '--once', '--every', '0.05');
  assert.equal(told.stdout.trim().split('\n').length, 2);
  assert.equal(readFileSync(join(box, 'read', 'critic'), 'utf8'), `${ids[1]}\n`);
  assert.equal(told.stderr, '');
});

test('a waiter warns once when no fetcher is seen, and refuses a name that is no seat', t => {
  const { run, box } = post(t);
  mkdirSync(join(box, 'inbox'), { recursive: true });
  writeFileSync(join(box, 'inbox', 'critic'), `${ids[0]}\t${'a'.repeat(40)}\tcompany/post/26/12/31/0900-matter-0.md\n`);
  const told = run('inbox', 'critic', '--once', '--every', '0.05');
  assert.equal(told.status, 0);
  assert.equal(told.stdout, `company/post/26/12/31/0900-matter-0.md ${'a'.repeat(40)}\n`);
  assert.match(told.stderr, /No fetcher has run for this clone yet/);
  assert.match(told.stderr, /hasn't waited in this clone before: all its inbox here is named now.*Read your post once/);
  for (const name of ['colombina', '../critic']) {
    const refused = run('inbox', name, '--once');
    assert.equal(refused.status, 2);
    assert.match(refused.stderr, /no seat/);
  }
});
