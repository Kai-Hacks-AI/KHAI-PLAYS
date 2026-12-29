// One writing session from the accepted yes to its public page: a room with the authorized files only, the first message, and at most three times the output of the format checks.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { findWriting, type AcceptedWriting } from './accepted.ts';
import { Stop } from './authorization.ts';
import { runChecks, toCheck } from './format-checks.ts';
import { lend, refuseBilledKeys, storeOf } from './login.ts';
import { asMessage, firstMessage, type Message } from './message.ts';
import { expectRoom, fillRoom, hashesIn, refusePlace, sha256, type Room } from './room.ts';
import { fewVariables } from './run.ts';
import { command, FAILED, refuseLogin, roomFor, type Stage } from './session.ts';
import { ENDS, forWriting, keep, placesOf, speak, turnsOf, type Turn, type TurnEnd } from './turn.ts';
import { placeInRoom, recordOfWriting } from './writing-record.ts';
import { measureFor, roomWith, tryWriting, type Given } from './writing-trial.ts';

/** The first message, and three times the format checks. */
const MOST_MESSAGES = 4;
/** What went wrong here has nothing to do with the text. Only then may the reserve begin. */
const TECHNICAL: TurnEnd[] = ['not started', 'broken off', 'another program', 'another Skill', 'another message', 'error'];

/** Everything that has to be clear before a room is made, and again before each message. */
function prepare(stage: Stage, unit: string, id: string) {
  const room = roomFor(stage, unit, id);
  refusePlace(room.folder, stage.profile);
  const accepted = findWriting({ clone: stage.machine.clone, unit, id, ...(stage.runner ? { runner: stage.runner } : {}) });
  const { session } = accepted.authorization;
  const adapter = stage.adapters[session.program];
  if (!adapter) throw new Stop(`this runner can't start ${session.program} yet`);
  forWriting(adapter);
  const message = firstMessage(accepted.message);
  const problem = adapter.refuses(message.text);
  if (problem) throw new Stop(problem);
  // Whether the format checks run here is known before an author writes, and not afterwards.
  if (!runChecks(accepted.checks, unit, new Map([[`${unit}/trial.md`, Buffer.from('A trial.\n')]]), stage.environment).found) throw new Stop('the format checks find nothing in a text without any form');
  return { room, failed: roomFor(stage, unit, id, FAILED), accepted, session, adapter, message, program: adapter.find(stage.machine, session.version) };
}

/** The pages of a tale lie in no repository. They come from this folder, and their hashes stand in the authorization. */
function givenBy({ authorization: { session }, files, tale }: AcceptedWriting, message: Message, from: string | null): Given {
  if (tale.length && !from) throw new Stop(`the author gets ${tale.map(({ path }) => path).join(', ')}, and they lie in no repository. Say where: --tale <folder>`);
  if (!tale.length && from) throw new Stop('this author gets no tale');
  const pages = tale.map(({ path, sha256: hash }) => {
    const file = join(from!, basename(path));
    if (!existsSync(file)) throw new Stop(`there is no ${file}`);
    const bytes = readFileSync(file);
    if (sha256(bytes) !== hash) throw new Stop(`${file} is not the authorized file`);
    return { path, bytes };
  });
  return { brief: session.brief, message, files: new Map([...files, ...pages].map(({ path, bytes }) => [placeInRoom(path), bytes])) };
}

function show(stage: Stage, { authorization: { id, session } }: AcceptedWriting, message: Message) {
  stage.say(`${id}: ${session.program} ${session.version}, ${session.model}, ${session.effort}, at most ${session.minutes} minutes for all messages together`);
  stage.say(`The author gets these ${session.inputs.length} files and no other, and the brief is ${session.brief}:`);
  for (const { path } of session.inputs) stage.say(`  ${path}`);
  stage.say(`The first message: ${message.text.trim()}`);
}

