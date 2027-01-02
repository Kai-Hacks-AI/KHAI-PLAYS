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
import { fresh, itemSignals, letterSignals, meetingSignals, pullSignals, standingOf, type Signal } from './queue/attention.ts';
import { expectFile, type Role } from './queue/engagements.ts';
import { lockFetcher, postFolder } from './queue/postbox.ts';

const usage = `usage: node delivery/seat-watch.ts <seat> [--every <seconds>] [--once] [--rounds <n>] [--postmaster] [--no-api]
  Says nothing until something is new for the seat, then names it, one line each:
  letters in its mailbox, commissions where it is next, meetings it takes part in that moved, its own pull requests.
  --every       seconds between two rounds (default 300)
  --once        end after the first round that names something
  --rounds      end after so many rounds; 1 is a single look, for a command that may run only for a while
  --postmaster  also: placed words to ship, queues behind the default branch, files the checks refuse in a queue
  --addressed   also follow pull requests whose first line is addressed to the seat, each new head and the landing;
                never for the Critic
  --api-every   seconds between two looks at GitHub (default 900), because a review can come without a push
  --no-api      leave out the seat's pull requests, and ask GitHub nothing
  --state       where to keep the record of what it named (default: seat-watch/<seat> in the clone's Git folder);
                outside the clone, it outlives a clone that a cloud session loses
  --older-state where the older mailbox watch keeps its record, if not in the clone's Git folder
  GitHub is reached through a token in GITHUB_TOKEN or GH_TOKEN, or a signed-in gh; without either, it is left out.
  When nothing it reads has moved and GitHub isn't due, a look ends at once.
  Started for the first time, it takes over what the older mailbox watch has named; without that, the letters already
  in the mailbox count as known, and it says how many. All else it names.
  Behind a proxy, as in a cloud session, start it with NODE_USE_ENV_PROXY=1 in front.`;

const home = 'repertoire';
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const tryGit = (...args: string[]) => { try { return git(...args); } catch { return undefined; } };
/** A file's bytes as Git holds them, untrimmed: the checks read the last line's end. */
const blob = (ref: string, path: string) => execFileSync('git', ['show', `${ref}:${path}`], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });
const lines = (text: string | undefined) => (text ?? '').split('\n').filter(Boolean);

