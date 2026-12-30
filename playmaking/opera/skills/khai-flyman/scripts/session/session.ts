// One reading from the accepted yes to its public page. The rules stand here once, for every program.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { findAccepted, type Accepted, type EarlierAnswer } from './accepted.ts';
import type { Adapter } from './adapter.ts';
import { AUTHORIZATION_ID, isUnit, Stop, type Session } from './authorization.ts';
import { filesWith, lend, refuseBilledKeys, storeOf } from './login.ts';
import type { Environment, Machine } from './machine.ts';
import { layOut, type Message } from './message.ts';
import { differences, recordOf, type End, type Reading } from './record.ts';
import { everything, expectUntouched, makeRoom, refusePlace, roomOf, sha256, type Room } from './room.ts';
import { fewVariables, run } from './run.ts';
import { apart, type Sent } from './sent.ts';
import { expectation, tryOut } from './try-out.ts';

export type Stage = {
  /** The runner's folder in the profile. The logins lie there. */
  home: string;
  machine: Machine;
  adapters: Partial<Record<Session['program'], Adapter>>;
  environment: Environment;
  /** No room lies in it. */
  profile: string;
  say(line: string): void;
  stop?: AbortSignal;
  /** For the tests: another folder of the runner, and a shorter minute. */
  runner?: string;
  minute?: number;
};

export const command = (unit: string, id: string, step: string) => `khai-plays session ${unit} ${id} ${step}`;

export function roomFor({ machine }: Stage, unit: string, id: string, more = ''): Room {
  if (!isUnit(unit)) throw new Stop('the unit is no plain path');
  if (!AUTHORIZATION_ID.test(id)) throw new Stop('the number of an authorization is auth- and three digits');
  return roomOf(machine.rooms, `${unit.replaceAll('/', '-')}-${id}${more}`);
}

/**
 * The answers of earlier sessions of this commission, from their rooms. Each has to be the one that its record names, and its session has to count.
 * They come in the order of their hashes, so nobody chooses it, and neither the reader nor whoever starts the reading is told which is which.
 */
function earlierAnswers(stage: Stage, { authorization: { unit, session: { answers } }, commissionFolder }: Accepted): EarlierAnswer[] {
  if (!answers) return [];
  const found = answers.of.map(id => {
    const room = roomFor(stage, unit, id);
    const record = join(room.record, commissionFolder, 'authorizations', `${id}-record.md`);
    if (!existsSync(record)) throw new Stop(`${id} has no answer here. Its session has to be over, on this computer`);
    const page = readFileSync(record, 'utf8');
    if (!/^It answered\.$/m.test(page) || !existsSync(room.answer)) throw new Stop(`${id} doesn't count, so nobody reads its answer`);
    const bytes = readFileSync(room.answer);
    const hash = sha256(bytes);
    if (!page.includes(`| The answer | \`${hash}\` |`)) throw new Stop(`the answer of ${id} has changed since its record was written`);
    return { id, sha256: hash, text: bytes.toString('utf8') };
  }).sort((one, other) => one.sha256 < other.sha256 ? -1 : 1);
  if (new Set(found.map(one => one.sha256)).size < found.length) throw new Stop('two of the sessions gave the same answer, so there is nothing to compare');
  return found.map((one, at) => ({ ...one, under: answers.under[at] }));
}

/**
 * The scenes of earlier plays of this commission, from their rooms, each played to the end and unchanged since. The reader has to know which is which,
 * so they come in the order and under the names of the authorization.
 */
function earlierScenes(stage: Stage, { authorization: { unit, session: { scenes } }, commissionFolder }: Accepted): EarlierAnswer[] {
  return (scenes?.of ?? []).map((id, at) => {
    const { folder, record } = roomFor(stage, unit, id);
    const page = ['-record-reserve.md', '-record.md'].map(end => join(record, commissionFolder, 'authorizations', `${id}${end}`)).find(path => existsSync(path));
    if (!page) throw new Stop(`${id} has no scene here. Its play has to be over, on this computer`);
    const said = readFileSync(page, 'utf8');
    const scene = join(folder, 'scene.md');
    if (!/^(This is the reserve\. [^\n]*)?It was played to the end\.$/m.test(said) || !existsSync(scene)) throw new Stop(`${id} doesn't count, so nobody reads its scene`);
    const bytes = readFileSync(scene);
    const hash = sha256(bytes);
    if (!said.includes(`it can be recognized by its SHA-256: \`${hash}\`.`)) throw new Stop(`the scene of ${id} has changed since its record was written`);
    return { id, sha256: hash, text: bytes.toString('utf8'), under: scenes!.under[at] };
  });
}

