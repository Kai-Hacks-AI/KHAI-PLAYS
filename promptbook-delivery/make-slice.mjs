#!/usr/bin/env node
// Makes the rooms for the first slice (1235): two scenes, each in two versions that differ only in the files linked for performer-a.
//   node make-slice.mjs <new folder>
// Calls no model and starts nothing. slice.json says which room is which. It stays outside the rooms and away from whoever reads the scenes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const out = process.argv[2];
  if (!out || existsSync(out)) { console.error('usage: node make-slice.mjs <new folder>'); process.exit(2); }
  const list = [];
  for (const entry of SLICE) {
    const files = room(entry);
    for (const [file, text] of Object.entries(files)) { mkdirSync(dirname(join(out, entry.room, file)), { recursive: true }); writeFileSync(join(out, entry.room, file), text); }
    list.push({ room: entry.room, scene: entry.scene, version: entry.version, files: Object.fromEntries(Object.entries(files).map(([file, text]) => [file, createHash('sha256').update(text).digest('hex')])) });
  }
  writeFileSync(join(out, 'slice.json'), `${JSON.stringify(list, null, 2)}\n`);
  console.log(`${list.length} rooms, ${list.length * 2} sessions if they are played`);
}