/** With `reserve` a session that failed for a technical reason is put aside whole, and a new one can begin. */
export function setUpWriting(stage: Stage, unit: string, id: string, { tale = null, reserve = false }: { tale?: string | null; reserve?: boolean } = {}): void {
  const { room, failed, accepted, session, message } = prepare(stage, unit, id);
  const given = givenBy(accepted, message, tale);
  if (reserve) {
    if (!session.reserve) throw new Stop(`${id} has no reserve`);
    if (existsSync(failed.folder)) throw new Stop(`the reserve of ${id} is used up. The session that failed lies in ${failed.folder}`);
    const turns = turnsOf(room);
    if (!turns.length) throw new Stop('no session has begun, so there is nothing that a reserve could replace');
    if (turns.length > 1 || !TECHNICAL.includes(turns[0].end)) throw new Stop(`the reserve is for a technical failure only, and a weak text is none. This session ended so: ${ENDS[turns.at(-1)!.end]}`);
    renameSync(room.folder, failed.folder);
    stage.say(`The session that failed is kept: ${failed.folder}`);
  } else if (existsSync(room.begun)) throw new Stop(`this session has begun already. It is never begun again. What came of it lies in ${room.folder}`);
  try { fillRoom(room, roomWith(room, given)); } catch (error) {
    if (reserve && !existsSync(room.folder)) renameSync(failed.folder, room.folder);
    throw error;
  }
  show(stage, accepted, message);
  stage.say(`The room is ready: ${room.folder}`);
  stage.say(`No model was asked. The next step starts the author, once, and it needs the Owner's yes: ${command(unit, id, 'start')}`);
}

/** Tries everything with a stand-in for the model and the files of this author. */
export async function checkWriting(stage: Stage, unit: string, id: string, { tale = null }: { tale?: string | null } = {}): Promise<boolean> {
  const { accepted, session, adapter, message } = prepare(stage, unit, id);
  const given = givenBy(accepted, message, tale);
  show(stage, accepted, message);
  return await tryWriting(stage, adapter, session, given, stage.say) !== null;
}

type Ready = ReturnType<typeof prepare> & { given: Given };

