// company/153: a seat in a cloud session sends by pull request into queue/communication or queue/engagement, from any
// branch of this repository. The rules are those of a direct push, nothing else gets in, and one pull request speaks for one
// seat. .github/workflows/sending.yml lands it when this check passes.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test, type TestContext } from 'node:test';
import { appendLine, header } from './queue/engagements.ts';
import { write, type Envelope } from './queue/envelope.ts';
import { repository } from './queue/fixture.ts';
import { letterName } from './queue/letters.ts';

/** The queue fixture, judging a pull request from a session's own branch. */
function queues(t: TestContext) {
  const fixture = repository(t);
  const judge = (head: string, more: { to: string; from?: string; tip?: string; fork?: boolean }) => fixture.judge(head, { from: 'claude/a-session-1234', ...more });
  return { ...fixture, judge };
}

const letter = (from: string, n: number, more: Envelope = {}): [string, string] => {
  const envelope: Envelope = { id: id(n + 100), from, to: ['impresario'], sent: `2026-12-31T09:0${n}:00Z`, subject: 'the first reading', ...more };
  return [letterName(envelope.sent as string, envelope.subject as string), write('letter', envelope, 'The words of the letter.\n')];
};
const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const row = (n: number, step: string, by: string, more = {}) => ({ id: id(n), sent: `2026-12-31T10:${String(n).padStart(2, '0')}:00Z`, step, by, words: 'Some words.', ...more });
const lines = (...rows: ReturnType<typeof row>[]) => rows.reduce((text, one) => appendLine(text, one as Parameters<typeof appendLine>[1]), header);
const role = 'company/engagements/critic.md';
const applied = row(2, 'applied', 'unit', { unit: 'Claude Code 2.1.358', agents: '1 claude-fable-5-2 medium own-branch-push' });

test('a letter comes by pull request into the letter queue from any branch, and passes as a direct push would', t => {
  const { commit, ref, base, judge } = queues(t);
  ref('queue/communication', base);
  const head = commit(Object.fromEntries([letter('critic', 1)]), base);
  for (const from of ['claude/a-session-1234', 'claude/another-session-9f8e', 'anything'])
    assert.equal(judge(head, { from, to: 'queue/communication' }), 'Delivery route passed: Sending.', from);
  const two = commit(Object.fromEntries([letter('critic', 1), letter('critic', 2, { to: ['postmaster'], answers: [id(101)] })]), base);
  assert.equal(judge(two, { to: 'queue/communication' }), 'Delivery route passed: Sending.');
});

