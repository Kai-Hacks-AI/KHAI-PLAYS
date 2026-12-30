// One play in turns from the accepted yes to its public page. The Director brings something in, the performer answers, and it goes round as often as the authorization says.
// Each of the two is a talk of its own in a room of its own, and hears exactly what the other said. No word of the operator stands between them.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { findPlaying, type AcceptedPlaying } from './accepted.ts';
import { PARTS, Stop, type Part } from './authorization.ts';
import { lend, refuseBilledKeys, storeOf } from './login.ts';
import { handedOn, layOutPart } from './message.ts';
import { recordOfPlaying, PLAY_ENDS, type Play, type PlayEnd } from './playing-record.ts';
import { filesOf, fillRooms, measuresFor, roomsOf, speakerOf, tryPlaying, type Told } from './playing-trial.ts';
import { expectRoom, hashesIn, refusePlace, sha256, type Room } from './room.ts';
import { fewVariables } from './run.ts';
import { command, FAILED, refuseLogin, roomFor, type Stage } from './session.ts';
import { forPlaying, keep, placesOf, speak, turnsOf, type Turn } from './turn.ts';

/** What went wrong here has nothing to do with how it was played. Only then may the reserve begin. */
const TECHNICAL: PlayEnd[] = ['not started', 'broken off', 'another program', 'another Skill', 'another message', 'added later', 'held back', 'error'];
const NAMES: Record<Part, string> = { director: 'Director', performer: 'Performer' };

/** Everything that has to be clear before the rooms are made, and again before the play. */
function prepare(stage: Stage, unit: string, id: string) {
  const whole = roomFor(stage, unit, id);
  refusePlace(whole.folder, stage.profile);
  const accepted = findPlaying({ clone: stage.machine.clone, unit, id, ...(stage.runner ? { runner: stage.runner } : {}) });
  const { session } = accepted.authorization;
  const adapter = stage.adapters[session.program];
  if (!adapter) throw new Stop(`this runner can't start ${session.program} yet`);
  forPlaying(adapter);
  const told: Told = { director: layOutPart(accepted, 'director'), performer: layOutPart(accepted, 'performer') };
  for (const part of PARTS) { const problem = adapter.refuses(told[part].text); if (problem) throw new Stop(`for the ${part}: ${problem}`); }
  return { whole, failed: roomFor(stage, unit, id, FAILED), accepted, session, adapter, told, program: adapter.find(stage.machine, session.version) };
}

/** What lies outside the two rooms: how the play stands, and the scene as it was spoken. Both are private. */
const placesIn = ({ folder }: Room) => ({ play: join(folder, 'play.json'), scene: join(folder, 'scene.md') });
const readPlay = (whole: Room): { end: PlayEnd } | null => existsSync(placesIn(whole).play) ? JSON.parse(readFileSync(placesIn(whole).play, 'utf8')) : null;

function show(stage: Stage, { authorization: { id, session }, parts }: AcceptedPlaying, told: Told) {
  stage.say(`${id}: ${session.program} ${session.version}, ${session.model}, ${session.effort}, no tools, ${session.turns} turns, at most ${session.minutes} minutes for all of them together`);
  for (const part of PARTS) {
    stage.say(`The ${part} hears first ${told[part].characters} characters${part === 'performer' ? ', and after them the first scene' : ''}. Before them ${parts[part].opening ? `stands our text ${parts[part].opening.path}` : "stands what the program says by itself"}:`);
    for (const { path } of parts[part].files) stage.say(`  ${path}`);
  }
}

/** With `reserve` a play that failed for a technical reason is put aside whole, and a new one can begin. */
export function setUpPlaying(stage: Stage, unit: string, id: string, { reserve = false }: { reserve?: boolean } = {}): void {
  const { whole, failed, accepted, session, told } = prepare(stage, unit, id);
  if (reserve) {
    if (!session.reserve) throw new Stop(`${id} has no reserve`);
    if (existsSync(failed.folder)) throw new Stop(`the reserve of ${id} is used up. The play that failed lies in ${failed.folder}`);
    const play = readPlay(whole);
    if (!play) throw new Stop('no session has begun, so there is nothing that a reserve could replace');
    if (!TECHNICAL.includes(play.end)) throw new Stop(`the reserve is for a technical failure only, and a weak play is none. This one ended so: ${PLAY_ENDS[play.end]}`);
    renameSync(whole.folder, failed.folder);
    stage.say(`The play that failed is kept: ${failed.folder}`);
  } else if (existsSync(whole.begun)) throw new Stop(`this play has begun already. It is never begun again. What came of it lies in ${whole.folder}`);
  try { fillRooms(whole, told); } catch (error) {
    if (reserve && !existsSync(whole.folder)) renameSync(failed.folder, whole.folder);
    throw error;
  }
  show(stage, accepted, told);
  stage.say(`The rooms are ready: ${whole.folder}`);
  stage.say(`No model was asked. The next step plays it, once, and it needs the Owner's yes: ${command(unit, id, 'start')}`);
}

/** Plays it with a stand-in for the model and the texts of this play. */
export async function checkPlaying(stage: Stage, unit: string, id: string): Promise<boolean> {
  const { accepted, session, adapter, told } = prepare(stage, unit, id);
  show(stage, accepted, told);
  return await tryPlaying(stage, adapter, session, told, stage.say) !== null;
}

