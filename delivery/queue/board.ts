// The board: where every commission stands, and which letters wait for the Owner. The same commits always give the same
// board, sign for sign. No clock has a say in it, and what can't be read is named.
import { isScope, type Standing, type State } from './commissions.ts';
import { isSeat, owner, seats } from './envelope.ts';
import { due } from './letters.ts';
import type { Found } from './store.ts';

const columns: State[] = ['Commissioned', 'Claimed', 'Created', 'Closed'];
const closedShown = 20;
const cell = (text: string) => text.replaceAll('\\', '\\\\').replaceAll('|', '\\|').replace(/[<>*_`[\]]/g, sign => `\\${sign}`);

function details(one: Standing): string[] {
  const { state, asked, holder, commissioner, last, unanswered, reviewed } = one;
  const by = seats[commissioner];
  if (state === 'Commissioned') return [asked ? `for ${seats[asked]}` : 'for any seat'];
  if (state === 'Claimed') return [`held by ${seats[holder!]}`, ...last === 'returned' ? [`returned by ${by}`] : []];
  if (state === 'Created') return [`held by ${seats[holder!]}`, `last: ${last}`, reviewed!, ...unanswered.length ? [`${unanswered.length === 1 ? 'one review' : `${unanswered.length} reviews`} without an answer`] : []];
  return [commissioner === holder ? `${by} accepted its own work` : `accepted by ${by}`, reviewed!];
}

/** Asked for everything, for one scope with all that lies beneath it, or for one seat. */
export function board(found: Found, asked?: string): string {
  const seat = asked !== undefined && isSeat(asked) ? asked : undefined;
  if (asked !== undefined && !seat && !isScope(asked) && !found.standings.some(({ scope }) => scope.startsWith(`${asked}/`))) throw new Error(`There is no seat and no scope ${JSON.stringify(asked)}.`);
  const all = found.standings.filter(one => seat ? [one.commissioner, one.asked, one.holder].includes(seat)
    : asked === undefined || one.scope === asked || one.scope.startsWith(`${asked}/`));
  const names = new Map(found.standings.map(one => [one.commission, one.folder]));
  const lists = columns.map(state => {
    const list = all.filter(one => one.state === state);
    // The newest that were closed come first, and older ones are counted. Nothing else is cut.
    if (state === 'Closed') list.sort((a, b) => a.records.at(-1)!.sent < b.records.at(-1)!.sent ? 1 : a.records.at(-1)!.sent > b.records.at(-1)!.sent ? -1 : a.commission < b.commission ? -1 : 1);
    const cells = list.slice(0, state === 'Closed' ? closedShown : undefined).map(one =>
      [`**${cell(one.folder)}**`, cell(one.subject), ...details(one), ...one.partOf ? [`part of ${cell(names.get(one.partOf) ?? one.partOf)}`] : [],
        ...state !== 'Closed' && one.notes.length ? [one.notes.length === 1 ? 'one note' : `${one.notes.length} notes`] : []].join('<br>'));
    if (list.length > cells.length) cells.push(`and ${list.length - cells.length} more`);
    return { title: `${state} (${list.length})`, cells };
  });
  const row = (cells: string[]) => `| ${cells.join(' | ')} |`;
  const rows = Array.from({ length: Math.max(...lists.map(({ cells }) => cells.length)) }, (_, at) => row(lists.map(({ cells }) => cells[at] ?? '')));
  const withdrawn = all.filter(({ state }) => state === 'Withdrawn').map(one => `${cell(one.folder)}, by ${one.withdrawnBy === owner ? '**the Owner**' : seats[one.withdrawnBy!]} on ${one.records.at(-1)!.sent.slice(0, 10)}${one.creation ? '; one creation, not accepted' : ''}`);
  const waiting = found.letters.filter(letter => due(letter, found.letters).includes(owner));
  return [
    `# The board${asked ? `: ${seat ? seats[seat] : asked}` : ''}`,
    `Made from ${[...found.commits].map(([branch, commit]) => `\`${branch}\` at \`${commit}\``).join(', ')}.`,
    [row(lists.map(({ title }) => title)), row(columns.map(() => '---')), ...rows].join('\n'),
    `Withdrawn: ${withdrawn.length || 'nothing'}.${withdrawn.map(line => `\n- ${line}`).join('')}`,
    `## Letters that wait for the Owner\n\n${waiting.map(({ subject, from, sent, wants }) => `- **${cell(subject)}**, from ${seats[from] ?? 'the Owner'}, ${sent.slice(0, 10)}: ${cell(wants!)}`).join('\n') || 'None.'}`,
    ...found.problems.length ? [`## What can't be read\n\n${found.problems.map(({ path, message }) => `- ${cell(path)}: ${cell(message)}`).join('\n')}`] : [],
    ...found.old ? [`In the old form: ${found.old}. They wait to be moved and aren't on this board.`] : [],
  ].join('\n\n') + '\n';
}
