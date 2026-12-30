// Lends the login of a program to a room for one run, takes it back, and searches everything that is kept for it. It is never shown.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { HostsError, withLock } from '@kaihacksai/kaal-hosts';
import type { LoginKind } from './adapter.ts';
import { Stop } from './authorization.ts';
import type { Environment } from './machine.ts';
import { everything, type Room } from './room.ts';

export function refuseBilledKeys(environment: Environment, refused: string[]): void {
  const found = Object.entries(environment).filter(([name, value]) => value && refused.includes(name.toUpperCase())).map(([name]) => name);
  if (found.length) throw new Stop(`${found.join(', ')} is set here. A session uses the subscription and nothing that is billed by use. Take it out of the environment first`);
}

/** So many minutes must be left after the time limit of a session. */
const SPARE = 15;

export async function lend<T>(kind: LoginKind, store: string, room: Room, rooms: string, action: (secrets: string[]) => Promise<T>, minutes = 0): Promise<{ result: T; secrets: string[]; problem: string | null }> {
  const kept = join(store, kind.file);
  const lent = join(room.config, kind.file);
  if (!existsSync(kept)) throw new Stop(`there is no login for this program yet. Run: khai-plays login ${basename(store)}`);
  let entered = false;
  try {
    return await withLock(kept, async () => {
      entered = true;
      const before = readFileSync(kept, 'utf8');
      const secrets = kind.secrets(before);
      const end = kind.runsOut?.(before) ?? null;
      // A program that renews its login learns whose it is, and may tell the model.
      if (minutes && end !== null && end < Date.now() + (minutes + SPARE) * 60_000) throw new Stop(`the login ${end < Date.now() ? 'has run out' : 'runs out soon'}, and it would be renewed during the session. The program may then tell the model whose login it is. Run: khai-plays dry-run, which renews it, or khai-plays login ${basename(store)}`);
      let problem: string | null = null;
      let result: T;
      try {
        writeFileSync(lent, before, { mode: 0o600, flag: 'wx' });
        result = await action(secrets);
      } finally {
        // The program may have renewed its login. Then the old one is worth nothing any more, so this comes first, whatever happened.
        try {
          const after = readFileSync(lent, 'utf8');
          if (after !== before) {
            secrets.push(...kind.secrets(after).filter(one => !secrets.includes(one)));
            writeFileSync(`${kept}.new`, after, { mode: 0o600 });
            renameSync(`${kept}.new`, kept);
          }
        } catch {
          problem = 'the program left its login broken, so the old one was kept. If the next reading can\'t log in, run: khai-plays login';
        }
        rmSync(lent, { force: true });
      }
      return { result, secrets, problem };
    });
  } catch (error) {
    if (entered || !(error instanceof HostsError && error.code === 'LOCK_HELD')) throw error;
    const left = existsSync(rooms) ? readdirSync(rooms, { withFileTypes: true }).filter(one => one.isDirectory()).flatMap(({ name }) => [name, ...readdirSync(join(rooms, name)).map(part => join(name, part))]).filter(name => existsSync(join(rooms, name, relative(room.folder, lent)))) : [];
    throw new Stop([
      'another session has the login, or a runner was ended before it could give it back. If no session runs, log in again after you have taken these away:',
      `${kept}.lock`, ...left.map(name => `the login still lies in ${name}: ${join(rooms, name, relative(room.folder, lent))}`),
    ].join('\n'));
  }
}

const LONG = 12;
/** The random part of a login, cut into every piece of twelve signs. What every login begins with says nothing. */
const pieces = (secret: string) => { const own = secret.replace(/^sk-[a-z]+-[a-z]+\d+-/, ''); return Array.from({ length: Math.max(0, own.length - LONG + 1) }, (_, at) => own.slice(at, at + LONG)); };

/** The files below a folder in which a login stands, whole or in a piece, also as JSON or a web address writes it. */
export function filesWith(secrets: string[], folder: string): string[] {
  const all = new Set(secrets.flatMap(pieces));
  const holds = (text: string) => { for (let at = 0; at + LONG <= text.length; at++) if (all.has(text.slice(at, at + LONG))) return true; return false; };
  return everything(folder).filter(({ path, kind }) => {
    // A program that was ended leaves the ends of its own lines behind. They hold nothing, and nobody can read them.
    if (kind !== 'file') return false;
    const text = readFileSync(path).toString('latin1').replaceAll('\0', '');
    return holds(text.replace(/\\+u00([0-9a-f]{2})|%([0-9a-f]{2})/gi, (_, json, web) => String.fromCharCode(parseInt(json ?? web, 16))));
  }).map(({ path }) => relative(folder, path));
}

export const storeOf = (home: string, program: string) => join(home, 'logins', program.toLowerCase().replaceAll(' ', '-'));