/** One fetch for the whole clone. Whoever holds the lock fetches; the others read what the last fetch brought. */
function fetchOnce(everyMs: number, everything: boolean): string {
  const lock = lockFetcher(postFolder(), everyMs * 3 + 180_000);
  if ('heldBy' in lock) return `another watch (process ${lock.heldBy}) fetches for this clone`;
  // Only what a seat reads: the default branch, the queues and the meetings. The Postmaster looks for placed words on
  // every branch, so it fetches them all.
  const refspecs = everything ? ['+refs/heads/*:refs/remotes/origin/*']
    : [home, postQueue, itemQueue, engagementQueue].map(branch => `+refs/heads/${branch}:refs/remotes/origin/${branch}`).concat('+refs/heads/meeting/*:refs/remotes/origin/meeting/*');
  try {
    execFileSync('git', ['fetch', '--prune', '--no-tags', 'origin', ...refspecs],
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
/**
 * The way to GitHub's interface for programs: a token from the environment, else the gh tool where it is signed in, else
 * none. The token comes first because it costs nothing to try, and in some cloud sessions gh reports itself wrongly.
 * Unauthenticated requests share a small limit, so no way at all is better than a way that fails every round.
 */
function github(repo: string): Api | undefined {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (token) return async path => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'khai-plays-seat-watch', authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
    return response.json();
  };
  try {
    execFileSync('gh', ['auth', 'status'], { stdio: 'ignore', timeout: 20_000 });
    return async path => JSON.parse(execFileSync('gh', ['api', `repos/${repo}/${path}`], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60_000 }));
  } catch {
    return undefined;
  }
}

/** The line of a description that says who raised it, wherever it stands: after a Serves line or a comment too. */
const firstLineOf = (body: string | null) => (body ?? '').split('\n').find(line => /^Position:/.test(line.trim()))?.trim() ?? '';
const raiserOf = (body: string | null) => /^Position:\s*([^,|\n]+?)\s*,/.exec(firstLineOf(body))?.[1];
const addressedIn = (body: string | null) => /\|\s*for\s+(?:the\s+)?([^:|\n]+?)\s*:/.exec(firstLineOf(body))?.[1];

type Known = { head: string; reviews: number; decision: string; raiser: string; addressed?: string; updated?: string };

/**
 * The pull requests the seat follows: its own, and with `addressed` those whose first line is for it. One list of the open
 * ones, and the reviews of each followed one, since a review can come without a new head.
 */
async function pulls(api: Api, name: string, addressed: boolean, cache: Map<number, Known>) {
  const open: any[] = await api('pulls?state=open&per_page=100');
  const followed = open.filter(pull => raiserOf(pull.body) === name || (addressed && addressedIn(pull.body) === name));
  const result = [];
  for (const pull of followed) {
    const head = pull.head.sha.slice(0, 8);
    const reviews: any[] = await api(`pulls/${pull.number}/reviews?per_page=100`);
    const known: Known = { head, reviews: reviews.length, raiser: raiserOf(pull.body) ?? '', addressed: addressedIn(pull.body),
      decision: standingOf(reviews, head), updated: pull.updated_at };
    cache.set(pull.number, known);
    result.push({ number: pull.number, open: true, ...known });
  }
  for (const [number, known] of [...cache]) if (!followed.some(pull => pull.number === number)) {
    result.push({ number, open: false, ...known, head: '', reviews: 0, decision: '' });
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
/** Where the older mailbox watch keeps the letters it has named, one path a line. */
const olderRecord = (seat: string) => join(dirname(postFolder()), 'mailbox-watch', seat);
const readRecord = (file: string) => existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined;
function writeRecord(file: string, record: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.new`, JSON.stringify(record));
  renameSync(`${file}.new`, file);
}

async function main(): Promise<void> {
  const { values: v, positionals } = parseArgs({ allowPositionals: true, options: { every: { type: 'string' }, 'api-every': { type: 'string' }, once: { type: 'boolean' }, rounds: { type: 'string' }, postmaster: { type: 'boolean' }, addressed: { type: 'boolean' }, 'no-api': { type: 'boolean' }, state: { type: 'string' }, 'older-state': { type: 'string' } } });
  const every = Number(v.every ?? 300) * 1000;
  const apiEvery = Number(v['api-every'] ?? 900) * 1000;
  const rounds = Number(v.rounds ?? Infinity);
  if (positionals.length !== 1 || !(every > 0) || !(apiEvery > 0) || !(rounds >= 1)) throw new Error(usage);
  const seat = positionals[0];
  // Checked before the name goes into the path of the record.
  if (!Object.hasOwn(voices, seat)) throw new Error(`There is no seat ${JSON.stringify(seat)}: ${Object.keys(voices).join(', ')}.`);
  if (seat === 'critic' && v.addressed) throw new Error('The Critic follows no pull request but its own: what happens to a work around its reading is never named to it.');
  const name = voices[seat];
  // A cloud session may lose its clone, so a seat may keep the record elsewhere, and name where the older watch keeps its own.
  const file = v.state ?? recordFile(seat);
  const older = v['older-state'] ?? olderRecord(seat);
  const record = readRecord(file) ?? { remembered: undefined, pulls: [] };
  const cache = new Map<number, Known>(record.pulls);
  const origin = tryGit('remote', 'get-url', 'origin') ?? '';
  const repo = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?$/.exec(origin)?.[1];
  const api = !v['no-api'] && repo ? github(repo) : undefined;
  if (!v['no-api'] && !api) console.error(`No way to GitHub here, neither a signed-in gh nor a token: ${name}'s pull requests are left out.`);
  let lastAsked = Number(record.asked ?? 0);
  for (let round = 1; ; round++) {
    const fetched = fetchOnce(every, Boolean(v.postmaster));
    // Nothing that a seat reads has moved, and GitHub isn't due: the look ends here, without working anything out again.
    const tips = tryGit('for-each-ref', '--format=%(refname) %(objectname)', ...v.postmaster ? ['refs/remotes/origin/'] : [home, postQueue, itemQueue, engagementQueue].map(branch => `refs/remotes/origin/${branch}`).concat('refs/remotes/origin/meeting/')) ?? '';
    const due = Boolean(api) && Date.now() - lastAsked >= apiEvery;
    if (record.remembered !== undefined && record.tips === tips && !due) {
      if (round >= rounds) return;
      await sleep(every);
      continue;
    }
    const signals: Signal[] = [...letterSignals(collect().letters, seat), ...itemSignals(standingsNow().values(), name), ...meetingSignals(meetings(), seat)];
    // GitHub is asked on a rhythm of its own, because a review can come without any push.
    const followed = () => [...cache].map(([number, known]) => ({ number, open: true, ...known }));
    if (due) {
      try { signals.push(...pullSignals(await pulls(api, name, Boolean(v.addressed), cache), name)); lastAsked = Date.now(); } catch (error: any) {
        console.error(`${name}'s pull requests can't be read now: ${error.message}`);
        signals.push(...pullSignals(followed(), name));
      }
    } else if (api) signals.push(...pullSignals(followed(), name));
    if (v.postmaster) signals.push(...postmasterSignals());
    let remembered: Set<string> = new Set(record.remembered ?? []);
    if (record.remembered === undefined) {
      // A watch started for the first time takes over what the older mailbox watch has named, so that a letter that
      // comes while one is changed for the other is named by this one. Without that record, the mailbox counts as known.
      const named = existsSync(older) ? new Set(lines(readFileSync(older, 'utf8'))) : undefined;
      const mailbox = signals.filter(({ key }) => key.startsWith('letter ') && (!named || named.has(key.split(' ')[1])));
      remembered = new Set(mailbox.map(({ key }) => key));
      console.error(named
        ? `${name} hasn't watched in this clone before: it takes over the older watch's record, and names what that one hasn't.`
        : `${name} hasn't watched in this clone before: the ${mailbox.length} letter(s) already in its mailbox count as known.`);
    }
    const { news, remember } = fresh(signals, remembered);
    if (record.remembered === undefined && news.length) console.log(`${news.length} new at the first look:`);
    for (const { line } of news) console.log(line);
    record.remembered = remember;
    record.tips = tips;
    record.asked = lastAsked;
    record.pulls = [...cache].filter(([number]) => signals.some(({ key }) => key.startsWith(`pull ${number} `) && !key.endsWith('closed')));
    writeRecord(file, record);
    if (fetched !== 'fetched' && process.env.SEAT_WATCH_VERBOSE) console.error(fetched);
    if ((v.once && news.length) || round >= rounds) return;
    await sleep(every);
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 2; });
