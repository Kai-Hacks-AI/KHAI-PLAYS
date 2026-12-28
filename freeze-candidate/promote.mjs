#!/usr/bin/env node
// Puts the candidate in the place of the present files. That is the freeze, and it needs the Owner's yes first.
//   node freeze-candidate/promote.mjs          only compares, changes nothing
//   node freeze-candidate/promote.mjs --write  the same, and then copies
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const files = join(here, 'files');
const list = name => readFileSync(join(here, name), 'utf8').trim().split(/\r?\n/).map(line => [line.slice(66), line.slice(0, 64)]);
const hashOf = file => (existsSync(file) ? createHash('sha256').update(readFileSync(file)).digest('hex') : 'missing');
const before = list('BEFORE.sha256');
const candidate = list('CANDIDATE.sha256');
const there = readdirSync(files, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => relative(files, join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
const wrong = [
  ...candidate.filter(([name, hash]) => hashOf(join(files, name)) !== hash).map(([name]) => `${name} of the candidate has changed`),
  ...before.filter(([name, hash]) => hashOf(join(root, name)) !== hash).map(([name]) => `${name} is no longer the file that the candidate was built on`),
  ...(String(there) === String(candidate.map(([name]) => name).sort()) ? [] : ['the candidate holds other files than its list']),
];
if (wrong.length) { console.error(`STOP: ${wrong.length} differences, the first is: ${wrong[0]}`); process.exit(1); }
if (process.argv[2] === '--write') {
  for (const [name] of candidate) cpSync(join(files, name), join(root, name));
  console.log(`${candidate.length} files are in place. Commit them, post the hashes, and nothing changes any more`);
} else console.log(`PASS: ${candidate.length} files, and the present ones are those the candidate was built on. Nothing was changed`);
