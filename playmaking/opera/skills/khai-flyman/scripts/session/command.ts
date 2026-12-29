#!/usr/bin/env node
// The lines that one types. No rule stands here.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { withLock } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { EFFORTS, Stop, type Session } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { codex } from './codex.ts';
import { dryRun } from './dry-run.ts';
import { refuseBilledKeys, storeOf } from './login.ts';
import { homeOf, needNode24, readMachine, writeMachine, type Machine } from './machine.ts';
import { asMessage } from './message.ts';
import { refusePlace } from './room.ts';
import { check, publish, setUp, start, type Stage } from './session.ts';
import { tryOut } from './try-out.ts';

const HELP = `khai-plays machine [--clone <folder>] [--rooms <folder>] [--programs <folder>]
    where things lie on this computer, and what is missing
khai-plays try <program> <version>
    tries a program with a stand-in for the model. No model is asked
khai-plays login <program>
    logs in once, in the browser. The login is kept for readings only
khai-plays dry-run <program> <version> <model> <effort>
    one neutral message through the real login, before a reading. It asks the model once, and it never counts
khai-plays session <unit> <authorization> check
    the same trial with the message of this reading. No model is asked
khai-plays session <unit> <authorization> setup
    makes the room
khai-plays session <unit> <authorization> start
    the reading itself. It asks the model once, and it can't be done twice
khai-plays session <unit> <authorization> record <worktree>
    puts the public page about the reading into a worktree

<program> is claude-code or codex`;

const say = (line: string) => { console.log(line); };
const adapters: Stage['adapters'] = { 'Claude Code': claudeCode(), Codex: codex() };
const adapterFor = (word: string): Adapter | undefined => Object.values(adapters).find(({ name }) => name.toLowerCase().replaceAll(' ', '-') === word);
const profile = homedir();
const home = () => homeOf(process.platform, process.env);

/** Ctrl+C ends the program and not the runner, so the login comes back and the record is written. */
function stage(): Stage {
  const stop = new AbortController();
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK'] as const) try { process.on(signal, () => { stop.abort(); }); } catch { /* This system doesn't have it. */ }
  return { home: home(), machine: readMachine(home()), adapters, environment: process.env, profile, say, stop: stop.signal };
}

function machine(words: string[]): boolean {
  const given: Partial<Machine> = {};
  for (let at = 0; at < words.length; at += 2) given[words[at].slice(2) as keyof Machine] = words[at + 1];
  const shared = process.env.PUBLIC && join(process.env.PUBLIC, 'khai-plays');
  let old: Partial<Machine> = {};
  try { old = readMachine(home()); } catch (error) { if (!words.length) throw error; }
  const all = { ...(shared ? { rooms: shared, programs: join(shared, 'programs') } : {}), ...old, ...given };
  if (words.length) writeMachine(home(), { clone: all.clone ?? '', rooms: all.rooms ?? '', programs: all.programs ?? '' });
  const here = readMachine(home());
  let whole = true;
  const tell = (good: boolean, what: string, missing: string) => { whole &&= good; say(good ? `ok       ${what}` : `MISSING  ${missing}`); };
  tell(existsSync(join(here.clone, '.git')), `clone: ${here.clone}`, `there is no clone in ${here.clone}`);
  let problem = '';
  try { refusePlace(here.rooms, profile); } catch (error) { problem = (error as Error).message; }
  tell(!problem, `rooms: ${here.rooms}`, problem);
  for (const adapter of Object.values(adapters)) {
    const versions = adapter.installed(here);
    tell(versions.length > 0, `${adapter.name}: ${versions.join(', ')}`, `${adapter.name} is not in ${here.programs}`);
    tell(existsSync(join(storeOf(home(), adapter.name), adapter.login.file)), `login for ${adapter.name}`, `a login for ${adapter.name}. Run: khai-plays login ${adapter.name.toLowerCase().replaceAll(' ', '-')}`);
  }
  return whole;
}

async function login(adapter: Adapter): Promise<void> {
  refuseBilledKeys(process.env, adapter.login.refused);
  const here = readMachine(home());
  const newest = adapter.installed(here).sort((one, two) => one.localeCompare(two, 'en', { numeric: true })).at(-1);
  if (!newest) throw new Stop(`${adapter.name} is not in ${here.programs}`);
  const program = adapter.find(here, newest);
  const store = storeOf(home(), adapter.name);
  mkdirSync(store, { recursive: true, mode: 0o700 });
  const kept = join(store, adapter.login.file);
  await withLock(kept, () => {
    say('The browser opens. Choose your subscription there. Nothing is pasted here, and nobody sees the login.');
    const { status } = spawnSync(program.file, [...program.first, ...adapter.login.words], { cwd: store, stdio: 'inherit', env: { ...process.env, ...adapter.keepIn(store) } });
    if (status !== 0 || !existsSync(kept)) throw new Stop('the login wasn\'t finished');
    adapter.login.secrets(readFileSync(kept, 'utf8'));
  });
  say('The login is there. It is lent to a room only while a reading runs.');
}

async function main([what, ...words]: string[]): Promise<number> {
  if (what === 'help' || what === '--help') { say(HELP); return 0; }
  const wrong = () => { console.error(HELP); return 2; };
  if (what === 'machine' && words.length % 2 === 0 && words.every((word, at) => at % 2 || ['--clone', '--rooms', '--programs'].includes(word))) { needNode24(process.versions.node); return machine(words) ? 0 : 1; }
  if (what === 'login' && words.length === 1 && adapterFor(words[0])) { needNode24(process.versions.node); await login(adapterFor(words[0])!); return 0; }
  if (what === 'try' && words.length === 2 && adapterFor(words[0])) {
    needNode24(process.versions.node);
    const adapter = adapterFor(words[0])!;
    const session: Session = { id: 'T1', model: adapter.trial.model, effort: 'medium', program: adapter.name, version: words[1], minutes: 1, instructions: null, layout: 'texts', message: [] };
    return await tryOut(stage(), adapter, session, asMessage('Læs teksten, og skriv, hvad du ser.\n\n# Et hus\n\nHuset er åbent til søndag. «Kom ind!»\n')) ? 0 : 1;
  }
  if (what === 'dry-run' && words.length === 4 && adapterFor(words[0]) && EFFORTS.includes(words[3])) {
    needNode24(process.versions.node);
    const [, version, model, effort] = words;
    return await dryRun(stage(), adapterFor(words[0])!, { version, model, effort }) ? 0 : 1;
  }
  if (what === 'session') {
    const [unit, id, step, ...more] = words;
    if (more.length !== (step === 'record' ? 1 : 0)) return wrong();
    const steps: Record<string, () => unknown> = {
      check: () => check(stage(), unit, id), setup: () => setUp(stage(), unit, id), start: () => start(stage(), unit, id), record: () => publish(stage(), unit, id, more[0]),
    };
    if (!Object.hasOwn(steps, step ?? '')) return wrong();
    needNode24(process.versions.node);
    return await steps[step]() === false ? 1 : 0;
  }
  return wrong();
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(`STOP  ${error.message}`);
  process.exitCode = 1;
}
