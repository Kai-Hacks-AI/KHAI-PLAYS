import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** An origin with the default branch and the three queues, a writer's clone that pushes, and a seat's clone that watches. */
function company(t: TestContext) {
  const root = realpathSync.native(mkdtempSync(join(tmpdir(), 'seat-watch-')));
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
  git(writer, 'push', '-q', 'origin', 'HEAD:refs/heads/repertoire', 'HEAD:refs/heads/queue/communication', 'HEAD:refs/heads/queue/commission', 'HEAD:refs/heads/queue/engagement');
  git(root, 'clone', '-q', origin, seat);
  /** Puts files on a branch of the origin, on top of what it has, or on a new branch from the default one. */
  const push = (branch: string, files: Record<string, string>) => {
    git(writer, 'fetch', '-q', 'origin');
    const from = git(writer, 'ls-remote', 'origin', `refs/heads/${branch}`) ? `origin/${branch}` : 'origin/repertoire';
    git(writer, 'checkout', '-q', '-f', '--detach', from);
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(writer, path)), { recursive: true });
      writeFileSync(join(writer, path), text);
      git(writer, 'add', '--', path);
    }
    git(writer, 'commit', '-q', '--allow-empty', '-m', 'words');
    git(writer, 'push', '-q', 'origin', `HEAD:refs/heads/${branch}`);
  };
  /** One look of the watch, as the seat would start it. */
  const look = (...args: string[]) => {
    const run = spawnSync(process.execPath, [join(here, 'seat-watch.ts'), ...args, '--rounds', '1', '--no-api', '--every', '1'], { cwd: seat, env, encoding: 'utf8' });
    return { out: run.stdout.trim(), err: run.stderr.trim(), status: run.status };
  };
  return { push, look, seat };
}

const letter = (from: string, to: string, what: string) => `Position: ${from}, news | ${what} | for ${to}: read it\n\nSome words.\n\nThe ${from}\n`;

test('a seat is told of a new letter once, and the letters that were there before it first watched count as known', t => {
  const { push, look } = company(t);
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-1.md': letter('Impresario', 'Critic', 'an old one') });
  const first = look('critic');
  assert.equal(first.status, 0, first.err);
  assert.equal(first.out, '');
  assert.match(first.err, /hasn't watched in this clone before: the 1 letter\(s\) already in its mailbox count as known/);
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-2.md': letter('Impresario', 'Critic', 'a new one') });
  assert.equal(look('critic').out, 'letter company/post/critic/2027-01/01-impresario-2.md: Position: Impresario, news | a new one | for Critic: read it');
  assert.equal(look('critic').out, '', 'named once');
  assert.equal(look('intendant').err.includes('0 letter(s)'), true, 'another seat sees only its own mailbox');
});

test('a seat is told where it is next on a commission, and of a meeting it takes part in', t => {
  const { push, look } = company(t);
  look('critic');
  push('queue/commission', { 'delivery/items/company/1/1.md': 'Position: Impresario, commissioned | a reading | for Critic: read it\n\nWords.\n\nThe Impresario\n' });
  push('meeting/whose-turn', { 'company/meetings/whose-turn/question.md': '---\nfrom: intendant\nwith: [critic, impresario]\nsubject: "whose turn"\ndecides: owner\ncloses: "each has said"\n---\n\nThe question.\n' });
  const { out } = look('critic');
  assert.match(out, /^commission company\/1: yours to begin \(read it\)$/m, 'with what its last record asks');
  assert.match(out, /^meeting meeting\/whose-turn moved to [0-9a-f]{8}$/m);
  assert.doesNotMatch(look('postmaster').out, /whose-turn|company\/1/, 'the Postmaster takes no part in either');
});

test('the Postmaster is also told of placed words to ship, of queues behind the default branch, and of what a queue refuses', t => {
  const { push, look } = company(t);
  look('postmaster', '--postmaster');
  push('claude/some-session', { 'company/post/intendant/2027-01/01-critic-1.md': letter('Critic', 'Intendant', 'placed') });
  push('queue/communication', { 'company/post/impresario/2027-01/01-intendant-1.md': letter('Intendant', 'Impresario', 'see #814') });
  push('repertoire', { 'NEWS.md': 'news\n' });
  const { out } = look('postmaster', '--postmaster');
  assert.match(out, /^placed on claude\/some-session, for queue\/communication: company\/post\/intendant\/2027-01\/01-critic-1\.md$/m);
  assert.match(out, /^refused in the letter queue: company\/post\/impresario\/2027-01\/01-intendant-1\.md: It names a pull request or an issue: "#814"\.$/m);
  assert.match(out, /^queue\/commission is behind the default branch$/m);
  assert.doesNotMatch(look('critic').out, /placed|refused|behind/, 'a seat without the flag is told none of it');
});

test('a name that is no seat is refused before it becomes a path', t => {
  const { look } = company(t);
  const { status, err } = look('../outside');
  assert.equal(status, 2);
  assert.match(err, /There is no seat "\.\.\/outside"/);
});

test('started for the first time, it takes over what the older mailbox watch named, so a letter that came in between is named', t => {
  const { push, look, seat } = company(t);
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-1.md': letter('Impresario', 'Critic', 'seen by the older watch'),
    'company/post/critic/2027-01/01-impresario-2.md': letter('Impresario', 'Critic', 'came in between') });
  mkdirSync(join(seat, '.git', 'mailbox-watch'), { recursive: true });
  writeFileSync(join(seat, '.git', 'mailbox-watch', 'critic'), 'company/post/critic/2027-01/01-impresario-1.md\n');
  const first = look('critic');
  assert.equal(first.out, '1 new at the first look:\nletter company/post/critic/2027-01/01-impresario-2.md: Position: Impresario, news | came in between | for Critic: read it', 'the number first, then the lines');
  assert.match(first.err, /takes over the older watch's record/);
});

