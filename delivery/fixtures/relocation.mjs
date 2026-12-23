import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { localGit } from '../scripts/relocation-cli.mjs';

export const from = 'plays/alpha/file.txt';
export const to = 'patterns/beta/file.txt';
export const consumer = 'plays/alpha/reader.md';
export const manifestPath = 'delivery/relocations/patterns/beta/collect.json';
export const reversePath = 'delivery/relocations/plays/alpha/restore.json';

export function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'delivery-relocation-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const git = (args, input) => execFileSync('git', args, { cwd, input, encoding: 'utf8' }).trim();
  git(['init', '-q', '--object-format=sha1']);
  git(['config', 'user.name', 'Relocation fixture']);
  git(['config', 'user.email', 'delivery@example.invalid']);

  function commit(files, parent) {
    git(parent ? ['read-tree', parent] : ['read-tree', '--empty']);
    for (const [path, content] of Object.entries(files)) {
      if (content === null) {
        git(['update-index', '--force-remove', '--', path]);
        continue;
      }
      const { mode = '100644', bytes } = typeof content === 'string' ? { bytes: content } : content;
      const oid = git(['hash-object', '-w', '--stdin'], bytes);
      git(['update-index', '--add', '--cacheinfo', mode, oid, path]);
    }
    const tree = git(['write-tree']);
    return git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', 'fixture']);
  }

  return { cwd, commit, git: localGit(cwd) };
}

export function relocation(t, { files = {}, changes = {}, edits = [], moves = [{ from, to }] } = {}) {
  const repo = fixture(t);
  const baseline = repo.commit({ [from]: 'original\n', [consumer]: 'plays/alpha/\n', ...files });
  const manifest = { baseline, moves, edits, consumers: [consumer] };
  const current = repo.commit({ [manifestPath]: JSON.stringify(manifest) }, baseline);
  const head = repo.commit({ [from]: null, [to]: 'original\n', ...changes }, current);
  return { ...repo, manifest, current, head, manifestPath };
}
