#!/usr/bin/env node
// Runs the format checks of a writing session and writes the one file that may go back to the author. No model.
//   node writing-sessions/format-checks.mjs <plays/grimm-play|plays/andersen-play|playhouses/...> <clone with the author's files> <new file> [file ...]
// Without named files it takes every dramatic file of the unit. For a Playhouse name the one file of this session.
// Exit 0: everything passes, no file is written, nothing goes back. Exit 1: the file is written, hand it to "return -Output". Exit 2: stop.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const SCRIPTS = 'playmaking/opera/skills/khai-playwright/scripts';
const stop = message => { console.error(`STOP: ${message}`); process.exit(2); };
const slashes = path => path.replaceAll('\\', '/');
const [unit, folder, target, ...rest] = process.argv.slice(2);
const named = rest.map(slashes);
if (!/^(plays|playhouses)\/[a-z0-9-]+$/.test(unit ?? '') || !target) stop('usage: format-checks.mjs <unit> <clone> <new file> [file ...]');
if (!existsSync(join(folder, unit))) stop(`${unit} is not in this clone`);
if (existsSync(target)) stop(`${target} exists already`);
const clone = realpathSync(folder);
const all = readdirSync(join(clone, unit), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith('.md'))
  .map(entry => slashes(relative(clone, join(entry.parentPath, entry.name))))
  .filter(path => !/\/(commissions|rehearsals)\//.test(path) && !/\/(sourcebook|repertoire)\.md$/.test(path)).sort();
for (const path of named) if (!all.includes(path)) stop(`${path} is no file of ${unit}`);
if (unit.startsWith('playhouses/') && named.length !== 1) stop('name the one file of this session, so that no other author\'s file is in the output');
// A file without a type can't be sorted, so it is checked too and the author hears of it.
const files = named.length ? named : all;
if (!files.length) stop('there is no file to check');
const personas = files.filter(path => /\/personas?\//.test(path) || /^type: *["']?persona\b/m.test(readFileSync(join(clone, path), 'utf8').split(/^---\s*$/m)[1] ?? ''));
const strip = process.versions.node.startsWith('22.') ? ['--experimental-strip-types'] : [];

const said = [];
let failed = false;
for (const [script, list] of [['check-object.ts', files], ['check-persona.ts', personas]]) {
  if (!list.length) continue;
  const done = spawnSync(process.execPath, [...strip, '--no-warnings', join(SCRIPTS, script), ...list], { cwd: clone, encoding: 'utf8' });
  if (done.error || ![0, 1].includes(done.status)) stop(`${script} itself failed: ${done.error?.message ?? done.stderr}`);
  const output = done.stdout + done.stderr;
  // Only findings about the author's own files may go back.
  const seen = slashes(output).toLowerCase();
  const others = [...seen.matchAll(/\b(?:plays|playhouses|patterns|playmaking)\/[a-z0-9-]+/g)].some(([place]) => place !== unit);
  if (others || [clone, resolve(folder), 'node:internal', 'commissions/', 'rehearsals/'].some(mark => seen.includes(slashes(mark).toLowerCase()))) stop(`the output of ${script} names something outside the author's files. Nothing may go back. Look at it yourself:\n${output}`);
  if (done.status) failed = true;
  said.push(output);
}
if (!failed) { console.log(`PASS: ${files.length} files. Nothing goes back to the author`); process.exit(0); }
writeFileSync(target, said.join(''), { flag: 'wx' });
console.log(`${files.length} files, and something was found. ${target} goes back unchanged`);
process.exit(1);
