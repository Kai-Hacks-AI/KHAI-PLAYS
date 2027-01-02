// The meetings of the Company: the route meeting/<name> in check.mjs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { meetingProblem, readFields } from './check.mjs';
import { repository } from './queue-fixture.mjs';

const passed = 'Delivery route passed: Meeting.';
const at = file => `company/meetings/whose-turn/${file}`;
const page = (fields, body = 'Some words.\n') => `---\n${fields.join('\n')}\n---\n\n${body}`;
const question = (more = {}) => page(Object.entries({ from: 'intendant', with: '[tech-table, scene-shop]', subject: '"whose turn is it at a handoff"',
  decides: 'together', closes: '"each has said where its turn is unclear"', ...more }).map(([name, value]) => `${name}: ${value}`));
const said = (from, body) => page([`from: ${from}`], body);
const whole = {
  [at('question.md')]: question(),
  [at('tech-table.md')]: said('tech-table', 'I look at the pull request.\n'),
  [at('scene-shop.md')]: said('scene-shop', 'I look at the commission.\n'),
  [at('conclusion.md')]: said('intendant', 'Each looks where its work is.\n'),
};
const problem = files => meetingProblem('whose-turn', new Map(Object.entries(files).map(([path, text]) => [path, Buffer.from(text)])));

test('a meeting is opened on its own branch and arrives whole, with its conclusion', t => {
  const { commit, base, judge } = repository(t, 'meeting/whose-turn');
  assert.equal(judge(commit(whole, base)), passed);
  const { [at('conclusion.md')]: _, ...open } = whole;
  assert.match(judge(commit(open, base)), /still open[\s\S]*Intendant, who opened it, closes it/);
});

