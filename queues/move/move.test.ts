// Tests of the move on a small repository of its own. MOVE_CLONE names a clone where the switch is checked out.
//   MOVE_CLONE=<clone> node --test queues/move/move.test.ts
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { mover, readOld, type Names, type Result, type Which } from './move.ts';

const source = process.env.MOVE_CLONE;
if (!source) throw new Error('MOVE_CLONE names a clone where the switch is checked out.');
const names: Names = {
  commissions: { 'company/1': 'playhouses/grimm/songs', 'company/2': 'playhouses/grimm/kitchen', 'company/3': 'company/chart' },
  registrations: { 'andersen-one': { place: 'playhouses/andersen/one', subject: 'the house' }, 'andersen-two': { place: 'playhouses/andersen/two', subject: 'its Personas' } },
};
const post = (name: string) => `company/post/${name}.md`;
const item = (number: number, record: number) => `delivery/items/company/${number}/${record}.md`;
const say = (seat: string, word: string, action = 'for the record', under = '') => `Position: ${seat}, ${word} | the songs | ${action}\n${under}\nSome words, ø.\n\n---\n\nMore.\n`;
const wish = 'tech-table/2026-12/28-impresario-1';
const answer = 'impresario/2026-12/28-tech-table-1';
const asked = say('Impresario', 'wish', 'for Tech Table: read them');
const answered = say('Tech Table', 'answer', 'for the record', `Answers: ${wish}\n`);
const issue = (rehearsal: string, more = {}) => JSON.stringify({ rehearsal, unit: 'playhouses/andersen', issue: 500, ...more });

