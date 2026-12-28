#!/usr/bin/env node
// Makes and checks the text of "Die Erbsenprobe" for the author of the Grimm Play. No model, no network.
//   node tale-text.mjs make <file with the copied text> <new folder>    writes tale.txt into the folder and prints its hash
//   node tale-text.mjs check <folder>
// The text comes from https://de.wikisource.org/w/index.php?oldid=3491274 and stays on the operator's machine.
// Two people who copy it separately must get the same hash.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIRST = 'Es war einmal ein König';
const LAST = 'noch heute die Hochzeit feiern';
// Spellings of 1843. A later or modernized edition has lost them.
const OLD = ['mußte', 'Thüre', 'Thor', 'Waizen', 'Thurm', 'Linnentücher', 'in der Nähe eine zu haben'];

/** The tale alone: one line for each paragraph, whatever the browser made of the page. */
export function tidy(raw) {
  const lines = raw.normalize('NFC')
    .replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '')
    .replace(/\s*\[43[345]\]\s*/g, ' ')
    .split(/\r\n|\r|\n/).map(line => line.replace(/\s+/gu, ' ').trim()).filter(Boolean);
  const from = lines.findIndex(line => line.startsWith(FIRST));
  const to = lines.findLastIndex(line => line.includes(LAST));
  if (from < 0 || to < from) throw new Error(`the tale from "${FIRST}" to "${LAST}" isn't in this text`);
  return `${lines.slice(from, to + 1).join('\n')}\n`;
}

/** What is wrong with a text, as a list. */
export function faults(text) {
  const wrong = [];
  let same = false;
  try { same = tidy(text) === text; } catch (error) { wrong.push(error.message); }
  if (!wrong.length && !same) wrong.push('it isn\'t as "make" writes it');
  const missing = OLD.filter(word => !text.includes(word));
  if (missing.length) wrong.push(`this is not the wording of 1843, or a part is missing: no ${missing.map(word => `"${word}"`).join(', ')}`);
  const odd = [...new Set(text.match(/[^\p{L}\s.,;:!?„“‚‘’–—-]/gu) ?? [])];
  if (odd.length) wrong.push(`signs that the tale doesn't have: ${odd.join(' ')}`);
  const words = text.match(/\p{L}+/gu)?.length ?? 0;
  if (words < 250 || words > 1200) wrong.push(`${words} words, and three small pages were expected`);
  return wrong;
}

const line = data => `${createHash('sha256').update(data).digest('hex')}  tale.txt`;

export function check(folder) {
  const there = readdirSync(folder);
  if (String(there) !== 'tale.txt') return { wrong: [`the folder must hold tale.txt and nothing else, and it holds ${there.join(', ') || 'nothing'}`], hashes: [] };
  const data = readFileSync(join(folder, 'tale.txt'));
  return { wrong: faults(data.toString('utf8')), hashes: [line(data)] };
}

if (process.argv[1] && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))) {
  const [action, one, two] = process.argv.slice(2);
  try {
    if (action === 'make' && two) {
      const text = tidy(readFileSync(one, 'utf8'));
      const wrong = faults(text);
      if (wrong.length) throw new Error(wrong.join('\n'));
      mkdirSync(two, { recursive: true });
      writeFileSync(join(two, 'tale.txt'), text, { flag: 'wx' });
    } else if (action !== 'check' || !one) throw new Error('usage: tale-text.mjs make <copied text> <new folder> | check <folder>');
    const { wrong, hashes } = check(two ?? one);
    if (wrong.length) throw new Error(wrong.join('\n'));
    console.log(`${hashes[0]}\nPASS: ${readFileSync(join(two ?? one, 'tale.txt'), 'utf8').match(/\p{L}+/gu).length} words`);
  } catch (error) {
    console.error(`STOP: ${error.message}`);
    process.exitCode = 1;
  }
}
