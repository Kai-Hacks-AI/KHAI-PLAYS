// One message to an author, from the start of the program to the judgement. A trial and a session take the same way through here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Adapter, ForWriting } from './adapter.ts';
import { Stop, WRITING_TOOLS, type Writing } from './authorization.ts';
import type { Program } from './machine.ts';
import type { Ran } from './record.ts';
import { hashesIn, sha256, type Room } from './room.ts';
import { fewVariables, run } from './run.ts';
import { judge, requestsOf, type Expected } from './sent-in-turns.ts';
import type { Stage } from './session.ts';

export const ENDS = {
  done: 'The author finished.',
  'added later': 'The author finished, and in the meantime the program had added words of its own that the trial doesn\'t have.',
  'not started': 'The program was not started.',
  'time limit': 'The time limit stopped it.',
  stopped: 'Somebody stopped it.',
  'broken off': 'The runner was ended before the author was.',
  'another program': 'What ran was not what the authorization names.',
  'another Skill': 'The author was offered other Skills than ours.',
  'another message': 'The model got something else beside the message than in the trial.',
  error: 'The program ended with an error or without a result.',
} as const;
export type TurnEnd = keyof typeof ENDS;
export type Turn = {
  number: number; began: string | null; milliseconds: number | null; end: TurnEnd; exitCode: number | null; ran: Ran | null;
  /** The number of the conversation. It stays in the room. */
  conversation: string | null;
  /** Hashes: of the message, of everything that was said, of each file in the author's folder afterwards, and of the lines that nobody expected. */
  message: string; said: string | null; work: Record<string, string>; look: string | null;
  /** What the comparison found, without a word of what was sent. */
  told: string;
};

/** The first message lies in the room from the start. Everything else about a message has a folder of its own. */
export function placesOf(room: Room, number: number) {
  const folder = join(room.folder, `turn-${number}`);
  const at = (name: string) => join(folder, name);
  return { folder, message: number === 1 ? room.message : at('message.txt'), said: at('said.jsonl'), errors: at('errors.txt'), answer: at('answer.md'), look: at('look.txt'), turn: at('turn.json') };
}

export function turnsOf(room: Room): Turn[] {
  const all: Turn[] = [];
  for (let number = 1; existsSync(placesOf(room, number).turn); number++) all.push(JSON.parse(readFileSync(placesOf(room, number).turn, 'utf8')));
  return all;
}
export const keep = (room: Room, turn: Turn): void => { writeFileSync(placesOf(room, turn.number).turn, `${JSON.stringify(turn, null, 2)}\n`); };

/** How what ran differs from what was authorized. Before the first request nobody knows the effort. */
export function differsFrom(session: Pick<Writing, 'program' | 'version' | 'model' | 'effort'>, ran: Ran, early = false): string[] {
  const pairs: [string, string, string][] = [
    ['program', session.program, ran.program], ['version', session.version, ran.version], ['model', session.model, ran.model], ['effort', early ? ran.effort : session.effort, ran.effort],
    ['tools', [...WRITING_TOOLS].sort().join(', '), [...ran.tools].sort().join(', ')], ['connectors', '', ran.connectors.join(', ')], ['Skills', '', ran.otherSkills.join(', ')],
  ];
  return pairs.filter(([, wanted, was]) => wanted !== was).map(([what]) => what);
}

export function forWriting(adapter: Adapter): ForWriting {
  if (!adapter.writing) throw new Stop(`${adapter.name} can't hold an author here. A writing session needs Claude Code`);
  return adapter.writing;
}

type Asked = {
  stage: Stage; adapter: Adapter; program: Program; room: Room; session: Pick<Writing, 'program' | 'version' | 'model' | 'effort' | 'skill'>;
  number: number; conversation: string | null; milliseconds: number;
  /** The measure from the trial. Only in a trial itself there is none. */
  expected: Expected | null;
  /** The hash of lines that the Owner has seen and that do no harm. */
  seen?: string | null;
  more?: Record<string, string>;
};

/** The folder of this message is there already, and in it the message. */
export async function speak({ stage, adapter, program, room, session, number, conversation, milliseconds, expected, seen = null, more = {} }: Asked): Promise<{ turn: Turn; remarks: string[] }> {
  const writing = forWriting(adapter);
  const places = placesOf(room, number);
  mkdirSync(places.folder, { recursive: true });
  const ours = Array.from({ length: number }, (_, at) => readFileSync(placesOf(room, at + 1).message, 'utf8'));
  const requests = () => requestsOf(writing.records(room), ours, room.folder);
  let compared = false;
  const done = await run({
    program, words: writing.words(session, conversation), cwd: room.work, env: { ...fewVariables(stage.environment), ...adapter.shutIn(room), ...writing.variables, ...more },
    input: ours.at(-1)!, milliseconds, said: places.said, errors: places.errors, ...(stage.stop ? { stop: stage.stop } : {}),
    // With anything else than allowed it is stopped at once, and not after an hour of writing.
    async watch(line) {
      const greeting = writing.greets(line, session.skill);
      if (greeting) return !differsFrom(session, greeting, true).length;
      if (!expected || compared || !writing.speaks(line)) return true;
      compared = true;
      // The records may come a moment after the words.
      for (let tries = 0; tries < 10; tries++) {
        if (judge(requests(), expected, true).found === 'the same') return true;
        await new Promise(next => { setTimeout(next, 500); });
      }
      return false;
    },
  });

  const said = done.began ? readFileSync(places.said) : null;
  const told = said ? writing.read(said.toString('utf8'), room, session.skill) : null;
  const verdict = expected && said ? judge(requests(), expected) : null;
  let look: string | null = null;
  if (verdict?.lines.length) { const text = `${verdict.lines.join('\n')}\n`; writeFileSync(places.look, text); look = sha256(text); }
  if (told?.answer) writeFileSync(places.answer, told.answer);
  const end = ((): TurnEnd => {
    if (done.end === 'not started' || done.end === 'time limit' || done.end === 'stopped') return done.end;
    if (told?.ran?.otherSkills.length) return 'another Skill';
    if (told?.ran && differsFrom(session, told.ran, told.ran.effort === 'unknown').length) return 'another program';
    if (told?.ran && verdict?.found === 'another') return 'another message';
    if (done.end !== 'ended' || done.exitCode !== 0 || !told?.good || told.ran?.effort !== session.effort || conversation !== null && told.conversation !== conversation) return 'error';
    return verdict?.found === 'added later' && look !== seen ? 'added later' : 'done';
  })();
  return {
    remarks: told?.remarks ?? [],
    turn: {
      number, began: done.began?.toISOString() ?? null, milliseconds: done.milliseconds, end, exitCode: done.exitCode, ran: told?.ran ?? null, conversation: told?.conversation ?? null,
      message: sha256(ours.at(-1)!), said: said?.length ? sha256(said) : null, work: hashesIn(room.work), look, told: verdict ? verdict.problems.join('; ') || 'as in the trial' : 'not compared',
    },
  };
}
