// Sorting letters into the inboxes of the seats, as the fetcher does after each fetch. Deterministic: the same letters and
// the same memory give the same inboxes. It reads each letter on its own, so that one bad letter stops none of the others,
// and it tells which identities may be remembered. Nothing here touches Git, the network or a file.
import { isSeat, Refused } from './envelope.ts';
import { due, readLetter, type Letter } from './letters.ts';
import type { IsCommit } from './text.ts';

/** A file of the letter folder, from one of the branches that one fetch brought, at the exact commit it brought. */
export type File = { path: string; bytes: Uint8Array; branch: string; commit: string };
/** A line of an inbox: which letter, where it lay, and at which state of its branch it can be read. */
export type Entry = { id: string; path: string; commit: string };
export type Problem = { path: string; message: string };
export type Sorting = {
  /** What goes into each seat's inbox, in the order of the files. */
  inboxes: Map<string, Entry[]>;
  /** Identities that are dealt with once the inboxes hold their letters. A refused letter is never among them. */
  remember: string[];
  problems: Problem[];
};

/** Files in the form of the old post. Until the switch they are all there is, and they are no letters for the fetcher. */
export const isOldForm = (path: string): boolean => /^company\/post\/[a-z-]+\/\d{4}-\d\d\/[^/]+\.md$/.test(path);

const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;

/**
 * Sorts the files of one fetch. Give the default branch's files first: what lies in both places counts once, by its
 * identity. `remembered` holds the identities dealt with before. Without it (a new clone), each seat gets the letters
 * that still want an answer from it, and everything else counts as dealt with.
 */
export function sortLetters(files: File[], remembered: ReadonlySet<string> | undefined, isCommit: IsCommit): Sorting {
  const problems: Problem[] = [];
  const letters: { letter: Letter; file: File }[] = [];
  const byId = new Map<string, File>();
  for (const file of files) {
    if (isOldForm(file.path)) continue;
    let letter: Letter;
    try {
      letter = readLetter(file.path, file.bytes, isCommit);
    } catch (error) {
      if (!(error instanceof Refused)) throw error;
      // Its identity can't be trusted. Its sender repairs it in its place, and then it is new.
      problems.push({ path: file.path, message: error.message });
      continue;
    }
    const twin = byId.get(letter.id);
    if (twin) {
      if (!sameBytes(twin.bytes, file.bytes)) problems.push({ path: file.path, message: `It has the identity of ${twin.path} and says something else. The first one counts.` });
      continue;
    }
    byId.set(letter.id, file);
    letters.push({ letter, file });
  }
  const all = letters.map(({ letter }) => letter);
  const inboxes = new Map<string, Entry[]>();
  const put = (seat: string, letter: Letter, file: File) => {
    if (!isSeat(seat)) return;
    inboxes.set(seat, [...inboxes.get(seat) ?? [], { id: letter.id, path: file.path, commit: file.commit }]);
  };
  const remember: string[] = [];
  for (const { letter, file } of letters) {
    if (remembered?.has(letter.id)) continue;
    remember.push(letter.id);
    if (!remembered) for (const seat of due(letter, all)) put(seat, letter, file);
    // A letter moved from the old post is no news.
    else if (letter.formerly === undefined) for (const seat of letter.to) put(seat, letter, file);
  }
  return { inboxes, remember, problems };
}

/** An inbox line, tab-separated: identity, commit, path. */
export const entryLine = ({ id, commit, path }: Entry): string => `${id}\t${commit}\t${path}\n`;
export function readEntries(text: string): Entry[] {
  return text.split('\n').filter(Boolean).map(line => {
    const [id, commit, path] = line.split('\t');
    return { id, commit, path };
  });
}
