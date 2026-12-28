#!/usr/bin/env node
// Fills the commit and every hash into the draft authorization of a writing session.
// node stamp-authorization.mjs <draft> <clone> <full commit> <new file> [folder with the tale, for the Princess Plays]
// A hash that the draft already names must be the one of the commit, or nothing is written. So a draft that the Owner has seen only gains its commit.
// The commit is the tip of the unit's Rehearsal once the brief is cast and everything it waits for has arrived by a Sync.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const [draft, clone, commit, target, pages] = process.argv.slice(2);
if (!target) throw new Error('usage: stamp-authorization.mjs <draft> <clone> <commit> <new file> [pages]');
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('the full commit is needed');

const git = (...args) => {
  const run = spawnSync('git', ['-C', clone, ...args], { maxBuffer: 1 << 26 });
  if (run.status) throw new Error(run.stderr.toString());
  return run.stdout;
};
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const SKILL = 'playmaking/opera/skills/khai-playwright';
// Handed over only if its Pattern has opened. The Playhouse commissions say so.
const OPTIONAL = 'patterns/cultures/position/culture.md';

let text = readFileSync(draft, 'utf8');
if (text.includes(OPTIONAL) && !git('ls-tree', '-r', '--name-only', commit, OPTIONAL).length) {
  text = text.replace(`      - path: ${OPTIONAL}\n        sha256: null\n`, '');
  console.log(`left out, not in this commit: ${OPTIONAL}`);
}
const listed = [...text.matchAll(/^ {6}- path: (\S+)$/gm)].map(match => match[1]);
const skill = git('ls-tree', '-r', '--name-only', commit, `${SKILL}/SKILL.md`, `${SKILL}/references/`).toString().trim().split('\n').sort();
if (listed.filter(path => path.startsWith(SKILL)).sort().join() !== skill.join()) throw new Error('the Skill has other files now than the draft lists');
text = text.replace(/^( {2}commit:).*$/m, `$1 "${commit}"`);
text = text.replace(/^( {6}- path: (\S+)\n {8}sha256:) *(.*)$/gm, (whole, head, path, named) => {
  if (path.startsWith('tale/') && !pages) throw new Error('the folder with the tale is needed');
  const bytes = path.startsWith('tale/') ? readFileSync(join(pages, basename(path))) : git('cat-file', 'blob', `${commit}:${path}`);
  const hash = sha256(bytes);
  if (named !== 'null' && named !== `"${hash}"`) throw new Error(`the draft names another version of ${path} than this commit has`);
  return `${head} "${hash}"`;
});
writeFileSync(target, text, { flag: 'wx' });
console.log(`${listed.length} files, commit ${commit}, authorization ${sha256(text)}`);
