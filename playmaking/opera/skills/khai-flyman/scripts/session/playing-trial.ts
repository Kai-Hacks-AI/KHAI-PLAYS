// Plays the whole play with a stand-in in place of the model, in rooms that are taken away again. So it shows on this very computer that the two hear nothing but each other,
// and what the program says beside the messages in every turn. That is the measure for the play itself.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { removeTree } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { PARTS, Stop, type Part, type Playing } from './authorization.ts';
import { filesWith } from './login.ts';
import { handedOn, type Message } from './message.ts';
import { closeToOthers, fillRoom, refusePlace, roomOf, type Room } from './room.ts';
import { judge, measure, requestsOf, type Expected } from './sent-in-turns.ts';
import type { Stage } from './session.ts';
import { ANSWER, standIn, TRACE, type Speech, type Way } from './stand-in.ts';
import { ENDS, forPlaying, placesOf, speak } from './turn.ts';

export type OfPlaying = Pick<Playing, 'program' | 'version' | 'model' | 'effort' | 'turns'> & Record<Part, Pick<Playing[Part], 'instructions'>>;
/** What each of the two hears first, the performer without the first scene. */
export type Told = Record<Part, Message>;
export type Measures = Record<Part, Expected>;

export const roomsOf = (whole: Room): Record<Part, Room> => ({ director: roomOf(whole.folder, 'director', whole.folder), performer: roomOf(whole.folder, 'performer', whole.folder) });
export const speakerOf = ({ program, version, model, effort, ...parts }: OfPlaying, part: Part) => ({ program, version, model, effort, instructions: parts[part].instructions, skill: null });

/** Two rooms in one folder. Neither of the two has a tool, so none can look into the other's. */
export function fillRooms(whole: Room, told: Told): void {
  if (existsSync(whole.folder)) throw new Stop(`${whole.folder} exists already. If no session has begun there, take it away yourself and run setup again`);
  try {
    mkdirSync(whole.folder, { recursive: true });
    closeToOthers(whole.folder);
    for (const part of PARTS) { const room = roomsOf(whole)[part]; fillRoom(room, filesOf(room, told[part])); }
  } catch (error) { removeTree(whole.folder); throw error; }
}
export const filesOf = (room: Room, { text, opening }: Message) => new Map<string, string>([[room.message, text], ...(opening === null ? [] : [[room.opening, opening] as const])]);

