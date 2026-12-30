#!/usr/bin/env node
// The lines that one types. No rule stands here.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { withLock } from '@kaihacksai/kaal-hosts';
import { roleOf } from './accepted.ts';
import type { Adapter } from './adapter.ts';
import { EFFORTS, Stop, type Role, type Session } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { codex } from './codex.ts';
import { dryRun, dryRunForPlaying, dryRunForResearching, dryRunForWriting, NEUTRAL } from './dry-run.ts';
import { kindFor } from './kinds.ts';
import { refuseBilledKeys, storeOf } from './login.ts';
import { homeOf, needNode24, readMachine, writeMachine, type Machine } from './machine.ts';
import { asMessage } from './message.ts';
import { refusePlace } from './room.ts';
import { tryPlaying } from './playing-trial.ts';
import { tryResearching } from './researching-trial.ts';
import { publish, type Stage } from './session.ts';
import { tryOut } from './try-out.ts';
import { invented, TRIAL_SKILL, tryWriting } from './writing-trial.ts';

const HELP = `khai-plays machine [--clone <folder>] [--rooms <folder>] [--programs <folder>]
    where things lie on this computer, and what is missing
khai-plays try <program> <version> [writing | playing | researching]
    tries a program with a stand-in for the model, as for a reading, for an author, for a play in turns or for a Dramaturg on the web. No model is asked
khai-plays login <program>
    logs in once, in the browser. The login is kept for these sessions only
khai-plays dry-run <program> <version> <model> <effort> [writing | playing | researching]
    one neutral message through the real login, before a session. It asks the model once, for a play twice, and it never counts
khai-plays session <unit> <authorization> check [--tale <folder>]
    the same trial with the message of this session, and with its files if it writes. No model is asked
khai-plays session <unit> <authorization> setup [--tale <folder>] [--reserve]
    makes the room. The pages of a tale lie in no repository, so say where. The reserve is only for a writing session, a play or a research session that failed for a technical reason
khai-plays session <unit> <authorization> start
    the session itself. It asks the model, and it can't be done twice
khai-plays session <unit> <authorization> return [--seen <SHA-256>]
    makes the finished files out of the author's pages. What the Skill finds in the prose goes to the author, at most three times
khai-plays session <unit> <authorization> record <worktree>
    puts the public page about the session into a worktree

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
  say('The login is there. It is lent to a room only while a session runs.');
}

type Asked = { unit: string; id: string; step: string; file: string; tale: string | null; seen: string | null; reserve: boolean };
/** The words of a step, or null if one is missing or doesn't belong to it. */
function sessionWords([unit, id, step, ...rest]: string[]): Asked | null {
  const STEPS: Record<string, { file: boolean; more: string[] }> = { check: { file: false, more: ['--tale'] }, setup: { file: false, more: ['--tale', '--reserve'] }, start: { file: false, more: [] }, return: { file: false, more: ['--seen'] }, record: { file: true, more: [] } };
  if (!Object.hasOwn(STEPS, step ?? '')) return null;
  const { file, more } = STEPS[step];
  const asked: Asked = { unit, id, step, file: '', tale: null, seen: null, reserve: false };
  if (file && !(asked.file = rest.shift() ?? '')) return null;
  while (rest.length) {
    const word = rest.shift()!;
    if (!more.includes(word)) return null;
    if (word === '--reserve') { asked.reserve = true; continue; }
    const value = rest.shift();
    if (!value) return null;
    asked[word === '--tale' ? 'tale' : 'seen'] = value;
  }
  return asked;
}

async function session({ unit, id, step, file, tale, seen, reserve }: Asked): Promise<unknown> {
  const on = stage();
  if (step === 'record') return publish(on, unit, id, file);
  const more = { tale, reserve };
  const kind = kindFor(roleOf({ clone: on.machine.clone, unit, id }), more);
  if (step === 'check') return kind.check(on, unit, id, more);
  if (step === 'setup') return kind.setup(on, unit, id, more);
  if (step === 'start') return kind.start(on, unit, id);
  if (!kind.return) throw new Stop(`in ${kind.name} nothing goes back`);
  await kind.return(on, unit, id, seen);
}

async function main([what, ...words]: string[]): Promise<number> {
  if (what === 'help' || what === '--help') { say(HELP); return 0; }
  const wrong = () => { console.error(HELP); return 2; };
  if (what === 'machine' && words.length % 2 === 0 && words.every((word, at) => at % 2 || ['--clone', '--rooms', '--programs'].includes(word))) { needNode24(process.versions.node); return machine(words) ? 0 : 1; }
  if (what === 'login' && words.length === 1 && adapterFor(words[0])) { needNode24(process.versions.node); await login(adapterFor(words[0])!); return 0; }
  const forWhat = ['writing', 'playing', 'researching'].includes(words.at(-1)!) ? words.at(-1) : 'reading';
  const plain = forWhat === 'reading' ? words : words.slice(0, -1);
  if (what === 'try' && plain.length === 2 && adapterFor(plain[0])) {
    needNode24(process.versions.node);
    const adapter = adapterFor(plain[0])!;
    const session: Session = { id: 'T1', model: adapter.trial.model, effort: 'medium', program: adapter.name, version: plain[1], minutes: 1, instructions: null, layout: 'texts', message: [] };
    if (forWhat === 'playing') return await tryPlaying(stage(), adapter, { ...session, turns: 2, director: { instructions: null }, performers: ['A', 'B'].map(name => ({ name, instructions: null })) }, { director: asMessage(NEUTRAL), 'performer-1': asMessage(NEUTRAL), 'performer-2': asMessage(NEUTRAL) }, say) ? 0 : 1;
    if (forWhat === 'researching') return await tryResearching(stage(), adapter, { ...session, searches: 2, pages: 2 }, asMessage(NEUTRAL), say) ? 0 : 1;
    if (forWhat === 'writing') return await tryWriting(stage(), adapter, { ...session, skill: TRIAL_SKILL }, invented(NEUTRAL), say) ? 0 : 1;
    return await tryOut(stage(), adapter, session, asMessage('Læs teksten, og skriv, hvad du ser.\n\n# Et hus\n\nHuset er åbent til søndag. «Kom ind!»\n')) ? 0 : 1;
  }
  if (what === 'dry-run' && plain.length === 4 && adapterFor(plain[0]) && EFFORTS.includes(plain[3])) {
    needNode24(process.versions.node);
    const [, version, model, effort] = plain;
    return await { reading: dryRun, writing: dryRunForWriting, playing: dryRunForPlaying, researching: dryRunForResearching }[forWhat as Role](stage(), adapterFor(plain[0])!, { version, model, effort }) ? 0 : 1;
  }
  if (what === 'session') {
    const asked = sessionWords(words);
    if (!asked) return wrong();
    needNode24(process.versions.node);
    return await session(asked) === false ? 1 : 0;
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
