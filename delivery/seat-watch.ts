#!/usr/bin/env node
// Watches what one seat has to attend to, and says nothing until something is new: a letter in its mailbox, a commission
// where it is next, a meeting it takes part in that moved, a pull request of its own that changed. It fetches once a round
// for the whole clone, under a lock, so that several seats in one clone share one fetch, and reads everything else from
// Git. It asks GitHub's interface for programs only about the seat's own pull requests, and only when something moved.
// It writes nothing but its own record of what it has named, in the clone's Git folder.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';
import { engagementQueue, itemQueue, letterProblem, postQueue, readFields, voices } from './check.mjs';
import { standingsNow } from './items.mjs';
import { collect } from './post.mjs';
import { fresh, itemSignals, letterSignals, meetingSignals, pullSignals, type Signal } from './queue/attention.ts';
import { expectFile, type Role } from './queue/engagements.ts';
import { lockFetcher, postFolder } from './queue/postbox.ts';

const usage = `usage: node delivery/seat-watch.ts <seat> [--every <seconds>] [--once] [--rounds <n>] [--postmaster] [--no-api]
  Says nothing until something is new for the seat, then names it, one line each:
  letters in its mailbox, commissions where it is next, meetings it takes part in that moved, its own pull requests.
  --every       seconds between two rounds (default 300)
  --once        end after the first round that names something
  --rounds      end after so many rounds; 1 is a single look, for a command that may run only for a while
  --postmaster  also: placed words to ship, queues behind the default branch, files the checks refuse in a queue
  --no-api      leave out the seat's pull requests, and ask GitHub nothing
  Started for the first time, it takes the letters already in the mailbox as known and says how many; all else it names.
  Behind a proxy, as in a cloud session, start it with NODE_USE_ENV_PROXY=1 in front.`;

const home = 'repertoire';
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (...args: string[]) => { try { return git(...args); } catch { return undefined; } };
/** A file's bytes as Git holds them, untrimmed: the checks read the last line's end. */
const blob = (ref: string, path: string) => execFileSync('git', ['show', `${ref}:${path}`], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });
const lines = (text: string | undefined) => (text ?? '').split('\n').filter(Boolean);

