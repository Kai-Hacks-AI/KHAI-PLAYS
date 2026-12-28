#!/usr/bin/env node
// Writes a transition from the tip of repertoire and a patch: step 5 with 5-skills.patch, unless another is named.
// node make-transition.mjs <clean clone, on the tip of repertoire> <full commit of that tip> <new file> [<patch> <commission>]
// The clone stays as it is: the patch is applied to an index of its own.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [clone, baseline, target, given = join(here, '5-skills.patch'), commission = 'playhouse-rename'] = process.argv.slice(2);
if (!target || !/^[0-9a-f]{40}$/.test(baseline)) throw new Error('usage: make-transition.mjs <clone> <full commit> <new file>');
const patch = resolve(given);
const work = mkdtempSync(join(tmpdir(), 'transition-'));
const git = (...args) => {
  const run = spawnSync('git', ['-c', 'core.autocrlf=false', '-C', clone, ...args], { encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_INDEX_FILE: join(work, 'index') } });
  if (run.status) throw new Error(run.stderr);
  return run.stdout;
};
try {
  git('read-tree', baseline);
  git('apply', '--cached', '--whitespace=error', patch);
  const changes = git('diff', '--cached', '--raw', '--no-abbrev', '--no-renames', baseline).trim().split('\n').map(line => {
    const [, , before, after, , path] = line.split(/\s+/);
    return { path, before, after };
  });
  const units = [...new Set(changes.map(({ path }) => path.split('/').slice(0, 4).join('/')))].sort();
  writeFileSync(target, `${JSON.stringify({ kind: 'transition', commission, units, baseline, changes }, null, 2)}\n`, { flag: 'wx' });
  console.log(`${units.length} units, ${changes.length} files`);
} finally { rmSync(work, { recursive: true, force: true }); }
