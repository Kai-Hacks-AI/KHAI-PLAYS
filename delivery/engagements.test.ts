import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { repository } from './queue/fixture.ts';

const here = dirname(fileURLToPath(import.meta.url));
const claude = ['--unit', 'Claude Code 2.1.358', '--agents', '1 claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none'];
const codex = ['--unit', 'Codex CLI 0.98', '--agents', '1 gpt-5.5 high web'];

function engagementRepository(t: Parameters<typeof repository>[0]) {
  const repo = repository(t);
  const { cwd, git, ref, base } = repo;
  ref('queue/engagement', base);
  const run = (...args: string[]) => spawnSync(process.execPath, [join(here, 'engagements.ts'), ...args], { cwd, encoding: 'utf8' });
  /** Writes the next line with the command and pushes it to the queue, as a seat or a unit would. */
  const push = (...args: string[]) => {
    git('checkout', '-q', '-f', '--detach', 'refs/remotes/origin/queue/engagement');
    const { status, stdout, stderr } = run('next', ...args);
    if (status) throw new Error(stderr);
    const [path, id] = stdout.split('\n');
    git('add', '--', path);
    git('commit', '-q', '-m', 'engagement');
    ref('queue/engagement', git('rev-parse', 'HEAD'));
    return { path, id };
  };
  return { ...repo, run, push };
}

test('a role is opened, a unit applies, the Impresario accepts, the Owner\'s approval is written down, and the reader routes by it', t => {
  const { run, push } = engagementRepository(t);
  assert.match(run().stdout, /Nothing on queue\/engagement yet/);
  const { path } = push('critic', 'opened', '--by', 'impresario', '--words', 'The Critic is taken by a unit from now on.');
  assert.equal(path, 'company/engagements/critic.md');
  const applied = push('critic', 'applied', '--by', 'unit', ...claude, '--words', 'We would like to read for the Critic.');
  assert.match(run('next', 'critic', 'accepted', '--by', 'impresario', ...claude, '--line', applied.id, '--words', 'Accepted.').stderr, /accepts the application it names, as it stands/);
  const accepted = push('critic', 'accepted', '--by', 'impresario', '--line', applied.id.slice(0, 8), '--words', 'Accepted for the readings.');
  assert.match(run().stdout, new RegExp(`critic: vacant\\n- waits for approval: ${accepted.id}, Claude Code 2\\.1\\.358, agents 1 claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none`));
  const approved = push('critic', 'approved', '--by', 'intendant', '--line', accepted.id, '--words', 'The Owner approves, as recorded on 30 December.');
  assert.match(run().stdout, new RegExp(`critic: held by 1\\n- ${accepted.id}, Claude Code 2\\.1\\.358, agents [^\\n]*, since \\d{4}`));
  // Double casting, then a replacement that names its successor.
  const codexApplied = push('critic', 'applied', '--by', 'unit', ...codex, '--words', 'We would read too.');
  const second = push('critic', 'accepted', '--by', 'impresario', '--line', codexApplied.id, '--words', 'A second reader, to compare.');
  push('critic', 'approved', '--by', 'intendant', '--line', second.id, '--words', 'The Owner approves the comparison.');
  assert.match(run().stdout, /critic: held by 2\n/);
  assert.match(run('next', 'critic', 'replaced', '--by', 'impresario', '--line', accepted.id, '--words', 'Codex takes over.').stderr, /names the engagement that takes its place/);
  const replaced = push('critic', 'replaced', '--by', 'impresario', '--line', accepted.id, '--successor', second.id.slice(0, 8), '--words', 'Codex takes over.');
  assert.match(run().stdout, new RegExp(`critic: held by 1\\n- ${second.id}, Codex CLI 0\\.98, agents 1 gpt-5\\.5 high web,`));
  // Who held it at an event, by the line's identity, and at a time.
  assert.match(run('at', approved.id.slice(0, 8)).stdout, new RegExp(`^critic at line ${approved.id}: \\n- ${accepted.id}, Claude Code`));
  assert.match(run('at', replaced.id).stdout, new RegExp(`^critic at line ${replaced.id}: \\n- ${second.id}, Codex`));
  assert.match(run('at', '2000-01-01T00:00:00Z', 'critic').stdout, /^critic at 2000-01-01T00:00:00Z: nobody\n$/);
  assert.match(run('at', 'tomorrow').stderr, /neither a line on queue\/engagement nor a time/);
  assert.match(run('rounds', accepted.id.slice(0, 8)).stdout, /Named nowhere yet\./);
});

