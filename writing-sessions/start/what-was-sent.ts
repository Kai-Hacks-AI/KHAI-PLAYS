#!/usr/bin/env node
// What the author's model really got, put together from Claude Code's own records of each request, and compared with a try-out that had no account.
//   node what-was-sent.ts expect <room of the try-out> <what the stand-in got> <new file>
//   node what-was-sent.ts judge  <room> <file from expect> <file for what is private> [--first]
// expect is for the trial, judge for a session, and with --first only for its first request, while the author is still writing.
// Ends with 0 when all is as in the try-out, 1 when not, 3 when there is no request yet, and 4 when the program only added words of its own later on.
// It never prints the words that were sent.
// The same way as in the session runner, for a session with tools. It goes when the runner can hold a writing session.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

type Item = Record<string, any>;
/** Each line around the brief that the program itself wrote. */
export type Request = { said: string[]; unknown: number };
export type Expected = { first: string[]; ever: string[] };

/** What a request may set beside its texts. */
const SETTINGS = ['model', 'betas', 'max_tokens', 'thinking', 'context_management', 'output_config'];

const inOrder = (value: unknown): unknown => Array.isArray(value) ? value.map(inOrder) : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([one], [two]) => one < two ? -1 : 1).map(([key, one]) => [key, inOrder(one)])) : value;
export const hashOf = (value: unknown) => createHash('sha256').update(JSON.stringify(inOrder(value))).digest('hex');
const jsonLines = (text: string): Item[] => text.split('\n').filter(line => line.trim()).map(line => JSON.parse(line));
const blocksOf = (content: unknown): Item[] => typeof content === 'string' ? [{ type: 'text', text: content }] : Array.isArray(content) ? content : [];

