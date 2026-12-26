#!/usr/bin/env node
// Draft for item 166. Reads one commit, changes nothing.
// Usage: node relations.mjs <repository> <commit> <folder> [<folder> ...]
// Exit 0: no findings (notes may be printed). 1: findings. 2: cannot read.
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';
import GithubSlugger from 'github-slugger';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { parse } from 'yaml';

const [repo, commit, ...scopes] = process.argv.slice(2);
if (!scopes.length) { console.error('Usage: node relations.mjs <repository> <commit> <folder> [<folder> ...]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const objectTypes = new Set(['persona', 'place', 'piece', 'plot', 'plan', 'position', 'process', 'pitch']);

let paths;
try { paths = new Set(git('ls-tree', '-r', '-z', '--name-only', commit).split('\0').filter(Boolean)); }
catch { console.error(`Cannot read ${commit}.`); process.exit(2); }

const textOf = node => node.value ?? (node.children ?? []).map(textOf).join('');
const walk = (node, visit, parent) => { visit(node, parent); for (const child of node.children ?? []) walk(child, visit, node); };
const cache = new Map();
function read(path) {
  if (cache.has(path)) return cache.get(path);
  const text = git('show', `${commit}:${path}`).replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  const front = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  let data = {}, broken = false;
  try { data = (front && parse(front[1])) || {}; } catch { broken = true; }
  const tree = fromMarkdown(front ? text.slice(front[0].length) : text);
  const slugger = new GithubSlugger(), anchors = new Set();
  walk(tree, node => { if (node.type === 'heading') anchors.add(slugger.slug(textOf(node))); });
  const result = { data, broken, tree, anchors };
  cache.set(path, result);
  return result;
}

// The unit that owns a file is the nearest folder above it with a play.md or a house.md.
function ownerOf(path) {
  for (let dir = posix.dirname(path); dir !== '.'; dir = posix.dirname(dir)) {
    for (const entry of ['play.md', 'house.md']) if (paths.has(`${dir}/${entry}`)) return `${dir}/${entry}`;
  }
}

const findings = [], notes = [], kinds = new Map();
let owners = 0, objects = 0;
const files = [...paths].filter(path => path.endsWith('.md') && scopes.some(scope => path.startsWith(`${scope.replace(/\/$/, '')}/`))
  && !/(^|\/)(rehearsals|evaluation)\//.test(path));

for (const path of files) {
  const { data, broken, tree } = read(path);
  const say = message => findings.push(`${path}: ${message}`);
  if (broken) { say('the front matter is not valid YAML'); continue; }
  if (!objectTypes.has(data.type) && data.type !== 'play') continue;

  const declared = new Set();
  const target = (value, field) => {
    if (typeof value !== 'string') { say(`${field} needs a path`); return undefined; }
    if (value.startsWith('lender:')) return undefined; // the index checks these against the supplied snapshot
    const [file, anchor] = value.split('#');
    if (!paths.has(file)) { say(`${field} names a file that does not exist: ${value}`); return undefined; }
    if (anchor !== undefined && !read(file).anchors.has(anchor)) { say(`${field} names a heading that does not exist: ${value}`); return undefined; }
    declared.add(file);
    return { file, anchor };
  };

  if (objectTypes.has(data.type)) {
    objects += 1;
    const unit = ownerOf(path);
    if (data.owner === undefined) say('owner is missing');
    else {
      const owner = target(data.owner, 'owner');
      if (owner && owner.file !== unit) say(`owner names ${owner.file}, the file lies in the unit of ${unit ?? 'nobody'}`);
      else if (owner) owners += 1;
    }
    // Without kind, the type is the kind. Version 2 needs no separate kinds files.
    if (data.kind !== undefined) {
      const kind = target(data.kind, 'kind');
      if (kind && !kind.anchor && read(kind.file).data.type !== data.type) say(`kind names an object of another type: ${kind.file}`);
      else if (kind) kinds.set(path, kind.anchor ? `${kind.file}#${kind.anchor}` : kind.file);
    }
  }
  const used = new Set();
  const sections = data.uses?.sections ?? {};
  for (const [name, group] of [['uses', data.uses ?? {}], ...Object.entries(sections).map(([slug, value]) => [`uses.sections.${slug}`, value ?? {}])]) {
    for (const strength of ['required', 'optional']) {
      const list = group[strength] ?? [];
      if (!Array.isArray(list)) { say(`${name}.${strength} needs a list`); continue; }
      for (const value of list) {
        const use = target(value, `${name}.${strength}`);
        if (use) used.add(use.file);
      }
    }
    for (const key of Object.keys(group)) if (!['required', 'optional', ...(name === 'uses' ? ['sections'] : [])].includes(key)) say(`${name}.${key} is unknown`);
  }
  for (const slug of Object.keys(sections)) if (!read(path).anchors.has(slug)) say(`uses.sections names a heading this file does not have: ${slug}`);

  // The body is prose: no keyword lines, no bare link labels, no paths as link text.
  const linked = new Set();
  walk(tree, (node, parent) => {
    if (node.type === 'listItem' && /^(?:Uses \(|Lender:|Owner:|Kind:)/.test(textOf(node))) say(`keyword line in the body: ${textOf(node).split('\n')[0].slice(0, 60)}`);
    if (node.type !== 'link' || /^[a-z][a-z0-9+.-]*:|^#/i.test(node.url)) return;
    const words = textOf(node).trim();
    const file = posix.normalize(posix.join(posix.dirname(path), decodeURIComponent(node.url.split('#')[0])));
    linked.add(file);
    if (/[\\/]|\.md$/i.test(words)) say(`link text is a path: ${words}`);
    if (parent.type === 'paragraph' && textOf(parent).replace(/[\s.,;:!?]/g, '') === words.replace(/[\s.,;:!?]/g, '')) say(`a link stands alone, without a sentence: ${words}`);
    if (paths.has(file) && (objectTypes.has(read(file).data.type) || /(^|\/)(play|house)\.md$/.test(file)) && !declared.has(file)) {
      // Neighbours in one unit may point at each other for reading. A file of another unit is a dependency.
      if (posix.dirname(ownerOf(file) ?? file) === posix.dirname(ownerOf(path) ?? path)) notes.push(`${path}: the prose links ${file}, the front matter does not name it`);
      else say(`the prose links ${file} in another unit, the front matter does not name it`);
    }
  });
  for (const file of used) if (!linked.has(file)) notes.push(`${path}: uses ${file}, the prose has no link to it`);
}
for (const start of kinds.keys()) {
  const seen = new Set([start]);
  for (let at = kinds.get(start); at; at = kinds.get(at)) {
    if (seen.has(at)) { findings.push(`${start}: kind runs in a circle`); break; }
    seen.add(at);
  }
}
for (const line of findings) console.log(line);
for (const line of notes) console.log(`note: ${line}`);
console.log(`${objects} objects, ${owners} with a valid owner, ${kinds.size} with a valid kind, ${findings.length} findings, ${notes.length} notes`);
process.exitCode = findings.length ? 1 : 0;
