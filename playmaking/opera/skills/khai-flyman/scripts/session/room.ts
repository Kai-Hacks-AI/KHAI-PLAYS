// The room of one reading: the message, with an opening text if there is one, and empty folders for the program. It lies outside every profile and every repository.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { inspectPath, realPath, removeTree, runArgv, type PathInfo, type RunDetail } from '@kaihacksai/kaal-hosts';
import { Stop } from './authorization.ts';

export type Room = {
  folder: string;
  /** Where the program runs. It is empty and stays so. */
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

export function roomOf(rooms: string, name: string): Room {
  const folder = join(resolve(rooms), name);
  const at = (path: string) => join(folder, path);
  return { folder, work: at('work'), home: at('home'), config: at('config'), temp: at('temp'), message: at('message.txt'), opening: at('opening.txt'), said: at('said.jsonl'), errors: at('errors.txt'), answer: at('answer.md'), begun: at('begun.txt'), record: at('record') };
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
function closeToOthers(folder: string): void {
  if (process.platform !== 'win32') return chmodSync(folder, 0o700);
  const tool = (name: string, ...words: string[]) => runArgv(join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', name), words).detail as RunDetail | undefined;
  const me = /"(S-1-[\d-]+)"/.exec(tool('whoami.exe', '/user', '/fo', 'csv', '/nh')?.stdout?.toString('latin1') ?? '')?.[1];
  if (!me || tool('icacls.exe', folder, '/inheritance:r', '/grant:r', `*${me}:(OI)(CI)F`)?.status !== 0) throw new Stop(`${folder} can't be closed to the other accounts of this computer`);
}

export function makeRoom(room: Room, message: string, opening: string | null = null): void {
  if (kindOf(room.folder) !== 'absent') throw new Stop(`${room.folder} exists already. If no reading has begun there, take it away yourself and run setup again`);
  try {
    mkdirSync(room.folder, { recursive: true });
    closeToOthers(room.folder);
    for (const folder of [room.work, room.home, room.config, room.temp]) mkdirSync(folder);
    writeFileSync(room.message, message);
    if (opening !== null) writeFileSync(room.opening, opening);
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

/** The room is exactly as setup made it. What it has to be follows from the authorization, so no list in the room can be changed with it. */
export function expectUntouched(room: Room, message: string, opening: string | null = null): void {
  if (kindOf(room.folder) !== 'folder') throw new Stop('there is no room yet. Run setup first');
  const files = new Map([[room.message, message], ...(opening === null ? [] : [[room.opening, opening] as const])]);
  const wanted = new Map<string, string>([...[room.work, room.home, room.config, room.temp].map(path => [path, 'folder'] as const), ...[...files.keys()].map(path => [path, 'file'] as const)]);
  const there = everything(room.folder);
  const link = there.find(({ kind }) => kind === 'link');
  if (link) throw new Stop(`a link lies in the room: ${link.path}`);
  const wrong = [...there.filter(({ path, kind }) => wanted.get(path) !== kind).map(({ path }) => path), ...[...wanted.keys()].filter(path => !there.some(one => one.path === path))];
  if (!wrong.length) for (const [path, text] of files) if (!readFileSync(path).equals(Buffer.from(text))) wrong.push(path);
  if (wrong.length) throw new Stop(`the room has changed since setup: ${[...new Set(wrong)].map(path => relative(room.folder, path)).join(', ')}`);
}
