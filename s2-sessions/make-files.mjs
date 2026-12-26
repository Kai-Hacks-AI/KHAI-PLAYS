#!/usr/bin/env node
// Collects the files that one session may see, from a commit and never from the working folder.
// node make-files.mjs <pattern-alone|retrieval> <tongues|language|cultures|playwright|performer|director> <repository> <commit> <new folder>
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

function stop(message) {
  console.error(message);
  process.exit(2);
}
const [kind, which, repo, commit, out] = process.argv.slice(2);
const allowed = { 'pattern-alone': ['tongues', 'language', 'cultures'], retrieval: ['playwright', 'performer', 'director'] };
if (!allowed[kind]?.includes(which) || !repo || !commit || !out) stop('Usage: node make-files.mjs <pattern-alone|retrieval> <name> <repository> <commit> <new folder>');
if (!/^[0-9a-f]{40}$/.test(commit)) stop('Give the full 40 characters of the commit');
if (existsSync(out)) stop(`${out} exists already`);

const git = (...args) => execFileSync('git', ['-C', repo, ...args], { maxBuffer: 1 << 26 });
const all = new Set(git('ls-tree', '-r', '-z', '--name-only', commit).toString('utf8').split('\0').filter(Boolean));
// The Sourcebook, the test record and the commission would tell the session what is expected of it.
const held = path => /(^|\/)(sourcebook\.md$|rehearsals\/|commissions\/)/.test(path);
const pattern = kind === 'retrieval' ? 'language' : which;
const queue = [...all].filter(path => path.startsWith(`patterns/${pattern}/`) && path.endsWith('.md') && !held(path));
if (!queue.includes(`patterns/${pattern}/play.md`)) stop(`patterns/${pattern}/play.md is not in ${commit}`);

const taken = new Map();
while (queue.length) {
  const path = queue.pop();
  if (taken.has(path)) continue;
  const content = git('show', `${commit}:${path}`);
  taken.set(path, content);
  const text = content.toString('utf8');
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const targets = [
    ...[...text.matchAll(/\]\(([^)\s]+)\)/g)].map(match => match[1]),
    ...[...front.matchAll(/^\s*-\s+["']?([^"'\s]+\.md(?:#[^"'\s]*)?)["']?\s*$/gm)].map(match => match[1]),
  ];
  for (const target of targets) {
    if (/^[a-z][a-z+.-]*:/i.test(target) || target.startsWith('#')) continue;
    const plain = target.replace(/[#?].*$/, '');
    const found = [posix.normalize(posix.join(posix.dirname(path), plain)), posix.normalize(plain.replace(/^\//, ''))].find(candidate => all.has(candidate));
    if (!found) stop(`${path} links to ${target}, which is not in the commit`);
    // Only Patterns may come along. Anything else would widen what the session can see.
    if (held(found)) continue;
    if (!found.startsWith('patterns/')) stop(`${path} leads out of the Patterns to ${found}`);
    queue.push(found);
  }
}
for (const [path, content] of taken) {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), content);
}
const own = join(dirname(fileURLToPath(import.meta.url)), 'retrieval-files', which);
if (kind === 'retrieval' && existsSync(own)) cpSync(own, out, { recursive: true });
console.log([...taken.keys()].sort().join('\n'));