test('the first look gives no advice to read the mailbox, because a new holder may find letters meant for the one before', t => {
  const { look } = company(t);
  assert.doesNotMatch(look('critic').err, /read your post/i);
});

test('the Critic follows no pull request but its own, not even one addressed to it', t => {
  const { look } = company(t);
  const { status, err } = look('critic', '--addressed');
  assert.equal(status, 2);
  assert.match(err, /The Critic follows no pull request but its own/);
});

test('the record may be kept outside the clone, and so may the older watch\'s, so a new clone forgets nothing', t => {
  const { push, look, seat } = company(t);
  const outside = join(dirname(seat), 'kept');
  mkdirSync(outside, { recursive: true });
  writeFileSync(join(outside, 'older'), 'company/post/critic/2027-01/01-impresario-1.md\n');
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-1.md': letter('Impresario', 'Critic', 'seen'),
    'company/post/critic/2027-01/01-impresario-2.md': letter('Impresario', 'Critic', 'not seen') });
  const first = look('critic', '--state', join(outside, 'record'), '--older-state', join(outside, 'older'));
  assert.match(first.out, /01-impresario-2\.md/);
  assert.doesNotMatch(first.out, /01-impresario-1\.md/);
  assert.equal(look('critic', '--state', join(outside, 'record')).out, '', 'the record outside is read again');
  assert.match(look('critic').err, /hasn't watched in this clone before/, 'and the clone itself keeps none');
});

test('a look after which nothing it reads has moved ends without naming anything again', t => {
  const { push, look } = company(t);
  look('critic');
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-3.md': letter('Impresario', 'Critic', 'one') });
  assert.match(look('critic').out, /01-impresario-3\.md/);
  assert.equal(look('critic').out, '');
  push('queue/communication', { 'company/post/critic/2027-01/01-impresario-4.md': letter('Impresario', 'Critic', 'two') });
  assert.match(look('critic').out, /01-impresario-4\.md/, 'and once something moves, it works it out again');
});
