// The files of the post on one machine, under the clone's common Git folder: never in the repository, shared by its
// worktrees. The fetcher writes them; each seat's waiter reads its own inbox and keeps its own place in it.
//
//   khai-post/inbox/<seat>   one line per letter for the seat: identity, commit, path
//   khai-post/read/<seat>    how many lines of the inbox the seat has been told of
//   khai-post/sorted         the identities dealt with, one per line
//   khai-post/alive          the fetcher's sign of life: the time of its last good round, then what it couldn't read
//   khai-post/fetcher.lock   the process number of the one fetcher that runs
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

const text = (file: string): string | undefined => existsSync(file) ? readFileSync(file, 'utf8') : undefined;
/** Written whole or not at all. */
function replace(file: string, content: string): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.new`, content);
  renameSync(`${file}.new`, file);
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

export const placeOf = (folder: string, seat: string): number => Number(text(join(folder, 'read', seat)) ?? 'NaN');
export const keepPlace = (folder: string, seat: string, place: number): void => replace(join(folder, 'read', seat), `${place}\n`);

const running = (pid: number): boolean => {
  try { process.kill(pid, 0); return true; } catch (error) { return (error as NodeJS.ErrnoException).code === 'EPERM'; }
};

/** Takes the lock for the one fetcher of this machine, or names the process that holds it. A lock left by a dead one is taken over. */
export function lockFetcher(folder: string): { release: () => void } | { heldBy: number } {
  const file = join(folder, 'fetcher.lock');
  mkdirSync(folder, { recursive: true });
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const handle = openSync(file, 'wx');
      writeSync(handle, `${process.pid}\n`);
      closeSync(handle);
      return { release: () => { if (text(file)?.trim() === String(process.pid)) rmSync(file, { force: true }); } };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      const pid = Number(text(file)?.trim());
      if (Number.isInteger(pid) && pid > 0 && running(pid)) return { heldBy: pid };
      rmSync(file, { force: true });
    }
  }
  throw new Error(`The lock ${file} can't be taken.`);
}
