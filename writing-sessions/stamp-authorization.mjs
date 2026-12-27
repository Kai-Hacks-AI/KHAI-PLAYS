#!/usr/bin/env node
// Fills the commit and every hash into the draft authorization of a Princess Play.
// node stamp-authorization.mjs <grimm-play|andersen-play> <clone> <full commit> <folder with page-1.jpg to page-3.jpg> <new file>
// The commit is the tip of rehearsal/plays/<name> once the brief is cast and everything it waits for has arrived by a Sync.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [name, clone, commit, pages, target] = process.argv.slice(2);
if (!['grimm-play', 'andersen-play'].includes(name) || !target) throw new Error('usage: stamp-authorization.mjs <name> <clone> <commit> <pages> <new file>');
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('the full commit is needed');

const draft = join(dirname(fileURLToPath(import.meta.url)), 'plays', name, 'commissions', `plays-${name}`, 'authorizations', 'auth-001.md');
const git = (...args) => {
  const run = spawnSync('git', ['-C', clone, ...args], { maxBuffer: 1 << 26 });
  if (run.status) throw new Error(run.stderr.toString());
  return run.stdout;
};
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const SKILL = 'playmaking/opera/skills/khai-playwright';

let text = readFileSync(draft, 'utf8');
const listed = [...text.matchAll(/^ {6}- path: (\S+)$/gm)].map(match => match[1]);
const skill = git('ls-tree', '-r', '--name-only', commit, `${SKILL}/SKILL.md`, `${SKILL}/references/`).toString().trim().split('\n').sort();
if (listed.filter(path => path.startsWith(SKILL)).sort().join() !== skill.join()) throw new Error('the Skill has other files now than the draft lists');
text = text.replace(/^( {2}commit:).*$/m, `$1 "${commit}"`);
text = text.replace(/^( {6}- path: (\S+)\n {8}sha256:).*$/gm, (whole, head, path) => {
  const bytes = path.startsWith('tale/') ? readFileSync(join(pages, basename(path))) : git('cat-file', 'blob', `${commit}:${path}`);
  return `${head} "${sha256(bytes)}"`;
});
writeFileSync(target, text, { flag: 'wx' });
console.log(`${listed.length} files, commit ${commit}, authorization ${sha256(text)}`);
