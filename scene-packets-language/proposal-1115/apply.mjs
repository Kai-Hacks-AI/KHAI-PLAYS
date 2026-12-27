#!/usr/bin/env node
// Puts the proposed cards of 1115 into a copy of the packets. It never changes the frozen ones.
// node proposal-1115/apply.mjs <copy of scene-packets-language/packets>
import { copyFileSync, existsSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const target = process.argv[2];
if (!target || !existsSync(target)) throw new Error('name a copy of the packets');
if (realpathSync(target) === realpathSync(join(here, '..', 'packets'))) throw new Error('these are the frozen packets, work on a copy');
const PLACE = { 'opening.txt': 'opening.txt', 'card-a.md': 'performer-a/card.md', 'card-b.md': 'performer-b/card.md' };
const key = readFileSync(join(here, '..', '..', 'scene-packets', 'KEY.tsv'), 'utf8').trim().split('\n').slice(1).map(line => line.split('\t'));
// Scenes whose questions are free now may end from turn 8 on.
const END = /Some lines are planned for fixed turns\. So don't end the scene before the message for turn 1[02]\.[^\n]*/;
let files = 0;
for (const [packet, scene] of key) {
  const cards = join(here, 'cards', scene);
  if (!existsSync(cards) || !existsSync(join(target, packet))) continue;
  for (const file of readdirSync(cards)) { copyFileSync(join(cards, file), join(target, packet, PLACE[file])); files += 1; }
  if (scene === 'W-T') continue;
  const director = join(target, packet, 'director', 'card.md');
  const text = readFileSync(director, 'utf8');
  if (!END.test(text)) throw new Error(`${director} has another ending`);
  writeFileSync(director, text.replace(END, "Don't end the scene before the message for turn 8. From then on, end it when both have nothing more to do. It ends by itself after turn 12."));
  files += 1;
}
console.log(`${files} files changed`);
