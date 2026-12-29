// What Claude Code really sent, put together from its own records of each request. What it notes for itself doesn't count here, and what went to the model does,
// whether we know its kind or not. The records name each part by a hash, and every hash is worked out again.
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

type Item = Record<string, any>;
/** What stood around our message: every line, without what differs from room to room and from day to day. */
export type Sent = { ours: boolean; around: string[]; before: string[]; /** The kinds of notes that the program made, for a comparison only. */ notes: string[] };

/** What a request may set beside its texts. Another provider's search, a container or a connector would show here. */
const SETTINGS = ['model', 'betas', 'max_tokens', 'thinking', 'context_management', 'output_config'];

const inOrder = (value: unknown): unknown => Array.isArray(value) ? value.map(inOrder) : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([one], [two]) => one < two ? -1 : 1).map(([key, one]) => [key, inOrder(one)])) : value;
export const hashOf = (value: unknown) => createHash('sha256').update(JSON.stringify(inOrder(value))).digest('hex');
const spoken = (role: string, text: string) => ({ role, content: [{ type: 'text', text }] });

/** Two rooms differ in their names, and two days in their dates. Where the program cuts its words into blocks says nothing either. */
export const linesOf = (texts: string[], room: string): string[] =>
  texts.join('\n').replaceAll(basename(room), '<room>').replace(/^(Today's date is )\d{4}-\d{2}-\d{2}/gm, '$1<day>').split('\n').filter(line => line.trim());

/** Null when the records can't show the whole request. Then nobody knows what the model got. */
export function sentBy(kept: Item[], message: string, room: string): Sent | null {
  const shapes = new Map(kept.filter(item => item.type === 'api-request-shape' && hashOf(item.shape) === item.shapeHash).map(item => [item.shapeHash as string, item.shape as Item]));
  const parts = new Map(kept.filter(item => item.type === 'api-request-blob' && hashOf(item.message) === item.hash).map(item => [item.hash as string, item.message as Item]));
  const own = hashOf(spoken('user', message));
  const requests = kept.filter(item => item.type === 'api-request');
  const all: Sent[] = [];
  let hashes: string[] = [];
  for (const { shapeHash, params, keep, tail } of requests) {
    const shape = shapes.get(shapeHash);
    if (!shape || Object.keys(shape).sort().join() !== 'system,tools' || !Array.isArray(shape.system) || !Array.isArray(shape.tools) || shape.tools.length) return null;
    if (!Number.isInteger(keep) || keep < 0 || keep > hashes.length || !Array.isArray(tail) || !Object.keys(params ?? {}).every(key => SETTINGS.includes(key))) return null;
    hashes = [...hashes.slice(0, keep), ...tail];
    const others = hashes.filter(hash => hash !== own).map(hash => parts.get(hash));
    const blocks = [...shape.system, ...others.flatMap(part => Array.isArray(part?.content) ? part.content : [null])];
    if (!blocks.every(block => block?.type === 'text' && typeof block.text === 'string')) return null;
    all.push({
      // Our message, once and by itself, and after it at most the program's note on the day and the place.
      ours: hashes[0] === own && others.length === hashes.length - 1 && others.length <= 1 && others.every(part => part!.role === 'system'),
      before: shape.system.map((block: Item) => block.text),
      around: linesOf(blocks.map(block => block.text), room),
      notes: [],
    });
  }
  // The same request may go out again when the line broke. Another one is something that nobody asked for.
  if (!all.length || all.some(one => hashOf(one) !== hashOf(all[0]))) return null;
  return { ...all[0], notes: [...new Set(kept.map(item => item.attachment ? `attachment ${item.attachment.type}` : String(item.type)))].sort() };
}

/** Lines that only one of the two has, and the first place where they part. Null when they are the same line for line, in the same order. */
export function apart(expected: string[], was: string[]): { more: string[]; fewer: string[]; from: number | null } {
  const without = (all: string[], taken: string[]) => { const left = [...taken]; return all.filter(line => { const at = left.indexOf(line); if (at < 0) return true; left.splice(at, 1); return false; }); };
  const from = Array.from({ length: Math.max(expected.length, was.length) }, (_, at) => at).find(at => expected[at] !== was[at]);
  return { more: without(was, expected), fewer: without(expected, was), from: from ?? null };
}
