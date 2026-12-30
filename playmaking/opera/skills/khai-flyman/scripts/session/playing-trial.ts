// Plays the whole play with a stand-in in place of the model, in rooms that are taken away again. So it shows on this very computer that they hear nothing but each other,
// and what the program says beside the messages in every turn. That is the measure for the play itself.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { removeTree } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { castOf, nameOf, partsOf, Stop, type Part, type Playing } from './authorization.ts';
import { gathered } from './addressed.ts';
import { filesWith } from './login.ts';
import { handedOn, type Message } from './message.ts';
import { closeToOthers, fillRoom, refusePlace, roomOf, type Room } from './room.ts';
import { judge, measure, requestsOf, type Expected } from './sent-in-turns.ts';
import type { Stage } from './session.ts';
import { ANSWER, standIn, TRACE, type Speech, type Way } from './stand-in.ts';
import { ENDS, forPlaying, placesOf, speak } from './turn.ts';

export type OfPlaying = Pick<Playing, 'program' | 'version' | 'model' | 'effort' | 'turns'> & { director: Pick<Playing['director'], 'instructions'>; performers: Pick<Playing['performers'][number], 'name' | 'instructions'>[] };
/** What each of them hears first, a performer without the first scene. */
export type Told = Partial<Record<Part, Message>>;
export type Measures = Partial<Record<Part, Expected>>;
/** With one performer everything goes from the one to the other as it is. With several it has names over it. */
export const answersFor = (answers: [name: string, words: string][], { performers }: Pick<OfPlaying, 'performers'>): string => performers.length === 1 ? answers[0][1] : gathered(answers);

export const roomIn = (whole: Room, part: Part): Room => roomOf(whole.folder, part, whole.folder);
export const partsIn = (told: Told) => Object.keys(told) as Part[];
export const speakerOf = ({ program, version, model, effort, ...play }: OfPlaying, part: Part) => ({ program, version, model, effort, instructions: castOf<{ instructions: Playing['director']['instructions'] }>(play, part).instructions, skill: null });

/** One room for each, in one folder. None of them has a tool, so none can look into another's. */
export function fillRooms(whole: Room, told: Told): void {
  if (existsSync(whole.folder)) throw new Stop(`${whole.folder} exists already. If no session has begun there, take it away yourself and run setup again`);
  try {
    mkdirSync(whole.folder, { recursive: true });
    closeToOthers(whole.folder);
    for (const part of partsIn(told)) { const room = roomIn(whole, part); fillRoom(room, filesOf(room, told[part]!)); }
  } catch (error) { removeTree(whole.folder); throw error; }
}
export const filesOf = (room: Room, { text, opening }: Message) => new Map<string, string>([[room.message, text], ...(opening === null ? [] : [[room.opening, opening] as const])]);

