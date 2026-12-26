#!/usr/bin/env node
// Draft for item 160. Reads one commit, changes nothing.
// Usage: node relations.mjs <repository> <commit> <folder> [<folder> ...]
// Exit 0: every object has a valid Owner and Kind line. 1: findings. 2: cannot read.
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';

const [repo, commit, ...scopes] = process.argv.slice(2);
if (!scopes.length) { console.error('Usage: node relations.mjs <repository> <commit> <folder> [<folder> ...]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
const types = new Set(['persona', 'place', 'piece', 'plot', 'plan', 'position', 'process', 'pitch']);

let paths;
try { paths = new Set(git('ls-tree', '-r', '-z', '--name-only', commit).split('\0').filter(Boolean)); }
catch { console.error(`Cannot read ${commit}.`); process.exit(2); }
const cache = new Map();
const read = path => {
  if (!cache.has(path)) cache.set(path, git('show', `${commit}:${path}`).replaceAll('\r\n', '\n'));
  return cache.get(path);
};
const typeOf = path => /^---\n([\s\S]*?)\n---/.exec(read(path))?.[1].match(/^type: *["']?([a-z]+)/m)?.[1];
const section = (path, name) => {
  const part = read(path).split(/^## /m).find(text => text.startsWith(`${name}\n`));
  return (part ?? '').split('\n').slice(1).map(line => line.trim()).filter(Boolean);
};
const slug = text => text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
const anchors = path => [...read(path).matchAll(/^#{1,6} (.+?)\s*$/gm)].map(match => slug(match[1]));

// The unit that owns a file is the nearest folder above it with a play.md or a house.md.
function ownerOf(path) {
  for (let dir = posix.dirname(path); dir !== '.'; dir = posix.dirname(dir)) {
    for (const entry of ['play.md', 'house.md']) if (paths.has(`${dir}/${entry}`)) return `${dir}/${entry}`;
  }
}

function pointer(path, heading, label, extra) {
  const lines = section(path, heading).filter(line => !extra?.test(line));
  const match = lines.length === 1 && new RegExp(`^- ${label}: \\[[^\\]]+\\]\\(([^)\\s]+)\\)$`).exec(lines[0]);
  if (!match) return { error: `${heading} needs exactly one line "- ${label}: [name](file)" and nothing else` };
  const [file, fragment] = match[1].split('#');
  const target = file ? posix.normalize(posix.join(posix.dirname(path), file)) : path;
  if (!paths.has(target)) return { error: `${label} points to a missing file: ${match[1]}` };
  if (fragment && !anchors(target).includes(fragment)) return { error: `${label} points to a missing heading: ${match[1]}` };
  return { target, fragment };
}

const findings = [], owner = new Map(), kind = new Map();
const objects = [...paths].filter(path => path.endsWith('.md') && scopes.some(scope => path.startsWith(`${scope.replace(/\/$/, '')}/`))
  && !/(^|\/)(rehearsals|evaluation)\//.test(path) && types.has(typeOf(path)));
for (const path of objects) {
  const o = pointer(path, 'Owner', 'Owner', /^- Lender: /);
  if (o.error) findings.push(`${path}: ${o.error}`);
  else if (o.target !== ownerOf(path)) findings.push(`${path}: Owner points to ${o.target}, its unit is ${ownerOf(path) ?? 'unknown'}`);
  else owner.set(path, o.target);
  const k = pointer(path, 'Taxonomy', 'Kind');
  if (k.error) findings.push(`${path}: ${k.error}`);
  else if (!k.fragment && typeOf(k.target) !== typeOf(path)) findings.push(`${path}: Kind points to an object of another type: ${k.target}`);
  else kind.set(path, k.fragment ? `${k.target}#${k.fragment}` : k.target);
}
for (const start of kind.keys()) {
  const seen = new Set([start]);
  for (let at = kind.get(start); at; at = kind.get(at)) {
    if (seen.has(at)) { findings.push(`${start}: Kind runs in a circle`); break; }
    seen.add(at);
  }
}
for (const line of findings) console.log(line);
console.log(`${objects.length} objects, ${owner.size} with a valid Owner, ${kind.size} with a valid Kind, ${findings.length} findings`);
process.exitCode = findings.length ? 1 : 0;
