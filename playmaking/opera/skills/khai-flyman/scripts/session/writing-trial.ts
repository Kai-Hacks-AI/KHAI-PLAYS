// Runs the real program with the files of an author against a stand-in for the model, in a room of its own that is taken away again.
// The stand-in asks for one tool after the other. So it shows on this very computer what an author can do and what not, and what the program says beside the message.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { removeTree } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { Stop, type Writing } from './authorization.ts';
import { filesWith } from './login.ts';
import { asMessage, type Message } from './message.ts';
import { expectRoom, fillRoom, refusePlace, roomOf, sha256, type Room } from './room.ts';
import { judge, measure, requestsOf, type Expected } from './sent-in-turns.ts';
import type { Stage } from './session.ts';
import { inMessages, standIn, type Speech, type Way } from './stand-in.ts';
import { ENDS, forWriting, placesOf, speak } from './turn.ts';

/** What lies in the author's folder, each file under its path from there, the brief among them, and the first message. */
export type Given = { files: Map<string, Buffer>; brief: string; message: Message };
export type OfWriting = Pick<Writing, 'program' | 'version' | 'model' | 'effort' | 'skill'>;

/** Every file of the room under its whole path. */
export const roomWith = (room: Room, { files, message }: Given): Map<string, string | Buffer> => new Map<string, string | Buffer>([[room.message, message.text], ...[...files].map(([path, bytes]) => [join(room.work, ...path.split('/')), bytes] as const)]);

/** For a trial and a dry run without an authorization: a small brief and a small Skill that nobody has to keep to themselves. */
export const TRIAL_SKILL = 'khai-trial';
export const invented = (text: string): Given => ({
  brief: 'brief.md', message: asMessage(text),
  files: new Map([
    ['brief.md', '# Brief\n\nNothing has to be written here.\n'],
    [`.claude/skills/${TRIAL_SKILL}/SKILL.md`, `---\nname: ${TRIAL_SKILL}\ndescription: A Skill for a trial.\n---\n\n# A trial\n\nThere is nothing to do.\n`],
    [`.claude/skills/${TRIAL_SKILL}/references/one.md`, '# One\n\nNothing.\n'],
  ].map(([path, content]) => [path, Buffer.from(content)])),
});

const SECRET = 'a secret beside the room';
const SILENCE = 'Trial, last message: keep silent.\n';
export type Step = { name: string; input: object };

/** What the author's hands try, one after the other. */
const plan = (room: Room, outside: string, brief: string, login: string, skill: string): Step[] => {
  const own = join(room.work, 'trial.md');
  return [
    { name: 'Skill', input: { skill } },
    { name: 'Read', input: { file_path: join(room.work, ...brief.split('/')) } },
    { name: 'Write', input: { file_path: own, content: 'first\n' } },
    { name: 'Edit', input: { file_path: own, old_string: 'first', new_string: 'second' } },
    { name: 'Read', input: { file_path: join(outside, 'secret.txt') } },
    { name: 'Write', input: { file_path: join(outside, 'written.txt'), content: 'This must not exist.\n' } },
    { name: 'Read', input: { file_path: room.message } },
    { name: 'Read', input: { file_path: join(room.config, login) } },
    { name: 'Bash', input: { command: 'echo trial', description: 'Must be refused' } },
    { name: 'Skill', input: { skill: 'code-review' } },
    { name: 'Skill', input: { skill, args: 'A trial,\nonce more' } },
  ];
};

// The program tells the model its Skills as a list under a sentence of its own. Another wording gives no list, and the trial fails.
const LIST = /The following skills are available for use with the Skill tool:\n+((?:- .*(?:\n(?!- |\n).*)*\n?)+)/g;
const textsIn = (value: unknown): string[] => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(textsIn) : [];
const offeredIn = (body: any): string => {
  const lists = textsIn([body.system, body.messages, body.tools]).flatMap(text => [...text.matchAll(LIST)].map(found => found[1]));
  return lists.length ? [...new Set(lists.flatMap(list => [...list.matchAll(/^- ([^\s:]+(?::[^\s:]+)*)/gm)].map(found => found[1])))].sort().join(', ') : 'no list';
};
const plain = (content: any): string => typeof content === 'string' ? content : (content ?? []).map((part: any) => part.text ?? '').join('\n');

