// The two queues as delivery/check.mjs sees them: what goes to the default branch, and that nothing takes another way.
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { repository } from './queue/fixture.ts';
import { itemFolder } from './queue/commissions.ts';
import { newId, write, type Envelope } from './queue/envelope.ts';
import { letterFolder } from './queue/letters.ts';

const here = dirname(fileURLToPath(import.meta.url));
const post = 'queue/communication';
const items = 'queue/commission';
const sent = (minute: number) => `2026-12-29T08:${String(minute).padStart(2, '0')}:25Z`;

function letter(minute: number, fields: Envelope = {}, body = 'Some words.\n') {
  const id = newId();
  const text = write('letter', { id, from: 'impresario', to: ['tech-table'], sent: sent(minute), subject: 'the songs', ...fields }, body);
  return { id, text, path: `${letterFolder}/26/12/29/08${String(minute).padStart(2, '0')}-songs.md` };
}
function record(name: string, number: number, fields: Envelope, scope = 'company') {
  const id = newId();
  const text = write('record', { id, from: 'impresario', sent: sent(number), ...fields }, 'Some words.\n');
  return { id, text, path: `${itemFolder}/${scope}/${name}/${number}.md` };
}
const files = (...all: { path: string; text: string }[]) => Object.fromEntries(all.map(({ path, text }) => [path, text]));
const wanted = (name: string, fields: Envelope = {}) => {
  const commission = newId();
  return { commission, first: record(name, 1, { commission, step: 'commissioned', scope: 'company', subject: name, ...fields }) };
};

test('each queue brings its own new files and nothing else', t => {
  const { commit, base, judge } = repository(t);
  const [one, { first }] = [letter(1), wanted('songs')];
  const letters = commit(files(one), base);
  const records = commit(files(first), base);
  assert.match(judge(letters, { from: post }), /passed.*Post/i);
  assert.match(judge(records, { from: items }), /passed.*Items/i);
  assert.match(judge(letters, { from: items }), /is no record/);
  assert.match(judge(records, { from: post }), /is no letter/);
  for (const path of ['README.md', 'delivery/check.mjs', 'company/post.md', 'Company/Post/26/12/29/0801-songs.md', 'delivery/commissions/a.json']) {
    assert.match(judge(commit({ [path]: one.text }, letters), { from: post }), /is no letter[^]*Put the file back/, path);
  }
  assert.match(judge(commit({ 'Delivery/Items/company/x/1.md': first.text }, records), { from: items }), /is no record/);
  assert.match(judge(commit({}, base), { from: post }), /no new letter/);
  assert.match(judge(letters, { from: post, fork: true }), /of this repository only/);
  assert.match(judge(letters, { from: post, to: 'rehearsal/company/standing' }), /of this repository only/);
  // By pull request a seat sends new letters of its own (sending.test.ts), and nothing goes into the queue of commissions.
  assert.match(judge(letters, { from: 'rigging/x', to: post }), /passed.*Sending/);
  assert.match(judge(records, { from: 'rigging/x', to: items }), /Nothing goes into/);
  for (const from of ['queue/other', 'QUEUE/commission', 'queue']) assert.match(judge(letters, { from }), /is no queue/, from);
  for (const from of ['rigging/x', 'commission/x', 'rehearsal/company/standing', 'box/x']) assert.match(judge(letters, { from }), /refused/, from);
  assert.match(judge(letters, { from: 'rigging/x' }), /is a letter/);
  assert.match(judge(records, { from: 'rigging/x' }), /is a record/);
});

