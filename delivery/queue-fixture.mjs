// What the tests of both queues share.
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));

/** A small repository with the checker in it. `queue` is the branch that `judge` takes when none is named. */
export function repository(t, queue) {
  const cwd = mkdtempSync(join(tmpdir(), 'delivery-queue-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(cwd, 'none'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'test@example.invalid' };
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('config', 'core.ignorecase', 'false');
  for (const name of ['check.mjs', 'units.json']) copyFileSync(join(here, name), join(cwd, '.git', name));
  /** Commits files, or their removal where the text is null, on top of `from`. */
  const commit = (files, from) => {
    if (from) git('checkout', '-q', '--detach', from);
    for (const [path, text] of Object.entries(files)) {
      if (text === null) git('rm', '-q', path);
      // Straight into Git and not over the disk: Windows would put Delivery/Items into the folder delivery/items.
      else git('update-index', '--add', '--cacheinfo', `100644,${execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd, env, input: text, encoding: 'utf8' }).trim()},${path}`);
    }
    git('commit', '-q', '--allow-empty', '-m', 'fixture');
    git('checkout', '-q', '-f', '--detach', 'HEAD');
    return git('rev-parse', 'HEAD');
  };
  const ref = (branch, sha) => git('update-ref', `refs/remotes/origin/${branch}`, sha);
  const base = commit({ 'README.md': 'KHAI PLAYS\n' });
  ref('repertoire', base);
  /** Runs the check of a pull request into `tip`. */
  const judge = (head, { from = queue, to = 'repertoire', tip = base, fork = false } = {}) => {
    const merge = git('commit-tree', `${head}^{tree}`, '-p', tip, '-p', head, '-m', 'test merge');
    const event = join(cwd, '.git', 'event.json');
    writeFileSync(event, JSON.stringify({ number: 7, repository: { default_branch: 'repertoire' }, pull_request: {
      base: { ref: to, sha: tip, repo: { id: 1 } }, head: { ref: from, sha: head, repo: { id: fork ? 2 : 1 } } } }));
    const run = spawnSync(process.execPath, [join(cwd, '.git', 'check.mjs')], { cwd, encoding: 'utf8', env: { ...env, GITHUB_EVENT_PATH: event, GITHUB_SHA: merge } });
    return run.status === 0 ? run.stdout.trim().split('\n').at(-1) : run.stderr.trim();
  };
  return { cwd, git, commit, ref, base, judge };
}