test('nothing else gets into the letter queue: no other file, no change to a letter there, no second seat, no fork', t => {
  const { commit, ref, base, judge } = queues(t);
  const [path, text] = letter('critic', 1);
  const queued = commit({ [path]: text }, base);
  ref('queue/communication', queued);
  const to = 'queue/communication';
  assert.match(judge(commit({ ...Object.fromEntries([letter('critic', 2)]), 'delivery/check.mjs': 'x\n' }, queued), { to, tip: queued }), /"delivery\/check\.mjs" is no letter, and nothing else gets into queue\/communication/);
  assert.match(judge(commit({ [path]: `${text}More.\n` }, queued), { to, tip: queued }), /is already in queue\/communication, and a pull request only brings new ones/);
  assert.match(judge(commit(Object.fromEntries([letter('critic', 2), letter('intendant', 3)]), queued), { to, tip: queued }), /One pull request sends for one seat, and these letters are from critic and intendant/);
  assert.match(judge(commit(Object.fromEntries([letter('critic', 2)]), queued), { to, tip: queued, fork: true }), /Only a branch of this repository sends into queue\/communication/);
  assert.match(judge(commit({ 'company/post/26/12/31/0902-broken.md': 'no envelope\n' }, queued), { to, tip: queued }), /can't be sent/);
  assert.match(judge(commit({ 'company/post/impresario/2026-12/31-critic-2.md': 'Position: Critic, news | the old form | for the record\n' }, queued), { to, tip: queued }), /can't be sent[\s\S]*path/);
  assert.match(judge(commit({ 'Company/Post/26/12/31/0902-songs.md': 'x\n' }, queued), { to, tip: queued }), /is no letter/);
  assert.match(judge(commit(Object.fromEntries([letter('critic', 2, { answers: [id(999)] })]), queued), { to, tip: queued }), /can't be sent[\s\S]*no letter/);
  assert.match(judge(commit(Object.fromEntries([letter('critic', 2, { id: id(101) })]), queued), { to, tip: queued }), /can't be sent[\s\S]*identity/);
  assert.match(judge(commit({}, queued), { to, tip: queued }), /There is nothing new for queue\/communication/);
});

test('what another seat left broken in the queue stops nobody from sending, and an answer to a letter there passes', t => {
  const { commit, ref, base, judge } = queues(t);
  const queued = commit({ ...Object.fromEntries([letter('impresario', 1, { to: ['critic'], wants: 'read it' })]), 'company/post/26/12/31/0902-broken.md': 'no envelope\n' }, base);
  ref('queue/communication', queued);
  const answer = commit(Object.fromEntries([letter('critic', 3, { answers: [id(101)] })]), queued);
  assert.equal(judge(answer, { to: 'queue/communication', tip: queued }), 'Delivery route passed: Sending.');
});

test('a line of the engagement queue comes by pull request, grows its file at the end, and speaks for one seat', t => {
  const { commit, ref, base, judge } = queues(t);
  const opened = commit({ [role]: lines(row(1, 'opened', 'impresario')) }, base);
  ref('queue/engagement', opened);
  const to = 'queue/engagement';
  assert.equal(judge(commit({ [role]: lines(row(1, 'opened', 'impresario'), applied) }, opened), { to, tip: opened }), 'Delivery route passed: Sending.');
  assert.match(judge(commit({ [role]: lines(row(1, 'opened', 'impresario', { words: 'Other words.' }), applied) }, opened), { to, tip: opened }), /Earlier lines stay as they are/);
  assert.match(judge(commit({ [role]: lines(row(1, 'opened', 'impresario'), applied, row(3, 'accepted', 'impresario', { line: id(2) })) }, opened), { to, tip: opened }), /One pull request writes for one seat, and these lines are by unit and impresario/);
  assert.match(judge(commit({ [role]: lines(row(1, 'opened', 'impresario'), applied), 'company/post/26/12/31/0901-songs.md': 'x\n' }, opened), { to, tip: opened }), /is no engagement, and nothing else gets into queue\/engagement/);
});

test('records of commissions are still pushed directly, and no other queue takes a pull request', t => {
  const { commit, base, judge } = queues(t);
  const head = commit({ 'delivery/items/company/1/1.md': 'x\n' }, base);
  assert.match(judge(head, { to: 'queue/commission' }), /Nothing goes into "queue\/commission" by pull request/);
  assert.match(judge(head, { to: 'queue/other' }), /Nothing goes into "queue\/other" by pull request/);
});

test('the workflow runs as the queue has it, reads the pull request as data, and lands exactly the state it checked', () => {
  const source = readFileSync(new URL('../.github/workflows/sending.yml', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.match(source, /^on:\n  pull_request_target:\n    types: \[opened, synchronize, reopened\]\n    branches: \[queue\/communication, queue\/engagement\]$/m);
  assert.doesNotMatch(source, /^\s+pull_request:/m, 'never the pull request\'s own copy of this file');
  assert.match(source, /^permissions:\n  contents: read$/m);
  assert.match(source, /if: github\.event\.pull_request\.head\.repo\.id == github\.event\.pull_request\.base\.repo\.id/);
  assert.match(source, /ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.match(source, /persist-credentials: false/);
  assert.equal(source.match(/\buses:/g)?.length, 1);
  assert.match(source, /uses: actions\/checkout@[a-f0-9]{40}\b/);
  // It runs only the checker of the default branch, on the merge it made itself, and nothing the pull request brings.
  assert.match(source, /GITHUB_SHA="\$merge" node /);
  assert.deepEqual(source.match(/\bnode\b[^\n]*/g), ['node "$checker_dir/check.mjs" | tee "$RUNNER_TEMP/verdict"']);
  assert.match(source, /git cat-file blob "\$default_tip:delivery\/check\.mjs"/);
  assert.doesNotMatch(source, /\bgit (?:checkout|switch|worktree)\b|\b(?:npm|npx)\b|HEAD_SHA:delivery/);
  assert.match(source, /grep -qx 'Delivery route passed: Sending\.'/);
  assert.match(source, /gh api -X PUT "repos\/\$GITHUB_REPOSITORY\/pulls\/\$NUMBER\/merge" -f merge_method=merge -f sha="\$HEAD_SHA"$/m);
});
