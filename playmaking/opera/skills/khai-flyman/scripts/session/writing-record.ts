// Writes the public page about one writing session, also about one that failed. The same rule as for a reading: only values of a known form,
// no login, no folder of this computer, no number of the conversation, and no word of what was said or sent.
import type { AcceptedWriting } from './accepted.ts';
import { SKILLS, WRITING_TOOLS } from './authorization.ts';
import { inPlace, type Finished } from './making.ts';
import type { Message } from './message.ts';
import { code, lookThrough, name, names, table } from './record.ts';
import { ENDS, type Turn } from './turn.ts';

/** A name of a file that an author chose. Anything else in its place could be a word of the session. */
const file = (path: string) => code(/^[\w.-]+(\/[\w.-]+)*$/.test(path) ? path : 'a file with another kind of name');

export function recordOfWriting({ authorization: { id, pin, harness, session }, acceptedIn, path }: AcceptedWriting, message: Message, given: Record<string, string>, turns: Turn[], finished: Finished, isReserve: boolean, secrets: string[]): { path: string; text: string } {
  const last = turns.at(-1)!;
  const ran = [...turns].reverse().find(turn => turn.ran)?.ran ?? null;
  const rewritten = (one: string) => inPlace(session.makes, one) && last.work[one] !== given[one];
  const made = Object.entries(last.work).filter(([one]) => !(one in given) || rewritten(one));
  const changed = Object.entries(given).filter(([one, hash]) => last.work[one] !== hash && !rewritten(one)).map(([one]) => one);
  const olds = [...new Map(session.makes.flatMap(({ rewrites }) => rewrites ? [[rewrites.path, rewrites] as const] : [])).values()];
  const good = turns.every(({ end }) => end === 'done' || end === 'added later');
  const text = `---
title: "Record of the writing session under ${id}"
language: en
---

# Record of the writing session under ${id}

${isReserve ? 'This is the reserve. The first session failed for a technical reason, and it has a page of its own. ' : ''}${ENDS[last.end]}${good ? '' : ' **This session is over.**'} ${last.end === 'broken off' ? 'What lay in the folder at the end is not known.' : changed.length ? `**The author changed ${changed.length} of the files that were given:** ${changed.map(file).join(', ')}.` : `Every ${olds.length ? 'other ' : ''}file that the author was given is unchanged.`}

${table(['', 'Authorized', 'Reported by the program'], [
  ['Program', `${session.program} ${session.version}`, ran ? `${name(ran.program)} ${name(ran.version)}` : 'nothing'],
  ['Model', session.model, ran ? name(ran.model) : 'nothing'],
  ['Effort', session.effort, ran ? name(ran.effort) : 'nothing'],
  ['Tools', [...WRITING_TOOLS].sort().join(', '), ran ? names([...ran.tools].sort()) : 'nothing'],
  ['Connectors', 'none', ran ? names(ran.connectors) : 'nothing'],
  [`Skills beside ${session.skill}`, 'none', ran ? names(ran.otherSkills) : 'nothing'],
])}

${table(['', ''], [
  ['Authorization, accepted in', code(acceptedIn)], ['Brief as of', code(pin)], ['Runner', code(harness)],
  ['Minutes', `${turns.some(turn => turn.milliseconds === null) ? 'unknown' : Math.round(turns.reduce((all, turn) => all + turn.milliseconds!, 0) / 60_000)} of ${session.minutes}`],
])}

## Messages

The first has ${message.characters} characters. Each later one is what the Skill found in the prose, with the lines of the author’s own pages, and nothing else. The runner asked the Skill itself, about the pages as they were then.

${table(['', 'Began (UTC)', 'Seconds', 'End', 'What the program added', 'SHA-256 of the message'], turns.map(turn => [
  String(turn.number), turn.began ? turn.began.slice(0, 19).replace('T', ' ') : 'never', turn.milliseconds === null ? 'unknown' : String(Math.round(turn.milliseconds / 1000)), ENDS[turn.end], turn.told || 'not compared', code(turn.message),
]))}

## What the author made

The author writes pages of prose. The runner makes the finished files out of them, with the technical lines that the Skill asks for.

${made.length ? table(['Page', 'SHA-256 of the page', 'SHA-256 of the finished file'], made.map(([one, hash]) => [file(one), code(hash), !session.makes.some(({ path }) => path === one || path.endsWith('/') && one.startsWith(path)) ? 'not asked for' : finished[one]?.page === hash && finished[one].file ? code(finished[one].file) : 'not made yet'])) : 'Nothing.'}

${olds.length ? `## What was there already

What stands above such a text stayed as it was. The author got its prose.

${table(['Text', 'SHA-256 in the repository', 'SHA-256 of what the author got', 'Afterwards'], olds.map(({ path, sha256 }) => [code(path), code(sha256), code(given[path]), !session.makes.some(one => one.path === path) ? 'stays, and the new text lies beside it' : last.end === 'broken off' ? 'not known' : rewritten(path) ? 'rewritten' : 'left as it was']))}

` : ''}## What the author was given

The Skill lay where the program looks for it. Here it has its path in the repository. The author got the prose of these files, without the technical lines above it.

${table(['File', 'SHA-256 in the repository', 'SHA-256 of what the author got'], session.inputs.map(one => [code(one.path), code(one.sha256), code(given[placeInRoom(one.path)])]))}

The first message is ${code(session.message.path)}, SHA-256 ${code(session.message.sha256)}, without its front matter.

## What stays private

The words of the session. While they exist, they can be recognized by this:

${table(['Message', 'SHA-256 of everything that was said'], turns.map(turn => [String(turn.number), turn.said ? code(turn.said) : 'none']))}
`;
  lookThrough(text, secrets);
  return { path: path.replace(/\.md$/, isReserve ? '-record-reserve.md' : '-record.md'), text };
}

/** Where a file of the repository lies in the author's folder. */
export const placeInRoom = (path: string) => path.startsWith(`${SKILLS}/`) ? `.claude/skills/${path.slice(SKILLS.length + 1)}` : path;
