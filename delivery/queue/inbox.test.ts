import assert from 'node:assert/strict';
import { test } from 'node:test';
import { write, type Envelope } from './envelope.ts';
import { sortLetters, readEntries, entryLine, type File } from './inbox.ts';
import { letterName } from './letters.ts';

const ids = 'abcdefgh'.split('').map(sign => `${sign.repeat(8)}-0000-4000-8000-000000000000`);
const sent = (minute: number) => `2026-12-31T09:${String(minute).padStart(2, '0')}:00Z`;
const never = () => false;

/** A letter as a file, on a branch at a commit. */
function letter(n: number, fields: Envelope = {}, where: { branch?: string; commit?: string; body?: string } = {}): File {
  const envelope: Envelope = { id: ids[n], from: 'impresario', to: ['critic'], sent: sent(n), subject: `matter ${n}`, ...fields };
  return { path: letterName(envelope.sent as string, envelope.subject as string), bytes: Buffer.from(write('letter', envelope, where.body ?? 'Some words.\n')),
    branch: where.branch ?? 'queue/communication', commit: where.commit ?? 'c'.repeat(40) };
}
const inbox = (sorting: ReturnType<typeof sortLetters>, seat: string) => (sorting.inboxes.get(seat) ?? []).map(({ id }) => id);

test('each letter goes to every seat it is for, once, by its identity, with the place and the state it was read at', () => {
  const landed = letter(0, { to: ['critic', 'postmaster', 'owner'] }, { branch: 'repertoire', commit: 'a'.repeat(40) });
  const sorting = sortLetters([landed, { ...landed, branch: 'queue/communication', commit: 'b'.repeat(40) }, letter(1)], new Set(), never);
  assert.deepEqual(inbox(sorting, 'critic'), [ids[0], ids[1]]);
  assert.deepEqual(sorting.inboxes.get('postmaster'), [{ id: ids[0], path: landed.path, commit: 'a'.repeat(40) }]);
  assert.ok(!sorting.inboxes.has('owner'), 'the Owner is no seat and has no inbox');
  assert.deepEqual(sorting.remember, [ids[0], ids[1]]);
  assert.deepEqual(sorting.problems, []);
});

test('what was dealt with before is not named again, and a moved letter of the old post is no news', () => {
  const sorting = sortLetters([letter(0), letter(1), letter(2, { formerly: 'impresario/2026-12/30-postmaster-1' })], new Set([ids[0]]), never);
  assert.deepEqual(inbox(sorting, 'critic'), [ids[1]]);
  assert.deepEqual(sorting.remember, [ids[1], ids[2]]);
});

test('a refused letter is named and not remembered; repaired in its place, it is new; the others go on meanwhile', () => {
  const broken = { ...letter(1), bytes: Buffer.from('no envelope\n') };
  const first = sortLetters([letter(0), broken], new Set(), never);
  assert.deepEqual(inbox(first, 'critic'), [ids[0]]);
  assert.deepEqual(first.remember, [ids[0]]);
  assert.equal(first.problems.length, 1);
  assert.equal(first.problems[0].path, broken.path);
  const again = sortLetters([letter(0), letter(1)], new Set(first.remember), never);
  assert.deepEqual(inbox(again, 'critic'), [ids[1]]);
});

test('two letters with one identity that say different things: the first counts, the other is named, nothing stops', () => {
  const landed = letter(0, {}, { branch: 'repertoire' });
  const changed = letter(0, {}, { body: 'Other words.\n' });
  const sorting = sortLetters([landed, changed, letter(1)], new Set(), never);
  assert.deepEqual(inbox(sorting, 'critic'), [ids[0], ids[1]]);
  assert.deepEqual(sorting.problems.map(({ path }) => path), [changed.path]);
  assert.match(sorting.problems[0].message, /identity/);
});

test('a new clone remembers nothing: each seat gets what still wants its answer, and the rest counts as dealt with', () => {
  const files = [
    letter(0, { wants: 'judge it' }),
    letter(1, { from: 'critic', to: ['impresario'], answers: [ids[0]] }),
    letter(2, { wants: 'read it', to: ['critic', 'postmaster'] }),
    letter(3),
    letter(4, { wants: 'look', to: ['postmaster'] }),
    letter(5, { from: 'postmaster', to: ['impresario'], wants: 'never mind' }),
  ];
  const sorting = sortLetters(files, undefined, never);
  assert.deepEqual(inbox(sorting, 'critic'), [ids[2]]);
  assert.deepEqual(inbox(sorting, 'postmaster'), [ids[2], ids[4]]);
  assert.deepEqual(inbox(sorting, 'impresario'), [ids[5]]);
  assert.deepEqual(sorting.remember, ids.slice(0, 6));
});

test('until the switch the folder holds only the old form, and the fetcher finds nothing in it and no fault', () => {
  const old = { path: 'company/post/critic/2026-12/31-impresario-1.md', bytes: Buffer.from('Position: Impresario, news | x | for the record\n'), branch: 'queue/communication', commit: 'c'.repeat(40) };
  assert.deepEqual(sortLetters([old], new Set(), never), { inboxes: new Map(), remember: [], problems: [] });
});

test('an inbox line keeps identity, state and place, and reads back as it was written', () => {
  const entry = { id: ids[0], commit: 'a'.repeat(40), path: 'company/post/26/12/31/0900-matter-0.md' };
  assert.deepEqual(readEntries(entryLine(entry) + entryLine({ ...entry, id: ids[1] })), [entry, { ...entry, id: ids[1] }]);
});
