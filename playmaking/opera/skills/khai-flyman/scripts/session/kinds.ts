// The kinds of session. Each brings its own steps, and the command knows only these. A new kind is a new line here, beside its fields and rules in authorization.ts.
import type { Role } from './authorization.ts';
import { Stop } from './authorization.ts';
import { checkPlaying, setUpPlaying, startPlaying } from './playing.ts';
import { checkResearching, setUpResearching, startResearching } from './researching.ts';
import { check, setUp, start, type Stage } from './session.ts';
import { checkWriting, giveBack, setUpWriting, startWriting } from './writing.ts';

export type More = { tale: string | null; reserve: boolean };
export type Kind = {
  /** As one says it. */
  name: string;
  /** Which words this kind takes beside the step. */
  takes: (keyof More)[];
  check(stage: Stage, unit: string, id: string, more: More): Promise<boolean>;
  setup(stage: Stage, unit: string, id: string, more: More): void;
  start(stage: Stage, unit: string, id: string): Promise<void>;
  /** Only where something can go back. */
  return?(stage: Stage, unit: string, id: string, seen: string | null): Promise<boolean>;
};

export const KINDS: Record<Role, Kind> = {
  reading: { name: 'a reading', takes: [], check, setup: setUp, start },
  writing: { name: 'a writing session', takes: ['tale', 'reserve'], check: checkWriting, setup: setUpWriting, start: startWriting, return: giveBack },
  playing: { name: 'a play in turns', takes: ['reserve'], check: checkPlaying, setup: setUpPlaying, start: startPlaying },
  researching: { name: 'a research session', takes: ['reserve'], check: checkResearching, setup: setUpResearching, start: startResearching },
};

export function kindFor(role: Role, { tale, reserve }: More): Kind {
  const kind = KINDS[role];
  if (tale && !kind.takes.includes('tale')) throw new Stop(`${kind.name} has no tale`);
  if (reserve && !kind.takes.includes('reserve')) throw new Stop(`the reserve of ${kind.name} needs a room that you have put aside yourself`);
  return kind;
}
