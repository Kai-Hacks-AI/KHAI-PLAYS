import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused, write, type Envelope } from './envelope.ts';
import { due, expectReferences, letterFolder, letterName, readLetter, settled, thread, type Letter } from './letters.ts';

const ids = 'abcdef'.split('').map(sign => `${sign.repeat(8)}-0000-4000-8000-000000000000`);
const at = (sent: string, name = 'songs') => `${letterFolder}/${sent.slice(2, 10).replaceAll('-', '/')}/${sent.slice(11, 13)}${sent.slice(14, 16)}-${name}.md`;
const sent = (minute: number) => `2026-12-29T08:0${minute}:25Z`;
const make = (n: number, fields: Envelope, body = 'Some words.\n'): Letter => {
  const envelope: Envelope = { id: ids[n], from: 'impresario', to: ['tech-table'], sent: sent(n), subject: 'the songs of the cook', ...fields };
  return readLetter(at(envelope.sent as string), Buffer.from(write('letter', envelope, body)), () => false);
};
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

test('a letter lies by its day and hour, under a name for people', () => {
  assert.equal(letterName(sent(5), 'Beide Häuser, zugleich!'), 'company/post/26/12/29/0805-beide-haeuser-zugleich.md');
  assert.equal(make(0, {}).path, 'company/post/26/12/29/0800-songs.md');
  const bytes = Buffer.from(write('letter', { id: ids[0], from: 'critic', to: ['owner'], sent: sent(0), subject: 'a house' }, 'It breathes.\n'));
  assert.equal(readLetter('company/post/26/12/29/0800-quite-another-name-2.md', bytes, () => false).subject, 'a house');
  for (const path of ['company/post/26/12/30/0800-songs.md', 'company/post/26/12/29/0801-songs.md']) assert.throws(() => readLetter(path, bytes, () => false), refused(/was sent/), path);
  for (const path of ['company/post/critic/2026-12/29-owner-1.md', 'company/post/26/12/29/songs.md', 'company/post/26/12/29/0800-Songs.md', 'company/post/26/12/29/0800-ø.md', 'company/post/26/12/29/0800-.md', 'company/post/26/12/29/0800-songs.txt', 'company/post/0800-songs.md'])
    assert.throws(() => readLetter(path, bytes, () => false), refused(/path/), path);
});

test('subject and wish are words of the letter too', () => {
  for (const fields of [{ subject: 'about #641' }, { wants: 'read delivery/post.md' }] as Envelope[]) assert.throws(() => make(0, fields), refused(/It names/));
  assert.throws(() => make(0, { to: ['critic', 'impresario'] }), refused(/same seat/));
  // One holder of a seat hands it over to the next.
  assert.throws(() => make(0, { to: ['impresario'], wants: 'look after the book' }), refused(/same seat/));
  assert.deepEqual(due(make(0, { to: ['impresario'], subject: 'the outgoing holder stands down' }), []), []);
  assert.throws(() => make(0, {}, 'See 9c44c4c.\n'), refused(/a commit/));
  assert.throws(() => make(0, {}, 'x'.repeat(17000)), refused(/larger/));
  assert.throws(() => make(0, {}, 'Words'), refused(/no end/));
});

test('answers and replacements lead to letters that are there, and never in a circle', () => {
  const asks = make(0, { wants: 'name a judge' });
  const answers = make(1, { from: 'tech-table', to: ['impresario'], answers: [ids[0]] });
  expectReferences([asks, answers]);
  assert.throws(() => expectReferences([answers]), refused(/no letter/));
  assert.throws(() => expectReferences([asks, make(1, { from: 'critic', to: ['impresario'], answers: [ids[0]] })]), refused(/neither wrote nor got/));
  assert.throws(() => expectReferences([asks, make(1, { from: 'tech-table', to: ['impresario'], replaces: [ids[0]] })]), refused(/Only its sender/));
  expectReferences([asks, make(1, { replaces: [ids[0]] })]);
  assert.throws(() => expectReferences([make(0, { answers: [ids[0]] })]), refused(/circle/));
  assert.throws(() => expectReferences([make(0, { answers: [ids[2]] }), make(1, { answers: [ids[0]] }), make(2, { answers: [ids[1]] })]), refused(/circle/));
});

test('a letter to several waits for each of them, and news waits for nobody', () => {
  const asks = make(0, { to: ['tech-table', 'critic', 'owner'], wants: 'say whose turn it is' });
  const one = make(1, { from: 'tech-table', to: ['impresario'], answers: [ids[0]] });
  assert.deepEqual(due(asks, [asks]), ['tech-table', 'critic', 'owner']);
  assert.deepEqual(due(asks, [asks, one]), ['critic', 'owner']);
  assert.ok(!settled(asks, [asks, one]));
  // Its own sender may add to it, and that settles nothing.
  assert.deepEqual(due(asks, [asks, one, make(2, { answers: [ids[0]] })]), ['critic', 'owner']);
  assert.deepEqual(due(asks, [asks, one, make(2, { replaces: [ids[0]] })]), []);
  assert.deepEqual(due(make(3, { to: ['critic'] }), []), []);
});

test('a thread holds all that led to a letter and all that came of it, the oldest first', () => {
  const all = [make(0, { wants: 'name a judge' }), make(1, { from: 'tech-table', to: ['impresario'], answers: [ids[0]] }), make(2, { answers: [ids[1]] }), make(3, {}), make(4, { replaces: [ids[0]] })];
  for (const start of [0, 1, 2, 4]) assert.deepEqual(thread(ids[start], all.toReversed()).map(({ id }) => id), [ids[0], ids[1], ids[2], ids[4]]);
  assert.deepEqual(thread(ids[3], all).map(({ id }) => id), [ids[3]]);
});

test('in a thread an answer comes after what it answers, also when both were sent in the same second', () => {
  // The question has the later identity, so time and identity alone would put the answer first.
  const question = make(0, { id: ids[5], wants: 'name a judge' });
  const answer = make(0, { id: ids[0], from: 'tech-table', to: ['impresario'], answers: [ids[5]] });
  const again = make(0, { id: ids[1], replaces: [ids[5]] });
  for (const order of [[question, answer, again], [again, answer, question]]) {
    assert.deepEqual(thread(ids[0], order).map(({ id }) => id), [ids[5], ids[0], ids[1]]);
  }
});