/** Everything that has to be clear before a room is made, and again before the program starts. */
function prepare(stage: Stage, unit: string, id: string) {
  const room = roomFor(stage, unit, id);
  refusePlace(room.folder, stage.profile);
  const found = findAccepted({ clone: stage.machine.clone, unit, id, ...(stage.runner ? { runner: stage.runner } : {}) });
  const accepted: Accepted = { ...found, answers: earlierAnswers(stage, found), scenes: earlierScenes(stage, found) };
  const { session } = accepted.authorization;
  const adapter = stage.adapters[session.program];
  if (!adapter) throw new Stop(`this runner can't start ${session.program} yet`);
  const message = layOut(accepted);
  const problem = adapter.refuses(message.text);
  if (problem) throw new Stop(problem);
  return { room, accepted, adapter, message, program: adapter.find(stage.machine, session.version) };
}

function show(stage: Stage, { authorization: { id, session }, files, opening }: Accepted, message: Message) {
  stage.say(`${id}: ${session.program} ${session.version}, ${session.model}, ${session.effort}, no tools, at most ${session.minutes} minutes`);
  stage.say(`Before it stands ${opening ? `our text ${opening.path}, in place of the program's own words` : "what the program says by itself"}`);
  stage.say(`One message of ${message.characters} characters, ${session.layout === 'passages' ? 'in numbered passages from these files' : 'from these files in this order'}:`);
  for (const { path } of files) stage.say(`  ${path}`);
  if (session.answers) stage.say(`And the answers of ${session.answers.of.join(', ')}, under other names and in an order that nobody chose`);
  if (session.scenes) stage.say(`And the scenes of ${session.scenes.of.join(', ')}, in this order`);
}

export function setUp(stage: Stage, unit: string, id: string): void {
  const { room, accepted, message } = prepare(stage, unit, id);
  makeRoom(room, message.text, message.opening);
  show(stage, accepted, message);
  stage.say(`The room is ready: ${room.folder}`);
  stage.say(`No model was asked. The next step asks one, once: ${command(unit, id, 'start')}`);
}

/** Tries everything with a stand-in for the model and the message of this reading. */
export async function check(stage: Stage, unit: string, id: string): Promise<boolean> {
  const { accepted, adapter, message } = prepare(stage, unit, id);
  show(stage, accepted, message);
  return tryOut(stage, adapter, accepted.authorization.session, message);
}

function writeRecord(room: Room, accepted: Accepted, message: Message, reading: Reading): void {
  const { path, text } = recordOf(accepted, message, reading);
  mkdirSync(dirname(join(room.record, path)), { recursive: true });
  writeFileSync(join(room.record, path), text);
}

/** Runs the program once in a room that holds only the message. It returns what happened and judges by one rule for all.
    `expected` is what stood around the same message in a trial on this computer. Not one line may be more or fewer, or stand in another place. */
export async function read(stage: Stage, adapter: Adapter, program: Parameters<typeof run>[0]['program'], room: Room, session: Session, message: Message, accepted: Pick<Accepted, 'authorization'>, secrets: string[], expected: Sent | null, more: Record<string, string> = {}, moreWords: string[] = []): Promise<{ reading: Reading; remarks: string[]; sent: Sent | null }> {
  const { began, milliseconds, exitCode, end: ended } = await run({
    program, words: adapter.words(session, room).toSpliced(1, 0, ...moreWords), cwd: room.work, env: { ...fewVariables(stage.environment), ...adapter.shutIn(room), ...more },
    input: message.text, milliseconds: session.minutes * (stage.minute ?? 60_000), said: room.said, errors: room.errors, stop: stage.stop,
  });
  const said = began ? readFileSync(room.said) : null;
  const { answer, ran, end: told, remarks, sent = null } = said ? adapter.read(said.toString('utf8'), room, message.text, message.opening) : { answer: '', ran: null, end: 'not started' as End, remarks: [] };
  const end = ((): End => {
    if (ended !== 'ended') return ended === 'interrupted' ? 'stopped' : ended;
    if (told === 'tool used') return told;
    if (exitCode !== 0) return 'error';
    if (ran?.otherSkills.length) return 'another Skill';
    if (ran && differences(accepted, ran).length) return 'another program';
    const same = !expected || sent !== null && apart(expected.around, sent.around).from === null;
    return told === 'answered' && !same ? 'another message' : told;
  })();
  return { remarks, sent, reading: { began, milliseconds, end, exitCode, ran, answer: answer.trim() ? Buffer.from(answer) : null, said: said?.length ? said : null, secrets } };
}

export async function start(stage: Stage, unit: string, id: string): Promise<void> {
  const early = roomFor(stage, unit, id);
  if (existsSync(early.begun)) throw new Stop(`this reading has begun already. It is never begun again, and its reserve needs your word. What came of it lies in ${early.folder}`);
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const { room, accepted, adapter, message, program } = prepare(stage, unit, id);
  expectUntouched(room, message.text, message.opening);
  const { session } = accepted.authorization;
  show(stage, accepted, message);
  const expected = await expectation(stage, adapter, session, message);
  stage.say(`The program gets these variables of this computer and no other: ${Object.keys(fewVariables(stage.environment)).join(', ')}`);

  const { result: { reading, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async lent => {
    writeFileSync(room.begun, `${new Date().toISOString()}\n`, { flag: 'wx' });
    // If the runner itself is ended now, this page is what remains.
    writeRecord(room, accepted, message, { began: new Date(), milliseconds: null, end: 'broken off', exitCode: null, ran: null, answer: null, said: null, secrets: lent });
    stage.say('It reads. You can leave it alone, and Ctrl+C ends it.');
    return read(stage, adapter, program, room, session, message, accepted, lent, expected);
  }, session.minutes);
  if (reading.answer) writeFileSync(room.answer, reading.answer);
  writeRecord(room, accepted, message, { ...reading, secrets });
  for (const line of [...remarks, ...(problem ? [problem] : [])]) stage.say(`Look: ${line}`);
  refuseLogin(room, secrets);
  if (reading.end !== 'answered') throw new Stop(`this reading doesn't count: ${reading.end}. It isn't begun again by itself. What happened lies in ${room.folder}, and its record is written: ${command(unit, id, 'record')} <worktree>`);
  stage.say(`It answered after ${Math.round(reading.milliseconds! / 1000)} seconds. The answer, unedited: ${room.answer}`);
  stage.say(`Its public page, without a word of the answer: ${command(unit, id, 'record')} <worktree>`);
}

export function refuseLogin(room: Room, secrets: string[]): void {
  const found = filesWith(secrets, room.folder);
  if (found.length) throw new Stop(`the login stands in ${found.join(', ')}. Revoke it in the browser, log in again with khai-plays login, and publish nothing from ${room.folder} before that`);
}

/** The room of a session that failed for a technical reason, once its reserve has begun. */
export const FAILED = '-failed';

/** Puts the public page into a worktree, and before it the one of the session that its reserve replaced. Nothing is committed. */
export function publish(stage: Stage, unit: string, id: string, worktree: string): void {
  const rooms = [roomFor(stage, unit, id, FAILED), roomFor(stage, unit, id)].filter(({ record }) => existsSync(record));
  if (!rooms.length) throw new Stop('there is no record. A session that never began has none');
  for (const room of rooms) for (const { login, name } of Object.values(stage.adapters)) {
    const kept = join(storeOf(stage.home, name), login.file);
    if (existsSync(kept)) refuseLogin(room, login.secrets(readFileSync(kept, 'utf8')));
  }
  const pages = rooms.flatMap(({ record }) => everything(record).filter(({ kind }) => kind === 'file').map(({ path: from }) => ({ from, to: join(worktree, from.slice(record.length + 1)) })));
  // The failed one may have been published before its reserve began.
  const left = pages.filter(({ from, to }, at) => at === pages.length - 1 || !existsSync(to) || !readFileSync(to).equals(readFileSync(from)));
  for (const { to } of left) {
    if (!existsSync(dirname(to))) throw new Stop(`${worktree} is no worktree of this commission: there is no folder ${dirname(to)}. The one called authorizations has to be there`);
    if (existsSync(to)) throw new Stop(`${to} exists already`);
  }
  for (const { from, to } of left) {
    writeFileSync(to, readFileSync(from));
    stage.say(`Written: ${to}`);
  }
  stage.say('Look at it, and it can go into its pull request.');
}
