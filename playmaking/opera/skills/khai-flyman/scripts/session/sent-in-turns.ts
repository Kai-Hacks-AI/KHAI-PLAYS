// What an author's model really got in a session with tools and several messages, put together from Claude Code's own records of each request,
// and compared with a trial that had no account. The rule is the one of sent.ts. Only our message and the author's own work differ from one session to the next.
import { hashOf, linesOf as linesOfAll } from './sent.ts';

type Item = Record<string, any>;
/** Each line around the message that the program itself wrote, and how many parts no record shows. */
export type Request = {
  said: string[]; unknown: number; /** Our messages and the answers, in their order. */ talk: string[];
  /** The part of the lines that stands in the talk, each note of the program for itself. */
  notes: string[][];
  /** How many messages of ours it holds. */
  turn: number;
};
/** What a trial leaves behind. Every list keeps the order in which the lines came. */
export type Expected = {
  first: string[];
  /** Without tools there is one request for each of our messages, and each has its own lines. With tools the author decides how many there are, and this is null. */
  turns: string[][] | null;
  /** Each note of the program, whole. */
  notes: string[][];
  /** All that the program said at any time. */
  ever: string[];
};
/** Nothing else, something that isn't as in the trial, or only words that the program added later on. */
export type Verdict = { found: 'the same' | 'another' | 'added later'; problems: string[]; /** Private. They may say whose login it is. */ lines: string[] };

/** What a request may set beside its texts. */
const SETTINGS = ['model', 'betas', 'max_tokens', 'thinking', 'context_management', 'output_config'];
const blocksOf = (content: unknown): Item[] => typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];
const linesOf = (text: string, room: string) => linesOfAll([text], room);

/** The notes of the program in one message, each with its lines. The author's own words, the brief and what a tool gives back are none, but a note that the program puts into them is. */
function notesOf(message: Item, ours: string[], asked: string[], room: string): string[][] {
  if (message.role === 'assistant') return [];
  return blocksOf(message.content).flatMap(block => {
    if (block.type === 'tool_result') return blocksOf(block.content).flatMap(part => part.type === 'text' ? [...String(part.text).matchAll(/<system-reminder>[\s\S]*?(<\/system-reminder>|$)/g)].map(found => linesOf(found[0], room)) : []);
    if (block.type !== 'text' || typeof block.text !== 'string') return [[`a part of the kind ${block.type}`]];
    if (message.role === 'user' && ours.includes(block.text)) return [];
    // What the author gives to a Skill comes back at the end of its text. It may hold a line of the Skill itself, so only that end is taken away.
    const end = asked.find(words => block.text.endsWith(words));
    return [linesOf(end ? block.text.slice(0, -end.length) : block.text, room)];
  }).filter(lines => lines.length);
}

/** Our own messages and the words of the model. */
const talkOf = ({ role, content }: Item, ours: string[]): string[] => {
  const texts = blocksOf(content).filter(block => block.type === 'text').map(block => String(block.text));
  return role === 'assistant' ? texts.length ? [texts.join('')] : [] : role === 'user' ? texts.filter(text => ours.includes(text)) : [];
};

