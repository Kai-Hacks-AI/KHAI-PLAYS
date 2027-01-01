// What the delivery check asks of a queue as a whole. delivery/check.mjs finds the files, and this says whether they fit.
import { expectCommissions, itemFolder, readRecord, type Entry } from './commissions.ts';
import { Refused } from './envelope.ts';
import { expectReferences, letterFolder, readLetter, type Letter } from './letters.ts';
import type { IsCommit } from './text.ts';

/** A file under one of the two folders, and whether the pull request brings it. */
export type File = { path: string; bytes: Uint8Array; fresh: boolean };
const isUnder = (folder: string) => ({ path }: File) => path.toLowerCase().startsWith(`${folder}/`);

function readAll(files: File[], isCommit: IsCommit): { letters: Letter[]; entries: Entry[] } {
  const letters = files.filter(isUnder(letterFolder)).map(({ path, bytes }) => readLetter(path, bytes, isCommit));
  const entries = files.filter(isUnder(itemFolder)).map(({ path, bytes, fresh }) => ({ record: readRecord(path, bytes), fresh }));
  const taken = new Map<string, string>();
  const take = (id: string, path: string) => {
    const other = taken.get(id);
    if (other) throw new Refused(`Its identity ${id} already stands for something else, in ${other}. A program makes a new one for each.`, path);
    taken.set(id, path);
  };
  for (const { id, path } of [...letters, ...entries.map(({ record }) => record)]) take(id, path);
  for (const { record: { commission, number, path } } of entries) if (number === 1) take(commission, path);
  return { letters, entries };
}

/** Judges what a queue brings, together with everything that has arrived. */
export function judgeQueue(kind: 'letters' | 'commissions', files: File[], isCommit: IsCommit): void {
  const { letters, entries } = readAll(files, isCommit);
  expectReferences(letters);
  expectCommissions(entries);
  // An old name tells what an old text means by it. Only what was there before the new form has one.
  const own = kind === 'letters' ? letters : entries.map(({ record }) => record);
  const fresh = new Set(files.filter(file => file.fresh).map(({ path }) => path));
  const arrived = own.some(({ path }) => !fresh.has(path));
  const names = new Set<string>();
  for (const { formerly, path } of own) {
    if (!formerly) continue;
    if (arrived && fresh.has(path)) throw new Refused('Nothing new has the field "formerly". It belongs to what was moved into the new form before the first landing.', path);
    if (names.has(formerly)) throw new Refused(`The old name ${JSON.stringify(formerly)} stands for two.`, path);
    names.add(formerly);
  }
}

/** Judges a move of what has arrived: the same identities with the same bytes, in places that exist. */
export function judgeMove(before: File[], after: File[]): void {
  const now = readAll(after, () => false);
  expectReferences(now.letters);
  expectCommissions(now.entries.map(({ record }) => ({ record, fresh: false })));
  const byPath = new Map(after.map(file => [file.path, file.bytes]));
  const placed = new Map([...now.letters, ...now.entries.map(({ record }) => record)].map(({ id, path }) => [id, path]));
  const was = readAll(before, () => false);
  const bytesBefore = new Map(before.map(file => [file.path, file.bytes]));
  for (const { id, path } of [...was.letters, ...was.entries.map(({ record }) => record)]) {
    const place = placed.get(id);
    if (!place) throw new Refused(`It is gone, and nothing with its identity ${id} is there instead.`, path);
    if (Buffer.compare(byPath.get(place)!, bytesBefore.get(path)!)) throw new Refused('Its text has changed. A move changes the place and nothing else.', place);
    placed.delete(id);
  }
  for (const path of placed.values()) throw new Refused('It is new. A move brings nothing new.', path);
}
