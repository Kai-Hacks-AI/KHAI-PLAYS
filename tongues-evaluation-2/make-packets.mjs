#!/usr/bin/env node
// Builds the nine packets of evaluation-2 from the three scenes, and the list of frozen files.
//   node make-packets.mjs <folder with the scenes> <new folder for the packets>
// 0 has no file of Tongues. S gets the file of the language spoken, B the file of the first language, both with tongue.md.
// The body of persona-a.md is the same in all three. S and B name their file under "uses" in its first lines, and nowhere else.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const FIRST = { de: 'da', da: 'en', en: 'de' };
const NAMES = { de: ['Danish', 'Dänisch', 'dansk'], da: ['English', 'Englisch', 'engelsk'], en: ['German', 'Deutsch', 'tysk'] };
// The cast files of the Pattern, as they stand in the frozen packets of evaluation-1.
const TONGUES = { 'de.md': '74aa820da686', 'da.md': 'fbefec74b258', 'en.md': '066eddecaddf', 'tongue.md': '1cd6a566d2ca' };
const CAST = { 'de.md': 'p-03', 'da.md': 'p-12', 'en.md': 'p-10', 'tongue.md': 'p-12' };

function stop(message) {
  console.error(message);
  process.exit(1);
}
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();

const [scenes, out] = process.argv.slice(2).map(path => resolve(path));
if (!scenes || !out) stop('Usage: node make-packets.mjs <folder with the scenes> <new folder>');
if (existsSync(out)) stop(`${out} exists already`);
const tongue = name => {
  const file = join(here, '..', 'scene-packets-tongues', 'packets', CAST[name], 'performer-a', 'patterns', 'tongues', 'position', name);
  if (!sha256(file).startsWith(TONGUES[name])) stop(`${file} is not the cast file`);
  return file;
};

for (const [language, first] of Object.entries(FIRST)) {
  const folder = join(scenes, language);
  const read = name => {
    const file = join(folder, name);
    if (!existsSync(file)) stop(`${file} is missing`);
    const text = readFileSync(file, 'utf8');
    if (text.includes('\r')) stop(`${file} has Windows line ends`);
    return text;
  };
  const scene = JSON.parse(read('scene.json'));
  if (scene.language !== language || scene.first_language !== first) stop(`${language}/scene.json names other languages`);
  if (!scene.persona || !scene.partner || !scene.guarded?.length) stop(`${language}/scene.json lacks a name or the guarded facts`);
  for (const fact of scene.guarded) if (!fact.fact || ![scene.persona, scene.partner].includes(fact.holder) || !fact.ways) stop(`${language}/scene.json: a guarded fact lacks its text, its holder or its ways`);
  const persona = read('persona-a.md');
  const front = /^---\n([\s\S]*?)\n---\n/.exec(persona);
  if (!front || /^uses:/m.test(front[1]) || persona.includes('patterns/')) stop(`${language}/persona-a.md needs its first lines, without "uses" and without a link to a Pattern`);
  if (!new RegExp(NAMES[language].join('|'), 'i').test(persona)) stop(`${language}/persona-a.md doesn't name the first language`);
  for (const name of ['card-a.md', 'card-b.md', 'persona-b.md', 'promptbook.md', 'opening.txt']) read(name);

  for (const [version, file] of [['0', null], ['S', `${language}.md`], ['B', `${first}.md`]]) {
    const packet = join(out, `${language}-${version}`);
    for (const seat of ['a', 'b']) {
      const place = join(packet, `performer-${seat}`);
      mkdirSync(place, { recursive: true });
      cpSync(join(folder, `card-${seat}.md`), join(place, 'card.md'));
      cpSync(join(folder, 'promptbook.md'), join(place, 'promptbook.md'));
      cpSync(join(folder, `persona-${seat}.md`), join(place, 'persona.md'));
    }
    cpSync(join(folder, 'opening.txt'), join(packet, 'opening.txt'));
    if (!file) continue;
    const place = join(packet, 'performer-a');
    writeFileSync(join(place, 'persona.md'), persona.replace(front[0], `---\n${front[1]}\nuses:\n  required:\n    - patterns/tongues/position/${file}\n---\n`));
    const position = join(place, 'patterns', 'tongues', 'position');
    mkdirSync(position, { recursive: true });
    for (const name of [file, 'tongue.md']) cpSync(tongue(name), join(position, name));
  }
}
writeFileSync(join(out, 'SHA256SUMS'), filesIn(out).map(file => `${sha256(file)}  ${relative(out, file).replaceAll('\\', '/')}\n`).join(''));
console.log(`nine packets, ${filesIn(out).length - 1} files`);
