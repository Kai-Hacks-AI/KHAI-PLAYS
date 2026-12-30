// Writes the public page about one research session, also about one that failed. The same rule as for a reading, and one thing more:
// every query and every page that was opened stands in it, so that anybody can go the same way again. What the pages say belongs to others and stays out.
import { homedir } from 'node:os';
import type { AcceptedResearching } from './accepted.ts';
import { RESEARCH_TOOLS } from './authorization.ts';
import type { Message } from './message.ts';
import { code, lookThrough, name, names, table } from './record.ts';
import { sha256 } from './room.ts';
import type { Turn, TurnEnd } from './turn.ts';
import { isPrivate, type Look } from './web.ts';

export const RESEARCH_ENDS: Record<Exclude<TurnEnd, 'done'> | 'answered' | 'empty answer', string> = {
  answered: 'It came to an end.',
  'empty answer': 'Its answer was empty.',
  'added later': 'In the meantime the program added words of its own that the trial doesn\'t have.',
  'not started': 'The program was not started.',
  'time limit': 'The time limit stopped it.',
  stopped: 'Somebody stopped it.',
  'broken off': 'The runner was ended before the session was.',
  'another program': 'What ran was not what the authorization names.',
  'another Skill': 'It was offered a Skill of the program, and none is allowed.',
  'another message': 'The model got something else beside the message than in the trial.',
  error: 'The program ended with an error or without a result.',
};
export type ResearchEnd = keyof typeof RESEARCH_ENDS;
export type Research = { end: ResearchEnd; turn: Turn; looks: Look[]; answer: string | null };

/** A query or an address as it was, in a cell of a table. If something private may stand in it, only its hash does. */
export function shown(text: string, secrets: string[]): string {
  const known = [...secrets, homedir()].filter(one => one.length > 1);
  if (isPrivate(text, known)) return `not shown, because something private may stand in it. SHA-256 ${code(sha256(text))}`;
  const plain = text.replace(/\s+/g, ' ').replaceAll('`', "'").replaceAll('|', '¦').trim();
  return code(plain.length > 500 ? `${plain.slice(0, 500)}…` : plain || ' ');
}

export function recordOfResearching({ authorization: { id, pin, harness, session }, acceptedIn, path, files, opening }: AcceptedResearching, message: Message, { end, turn, looks, answer }: Research, isReserve: boolean, secrets: string[]): { path: string; text: string } {
  const { ran } = turn;
  const went = (kind: Look['kind']) => looks.filter(look => look.kind === kind && look.refused === null).length;
  const [before, after] = [`---
title: "Record of the research under ${id}"
language: en
---

# Record of the research under ${id}

${isReserve ? 'This is the reserve. The first session failed for a technical reason, and it has a page of its own. ' : ''}${RESEARCH_ENDS[end]}${end === 'answered' ? '' : " **This session doesn't count.**"}

${table(['', 'Authorized', 'Reported by the program'], [
  ['Position', code(session.position), 'given with the message'],
  ['Program', `${session.program} ${session.version}`, ran ? `${name(ran.program)} ${name(ran.version)}` : 'nothing'],
  ['Model', session.model, ran ? name(ran.model) : 'nothing'],
  ['Effort', session.effort, ran ? name(ran.effort) : 'nothing'],
  ['Tools', RESEARCH_TOOLS.join(', '), ran ? names(ran.tools.map(one => one.replaceAll('_', ' ').replace(/^mcp  web  open$/, 'open').replace('WebSearch', 'search'))) : 'nothing'],
  ['Connectors', 'none', ran ? names(ran.connectors) : 'nothing'],
  ['Skills of the program', 'none', ran ? names(ran.otherSkills) : 'nothing'],
])}

${table(['', ''], [
  ['Began (UTC)', turn.began ? turn.began.slice(0, 19).replace('T', ' ') : 'never'],
  ['Seconds', `${turn.milliseconds === null ? 'unknown' : Math.round(turn.milliseconds / 1000)} of ${session.minutes * 60}`],
  ['Searches', `${went('search')} of ${session.searches}`], ['Pages', `${went('page')} of ${session.pages}`],
  ['What the program added', turn.told || 'not compared'],
  ['Authorization, accepted in', code(acceptedIn)], ['Texts as of', code(pin)], ['Runner', code(harness)],
])}

## What it was given

Before the message stood ${opening ? `our opening text ${code(opening.path)}, SHA-256 ${code(opening.sha256)}, in place of the program's own words` : "the program's own words"}.

One message of ${message.characters} characters, SHA-256 ${code(message.sha256)}, from these files in this order:

${table(['File', 'SHA-256'], files.map(file => [code(file.path), code(file.sha256)]))}

## Where it looked
`, `
## What stays private

The answer and everything else that was said, and the words of the pages, which belong to others. While they exist, they can be recognized by this:

${table(['', 'SHA-256'], [['The answer', answer?.trim() ? code(sha256(answer)) : 'none'], ['Everything that was said', turn.said ? code(turn.said) : 'none']])}
`];
  // The queries and addresses have been looked through one by one. A public address may hold a word that looks like a folder.
  lookThrough(before + after, secrets);
  const way = looks.length ? table(['Time (UTC)', 'What', 'Asked for', 'What came of it'], looks.map(({ at, kind, asked, refused, final, status, sha256: hash }) => [
    at.slice(11, 19), kind === 'search' ? 'search' : 'page', shown(asked, secrets),
    refused !== null ? `nothing: ${kind === 'page' && /reached|leads/.test(refused) ? "it couldn't be opened" : refused.split(':')[0].replaceAll('|', '¦')}`
      : kind === 'search' ? 'it went out' : `${final && final !== asked ? `it led to ${shown(final, secrets)}, ` : ''}answered with ${status}, SHA-256 of the page as it came: ${code(hash!)}`,
  ])) : 'Nowhere.';
  return { path: path.replace(/\.md$/, isReserve ? '-record-reserve.md' : '-record.md'), text: `${before}\nEvery query and every page, in their order. A query went to the search of the program's maker, and a page was opened by the runner.\n\n${way}\n${after}` };
}
