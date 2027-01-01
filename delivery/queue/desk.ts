// What both commands of the seats share: they write one new file, try it, and take it away again if it can't be delivered.
import { mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { judgeQueue, type File } from './check.ts';
import { itemFolder } from './commissions.ts';
import { Refused } from './envelope.ts';
import { letterFolder } from './letters.ts';
import { byIdentity, filesAt, git, home, isCommit, isOldForm, queues, type Which } from './store.ts';

const root = () => realpathSync.native(git('rev-parse', '--show-toplevel').trimEnd());

/** The text of a file, with simple line ends and an end to its last line, as Git keeps it. */
export const textFrom = (file: string): string => `${readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trim()}\n`;
export const ids = <T>(list: string, all: T[], idOf: (one: T) => string): string[] => list.split(',').map(one => idOf(byIdentity(one.trim(), all, idOf)));

/** What has arrived and what waits, with some files of this clone on top. */
function together(which: Which, here: File[]): File[] {
  const folders = { [letterFolder]: queues.letters, [itemFolder]: queues.commissions };
  const files = new Map<string, File>();
  for (const [folder, queue] of Object.entries(folders)) for (const branch of [queue, home]) {
    if (branch !== home && queue !== queues[which]) continue;
    for (const { path, bytes } of filesAt(`refs/remotes/origin/${branch}`, folder)) if (!isOldForm(path)) files.set(path, { path, bytes, fresh: branch !== home });
  }
  for (const file of here) {
    const sent = files.get(file.path);
    if (sent && Buffer.compare(sent.bytes, file.bytes)) throw new Refused('Somebody was here first: another text has this name. Read it, and write yours anew.', file.path);
    if (!sent) files.set(file.path, file);
  }
  return [...files.values()];
}

/** Writes a new file and tries it. `place` gives its path, and another one if the first is taken, or nothing. */
export function writeNew(which: Which, place: (again: string) => string | undefined, page: string): string {
  const known = new Set([home, ...Object.values(queues)].flatMap(branch => git('ls-tree', '-r', '-z', '--name-only', '--full-tree', `refs/remotes/origin/${branch}`).split('\0')));
  for (let count = 1; ; count++) {
    const path = place(count === 1 ? '' : `-${count}`);
    if (!path) throw new Error('This name is taken, here or in the queue. Fetch, read what lies there, and choose another name or write the next record.');
    if (known.has(path)) continue;
    const file = join(root(), ...path.split('/'));
    mkdirSync(dirname(file), { recursive: true });
    try {
      writeFileSync(file, page, { flag: 'wx' });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') continue;
      throw error;
    }
    try {
      judgeQueue(which, together(which, [{ path, bytes: Buffer.from(page), fresh: true }]), isCommit);
    } catch (error) {
      rmSync(file);
      throw error;
    }
    return `${path}\nIt can be delivered. Commit this one file on top of ${queues[which]}, and push it plainly.`;
  }
}

/** Says of each file whether it can be delivered, together with the others named here. */
export function tryFiles(which: Which, files: string[]): string {
  const here = files.map(file => ({ path: relative(root(), realpathSync.native(file)).split(sep).join('/'), bytes: Buffer.from(readFileSync(file, 'latin1').replaceAll('\r\n', '\n'), 'latin1'), fresh: true }));
  try {
    judgeQueue(which, together(which, here), isCommit);
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    process.exitCode = 1;
    return `${error.path}: ${error.message}`;
  }
  return here.map(({ path }) => `${path}: can be delivered.`).join('\n');
}

export function runAsCommand(url: string, main: (args: string[]) => string): void {
  // native gives Windows paths one spelling, whatever case the drive letter came in.
  if (!process.argv[1] || realpathSync.native(process.argv[1]) !== realpathSync.native(fileURLToPath(url))) return;
  try {
    console.log(main(process.argv.slice(2)));
  } catch (error) {
    const { message, path } = error as Refused;
    console.error(path && error instanceof Refused ? `${path}: ${message}` : message);
    process.exitCode = error instanceof Refused ? 1 : 2;
  }
}
