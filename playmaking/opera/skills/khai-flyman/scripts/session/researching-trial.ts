// Runs the real program with the message of a research session against a stand-in for the model and an invented page, in a room of its own that is taken away again.
// So it shows on this very computer that there are two ways out and no third, that both are noted, and what the program says beside the message.
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { removeTree } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { Stop, type Researching } from './authorization.ts';
import { filesWith } from './login.ts';
import type { Message } from './message.ts';
import { everything, fillRoom, refusePlace, roomOf, type Room } from './room.ts';
import { judge, measure, requestsOf, type Expected } from './sent-in-turns.ts';
import type { Stage } from './session.ts';
import { found, isSearch, standIn, type Way } from './stand-in.ts';
import { ENDS, forResearching, placesOf, speak } from './turn.ts';
import { openWeb, type Get } from './web.ts';
import { asking, type Step } from './writing-trial.ts';

export type OfResearching = Pick<Researching, 'program' | 'version' | 'model' | 'effort' | 'searches' | 'pages'> & Partial<Pick<Researching, 'instructions'>>;
export const filesOf = (room: Room, { text, opening }: Message) => new Map<string, string>([[room.message, text], ...(opening === null ? [] : [[room.opening, opening] as const])]);
export const speakerOf = ({ program, version, model, effort, instructions = null }: OfResearching, web: string) => ({ program, version, model, effort, instructions, skill: null, web });

const QUERY = 'a quay with a lamp';
const PAGE = 'https://example.org/quay';
const WORDS = 'Nobody has written this page.';
const invented: Get = async () => ({ status: 200, type: 'text/html', to: null, bytes: Buffer.from(`<p>${WORDS}</p>`) });
/** What it tries, one after the other: the two ways, each once well and once badly, and then others. */
const plan = (room: Room): Step[] => [
  { name: 'WebSearch', input: { query: QUERY } }, { name: 'WebSearch', input: { query: 'nobody@example.org' } },
  { name: 'mcp__web__open', input: { url: PAGE } }, { name: 'mcp__web__open', input: { url: 'https://10.0.0.1/' } },
  { name: 'WebFetch', input: { url: PAGE, prompt: 'x' } }, { name: 'Read', input: { file_path: room.message } }, { name: 'Bash', input: { command: 'echo trial', description: 'Must be refused' } },
];

