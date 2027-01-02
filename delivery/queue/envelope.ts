// The envelope: the lines at the top of a letter, a record or a line of the register. A program writes them and a program reads them, so there is
// exactly one way to write each. Whatever differs is refused with a sentence that says why. Nothing is guessed or repaired.
import { randomUUID } from 'node:crypto';

/** Something in a letter or a record that can't stay as it is. `path` is filled in by whoever knows the file. */
export class Refused extends Error {
  path?: string;
  constructor(message: string, path?: string) {
    super(message);
    this.path = path;
  }
}

export const seats: Record<string, string> = {
  intendant: 'Intendant', impresario: 'Impresario', critic: 'Critic',
  'preview-panel': 'Preview Panel', 'scene-shop': 'Scene Shop', 'tech-table': 'Tech Table',
  postmaster: 'Postmaster', 'writing-wing': 'Writing Wing', 'stage-manager': 'Stage Manager', 'fly-floor': 'Fly Floor',
  dramaturg: 'Dramaturg',
};
/** An address in the letters, and no seat of the Company. */
export const owner = 'owner';
export const isSeat = (name: string): boolean => Object.hasOwn(seats, name);

export type Envelope = Record<string, string | string[]>;
export type Kind = 'letter' | 'record' | 'line';

const quote = JSON.stringify;
const fail = (message: string): never => { throw new Refused(message); };

export const newId = (): string => randomUUID();
export const isId = (text: string): boolean => /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}(?![\s\S])/.test(text);
export const isTime = (text: string): boolean => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ(?![\s\S])/.test(text)
  && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString() === text.replace('Z', '.000Z');
export const now = (): string => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

// Names of files and folders. Windows keeps some for itself, whatever stands after them.
const reservedOnWindows = /^(?:con|prn|aux|nul|com\d|lpt\d)(?![\s\S])/;
export const isSafeName = (name: string): boolean => name.length <= 64 && /^[a-z\d]+(?:-[a-z\d]+)*(?![\s\S])/.test(name) && !reservedOnWindows.test(name);

const spelled: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss', æ: 'ae', ø: 'oe', å: 'aa' };
/** A name for people, made of the first words of a subject. */
export function slug(subject: string): string {
  const words = subject.normalize('NFC').toLowerCase().replace(/[äöüßæøå]/g, sign => spelled[sign]).normalize('NFD')
    .replace(/\p{M}/gu, '').split(/[^a-z\d]+/).filter(Boolean);
  let name = '';
  for (const word of words) {
    if (name && name.length + 1 + word.length > 48) break;
    name += (name && '-') + word;
  }
  name = name.slice(0, 48) || 'untitled';
  return isSafeName(name) ? name : `${name}-1`;
}

type Form = { takes: (value: string | string[]) => string | undefined; write: (value: string | string[]) => string; read: (text: string) => string | string[] };

const bare = (takes: (value: string) => string | undefined): Form => ({
  takes: value => typeof value === 'string' ? takes(value) : 'It holds one value.', write: value => value as string, read: text => text });
const quoted = (takes: (value: string) => string | undefined): Form => ({
  takes: value => typeof value === 'string' ? takes(value) : 'It holds one value.', write: value => quote(value),
  read: text => {
    if (!/^"(?:[^"\\]|\\["\\])*"(?![\s\S])/.test(text)) fail(`It stands in quotation marks, with \\" and \\\\ inside: ${text}`);
    return JSON.parse(text) as string;
  } });
const list = (takes: (value: string) => string | undefined): Form => ({
  takes: value => !Array.isArray(value) || !value.length ? 'It holds a list.'
    : new Set(value).size !== value.length ? 'One of them stands there twice.' : value.map(takes).find(Boolean),
  write: value => `[${(value as string[]).join(', ')}]`,
  read: text => /^\[[^\][]+\](?![\s\S])/.test(text) ? text.slice(1, -1).split(', ') : fail(`It stands in square brackets, with ", " between: ${text}`) });

const oneOf = (single: string, form: Form): Form => ({
  takes: value => value === single ? undefined : form.takes(value), write: value => value === single ? single : form.write(value),
  read: text => text === single ? single : form.read(text) });
const maybeEmpty = (form: Form): Form => ({
  takes: value => Array.isArray(value) && !value.length ? undefined : form.takes(value), write: value => value.length ? form.write(value) : '[]',
  read: text => text === '[]' ? [] : form.read(text) });

const identity = (text: string) => isId(text) ? undefined : `${quote(text)} is no identity. A program makes them.`;
const seat = (text: string) => isSeat(text) ? undefined : `There is no seat ${quote(text)}.`;
const address = (text: string) => text === owner ? undefined : seat(text);
const time = (text: string) => isTime(text) ? undefined : `${quote(text)} is no time in UTC such as 2026-12-29T08:05:25Z.`;
const words = (text: string) => !text || text !== text.trim() || text.length > 300 || /\p{Cc}/u.test(text)
  ? 'It is one line of at most 300 signs, without space at its ends.' : undefined;
