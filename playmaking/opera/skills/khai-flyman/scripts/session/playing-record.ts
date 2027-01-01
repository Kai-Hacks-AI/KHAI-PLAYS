// Writes the public page about one play, also about one that failed. The same rule as for a reading: only values of a known form,
// no login, no folder of this computer, no number of a conversation, and no word of what was said.
import type { AcceptedPlaying } from './accepted.ts';
import { PARTS, type Part } from './authorization.ts';
import type { Message } from './message.ts';
import { code, lookThrough, name, names, table } from './record.ts';
import type { Turn, TurnEnd } from './turn.ts';

/** How a play ended, or one message of it. */
export const PLAY_ENDS: Record<Exclude<TurnEnd, 'done'> | 'played' | 'empty answer' | 'held back', string> = {
  played: 'It was played to the end.',
  'added later': 'In a later turn the program added words of its own that the trial doesn\'t have.',
  'empty answer': 'One of the two said nothing.',
  'held back': 'The words of the one were not handed on, because the program would have taken them for more than text.',
  'not started': 'The program was not started.',
  'time limit': 'The time limit stopped it.',
  stopped: 'Somebody stopped it.',
  'broken off': 'The runner was ended before the play was.',
  'another program': 'What ran was not what the authorization names.',
  'another Skill': 'One of the two was offered Skills, and none is allowed.',
  'another message': 'The model got something else beside the messages than in the trial, or not all of them.',
  error: 'The program ended with an error or without a result.',
};
export type PlayEnd = keyof typeof PLAY_ENDS;
export type Play = { end: PlayEnd; /** Where it ended, if not at the end. */ where: { part: Part; number: number } | null; turns: Record<Part, Turn[]>; /** The hash of the whole scene. */ scene: string | null };

export function recordOfPlaying({ authorization: { id, pin, harness, session }, acceptedIn, path, parts }: AcceptedPlaying, told: Record<Part, Message>, { end, where, turns, scene }: Play, isReserve: boolean, secrets: string[]): { path: string; text: string } {
  const last = (part: Part) => turns[part].findLast(turn => turn.ran)?.ran ?? null;
  const both = (what: (ran: NonNullable<Turn['ran']>) => string) => PARTS.map(part => { const ran = last(part); return ran ? what(ran) : 'nothing'; });
  const all = [...turns.director, ...turns.performer];
  const rounds = turns.performer.filter(turn => turn.end === 'done').length;
  const inOrder = Array.from({ length: session.turns }, (_, at) => PARTS.flatMap(part => turns[part][at] ? [{ part, turn: turns[part][at] }] : [])).flat();
  const text = `---
title: "Record of the play under ${id}"
language: en
---

# Record of the play under ${id}

${isReserve ? 'This is the reserve. The first play failed for a technical reason, and it has a page of its own. ' : ''}${PLAY_ENDS[end]}${end === 'played' ? '' : `${where ? ` That was at the ${where.part}, turn ${where.number}.` : ''} **This play doesn't count.**`}

${table(['', 'Authorized', 'Reported for the director', 'Reported for the performer'], [
  ['Program', `${session.program} ${session.version}`, ...both(ran => `${name(ran.program)} ${name(ran.version)}`)],
  ['Model', session.model, ...both(ran => name(ran.model))],
  ['Effort', session.effort, ...both(ran => name(ran.effort))],
  ['Tools', 'none', ...both(ran => names(ran.tools))],
  ['Connectors', 'none', ...both(ran => names(ran.connectors))],
  ['Skills', 'none', ...both(ran => names(ran.otherSkills))],
])}

${table(['', ''], [
  ['Turns', `${rounds} of ${session.turns}`],
  ['Seconds', `${all.some(turn => turn.milliseconds === null) ? 'unknown' : Math.round(all.reduce((sum, turn) => sum + turn.milliseconds!, 0) / 1000)} of ${session.minutes * 60}`],
  ['Authorization, accepted in', code(acceptedIn)], ['Texts as of', code(pin)], ['Runner', code(harness)],
])}

## What the two were given

${PARTS.map(part => `**The ${part}** heard first ${told[part].characters} characters, SHA-256 ${code(told[part].sha256)}${part === 'performer' ? ', and after them the first scene' : ''}, from these files in this order. Before them stood ${parts[part].opening ? `our opening text ${code(parts[part].opening.path)}, SHA-256 ${code(parts[part].opening.sha256)}, in place of the program's own words` : "the program's own words"}.

${table(['File', 'SHA-256'], parts[part].files.map(file => [code(file.path), code(file.sha256)]))}`).join('\n\n')}

## The turns

From then on each heard exactly what the other had said, and nothing else. Neither saw the other's page of what to do.

${inOrder.length ? table(['Turn', 'Who', 'Began (UTC)', 'Seconds', 'What the program added', 'SHA-256 of the message', 'SHA-256 of everything that was said'], inOrder.map(({ part, turn }) => [
  String(turn.number), part, turn.began ? turn.began.slice(0, 19).replace('T', ' ') : 'never', turn.milliseconds === null ? 'unknown' : String(Math.round(turn.milliseconds / 1000)), turn.told || 'not compared', code(turn.message), turn.said ? code(turn.said) : 'none',
])) : 'None.'}

## What is not written here

Neither the scene nor the raw transcript stands in this record. The raw transcript stays private; whether the scene is published beside this record depends on the round. While the scene exists, it can be recognized by its SHA-256: ${scene ? code(scene) : 'there is none'}.
`;
  lookThrough(text, secrets);
  return { path: path.replace(/\.md$/, isReserve ? '-record-reserve.md' : '-record.md'), text };
}
