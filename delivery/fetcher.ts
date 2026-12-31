#!/usr/bin/env node
// The one fetcher of a machine. It fetches the default branch and the letter queue together, every few minutes, and
// sorts each new letter by its envelope into the inbox of each seat it is for. The seats wait on their inboxes with
// `node delivery/inbox.ts <seat>` and ask nothing of GitHub. It is a script and no agent: the same fetch gives the same
// inboxes. It writes only under the clone's Git folder, and nothing in the repository.
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { sortLetters, type File } from './queue/inbox.ts';
import { letterFolder } from './queue/letters.ts';
import { addToInbox, lockFetcher, markAlive, postFolder, rememberSorted, sorted } from './queue/postbox.ts';
import { filesAt, git, home, isCommit, queues } from './queue/store.ts';

const usage = `usage: node delivery/fetcher.ts [--every <seconds>] [--once] [--remote <name>]
  Fetches ${home} and ${queues.letters} every few minutes and sorts new letters into the seats' inboxes.
  One runs per clone, shared by its worktrees; a second one ends at once.
  --every   seconds between two fetches (default 300)
  --once    one fetch and one sorting, then end
  --remote  the remote to fetch from (default origin)`;

/**
 * One fetch of both branches, each into its own place in the clone, named: a clone of one branch only would otherwise
 * keep an old copy of the other and sort it as if it were new. It never asks for a password and never waits for ever.
 */
function fetch(remote: string): void {
  const places = [home, queues.letters].map(branch => `+refs/heads/${branch}:refs/remotes/${remote}/${branch}`);
  execFileSync('git', ['fetch', '--quiet', '--no-tags', remote, ...places], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, timeout: 120_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
  });
}

/** One round: one fetch of both branches, then the sorting of exactly what it brought. */
function round(folder: string, remote: string): string[] {
  fetch(remote);
  const files: File[] = [home, queues.letters].flatMap(branch => {
    const commit = git('rev-parse', '--verify', '--quiet', `refs/remotes/${remote}/${branch}^{commit}`).trim();
    return filesAt(commit, letterFolder).map(({ path, bytes }) => ({ path, bytes, branch, commit }));
  });
  const before = sorted(folder);
  const { inboxes, remember, problems } = sortLetters(files, before, isCommit);
  // The inboxes first, the memory after: a stop in between sorts a letter again, and the inbox doesn't take it twice.
  for (const [seat, entries] of inboxes) addToInbox(folder, seat, entries);
  rememberSorted(folder, before, remember);
  markAlive(folder, new Date(), problems);
  return problems.map(({ path, message }) => `Can't be read: ${path}\n  ${message}`);
}

async function main(): Promise<void> {
  const { values: v } = parseArgs({ options: { every: { type: 'string' }, once: { type: 'boolean' }, remote: { type: 'string' } } });
  const every = Number(v.every ?? 300);
  if (!(every > 0)) throw new Error(usage);
  const folder = postFolder();
  // Held for three rounds and three minutes, longer than a fetch may take: a lock that wasn't renewed for that long belongs to nobody.
  const lock = lockFetcher(folder, every * 3000 + 180_000);
  if ('heldBy' in lock) {
    console.error(`A fetcher already runs for this clone, process ${lock.heldBy}. One is enough.`);
    process.exitCode = 3;
    return;
  }
  const end = () => { lock.release(); process.exit(); };
  process.on('SIGINT', end);
  process.on('SIGTERM', end);
  let named = '';
  let failing = false;
  try {
    for (;;) {
      if (!lock.renew()) {
        console.error('Another fetcher has taken over the lock. This one ends.');
        return;
      }
      try {
        const said = round(folder, v.remote ?? 'origin').join('\n');
        // What can't be read is named when it changes, not every round.
        if (said && said !== named) console.error(said);
        named = said;
        failing = false;
      } catch (error) {
        if (!failing) console.error(`The fetch failed; trying again: ${(error as Error).message.trim()}`);
        failing = true;
        if (v.once) process.exitCode = 1;
      }
      if (v.once) return;
      await sleep(every * 1000);
    }
  } finally {
    lock.release();
  }
}

main().catch(error => {
  console.error((error as Error).message);
  process.exitCode = 2;
});