/** Two rooms differ in their names, and two days in their dates. */
const linesOf = (text: string, room: string): string[] => text.replaceAll(basename(room), '<room>').replace(/^(Today's date is )\d{4}-\d{2}-\d{2}/gm, '$1<day>').split('\n').filter(line => line.trim());

/** The words of the program in one message. The author's own words, the brief and what a tool gives back are none, but a note that the program puts into them is. */
function wordsOf(message: Item, ours: string[], asked: string[], room: string): string[] {
  if (message.role === 'assistant') return [];
  const lines = blocksOf(message.content).flatMap(block => {
    if (block.type === 'tool_result') return blocksOf(block.content).flatMap(part => part.type === 'text' ? [...String(part.text).matchAll(/<system-reminder>[\s\S]*?(<\/system-reminder>|$)/g)].flatMap(found => linesOf(found[0], room)) : []);
    if (block.type !== 'text' || typeof block.text !== 'string') return [`a part of the kind ${block.type}`];
    return message.role === 'user' && ours.includes(block.text) ? [] : linesOf(block.text, room);
  });
  // What the author gives to a Skill comes back under this word.
  return lines.filter(line => !asked.includes(line));
}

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
  const asked = kept.filter(item => item.type === 'assistant').flatMap(item => blocksOf(item.message.content)).filter(block => block.type === 'tool_use' && block.name === 'Skill' && block.input?.args).flatMap(block => `ARGUMENTS: ${block.input.args}`.split('\n'));

  const chains = new Map<string, string[]>();
  return kept.filter(item => item.type === 'api-request').map(({ id, base, shapeHash, params, keep, tail }) => {
    const before = chains.get(base) ?? [];
    const whole = Number.isInteger(keep) && keep >= 0 && keep <= before.length && Array.isArray(tail);
    const hashes = [...before.slice(0, whole ? keep : 0), ...(whole ? tail : [])];
    chains.set(id, hashes);
    const { system, tools, ...more } = shapes.get(shapeHash) ?? {};
    const shown = Array.isArray(system) && Array.isArray(tools);
    const messages = hashes.map(hash => parts.get(hash));
    return {
      unknown: messages.filter(one => !one).length + (whole ? 0 : 1) + (shown ? 0 : 1),
      said: [
        ...Object.keys({ ...more, ...params }).filter(key => !SETTINGS.includes(key)).map(key => `a setting that nobody knows: ${key}`),
        `${params?.model}, ${params?.output_config?.effort}`,
        ...(shown ? [...system.flatMap((block: Item) => linesOf(String(block.text), room)), ...tools.flatMap((tool: Item) => linesOf(JSON.stringify(tool, null, 1), room))] : []),
        ...messages.flatMap(one => one ? wordsOf(one, ours, asked, room) : []),
      ],
    };
  });
}

const without = (all: string[], taken: string[]) => { const left = [...taken]; return all.filter(line => { const at = left.indexOf(line); if (at < 0) return true; left.splice(at, 1); return false; }); };

/** What is wrong, first in general words and then with the lines themselves, which stay in the room. */
export function judge(requests: Request[], expected: Expected, firstOnly = false): { code: 0 | 1 | 4; problems: string[]; lines: string[] } {
  const [first, ...later] = requests;
  const more = without(first.said, expected.first), fewer = without(expected.first, first.said);
  const problems: string[] = [], lines = [...more.map(line => `first request, more:  ${line}`), ...fewer.map(line => `first request, fewer: ${line}`)];
  if (first.unknown) problems.push('the first request held something that no record shows');
  // The same lines in another order are not the same either.
  const from = first.said.findIndex((line, at) => line !== expected.first[at]);
  if (!more.length && !fewer.length && from >= 0) { problems.push('the first request held the same lines as without an account, but in another order'); lines.push(`first request, from here in another order: ${first.said[from]}`); }
  if (more.length || fewer.length) problems.push(`beside the brief the first request held ${more.length} lines more and ${fewer.length} fewer than without an account`);
  if (!firstOnly) {
    const known = new Set([...expected.ever, ...expected.first]);
    const added = [...new Set(later.flatMap(({ said }) => said))].filter(line => !known.has(line) && !more.includes(line));
    if (later.some(({ unknown }) => unknown)) problems.push('a later request held something that no record shows');
    lines.push(...added.map(line => `later, more: ${line}`));
    if (added.length) return { code: problems.length ? 1 : 4, problems: [...problems, `later the program added ${added.length} lines that the try-out doesn't have`], lines };
  }
  return { code: problems.length ? 1 : 0, problems, lines };
}

export function recordsOf(room: string): Item[] {
  const projects = join(room, 'claude-config', 'projects');
  if (!existsSync(projects)) return [];
  // The program may still be writing the last line.
  return readdirSync(projects, { recursive: true, encoding: 'utf8' }).filter(name => name.endsWith('.jsonl')).flatMap(name => jsonLines(readFileSync(join(projects, name), 'utf8').replace(/[^\n]*$/, '')));
}
const messagesOf = (room: string) => readdirSync(room).filter(name => /^turn-\d+-input\.txt$/.test(name)).map(name => readFileSync(join(room, name), 'utf8'));

/** Every text of a request as it went over the line, and the same from the records. The line about the program itself is noted nowhere. */
const textsOf = (value: unknown): string[] => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.entries(value).flatMap(([key, one]) => key === 'cache_control' ? [] : textsOf(one)) : [];

function main([what, room, one, two, flag]: string[]): number {
  if (!two || !['expect', 'judge'].includes(what)) { console.error('usage: what-was-sent.ts expect <room> <what the stand-in got> <new file> | judge <room> <file from expect> <private file> [--first]'); return 2; }
  const kept = recordsOf(room);
  const requests = requestsOf(kept, messagesOf(room), room);
  if (!requests.length) { console.log('no request is on record'); return 3; }
  if (what === 'judge') {
    const { code, problems, lines } = judge(requests, JSON.parse(readFileSync(one, 'utf8')), flag === '--first');
    if (lines.length) writeFileSync(two, `${lines.join('\n')}\n`);
    console.log(problems.join('; ') || `as in the try-out, ${requests.length} requests`);
    return code;
  }
  const wire = jsonLines(readFileSync(one, 'utf8'));
  const noted = new Set(textsOf(kept));
  const unseen = wire.flatMap(({ system, tools, messages }) => textsOf([system, tools, messages])).filter(text => !noted.has(text) && !text.startsWith('x-anthropic-billing-header: '));
  const unknown = requests.filter(request => request.unknown).length;
  if (wire.length !== requests.length || unseen.length || unknown) { console.log(`the records don't show what went out: ${wire.length} requests and ${requests.length} on record, ${unseen.length} texts and ${unknown} requests not shown`); return 1; }
  writeFileSync(two, `${JSON.stringify({ first: requests[0].said, ever: [...new Set(requests.flatMap(({ said }) => said))] } satisfies Expected)}\n`);
  console.log(`${requests.length} requests, and the records show all of them`);
  return 0;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = main(process.argv.slice(2));
