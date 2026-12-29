import assert from 'node:assert/strict';
import { test } from 'node:test';
import { judgeMove, judgeQueue, type File } from './check.ts';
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