/** Says line by line what holds, and gives the measure for each of them, or null if something doesn't hold. */
export async function tryPlaying(stage: Stage, adapter: Adapter, session: OfPlaying, told: Told, say: (line: string) => void): Promise<Measures | null> {
  const way = forPlaying(adapter);
  const { trial, login } = adapter;
  const program = adapter.find(stage.machine, session.version);
  const whole = roomOf(stage.machine.rooms, `try-${randomBytes(4).toString('hex')}`);
  const minute = stage.minute ?? 60_000;
  refusePlace(whole.folder, stage.profile);
  let good = true;
  const tell = (holds: boolean, what: string, more = '') => { good &&= holds; say(`${holds ? 'ok  ' : 'FAIL'}  ${what}${holds || !more ? '' : `: ${more}`}`); };
  say(`${adapter.name} ${program.version} against a stand-in on this computer, ${session.turns} turns with the Director and ${session.performers.length === 1 ? 'one performer' : `${session.performers.length} performers`}. No model is asked, and the login is an invented one.`);

  const secrets = login.secrets(trial.login);
  const measures: Measures = {};
  const parts = partsOf(session);
  fillRooms(whole, told);
  const wire = Object.fromEntries(parts.map(part => [part, []])) as unknown as Record<Part, any[]>;
  const conversation: Partial<Record<Part, string | null>> = {};
  const fromAll = answersFor(session.performers.map(({ name }) => [name, ANSWER]), session);
  const ask = async (part: Part, number: number, text: string, how: Way, milliseconds: number) => {
    const speech: Speech = { ...trial.speech, hear(body) { wire[part].push(body); return trial.speech.hear(body); } };
    const server = await standIn(speech, how);
    const room = roomIn(whole, part);
    const lent = join(room.config, login.file);
    try {
      mkdirSync(placesOf(room, number).folder);
      writeFileSync(placesOf(room, number).message, text);
      writeFileSync(lent, trial.login, { mode: 0o600 });
      const { turn } = await speak({ stage, adapter, way, program, room, session: speakerOf(session, part), number, conversation: conversation[part] ?? null, milliseconds, expected: null, more: trial.variables(server.url) });
      return { turn, asked: server.asked, answer: existsSync(placesOf(room, number).answer) ? readFileSync(placesOf(room, number).answer, 'utf8') : '' };
    } finally { removeTree(lent); await server.close(); }
  };

  try {
    for (const part of parts) {
      const who = nameOf(session, part);
      const room = roomIn(whole, part);
      const first = told[part]!;
      const ours: string[] = [];
      let problem = '';
      let last: Awaited<ReturnType<typeof ask>> | undefined;
      for (let number = 1; number <= session.turns && !problem; number++) {
        // The other one says what the stand-in says.
        ours.push(part === 'director' ? number > 1 ? handedOn(fromAll).text : first.text : handedOn(ANSWER, number > 1 ? null : first).text);
        last = await ask(part, number, ours.at(-1)!, 'answers', 2 * minute);
        conversation[part] ??= last.turn.conversation;
        if (last.turn.end !== 'done' || last.answer !== ANSWER) problem = `turn ${number}. ${ENDS[last.turn.end]} ${readFileSync(placesOf(room, number).errors, 'utf8').slice(0, 300)}`;
      }
      tell(!problem, `${who} is played ${session.turns} times in one talk, with ${session.model}, ${session.effort}`, problem);
      const heard = last?.asked.at(-1);
      tell(heard?.texts.length === ours.length && ours.every((text, at) => heard.texts[at] === text) && heard.added === 0, `every message to ${who} arrives sign for sign, and nothing is added in your name`);
      tell(heard?.tools.length === 0, `${who} is offered no tool`, heard?.tools.join(', '));
      tell(heard?.login.includes(secrets[0]) === true, `${who} uses the login that was lent`);
      const opening = first.opening;
      if (opening !== null) tell(heard?.opening === opening, `our opening text stands before ${who}, also in the last turn`, heard?.opening.slice(0, 80));
      const kept = way.records(room);
      const measured = measure(kept, ours, whole.folder, wire[part]);
      tell(measured.expected !== null, `what went to ${who} is on record`, measured.told);
      if (measured.expected) {
        measures[part] = measured.expected;
        tell(judge(requestsOf(kept, ours, whole.folder), { ...measured.expected, first: [...measured.expected.first, 'one more'] }, true).found === 'another', `one other line beside a message to ${who} is noticed`);
      }
    }
    const next = session.turns + 1;
    // Only a talk that went well can go on.
    if (good) {
      const tool = await ask('director', next, handedOn(ANSWER).text, 'asks for a tool', 2 * minute);
      tell(tool.turn.end !== 'done' && !existsSync(join(roomIn(whole, 'director').work, TRACE)), 'a tool that the model asks for is not used, and the turn doesn\'t count', ENDS[tool.turn.end]);
      const silent = await ask('performer-1', next, handedOn(ANSWER).text, 'keeps silent', minute / 8);
      tell(silent.turn.end === 'time limit', 'the time limit ends the program', ENDS[silent.turn.end]);
    }
    tell(parts.every(part => readdirSync(roomIn(whole, part).work).length === 0), 'the folders in which they run stay empty');
    const left = filesWith(secrets, whole.folder);
    tell(left.length === 0, 'the login stands in nothing that it leaves', left.join(', '));
  } finally { removeTree(whole.folder); }
  if (existsSync(whole.folder)) say(`Look: ${whole.folder} couldn't be taken away. Nothing private of anybody's account lies in it`);
  say(good ? 'Everything holds. No model was asked.' : 'Something doesn\'t hold. No play before that is clear. No model was asked.');
  return good && parts.every(part => measures[part]) ? measures : null;
}

/** The same trial in silence, just before the play. */
export async function measuresFor(stage: Stage, adapter: Adapter, session: OfPlaying, told: Told): Promise<Measures> {
  const lines: string[] = [];
  const measures = await tryPlaying(stage, adapter, session, told, line => { lines.push(line); });
  if (!measures) throw new Stop(`the trial before it failed. Nothing was begun:\n${lines.filter(line => line.startsWith('FAIL')).join('\n')}`);
  return measures;
}