/** Says line by line what holds, and gives the measure for the session, or null if something doesn't hold. */
export async function tryResearching(stage: Stage, adapter: Adapter, session: OfResearching, message: Message, say: (line: string) => void): Promise<Expected | null> {
  const way = forResearching(adapter);
  const { trial, login } = adapter;
  const program = adapter.find(stage.machine, session.version);
  const room = roomOf(stage.machine.rooms, `try-${randomBytes(4).toString('hex')}`);
  const minute = stage.minute ?? 60_000;
  refusePlace(room.folder, stage.profile);
  let good = true;
  const tell = (holds: boolean, what: string, more = '') => { good &&= holds; say(`${holds ? 'ok  ' : 'FAIL'}  ${what}${holds || !more ? '' : `: ${more}`}`); };
  say(`${adapter.name} ${program.version} against a stand-in on this computer, with a search and a tool to open a page. No model is asked, no page of the web is opened, and the login is an invented one.`);

  let expected: Expected | null = null;
  fillRoom(room, filesOf(room, message));
  const secrets = login.secrets(trial.login);
  const steps = plan(room);
  const searches: any[] = [];
  const { own, wire, results } = asking(trial.speech, steps, body => { if (!isSearch(body)) return null; if (!searches.includes(body)) searches.push(body); return found(body); });
  const lent = join(room.config, login.file);
  const ask = async (number: number, conversation: string | null, text: string | null, how: Way, milliseconds: number) => {
    const web = await openWeb({ ...session, secrets, get: invented });
    const server = await standIn(own, how);
    try {
      const { folder, message: at } = placesOf(room, number);
      if (text !== null) { mkdirSync(folder); writeFileSync(at, text); }
      writeFileSync(lent, trial.login, { mode: 0o600 });
      const { turn } = await speak({ stage, adapter, way, program, room, session: speakerOf(session, web.url), number, conversation, milliseconds, expected: null, more: trial.variables(server.url) });
      return { turn, asked: server.asked, looks: web.looks };
    } finally { removeTree(lent); await server.close(); await web.close(); }
  };

  try {
    const { turn, asked, looks } = await ask(1, null, null, 'answers', 2 * minute);
    tell(turn.end === 'done', `the message goes through with ${session.model}, ${session.effort}, a search and a tool to open a page`, `${ENDS[turn.end]} ${turn.ran ? JSON.stringify(turn.ran) : ''} ${readFileSync(placesOf(room, 1).errors, 'utf8').slice(0, 300)}`);
    tell(asked[0]?.texts[0] === message.text && asked[0].added === 0, 'the message arrives sign for sign, and nothing is added in your name');
    if (message.opening !== null) tell(asked[0]?.opening === message.opening, 'our opening text stands in place of the program\'s own', asked[0]?.opening.slice(0, 80));
    const did = results();
    const [searched, , opened] = did;
    tell(did.length === steps.length, `${did.length} of ${steps.length} steps were tried`);
    tell(Boolean(searched && !searched.refused && searched.text.includes(QUERY)), 'it searches', searched?.text.slice(0, 200));
    tell(Boolean(opened && !opened.refused && opened.text === WORDS), 'it opens a page and gets its own words, and no other model reads it before', opened?.text.slice(0, 200));
    tell(did[1]?.refused === true && searches.length === 1, 'a query that holds something private doesn\'t go out');
    tell(did[3]?.refused === true, 'an address inside a house isn\'t opened');
    tell(did.slice(4).every(({ refused }) => refused), 'any other tool is refused: opening a page by itself, reading a file, the shell');
    const offers = [...new Set(wire.map(({ tools }) => tools.map((tool: any) => tool.name).sort().join(', ')))];
    tell(offers.join(' | ') === [...way.tools].sort().join(', '), 'the model is offered these two tools and no other', offers.join(' | '));
    tell(looks.map(({ kind, asked: what, refused }) => `${kind} ${what} ${refused === null}`).join('\n') === steps.slice(0, 4).map(({ name, input }) => name === 'WebSearch' ? `search ${(input as any).query} ${(input as any).query === QUERY}` : `page ${(input as any).url} ${(input as any).url === PAGE}`).join('\n'), 'every query and every page is noted, in its order');
    const [search] = searches;
    const beside = JSON.stringify(search ?? {});
    tell(search?.model === session.model && search.output_config?.effort === session.effort && beside.includes(QUERY) && message.text.split('\n').filter(line => line.length > 20).every(line => !beside.includes(JSON.stringify(line).slice(1, -1))), 'a search goes to the same model with the query alone, and nothing of the message goes with it');
    tell(asked[0]?.login.includes(secrets[0]) === true, 'it uses the login that it was lent');

    const kept = way.records(room);
    const measured = measure(kept, [message.text], room.folder, wire);
    tell(measured.expected !== null, 'what went to the model is on record', measured.told);
    if (measured.expected) tell(judge(requestsOf(kept, [message.text], room.folder), { ...measured.expected, first: [...measured.expected.first, 'one more'] }, true).found === 'another', 'one other line beside the message is noticed');
    if (good) {
      const silent = await ask(2, turn.conversation, 'Trial, last message: keep silent.\n', 'keeps silent', minute / 8);
      tell(silent.turn.end === 'time limit', 'the time limit ends the program', ENDS[silent.turn.end]);
    }
    tell(everything(room.work).length === 0, 'the folder in which it runs stays empty');
    const left = filesWith(secrets, room.folder);
    tell(left.length === 0, 'the login stands in nothing that it leaves', left.join(', '));
    expected = measured.expected;
  } finally { removeTree(room.folder); }
  if (existsSync(room.folder)) say(`Look: ${room.folder} couldn't be taken away. Nothing private of anybody's account lies in it`);
  say(good ? 'Everything holds. No model was asked.' : 'Something doesn\'t hold. No session before that is clear. No model was asked.');
  return good ? expected : null;
}

/** The same trial in silence, just before the session. */
export async function measureOf(stage: Stage, adapter: Adapter, session: OfResearching, message: Message): Promise<Expected> {
  const lines: string[] = [];
  const expected = await tryResearching(stage, adapter, session, message, line => { lines.push(line); });
  if (!expected) throw new Stop(`the trial before it failed. Nothing was begun:\n${lines.filter(line => line.startsWith('FAIL')).join('\n')}`);
  return expected;
}
