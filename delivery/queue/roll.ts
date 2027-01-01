// The register as Git has it: the lines that have arrived, the pages that they name, and what is still open at a seat.
import { registerFolder, expectRegister, readLine, type Holding, type Line, type Pages } from './register.ts';
import { Refused } from './envelope.ts';
import { due } from './letters.ts';
import { collect, filesAt, git } from './store.ts';

export type File = { path: string; bytes: Uint8Array };

/** The pages as the default branch has them at this commit, and as it had them at every earlier one. */
export function pagesAt(tip: string): Pages {
  const known = new Map<string, Uint8Array | undefined>();
  const page = (commit: string, path: string) => {
    const name = `${commit}:${path}`;
    if (!known.has(name)) known.set(name, filesUnder(commit, path));
    return known.get(name);
  };
  const isPart = (commit: string) => { try { git('merge-base', '--is-ancestor', commit, tip); return true; } catch { return false; } };
  return { now: path => page(tip, path), at: (commit, path) => isPart(commit) ? page(commit, path) : undefined };
}
function filesUnder(commit: string, path: string): Uint8Array | undefined {
  const at = path.lastIndexOf('/');
  return filesAt(commit, path.slice(0, at)).find(file => file.path === path)?.bytes;
}

export const arrivedAt = (tip: string): File[] => filesAt(tip, registerFolder).map(({ path, bytes }) => ({ path, bytes }));

/** Commissions that aren't at their end and letters without an answer, in which this address has a part. */
export function openWorkOf(address: string): string[] {
  const found = collect();
  if (found.old) throw new Refused(`${found.old} letters and records still have the old form, so nobody can list what is open here. A seat retires after the move.`);
  const unread = found.problems[0];
  if (unread) throw new Refused(`${unread.path} can't be read, so nobody can say what is open here.`);
  return [
    ...found.standings.filter(({ state, commissioner, holder, asked }) => state !== 'Closed' && state !== 'Withdrawn' && [commissioner, holder, asked].includes(address)).map(({ commission }) => commission),
    ...found.letters.filter(letter => { const who = due(letter, found.letters); return who.includes(address) || (who.length > 0 && letter.from === address); }).map(({ id }) => id),
  ];
}

/** Judges new lines on top of those that have arrived, and says how every address stands then. */
export function judgeRegister(tip: string, fresh: File[] = []): { holdings: Holding[]; pages: Pages; lines: Line[] } {
  const pages = pagesAt(tip);
  const entries = [...arrivedAt(tip).map(file => ({ ...file, fresh: false })), ...fresh.map(file => ({ ...file, fresh: true }))]
    .map(({ path, bytes, fresh: isFresh }) => ({ line: readLine(path, bytes), fresh: isFresh }));
  return { holdings: expectRegister(entries, pages, openWorkOf), pages, lines: entries.map(({ line }) => line) };
}
