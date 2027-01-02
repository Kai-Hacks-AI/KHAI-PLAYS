// Which seat gives signs and which has gone silent while something is owed by it, worked out from what each seat leaves
// behind anyway: its commits, the letters and records it sends, its entries in meetings. Pure: the engagements, the signs
// and what is owed come in, one row a seat goes out, and nothing here reads Git or the network. It shows what is and wakes
// nobody.

/** Something a seat left behind, and when: a commit, a letter or record it sent, a meeting entry, a review. */
export type Sign = { seat: string; at: number; kind: string; what: string };
/** Something a seat owes, since when: an open letter that asks something of it, or a commission where it is next. */
export type Wait = { seat: string; at: number; kind: 'letter' | 'commission'; what: string; from?: string };
/** A commission a seat has claimed and not yet delivered or released, since when. */
export type Claim = { seat: string; at: number; what: string };
/**
 * Whether somebody should be there, as the engagements say: standing (held, and there all the time), called (held, and run
 * only when somebody starts it), or vacant (nobody holds the role).
 */
export type Presence = { there: 'standing' | 'called' | 'vacant'; holders: number };
export type State = 'silent' | 'alive' | 'at work' | 'quiet' | 'called' | 'vacant';
export type Row = { seat: string; state: State; presence: Presence; sign?: Sign; owed: Wait[]; claims: Claim[] };

/** The word in an engagement's allowances that says its holder runs only when somebody starts it. */
export const calledWord = 'called';

/** The Critic meets a finished work and nothing of its making: of what it owes, only from whom and since when. */
export const signOnly = new Set(['critic']);

/** Where each role stands by its engagements: how many hold it, and whether any holder is there all the time. */
export function presence(held: { allowances: string[] }[]): Presence {
  if (!held.length) return { there: 'vacant', holders: 0 };
  return { there: held.every(({ allowances }) => allowances.includes(calledWord)) ? 'called' : 'standing', holders: held.length };
}

/** The last sign of each seat. */
export function lastSigns(signs: Iterable<Sign>): Map<string, Sign> {
  const last = new Map<string, Sign>();
  for (const sign of signs) if (!(last.get(sign.seat)?.at! >= sign.at)) last.set(sign.seat, sign);
  return last;
}

/**
 * Where each seat stands, from three things kept apart: whether somebody should be there, its last sign, and everything it
 * owes, whatever it has done since. A sign given elsewhere shows that somebody is there, not that the post was read, so what
 * is owed never drops out because of a later sign.
 *
 * Vacant and called come from the engagements. Nothing owed is quiet. A sign within `limit` is alive. A claim younger than
 * `claimLimit` is at work, since a seat at work may leave nothing behind for a while; an older claim no longer covers it.
 * Otherwise, once the oldest thing owed has waited longer than `limit`, the seat is silent: somebody should be there, there
 * was no sign for a while, and something is owed.
 */
export function rows(seats: string[], presences: ReadonlyMap<string, Presence>, signs: Iterable<Sign>, waits: Iterable<Wait>,
  claims: Iterable<Claim>, now: number, limit: number, claimLimit: number): Row[] {
  const last = lastSigns(signs);
  const owedBy = Map.groupBy([...waits], ({ seat }) => seat);
  const claimedBy = Map.groupBy([...claims], ({ seat }) => seat);
  return seats.map(seat => {
    const there = presences.get(seat) ?? { there: 'vacant', holders: 0 };
    const sign = last.get(seat);
    const owed = [...owedBy.get(seat) ?? []].sort((a, b) => a.at - b.at);
    const held = [...claimedBy.get(seat) ?? []].sort((a, b) => a.at - b.at);
    const state: State = there.there === 'vacant' ? 'vacant'
      : there.there === 'called' ? 'called'
      : !owed.length ? 'quiet'
      : sign && now - sign.at <= limit ? 'alive'
      : held.some(({ at }) => now - at <= claimLimit) ? 'at work'
      : now - owed[0].at > limit ? 'silent'
      : 'alive';
    return { seat, state, presence: there, sign, owed, claims: held };
  });
}

const minutes = (ms: number) => {
  const m = Math.max(0, Math.round(ms / 60_000));
  return m < 120 ? `${m} min` : m < 48 * 60 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} days`;
};
const clock = (at: number) => new Date(at).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

/**
 * One block a seat, for people: who should be there, the last sign, what is owed. Of the letters owed the number, the oldest
 * and the newest three, or all of them with `all`; every commission. For the Critic, only whether and when it gave a sign, of
 * each letter owed from whom and since when, and how many commissions wait, unnamed.
 */
export function show(row: Row, name: string, now: number, all = false): string {
  const { seat, state, presence: { there, holders }, sign, owed, claims } = row;
  const hidden = signOnly.has(seat);
  const out = [`${name}: ${state}`];
  out.push(there === 'vacant' ? '  nobody holds the role' : `  ${there}, held by ${holders}`);
  out.push(sign ? `  last sign ${clock(sign.at)}, ${minutes(now - sign.at)} ago${hidden ? '' : `: ${sign.kind} ${sign.what}`}` : '  no sign in the time looked at');
  if (claims.length && !hidden) for (const { what, at } of claims) out.push(`  claimed ${what}, ${minutes(now - at)} ago`);
  const letters = owed.filter(({ kind }) => kind === 'letter');
  const commissions = owed.filter(({ kind }) => kind === 'commission');
  const after = (wait: Wait) => sign && wait.at > sign.at ? ', since the last sign' : '';
  // Of a letter to the Critic only that it exists, from whom and since when.
  const line = (wait: Wait) => `  - ${hidden ? `from ${wait.from ?? 'somebody'}` : wait.what}, ${minutes(now - wait.at)}${after(wait)}`;
  if (!owed.length) out.push('  owes nothing');
  if (commissions.length) {
    out.push(`  commissions where it is next: ${commissions.length}, the oldest for ${minutes(now - commissions[0].at)}`);
    if (!hidden) out.push(...commissions.map(line));
  }
  if (letters.length) {
    out.push(`  open letters that ask something: ${letters.length}, the oldest for ${minutes(now - letters[0].at)}`);
    const shown = all || letters.length <= 4 ? letters : [letters[0], ...letters.slice(-3)];
    shown.forEach((wait, i) => {
      if (!all && letters.length > 4 && i === 1) out.push(`  … ${letters.length - 4} between, all with --all`);
      out.push(line(wait));
    });
  }
  return out.join('\n');
}