/** Exactly the two rooms as setup made them, and nothing beside them. */
function expectRooms(whole: Room, told: Told): void {
  if (!existsSync(whole.folder)) throw new Stop('there is no room yet. Run setup first');
  const beside = readdirSync(whole.folder).filter(name => !PARTS.some(part => part === name));
  if (beside.length) throw new Stop(`the room has changed since setup: ${beside.join(', ')}`);
  for (const part of PARTS) { const room = roomsOf(whole)[part]; expectRoom(room, new Map([...filesOf(room, told[part])].map(([path, text]) => [path, sha256(text)]))); }
}

export async function startPlaying(stage: Stage, unit: string, id: string): Promise<void> {
  const early = roomFor(stage, unit, id);
  if (existsSync(early.begun)) throw new Stop(`this play has begun already. It is never begun again. What came of it lies in ${early.folder}`);
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const { whole, failed, accepted, session, adapter, told, program } = prepare(stage, unit, id);
  expectRooms(whole, told);
  show(stage, accepted, told);
  const expected = await measuresFor(stage, adapter, session, told);
  stage.say(`The program gets these variables of this computer and no other: ${Object.keys(fewVariables(stage.environment)).join(', ')}`);

  const rooms = roomsOf(whole);
  const places = placesIn(whole);
  const minute = stage.minute ?? 60_000;
  const known = new Set<string>();
  const spoken: string[] = [];
  /** The page is written before every message and after it. So whatever happens to the runner, one remains. */
  const write = (end: PlayEnd, where: Play['where'] = null) => {
    const turns = { director: turnsOf(rooms.director), performer: turnsOf(rooms.performer) };
    writeFileSync(places.play, `${JSON.stringify({ end, where })}\n`);
    const page = recordOfPlaying(accepted, told, { end, where, turns, scene: spoken.length ? sha256(readFileSync(places.scene)) : null }, existsSync(failed.folder), [...known]);
    mkdirSync(dirname(join(whole.record, page.path)), { recursive: true });
    writeFileSync(join(whole.record, page.path), page.text);
  };

  /** One message to one of the two. Gives the answer, or says how the play ended. */
  const say = async (part: Part, number: number, words: string | null, left: number): Promise<{ end: PlayEnd; answer: string; took: number }> => {
    const room = rooms[part];
    const at = placesOf(room, number);
    const text = words === null ? told.director.text : handedOn(words, number === 1 ? told[part] : null).text;
    if (adapter.refuses(text)) return { end: 'held back', answer: '', took: 0 };
    const conversation = turnsOf(room)[0]?.conversation ?? null;
    const { result: { turn, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async lent => {
      for (const one of lent) known.add(one);
      if (!existsSync(whole.begun)) writeFileSync(whole.begun, `${new Date().toISOString()}\n`, { flag: 'wx' });
      mkdirSync(at.folder);
      writeFileSync(at.message, text);
      const open: Turn = { number, began: new Date().toISOString(), milliseconds: null, end: 'broken off', exitCode: null, ran: null, conversation, message: sha256(text), said: null, work: hashesIn(room.work), look: null, told: '' };
      keep(room, open);
      write('broken off', { part, number });
      return speak({ stage, adapter, way: forPlaying(adapter), program, room, session: speakerOf(session, part), number, conversation, milliseconds: left, expected: expected[part] });
    }, left / minute);
    for (const one of secrets) known.add(one);
    keep(room, turn);
    for (const line of [...remarks, ...(problem ? [problem] : [])]) stage.say(`Look: ${line}`);
    const answer = existsSync(at.answer) ? readFileSync(at.answer, 'utf8') : '';
    const end = turn.end === 'done' ? answer.trim() ? 'played' : 'empty answer' : turn.end;
    if (answer.trim()) { spoken.push(`## ${number}, ${NAMES[part]}\n\n${answer.trimEnd()}\n`); writeFileSync(places.scene, spoken.join('\n')); }
    write(end === 'played' ? 'broken off' : end, { part, number });
    refuseLogin(whole, secrets);
    return { end, answer, took: turn.milliseconds ?? 0 };
  };

  stage.say('It is played. You can leave the two alone, and Ctrl+C ends it.');
  let left = session.minutes * minute;
  let words: string | null = null;
  for (let number = 1; number <= session.turns; number++) for (const part of PARTS) {
    const { end, answer, took }: Awaited<ReturnType<typeof say>> = left > 0 ? await say(part, number, words, left) : { end: 'time limit', answer: '', took: 0 };
    if (end !== 'played') {
      write(end, { part, number });
      const again = TECHNICAL.includes(end) && session.reserve && !existsSync(failed.folder);
      throw new Stop(`this play is over at the ${part}, turn ${number}: ${PLAY_ENDS[end]} It isn't begun again by itself. What happened lies in ${whole.folder}, and its record is written: ${command(unit, id, 'record')} <worktree>${again ? `. The reserve is for a failure like this, and it needs the Owner's word: ${command(unit, id, 'setup')} --reserve` : ''}`);
    }
    stage.say(`Turn ${number} of ${session.turns}, the ${part}: ${Math.round(took / 1000)} seconds`);
    left -= took;
    words = answer;
  }
  write('played');
  stage.say(`It was played to the end. The scene, unedited: ${places.scene}`);
  stage.say(`Its public page, without a word of the scene: ${command(unit, id, 'record')} <worktree>`);
}
