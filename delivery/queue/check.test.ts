import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judgeMove, judgeQueue, judgeSent, type File } from './check.ts';
import { Refused, write, type Envelope } from './envelope.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const letter = (n: number, more: Envelope = {}, fresh = true): File => ({ path: `company/post/26/12/29/08${String(n).padStart(2, '0')}-songs.md`, fresh,
  bytes: Buffer.from(write('letter', { id: id(n), from: 'impresario', to: ['critic'], sent: `2026-12-29T08:${String(n).padStart(2, '0')}:00Z`, subject: 'the songs', ...more }, 'Words.\n')) });
const wanted = (n: number, more: Envelope = {}, fresh = true): File => ({ path: `delivery/items/company/songs-${n}/1.md`, fresh,
  bytes: Buffer.from(write('record', { id: id(n), commission: id(n + 500), step: 'commissioned', from: 'impresario', sent: '2026-12-29T08:00:00Z', scope: 'company', subject: 'the songs', ...more }, 'Words.\n')) });
const judge = (kind: 'letters' | 'commissions', ...files: File[]) => judgeQueue(kind, files, () => false);
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message) && Boolean(error.path);

test('an identity stands for one thing, over letters, records and commissions together', () => {
  judge('letters', letter(1), letter(2, {}, false), wanted(3, {}, false));
  assert.throws(() => judge('letters', letter(1), { ...letter(2, { id: id(1) }), fresh: false }), refused(/identity/));
  assert.throws(() => judge('letters', letter(3), wanted(3, {}, false)), refused(/identity/));
  assert.throws(() => judge('letters', letter(4, { id: id(503) }), wanted(3, {}, false)), refused(/identity/));
  assert.throws(() => judge('commissions', wanted(1, { commission: id(1) })), refused(/identity/));
});

test('an old name is kept until the first of its kind has arrived, and occurs once', () => {
  judge('letters', letter(1, { formerly: 'critic/2026-12/28-impresario-1' }), letter(2));
  judge('commissions', wanted(1, { formerly: 'company/1' }), letter(2, {}, false));
  assert.throws(() => judge('commissions', wanted(1, { formerly: 'company/1' }), wanted(2, {}, false)), refused(/"formerly"/));
  assert.throws(() => judge('letters', letter(1, { formerly: 'critic/2026-12/28-impresario-1' }), letter(2, {}, false)), refused(/"formerly"/));
  assert.throws(() => judge('commissions', wanted(1, { formerly: 'company/1' }), wanted(2, { formerly: 'company/1' })), refused(/stands for two/));
  // What has arrived keeps its old name.
  judge('letters', letter(1, { formerly: 'critic/2026-12/28-impresario-1' }, false), letter(2));
});

test('a file that lies there and is no letter is refused, wherever it comes from', () => {
  assert.throws(() => judge('letters', { path: 'company/post/README.md', bytes: Buffer.from('Hello.\n'), fresh: true }), refused(/path/));
  assert.throws(() => judge('commissions', { path: 'delivery/items/company/24/1.md', bytes: Buffer.from('Position: …\n'), fresh: true }), refused(/path/));
});

test('a move changes the place and nothing else', () => {
  const before = [wanted(1, {}, false), letter(2, {}, false)];
  const to = (file: File, path: string): File => ({ ...file, path, fresh: true });
  const place = 'delivery/items/playhouses/grimm/songs-1/1.md';
  judgeMove(before, [to(before[0], place), before[1]]);
  assert.throws(() => judgeMove(before, [to(before[0], place)]), refused(/is gone/));
  assert.throws(() => judgeMove(before, [to(wanted(1, { subject: 'other songs' }), place), before[1]]), refused(/changed/));
  assert.throws(() => judgeMove(before, [to(before[0], place), before[1], letter(3)]), refused(/new/));
  assert.throws(() => judgeMove(before, [...before, to(before[0], place)]), refused(/identity|two/));
  assert.throws(() => judgeMove(before, [to(before[0], 'delivery/items/company/24/1.md'), before[1]]), refused(/path/));
  const second: File = { path: 'delivery/items/company/songs-1/2.md', fresh: false, bytes: Buffer.from(write('record', { id: id(9), commission: id(501), follows: id(1), step: 'claimed', from: 'critic', sent: '2026-12-29T09:00:00Z' }, 'Mine.\n')) };
  assert.throws(() => judgeMove([...before, second], [to(before[0], place), before[1], second]), refused(/missing|begins/));
  judgeMove([...before, second], [to(before[0], place), before[1], to(second, 'delivery/items/playhouses/grimm/songs-1/2.md')]);
});

test('what a seat sends by itself: new letters of one seat, judged with those that are there', () => {
  const sent = (...files: File[]) => judgeSent(files, () => false);
  const there = letter(1, { wants: 'say who sings them' }, false);
  const mine = (n: number, more: Envelope = {}) => letter(n, { from: 'critic', to: ['impresario'], ...more });
  sent(there, mine(2, { answers: [id(1)] }), mine(3, { answers: [id(2)] }));
  assert.throws(() => sent(there, mine(2, { answers: [id(7)] })), refused(/no letter/));
  assert.throws(() => sent(there, mine(2), letter(3, { from: 'intendant' })), refused(/one seat.*critic and intendant/));
  assert.throws(() => sent(there, mine(2, { id: id(1) })), refused(/identity/));
  assert.throws(() => sent(wanted(3, {}, false), mine(2, { id: id(503) })), refused(/identity/));
  assert.throws(() => sent(mine(2, { answers: [id(3)] }), mine(3, { answers: [id(2)] })), refused(/circle/));
  assert.throws(() => sent(mine(2, { formerly: 'impresario/2026-12/28-critic-1' })), refused(/"formerly"/));
  assert.throws(() => sent({ path: 'company/post/README.md', bytes: Buffer.from('Hello.\n'), fresh: true }), refused(/path/));
});

test('who carries a letter is the one who sends it, and the Owner is no seat that sends', () => {
  const carried = (n: number) => letter(n, { from: 'owner', to: ['impresario'], carried: 'critic' });
  judgeSent([carried(1), letter(2, { from: 'critic', to: ['impresario'] })], () => false);
  assert.throws(() => judgeSent([carried(1), letter(2, { from: 'intendant' })], () => false), refused(/one seat/));
  assert.throws(() => judgeSent([letter(1, { from: 'owner', to: ['impresario'] })], () => false), refused(/carried/));
});

test('a letter that waits in the queue and can\'t be read stops nobody else from sending', () => {
  const broken: File = { path: 'company/post/26/12/29/0801-songs.md', bytes: Buffer.from('no envelope\n'), fresh: false };
  const old: File = { path: 'company/post/critic/2026-12/29-owner-1.md', bytes: Buffer.from('Position: Owner, news | a | for the record\n'), fresh: false };
  const astray = letter(4, { answers: [id(9)] }, false);
  judgeSent([broken, old, astray, letter(2)], () => false);
  assert.throws(() => judgeSent([broken, letter(2, { answers: [id(1)] })], () => false), refused(/no letter/));
});
