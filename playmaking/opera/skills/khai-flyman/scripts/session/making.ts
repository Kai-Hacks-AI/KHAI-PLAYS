// From an author's pages to finished files. The author writes prose. The technical lines above it are put together here, from the authorization, the brief and a number that is made once.
// Which lines there are, and what a good text is, only the Skill knows.
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { AcceptedWriting } from './accepted.ts';
import { split, Stop, type Made as Wanted } from './authorization.ts';
import type { Environment } from './machine.ts';
import { sha256, type Room } from './room.ts';
import { check, compose, type Finding, type Found, type Lines, type Made } from './skill.ts';

/** By the path of each text: the hash of the page, and of the file that was made of it, or null if there is none. */
export type Finished = Record<string, { page: string; file: string | null }>;
export type Making = { files: string[]; /** For the author, about the author's own pages. */ findings: Found[]; /** Ours. */ faults: Found[] };

/** Only what is to be delivered lies in `made`. What the runner notes about it lies beside. */
const folderOf = (room: Room) => join(room.folder, 'made');
const notesOf = (room: Room) => join(room.folder, 'making');
export const placeOf = (room: Room, path: string) => join(folderOf(room), ...path.split('/'));
const read = <T>(room: Room, name: string, empty: T): T => existsSync(join(notesOf(room), name)) ? JSON.parse(readFileSync(join(notesOf(room), name), 'utf8')) : empty;
const write = (path: string, text: string) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text); };
export const finishedIn = (room: Room): Finished => read(room, 'finished.json', {});

/** Takes away every file that was made, because the author's pages may be others now. A text keeps its numbers. */
export function clearMade(room: Room): void {
  rmSync(folderOf(room), { recursive: true, force: true, maxRetries: 3 });
  write(join(notesOf(room), 'finished.json'), '{}\n');
}

/** The text itself, or the folder in which it lies. */
const wishFor = (makes: Wanted[], path: string) => makes.find(one => one.path === path) ?? makes.find(one => one.path.endsWith('/') && path.startsWith(one.path) && path.endsWith('.md'));

/** Which of these files the authorization asks for, what is not there, and what else lies beside them. */
export function sortOut(makes: Wanted[], paths: string[]): { asked: string[]; missing: string[]; beside: string[] } {
  const asked = paths.filter(path => wishFor(makes, path)).sort();
  return { asked, missing: makes.map(({ path }) => path).filter(path => !asked.some(one => path.endsWith('/') ? one.startsWith(path) : one === path)), beside: paths.filter(path => !asked.includes(path)) };
}

/** Whether this text is there already and is rewritten in its place. */
export const inPlace = (makes: Wanted[], path: string) => makes.some(one => one.path === path && one.rewrites.some(old => old.path === path));

/** What stands above the text that is there already, if the new one takes its place. */
function above({ originals }: AcceptedWriting, { path, rewrites }: Wanted): Record<string, unknown> {
  return rewrites.some(old => old.path === path) ? split(originals.find(one => one.path === path)!.bytes.toString('utf8'), path).front : {};
}

function linesFor({ skill, authorization: { session } }: Pick<AcceptedWriting, 'skill' | 'authorization'>, { type }: Wanted): Lines {
  const lines = skill.types.get(type);
  if (lines === undefined) throw new Stop(`${session.skill} has no type ${type}`);
  if (lines === null) throw new Stop(`${session.skill} can check a ${type} and can't make a ${type} out of a page`);
  return lines;
}

/** What the runner knows about one text. Nothing is guessed: what has no source stops it. */
function knownOf(accepted: AcceptedWriting, wish: Wanted, fresh: (name: string) => string): Record<string, string | null> {
  const lines = linesFor(accepted, wish);
  const { front } = accepted;
  const named = front[`${wish.type}_front_matter`] ?? front.front_matter;
  const brief = named !== null && typeof named === 'object' ? named as Record<string, unknown> : {};
  const strange = Object.keys(wish.says).filter(name => lines[name]?.from !== 'authorization');
  if (strange.length) throw new Stop(`the authorization says ${strange.join(', ')} for ${wish.path}, and a ${wish.type} has no such line from there`);
  const old = above(accepted, wish);
  const known = Object.fromEntries(Object.entries(lines).filter(([, { from }]) => from !== 'page' && from !== 'type').map(([name, { from, optional }]) => {
    if (from === 'new') return [name, typeof old[name] === 'string' ? old[name] : fresh(name)];
    if (from === 'authorization') {
      if (!Object.hasOwn(wish.says, name) || wish.says[name] === null && !optional) throw new Stop(`the authorization doesn't say ${name} for ${wish.path}`);
      return [name, wish.says[name]];
    }
    const value = brief[name];
    if (value === undefined && optional) return [name, null];
    if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) throw new Stop(`the brief doesn't say ${name} for a ${wish.type}`);
    return [name, value];
  }));
  // A session changes the prose. What the Owner accepted above it stays, line for line, and a line may only be added.
  const other = Object.entries(old).filter(([name, value]) => lines[name]?.from !== 'page' && String(value) !== String(lines[name]?.from === 'type' ? wish.type : known[name])).map(([name]) => name);
  if (other.length) throw new Stop(`above ${wish.path} something else would stand than today: ${other.join(', ')}. A session changes the prose only`);
  return known;
}

