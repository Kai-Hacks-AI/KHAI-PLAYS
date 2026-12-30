// Writes the public page about one reading, also about one that failed. No login, no folder of this computer, no number of the session
// and no word of what was said can stand in it: it takes only values of a known form, and looks through the finished page once more.
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import type { Accepted } from './accepted.ts';
import { Stop } from './authorization.ts';
import type { Message } from './message.ts';

/** What a program says that it was. An adapter reports it, and nothing here believes it without comparing. */
export type Ran = { program: string; version: string; model: string; effort: string; tools: string[]; /** What a program always offers and what does nothing. Used at all, the reading doesn't count. */ helpers?: string[]; connectors: string[]; /** Beyond those that its adapter allows, or `unknown` when the program didn't say. */ otherSkills: string[] };
export type End = keyof typeof ENDS;
export type Reading = {
  began: Date | null; milliseconds: number | null; end: End; exitCode: number | null; ran: Ran | null;
  /** The answer, and everything that was said. Only their hashes are written down. */
  answer: Buffer | null; said: Buffer | null;
  /** What must stand nowhere, such as the login that was lent. */
  secrets: string[];
};

const ENDS = {
  answered: 'It answered.',
  'not started': 'It was not started.',
  'time limit': 'The time limit stopped it.',
  stopped: 'Somebody stopped it.',
  'broken off': 'The runner was ended before the reading was.',
  'another program': 'What ran was not what the authorization names.',
  'another message': 'The model got something other than the message, or something beside it.',
  'another Skill': "It had a Skill that nobody allowed, or it didn't say which it had.",
  'tool used': 'It used a tool.',
  'empty answer': 'Its answer was empty.',
  'cut off': 'The program said that the answer was cut off.',
  error: 'The program ended with an error.',
} as const;

const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');
export const code = (value: string) => `\`${value}\``;
export const table = (heads: string[], rows: string[][]) => [heads, heads.map(() => '---'), ...rows].map(row => `| ${row.join(' | ')} |`).join('\n');
/** A name or a version as programs give them. Anything longer or with other signs is no such thing. */
export const name = (value: string) => { if (!/^[A-Za-z0-9][A-Za-z0-9 ._:+()-]{0,99}$/.test(value)) throw new Stop("what the program reported can't stand in a record"); return value; };
export const names = (values: string[]) => values.map(name).join(', ') || 'none';

/** How what ran differs from what was authorized. */
export function differences({ authorization: { session } }: Pick<Accepted, 'authorization'>, ran: Ran): string[] {
  const pairs: [string, string, string][] = [
    ['program', session.program, ran.program], ['version', session.version, ran.version], ['model', session.model, ran.model], ['effort', session.effort, ran.effort],
    ['tools', '', ran.tools.join(', ')], ['connectors', '', ran.connectors.join(', ')], ['Skills', '', ran.otherSkills.join(', ')],
  ];
  return pairs.filter(([, wanted, was]) => wanted !== was).map(([what]) => what);
}

/** Stops when a login, a folder of this computer or the number of a session stands in a text that will be public. */
export function lookThrough(text: string, secrets: string[]): void {
  const shapes = [/sk-[a-z]+-/i, /eyJ[\w-]{10}/, /\b[A-Za-z]:[\\/]/, /\\\\/, /\/(home|Users|root|tmp|var|private)\//i, /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i];
  if ([...secrets, homedir()].some(secret => secret.length > 1 && text.includes(secret)) || shapes.some(shape => shape.test(text))) throw new Stop('a login, a folder of this computer or the number of a session must not stand in a record');
}

export function recordOf(accepted: Accepted, message: Message, reading: Reading): { path: string; text: string } {
  const { authorization: { id, pin, harness, session }, acceptedIn, path, files, opening, answers = [], scenes = [] } = accepted;
  const { began, milliseconds, end, exitCode, ran, answer, said, secrets } = reading;
  const answered = end === 'answered';
  if (answered && !(began && exitCode === 0 && ran && !differences(accepted, ran).length && said?.length && answer?.toString('utf8').trim())) {
    throw new Stop('this reading can\'t be called answered: something is missing, or what ran is not what was authorized');
  }
  const text = `---
title: "Record of the reading under ${id}"
language: en
---

# Record of the reading under ${id}

${ENDS[end]}${answered ? '' : " **This reading doesn't count.**"}

${table(['', 'Authorized', 'Reported by the program'], [
  ['Program', `${session.program} ${session.version}`, ran ? `${name(ran.program)} ${name(ran.version)}` : 'nothing'],
  ['Model', session.model, ran ? name(ran.model) : 'nothing'],
  ['Effort', session.effort, ran ? name(ran.effort) : 'nothing'],
  ['Tools', 'none', ran ? names(ran.tools) : 'nothing'],
  ...(ran?.helpers?.length ? [['Helpers that it always offers and that do nothing', "can't be taken away", names(ran.helpers)]] : []),
  ['Connectors', 'none', ran ? names(ran.connectors) : 'nothing'],
  ['Other Skills', 'none', ran ? names(ran.otherSkills) : 'nothing'],
])}

${table(['', ''], [
  ['Began (UTC)', began ? began.toISOString().slice(0, 19).replace('T', ' ') : 'never'],
  ['Seconds', `${milliseconds === null ? 'unknown' : Math.round(milliseconds / 1000)} of ${session.minutes * 60}`],
  ['Exit code', exitCode === null ? 'none' : String(exitCode)],
  ['Authorization, accepted in', code(acceptedIn)], ['Texts as of', code(pin)], ['Runner', code(harness)],
])}

## What the reader was given

Before the message stood ${opening ? `our opening text ${code(opening.path)}, SHA-256 ${code(opening.sha256)}, in place of the program's own words` : "the program's own words"}.

One message of ${message.characters} characters, SHA-256 ${code(message.sha256)}, ${session.layout === 'passages' ? 'in passages from these files. They were numbered and stood in another order' : 'from these files in this order'}:

${table(['File', 'SHA-256'], files.map(file => [code(file.path), code(file.sha256)]))}
${answers.length ? `
And the answers of earlier sessions, in the order of their hashes, under the names ${answers.map(({ under }) => JSON.stringify(under)).join(', ')}. The reader wasn't told whose they are:

${table(['Authorization', 'SHA-256 of the answer'], answers.map(one => [code(one.id), code(one.sha256)]))}
` : ''}
${scenes.length ? `
And the scenes of earlier plays, in this order, under the names ${scenes.map(({ under }) => JSON.stringify(under)).join(', ')}:

${table(['Authorization', 'SHA-256 of the scene'], scenes.map(one => [code(one.id), code(one.sha256)]))}
` : ''}## What stays private

Neither the answer nor anything else that was said stands here. While they exist, they can be recognized by this:

${table(['', 'SHA-256'], [['The answer', answer ? code(sha256(answer)) : 'none'], ['Everything that was said', said ? code(sha256(said)) : 'none']])}
`;
  lookThrough(text, secrets);
  return { path: path.replace(/\.md$/, '-record.md'), text };
}