test('whoever opens a meeting closes it, and only those who take part speak', () => {
  assert.equal(problem(whole), undefined);
  assert.match(problem({ ...whole, [at('conclusion.md')]: said('tech-table', 'Done.\n') }).problem, /Whoever opens a meeting closes it/);
  assert.match(problem({ ...whole, [at('critic.md')]: said('critic', 'I wasn\'t asked.\n') }).problem, /Critic doesn't take part/);
  assert.match(problem({ ...whole, [at('tech-table.md')]: said('scene-shop', 'Not mine.\n') }).problem, /file of Tech Table, so it is from tech-table/);
  assert.match(problem({ ...whole, [at('question.md')]: question({ with: '[intendant, tech-table]' }) }).problem, /takes part anyway/);
  assert.match(problem({ ...whole, [at('question.md')]: question({ with: '[tech-table, tech-table]' }) }).problem, /names each seat once/);
  assert.match(problem({ ...whole, [at('question.md')]: question({ decides: 'critic' }) }).problem, /"decides" is together, owner, or a seat/);
  assert.equal(problem({ ...whole, [at('question.md')]: question({ decides: 'owner' }) }), undefined);
  const { [at('question.md')]: _, ...headless } = whole;
  assert.match(problem(headless).problem, /begins with its question/);
  // Nobody has to speak: the convenor may conclude without a seat that stayed silent.
  const { [at('scene-shop.md')]: __, ...quiet } = whole;
  assert.equal(problem(quiet), undefined);
});

test('whoever convenes may also speak in a file of its own, and stand apart under the same rules', () => {
  assert.equal(problem({ ...whole, [at('intendant.md')]: said('intendant', 'I speak last.\n') }), undefined);
  // Recording the conclusion is not agreeing with it: having spoken, the convenor may stand apart like any participant.
  assert.equal(problem({ ...whole, [at('intendant.md')]: said('intendant', 'I speak last.\n'), [at('apart-intendant.md')]: said('intendant', 'Not mine.\n') }), undefined);
  assert.match(problem({ ...whole, [at('apart-intendant.md')]: said('intendant', 'Not mine.\n') }).problem, /Only a seat that spoke/);
  assert.match(problem({ ...whole, [at('critic.md')]: said('critic', 'I wasn\'t asked.\n') }).problem, /Critic doesn't take part/);
});

test('a seat that spoke may stand apart from the conclusion, in its own words', () => {
  assert.equal(problem({ ...whole, [at('apart-scene-shop.md')]: said('scene-shop', 'I see it differently.\n') }), undefined);
  const { [at('scene-shop.md')]: _, ...quiet } = whole;
  assert.match(problem({ ...quiet, [at('apart-scene-shop.md')]: said('scene-shop', 'Later.\n') }).problem, /Only a seat that spoke/);
});

test('a meeting file may grow larger than a letter, round by round, up to its own limit', () => {
  const rounds = 'An entry for one more round of the meeting. '.repeat(700);
  assert.ok(Buffer.byteLength(rounds) > 16 * 1024);
  assert.equal(problem({ ...whole, [at('tech-table.md')]: said('tech-table', rounds + '\n') }), undefined);
  assert.match(problem({ ...whole, [at('tech-table.md')]: said('tech-table', rounds.repeat(3) + '\n') }).problem, /larger than 65536 bytes/);
});

test('its files have their fields in one way, and plain words like a letter', () => {
  for (const [text, why] of [
    [said('tech-table', ''), /says nothing/],
    ['from: tech-table\n\nWords.\n', /fields between two lines/],
    [page(['from: tech-table', 'from: tech-table']), /stands twice/],
    [page(['from tech-table']), /isn't "name: value"/],
    [page(['from: Tech Table']), /neither a word/],
    [page(['from: somebody']), /no seat "somebody"/],
    [page(['from: tech-table', 'sent: today']), /fields are from/],
    [said('tech-table', 'See #651.\n'), /a pull request/],
    [said('tech-table', 'Read delivery/post.md.\n'), /a file/],
    [said('tech-table', 'Words.'), /no end/],
  ]) assert.match(problem({ ...whole, [at('tech-table.md')]: text }).problem, why, text);
  assert.match(problem({ ...whole, [at('notes.txt')]: 'Words.\n' }).problem, /isn't question\.md/);
  assert.deepEqual(readFields(question()).fields.with, ['tech-table', 'scene-shop']);
});

test('a meeting travels alone, once, and on no other route', t => {
  const { commit, ref, base, judge } = repository(t, 'meeting/whose-turn');
  assert.match(judge(commit({ ...whole, 'README.md': 'Changed.\n' }, base)), /is no meeting file/);
  assert.match(judge(commit({ ...whole, 'company/meetings/another/question.md': question() }, base)), /is no meeting file/);
  for (const from of ['meeting/Whose-turn', 'meeting/whose--turn', 'meeting', 'meeting/a/b']) assert.match(judge(commit(whole, base), { from }), /is no meeting/, from);
  for (const from of ['rigging/meetings', 'workshop/company/standing/x']) assert.match(judge(commit(whole, base), { from }), /part of a meeting/, from);
  assert.match(judge(commit(whole, base), { from: 'rigging/x', to: 'meeting/whose-turn' }), /Nothing goes into/);
  // Once it has arrived, the name is used, and its files stay as they are.
  const landed = commit(whole, base);
  ref('repertoire', landed);
  assert.match(judge(commit({ [at('critic.md')]: said('critic', 'Late.\n') }, landed), { tip: landed }), /has arrived already/);
  assert.match(judge(commit({ [at('tech-table.md')]: said('tech-table', 'Changed.\n') }, landed), { from: 'rigging/x', tip: landed }), /part of a meeting/);
});

test('the Postmaster checks a meeting on its branch: open while it lacks only its conclusion, closed once the full check passes', t => {
  const { cwd, commit, base, ref } = repository(t, 'meeting/whose-turn');
  const script = new URL('./skills/khai-postmaster/scripts/meeting-check.mjs', import.meta.url).pathname;
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
  const { [at('conclusion.md')]: _, [at('scene-shop.md')]: __, ...open } = whole;
  ref('meeting/whose-turn', commit(open, base));
  const opened = run('whose-turn');
  assert.equal(opened.status, 0, opened.stderr);
  assert.match(opened.stdout, /^whose-turn: open\. The question and 1 other file\(s\) are in order\. The meeting is still open\. Intendant, who opened it, closes it with the conclusion\. That is expected until then\.\n$/);
  // While it is open, anything else that is wrong is still wrong.
  const wrong = run('whose-turn', commit({ ...open, [at('critic.md')]: said('critic', 'Me too.\n') }, base));
  assert.equal(wrong.status, 1);
  assert.match(wrong.stdout, /critic\.md: Critic doesn't take part/);
  // A conclusion from the wrong seat is no closing.
  const usurped = run('whose-turn', commit({ ...whole, [at('conclusion.md')]: said('tech-table', 'Done.\n') }, base));
  assert.equal(usurped.status, 1);
  assert.match(usurped.stdout, /Whoever opens a meeting closes it/);
  const closed = run('whose-turn', commit(whole, base));
  assert.equal(closed.status, 0);
  assert.match(closed.stdout, /^whose-turn: closed, and it passes the full check\. It can be raised\.\n$/);
});

test('the Stage Manager is a seat that may be named in a meeting and speak there', () => {
  const withStageManager = { ...whole, [at('question.md')]: question({ with: '[tech-table, scene-shop, stage-manager]' }),
    [at('stage-manager.md')]: said('stage-manager', 'I hold the cue until everyone has spoken.\n') };
  assert.equal(problem(withStageManager), undefined);
});

test('a correspondent may be named in a meeting and speak, but neither opens, closes nor decides it', () => {
  const withColombina = { ...whole, [at('question.md')]: question({ with: '[tech-table, scene-shop, colombina]' }),
    [at('colombina.md')]: said('colombina', 'From outside, it reads like this.\n') };
  assert.equal(problem(withColombina), undefined);
  assert.equal(problem({ ...withColombina, [at('apart-colombina.md')]: said('colombina', 'I see it otherwise.\n') }), undefined);
  assert.match(problem({ ...withColombina, [at('question.md')]: question({ from: 'colombina', with: '[tech-table, scene-shop]' }) }).problem, /Only a seat opens a meeting and closes it/);
  assert.match(problem({ ...withColombina, [at('question.md')]: question({ with: '[tech-table, scene-shop, colombina]', decides: 'colombina' }) }).problem, /"decides" is together, owner, or a seat that takes part/);
  assert.match(problem({ ...whole, [at('colombina.md')]: said('colombina', 'Uninvited.\n') }).problem, /Colombina doesn't take part/);
});

test('the Fly Floor may be named in a meeting and speak there', () => {
  const withFlyFloor = { ...whole, [at('question.md')]: question({ with: '[tech-table, scene-shop, fly-floor]' }),
    [at('fly-floor.md')]: said('fly-floor', 'The routes hold.\n') };
  assert.equal(problem(withFlyFloor), undefined);
});

test('the Dramaturg may be named in a meeting and speak there', () => {
  const withDramaturg = { ...whole, [at('question.md')]: question({ with: '[tech-table, scene-shop, dramaturg]' }),
    [at('dramaturg.md')]: said('dramaturg', 'The thread holds.\n') };
  assert.equal(problem(withDramaturg), undefined);
});
