// One neutral message through the real login. It shows what the login adds, before a reading is spent on finding out. It never counts, and nothing of it is public.
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Adapter } from './adapter.ts';
import type { Session } from './authorization.ts';
import { filesWith, lend, refuseBilledKeys, storeOf } from './login.ts';
import { asMessage, handedOn } from './message.ts';
import { differences } from './record.ts';
import { fillRoom, makeRoom, refusePlace, roomOf, type Room } from './room.ts';
import { apart } from './sent.ts';
import { read, type Stage } from './session.ts';
import { expectation } from './try-out.ts';
import { filesOf, measureOf, speakerOf as researcherOf, type OfResearching } from './researching-trial.ts';
import { fillRooms, measuresFor, roomIn, speakerOf, type OfPlaying } from './playing-trial.ts';
import { differsFrom, ENDS, forPlaying, forResearching, forWriting, placesOf, speak, type Turn } from './turn.ts';
import { openWeb } from './web.ts';
import { invented, measureFor, roomWith, TRIAL_SKILL } from './writing-trial.ts';

/** It asks for nothing that anybody could want to know. */
export const NEUTRAL = 'Please answer with this one word: ready\n';

/** Whose login it is belongs on no screen that somebody may copy from. */
const covered = (line: string) => line.replace(/[^\s@<>"']+@[^\s@<>"']+\w/g, '<address>').replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, '<number>').slice(0, 160);

/** Says what a message got beside itself, and whether a session like this would count. Of anybody's account nothing is shown. */
function judged(say: (line: string) => void, { room, turns, remarks, secrets, problem, differs, what }: { room: Room; /** Each with the room in which it was. */ turns: [Room, Turn][]; remarks: string[]; secrets: string[]; problem: string | null; differs(turn: Turn): string[]; what: string }): boolean {
  const report: string[] = [];
  const tell = (line: string) => { report.push(line); say(line); };
  for (const [own, turn] of turns) {
    tell(`What the model got beside ${turns.length > 1 ? `message ${turn.number}` : 'the message'}, compared with a trial without the login: ${turn.told}`);
    if (turn.look) for (const line of readFileSync(placesOf(own, turn.number).look, 'utf8').split('\n').filter(Boolean)) tell(`  ${covered(line)}`);
    const wrong = differs(turn);
    if (wrong.length) tell(`What ran differs in: ${wrong.join(', ')}`);
  }
  for (const line of [...remarks, ...(problem ? [problem] : [])]) tell(`Look: ${line}`);
  const left = filesWith(secrets, room.folder);
  if (left.length) tell(`The login stands in ${left.join(', ')}. Revoke it in the browser, and log in again with khai-plays login`);
  const bad = turns.find(([, { end }]) => end !== 'done')?.[1];
  const good = !bad && !left.length;
  tell(good ? `${what} like this would count. It took ${Math.round(turns.reduce((all, [, { milliseconds }]) => all + milliseconds!, 0) / 1000)} seconds.` : `${what} like this would NOT count: ${left.length ? 'the login was left behind.' : ENDS[bad!.end]} Start none before that is clear.`);
  tell(`This one never counts. Its room is private and may hold whose login it is: ${room.folder}`);
  writeFileSync(join(room.folder, 'dry-run.txt'), `${report.join('\n')}\n`);
  return good;
}

/** Nothing billed, and a room of its own outside of everything. */
function newRoom(stage: Stage): Room {
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const room = roomOf(stage.machine.rooms, `dry-run-${randomBytes(4).toString('hex')}`);
  refusePlace(room.folder, stage.profile);
  return room;
}

/** The same for an author: with the tools, the one Skill and a small brief that asks for nothing. The author's real files stay out of it. */
export async function dryRunForWriting(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  const room = newRoom(stage);
  const given = invented(NEUTRAL);
  const way = forWriting(adapter);
  const session = { program: adapter.name, version, model, effort, skill: TRIAL_SKILL };
  const program = adapter.find(stage.machine, version);
  const expected = await measureFor(stage, adapter, session, given);
  fillRoom(room, roomWith(room, given));
  stage.say(`${adapter.name} ${version}, ${model}, ${effort}, as for an author, with the real login. It asks the model once: ${JSON.stringify(NEUTRAL.trim())}`);
  const { result: { turn, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, () => speak({ stage, adapter, way, program, room, session, number: 1, conversation: null, milliseconds: 5 * (stage.minute ?? 60_000), expected }));
  return judged(stage.say, { room, turns: [[room, turn]], remarks, secrets, problem, differs: ({ ran }) => ran ? differsFrom(session, way.tools, ran) : [], what: 'A writing session' });
}

/** The same for a play. What a login adds may come only when a talk goes on, so it asks twice in the same talk. */
export async function dryRunForPlaying(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  const whole = newRoom(stage);
  const way = forPlaying(adapter);
  const session: OfPlaying = { program: adapter.name, version, model, effort, turns: 2, director: { instructions: null }, performers: [{ name: 'A', instructions: null }] };
  const told = { director: asMessage(NEUTRAL), 'performer-1': asMessage(NEUTRAL) };
  const program = adapter.find(stage.machine, version);
  const { director: expected } = await measuresFor(stage, adapter, session, told);
  fillRooms(whole, told);
  const room = roomIn(whole, 'director');
  stage.say(`${adapter.name} ${version}, ${model}, ${effort}, as for a play, with the real login. It asks the model twice in one talk: ${JSON.stringify(NEUTRAL.trim())}`);
  const { result: { turns, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async () => {
    const turns: Turn[] = [], remarks: string[] = [];
    for (let number = 1; number <= 2 && turns.every(({ end }) => end === 'done'); number++) {
      mkdirSync(placesOf(room, number).folder);
      if (number > 1) writeFileSync(placesOf(room, number).message, handedOn(NEUTRAL).text);
      const one = await speak({ stage, adapter, way, program, room, session: speakerOf(session, 'director'), number, conversation: turns[0]?.conversation ?? null, milliseconds: 5 * (stage.minute ?? 60_000), expected: expected! });
      turns.push(one.turn);
      remarks.push(...one.remarks);
    }
    return { turns, remarks };
  });
  return judged(stage.say, { room: whole, turns: turns.map(turn => [room, turn]), remarks, secrets, problem, differs: ({ ran }) => ran ? differsFrom(session, way.tools, ran) : [], what: 'A play' });
}

/** The same for a Dramaturg: both ways to the web are open, and the message asks for neither. */
export async function dryRunForResearching(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  const room = newRoom(stage);
  const way = forResearching(adapter);
  const session: OfResearching = { program: adapter.name, version, model, effort, searches: 1, pages: 1 };
  const message = asMessage(NEUTRAL);
  const program = adapter.find(stage.machine, version);
  const expected = await measureOf(stage, adapter, session, message);
  fillRoom(room, filesOf(room, message));
  stage.say(`${adapter.name} ${version}, ${model}, ${effort}, as for a Dramaturg, with the real login. It asks the model once: ${JSON.stringify(NEUTRAL.trim())}`);
  const { result: { turn, remarks, looks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async lent => {
    const web = await openWeb({ searches: 1, pages: 1, secrets: lent });
    try { return { ...await speak({ stage, adapter, way, program, room, session: researcherOf(session, web.url), number: 1, conversation: null, milliseconds: 5 * (stage.minute ?? 60_000), expected }), looks: web.looks.length }; } finally { await web.close(); }
  });
  if (looks) stage.say(`It looked ${looks} times on the web, although nobody asked for it`);
  return judged(stage.say, { room, turns: [[room, turn]], remarks, secrets, problem, differs: ({ ran }) => ran ? differsFrom(session, way.tools, ran) : [], what: 'A research session' });
}

export async function dryRun(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const message = asMessage(NEUTRAL);
  const session: Session = { id: 'D1', program: adapter.name, version, model, effort, minutes: 5, instructions: null, layout: 'texts', message: [] };
  const accepted = { authorization: { session } as never };
  const room = roomOf(stage.machine.rooms, `dry-run-${randomBytes(4).toString('hex')}`);
  refusePlace(room.folder, stage.profile);
  const program = adapter.find(stage.machine, version);
  const expected = await expectation(stage, adapter, session, message);
  makeRoom(room, message.text, null);

  const report: string[] = [];
  const tell = (line: string) => { report.push(line); stage.say(line); };
  tell(`${adapter.name} ${version}, ${model}, ${effort}, with the real login. It asks the model once: ${JSON.stringify(NEUTRAL.trim())}`);
  const before = Date.now();
  const { result: { reading, remarks, sent }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, lent => read(stage, adapter, program, room, session, message, accepted, lent, expected));
  const left = filesWith(secrets, room.folder);
  const wrong = reading.ran ? differences(accepted, reading.ran) : [];
  if (reading.answer) writeFileSync(room.answer, reading.answer);

  if (expected) {
    if (sent) {
      const { more, fewer, from } = apart(expected.around, sent.around);
      const notes = sent.notes.filter(one => !expected.notes.includes(one));
      tell(`Its own notes, which the model doesn't get: ${notes.length ? `with the login there are also ${notes.join(', ')}` : 'the same kinds as without the login'}`);
      const how = more.length || fewer.length ? `${more.length} lines more, ${fewer.length} fewer` : from !== null ? `the same lines in another order, from line ${from + 1} on` : 'the message itself was another one';
      tell(from !== null || !sent.ours ? `What the model got beside the message is NOT the same as without the login: ${how}` : 'What the model got beside the message is the same as without the login, line for line and in the same order');
      for (const line of more) tell(`  more:  ${covered(line)}`);
      for (const line of fewer) tell(`  fewer: ${covered(line)}`);
      if (from !== null && !more.length && !fewer.length) for (const [when, lines] of [['without', expected.around], ['with', sent.around]] as const) tell(`  ${when} the login: ${covered(lines[from])}`);
    } else tell("Its records don't show everything that it sent");
  }
  if (wrong.length) tell(`What ran differs in: ${wrong.join(', ')}`);
  for (const line of [...remarks, ...(problem ? [problem] : [])]) tell(`Look: ${line}`);
  if (left.length) tell(`The login stands in ${left.join(', ')}. Revoke it in the browser, and log in again with khai-plays login`);
  const good = reading.end === 'answered' && !left.length;
  tell(good ? `A reading like this would count. It took ${Math.round((Date.now() - before) / 1000)} seconds.` : `A reading like this would NOT count: ${left.length ? 'the login was left behind' : reading.end}. Start none before that is clear.`);
  tell(`This one never counts. Its room is private and may hold whose login it is: ${room.folder}`);
  writeFileSync(join(room.folder, 'dry-run.txt'), `${report.join('\n')}\n`);
  return good;
}