test('what can\'t be pushed is said before the push, and the reader finds the rounds that name an engagement', t => {
  const { run, push, git, commit, ref, base, cwd } = engagementRepository(t);
  assert.match(run('next', 'prompter', 'opened', '--by', 'impresario', '--words', 'Open.').stderr, /no Position, Persona or seat "prompter"/);
  assert.match(run('next', 'critic', 'applied', '--by', 'unit', ...claude, '--words', 'Us.').stderr, /begins with "opened"/);
  const { path } = push('critic', 'opened', '--by', 'impresario', '--words', 'Open.');
  assert.match(run('next', 'critic', 'applied', '--by', 'unit', '--unit', 'Claude Code 2.1.358', '--words', 'Us.').stderr, /"agents" proposes each kind of agent/);
  const applied = push('critic', 'applied', '--by', 'unit', ...claude, '--words', 'Us.');
  const accepted = push('critic', 'accepted', '--by', 'impresario', '--line', applied.id, '--words', 'Taken.');
  assert.match(run('next', 'critic', 'approved', '--by', 'critic', '--line', accepted.id, '--words', 'Yes.').stderr, /written by Intendant or Impresario/);
  // A file that rewrites an earlier line is refused, and one that only grows can be pushed.
  git('checkout', '-q', '-f', '--detach', 'refs/remotes/origin/queue/engagement');
  const file = join(cwd, path);
  const text = readFileSync(file, 'utf8');
  writeFileSync(file, text.replace('Taken.', 'Taken back.'));
  const changed = run('check', path);
  assert.equal(changed.status, 1);
  assert.match(changed.stdout, /Earlier lines stay as they are/);
  writeFileSync(file, text);
  assert.match(run('check', path).stdout, /company\/engagements\/critic\.md: can be pushed\./);
  // A round's record names the engagement and what ran. Only a round that ran as approved counts; the others stay as evidence.
  const approved = push('critic', 'approved', '--by', 'intendant', '--line', accepted.id, '--words', 'Yes.');
  const played = (ran: string, unit = 'Claude Code 2.1.358', when = approved.id) => `Engagement: ${accepted.id}\nunit: ${unit}\nran: ${ran}\nat: ${when}\n`;
  ref('repertoire', commit({
    'company/rounds/first.md': played('1 claude-opus-5-6 medium web; 2 claude-sonnet-5-5 low none'),
    'company/rounds/second.md': played('1 claude-opus-5-6 high web'),
    'company/rounds/third.md': `Played under the engagement ${accepted.id}.\n`,
    'company/rounds/fourth.md': played('1 claude-opus-5-6 medium web', 'Codex CLI 0.98'),
    'company/rounds/fifth.md': played('1 claude-opus-5-6 medium web', 'Claude Code 2.1.358', '2000-01-01T00:00:00Z'),
  }, base));
  const { stdout } = run('rounds', accepted.id);
  assert.match(stdout, /\n- company\/rounds\/first\.md: counts; what ran was approved\.\n/);
  assert.match(stdout, /\n- company\/rounds\/second\.md: doesn't count, kept as evidence; claude-opus-5-6 at high was not approved\.\n/);
  assert.match(stdout, /\n- company\/rounds\/third\.md: doesn't count, kept as evidence; it doesn't say when it was played/);
  assert.match(stdout, /\n- company\/rounds\/fourth\.md: doesn't count, kept as evidence; Codex CLI 0\.98 ran it, and Claude Code 2\.1\.358 was approved\.\n/);
  assert.match(stdout, /\n- company\/rounds\/fifth\.md: doesn't count, kept as evidence; the engagement didn't hold the role at 2000-01-01T00:00:00Z\.\n/);
});

test('the Dramaturg is a seat for engagements, with no approval right', t => {
  const { run, push } = engagementRepository(t);
  const opened = push('dramaturg', 'opened', '--by', 'impresario', '--words', 'The Dramaturg is opened as a seat.');
  assert.equal(opened.path, 'company/engagements/dramaturg.md');
  const applied = push('dramaturg', 'applied', '--by', 'unit', ...claude, '--words', 'We would keep the thread.');
  const accepted = push('dramaturg', 'accepted', '--by', 'impresario', '--line', applied.id, '--words', 'Accepted.');
  assert.match(run('next', 'dramaturg', 'approved', '--by', 'dramaturg', '--line', accepted.id, '--words', 'Yes.').stderr, /written by Intendant or Impresario/);
});
