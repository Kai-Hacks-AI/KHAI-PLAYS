#!/usr/bin/env node
// A seat waits for its letters. It reads its own inbox on this machine, which the fetcher fills, and asks nothing of the
// network. It says nothing until a letter arrives, then names it with the state at which it can be read:
//   company/post/26/12/31/0900-the-songs.md <commit>
// It keeps its place, so a waiter started again names what came meanwhile, and it never shows another seat's letters.
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { seats } from './queue/envelope.ts';
import { inboxOf, keepPlace, lastAlive, placeOf, postFolder } from './queue/postbox.ts';

const usage = `usage: node delivery/inbox.ts <seat> [--once] [--stale <minutes>]
  Says nothing until a letter for the seat arrives in its inbox, then names it: its path, and the commit to read it at
  (git show <commit>:<path>). Started again, it first names what came while it was stopped.
  The inbox is filled by the fetcher of this clone: node delivery/fetcher.ts
  --once   end after the first letters named
  --stale  warn when the fetcher hasn't been seen for this many minutes (default 15)`;

async function main(): Promise<void> {
  const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { once: { type: 'boolean' }, stale: { type: 'string' }, every: { type: 'string' } } });
  const stale = Number(v.stale ?? 15);
  // How often the local file is looked at. It costs nothing and goes nowhere.
  const every = Number(v.every ?? 2);
  if (positionals.length !== 1 || !(stale > 0) || !(every > 0)) throw new Error(usage);
  const seat = positionals[0];
  if (!Object.hasOwn(seats, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}. An inbox belongs to a seat: ${Object.keys(seats).join(', ')}.`);
  const folder = postFolder();
  let warned = false;
  if (placeOf(folder, seat) === undefined) console.error(`${seats[seat]} hasn't waited in this clone before: all its inbox here is named now, and news from before this clone first fetched isn't in it. Read your post once.`);
  for (;;) {
    const seen = lastAlive(folder);
    const quiet = !seen || Date.now() - seen.getTime() > stale * 60_000;
    if (quiet && !warned) console.error(seen ? `The fetcher of this clone was last seen at ${seen.toISOString()}. Is it still running? node delivery/fetcher.ts` : 'No fetcher has run for this clone yet. Start one: node delivery/fetcher.ts');
    warned = quiet;
    const entries = inboxOf(folder, seat);
    // The place is the last letter told. A seat that never waited here gets its whole inbox: the fetcher put only what
    // is due from it there. An inbox made anew, without that letter, is told again from its start.
    const place = placeOf(folder, seat);
    const at = place ? entries.findIndex(({ id }) => id === place) : -1;
    const fresh = entries.slice(at + 1);
    // Named first, the place kept after: a stop in between names a letter twice rather than never.
    for (const { path, commit } of fresh) console.log(`${path} ${commit}`);
    if (fresh.length) keepPlace(folder, seat, fresh.at(-1)!.id);
    else if (place === undefined) keepPlace(folder, seat, '');
    if (fresh.length && v.once) return;
    await sleep(every * 1000);
  }
}

main().catch(error => {
  console.error((error as Error).message);
  process.exitCode = 2;
});
