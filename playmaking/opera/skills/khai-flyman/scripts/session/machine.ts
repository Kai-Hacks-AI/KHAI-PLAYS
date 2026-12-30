// The one settings file of this computer, and the search for programs. No secret stands in it.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, posix, win32 } from 'node:path';
import { Stop } from './authorization.ts';

export type Machine = { clone: string; rooms: string; programs: string };
/** A program and the words that always stand first, if it needs any. */
export type Program = { file: string; first: string[]; version: string };
export type Environment = Record<string, string | undefined>;

const PLACES = ['clone', 'rooms', 'programs'] as const;

/** The runner's own folder in the profile: the settings file and the logins. */
export function homeOf(platform: string, environment: Environment): string {
  const [name, base] = platform === 'win32' ? ['LOCALAPPDATA', environment.LOCALAPPDATA] : ['HOME', environment.XDG_CONFIG_HOME || environment.HOME && posix.join(environment.HOME, '.config')];
  if (!base) throw new Stop(`the variable ${name} is not set`);
  return (platform === 'win32' ? win32 : posix).join(base, 'khai-plays');
}

function proven(value: unknown, where: string): Machine {
  if (value === null || typeof value !== 'object' || Object.keys(value).sort().join() !== [...PLACES].sort().join()) throw new Stop(`${where} has to hold exactly ${PLACES.join(', ')}`);
  const machine = value as Record<string, unknown>;
  for (const place of PLACES) if (typeof machine[place] !== 'string' || !isAbsolute(machine[place])) throw new Stop(`${where}: ${place} is no whole path`);
  return value as Machine;
}

export function readMachine(home: string): Machine {
  const file = join(home, 'machine.json');
  let text: string;
  try { text = readFileSync(file, 'utf8'); } catch { throw new Stop('this computer has no settings yet. Run: khai-plays machine --clone <folder>'); }
  let value: unknown;
  try { value = JSON.parse(text); } catch { throw new Stop(`${file} can't be read`); }
  return proven(value, file);
}

export function writeMachine(home: string, machine: Machine): void {
  proven(machine, 'the settings');
  mkdirSync(home, { recursive: true });
  writeFileSync(join(home, 'machine.json'), `${JSON.stringify(machine, null, 2)}\n`);
}

export function needNode24(version: string): void {
  if (!version.startsWith('24.')) throw new Stop(`Node 24 is needed, this is ${version}`);
}

/** Every version of a package in the folder for programs, whether in it or in a folder of its own there. */
export function installed(programs: string, name: string): { version: string; folder: string }[] {
  let inside: string[] = [];
  try { inside = readdirSync(programs); } catch { /* Then nothing is installed. */ }
  return ['.', ...inside].flatMap(one => {
    const folder = join(programs, one, 'node_modules', name);
    try { return [{ version: String(JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8')).version), folder }]; } catch { return []; }
  });
}
