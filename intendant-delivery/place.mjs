#!/usr/bin/env node
// Carries the accepted Intendant Skill and its evidence to the current layout by Git blob, so no byte can change on the way.
//   node place.mjs <clone>                     puts the 66 files into the index and the folder of a clean clone. Commits and pushes nothing.
//   node place.mjs <clone> --verify <commit>   compares a commit with the accepted one, and nothing else is read.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const accepted = '4388c029e7233e61cc5755d282e04c19eeac596b';
const from = 'playmaking/skills/khai-intendant/';
const to = 'playmaking/opera/skills/khai-intendant/';
const skill = 'skill/khai-intendant/';
const [clone, flag, commit] = process.argv.slice(2);
if (!clone || (flag && (flag !== '--verify' || !commit))) throw new Error('usage: place.mjs <clone> [--verify <commit>]');
const git = (args, input) => execFileSync('git', ['-C', clone, ...args], { input, maxBuffer: 1 << 28, windowsHide: true });
const read = (revision, folder) => git(['ls-tree', '-r', '-z', revision, folder]).toString().split('\0').filter(Boolean).map(line => {
  const [, mode, blob, path] = /^(\d+) blob ([0-9a-f]{40})\t(.+)$/s.exec(line);
  return { mode, blob, path };
});
// The Skill moves up to the folder of its own name. Everything else keeps its place below evaluation/.
const place = path => to + (path.startsWith(skill) ? path.slice(skill.length) : `evaluation/${path}`);
const wanted = read(accepted, from).map(entry => ({ ...entry, path: place(entry.path.slice(from.length)) }));
const line = ({ mode, blob, path }) => `${mode} ${blob}\t${path}`;

if (flag) {
  const found = new Set(read(commit, to).map(line));
  const missing = wanted.map(line).filter(entry => !found.delete(entry));
  // The evaluation pinned its inputs by digest. The keys are the old places, so they are read through the same move.
  const pins = [];
  for (const { blob, path } of wanted.filter(entry => entry.path.endsWith('/eval/evals.json'))) {
    const find = (value, key) => {
      if (key === 'digests') pins.push(...Object.entries(value));
      else if (value && typeof value === 'object') for (const [name, next] of Object.entries(value)) find(next, name);
    };
    find(JSON.parse(git(['cat-file', 'blob', blob])), path);
  }
  const wrong = pins.filter(([name, digest]) => {
    const path = place(name.startsWith('package:') ? name.slice(8) : `eval/${name}`);
    return `sha512-${createHash('sha512').update(git(['show', `${commit}:${path}`])).digest('base64')}` !== digest;
  });
  for (const entry of missing) console.log(`missing or changed: ${entry}`);
  for (const entry of found) console.log(`not accepted: ${entry}`);
  for (const [name] of wrong) console.log(`digest differs: ${name}`);
  console.log(`${wanted.length - missing.length} of ${wanted.length} files as accepted, ${found.size} besides, ${pins.length - wrong.length} of ${pins.length} pinned digests agree`);
  process.exitCode = missing.length || found.size || wrong.length || !pins.length ? 1 : 0;
} else {
  if (git(['status', '--porcelain']).length) throw new Error('The clone has changes of its own.');
  if (read('HEAD', to).length) throw new Error(`${to} is there already.`);
  git(['update-index', '-z', '--add', '--index-info'], wanted.map(entry => `${line(entry)}\0`).join(''));
  git(['checkout-index', '-z', '--stdin'], wanted.map(({ path }) => `${path}\0`).join(''));
  console.log(`${wanted.length} files placed in ${to}`);
}