/** Sends one message with the login that was lent, judges it, and writes down everything about it before anybody looks at a text. */
async function send(stage: Stage, unit: string, id: string, { room, failed, accepted, session, adapter, message, program, given }: Ready, before: Turn[], text: string | null, milliseconds: number, seen: string | null): Promise<void> {
  const number = before.length + 1;
  const places = placesOf(room, number);
  const expected = await measureFor(stage, adapter, session, given);
  const wasGiven = Object.fromEntries([...given.files].map(([path, bytes]) => [path, sha256(bytes)]));
  const write = (turn: Turn, secrets: string[]) => {
    keep(room, turn);
    const page = recordOfWriting(accepted, message, wasGiven, [...before, turn], existsSync(failed.folder), secrets);
    mkdirSync(dirname(join(room.record, page.path)), { recursive: true });
    writeFileSync(join(room.record, page.path), page.text);
  };
  stage.say(`The program gets these variables of this computer and no other: ${Object.keys(fewVariables(stage.environment)).join(', ')}`);

  const { result: { turn, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async lent => {
    if (number === 1) writeFileSync(room.begun, `${new Date().toISOString()}\n`, { flag: 'wx' });
    mkdirSync(places.folder);
    if (text !== null) writeFileSync(places.message, text, { flag: 'wx' });
    // If the runner itself is ended now, this page is what remains.
    write({ number, began: new Date().toISOString(), milliseconds: null, end: 'broken off', exitCode: null, ran: null, conversation: before.at(-1)?.conversation ?? null, message: sha256(readFileSync(places.message)), said: null, work: hashesIn(room.work), look: null, told: '' }, lent);
    stage.say('The author writes. You can leave them alone, and Ctrl+C ends it.');
    return speak({ stage, adapter, program, room, session, number, conversation: before[0]?.conversation ?? null, milliseconds, expected, seen });
  }, milliseconds / (stage.minute ?? 60_000));
  write(turn, secrets);
  for (const line of [...remarks, ...(problem ? [problem] : [])]) stage.say(`Look: ${line}`);
  refuseLogin(room, secrets);

  const lines = turn.look ? ` The lines stand in ${places.look}, SHA-256 ${turn.look}. They are private and may say whose login it is.` : '';
  if (turn.end !== 'done' && turn.end !== 'added later') {
    const again = number === 1 && TECHNICAL.includes(turn.end) && session.reserve && !existsSync(failed.folder);
    throw new Stop(`this session is over: ${ENDS[turn.end]} ${turn.told}.${lines} Read none of the author's files. Its record is written: ${command(unit, id, 'record')} <worktree>${again ? `. The reserve is for a failure like this, and it needs the Owner's word: ${command(unit, id, 'setup')} --reserve` : ''}`);
  }
  stage.say(`Message ${number} is done after ${(turn.milliseconds! / 60_000).toFixed(1)} minutes. The author's last words: ${places.answer}`);
  for (const path of Object.keys(turn.work).filter(one => wasGiven[one] !== turn.work[one])) stage.say(`  ${path in wasGiven ? 'changed' : 'new'}: ${join(room.work, ...path.split('/'))}`);
  if (turn.end === 'added later') stage.say(`Look: the program added words of its own to the talk.${lines} Nothing more goes to the author before the Owner has said that they do no harm. Then add to the next line: --seen ${turn.look}`);
  stage.say('Change nothing in that folder.');
  stage.say(MOST_MESSAGES > number ? `The next line runs the format checks on these files. If they find something, exactly their output goes to the author, and otherwise nothing does: ${command(unit, id, 'return')}. ${MOST_MESSAGES - number} left` : 'No further message is allowed.');
  stage.say(`The author misses something or asks for a loan: stop and ask the Owner. The public page: ${command(unit, id, 'record')} <worktree>`);
}

export async function startWriting(stage: Stage, unit: string, id: string): Promise<void> {
  const early = roomFor(stage, unit, id);
  if (existsSync(early.begun)) throw new Stop(`this session has begun already. It is never begun again. What came of it lies in ${early.folder}`);
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const ready = prepare(stage, unit, id);
  const { room, accepted, session, message } = ready;
  if (!existsSync(room.folder)) throw new Stop('there is no room yet. Run setup first');
  expectRoom(room, new Map([[room.message, sha256(message.text)], ...session.inputs.map(({ path, sha256: hash }) => [join(room.work, ...placeInRoom(path).split('/')), hash] as const)]));
  const given = givenBy(accepted, message, accepted.tale.length ? join(room.work, 'tale') : null);
  show(stage, accepted, message);
  await send(stage, unit, id, { ...ready, given }, [], null, session.minutes * (stage.minute ?? 60_000), null);
}

/** Runs the format checks on what the author made, and gives the author their output in the same conversation. It takes no text from anybody. Says whether something was sent. */
export async function giveBack(stage: Stage, unit: string, id: string, seen: string | null = null): Promise<boolean> {
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const ready = prepare(stage, unit, id);
  const { room, accepted, adapter, session, message } = ready;
  const turns = turnsOf(room);
  const last = turns.at(-1);
  if (!last) throw new Stop('there is no session yet');
  if (last.end !== 'done' && last.end !== 'added later') throw new Stop(`this session is over: ${ENDS[last.end]}`);
  if (last.end === 'added later' && last.look !== seen) throw new Stop(`the program added words of its own to the last message. They stand in ${placesOf(room, last.number).look} and are private. Once the Owner has said that they do no harm, add: --seen ${last.look}`);
  if (turns.length >= MOST_MESSAGES) throw new Stop('no further message is allowed');

  const now = hashesIn(room.work);
  const changed = [...new Set([...Object.keys(now), ...Object.keys(last.work)])].filter(path => now[path] !== last.work[path]);
  if (changed.length) throw new Stop(`the author's folder has changed since the last message: ${changed.join(', ')}`);
  const left = session.minutes * (stage.minute ?? 60_000) - turns.reduce((all, { milliseconds }) => all + milliseconds!, 0);
  if (left <= 0) throw new Stop('the time is used up');
  // The author may have changed a file that was given, so the trial takes what the authorization names.
  const given = givenBy(accepted, message, accepted.tale.length ? join(room.work, 'tale') : null);

  const made = toCheck(unit, Object.keys(now).filter(path => !given.files.has(path)));
  if (!made.length) throw new Stop(`the author made no text of ${unit}, so there is nothing to check`);
  const texts = new Map(made.map(path => [path, readFileSync(join(room.work, ...path.split('/')))]));
  for (const [path, bytes] of texts) if (sha256(bytes) !== last.work[path]) throw new Stop(`the author's folder has changed since the last message: ${path}`);
  const { found, output } = runChecks(accepted.checks, unit, texts, stage.environment);
  stage.say(`The format checks looked at ${made.join(', ')} and say:`);
  stage.say(output.trimEnd());
  if (!found) { stage.say('They find nothing. Nothing goes to the author, and no message was used'); return false; }
  const problem = adapter.refuses(asMessage(output).text);
  if (problem) throw new Stop(`their output can't go to the author as it is: ${problem}`);
  await send(stage, unit, id, { ...ready, given }, turns, output, left, seen);
  return true;
}
