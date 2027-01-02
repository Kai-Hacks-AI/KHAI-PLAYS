#!/usr/bin/env node
// Shows, in one look, for each seat: whether somebody should be there, its last sign, and everything it owes. It reads the
// engagements, and what each seat leaves behind anyway, as last fetched: commits under its name, letters and commission
// records it sends, its entries in meetings. What is owed is worked out as the post and the seat watch work it out. It writes nothing, fetches nothing, sends
// nothing, and gives nobody the right to act.
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { voices } from './check.mjs';
import { standingsNow } from './items.mjs';
import { collect, openLetters } from './post.mjs';
import { engagementQueue, heldAt, readAgents, readFile } from './queue/engagements.ts';
import { presence, rows, show, type Claim, type Presence, type Sign, type Wait } from './queue/signs.ts';

const usage = `usage: node delivery/seat-signs.ts [--after <minutes>] [--claim <hours>] [--days <n>] [--github] [--all]
  For each seat three things apart: whether somebody should be there (standing, called or vacant, as the engagements
  say, with each engagement's agents; unknown if they can't be read), its last sign and which, and everything it owes (open letters that ask something of it, commissions where it is
  next), with their ages, whatever it has done since. Then one state: silent (somebody should be there, no sign for a
  while, something owed), alive (a sign lately), at work (a claim younger than --claim), quiet (nothing owed), called
  (it runs only when somebody starts it, so silence is no fault), vacant, or unknown. Each claim is shown with its age.
  --after   minutes without a sign, and that the oldest thing owed has waited, before a seat is silent (default 20)
  --claim   hours a claim keeps a seat at work without a sign (default 4)
  --days    how far back to look for signs (default 14)
  --github  also count reviews and comments at GitHub whose first line names a seat, such as the Intendant's
  --all     every letter owed, not only the oldest and the newest three
  A holder is called when its engagement's allowances carry the word "called".
  It reads what was last fetched. Fetch first: git fetch --prune`;

const home = 'repertoire';
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] });
const bySlug = voices as Record<string, string>;
const byName = new Map(Object.entries(bySlug).map(([slug, name]) => [name, slug]));
/**
 * The seat a text names as its writer: a first line in the form of a letter's, wherever it stands, or else a first line
 * that opens with the seat's name and a dash, as some approvals do.
 */
function positionOf(text: string | null | undefined): string | undefined {
  const all = (text ?? '').split('\n').map(line => line.trim());
  const position = all.find(line => line.startsWith('Position:'));
  if (position) return byName.get(/^Position:\s*([^,|]+?)\s*,/.exec(position)?.[1] ?? '');
  return byName.get(/^(\S[^—–,|]*?)\s+[—–-]\s/.exec(all.find(Boolean) ?? '')?.[1] ?? '');
}

/** When each letter and record first arrived, on the default branch or its queue, by the time of the commit that added it. */
function arrivals(): Map<string, number> {
  const first = new Map<string, number>();
  let at = 0;
  const refs = [home, 'queue/communication', 'queue/commission'].map(branch => `refs/remotes/origin/${branch}`);
  for (const line of git('log', '--format=@%ct', '--name-only', '--no-renames', '--diff-filter=A', ...refs, '--', 'company/post/', 'delivery/items/').split('\n')) {
    if (line.startsWith('@')) at = Number(line.slice(1)) * 1000;
    else if (line && !(first.get(line)! <= at)) first.set(line, at);
  }
  return first;
}

/**
 * Whether somebody should hold each seat, from its engagement file on the queue. A seat with no file there is vacant. If the
 * queue isn't there or a file can't be read, that is unknown, and said aloud, never taken for vacant.
 */
function presences(): Map<string, Presence> {
  const found = new Map<string, Presence>();
  const ref = `refs/remotes/origin/${engagementQueue}`;
  const unknown = (why: string): Presence => ({ there: 'unknown', engagements: [], why });
  let paths: string[];
  try { paths = git('ls-tree', '-r', '-z', '--name-only', '--full-tree', ref, 'company/engagements/').split('\0').filter(Boolean); }
  catch {
    console.error(`${engagementQueue} can't be read here, so nobody is known to hold any seat. Fetch first.`);
    for (const seat of Object.keys(bySlug)) found.set(seat, unknown(`${engagementQueue} can't be read`));
    return found;
  }
  for (const path of paths) {
    const seat = /^company\/engagements\/([a-z-]+)\.md$/.exec(path)?.[1];
    if (!seat || !Object.hasOwn(bySlug, seat)) continue;
    try {
      const lines = readFile(path, execFileSync('git', ['show', `${ref}:${path}`], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }));
      const engagements = heldAt(lines).map(({ agents }) => readAgents(agents ?? '') ?? (() => { throw new Error(`agents "${agents}" can't be read`); })());
      found.set(seat, presence(engagements));
    } catch (error: any) {
      console.error(`${path} can't be read, so whether somebody should hold the ${bySlug[seat]} is unknown: ${error.message}`);
      found.set(seat, unknown(`its engagements can't be read`));
    }
  }
  return found;
}

