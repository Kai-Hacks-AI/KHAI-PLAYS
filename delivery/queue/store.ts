// Finds the letters and the records with Git: on the default branch, and in the queue where they wait. It changes nothing.
import { execFileSync } from 'node:child_process';
import { itemFolder, readRecord, standings, type Standing, type Step } from './commissions.ts';
import { Refused } from './envelope.ts';
import { byTime, expectReferences, inOrder, letterFolder, readLetter, type Letter } from './letters.ts';
import type { IsCommit } from './text.ts';

export const home = 'repertoire';
export const queues = { letters: 'queue/communication', commissions: 'queue/commission' } as const;
export type Which = keyof typeof queues;

export const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
export const isCommit: IsCommit = digits => {
  try { return git('rev-parse', '--verify', '--quiet', '--end-of-options', `${digits}^{commit}`).trim() !== ''; } catch { return false; }
};

export type Blob = { path: string; blob: string; bytes: Buffer };
/** All files under a folder of one commit, with their contents. */
export function filesAt(commit: string, folder: string): Blob[] {
  const entries = git('ls-tree', '-r', '-z', '--full-tree', commit, '--', `${folder}/`).split('\0').filter(Boolean).map(line => {
    const [meta, path] = line.split('\t');
    return { path, blob: meta.split(' ')[2] };
  });
  if (!entries.length) return [];
  const answer = execFileSync('git', ['cat-file', '--batch'], { input: `${entries.map(({ blob }) => blob).join('\n')}\n`, maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  let at = 0;
  return entries.map(entry => {
    const end = answer.indexOf(10, at);
    const size = Number(answer.toString('latin1', at, end).split(' ')[2]);
    const bytes = answer.subarray(end + 1, end + 1 + size);
    at = end + size + 2;
    return { ...entry, bytes };
  });
}

/** Files in the form that both queues had before. They wait to be moved. */
export const isOldForm = (path: string): boolean => /^company\/post\/[a-z-]+\/\d{4}-\d\d\/[^/]+\.md$/.test(path) || /^delivery\/items\/[a-z]+\/\d+\/\d+\.md$/.test(path);

export type Problem = { path: string; message: string };
export type Found = {
  letters: Letter[]; standings: Standing[]; problems: Problem[];
  /** How many files still have the old form, the branch of each new one, and the exact commits all this was read from. */
  old: number; branch: Map<string, string>; bytes: Map<string, Buffer>; commits: Map<string, string>;
};

/** Everything that has arrived or waits, as last fetched. What lies in both places counts once, by its identity. */
export function collect(remote = 'origin'): Found {
  const found: Found = { letters: [], standings: [], problems: [], old: 0, branch: new Map(), bytes: new Map(), commits: new Map() };
  for (const branch of [home, ...Object.values(queues)]) {
    const commit = git('for-each-ref', '--format=%(objectname)', `refs/remotes/${remote}/${branch}`).trim();
    if (!commit) throw new Error(`${remote}/${branch} is unknown here. Fetch first.`);
    found.commits.set(branch, commit);
  }
  const seen = new Map<string, Blob>();
  const gather = <T extends { id: string; path: string }>(folder: string, queue: string, readOne: (path: string, bytes: Buffer) => T): T[] => [home, queue].flatMap(branch =>
    filesAt(found.commits.get(branch)!, folder).flatMap(file => {
      if (isOldForm(file.path)) { found.old++; return []; }
      let one: T;
      try {
        one = readOne(file.path, file.bytes);
      } catch (error) {
        if (!(error instanceof Refused)) throw error;
        found.problems.push({ path: file.path, message: error.message });
        return [];
      }
      const twin = seen.get(one.id);
      if (twin) {
        if (twin.blob !== file.blob) throw new Error(`${twin.path} and ${file.path} have one identity and say different things. The one on ${home} is what arrived. Somebody has to put the other one right.`);
        return [];
      }
      seen.set(one.id, file);
      found.branch.set(file.path, branch);
      found.bytes.set(file.path, file.bytes);
      return [one];
    }));
  found.letters = inOrder(gather(letterFolder, queues.letters, (path, bytes) => readLetter(path, bytes, isCommit)));
  try {
    expectReferences(found.letters);
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    found.problems.push({ path: error.path!, message: error.message });
  }
  // A record that doesn't fit is named, and the commission stands where the records before it leave it.
  for (let records of Map.groupBy(gather(itemFolder, queues.commissions, readRecord), ({ folder }) => folder).values()) {
    while (records.length) {
      try {
        found.standings.push(...standings(records));
        break;
      } catch (error) {
        if (!(error instanceof Refused)) throw error;
        found.problems.push({ path: error.path!, message: error.message });
        const bad = records.find(({ path }) => path === error.path)!.number;
        records = records.filter(({ number }) => number < bad);
      }
    }
  }
  found.standings.sort((a, b) => a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : byTime(a.records[0], b.records[0]));
  found.problems.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  return found;
}

/** Finds the one thing that is meant by a whole identity or by its first signs, eight at least. */
export function byIdentity<T>(wanted: string, all: T[], idOf: (one: T) => string): T {
  const fit = /^[\da-f-]{8,36}$/.test(wanted) ? all.filter(one => idOf(one).startsWith(wanted)) : [];
  if (fit.length === 1) return fit[0];
  throw new Error(fit.length ? `${JSON.stringify(wanted)} fits more than one. Give more signs.` : `Nothing here has the identity ${JSON.stringify(wanted)}. Fetch first.`);
}

/** Files that somebody took out of a queue or changed there before they arrived. What was moved with its text unharmed is no loss. */
export function takenBack(which: Which, found: Found, remote = 'origin'): string[] {
  const folder = which === 'letters' ? letterFolder : itemFolder;
  const log = git('log', '-m', '--no-renames', '--no-abbrev', '--format=', '--raw', '--diff-filter=DM', `refs/remotes/${remote}/${queues[which]}`, `^refs/remotes/${remote}/${home}`, '--', `${folder}/`);
  const own: { path: string; body: string }[] = which === 'letters' ? found.letters : found.standings.flatMap(({ records }) => records);
  const kept = new Set(own.flatMap(({ path, body }) => [found.bytes.get(path)!.toString('latin1'), Buffer.from(body).toString('latin1')]));
  const gone = new Set<string>();
  for (const line of log.split('\n').filter(Boolean)) {
    const [meta, path] = line.split('\t');
    if (!kept.has(execFileSync('git', ['cat-file', 'blob', meta.split(' ')[2]], { maxBuffer: 64 * 1024 * 1024, windowsHide: true }).toString('latin1'))) gone.add(path);
  }
  return [...gone].sort();
}

/** What a landing of this queue would bring. It can serve as the description of its pull request. */
export function landing(which: Which, remote = 'origin'): string {
  const found = collect(remote);
  const queue = queues[which];
  const [main, tip] = [found.commits.get(home)!, found.commits.get(queue)!];
  const lines = [`${queue} at ${tip}`];
  if (git('merge-base', main, tip).trim() !== main) lines.push(`Not ready: it lacks the newest ${home}. Merge that into it first.`);
  const waits = (path: string) => found.branch.get(path) === queue;
  const list = which === 'letters'
    ? found.letters.filter(({ path }) => waits(path)).map(({ path, subject }) => `- ${subject}\n  ${path}`)
    : found.standings.map(({ subject, folder, records }) => ({ subject, folder, fresh: records.filter(({ path }: Step) => waits(path)) })).filter(({ fresh }) => fresh.length)
      .map(({ subject, folder, fresh }) => `- ${subject}: ${fresh.map(({ step }) => step).join(', ')}\n  ${itemFolder}/${folder}`);
  lines.push('', list.join('\n') || 'Nothing waits.');
  const folder = which === 'letters' ? letterFolder : itemFolder;
  for (const { path, message } of found.problems.filter(({ path }) => path.startsWith(folder))) lines.push(`- Can't be delivered: ${path}\n  ${message}`);
  if (found.old) lines.push(`- In the old form: ${found.old}. They have to be moved first.`);
  for (const path of takenBack(which, found, remote)) lines.push(`- Changed or taken back before it arrived: ${path}`);
  return lines.join('\n');
}
