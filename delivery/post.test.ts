import assert from 'node:assert/strict';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { repository } from './queue/fixture.ts';

const write = (from: string, to: string, subject: string, ...more: string[]) => ['write', '--from', from, '--to', to, '--subject', subject, ...more];

test('a seat writes, others find what waits for them, and an answer settles it for the one who gave it', t => {
  const { run, send } = repository(t);
  const asked = send('post', write('intendant', 'critic,tech-table,owner', 'Whose turn is it?', '--wants', 'say where you look'), 'We meet by post.\n');
  assert.match(asked.path, /^company\/post\/\d\d\/\d\d\/\d\d\/\d{4}-whose-turn-is-it\.md$/);
  assert.match(asked.page, /\nto: \[critic, tech-table, owner\]\n[^]*\nwants: "say where you look"\n---\n\nWe meet by post\.\n$/);
  for (const seat of ['critic', 'owner']) assert.match(run('post', [seat]).stdout, /Waits for you: 1\n- [\da-f]{8}, [^\n]*The Intendant|Waits for you: 1\n[^\n]*Whose turn is it\?/, seat);
  const answer = send('post', write('critic', 'intendant', 'I look at the house', '--answers', asked.id.slice(0, 8)));
  assert.match(answer.page, new RegExp(`\\nanswers: \\[${asked.id}\\]\\n`));
  assert.match(run('post', ['critic']).stdout, /Waits for you: nothing/);
  assert.match(run('post', ['intendant']).stdout, /You wait for an answer: 1\n[^]*still due from Tech Table, the Owner\n\nNews for you since yesterday: 1\n/);
  const thread = run('post', ['read', answer.id]).stdout;
  assert.ok(thread.indexOf('We meet by post.') < thread.indexOf('→ '), thread);
  assert.match(thread, /waiting in the queue, answer still due from Tech Table, the Owner/);
  assert.match(run('post', ['find', 'HOUSE', 'look']).stdout, /^- [\da-f]{8}, [^\n]*I look at the house\n[^\n]*\n$/);
  assert.match(run('post', ['queue']).stdout, /^queue\/communication at [\da-f]{40}\n\n- Whose turn/);
});

test('what can\'t be delivered isn\'t written', t => {
  const { cwd, run, send } = repository(t);
  const files = () => readdirSync(cwd, { recursive: true, encoding: 'utf8' }).filter(name => name.startsWith('company') && name.endsWith('.md'));
  for (const [args, text, why] of [
    [write('critic', 'intendant', 'A house'), 'See delivery/post.md.\n', /It names a file/],
    [write('critic', 'somebody', 'A house'), 'Words.\n', /no seat "somebody"/],
    [[...write('critic', 'critic', 'A house'), '--wants', 'read it'], 'Words.\n', /same seat/],
    [write('critic', 'intendant', 'A house', '--answers', '12345678'), 'Words.\n', /Nothing here has the identity/],
    [write('critic', 'intendant', 'A house'), '\n', /says nothing/],
    [['write', '--from', 'critic'], 'Words.\n', /usage/],
    [['somebody'], undefined, /usage/],
  ] as const) {
    const { status, stderr } = run('post', [...args], text);
    assert.ok(status && why.test(stderr), `${why}: ${stderr}`);
    assert.deepEqual(files(), []);
  }
  // Two letters in one minute with the same words lie beside each other.
  const paths = [1, 2].map(() => send('post', write('critic', 'intendant', 'A house')).path);
  assert.ok(paths[0].slice(0, -3) + '-2.md' === paths[1] || paths[0].slice(0, 27) !== paths[1].slice(0, 27), paths.join(' '));
});

test('a letter that was written by hand is tried in the same way', t => {
  const { cwd, run, send, git } = repository(t);
  const { path, page } = send('post', write('critic', 'intendant', 'A house'));
  assert.match(run('post', ['check', path]).stdout, /can be delivered/);
  writeFileSync(join(cwd, path), page.replaceAll('\n', '\r\n'));
  assert.match(run('post', ['check', path]).stdout, /can be delivered/, 'Git gives Windows other line ends');
  writeFileSync(join(cwd, path), page.replace('Some words', 'Other words'));
  const { status, stdout } = run('post', ['check', path]);
  assert.match(stdout, /Somebody was here first/);
  assert.equal(status, 1);
  git('checkout', '-q', '-f');
  assert.ok(existsSync(join(cwd, path)));
});

test('old files are counted, unreadable ones are named, and what was moved unharmed is no loss', t => {
  const { run, commit, ref, base, git } = repository(t);
  const old = 'Position: Impresario, wish | the songs | for Critic: read them\n\nWords.\n';
  const first = commit({ 'company/post/critic/2026-12/28-impresario-1.md': old, 'company/post/26/12/29/0800-broken.md': 'Hello.\n' }, base);
  ref('queue/communication', first);
  assert.match(run('post', ['critic']).stdout, /Can't be read: 1\n- company\/post\/26\/12\/29\/0800-broken\.md\n[^]*\nIn the old form: 1/);
  const envelope = '---\nid: 36f88860-5df2-4906-b85c-9a6a5082f339\nfrom: impresario\nto: [critic]\nsent: 2026-12-28T08:05:25Z\nsubject: "the songs"\nwants: "read them"\nformerly: "critic/2026-12/28-impresario-1"\n---\n\n';
  ref('queue/communication', commit({ 'company/post/critic/2026-12/28-impresario-1.md': null, 'company/post/26/12/28/0805-the-songs.md': envelope + old }, first));
  const { stdout } = run('post', ['queue']);
  assert.doesNotMatch(stdout, /taken back|In the old form/);
  assert.match(stdout, /Can't be delivered: company\/post\/26\/12\/29\/0800-broken\.md/);
  ref('queue/communication', commit({ 'company/post/26/12/29/0800-broken.md': null }, git('rev-parse', 'refs/remotes/origin/queue/communication')));
  assert.match(run('post', ['queue']).stdout, /Changed or taken back before it arrived: company\/post\/26\/12\/29\/0800-broken\.md/);
});

test('a search shows an answer after what it answers, also when both were sent in the same second', t => {
  const { run, commit, ref, base } = repository(t);
  const letter = (id: string, from: string, to: string, subject: string, more = '') =>
    `---\nid: ${id}\nfrom: ${from}\nto: [${to}]\nsent: 2026-12-28T08:05:25Z\nsubject: "${subject}"\n${more}---\n\nAbout the lamp.\n`;
  const asks = 'ffffffff-0000-4000-8000-000000000000', answers = 'aaaaaaaa-0000-4000-8000-000000000000';
  ref('queue/communication', commit({
    'company/post/26/12/28/0805-the-lamp.md': letter(asks, 'intendant', 'critic', 'the lamp', 'wants: "say if it stays"\n'),
    'company/post/26/12/28/0805-it-stays.md': letter(answers, 'critic', 'intendant', 'it stays', `answers: [${asks}]\n`),
  }, base));
  assert.match(run('post', ['find', 'lamp']).stdout, /^- ffffffff, [^]*\n- aaaaaaaa, /);
});