async function start(t: TestContext) {
  const cwd = realpathSync.native(mkdtempSync(join(tmpdir(), 'move-')));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'f@example.invalid', GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'f@example.invalid' };
  const git = (args: string[], input?: string) => execFileSync('git', args, { cwd, env, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  git(['init', '-q']);
  for (const [name, value] of [['core.autocrlf', 'false'], ['user.name', 'Fixture'], ['user.email', 'f@example.invalid']]) git(['config', name, value]);
  cpSync(join(source!, 'delivery/queue'), join(cwd, 'delivery/queue'), { recursive: true });
  cpSync(join(source!, 'delivery/units.json'), join(cwd, 'delivery/units.json'));
  let minute = 0;
  const commit = (files: Record<string, string | null>, ...parents: string[]) => {
    if (parents.length) git(['read-tree', parents[0]]);
    for (const [path, text] of Object.entries(files)) {
      if (text === null) git(['update-index', '--force-remove', '--', path]);
      else git(['update-index', '--add', '--cacheinfo', `100644,${git(['hash-object', '-w', '--stdin'], text)},${path}`]);
    }
    const date = `2026-12-28T10:${String(minute++).padStart(2, '0')}:00Z`;
    return execFileSync('git', ['commit-tree', git(['write-tree']), ...parents.flatMap(parent => ['-p', parent]), '-m', 'fixture'], { cwd, env: { ...env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }, encoding: 'utf8' }).trim();
  };
  const home = commit({ 'README.md': 'KHAI PLAYS\n', 'delivery/commissions/andersen-one.json': issue('rehearsal/playhouses/one'), 'delivery/commissions/andersen-two.json': issue('rehearsal/playhouses/two'), 'delivery/commissions/old.json': issue('rehearsal/playhouses/old', { spent: true }) });
  const tools = await mover(cwd);
  const run = (which: Which, tip: string, at = home, chosen = names) => {
    const result = tools.plan(which, at, tip, chosen);
    return { ...result, commit: tools.commit(result) };
  };
  const show = (commitish: string, path: string) => execFileSync('git', ['show', `${commitish}:${path}`], { cwd, encoding: 'utf8' });
  const field = (page: string, name: string) => new RegExp(`^${name}: (.*)$`, 'm').exec(page)?.[1];
  const to = (result: Result, from: string) => result.moved.find(line => line.from === from)?.to;
  return { git, commit, home, run, show, field, to, tools };
}

test('the old first line is read as the old check read it', () => {
  assert.deepEqual(readOld(answered), { sender: 'Tech Table', word: 'answer', subject: 'the songs', asked: undefined, wants: undefined, refers: { Answers: [wish], Replaces: [] }, partOf: undefined });
  assert.equal(readOld(say('Impresario', 'a, b', 'for the Critic: read it: now')).wants, 'read it: now');
  assert.throws(() => readOld('Dear all,\n'), /can't be read/);
});

test('letters keep their text and lead where they led, and the same state gives the same tree', async t => {
  const { git, commit, home, run, show, field, to } = await start(t);
  const tip = commit({ [post(answer)]: answered }, commit({ [post(wish)]: asked, 'other.txt': 'It stays.\n' }, home));
  const result = run('letters', tip);
  const [first, second] = [show(result.commit, to(result, post(wish))!), show(result.commit, to(result, post(answer))!)];
  assert.equal(to(result, post(wish)), 'company/post/26/12/28/1001-the-songs.md');
  assert.ok(first.endsWith(`\n---\n\n${asked}`) && second.endsWith(`\n---\n\n${answered}`));
  assert.equal(field(second, 'answers'), `[${field(first, 'id')}]`);
  assert.equal(field(first, 'wants'), '"read them"');
  assert.equal(field(first, 'formerly'), `"${wish}"`);
  assert.equal(git(['rev-parse', `${result.commit}^`]), tip);
  assert.equal(git(['diff', '--name-only', tip, result.commit, '--', '.', ':!company/post']), '');
  assert.equal(run('letters', tip).tree, result.tree);
  assert.deepEqual(run('letters', result.commit).moved, []);
  assert.equal(result.message, run('letters', tip).message);
});

test('a letter that comes late is moved in a second run, and what it answers is found', async t => {
  const { commit, home, run, show, field, to, tools } = await start(t);
  const first = run('letters', commit({ [post(wish)]: asked }, home));
  const late = run('letters', commit({ [post(answer)]: answered }, first.commit));
  assert.deepEqual([late.moved.length, late.left.length, late.counts.newAfter], [1, 0, 2]);
  assert.equal(field(show(late.commit, to(late, post(answer))!), 'answers'), `[${first.moved[0].id}]`);
  // After the landing the field "formerly" is refused. The account tells the old name instead.
  const landed = first.commit;
  const later = run('letters', commit({ [post(answer)]: answered }, landed), landed);
  assert.equal(field(show(later.commit, to(later, post(answer))!), 'formerly'), undefined);
  assert.match(later.message, /28-tech-table-1\.md -> \S+ \(without its old name inside, because its kind has already arrived\)/);
  assert.deepEqual(tools.account('letters', landed, later.commit).map(({ to }) => to?.replace(/.* \(/, '(')), ['(waits)', '(has arrived)']);
});

test('an old name that is used again never leads to the wrong letter', async t => {
  const { commit, home, run } = await start(t);
  const first = run('letters', commit({ [post(wish)]: asked }, home));
  const again = commit({ [post(wish)]: asked.replace('Some', 'Other'), [post(answer)]: answered }, first.commit);
  const result = run('letters', again);
  assert.deepEqual(result.moved.map(({ from, note }) => [from, note]), [[post(wish), 'without its old name inside, because an earlier one has the same']]);
  assert.deepEqual(result.left, [{ from: post(answer), note: `It leads to ${wish}, and two letters have had this name.` }]);
  assert.match(result.message, /Left in the old form: 1\n/);
});

test('what was repaired or taken out before the move is in the account', async t => {
  const { commit, home, run, tools } = await start(t);
  const wrong = commit({ [post(wish)]: 'Oops.\n', [post(answer)]: answered }, home);
  const result = run('letters', commit({ [post(wish)]: asked, [post(answer)]: null }, wrong));
  const lines = tools.account('letters', home, result.commit);
  assert.equal(lines.length, 3);
  assert.deepEqual(lines.filter(({ to }) => !to).map(({ note }) => note), Array(2).fill('changed or taken out before it was moved'));
});

const whole = [say('Impresario', 'commissioned', 'for Scene Shop: write them'), say('Scene Shop', 'claimed'), say('Scene Shop', 'delivered'), say('Impresario', 'returned', 'for Scene Shop: once more'), say('Scene Shop', 'delivered'), say('Impresario', 'closed')];
const records = (number: number, texts: string[]) => Object.fromEntries(texts.map((text, at) => [item(number, at + 1), text]));

test('a commission keeps its steps, and two registrations with one issue get one commission each', async t => {
  const { commit, home, run, show, field } = await start(t);
  const small = say('Impresario', 'commissioned', 'for the record', 'Part of: company/1\n');
  const released = [say('Critic', 'commissioned', 'for Tech Table: do'), say('Tech Table', 'claimed'), say('Tech Table', 'released')];
  const result = run('commissions', commit({ ...records(1, whole), ...records(2, [small]), ...records(3, released) }, home));
  assert.deepEqual([result.moved.length, result.added.length, result.left.length], [10, 2, 0]);
  const page = (number: number) => show(result.commit, `delivery/items/playhouses/grimm/songs/${number}.md`);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(number => field(page(number), 'step')), ['commissioned', 'claimed', 'created', 'returned', 'created', 'closed']);
  assert.equal(field(page(4), 'creation'), field(page(3), 'id'));
  assert.equal(field(page(6), 'creation'), field(page(5), 'id'));
  assert.equal(field(show(result.commit, 'delivery/items/playhouses/grimm/kitchen/1.md'), 'part-of'), field(page(1), 'commission'));
  const [one, two] = ['one', 'two'].map(name => show(result.commit, `delivery/items/playhouses/andersen/${name}/1.md`));
  assert.notEqual(field(one, 'commission'), field(two, 'commission'));
  assert.deepEqual([field(one, 'formerly'), field(two, 'formerly')], ['"issue 500, registration andersen-one"', '"issue 500, registration andersen-two"']);
});

test('late records go to their commission, and one whose number is taken is named and stays', async t => {
  const { commit, home, run, show, field } = await start(t);
  const first = run('commissions', commit(records(1, whole.slice(0, 2)), home));
  const late = run('commissions', commit({ [item(1, 3)]: whole[2] }, first.commit));
  assert.deepEqual(late.moved.map(({ to }) => to), ['delivery/items/playhouses/grimm/songs/3.md']);
  assert.equal(field(show(late.commit, 'delivery/items/playhouses/grimm/songs/3.md'), 'follows'), first.moved[1].id);
  const taken = run('commissions', commit({ [item(1, 3)]: say('Scene Shop', 'released') }, late.commit));
  assert.deepEqual(taken.left, [{ from: item(1, 3), note: 'playhouses/grimm/songs has another record 3 already.' }]);
  assert.equal(show(taken.commit, item(1, 3)), say('Scene Shop', 'released'));
  const wrong = run('commissions', commit({ [item(1, 3)]: whole[5] }, first.commit));
  assert.match(wrong.left[0].note!, /"closed" can't follow/);
});

test('a commission without a place waits for one, also if its old name was used before', async t => {
  const { commit, home, run } = await start(t);
  const first = run('commissions', commit(records(1, whole), home));
  const tip = commit({ [item(1, 1)]: whole[0].replace('Some', 'Other'), [item(7, 1)]: whole[0] }, first.commit);
  const { left } = run('commissions', tip);
  assert.equal(left.length, 2);
  const key = /Add "(company\/1 \w{12})"/.exec(left[0].note!)![1];
  assert.match(left[1].note!, /Add "company\/7"/);
  const more = { ...names, commissions: { ...names.commissions, [key]: 'company/songs-again', 'company/7': 'playhouses/grimm/songs' } };
  const next = run('commissions', tip, home, more);
  assert.deepEqual(next.moved.map(({ to, note }) => [to, note]), [['delivery/items/company/songs-again/1.md', 'without its old name inside, because an earlier one has the same']]);
  assert.match(next.left[0].note!, /belongs to another commission/);
});