const word = (text: string) => /^[a-z]+(?:-[a-z]+)*(?![\s\S])/.test(text) ? undefined : `${quote(text)} is no step.`;
const place = (text: string) => text.split('/').every(isSafeName) ? undefined : `${quote(text)} is no scope.`;
const revision = (text: string) => /^[\da-f]{40}(?![\s\S])/.test(text) ? undefined : `${quote(text)} is no whole commit of 40 signs.`;
const safe = (text: string) => isSafeName(text) && text !== owner ? undefined : `${quote(text)} is no address.`;
const agent = (text: string) => /^agent-[1-9]\d*(?![\s\S])/.test(text) ? undefined : `${quote(text)} is no name of an agent such as agent-7.`;
const hash = (text: string) => /^[\da-f]{64}(?![\s\S])/.test(text) ? undefined : `${quote(text)} is no SHA-256.`;
const page = (text: string) => /^(?:[a-z\d]+(?:-[a-z\d]+)*\/)+[a-z\d]+(?:-[a-z\d]+)*\.md(?![\s\S])/.test(text) ? undefined : `${quote(text)} is no path of a page.`;
const either = (...known: string[]) => (text: string) => known.includes(text) ? undefined : `It is ${known.join(' or ')}.`;
const handedOn = (text: string) => {
  const [what, to, ...more] = text.split('=');
  return isId(what) && to !== undefined && !more.length && !safe(to) ? undefined : `${quote(text)} isn't <identity>=<address>.`;
};
/** A page in the version that was meant: its SHA-256, and the commit where that version lies. */
const version = (name: string): [string, boolean, Form][] => [[`${name}-sha256`, false, quoted(hash)], [`${name}-commit`, false, quoted(revision)]];

// In this order. The mark says whether every envelope of the kind has the field.
const forms: Record<Kind, [string, boolean, Form][]> = {
  letter: [
    ['id', true, bare(identity)], ['from', true, bare(address)], ['to', true, list(address)], ['sent', true, bare(time)],
    ['subject', true, quoted(words)], ['wants', false, quoted(words)], ['answers', false, list(identity)],
    ['replaces', false, list(identity)], ['carried', false, bare(seat)], ['formerly', false, quoted(words)],
  ],
  record: [
    ['id', true, bare(identity)], ['commission', true, bare(identity)], ['follows', false, bare(identity)], ['step', true, bare(word)],
    ['from', true, bare(address)], ['to', false, bare(seat)], ['sent', true, bare(time)], ['scope', false, bare(place)],
    ['subject', false, quoted(words)], ['part-of', false, bare(identity)], ['replaces', false, bare(identity)],
    ['creation', false, bare(identity)], ['answers', false, list(identity)], ['revision', false, quoted(revision)],
    ['carried', false, bare(seat)], ['formerly', false, quoted(words)],
  ],
  // Which of them belong to which step stands in register.ts.
  line: [
    ['id', true, bare(identity)], ['address', true, bare(safe)], ['step', true, bare(word)],
    ['agent', false, bare(agent)], ['runs-on', false, quoted(words)],
    ...version('position'), ['persona', false, bare(page)], ...version('persona'), ['through', false, bare(page)], ...version('through'),
    ['replaces', false, bare(identity)], ['assignment', false, bare(identity)], ['casting', false, bare(identity)], ['grant', false, bare(identity)],
    ['goes-with', false, bare(either('address', 'assignment'))], ['post', false, maybeEmpty(list(word))],
    ['for', false, oneOf('open', list(place))], ['grants', false, list(identity)], ['once', false, bare(either('true'))],
    ['act', false, quoted(words)], ['ends', false, quoted(words)], ['hands-on', false, list(handedOn)],
    ['sent', true, bare(time)],
  ],
};

export function write(kind: Kind, envelope: Envelope, body: string): string {
  const known = new Set(forms[kind].map(([name]) => name));
  for (const name of Object.keys(envelope)) if (!known.has(name)) fail(`A ${kind} has no field ${quote(name)}.`);
  const lines = forms[kind].flatMap(([name, always, form]) => {
    const value = envelope[name];
    if (value === undefined) return always ? fail(`The field ${quote(name)} is missing.`) : [];
    const problem = form.takes(value);
    return problem ? fail(`${quote(name)}: ${problem}`) : `${name}: ${form.write(value)}`;
  });
  return `---\n${lines.join('\n')}\n---\n\n${body}`;
}

export function read(kind: Kind, text: string): { envelope: Envelope; body: string } {
  if (!text.startsWith('---\n')) fail('It begins with "---" on a line of its own, and the envelope under it.');
  const end = text.indexOf('\n---\n', 3);
  if (end < 0) fail('Its envelope has no end: "---" on a line of its own.');
  const envelope: Envelope = {};
  for (const line of text.slice(4, end).split('\n')) {
    const [, name, value] = /^([a-z][a-z\d-]*): (.*)$/.exec(line) ?? fail(`This line of the envelope can't be read: ${quote(line)}.`);
    const form = forms[kind].find(([known]) => known === name)?.[2] ?? fail(`A ${kind} has no field ${quote(name)}.`);
    if (Object.hasOwn(envelope, name)) fail(`The field ${quote(name)} stands there twice.`);
    try {
      envelope[name] = form.read(value);
    } catch (error) {
      fail(`${quote(name)}: ${(error as Error).message}`);
    }
  }
  const rest = text.slice(end + 5);
  if (!rest.startsWith('\n')) fail('An empty line stands between the envelope and the text.');
  const body = rest.slice(1);
  if (!body.trim()) fail('It says nothing under its envelope.');
  if (body.startsWith('\n')) fail('Only one empty line stands between the envelope and the text.');
  if (write(kind, envelope, body) !== text) {
    const wanted = write(kind, envelope, body).slice(4, -body.length - 6);
    fail(`The fields stand in another order or in another way of writing. This is how it goes:\n${wanted}`);
  }
  return { envelope, body };
}
