#!/usr/bin/env node
// Watches one seat's mailbox and says nothing until a letter arrives; then it names the letter, one line each. A seat
// that waits on it spends no tokens while nothing comes. It reads only that seat's folder, through GitHub's interface
// for programs, without fetching the branch. It writes nothing.
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { watchMailbox, type Api } from './queue/mailbox.ts';

const usage = `usage: node delivery/watch.ts <seat> [--every <seconds>] [--once] [--repo <owner>/<repo>]
  Says nothing until a letter arrives in company/post/<seat>/ on queue/communication, then names it.
  --every  seconds between two looks (default 300)
  --once   end after the first new letter, for a waiter that wakes when a command ends
  --repo   the repository (default: the one the clone's origin points to)
  A token in GITHUB_TOKEN or GH_TOKEN is used if there is one; the repository is public without.`;

function repositoryOfClone(): string {
  const url = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
  const found = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(url)?.[1];
  if (!found) throw new Error(`The clone's origin isn't a GitHub repository: ${url}. Name it with --repo.`);
  return found;
}

async function main(): Promise<void> {
  const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { every: { type: 'string' }, once: { type: 'boolean' }, repo: { type: 'string' } } });
  const every = Number(v.every ?? 300);
  if (positionals.length !== 1 || !(every > 0)) throw new Error(usage);
  const repo = v.repo ?? repositoryOfClone();
  const base = process.env.MAILBOX_API ?? 'https://api.github.com';
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const api: Api = async path => {
    const response = await fetch(`${base}/repos/${repo}/${path}`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'khai-plays-mailbox-watch', ...token ? { authorization: `Bearer ${token}` } : {} } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}.`);
    return response.json();
  };
  let quietAfterFailure = false;
  for await (const letters of watchMailbox(api, positionals[0], {
    wait: () => sleep(every * 1000),
    // One line on stderr when looking starts to fail, none while it keeps failing.
    failed: message => { if (!quietAfterFailure) console.error(`The mailbox can't be read now; trying again: ${message}`); quietAfterFailure = true; },
  })) {
    quietAfterFailure = false;
    for (const letter of letters) console.log(letter);
    if (v.once) return;
  }
}

main().catch(error => {
  console.error((error as Error).message);
  process.exitCode = 2;
});
