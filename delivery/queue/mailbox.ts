// A watch on one seat's mailbox: company/post/<seat>/ on the letter queue. It asks GitHub for the hash of that folder,
// looks inside only when the hash has changed, and never into another seat's folder. It says nothing until a letter
// arrives, so a seat that waits on it spends nothing while nothing comes.
import { seats } from './envelope.ts';

/** GitHub's interface for programs, asked by the path after /repos/<owner>/<repo>/. Answers with the parsed JSON. */
export type Api = (path: string) => Promise<any>;
export type Options = {
  /** How many times to look. Without it, for ever. */
  rounds?: number;
  /** What happens between two looks: a pause, in real use. */
  wait: () => Promise<void>;
  /** Told when a look fails. The watch goes on and tries again next time. */
  failed?: (message: string) => void;
  /** The queue whose mailbox is watched. */
  queue?: string;
  /** The letters the seat has already been told of, from an earlier watch. The first look names every other one. */
  seen?: Iterable<string>;
  /** Without `seen`: the first look names the letters of this day (yyyy-mm-dd) and later. Without either, it names none. */
  since?: string;
};

/** One look that found the mailbox changed: the letters to name, and the whole mailbox to remember. */
export type Look = { arrived: string[]; mailbox: string[] };

/** The day a letter was written, from its path: company/post/<seat>/2026-12/31-impresario-1.md is 2026-12-31. */
export const dayOf = (path: string): string | undefined => {
  const found = /\/(\d{4}-\d{2})\/(\d{2})-[^/]+$/.exec(path);
  return found ? `${found[1]}-${found[2]}` : undefined;
};

const folder = 'company/post';

/** The hash of the seat's folder on the queue, or undefined while it has no folder. */
async function folderHash(api: Api, seat: string, queue: string): Promise<string | undefined> {
  const listing = await api(`contents/${folder}?ref=${encodeURIComponent(queue)}`) as { name: string; type: string; sha: string }[];
  return listing.find(({ name, type }) => name === seat && type === 'dir')?.sha;
}

/** Every letter in the seat's folder, by its path from the root of the repository. */
async function lettersIn(api: Api, seat: string, hash: string): Promise<string[]> {
  const { tree, truncated } = await api(`git/trees/${hash}?recursive=1`) as { tree: { path: string; type: string }[]; truncated: boolean };
  if (truncated) throw new Error(`The mailbox of ${seats[seat]} is too large to list in one answer.`);
  return tree.filter(({ type, path }) => type === 'blob' && path.endsWith('.md')).map(({ path }) => `${folder}/${seat}/${path}`).sort();
}

/** Yields each look that found the mailbox changed, the first look included: what arrived since the letters known,
 *  and the whole mailbox. The caller names what arrived and only then remembers the mailbox, so a stop in between names a
 *  letter twice rather than never. */
export async function* watchMailbox(api: Api, seat: string, { rounds = Infinity, wait, failed, queue = 'queue/communication', seen, since }: Options): AsyncGenerator<Look> {
  if (!Object.hasOwn(seats, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}. A mailbox belongs to a seat: ${Object.keys(seats).join(', ')}.`);
  if (since !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error(`A day is written yyyy-mm-dd, not ${JSON.stringify(since)}.`);
  let known: Set<string> | undefined = seen ? new Set(seen) : undefined;
  let looked = false;
  let lastHash: string | undefined;
  for (let round = 0; round < rounds; round++) {
    if (round) await wait();
    try {
      const hash = await folderHash(api, seat, queue);
      if (looked && hash === lastHash) continue;
      const now = hash ? await lettersIn(api, seat, hash) : [];
      const arrived = known ? now.filter(path => !known!.has(path))
        : since ? now.filter(path => (dayOf(path) ?? '') >= since) : [];
      known = new Set(now);
      lastHash = hash;
      looked = true;
      yield { arrived, mailbox: now };
    } catch (error) {
      failed?.((error as Error).message);
    }
  }
}
