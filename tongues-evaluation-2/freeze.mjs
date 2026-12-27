#!/usr/bin/env node
// Builds the packets from scenes/, writes SHA256SUMS over everything the test uses, and pins that list in evaluation-2.mjs,
// and that program in start-evaluation-2.ps1.
// Only before the hashes are posted. After that nothing here changes any more.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const sha256 = data => createHash('sha256').update(data).digest('hex');
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();

rmSync(join(here, 'packets'), { recursive: true, force: true });
const made = spawnSync(process.execPath, [join(here, 'make-packets.mjs'), join(here, 'scenes'), join(here, 'packets')], { encoding: 'utf8' });
process.stdout.write(made.stdout);
process.stderr.write(made.stderr);
if (made.status !== 0) process.exit(1);

const files = [
  ...['packets', 'reader', 'reader-test', 'scenes'].flatMap(folder => filesIn(join(here, folder))),
  ...['count.mjs', 'last-question.txt', 'make-packets.mjs', 'make-reading.mjs', 'owner-reading.txt', 'scene-driver-2.mjs', 'seat.txt', 'standin-reader.mjs'].map(name => join(here, name)),
];
const list = files.map(file => `${sha256(readFileSync(file))}  ${relative(here, file).replaceAll('\\', '/')}\n`).join('');
writeFileSync(join(here, 'SHA256SUMS'), list);
const program = join(here, 'evaluation-2.mjs');
writeFileSync(program, readFileSync(program, 'utf8').replace(/^const FROZEN = '[^']*';/m, `const FROZEN = '${sha256(list)}';`));
const starter = join(here, 'start-evaluation-2.ps1');
writeFileSync(starter, readFileSync(starter, 'utf8').replace(/^\$PROGRAM_SHA = '[^']*'/m, `$PROGRAM_SHA = '${sha256(readFileSync(program))}'`));
console.log(`${files.length} files frozen\nSHA256SUMS      ${sha256(list)}\nevaluation-2.mjs ${sha256(readFileSync(program))}\nstart-evaluation-2.ps1 ${sha256(readFileSync(starter))}`);