/** Every request of a session, in order. A part that no record shows is counted, because nobody knows what it was. */
export function requestsOf(kept: Item[], ours: string[], room: string): Request[] {
  const shapes = new Map(kept.filter(item => item.type === 'api-request-shape' && hashOf(item.shape) === item.shapeHash).map(item => [item.shapeHash as string, item.shape as Item]));
  const parts = new Map(kept.filter(item => item.type === 'api-request-blob' && hashOf(item.message) === item.hash).map(item => [item.hash as string, item.message as Item]));
  // The talk itself is noted piece by piece, and one message can hold several pieces.
  const groups: Item[][] = [];
  let last = '';
  for (const { type, message } of kept) {
    if (type !== 'user' && type !== 'assistant') continue;
    const whose = type === 'user' ? 'user' : `assistant ${message.id}`;
    const same = type === 'assistant' ? groups.find(group => group[0].whose === whose) : last === 'user' ? groups.at(-1) : undefined;
    if (same) same.push({ whose, ...message }); else groups.push([{ whose, ...message }]);
    if (!same || type === 'user') last = whose.split(' ')[0];
  }
  for (const group of groups) for (let from = 0; from < group.length; from++) for (let to = from + 1; to <= group.length; to++) {
    const message = { role: group[0].role, content: group.slice(from, to).flatMap(({ content }) => blocksOf(content)) };
    parts.set(hashOf(message), message);
  }
  const asked = kept.filter(item => item.type === 'assistant').flatMap(item => blocksOf(item.message.content)).filter(block => block.type === 'tool_use' && block.name === 'Skill' && block.input?.args).map(block => `ARGUMENTS: ${block.input.args}`);

  const chains = new Map<string, string[]>();
  return kept.filter(item => item.type === 'api-request').map(({ id, base, shapeHash, params, keep, tail }) => {
    const before = chains.get(base) ?? [];
    const whole = Number.isInteger(keep) && keep >= 0 && keep <= before.length && Array.isArray(tail);
    const hashes = [...before.slice(0, whole ? keep : 0), ...(whole ? tail : [])];
    chains.set(id, hashes);
    const { system, tools, ...more } = shapes.get(shapeHash) ?? {};
    const shown = Array.isArray(system) && Array.isArray(tools);
    const messages = hashes.map(hash => parts.get(hash));
    const notes = messages.flatMap(one => one ? notesOf(one, ours, asked, room) : []);
    return {
      talk: messages.flatMap(one => one ? talkOf(one, ours) : []),
      turn: messages.flatMap(one => one?.role === 'user' ? talkOf(one, ours) : []).length,
      notes,
      unknown: messages.filter(one => !one).length + (whole ? 0 : 1) + (shown ? 0 : 1),
      said: [
        ...Object.keys({ ...more, ...params }).filter(key => !SETTINGS.includes(key)).map(key => `a setting that nobody knows: ${key}`),
        `${params?.model}, ${params?.output_config?.effort}`,
        ...(shown ? [...system.flatMap((block: Item) => linesOf(String(block.text), room)), ...tools.flatMap((tool: Item) => linesOf(JSON.stringify(tool, null, 1), room))] : []),
        ...notes.flat(),
      ],
    };
  });
}

/** Whether the last request held every message and every answer before it, and nothing twice. */
export function isWhole(requests: Request[], ours: string[], answers: string[]): boolean {
  const wanted = ours.flatMap((message, at) => at < answers.length ? [message, answers[at]] : [message]);
  const talk = requests.at(-1)?.talk ?? [];
  return talk.length === wanted.length && talk.every((one, at) => one === wanted[at]);
}

const without = (all: string[], taken: string[]) => { const left = [...taken]; return all.filter(line => { const at = left.indexOf(line); if (at < 0) return true; left.splice(at, 1); return false; }); };

const same = (one: string[], other: string[]) => one.length === other.length && one.every((line, at) => line === other[at]);

/** What a later request leaves out of what the trial had there, or has in another place. Lines that the trial doesn't know are told by themselves. */
function brokenIn(request: Request, before: Request, { turns, notes }: Expected, known: Set<string>): string[] {
  const kept = (lines: string[]) => lines.filter(line => known.has(line));
  const compared = (lines: string[], wanted: string[]) => {
    if (same(lines, wanted)) return [];
    const fewer = without(wanted, lines), more = without(lines, wanted);
    if (fewer.length || more.length) return [...fewer.map(line => `later, fewer: ${line}`), ...more.map(line => `later, once more: ${line}`)];
    return [`later, from here in another order: ${lines.find((line, at) => line !== wanted[at])}`];
  };
  if (turns) {
    const wanted = turns[request.turn - 1];
    return wanted ? compared(kept(request.said), wanted) : [`later, a turn that the trial doesn't have: ${request.turn}`];
  }
  // A talk only grows. So whatever stood in the request before stands at the beginning of this one.
  const old = compared(request.said.slice(0, before.said.length), before.said);
  if (old.length) return old;
  // What is new is one note after the other, and each of them whole. Where the program cuts between them says nothing.
  const whole = (lines: string[]): boolean => !lines.length || notes.some(note => same(lines.slice(0, note.length), note) && whole(lines.slice(note.length)));
  const added = kept(request.said.slice(before.said.length));
  return whole(added) ? [] : [`later, notes that aren't whole or are in another order: ${added.join(' | ')}`];
}

