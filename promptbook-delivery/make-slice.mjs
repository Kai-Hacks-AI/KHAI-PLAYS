#!/usr/bin/env node
// Makes the rooms for the first slice (1235): two scenes, each in two versions that differ only in the files linked for performer-a.
//   node make-slice.mjs <new folder>
//   node make-slice.mjs --freeze    writes slice-1/ anew, with SHA256SUMS over the rooms, the instruction, the reader's page, the driver and the stand-in. Only before a start, never after
// Calls no model and starts nothing. slice.json says which room is which. It stays outside the rooms and away from whoever reads the scenes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { derive } from './derive.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const language = '../scene-packets-language/packets';
const tongues = '../tongues-evaluation-2/packets';
export const SLICE = [
  { room: 'k1', scene: 'W-S', version: 'speaking: borrowed', from: `${language}/p-23/performer-a/patterns`, uses: 'patterns/language/process/speaking/borrowed.md' },
  { room: 'k2', scene: 'W-S', version: 'speaking: mother tongue', from: `${language}/p-43/performer-a/patterns`, uses: 'patterns/language/process/speaking/mother-tongue.md' },
  { room: 'k3', scene: 'de', version: 'no file of a Tongue' },
  { room: 'k4', scene: 'de', version: 'the first language of Kim, Danish', from: `${tongues}/de-B/performer-a/patterns`, uses: 'patterns/tongues/position/da.md' },
];

export function room({ scene, from, uses }) {
  const added = {};
  if (from) for (const entry of readdirSync(join(here, from), { recursive: true, withFileTypes: true })) if (entry.isFile()) {
    const file = join(entry.parentPath, entry.name);
    added[`performer-a/patterns/${relative(join(here, from), file).replaceAll('\\', '/')}`] = readFileSync(file, 'utf8');
  }
  const files = derive(join(here, 'scenes', scene), added);
  delete files['derived.json'];
  if (!from) return files;
  if (!files[`performer-a/${uses}`]) throw new Error(`${uses} is not in ${from}`);
  const persona = Object.keys(files).filter(file => /^performer-a\/persona\//.test(file));
  if (persona.length !== 1) throw new Error(`${scene}: performer-a needs exactly one Persona`);
  const front = /^---\n[\s\S]*?(?=\n---\n)/.exec(files[persona[0]])?.[0];
  if (!front || /^uses:/m.test(front)) throw new Error(`${persona[0]} has no front matter, or links something already`);
  files[persona[0]] = `${front}\nuses:\n  required:\n    - ${uses}${files[persona[0]].slice(front.length)}`;
  return files;
}

const sha256 = text => createHash('sha256').update(text).digest('hex');
// Every file of the slice by its path: the rooms, and slice.json, which says who plays and which version each room is.
export function slice() {
  const files = {};
  const list = SLICE.map(entry => {
    const own = room(entry);
    for (const [file, text] of Object.entries(own)) files[`${entry.room}/${file}`] = text;
    const { roles } = JSON.parse(derive(join(here, 'scenes', entry.scene))['derived.json']);
    const names = Object.fromEntries(Object.entries(roles).map(([seat, { name }]) => [seat, name]));
    return { room: entry.room, scene: entry.scene, version: entry.version, names, files: Object.fromEntries(Object.entries(own).map(([file, text]) => [file, sha256(text)])) };
  });
  files['slice.json'] = `${JSON.stringify(list, null, 2)}\n`;
  return files;
}
export const FROZEN_BESIDE = ['promptbook-delivery/seat.txt', 'promptbook-delivery/reader-page.txt', 'promptbook-delivery/scene-driver-3.mjs', 'promptbook-delivery/standin-server.mjs'];

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const freeze = process.argv[2] === '--freeze';
  const out = freeze ? join(here, 'slice-1') : process.argv[2];
  if (!out || (!freeze && existsSync(out))) { console.error('usage: node make-slice.mjs <new folder>, or --freeze'); process.exit(2); }
  if (freeze) rmSync(out, { recursive: true, force: true });
  const files = slice();
  for (const [file, text] of Object.entries(files)) { mkdirSync(dirname(join(out, file)), { recursive: true }); writeFileSync(join(out, file), text); }
  if (freeze) {
    const sums = [...Object.entries(files).map(([file, text]) => [`promptbook-delivery/slice-1/${file}`, text]), ...FROZEN_BESIDE.map(file => [file, readFileSync(join(here, '..', file))])];
    const text = sums.sort(([a], [b]) => (a < b ? -1 : 1)).map(([file, data]) => `${sha256(data)}  ${file}\n`).join('');
    writeFileSync(join(out, 'SHA256SUMS'), text);
    console.log(`frozen: ${sums.length} files, SHA256SUMS ${sha256(text)}`);
  }
  console.log(`${SLICE.length} rooms, ${SLICE.length * 2} sessions if they are played`);
}