/** Says line by line what holds, and gives the measure for each of the two, or null if something doesn't hold. */
export async function tryPlaying(stage: Stage, adapter: Adapter, session: OfPlaying, told: Told, say: (line: string) => void): Promise<Measures | null> {
  const way = forPlaying(adapter);
  const { trial, login } = adapter;
  const program = adapter.find(stage.machine, session.version);
  const whole = roomOf(stage.machine.rooms, `try-${randomBytes(4).toString('hex')}`);
  const minute = stage.minute ?? 60_000;
  refusePlace(whole.folder, stage.profile);
  let good = true;
  const tell = (holds: boolean, what: string, more = '') => { good &&= holds; say(`${holds ? 'ok  ' : 'FAIL'}  ${what}${holds || !more ? '' : `: ${more}`}`); };
  say(`${adapter.name} ${program.version} against a stand-in on this computer, ${session.turns} turns with two parts. No model is asked, and the login is an invented one.`);

  const secrets = login.secrets(trial.login);
  const measures: Partial<Measures> = {};
  fillRooms(whole, told);
  const rooms = roomsOf(whole);
  const wire: Record<Part, any[]> = { director: [], performer: [] };
  const conversation: Record<Part, string | null> = { director: null, performer: null };
  const ask = async (part: Part, number: number, text: string, how: Way, milliseconds: number) => {
    const speech: Speech = { ...trial.speech, hear(body) { wire[part].push(body); return trial.speech.hear(body); } };
    const server = await standIn(speech, how);
    const room = rooms[part];
    const lent = join(room.config, login.file);
    try {
      mkdirSync(placesOf(room, number).folder);
      writeFileSync(placesOf(room, number).message, text);
      writeFileSync(lent, trial.login, { mode: 0o600 });
      const { turn } = await speak({ stage, adapter, way, program, room, session: speakerOf(session, part), number, conversation: conversation[part], milliseconds, expected: null, more: trial.variables(server.url) });
      return { turn, asked: server.asked, answer: existsSync(placesOf(room, number).answer) ? readFileSync(placesOf(room, number).answer, 'utf8') : '' };
    } finally { removeTree(lent); await server.close(); }
  };

  try {
    for (const part of PARTS) {
      const ours: string[] = [];
      let problem = '';
      let last: Awaited<ReturnType<typeof ask>> | undefined;
      for (let number = 1; number <= session.turns && !problem; number++) {
        // The other one says what the stand-in says.
        ours.push(number > 1 ? handedOn(ANSWER).text : part === 'director' ? told.director.text : handedOn(ANSWER, told.performer).text);
        last = await ask(part, number, ours.at(-1)!, 'answers', 2 * minute);
        conversation[part] ??= last.turn.conversation;
        if (last.turn.end !== 'done' || last.answer !== ANSWER) problem = `turn ${number}. ${ENDS[last.turn.end]} ${readFileSync(placesOf(rooms[part], number).errors, 'utf8').slice(0, 300)}`;
      }
      tell(!problem, `the ${part} is played ${session.turns} times in one talk, with ${session.model}, ${session.effort}`, problem);
      const heard = last?.asked.at(-1);
      tell(heard?.texts.length === ours.length && ours.every((text, at) => heard.texts[at] === text) && heard.added === 0, `every message to the ${part} arrives sign for sign, and nothing is added in your name`);
      tell(heard?.tools.length === 0, `the ${part} is offered no tool`, heard?.tools.join(', '));
      tell(heard?.login.includes(secrets[0]) === true, `the ${part} uses the login that was lent`);
      const opening = told[part].opening;
      if (opening !== null) tell(heard?.opening === opening, `our opening text stands before the ${part}, also in the last turn`, heard?.opening.slice(0, 80));
      const kept = way.records(rooms[part]);
      const measured = measure(kept, ours, whole.folder, wire[part]);
      tell(measured.expected !== null, `what went to the ${part} is on record`, measured.told);
      if (measured.expected) {
        measures[part] = measured.expected;
        tell(judge(requestsOf(kept, ours, whole.folder), { ...measured.expected, first: [...measured.expected.first, 'one more'] }, true).found === 'another', `one other line beside a message to the ${part} is noticed`);
      }
    }
    const next = session.turns + 1;
    // Only a talk that went well can go on.
    if (good) {
      const tool = await ask('director', next, handedOn(ANSWER).text, 'asks for a tool', 2 * minute);
      tell(tool.turn.end !== 'done' && !existsSync(join(rooms.director.work, TRACE)), 'a tool that the model asks for is not used, and the turn doesn\'t count', ENDS[tool.turn.end]);
      const silent = await ask('performer', next, handedOn(ANSWER).text, 'keeps silent', minute / 8);
      tell(silent.turn.end === 'time limit', 'the time limit ends the program', ENDS[silent.turn.end]);
    }
    tell(PARTS.every(part => readdirSync(rooms[part].work).length === 0), 'the folders in which the two run stay empty');
    const left = filesWith(secrets, whole.folder);
    tell(left.length === 0, 'the login stands in nothing that it leaves', left.join(', '));
  } finally { removeTree(whole.folder); }
  if (existsSync(whole.folder)) say(`Look: ${whole.folder} couldn't be taken away. Nothing private of anybody's account lies in it`);
  say(good ? 'Everything holds. No model was asked.' : 'Something doesn\'t hold. No play before that is clear. No model was asked.');
  return good && measures.director && measures.performer ? { director: measures.director, performer: measures.performer } : null;
}

/** The same trial in silence, just before the play. */
export async function measuresFor(stage: Stage, adapter: Adapter, session: OfPlaying, told: Told): Promise<Measures> {
  const lines: string[] = [];
  const measures = await tryPlaying(stage, adapter, session, told, line => { lines.push(line); });
  if (!measures) throw new Stop(`the trial before it failed. Nothing was begun:\n${lines.filter(line => line.startsWith('FAIL')).join('\n')}`);
  return measures;
}