test('the old form is refused, and a wrong push is put right by a plain commit', t => {
  const { commit, base, judge } = repository(t);
  const good = commit(files(letter(1)), base);
  const old = commit({ 'company/post/critic/2026-12/28-impresario-1.md': 'Position: Impresario, wish | a | for Critic: b\n' }, good);
  assert.match(judge(old, { from: post }), /28-impresario-1\.md" can't be delivered[^]*repairs it with a plain commit[^]*anybody takes it out/);
  assert.match(judge(commit({ 'company/post/critic/2026-12/28-impresario-1.md': null }, old), { from: post }), /passed/i);
  assert.match(judge(commit(files(letter(2, { answers: [newId()] })), good), { from: post }), /can't be delivered/);
  const { commission, first } = wanted('songs');
  const early = record('songs', 2, { commission, step: 'created', from: 'scene-shop', follows: first.id });
  assert.match(judge(commit(files(first, early), base), { from: items }), /songs\/2\.md" can't be delivered/);
});

test('identities are compared over both queues', t => {
  const { commit, base, ref, judge } = repository(t);
  const one = letter(1);
  const arrived = ref('repertoire', commit(files(one), base));
  const { first } = wanted('songs', { id: one.id });
  assert.match(judge(commit(files(first), arrived), { from: items, tip: arrived }), /already stands for something else/);
});

test('what has arrived stays, on every route, and a Sync carries it', t => {
  const { commit, base, ref, judge } = repository(t);
  const [one, { first }] = [letter(1), wanted('songs')];
  const arrived = ref('repertoire', commit(files(one, first), base));
  for (const text of [one.text.replace('Some', 'More'), null]) {
    const head = commit({ [one.path]: text, ...files(letter(2)) }, arrived);
    assert.match(judge(head, { from: post, tip: arrived }), /was changed, moved or removed/);
    for (const [from, to] of [['rehearsal/company/standing', 'repertoire'], ['workshop/company/standing/x', 'rehearsal/company/standing'], ['commission/x', 'repertoire']]) {
      assert.match(judge(commit({ [one.path]: text }, arrived), { from, to, tip: arrived }), /is a letter/, `${from} into ${to}`);
    }
  }
  assert.doesNotMatch(judge(arrived, { from: 'workshop/company/standing/sync', to: 'rehearsal/company/standing' }), /is a letter|is a record/);
  assert.match(judge(commit(files(letter(3)), base), { from: post, tip: base }), /current default tip/);
});

test('an old name comes with the first landing and never again', t => {
  const { commit, base, ref, judge } = repository(t);
  const moved = commit(files(letter(1, { formerly: 'critic/2026-12/28-impresario-1' })), base);
  assert.match(judge(moved, { from: post }), /passed/i);
  const arrived = ref('repertoire', moved);
  assert.match(judge(commit(files(letter(2, { formerly: 'critic/2026-12/28-impresario-2' })), arrived), { from: post, tip: arrived }), /has the field "formerly"/);
  // The commissions haven't landed yet, so theirs still go.
  assert.match(judge(commit(files(wanted('songs', { formerly: 'company/7' }).first), arrived), { from: items, tip: arrived }), /passed/i);
});

test('a plain move is the one way to give something that has arrived another place', t => {
  const { commit, base, ref, judge } = repository(t);
  const { commission, first } = wanted('songs');
  const second = record('songs', 2, { commission, step: 'claimed', from: 'scene-shop', follows: first.id });
  const one = letter(1);
  const arrived = ref('repertoire', commit(files(first, second, one), base));
  const place = (name: string, { path, text }: { path: string; text: string }) => ({ path: path.replace('/songs/', `/${name}/`), text });
  const gone = { [first.path]: null, [second.path]: null };
  const move = { ...gone, ...files(place('kitchen-songs', first), place('kitchen-songs', second)) };
  const refused = (changes: Record<string, string | null>, why: RegExp, from = 'rigging/move') => assert.match(judge(commit(changes, arrived), { from, tip: arrived }), why);
  assert.match(judge(commit(move, arrived), { from: 'rigging/move', tip: arrived }), /passed.*Move/i);
  refused({ ...move, 'README.md': 'And this.\n' }, /is a record/);
  refused(move, /was changed, moved or removed/, items);
  refused({ ...move, ...files(place('kitchen-songs', { ...second, text: second.text.replace('Some', 'More') })) }, /Its text has changed/);
  refused({ ...gone, ...files(place('kitchen-songs', first)) }, /It is gone/);
  refused({ ...move, ...files(letter(2)) }, /brings nothing new/);
  refused({ [first.path]: null, ...files(place('kitchen-songs', first)) }, /refused/);
  refused({ ...gone, ...files(first, second), [one.path]: null, 'Company/post/26/12/29/0801-songs.md': one.text }, /not a plain file in one of the two folders/);
});

test('without the rules of the queues only a queue is stopped', t => {
  const { commit, base, judge } = repository(t);
  const alone = mkdtempSync(join(tmpdir(), 'delivery-alone-'));
  t.after(() => rmSync(alone, { recursive: true, force: true }));
  for (const name of ['check.mjs', 'units.json']) copyFileSync(join(here, name), join(alone, name));
  const checker = join(alone, 'check.mjs');
  assert.match(judge(commit({ 'delivery/notes.md': '# Notes\n' }, base), { from: 'rigging/x', checker }), /passed: Rigging/);
  assert.match(judge(commit(files(letter(1)), base), { from: post, checker }), /The rules of the queues can't be read/);
});
