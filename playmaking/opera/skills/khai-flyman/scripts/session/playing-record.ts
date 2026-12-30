// Writes the public page about one play, also about one that failed. The same rule as for a reading: only values of a known form,
// no login, no folder of this computer, no number of a conversation, and no word of what was said.
import type { AcceptedPlaying } from './accepted.ts';
import { nameOf, partsOf, type Part } from './authorization.ts';
import type { Message } from './message.ts';
import { code, lookThrough, name, names, table } from './record.ts';
import type { Turn, TurnEnd } from './turn.ts';

/** How a play ended, or one message of it. */
export const PLAY_ENDS: Record<Exclude<TurnEnd, 'done'> | 'played' | 'empty answer' | 'for nobody' | 'held back', string> = {
  played: 'It was played to the end.',
  'added later': 'In a later turn the program added words of its own that the trial doesn\'t have.',
  'empty answer': 'One of them said nothing.',
  'for nobody': 'What the Director said was for nobody here, or for a name that isn\'t in the cast. So nobody heard it.',
  'held back': 'The words of one of them were not handed on, because the program would have taken them for more than text.',
  'not started': 'The program was not started.',
  'time limit': 'The time limit stopped it.',
  stopped: 'Somebody stopped it.',
  'broken off': 'The runner was ended before the play was.',
  'another program': 'What ran was not what the authorization names.',
  'another Skill': 'One of them was offered Skills, and none is allowed.',
  'another message': 'The model got something else beside the messages than in the trial, or not all of them.',
  error: 'The program ended with an error or without a result.',
};
export type PlayEnd = keyof typeof PLAY_ENDS;
export type Play = { end: PlayEnd; /** Where it ended, if not at the end. */ where: { part: Part; turn: number } | null; /** Who spoke in which turn, and which message to them that was. */ order: { part: Part; turn: number; number: number }[]; /** How often it went round whole. */ rounds: number; /** The hash of the whole scene. */ scene: string | null };

export function recordOfPlaying({ authorization: { id, pin, harness, session }, acceptedIn, path, parts }: AcceptedPlaying, told: Partial<Record<Part, Message>>, { end, where, order, rounds, scene }: Omit<Play, 'order'> & { order: { part: Part; turn: number; one: Turn }[] }, isReserve: boolean, secrets: string[]): { path: string; text: string } {
  const cast = partsOf(session);
  const who = (part: Part) => nameOf(session, part);
  const alone = session.performers.length === 1;
  const each = (what: (ran: NonNullable<Turn['ran']>) => string) => cast.map(part => { const ran = order.findLast(turn => turn.part === part && turn.one.ran)?.one.ran; return ran ? what(ran) : 'nothing'; });
  const all = order.map(({ one }) => one);
  const silent = cast.filter(part => !order.some(turn => turn.part === part)).map(who);
  const text = `---
title: "Record of the play under ${id}"
language: en
---

# Record of the play under ${id}

${isReserve ? 'This is the reserve. The first play failed for a technical reason, and it has a page of its own. ' : ''}${PLAY_ENDS[end]}${end === 'played' ? '' : `${where ? ` That was at ${who(where.part)}, turn ${where.turn}.` : ''} **This play doesn't count.**`}

${table(['', 'Authorized', ...cast.map(part => `Reported for ${who(part)}`)], [
  ['Program', `${session.program} ${session.version}`, ...each(ran => `${name(ran.program)} ${name(ran.version)}`)],
  ['Model', session.model, ...each(ran => name(ran.model))],
  ['Effort', session.effort, ...each(ran => name(ran.effort))],
  ['Tools', 'none', ...each(ran => names(ran.tools))],
  ['Connectors', 'none', ...each(ran => names(ran.connectors))],
  ['Skills', 'none', ...each(ran => names(ran.otherSkills))],
])}

${table(['', ''], [
  ['Turns', `${rounds} of ${session.turns}`],
  ['Seconds', `${all.some(turn => turn.milliseconds === null) ? 'unknown' : Math.round(all.reduce((sum, turn) => sum + turn.milliseconds!, 0) / 1000)} of ${session.minutes * 60}`],
  ['Authorization, accepted in', code(acceptedIn)], ['Texts as of', code(pin)], ['Runner', code(harness)],
])}

## Who held what

${cast.map(part => `**${part === 'director' ? 'The director' : who(part)}** heard first ${told[part]!.characters} characters, SHA-256 ${code(told[part]!.sha256)}${part === 'director' ? '' : ', and after them the first words that were meant for them'}, from these files in this order. Before them stood ${parts[part].opening ? `our opening text ${code(parts[part].opening.path)}, SHA-256 ${code(parts[part].opening.sha256)}, in place of the program's own words` : "the program's own words"}.

${table(['File', 'SHA-256'], parts[part].files.map(file => [code(file.path), code(file.sha256)]))}`).join('\n\n')}

## The turns

${alone ? 'From then on each heard exactly what the other had said, and nothing else.' : 'From then on each performer heard only what the director had put under their name, word for word. The director heard every answer, under the name of who gave it. No performer heard another, unless the director passed it on.'} Nobody saw another's page of what to do.${end === 'played' && silent.length ? ` Nobody spoke to ${silent.join(', ')}.` : ''}

${order.length ? table(['Turn', 'Who', 'Began (UTC)', 'Seconds', 'What the program added', 'SHA-256 of the message', 'SHA-256 of everything that was said'], order.map(({ part, turn: at, one: turn }) => [
  String(at), who(part), turn.began ? turn.began.slice(0, 19).replace('T', ' ') : 'never', turn.milliseconds === null ? 'unknown' : String(Math.round(turn.milliseconds / 1000)), turn.told || 'not compared', code(turn.message), turn.said ? code(turn.said) : 'none',
])) : 'None.'}

## What stays private

The scene itself and everything else that was said. While the scene exists, it can be recognized by its SHA-256: ${scene ? code(scene) : 'there is none'}.
`;
  lookThrough(text, secrets);
  return { path: path.replace(/\.md$/, isReserve ? '-record-reserve.md' : '-record.md'), text };
}
