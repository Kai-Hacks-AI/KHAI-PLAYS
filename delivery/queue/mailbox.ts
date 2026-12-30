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

/** Yields, round by round, the letters that are new since the last look. Says nothing in a round without one. */
export async function* watchMailbox(api: Api, seat: string, { rounds = Infinity, wait, failed, queue = 'queue/communication' }: Options): AsyncGenerator<string[]> {
  if (!Object.hasOwn(seats, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}. A mailbox belongs to a seat: ${Object.keys(seats).join(', ')}.`);
  let known: Set<string> | undefined;
  let lastHash: string | undefined;
  for (let round = 0; round < rounds; round++) {
    if (round) await wait();
    try {
      const hash = await folderHash(api, seat, queue);
      if (known && hash === lastHash) continue;
      const now = hash ? await lettersIn(api, seat, hash) : [];
      const fresh = known ? now.filter(path => !known!.has(path)) : [];
      known = new Set(now);
      lastHash = hash;
      if (fresh.length) yield fresh;
    } catch (error) {
      failed?.((error as Error).message);
    }
  }
}
