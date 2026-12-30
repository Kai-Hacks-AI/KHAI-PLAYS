// What the runner asks of each program. An adapter only answers: it never decides whether a reading counts, and it can't loosen a rule.
import type { Session } from './authorization.ts';
import type { Machine, Program } from './machine.ts';
import type { End, Ran } from './record.ts';
import type { Room } from './room.ts';
import type { Sent } from './sent.ts';
import type { Speech } from './stand-in.ts';

export type LoginKind = {
  /** The file in which the program keeps its login, in its own folder. */
  file: string;
  /** What must be found nowhere afterwards. Stops when it is no login of a subscription. */
  secrets(text: string): string[];
  /** Variables that would bill by use or lead to another provider. */
  refused: string[];
  /** How the program is asked to log in, in the browser. */
  words: string[];
  /** When it runs out and has to be renewed, in milliseconds, or null if the file doesn't say. */
  runsOut?(text: string): number | null;
};

/** What a program needs for more than one message in the same conversation. */
export type Talking = {
  /** The tools that it has there, and no other. */
  tools: string[];
  /** How it is started. `conversation` is the number of the one that goes on, or null for a new one. */
  words(session: Pick<Session, 'model' | 'effort'> & Partial<Pick<Session, 'instructions'>> & { /** The door to the web, if this session has one. */ web?: string }, conversation: string | null, room: Room): string[];
  /** Beside what shuts it in: it keeps no memory. */
  variables: Record<string, string>;
  /** What a line says of the program itself, before it asks the model, or null for any other line. `skill` is the one that was offered, or null if there is none. */
  greets(line: string, skill: string | null): Ran | null;
  /** Whether this line holds the first words of the model. Then the first request is on record. */
  speaks(line: string): boolean;
  /** Its own records of what it sent, as far as they are written. */
  records(room: Room): Record<string, any>[];
  /** What really ran, the conversation, and whether the message ended well as far as the program tells. */
  read(output: string, room: Room, skill: string | null): { answer: string; ran: Ran | null; conversation: string | null; good: boolean; remarks: string[] };
};

export type Adapter = {
  name: Session['program'];
  /** Exactly this version, the real program, and no settings of an administrator. */
  find(machine: Machine, version: string): Program;
  /** Its home, its settings and its temporary files, all in the room. */
  shutIn(room: Room): Record<string, string>;
  /** How it is started: without tools, and with the opening text of the room if the session names one. */
  words(session: Pick<Session, 'model' | 'effort' | 'instructions'>, room: Room): string[];
  login: LoginKind;
  /** The answer, what really ran, and how it ended as far as the program tells. */
  read(output: string, room: Room, message: string, opening: string | null): { answer: string; ran: Ran | null; end: End; remarks: string[]; /** What the program sent, by its own records, or null if they don't show all of it. Only from a program with `showsRequest`. */ sent?: Sent | null };
  /** Its records show each request whole. Then the runner tries it with a stand-in first, and what stands around the message has to be the same in the reading. */
  showsRequest?: boolean;
  /** Only a program that can hold an author: tools that reach only the one folder, and one Skill. */
  writing?: Talking;
  /** Only a program that can play in turns: no tools and no Skill. */
  playing?: Talking;
  /** Only a program that can research: a search that asks the runner first, the runner's tool to open a page, and nothing else. */
  researching?: Talking;
  /** Why this program would take the message for more than text, or null. */
  refuses(message: string): string | null;
  /** For its own login: the program keeps it in this folder. */
  keepIn(store: string): Record<string, string>;
  /** For a trial only: a model, an invented login, and what leads the program to a stand-in on this computer. */
  trial: { model: string; login: string; speech: Speech; variables(url: string): Record<string, string>; words?(url: string): string[] };
  /** Every installed version. */
  installed(machine: Machine): string[];
};
