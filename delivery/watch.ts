#!/usr/bin/env node
// Watches one seat's mailbox and says nothing until a letter arrives; then it names the letter, one line each. A seat
// that waits on it spends no tokens while nothing comes. It reads only that seat's folder, through GitHub's interface
// for programs, without fetching the branch. It writes nothing but its own record of the letters it has named, so that
// a watch started again names what arrived while it was stopped.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { seats } from './queue/envelope.ts';
import { watchMailbox, type Api } from './queue/mailbox.ts';

const usage = `usage: node delivery/watch.ts <seat> [--every <seconds>] [--once] [--since <yyyy-mm-dd>] [--state <file>] [--repo <owner>/<repo>]
  Says nothing until a letter arrives in company/post/<seat>/ on queue/communication, then names it.
  Started again, it first names the letters that arrived while it was stopped.
  --every  seconds between two looks (default 300)
  --once   end after the first new letter, for a waiter that wakes when a command ends
  --since  with no record yet: name at once the letters of that day and later
  --state  the record of the letters named (default: mailbox-watch/<seat> in the clone's .git folder)
  --repo   the repository (default: the one the clone's origin points to)
  A token in GITHUB_TOKEN or GH_TOKEN is used if there is one; the repository is public without.`;

function repositoryOfClone(): string {
  const url = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
  const found = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(url)?.[1];
  if (!found) throw new Error(`The clone's origin isn't a GitHub repository: ${url}. Name it with --repo.`);
  return found;
}

function recordInClone(seat: string): string {
  try {
    const dir = execFileSync('git', ['rev-parse', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return join(resolve(dir), 'mailbox-watch', seat);
  } catch {
    throw new Error('Outside a clone there is no place for the record of the letters named. Give one with --state <file>.');
  }
}

const readRecord = (file: string): string[] | undefined =>
  existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean) : undefined;

function writeRecord(file: string, mailbox: string[]): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.new`, mailbox.map(path => `${path}\n`).join(''));
  renameSync(`${file}.new`, file);
}

async function main(): Promise<void> {
  const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { every: { type: 'string' }, once: { type: 'boolean' }, since: { type: 'string' }, state: { type: 'string' }, repo: { type: 'string' } } });
  const every = Number(v.every ?? 300);
  if (positionals.length !== 1 || !(every > 0)) throw new Error(usage);
  const seat = positionals[0];
  // Checked before the name goes into the path of the record.
  if (!Object.hasOwn(seats, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}. A mailbox belongs to a seat: ${Object.keys(seats).join(', ')}.`);
  const record = v.state ?? recordInClone(seat);
  const seen = readRecord(record);
  const repo = v.repo ?? repositoryOfClone();
  const base = process.env.MAILBOX_API ?? 'https://api.github.com';
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const api: Api = async path => {
    const response = await fetch(`${base}/repos/${repo}/${path}`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'khai-plays-mailbox-watch', ...token ? { authorization: `Bearer ${token}` } : {} } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}.`);
    return response.json();
  };
  let quietAfterFailure = false;
  let first = true;
  for await (const { arrived, mailbox } of watchMailbox(api, seat, {
    seen,
    since: v.since,
    wait: () => sleep(every * 1000),
    // One line on stderr when looking starts to fail, none while it keeps failing.
    failed: message => { if (!quietAfterFailure) console.error(`The mailbox can't be read now; trying again: ${message}`); quietAfterFailure = true; },
  })) {
    quietAfterFailure = false;
    if (first && !seen && !v.since && mailbox.length) console.error(`No record yet of the letters named for ${seat}: the ${mailbox.length} there now count as known. --since <yyyy-mm-dd> names the recent ones.`);
    first = false;
    // Named first and remembered after: a stop in between names a letter twice rather than never.
    for (const letter of arrived) console.log(letter);
    writeRecord(record, mailbox);
    if (v.once && arrived.length) return;
  }
}

main().catch(error => {
  console.error((error as Error).message);
  process.exitCode = 2;
});
