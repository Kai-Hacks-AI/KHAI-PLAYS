// The register as delivery/check.mjs sees it: the one way for a line, and that nothing takes another one.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { newId, write, type Envelope } from './queue/envelope.ts';
import { repository } from './queue/fixture.ts';

const here = dirname(fileURLToPath(import.meta.url));
const line = (address: string, number: number, step: string, fields: Envelope, id = newId()) => ({ id, path: `company/register/${address}/${number}.md`,
  text: write('line', { id, address, step, sent: `2026-12-30T08:0${number}:00Z`, ...fields }, 'Some words.\n') });
const files = (...all: { path: string; text: string }[]) => Object.fromEntries(all.map(({ path, text }) => [path, text]));
const agent = { agent: 'agent-1', 'runs-on': 'a model in a program', for: 'open' };

/** Judges a commit as the workflow does: with the checker, the registry and the folder of rules, laid out beside each other. */
function court(t: TestContext) {
  const own = repository(t);
  const { cwd, git } = own;
  const checker = mkdtempSync(join(tmpdir(), 'delivery-check-'));
  t.after(() => rmSync(checker, { recursive: true, force: true }));
  for (const name of ['check.mjs', 'units.json', 'queue']) cpSync(join(here, name), join(checker, name), { recursive: true });
  const judge = (head: string, { from = 'register/today', to = 'repertoire', tip = own.base, today = tip, fork = false }: { from?: string; to?: string; tip?: string; today?: string; fork?: boolean } = {}) => {
    own.ref('repertoire', today);
    git('checkout', '-q', '-f', '--detach', tip);
    git('merge', '-q', '--no-ff', '-m', 'test merge', head);
    const event = join(cwd, '.git', 'event.json');
    writeFileSync(event, JSON.stringify({ number: 9, repository: { default_branch: 'repertoire' }, pull_request: {
      base: { ref: to, sha: tip, repo: { id: 1 } }, head: { ref: from, sha: head, repo: { id: fork ? 2 : 1 } } } }));
    const { stdout, stderr } = spawnSync(process.execPath, [join(checker, 'check.mjs')], { cwd, encoding: 'utf8',
      env: { ...process.env, GITHUB_EVENT_PATH: event, GITHUB_SHA: git('rev-parse', 'HEAD') } });
    return stdout + stderr;
  };
  return { ...own, judge };
}

test('lines arrive on a branch of their own, with nothing else', t => {
  const { commit, base, judge } = court(t);
  const [one, two] = [line('ear', 1, 'opened', { ends: 'x' }), line('ear', 2, 'assigned', agent)];
  const both = commit(files(one, two), base);
  assert.match(judge(both), /passed: Register/);
  for (const path of ['README.md', 'company/critic.md', 'delivery/check.mjs', 'company/post/critic/2026-12/30-critic-1.md']) assert.match(judge(commit({ [path]: 'x\n' }, both)), /is no line of the register/, path);
  assert.match(judge(commit({ 'company/register/ear/notes.md': one.text }, both)), /path/i);
  assert.match(judge(commit({}, base)), /no new line/);
  assert.match(judge(both, { fork: true }), /of this repository only/);
  assert.match(judge(both, { to: 'rehearsal/company/standing' }), /of this repository only/);
  for (const from of ['register', 'register/A', 'Register/x', 'register/a/b']) assert.match(judge(both, { from }), /no branch for the register/, from);
  for (const from of ['rigging/x', 'commission/x', 'queue/communication', 'rehearsal/company/standing']) assert.match(judge(both, { from }), /refused/, from);
  assert.match(judge(both, { from: 'rigging/x' }), /is a line of the register/);
  assert.match(judge(both, { from: 'rigging/x', to: 'register/today' }), /Nothing goes into/);
});

test('a meeting and the register keep out of each other\'s way', t => {
  const { commit, base, judge } = court(t);
  const one = line('ear', 1, 'opened', { ends: 'x' });
  const said = (from: string, more = '') => `---\nfrom: ${from}\n${more}---\n\nSome words.\n`;
  const meeting = { 'company/meetings/turns/question.md': said('intendant', 'with: [critic]\nsubject: "turns"\ndecides: together\ncloses: "both have spoken"\n'),
    'company/meetings/turns/critic.md': said('critic'), 'company/meetings/turns/conclusion.md': said('intendant') };
  assert.match(judge(commit(meeting, base), { from: 'meeting/turns' }), /passed: Meeting/);
  const both = commit({ ...meeting, ...files(one) }, base);
  assert.match(judge(both, { from: 'meeting/turns' }), /is no meeting file/);
  assert.match(judge(both), /is no line of the register/);
  assert.match(judge(commit(meeting, base), { from: 'rigging/x' }), /is part of a meeting/);
});

test('a line that doesn\'t follow is refused, with the reason', t => {
  const { commit, base, judge } = court(t);
  const seat = commit(files(line('ear', 1, 'opened', { ends: 'x' }), line('ear', 2, 'assigned', agent)), base);
  assert.match(judge(commit(files(line('ear', 3, 'assigned', { ...agent, agent: 'agent-2' })), seat), { tip: seat }), /ear\/3\.md.*agent-1 is assigned here/);
  assert.match(judge(commit(files(line('nobody', 1, 'assigned', agent)), base)), /no address/);
  assert.match(judge(commit({ 'company/register/ear/1.md': 'Words.\n' }, base)), /begins with/);
});

test('a line that has arrived stays as it is', t => {
  const { commit, base, judge } = court(t);
  const one = line('ear', 1, 'opened', { ends: 'x' });
  const seat = commit(files(one), base);
  for (const change of [{ [one.path]: one.text.replace('Some', 'Other') }, { [one.path]: null }]) {
    assert.match(judge(commit(change, seat), { tip: seat }), /was changed, moved or removed/);
    assert.match(judge(commit(change, seat), { tip: seat, from: 'rigging/x' }), /is a line of the register/);
  }
});

test('lines are judged only on top of what has arrived today', t => {
  const { commit, base, judge } = court(t);
  const head = commit(files(line('ear', 1, 'opened', { ends: 'x' })), base);
  const today = commit({ 'NEWS.md': 'x\n' }, base);
  assert.match(judge(head, { today }), /refused: .*current default tip/);
  assert.match(judge(head, { tip: today }), /passed: Register/);
});
