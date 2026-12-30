// The room of one session: the message, with an opening text if there is one, what an author may read, and empty folders for the program. It lies outside every profile and every repository.
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { inspectPath, realPath, removeTree, runArgv, type PathInfo, type RunDetail } from '@kaihacksai/kaal-hosts';
import { Stop } from './authorization.ts';

export type Room = {
  folder: string;
  /** The folder whose name differs from one session to the next. For one of the two rooms of a play it lies above. */
  whole: string;
  /** Where the program runs. For a reading it is empty and stays so. */
  work: string; home: string; config: string; temp: string; message: string;
  /** The opening text, if there is one of ours. */
  opening: string;
  /** Everything that was said, the program's complaints, and the answer. */
  said: string; errors: string; answer: string;
  /** It is there as soon as the reading has begun. */
  begun: string;
  /** The public page, under the path that it will have in the repository. */
  record: string;
};

export function roomOf(rooms: string, name: string, whole = join(resolve(rooms), name)): Room {
  const folder = join(resolve(rooms), name);
  const at = (path: string) => join(folder, path);
  return { folder, whole, work: at('work'), home: at('home'), config: at('config'), temp: at('temp'), message: at('message.txt'), opening: at('opening.txt'), said: at('said.jsonl'), errors: at('errors.txt'), answer: at('answer.md'), begun: at('begun.txt'), record: at('record') };
}

const FOR_PROGRAMS = ['.git', '.claude', 'CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', '.codex', '.mcp.json'];
const kindOf = (path: string) => (inspectPath(path).detail as PathInfo).kind;

/** Looks at the path as it is written and as it really leads, because a link may lie on the way. */
export function refusePlace(place: string, profile: string): void {
  const inside = (path: string, folder: string) => { const way = relative(folder, path); return !(way === '..' || way.startsWith(`..${sep}`) || resolve(way) === way); };
  for (const path of new Set([resolve(place), realPath(place)])) {
    for (const own of [resolve(profile), realPath(profile)]) if (inside(path, own)) throw new Stop(`${path} lies in a profile. A room has to lie outside`);
    for (let above = path; ; above = dirname(above)) {
      const found = FOR_PROGRAMS.find(name => existsSync(join(above, name)));
      if (found) throw new Stop(`${found} lies in ${above}. A program in a room below would read it or take it for its project`);
      if (dirname(above) === above) break;
    }
  }
}

/** On Windows the folder for everybody can be read by every account of the computer. During the run the login lies in the room. */
export function closeToOthers(folder: string): void {
  if (process.platform !== 'win32') return chmodSync(folder, 0o700);
  const tool = (name: string, ...words: string[]) => runArgv(join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', name), words).detail as RunDetail | undefined;
  const me = /"(S-1-[\d-]+)"/.exec(tool('whoami.exe', '/user', '/fo', 'csv', '/nh')?.stdout?.toString('latin1') ?? '')?.[1];
  if (!me || tool('icacls.exe', folder, '/inheritance:r', '/grant:r', `*${me}:(OI)(CI)F`)?.status !== 0) throw new Stop(`${folder} can't be closed to the other accounts of this computer`);
}

const ofReading = (room: Room, message: string, opening: string | null) => new Map<string, string | Buffer>([[room.message, message], ...(opening === null ? [] : [[room.opening, opening] as const])]);

export const makeRoom = (room: Room, message: string, opening: string | null = null): void => { fillRoom(room, ofReading(room, message, opening)); };

/** Makes the room with these files, each under its whole path. A room that isn't complete is taken away again. */
export function fillRoom(room: Room, files: Map<string, string | Buffer>): void {
  if (kindOf(room.folder) !== 'absent') throw new Stop(`${room.folder} exists already. If no session has begun there, take it away yourself and run setup again`);
  try {
    mkdirSync(room.folder, { recursive: true });
    closeToOthers(room.folder);
    for (const folder of [room.work, room.home, room.config, room.temp]) mkdirSync(folder);
    for (const [path, content] of files) { if (path.startsWith(room.work + sep)) mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, content, { flag: 'wx' }); }
  } catch (error) {
    removeTree(room.folder);
    throw error;
  }
}

type Kind = PathInfo['kind'];
/** Every path below a folder, folders included. A link is named and never followed. */
export function everything(folder: string): { path: string; kind: Kind }[] {
  return readdirSync(folder).flatMap(name => {
    const path = join(folder, name);
    const kind = kindOf(path);
    return [{ path, kind }, ...(kind === 'folder' ? everything(path) : [])];
  });
}

export const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

export const expectUntouched = (room: Room, message: string, opening: string | null = null): void => { expectRoom(room, new Map([...ofReading(room, message, opening)].map(([path, content]) => [path, sha256(content)]))); };

/** The room is exactly as setup made it. What it has to be follows from the authorization, so no list in the room can be changed with it. Each file is named by its whole path and has its hash. */
export function expectRoom(room: Room, files: Map<string, string>): void {
  if (kindOf(room.folder) !== 'folder') throw new Stop('there is no room yet. Run setup first');
  const folders = new Set([room.work, room.home, room.config, room.temp]);
  for (const path of files.keys()) for (let above = dirname(path); above !== room.folder; above = dirname(above)) folders.add(above);
  const wanted = new Map<string, string>([...[...folders].map(path => [path, 'folder'] as const), ...[...files.keys()].map(path => [path, 'file'] as const)]);
  const there = everything(room.folder);
  refuseLinks(there);
  const wrong = [...there.filter(({ path, kind }) => wanted.get(path) !== kind).map(({ path }) => path), ...[...wanted.keys()].filter(path => !there.some(one => one.path === path))];
  if (!wrong.length) for (const [path, hash] of files) if (sha256(readFileSync(path)) !== hash) wrong.push(path);
  if (wrong.length) throw new Stop(`the room has changed since setup: ${[...new Set(wrong)].map(path => relative(room.folder, path)).join(', ')}`);
}

function refuseLinks(there: { path: string; kind: Kind }[]): void {
  const link = there.find(({ kind }) => kind === 'link');
  if (link) throw new Stop(`a link lies in the room: ${link.path}`);
}

/** Every file below a folder with its hash, named from there with plain slashes. */
export function hashesIn(folder: string): Record<string, string> {
  const there = everything(folder);
  refuseLinks([{ path: folder, kind: kindOf(folder) }, ...there]);
  return Object.fromEntries(there.filter(({ kind }) => kind === 'file').map(({ path }) => [relative(folder, path).replaceAll(sep, '/'), sha256(readFileSync(path))] as const).sort(([one], [two]) => one < two ? -1 : 1));
}