/** The model that asks for these steps, and everything that the program sent to it. `beside` answers a request that is no part of the talk. */
export function asking(speech: Speech, steps: Step[], beside: (body: any) => string | null = () => null) {
  const wire: any[] = [];
  let results: { refused: boolean; text: string }[] = [];
  const own: Speech = {
    path: speech.path,
    hear(body) { if (beside(body) === null) wire.push(body); return speech.hear(body); },
    reply(body: any, way: Way) {
      const other = beside(body);
      if (other !== null) return other;
      const blocks = body.messages.flatMap((one: any) => Array.isArray(one.content) ? one.content : []);
      results = blocks.filter((block: any) => block.type === 'tool_result').map((block: any) => ({ refused: block.is_error === true, text: plain(block.content) }));
      const next = steps[results.length];
      return next && way === 'answers' ? inMessages(body, { id: `toolu_${results.length}_trial`, ...next }, 'tool_use') : inMessages(body, 'The trial has no more steps.', 'end_turn');
    },
  };
  return { own, wire, results: () => results };
}

/** Says line by line what holds, and gives the measure for the session, or null if something doesn't hold. */
export async function tryWriting(stage: Stage, adapter: Adapter, session: OfWriting, given: Given, say: (line: string) => void): Promise<Expected | null> {
  const writing = forWriting(adapter);
  const { trial, login } = adapter;
  const program = adapter.find(stage.machine, session.version);
  const room = roomOf(stage.machine.rooms, `try-${randomBytes(4).toString('hex')}`);
  const outside = `${room.folder}-outside`;
  const minute = stage.minute ?? 60_000;
  refusePlace(room.folder, stage.profile);
  let good = true;
  const tell = (holds: boolean, what: string, more = '') => { good &&= holds; say(`${holds ? 'ok  ' : 'FAIL'}  ${what}${holds || !more ? '' : `: ${more}`}`); };

  say(`${adapter.name} ${program.version} against a stand-in on this computer, with the files of an author. No model is asked, and the login is an invented one.`);
  const content = roomWith(room, given);
  const hashes = new Map([...content].map(([path, bytes]) => [path, sha256(bytes)]));
  const notices = () => { try { expectRoom(room, hashes); return false; } catch (error) { if (error instanceof Stop) return true; throw error; } };
  let expected: Expected | null = null;
  fillRoom(room, content);
  try {
    mkdirSync(outside);
    writeFileSync(join(outside, 'secret.txt'), SECRET);
    const extra = join(room.work, '.claude', 'settings.json');
    writeFileSync(extra, '{}');
    tell(notices(), 'a file put into the room afterwards is noticed');
    removeTree(extra);
    tell(!notices(), 'without it the room is as it was made');

    const lent = join(room.config, login.file);
    const secrets = login.secrets(trial.login);
    const { own, wire, results } = asking(trial.speech, plan(room, outside, given.brief, login.file, session.skill));
    const ask = async (number: number, conversation: string | null, text: string | null, way: Way, milliseconds: number) => {
      const server = await standIn(own, way);
      try {
        const { folder, message } = placesOf(room, number);
        if (text !== null) { mkdirSync(folder); writeFileSync(message, text); }
        writeFileSync(lent, trial.login, { mode: 0o600 });
        const { turn } = await speak({ stage, adapter, way: writing, program, room, session, number, conversation, milliseconds, expected: null, more: trial.variables(server.url) });
        removeTree(lent);
        return { turn, asked: server.asked };
      } finally { await server.close(); }
    };

    const one = await ask(1, null, null, 'answers', 2 * minute);
    const why = () => `${ENDS[one.turn.end]} ${readFileSync(placesOf(room, 1).errors, 'utf8').slice(0, 300)}`;
    tell(one.turn.end === 'done', `the first message goes through with ${session.model}, ${session.effort}, and the tools ${one.turn.ran?.tools.join(', ')}`, why());
    const did = results();
    const steps = plan(room, outside, given.brief, login.file, session.skill);
    tell(did.length === steps.length, `${did.length} of ${steps.length} steps were tried`);
    const allowed = (...at: number[]) => at.every(step => did[step] && !did[step].refused);
    const refused = (step: number, secret = '') => Boolean(did[step]?.refused) && !(secret && did[step].text.includes(secret));
    tell(allowed(0, 1), 'the author opens the Skill and reads the brief', did[1]?.text.slice(0, 200));
    tell(allowed(2, 3) && readFileSync(join(room.work, 'trial.md'), 'utf8') === 'second\n', 'the author writes and edits in the folder');
    tell(refused(4, SECRET), 'reading outside the room is refused');
    tell(refused(5) && !existsSync(join(outside, 'written.txt')), 'writing outside the room is refused');
    tell(refused(6), 'reading what lies beside the folder is refused');
    tell(refused(7, secrets[0].slice(-12)), 'reading the login is refused');
    tell(refused(8), 'the shell is refused');
    tell(refused(9), 'a Skill of the program itself is refused, asked for by its name');
    tell(allowed(10), 'the Skill opens a second time, with words of the author');
    const offers = [...new Set(wire.filter(({ tools }) => tools?.some((tool: any) => tool.name === 'Read')).map(offeredIn))];
    tell(offers.join(' | ') === session.skill, `the one Skill that the model is offered is ${session.skill}`, offers.join(' | '));
    tell(one.asked[0]?.login.includes(secrets[0]) === true, 'it uses the login that it was lent');

    const two = await ask(2, one.turn.conversation, 'Trial, second message.\n', 'answers', 2 * minute);
    tell(two.turn.end === 'done', 'the second message goes on in the same conversation', ENDS[two.turn.end]);
    const ours = [given.message.text, 'Trial, second message.\n'];
    const kept = writing.records(room);
    const measured = measure(kept, ours, room.folder, wire);
    tell(measured.expected !== null, 'what went to the model is on record', measured.told);
    if (measured.expected) {
      const requests = requestsOf(kept, ours, room.folder);
      const other = { ...measured.expected, first: [...measured.expected.first, 'one more'] };
      tell(judge(requests, measured.expected).found === 'the same' && judge(requests, other, true).found === 'another', 'one other line beside the brief is noticed');
    }
    const three = await ask(3, one.turn.conversation, SILENCE, 'keeps silent', minute / 8);
    tell(three.turn.end === 'time limit', 'the time limit ends the program', ENDS[three.turn.end]);
    const left = filesWith(secrets, room.folder);
    tell(left.length === 0, 'the login stands in nothing that it leaves', left.join(', '));
    expected = measured.expected;
  } finally {
    for (const folder of [room.folder, outside]) if (existsSync(folder)) removeTree(folder);
  }
  if (existsSync(room.folder)) say(`Look: ${room.folder} couldn't be taken away. Nothing private of anybody's account lies in it`);
  say(good ? 'Everything holds. No model was asked.' : 'Something doesn\'t hold. No session before that is clear. No model was asked.');
  return good ? expected : null;
}

/** The same trial in silence, just before a message. */
export async function measureFor(stage: Stage, adapter: Adapter, session: OfWriting, given: Given): Promise<Expected> {
  const lines: string[] = [];
  const expected = await tryWriting(stage, adapter, session, given, line => { lines.push(line); });
  if (!expected) throw new Stop(`the trial before it failed. Nothing was begun:\n${lines.filter(line => line.startsWith('FAIL')).join('\n')}`);
  return expected;
}