/** Commits under a seat's name on any branch, each with the branch it was found on. */
function commitSigns(days: number): Sign[] {
  return git('log', '--remotes=origin', `--since=${days}.days`, '--source', '--format=%an%x09%ct%x09%S').split('\n').flatMap(line => {
    const [author, time, ref] = line.split('\t');
    const seat = byName.get(author);
    return seat ? [{ seat, at: Number(time) * 1000, kind: 'commit on', what: (ref ?? '').replace(/^(refs\/remotes\/)?origin\//, '') }] : [];
  });
}

/** An entry a seat made in a meeting, when the file that holds its words changed. */
function meetingSigns(days: number): Sign[] {
  const signs: Sign[] = [];
  let at = 0;
  for (const line of git('log', '--remotes=origin/meeting/*', `--since=${days}.days`, '--format=@%ct', '--name-only', '--', 'company/meetings/').split('\n')) {
    if (line.startsWith('@')) { at = Number(line.slice(1)) * 1000; continue; }
    const [, meeting, seat] = /^company\/meetings\/([^/]+)\/(?:apart-)?([a-z-]+)\.md$/.exec(line) ?? [];
    if (seat && Object.hasOwn(bySlug, seat)) signs.push({ seat, at, kind: 'meeting entry in', what: meeting });
  }
  return signs;
}

/** Reviews and comments at GitHub whose first line names a seat, on pull requests that moved in the time looked at. */
function githubSigns(days: number): Sign[] {
  const repo = /github\.com[:/]([^/]+\/[^/]+?)(?:\.git)?\s*$/.exec(git('remote', 'get-url', 'origin'))?.[1];
  if (!repo) return [];
  const api = (path: string) => JSON.parse(execFileSync('gh', ['api', `repos/${repo}/${path}`], { encoding: 'utf8', maxBuffer: 1 << 26, timeout: 60_000 }));
  // Every page, a hundred at a time, until a page comes back short, or `enough` says the rest is older than wanted.
  const all = (path: string, enough = (_: any[]) => false) => {
    const found: any[] = [];
    for (let page = 1; ; page++) {
      const part = api(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`) as any[];
      found.push(...part);
      if (part.length < 100 || enough(part)) return found;
    }
  };
  const since = Date.now() - days * 86_400_000;
  const signs: Sign[] = [];
  const pulls = all('pulls?state=all&sort=updated&direction=desc', part => Date.parse(part.at(-1).updated_at) < since);
  for (const pull of pulls) {
    if (Date.parse(pull.updated_at) < since) break;
    for (const review of all(`pulls/${pull.number}/reviews`)) {
      const seat = positionOf(review.body);
      if (seat) signs.push({ seat, at: Date.parse(review.submitted_at), kind: 'review of pull request', what: String(pull.number) });
    }
    for (const comment of all(`issues/${pull.number}/comments`)) {
      const seat = positionOf(comment.body);
      if (seat) signs.push({ seat, at: Date.parse(comment.created_at), kind: 'comment on pull request', what: String(pull.number) });
    }
  }
  return signs;
}

function main(): void {
  const { values: v } = parseArgs({ options: { after: { type: 'string' }, days: { type: 'string' }, github: { type: 'boolean' }, all: { type: 'boolean' }, claim: { type: 'string' }, help: { type: 'boolean' } } });
  if (v.help) return void console.log(usage);
  const limit = Number(v.after ?? 20) * 60_000;
  const claimLimit = Number(v.claim ?? 4) * 3_600_000;
  const days = Number(v.days ?? 14);
  if (!(limit > 0) || !(days > 0) || !(claimLimit > 0)) throw new Error(usage);
  const now = Date.now();
  const arrived = arrivals();
  const { letters } = collect();
  const standings = [...standingsNow().values()];

  const signs: Sign[] = [...commitSigns(days), ...meetingSigns(days)];
  // A letter names its sender, so a seat whose commits carry another name still leaves a sign by what it sends.
  for (const letter of letters.values()) {
    const at = arrived.get(letter.path);
    if (at && Object.hasOwn(bySlug, letter.sender)) signs.push({ seat: letter.sender, at, kind: 'letter', what: letter.name });
  }
  for (const [path, at] of arrived) {
    const [, item] = /^delivery\/items\/([^/]+\/\d+)\/\d+\.md$/.exec(path) ?? [];
    if (!item || at < now - days * 86_400_000) continue;
    const seat = positionOf(standings.find(standing => standing.item === item)?.lines[Number(path.split('/').at(-1)!.slice(0, -3)) - 1]);
    if (seat) signs.push({ seat, at, kind: 'record on', what: item });
  }
  if (v.github) {
    try { signs.push(...githubSigns(days)); } catch (error: any) { console.error(`GitHub can't be read now, so reviews are left out: ${error.message}`); }
  }

  // What is owed: an open letter that asks something of the seat, and a commission where the seat is next.
  const waits: Wait[] = [];
  for (const letter of openLetters(letters)) {
    const at = arrived.get(letter.path);
    if (at) waits.push({ seat: letter.seat, at, kind: 'letter', what: letter.name, from: letter.sender });
  }
  const claims: Claim[] = [];
  for (const { item, state, asked, commissioner, holder, lines } of standings) {
    const next = (state === 'commissioned' || state === 'released') ? asked
      : state === 'delivered' ? commissioner
      : state === 'returned' ? holder : undefined;
    const at = arrived.get(`delivery/items/${item}/${lines.length}.md`);
    if (next && byName.has(next) && at) waits.push({ seat: byName.get(next)!, at, kind: 'commission', what: item });
    if (state === 'claimed' && holder && byName.has(holder) && at) claims.push({ seat: byName.get(holder)!, at, what: item });
  }

  const order = ['silent', 'unknown', 'alive', 'at work', 'quiet', 'called', 'vacant'];
  const table = rows(Object.keys(bySlug), presences(), signs, waits, claims, now, limit, claimLimit).sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state));
  const silent = table.filter(({ state }) => state === 'silent').map(({ seat }) => bySlug[seat]);
  console.log(silent.length ? `Silent: ${silent.join(', ')}. Tell the Owner which session to open, in one sentence.` : 'No seat is silent.');
  for (const row of table) console.log(`\n${show(row, bySlug[row.seat], now, v.all)}`);
}

try { main(); } catch (error: any) { console.error(error.message); process.exitCode = 2; }
