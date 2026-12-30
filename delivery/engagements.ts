#!/usr/bin/env node
// The engagements, for the Impresario, the agents and the Postmaster: who holds which role, and the next line. They live on
// queue/engagement, which is pushed directly and never lands in content. It writes one file at most, and pushes nothing.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { isSeat, newId, now, Refused } from './queue/envelope.ts';
import { appendLine, engagementQueue, engagements, engagementSteps, expectFile, expectGrowth, header, heldAt, type Engagement, type Line, type Role, type Row } from './queue/engagements.ts';
import { runAsCommand } from './queue/desk.ts';
import { git, home } from './queue/store.ts';

const usage = `usage: node delivery/engagements.ts                      who holds each role now, who waits, and what is vacant
       node delivery/engagements.ts at <time> [<role>]      who held each role, or one, at that time
       node delivery/engagements.ts rounds <engagement>     where the default branch and the queues name an engagement
       node delivery/engagements.ts next <role> <step> --by <who> --words "<a few words>"
            [--agent "<harness and version>" --model <model> --effort <effort>] [--line <identity>]
       node delivery/engagements.ts check <file>...         whether files can be pushed to ${engagementQueue}
A role is named as critic, for company/engagements/critic.md, or as playhouses/grimm/the-wolf.
Steps: ${engagementSteps.join(', ')}. The agent writes "applied" with --by agent. Fetch first: git fetch --prune`;