/** What is wrong, first in general words and then with the lines themselves, which stay in the room. */
export function judge(requests: Request[], expected: Expected, firstOnly = false): Verdict {
  const [first, ...later] = requests;
  if (!first) return { found: 'another', problems: ['no request is on record'], lines: [] };
  const more = without(first.said, expected.first), fewer = without(expected.first, first.said);
  const problems: string[] = [], lines = [...more.map(line => `first request, more:  ${line}`), ...fewer.map(line => `first request, fewer: ${line}`)];
  if (first.unknown) problems.push('the first request held something that no record shows');
  // The same lines in another order are not the same either.
  const from = first.said.findIndex((line, at) => line !== expected.first[at]);
  if (!more.length && !fewer.length && from >= 0) { problems.push('the first request held the same lines as in the trial, but in another order'); lines.push(`first request, from here in another order: ${first.said[from]}`); }
  if (more.length || fewer.length) problems.push(`beside the brief the first request held ${more.length} lines more and ${fewer.length} fewer than in the trial`);
  if (!firstOnly) {
    const known = new Set([...expected.ever, ...expected.first]);
    const added = [...new Set(later.flatMap(({ said }) => said))].filter(line => !known.has(line) && !more.includes(line));
    if (later.some(({ unknown }) => unknown)) problems.push('a later request held something that no record shows');
    const broken = new Set(later.flatMap((request, at) => brokenIn(request, requests[at], expected, known)));
    if (broken.size) { problems.push('a later request left out lines that it had in the trial, or held them in another place'); lines.push(...broken); }
    lines.push(...added.map(line => `later, more: ${line}`));
    if (added.length) return { found: problems.length ? 'another' : 'added later', problems: [...problems, `later the program added ${added.length} lines that the trial doesn't have`], lines };
  }
  return { found: problems.length ? 'another' : 'the same', problems, lines };
}

/** What the requests of a trial are the measure for. */
export const expectationOf = (requests: Request[]): Expected => ({
  first: requests[0].said,
  turns: requests.every(({ turn }, at) => turn === at + 1) ? requests.map(({ said }) => said) : null,
  notes: requests.flatMap(({ notes }) => notes),
  ever: [...new Set(requests.flatMap(({ said }) => said))],
});

/** Every text of a request as it went over the line, and the same from the records. */
const textsOf = (value: unknown): string[] => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.entries(value).flatMap(([key, one]) => key === 'cache_control' ? [] : textsOf(one)) : [];

/** The measure for a session, from a trial whose requests a stand-in has kept. Why there is none, if its records don't show all that went out. */
export function measure(kept: Item[], ours: string[], room: string, wire: Item[]): { expected: Expected | null; told: string } {
  const requests = requestsOf(kept, ours, room);
  const noted = new Set(textsOf(kept));
  // The line about the program itself is noted nowhere.
  const unseen = wire.flatMap(({ system, tools, messages }) => textsOf([system, tools, messages])).filter(text => !noted.has(text) && !text.startsWith('x-anthropic-billing-header:'));
  const unknown = requests.filter(request => request.unknown).length;
  if (!requests.length || wire.length !== requests.length || unseen.length || unknown) return { expected: null, told: `the records don't show what went out: ${wire.length} requests and ${requests.length} on record, ${unseen.length} texts and ${unknown} requests not shown` };
  return { expected: expectationOf(requests), told: `${requests.length} requests, and the records show all of them` };
}