/** Whether everything for a file is there, and whether the Skill works on this computer, is known before an author writes, and not afterwards. */
export function expectReady(accepted: AcceptedWriting, environment: Environment): void {
  const { skill, authorization: { session: { makes, brief, message } } } = accepted;
  for (const wish of makes) {
    if (!accepted.named(wish.path)) throw new Stop(`${wish.path} stands neither in the prose of ${brief} nor in ${message.path}, so the author wouldn't know where to write`);
    for (const old of wish.rewrites) if (!accepted.named(old.path)) throw new Stop(`${old.path} stands neither in the prose of ${brief} nor in ${message.path}, so the author wouldn't know what to rewrite`);
    const known = knownOf(accepted, wish, () => randomUUID());
    const nothing = compose(skill, { type: wish.type, page: 'A trial.\n', known }, environment);
    if ('file' in nothing || nothing.findings.some(({ part }) => part !== 'prose')) throw new Stop(`${skill.name} finds nothing in a page without any form`);
  }
  if (!check(skill, new Map([['trial.md', 'A trial.\n']]), environment).length) throw new Stop(`${skill.name} finds nothing in a file without any form`);
}

/** The line of the page that a line of the file stands for. A technical line has none, and then it is the next one that has. */
const onPage = ({ pageLines }: Made, line: number) => pageLines.slice(line - 1).find(one => one !== null) ?? pageLines.findLast(one => one !== null) ?? 1;

/** Makes a file of every page, and checks them all. The pages stay as they are, and the files lie beside the author's folder. What was made before is gone, and with a fault of ours there is nothing to deliver. */
export function make(accepted: AcceptedWriting, room: Room, pages: Map<string, Buffer>, environment: Environment): Making {
  const { skill, authorization: { session: { makes }, unit } } = accepted;
  clearMade(room);
  const numbers = read<Record<string, Record<string, string>>>(room, 'numbers.json', {});
  const made = new Map<string, Made>();
  const all: Found[] = [];
  const finished: Finished = {};
  for (const [path, bytes] of pages) {
    const wish = wishFor(makes, path)!;
    const known = knownOf(accepted, wish, name => (numbers[path] ??= {})[name] ??= randomUUID());
    let page: string;
    try { page = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); } catch { throw new Stop(`${path} is no clean text, so no file can be made of it`); }
    const one = compose(skill, { type: wish.type, page, known }, environment);
    if ('findings' in one) all.push(...one.findings.map((finding: Finding) => ({ path, ...finding }))); else made.set(path, one);
    finished[path] = { page: sha256(bytes), file: 'file' in one ? sha256(one.file) : null };
  }
  write(join(notesOf(room), 'numbers.json'), `${JSON.stringify(numbers, null, 2)}\n`);
  const found = made.size ? check(skill, new Map([...made].map(([path, { file }]) => [path, file])), environment) : [];
  const faults = [...all, ...found].filter(({ part }) => part === 'technical');
  const findings = [...all, ...found.map(one => ({ ...one, line: one.part === 'prose' ? onPage(made.get(one.path)!, one.line) : one.line }))].filter(({ part }) => part === 'prose').sort((a, b) => a.path === b.path ? a.line - b.line : a.path < b.path ? -1 : 1);
  // Only the author's own files may be spoken of.
  const strange = findings.find(({ message }) => [...message.toLowerCase().matchAll(/\b(?:plays|playhouses|patterns|playmaking)\/[a-z0-9-]+/g)].some(([place]) => place !== unit) || /commissions\/|rehearsals\//i.test(message));
  if (strange) throw new Stop(`${skill.name} names something beside the author's files, so nothing goes back. Ask the Owner. It says:\n${inLines([strange])}`);
  if (faults.length) return { files: [], findings, faults };
  for (const [path, { file }] of made) write(placeOf(room, path), file);
  write(join(notesOf(room), 'finished.json'), `${JSON.stringify(finished, null, 2)}\n`);
  return { files: [...made.keys()], findings, faults };
}

export const inLines = (found: Found[]): string => found.map(({ path, line, message }) => `${path}:${line}: ${message}\n`).join('');
