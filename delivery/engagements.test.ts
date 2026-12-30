import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { repository } from './queue/fixture.ts';

const here = dirname(fileURLToPath(import.meta.url));
const claude = ['--agent', 'Claude Code 2.1.358', '--model', 'claude-opus-5-6', '--effort', 'medium'];
const codex = ['--agent', 'Codex CLI 0.98', '--model', 'gpt-5.5', '--effort', 'high'];

function engagementRepository(t: Parameters<typeof repository>[0]) {
  const repo = repository(t);
  const { cwd, git, ref, base } = repo;
  ref('queue/engagement', base);
  const run = (...args: string[]) => spawnSync(process.execPath, [join(here, 'engagements.ts'), ...args], { cwd, encoding: 'utf8' });
  /** Writes the next line with the command and pushes it to the queue, as a seat or an agent would. */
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

test('a role is opened, an agent applies, the Impresario accepts, the Owner\'s approval is written down, and the reader routes by it', t => {
  const { run, push, cwd } = engagementRepository(t);
  assert.match(run().stdout, /Nothing on queue\/engagement yet/);
  const { path } = push('critic', 'opened', '--by', 'impresario', '--words', 'The Critic is cast by an agent from now on.');
  assert.equal(path, 'company/engagements/critic.md');
  const applied = push('critic', 'applied', '--by', 'agent', ...claude, '--words', 'I would like to read for the Critic.');
  const accepted = push('critic', 'accepted', '--by', 'impresario', ...claude, '--line', applied.id.slice(0, 8), '--words', 'Accepted for the readings.');
  assert.match(run().stdout, new RegExp(`critic: vacant\\n- waits for approval: ${accepted.id}, Claude Code 2\\.1\\.358, claude-opus-5-6, medium`));
  const approved = push('critic', 'approved', '--by', 'intendant', '--line', accepted.id, '--words', 'The Owner approves, as recorded on 30 December.');
  assert.match(run().stdout, new RegExp(`critic: held by 1\\n- ${accepted.id}, Claude Code 2\\.1\\.358, claude-opus-5-6, medium, since \\d{4}`));
  // Double casting: a second engagement holds beside the first until one is ended by name.
  const second = push('critic', 'accepted', '--by', 'impresario', ...codex, '--words', 'A second reader, to compare.');
  push('critic', 'approved', '--by', 'intendant', '--line', second.id, '--words', 'The Owner approves the comparison.');
  assert.match(run().stdout, /critic: held by 2\n/);
  const sent = readFileSync(join(cwd, path), 'utf8').split('\n').find(line => line.includes(approved.id))!.split(' | ')[1];
  assert.match(run('at', sent, 'critic').stdout, new RegExp(`^critic at ${sent}: \\n- ${accepted.id}, Claude Code`));
  push('critic', 'ended', '--by', 'impresario', '--line', accepted.id, '--words', 'The comparison is over.');
  assert.match(run().stdout, new RegExp(`critic: held by 1\\n- ${second.id}, Codex CLI 0\\.98`));
  // A round's record names the engagement, and never the agent. The reader finds it.
  assert.match(run('rounds', accepted.id.slice(0, 8)).stdout, /Named nowhere yet\./);
});

test('what can\'t be pushed is said before the push, and the reader finds the rounds that name an engagement', t => {
  const { run, push, git, commit, ref, base, cwd } = engagementRepository(t);
  assert.match(run('next', 'dramaturg', 'opened', '--by', 'impresario', '--words', 'Open.').stderr, /no Position, Persona or seat "dramaturg"/);
  assert.match(run('next', 'critic', 'applied', '--by', 'agent', ...claude, '--words', 'Me.').stderr, /begins with "opened"/);
  const { path } = push('critic', 'opened', '--by', 'impresario', '--words', 'Open.');
  const accepted = push('critic', 'accepted', '--by', 'impresario', ...claude, '--words', 'Taken.');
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
  // A round's record on the default branch names the engagement.
  ref('repertoire', commit({ 'company/rounds/first.md': `The round was played by the engagement ${accepted.id}.\n` }, base));
  assert.match(run('rounds', accepted.id).stdout, /\n- company\/rounds\/first\.md$/m);
});
