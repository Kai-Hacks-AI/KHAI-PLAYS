// Builds one reader pass from a plain items file: neutral numbers in a random order that a seed
// makes repeatable, with near-identical texts (the scene pairs) kept apart. Calls no model.
// Usage: node make-pass.mjs items-da.json <seed> <pass 1|2> <output folder>
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DISTANCE = 10;

const words = text => new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

/** Pairs of items that share at least 70% of their distinct words. */
export function twins(items) {
  const bags = items.map(item => words(item.text));
  const pairs = [];
  for (let a = 0; a < items.length; a++) {
    for (let b = a + 1; b < items.length; b++) {
      const shared = [...bags[a]].filter(word => bags[b].has(word)).length;
      if (shared / Math.max(bags[a].size, bags[b].size) >= 0.7) pairs.push([items[a].id, items[b].id]);
    }
  }
  return pairs;
}

/** Order by the hash of seed, pass, attempt and id; the first attempt that keeps all twins apart wins. */
export function shuffle(items, seed, pass) {
  const pairs = twins(items);
  for (let attempt = 0; attempt < 10000; attempt++) {
    const rank = id => createHash('sha256').update(`${seed}|${pass}|${attempt}|${id}`).digest('hex');
    const ids = items.map(item => item.id).sort((a, b) => (rank(a) < rank(b) ? -1 : 1));
    if (pairs.every(([a, b]) => Math.abs(ids.indexOf(a) - ids.indexOf(b)) >= DISTANCE)) return ids;
  }
  throw new Error('no order keeps the pairs apart');
}

export function buildPass(items, seed, pass) {
  if (new Set(items.map(item => item.id)).size !== items.length) throw new Error('duplicate id');
  const ids = shuffle(items, seed, pass);
  const text = new Map(items.map(item => [item.id, item.text]));
  return {
    reader: ids.map((id, i) => ({ n: i + 1, text: text.get(id) })),
    order: Object.fromEntries(ids.map((id, i) => [i + 1, id])),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, seed, pass, out] = process.argv.slice(2);
  if (!file || !seed || !['1', '2'].includes(pass) || !out) {
    console.error('usage: node make-pass.mjs <items.json> <seed> <pass 1|2> <output folder>');
    process.exit(2);
  }
  const { items } = JSON.parse(readFileSync(file, 'utf8'));
  const built = buildPass(items, seed, pass);
  for (const folder of ['reader', 'operator']) mkdirSync(join(out, folder), { recursive: true });
  writeFileSync(join(out, 'reader', 'texts.json'), `${JSON.stringify(built.reader, null, 2)}\n`);
  writeFileSync(join(out, 'operator', 'order.json'), `${JSON.stringify(built.order, null, 2)}\n`);
  console.log(`${built.reader.length} texts, ${twins(items).length} near-identical pairs at least ${DISTANCE} places apart`);
}