/** One fetch for the whole clone. Whoever holds the lock fetches; the others read what the last fetch brought. */
function fetchOnce(everyMs: number): string {
  const lock = lockFetcher(postFolder(), everyMs * 3 + 180_000);
  if ('heldBy' in lock) return `another watch (process ${lock.heldBy}) fetches for this clone`;
  try {
    execFileSync('git', ['fetch', '--prune', '--no-tags', 'origin', '+refs/heads/*:refs/remotes/origin/*'],
      { stdio: 'ignore', timeout: 120_000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' } });
    return 'fetched';
  } catch {
    return 'the fetch failed, and is tried again next round';
  } finally {
    lock.release();
  }
}

/** The meetings that stand open now, each with its tip and who takes part. */
function meetings(): { branch: string; tip: string; from: string; with: string[] }[] {
  return lines(tryGit('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/remotes/origin/meeting/')).flatMap(line => {
    const [ref, tip] = line.split(' ');
    const name = ref.slice('origin/meeting/'.length);
    let question: string;
    try { question = blob(ref, `company/meetings/${name}/question.md`).toString(); } catch { return []; }
    const { fields } = readFields(question);
    return [{ branch: `meeting/${name}`, tip: tip.slice(0, 8), from: String(fields?.from ?? ''), with: Array.isArray(fields?.with) ? fields.with : [] }];
  });
}

type Api = (path: string) => Promise<any>;
function github(repo: string): Api {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  return async path => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, { headers: { accept: 'application/vnd.github+json', ...token ? { authorization: `Bearer ${token}` } : {} } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
    return response.json();
  };
}

const raiserOf = (body: string | null) => /^Position:\s*([^,|\n]+?)\s*,/.exec(body ?? '')?.[1];

/** The seat's pull requests: one list of the open ones, and the reviews only of those whose head moved. */
async function pulls(api: Api, name: string, cache: Map<number, { head: string; reviews: number; decision: string }>) {
  const open: any[] = await api('pulls?state=open&per_page=100');
  const mine = open.filter(pull => raiserOf(pull.body) === name);
  const result = [];
  for (const pull of mine) {
    const head = pull.head.sha.slice(0, 8);
    let known = cache.get(pull.number);
    if (!known || known.head !== head) {
      const reviews: any[] = await api(`pulls/${pull.number}/reviews?per_page=100`);
      const last = reviews.at(-1);
      known = { head, reviews: reviews.length, decision: !last ? 'not reviewed' : last.commit_id.startsWith(head) ? last.state : `${last.state} at an older head` };
      cache.set(pull.number, known);
    }
    result.push({ number: pull.number, raiser: name, open: true, ...known });
  }
  for (const number of [...cache.keys()]) if (!mine.some(pull => pull.number === number)) {
    result.push({ number, raiser: name, open: false, head: '', reviews: 0, decision: '' });
  }
  return result;
}

/** What only the Postmaster attends to: the queues, what they refuse, and words placed on other branches to ship. */
function postmasterSignals(): Signal[] {
  const signals: Signal[] = [];
  const tip = tryGit('rev-parse', '--short', `origin/${home}`) ?? '';
  for (const queue of [postQueue, itemQueue, engagementQueue]) {
    if (tryGit('merge-base', '--is-ancestor', `origin/${home}`, `origin/${queue}`) === undefined && tryGit('rev-parse', `origin/${queue}`)) {
      signals.push({ key: `behind ${queue} ${tip}`, line: `${queue} is behind the default branch` });
    }
  }
  const { letters } = collect();
  for (const letter of letters.values()) {
    if (letter.branch !== postQueue) continue;
    const problem = letterProblem(letter.path, Buffer.from(letter.text), (path: string) => tryGit('cat-file', '-e', `origin/${postQueue}:${path}`) !== undefined || tryGit('cat-file', '-e', `origin/${home}:${path}`) !== undefined);
    if (problem) signals.push({ key: `refused ${letter.path} ${letter.id}`, line: `refused in the letter queue: ${letter.path}: ${problem}` });
  }
  for (const standing of standingsNow().values()) {
    if (standing.problem) signals.push({ key: `refused ${standing.item} ${standing.problem.number}`, line: `refused in the commission queue: ${standing.item}/${standing.problem.number}: ${standing.problem.text}` });
  }
  const knownRole = ({ scope, role }: Role) => scope !== 'company' || Object.hasOwn(voices, role) || tryGit('cat-file', '-e', `origin/${home}:company/${role}.md`) !== undefined;
  for (const path of lines(tryGit('ls-tree', '--name-only', `origin/${engagementQueue}`, 'company/engagements/')).filter(p => p.endsWith('.md'))) {
    try { expectFile(path, blob(`origin/${engagementQueue}`, path), knownRole); } catch (error: any) {
      signals.push({ key: `refused ${path} ${tryGit('rev-parse', `origin/${engagementQueue}:${path}`)}`, line: `refused in the engagement queue: ${path}: ${error.message}` });
    }
  }
  // Placed words: a branch that brings new letters, records or meeting files that their place hasn't taken in yet.
  const places: [string, string][] = [[`origin/${postQueue}`, 'company/post/'], [`origin/${itemQueue}`, 'delivery/items/'],
    ...meetings().map(({ branch }) => [`origin/${branch}`, `company/meetings/${branch.slice('meeting/'.length)}/`] as [string, string])];
  for (const line of lines(tryGit('for-each-ref', '--format=%(refname:short) %(objectname)', 'refs/remotes/origin/'))) {
    const [ref, tip] = line.split(' ');
    if (!ref.startsWith('origin/') || /^origin\/(HEAD|repertoire|queue\/|meeting\/)/.test(ref)) continue;
    for (const [place, folder] of places) {
      const added = lines(tryGit('diff', '--name-only', '--diff-filter=A', `${place}...${ref}`, '--', folder))
        .filter(path => tryGit('cat-file', '-e', `${place}:${path}`) === undefined);
      for (const path of added) signals.push({ key: `placed ${ref} ${tip} ${path}`, line: `placed on ${ref.slice('origin/'.length)}, for ${place.slice('origin/'.length)}: ${path}` });
    }
  }
  return signals;
}

const recordFile = (seat: string) => join(dirname(postFolder()), 'seat-watch', seat);
const readRecord = (file: string) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
function writeRecord(file: string, record: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.new`, JSON.stringify(record));
  renameSync(`${file}.new`, file);
}

async function main(): Promise<void> {
  const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { every: { type: 'string' }, once: { type: 'boolean' }, rounds: { type: 'string' }, postmaster: { type: 'boolean' }, 'no-api': { type: 'boolean' } } });
  const every = Number(v.every ?? 300) * 1000;
  const rounds = Number(v.rounds ?? Infinity);
  if (positionals.length !== 1 || !(every > 0) || !(rounds >= 1)) throw new Error(usage);
  const seat = positionals[0];
  // Checked before the name goes into the path of the record.
  if (!Object.hasOwn(voices, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}: ${Object.keys(voices).join(', ')}.`);
  const name = voices[seat];
  const file = recordFile(seat);
  const record = readRecord(file) ?? { remembered: undefined, pulls: [] };
  const cache = new Map<number, { head: string; reviews: number; decision: string }>(record.pulls);
  const origin = tryGit('remote', 'get-url', 'origin') ?? '';
  const repo = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(origin)?.[1];
  const api = !v['no-api'] && repo ? github(repo) : undefined;
  let lastMoved = '';
  for (let round = 1; ; round++) {
    const fetched = fetchOnce(every);
    const signals: Signal[] = [...letterSignals(collect().letters, seat), ...itemSignals(standingsNow().values(), name), ...meetingSignals(meetings(), seat)];
    // GitHub is asked only when the default branch or one of the seat's branches moved since the last look.
    const moved = tryGit('for-each-ref', '--format=%(objectname)', 'refs/remotes/origin/') ?? '';
    if (api && moved !== lastMoved) {
      try { signals.push(...pullSignals(await pulls(api, name, cache), name)); lastMoved = moved; } catch (error: any) { console.error(`${name}'s pull requests can't be read now: ${error.message}`); }
    } else if (api) {
      signals.push(...pullSignals([...cache].map(([number, known]) => ({ number, raiser: name, open: true, ...known })), name));
    }
    if (v.postmaster) signals.push(...postmasterSignals());
    let remembered: Set<string> = new Set(record.remembered ?? []);
    if (record.remembered === undefined) {
      const mailbox = signals.filter(({ key }) => key.startsWith('letter '));
      remembered = new Set(mailbox.map(({ key }) => key));
      console.error(`${name} hasn't watched in this clone before: the ${mailbox.length} letter(s) already in its mailbox count as known. Read your post once.`);
    }
    const { news, remember } = fresh(signals, remembered);
    for (const { line } of news) console.log(line);
    record.remembered = remember;
    record.pulls = [...cache].filter(([number]) => signals.some(({ key }) => key.startsWith(`pull ${number} `) && !key.endsWith('closed')));
    writeRecord(file, record);
    if (fetched !== 'fetched' && process.env.SEAT_WATCH_VERBOSE) console.error(fetched);
    if ((v.once && news.length) || round >= rounds) return;
    await sleep(every);
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 2; });
