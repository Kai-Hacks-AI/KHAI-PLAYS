// Which seat gives signs and which has gone silent while work waits for it, worked out from what each seat leaves behind
// anyway: its commits, the letters and records it sends, its entries in meetings. Pure: the signs and what waits come in,
// one row a seat goes out, and nothing here reads Git or the network. It shows what is and wakes nobody.

/** Something a seat left behind, and when: a commit, a letter or record it sent, a meeting entry, a review. */
export type Sign = { seat: string; at: number; kind: string; what: string };
/** Something that waits for a seat, since when: an open letter to it, or a commission where it is next. */
export type Wait = { seat: string; at: number; kind: 'letter' | 'commission'; what: string; from?: string };
export type State = 'alive' | 'at work' | 'quiet' | 'silent' | 'called';
export type Row = { seat: string; state: State; sign?: Sign; waiting: Wait[]; held: string[] };

/**
 * Seats that run only when somebody starts them. Their silence is no fault, so they are never silent. Each seat says once
 * whether it is there all the time or is called; until it has said so, it counts as there all the time.
 */
export const calledSeats = new Set(['critic', 'colombina']);

/** The Critic meets a finished work and nothing of its making: only whether the seat has given a sign is shown. */
export const signOnly = new Set(['critic']);

/** The last sign of each seat. */
export function lastSigns(signs: Iterable<Sign>): Map<string, Sign> {
  const last = new Map<string, Sign>();
  for (const sign of signs) if (!(last.get(sign.seat)?.at! >= sign.at)) last.set(sign.seat, sign);
  return last;
}

/**
 * Where each seat stands. What waits counts only if it came after the seat's last sign, since what came before it the seat
 * has seen, and a letter it has not answered is for the post to show, not a fault. A seat that holds a claimed commission is
 * at work, whatever waits. Nothing waiting is quiet. Waiting longer than `limit` with nothing claimed is silent. Waiting
 * less is alive.
 */
export function rows(seats: string[], signs: Iterable<Sign>, waits: Iterable<Wait>, held: ReadonlyMap<string, string[]>,
  now: number, limit: number, called: ReadonlySet<string> = calledSeats): Row[] {
  const last = lastSigns(signs);
  const waiting = Map.groupBy([...waits], ({ seat }) => seat);
  return seats.map(seat => {
    const sign = last.get(seat);
    const since = (waiting.get(seat) ?? []).filter(({ at }) => !sign || at > sign.at).sort((a, b) => a.at - b.at);
    const claimed = held.get(seat) ?? [];
    const state: State = called.has(seat) ? 'called'
      : claimed.length ? 'at work'
      : !since.length ? 'quiet'
      : now - since[0].at > limit ? 'silent'
      : 'alive';
    return { seat, state, sign, waiting: since, held: claimed };
  });
}

const minutes = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60_000));
  return m < 120 ? `${m} min` : m < 48 * 60 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`;
};
const clock = (at: number) => new Date(at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

/** One block a seat, for people. For the Critic, only whether and when it gave a sign, and how much waits since when. */
export function show(row: Row, name: string, now: number): string {
  const { seat, state, sign, waiting, held } = row;
  const hidden = signOnly.has(seat);
  const head = `${name}: ${state}`;
  const signLine = sign ? `  last sign ${clock(sign.at)}, ${minutes(now - sign.at)} ago${hidden ? '' : `: ${sign.kind} ${sign.what}`}` : '  no sign in the time looked at';
  const out = [head, signLine];
  if (held.length && !hidden) out.push(`  holds, claimed: ${held.join(', ')}`);
  if (waiting.length) {
    out.push(`  waits since then: ${waiting.length}, the oldest for ${minutes(now - waiting[0].at)}`);
    if (!hidden) for (const { kind, what, at } of waiting) out.push(`  - ${kind} ${what}, ${minutes(now - at)}`);
  }
  return out.join('\n');
}
