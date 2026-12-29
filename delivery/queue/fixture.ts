// A small repository with both queues, for the tests of the commands.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(dirname(fileURLToPath(import.meta.url)));

export function repository(t: TestContext) {
  const cwd = realpathSync.native(mkdtempSync(join(tmpdir(), 'delivery-queue-')));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(cwd, 'none'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'test@example.invalid' };
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  /** Commits files, or takes them out where there is no text, on top of a commit. */
  const commit = (files: Record<string, string | null>, from?: string) => {
    if (from) git('checkout', '-q', '-f', '--detach', from);
    for (const [path, text] of Object.entries(files)) {
      if (text === null) { git('rm', '-q', '--', path); continue; }
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), text);
      git('add', '--', path);
    }
    git('commit', '-q', '--allow-empty', '-m', 'fixture');
    return git('rev-parse', 'HEAD');
  };
  const ref = (branch: string, sha: string) => { git('update-ref', `refs/remotes/origin/${branch}`, sha); return sha; };
  const base = commit({ 'README.md': 'KHAI PLAYS\n' });
  for (const branch of ['repertoire', 'queue/communication', 'queue/commission']) ref(branch, base);
  /** Runs one of the two commands. A text is handed over as a file. */
  const run = (command: 'post' | 'items', args: string[], text?: string) => {
    if (text !== undefined) {
      writeFileSync(join(cwd, '.git', 'text.md'), text);
      args = [...args, '--text', join(cwd, '.git', 'text.md')];
    }
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(here, `${command}.ts`), ...args], { cwd, env, encoding: 'utf8' });
    return { status, stdout, stderr };
  };
  /** Writes with a command, and sends the file to its queue. Returns the path and the identity. */
  const send = (command: 'post' | 'items', args: string[], text = 'Some words.\n') => {
    const queue = command === 'post' ? 'queue/communication' : 'queue/commission';
    git('checkout', '-q', '-f', '--detach', `refs/remotes/origin/${queue}`);
    const { status, stdout, stderr } = run(command, args, text);
    if (status) throw new Error(stderr);
    const path = stdout.split('\n')[0];
    git('add', '--', path);
    git('commit', '-q', '-m', 'sent');
    ref(queue, git('rev-parse', 'HEAD'));
    const page = readFileSync(join(cwd, path), 'utf8');
    return { path, page, id: /^id: (.*)$/m.exec(page)![1] };
  };
  return { cwd, git, commit, ref, base, run, send };
}
