// The files of the post in one clone, under its common Git folder: never in the repository, shared by its
// worktrees. The fetcher writes them; each seat's waiter reads its own inbox and keeps its own place in it.
//
//   khai-post/inbox/<seat>   one line per letter for the seat: identity, commit, path
//   khai-post/read/<seat>    the identity of the last letter the seat was told of (empty: none yet)
//   khai-post/sorted         the identities dealt with, one per line
//   khai-post/alive          the fetcher's sign of life: the time of its last good round, then what it couldn't read
//   khai-post/fetcher.lock   the process number of the one fetcher that runs, and until when it holds the lock
import { execFileSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync, writeSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { entryLine, readEntries, type Entry, type Problem } from './inbox.ts';

export function postFolder(cwd = process.cwd()): string {
  try {
    const dir = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true }).trim();
    return join(resolve(cwd, dir), 'khai-post');
  } catch {
    throw new Error('This is no clone. The post on this machine lives in a clone\'s Git folder.');
  }
}

// Windows refuses for a moment to replace or read a file that another process has open. Then it is tried again.
const busy = (error: unknown) => ['EBUSY', 'EPERM', 'EACCES'].includes((error as NodeJS.ErrnoException).code ?? '');
function patiently<T>(act: () => T): T {
  for (let attempt = 1; ; attempt++) {
    try { return act(); } catch (error) {
      if (!busy(error) || attempt === 20) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
}
const text = (file: string): string | undefined => patiently(() => {
  try { return readFileSync(file, 'utf8'); } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined; throw error; }
});
/** Written whole or not at all. */
function replace(file: string, content: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.${process.pid}.new`, content);
  patiently(() => renameSync(`${file}.${process.pid}.new`, file));
}

export const inboxOf = (folder: string, seat: string): Entry[] => readEntries(text(join(folder, 'inbox', seat)) ?? '');

/** Adds the entries the inbox doesn't hold yet, by identity. Done twice, it changes nothing the second time. */
export function addToInbox(folder: string, seat: string, entries: Entry[]): void {
  const held = inboxOf(folder, seat);
  const ids = new Set(held.map(({ id }) => id));
  const fresh = entries.filter(({ id }) => !ids.has(id) && ids.add(id));
  if (fresh.length) replace(join(folder, 'inbox', seat), [...held, ...fresh].map(entryLine).join(''));
}

/** The identities dealt with, or undefined where nothing was ever sorted here. */
export function sorted(folder: string): Set<string> | undefined {
  const found = text(join(folder, 'sorted'));
  return found === undefined ? undefined : new Set(found.split('\n').filter(Boolean));
}
export function rememberSorted(folder: string, before: ReadonlySet<string> | undefined, ids: string[]): void {
  if (before && !ids.length) return;
  replace(join(folder, 'sorted'), [...new Set([...before ?? [], ...ids])].map(id => `${id}\n`).join(''));
}

export function markAlive(folder: string, at: Date, problems: Problem[]): void {
  replace(join(folder, 'alive'), `${at.toISOString()}\n${problems.map(({ path, message }) => `${path}\t${message}\n`).join('')}`);
}
/** When the fetcher last finished a good round, or undefined if never. */
export function lastAlive(folder: string): Date | undefined {
  const first = text(join(folder, 'alive'))?.split('\n')[0];
  return first ? new Date(first) : undefined;
}

/** The identity of the last letter the seat was told of here: '' for none yet, undefined if it never waited here. */
export const placeOf = (folder: string, seat: string): string | undefined => text(join(folder, 'read', seat))?.trim();
export const keepPlace = (folder: string, seat: string, id: string): void => replace(join(folder, 'read', seat), `${id}\n`);

const running = (pid: number): boolean => {
  try { process.kill(pid, 0); return true; } catch (error) { return (error as NodeJS.ErrnoException).code === 'EPERM'; }
};

export type Lock = { renew: () => boolean; release: () => void };

/**
 * Takes the lock for the one fetcher of this clone, or names the process that holds it. The holder renews it each round
 * for `holdFor` milliseconds. A lock whose process is gone, or that wasn't renewed in time, is taken over, whatever
 * process now has its number.
 */
export function lockFetcher(folder: string, holdFor: number, now = () => Date.now()): Lock | { heldBy: number } {
  const file = join(folder, 'fetcher.lock');
  const mine = () => `${process.pid}\t${new Date(now() + holdFor).toISOString()}\n`;
  const held = () => text(file)?.split('\t')[0] === String(process.pid);
  mkdirSync(folder, { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const handle = openSync(file, 'wx');
      writeSync(handle, mine());
      closeSync(handle);
      return {
        // False when another fetcher has taken the lock over: then this one ends.
        renew: () => { if (!held()) return false; replace(file, mine()); return true; },
        release: () => { if (held()) rmSync(file, { force: true }); },
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      const [pid, until] = (text(file) ?? '').trim().split('\t');
      const number = Number(pid);
      if (Number.isInteger(number) && number > 0 && running(number) && Date.parse(until) > now()) return { heldBy: number };
      rmSync(file, { force: true });
    }
  }
  throw new Error(`The lock ${file} can't be taken.`);
}