const queueRef = `refs/remotes/origin/${engagementQueue}`;
const root = () => realpathSync.native(git('rev-parse', '--show-toplevel').trimEnd());
const has = (ref: string) => { try { git('rev-parse', '--verify', '--quiet', ref); return true; } catch { return false; } };
const show = (ref: string, path: string): Buffer | undefined => {
  try { return execFileSync('git', ['show', `${ref}:${path}`], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return undefined; }
};
const isEngagementPath = (path: string) => /^(?:company|playhouses\/[^/]+)\/engagements\/[^/]+\.md$/.test(path);

/** A role is known when the post has it as a seat, or the default branch has its page. A house's roles follow its pages later. */
const known = ({ scope, role }: Role) => scope === 'company' ? isSeat(role) || show(`refs/remotes/origin/${home}`, `company/${role}.md`) !== undefined : true;
const pathOf = (role: string) => {
  const [, house, name] = /^(?:playhouses\/([^/]+)\/)?([^/]+)$/.exec(role) ?? [];
  if (!name) throw new Error(usage);
  return house ? `playhouses/${house}/engagements/${name}.md` : `company/engagements/${name}.md`;
};

/** Every role file as the queue has it. */
function queued(): Map<string, Line[]> {
  const files = new Map<string, Line[]>();
  if (!has(queueRef)) return files;
  for (const path of git('ls-tree', '-r', '-z', '--name-only', '--full-tree', queueRef).split('\0').filter(isEngagementPath)) {
    files.set(path, expectFile(path, show(queueRef, path)!, known));
  }
  return files;
}

const agentOf = ({ agent, model, effort }: Engagement) => `${agent}, ${model}, ${effort}`;
const roleName = (path: string) => path.replace(/^company\/engagements\//, '').replace(/\/engagements\//, '/').replace(/\.md$/, '');

function overview(): string {
  const files = queued();
  if (!files.size) return `Nothing on ${engagementQueue} yet.`;
  return [...files].map(([path, lines]) => {
    const holders = heldAt(lines);
    const waiting = engagements(lines).filter(({ approved, ended }) => !approved && !ended);
    return [`${roleName(path)}: ${holders.length ? `held by ${holders.length}` : 'vacant'}`,
      ...holders.map(one => `- ${one.id}, ${agentOf(one)}, since ${one.approved!.sent}`),
      ...waiting.map(one => `- waits for approval: ${one.id}, ${agentOf(one)}, accepted ${one.sent}`)].join('\n');
  }).join('\n\n');
}

function heldThen(time: string, role?: string): string {
  if (Number.isNaN(Date.parse(time))) throw new Error(usage);
  const files = queued();
  const wanted = role ? [pathOf(role)] : [...files.keys()];
  return wanted.map(path => {
    const holders = heldAt(files.get(path) ?? [], time);
    return `${roleName(path)} at ${time}: ${holders.length ? holders.map(one => `\n- ${one.id}, ${agentOf(one)}`).join('') : 'nobody'}`;
  }).join('\n');
}

/** Where content and the queues name an engagement: a round's record names it, and never the agent. */
function rounds(wanted: string): string {
  const all = [...queued().values()].flatMap(engagements);
  const matches = all.filter(({ id }) => id.startsWith(wanted));
  if (matches.length !== 1) throw new Refused(matches.length ? `${wanted} fits several engagements. Give more of it.` : `There is no engagement ${wanted}.`);
  const [one] = matches;
  const refs = [home, 'queue/communication', 'queue/commission'].map(branch => `refs/remotes/origin/${branch}`).filter(has);
  const found = new Set<string>();
  for (const ref of refs) {
    let out = '';
    try { out = git('grep', '-l', '-F', '-e', one.id, ref, '--', ':!*/engagements/*'); } catch { continue; }
    for (const line of out.split('\n').filter(Boolean)) found.add(line.slice(line.indexOf(':') + 1));
  }
  return `${one.id}, ${agentOf(one)}\n${found.size ? [...found].sort().map(path => `- ${path}`).join('\n') : 'Named nowhere yet.'}`;
}

/** Appends one line to a role's file in this clone, on top of what the queue has, and tries it. */
function next(args: string[]): string {
  const text = { type: 'string' } as const;
  const { values: v, positionals } = parseArgs({ args, allowPositionals: true, options: { by: text, words: text, agent: text, model: text, effort: text, line: text } });
  const [role, step] = positionals;
  if (positionals.length !== 2 || !v.by || !v.words) throw new Error(usage);
  const path = pathOf(role);
  const file = join(root(), ...path.split('/'));
  const queuedBytes = show(queueRef, path);
  const here = existsSync(file) ? readFileSync(file) : undefined;
  if (here && queuedBytes) expectGrowth(path, queuedBytes, here);
  const before = (here ?? queuedBytes)?.toString('utf8').replaceAll('\r\n', '\n') ?? header;
  const lines = before === header ? [] : expectFile(path, Buffer.from(before), known);
  let line = v.line;
  if (line) {
    const fits = lines.filter(({ id }) => id.startsWith(line!));
    if (fits.length !== 1) throw new Refused(fits.length ? `${line} fits several lines. Give more of it.` : `There is no line ${line} in ${path}.`);
    line = fits[0].id;
  }
  const row: Row = { id: newId(), sent: now(), step, by: v.by, agent: v.agent, model: v.model, effort: v.effort, line, words: v.words };
  const after = appendLine(before, row);
  expectFile(path, Buffer.from(after), known);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, after);
  return `${path}\n${row.id}\nIt can be pushed. Commit this one file on top of ${engagementQueue}, and push it plainly.`;
}

/** Says of each file whether it can be pushed: it reads right, and it only grows what the queue has. */
function check(files: string[]): string {
  const ids = new Map<string, string>();
  for (const [path, lines] of queued()) for (const { id } of lines) ids.set(id, path);
  const said: string[] = [];
  for (const file of files) {
    const path = relative(root(), realpathSync.native(file)).split(sep).join('/');
    try {
      const bytes = readFileSync(file);
      const lines = expectFile(path, bytes, known);
      const queuedBytes = show(queueRef, path);
      if (queuedBytes) expectGrowth(path, queuedBytes, bytes);
      for (const { id, number } of lines) {
        const elsewhere = ids.get(id);
        if (elsewhere && elsewhere !== path) throw new Refused(`Line ${number}: the identity ${id} stands already in ${elsewhere}.`, path);
      }
      said.push(`${path}: can be pushed.`);
    } catch (error) {
      if (!(error instanceof Refused)) throw error;
      process.exitCode = 1;
      said.push(`${error.path ?? path}: ${error.message}`);
    }
  }
  return said.join('\n');
}

runAsCommand(import.meta.url, ([action, ...rest]) => {
  if (!action) return overview();
  if (action === 'at' && (rest.length === 1 || rest.length === 2)) return heldThen(rest[0], rest[1]);
  if (action === 'rounds' && rest.length === 1) return rounds(rest[0]);
  if (action === 'next') return next(rest);
  if (action === 'check' && rest.length) return check(rest);
  throw new Error(usage);
});
