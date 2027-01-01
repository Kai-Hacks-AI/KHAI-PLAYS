// What a seat has to attend to, worked out from the records as they were last fetched, and what of it is new. Pure: the
// records come in, the signals go out, and nothing here reads Git or the network. Each signal has a key that changes when
// the thing it stands for changes, so a watch names it again then, and never otherwise.

/** One thing a seat may want to know: a key that is the same as long as nothing changed, and a line for people. */
export type Signal = { key: string; line: string };

type Letter = { path: string; seat: string; id: string; text: string };
type Standing = { item: string; state?: string; asked?: string; commissioner?: string; holder?: string; lines: string[] };
type Meeting = { branch: string; tip: string; from: string; with: string[] };
type Pull = { number: number; raiser: string; addressed?: string; head: string; reviews: number; decision: string; open: boolean; updated?: string };

/** The Critic meets a finished work and nothing of its making: no pull request but its own is ever named to it. */
const ownOnly = new Set(['Critic']);

const firstLine = (text: string) => text.split('\n', 1)[0];

/** The letters in the seat's mailbox, arrived or waiting in the queue. A letter repaired in the queue has a new key. */
export const letterSignals = (letters: ReadonlyMap<string, Letter>, seat: string): Signal[] =>
  [...letters.values()].filter(letter => letter.seat === seat).sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, id, text }) => ({ key: `letter ${path} ${id}`, line: `letter ${path}: ${firstLine(text)}` }));

/** Where the seat is next on a commission: one written to it that it can begin, a delivery it accepts, or one returned to it. */
export function itemSignals(standings: Iterable<Standing>, name: string): Signal[] {
  const signals: Signal[] = [];
  for (const { item, state, asked, commissioner, holder, lines } of standings) {
    const why = (state === 'commissioned' || state === 'released') && asked === name ? 'yours to begin'
      : state === 'delivered' && commissioner === name ? 'delivered, yours to accept'
      : state === 'returned' && holder === name ? 'returned to you' : undefined;
    // What the last record asks of the seat, word for word, so that a condition such as "once it has landed" stands there.
    const [, to, asks] = /\|\s*for\s+(?:the\s+)?([^:|]+?)\s*:\s*(.+)$/.exec(lines.at(-1) ?? '') ?? [];
    const quoted = to === name && asks ? ` (${asks})` : '';
    if (why) signals.push({ key: `item ${item} ${state} ${lines.length}`, line: `commission ${item}: ${why}${quoted}` });
  }
  return signals.sort((a, b) => a.line.localeCompare(b.line, 'en', { numeric: true }));
}

/** A meeting the seat convenes or takes part in, each time its branch moves. */
export const meetingSignals = (meetings: Iterable<Meeting>, seat: string): Signal[] =>
  [...meetings].filter(meeting => meeting.from === seat || meeting.with.includes(seat))
    .map(({ branch, tip }) => ({ key: `meeting ${branch} ${tip}`, line: `meeting ${branch} moved to ${tip}` }));

/**
 * The seat's own pull requests, and those whose first line is addressed to it, each time their head, their reviews or
 * their standing change, and once when one closes. The Critic is told of its own alone.
 */
export const pullSignals = (pulls: Iterable<Pull>, name: string): Signal[] =>
  [...pulls].filter(pull => pull.raiser === name || (pull.addressed === name && !ownOnly.has(name))).sort((a, b) => a.number - b.number)
    .map(({ number, raiser, head, reviews, decision, open, updated }) => {
      const which = raiser === name ? `pull request ${number}` : `pull request ${number}, for you`;
      return open
        ? { key: `pull ${number} ${head} ${reviews} ${decision} ${updated ?? ''}`, line: `${which}: ${decision}, ${reviews} review(s), head ${head}` }
        : { key: `pull ${number} closed`, line: `${which}: no longer open` };
    });

/** Where a pull request stands by its reviews: the last one that is more than a comment, and whether it is at this head. */
export function standingOf(reviews: { state: string; commit_id: string }[], head: string): string {
  const last = reviews.filter(({ state }) => state !== 'COMMENTED').at(-1);
  if (!last) return reviews.length ? 'commented' : 'not reviewed';
  return last.commit_id.startsWith(head) ? last.state : `${last.state} at an older head`;
}

/**
 * What of the signals is new, and what to remember. Only what is there now is remembered, so a thing that went away and
 * comes back is named again. Nothing counts as known unless it was named before.
 */
export function fresh(signals: Signal[], remembered: ReadonlySet<string>): { news: Signal[]; remember: string[] } {
  return { news: signals.filter(({ key }) => !remembered.has(key)), remember: signals.map(({ key }) => key) };
}
