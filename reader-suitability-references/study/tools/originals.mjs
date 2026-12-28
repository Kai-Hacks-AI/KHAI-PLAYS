#!/usr/bin/env node
// The nine files with the texts of this test hold passages by others. Here they are named and not stored.
// It never prints a text, a key or which item is changed.
//   node originals.mjs check         the exact files can be had, and references/ says the same without the passages
//   node originals.mjs get <folder>  writes the nine exact files into <folder>, for example into this study
//   node originals.mjs compare       looks for each passage on the page that it came from
// Exit 0: as expected. Exit 1: something differs. Exit 2: it could not be done.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const references = join(here, '..', 'references');
const languages = ['da', 'de', 'en'];
class Stop extends Error {}
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, { cwd: here, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });

// A passage by others has a page. The scenes written for this test have none and stay readable.
const outside = origin => new Set(Object.entries(origin.sources).filter(([, source]) => source.url).map(([id]) => id));
const named = text => ({ sha256: sha256(Buffer.from(text, 'utf8')), characters: text.length });

export function reduce(kind, data, ids) {
  if (kind === 'origin') {
    return { ...data, sources: Object.fromEntries(Object.entries(data.sources).map(([id, source]) =>
      [id, ids.has(id) && source.baseline !== undefined ? { ...source, baseline: named(source.baseline) } : source])) };
  }
  return { ...data, items: data.items.map(item => ids.has(item.id) ? { ...item, text: named(item.text) } : item) };
}

export function originals() {
  const { history, files } = JSON.parse(readFileSync(join(references, 'originals.json'), 'utf8'));
  return new Map(files.map(({ name, blob, bytes: length, sha256: hash }) => {
    let bytes;
    try {
      bytes = git('cat-file', 'blob', blob);
    } catch {
      try {
        git('fetch', '--quiet', '--no-tags', '--depth=1', '--no-write-fetch-head', history.repository, history.commit);
        bytes = git('cat-file', 'blob', blob);
      } catch (error) {
        throw new Stop(`${name} is neither in this clone nor can it be fetched: ${error.stderr ?? error.message}`);
      }
    }
    if (bytes.length !== length || sha256(bytes) !== hash) throw new Stop(`${name} has other bytes than its record`);
    return [name, bytes];
  }));
}

export function reduced(files) {
  const read = name => JSON.parse(files.get(name).toString('utf8'));
  return new Map([...files.keys()].map(name => {
    const [kind, language] = name.replace('.json', '').split('-');
    return [name, `${JSON.stringify(reduce(kind, read(name), outside(read(`origin-${language}.json`))), null, 2)}\n`];
  }));
}

const plain = html => html.replace(/<!--.*?-->|<(style|script|sup)\b.*?<\/\1>/gs, '').replace(/<[^>]*>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
  .replace(/&([a-zA-Z]+);/g, (whole, name) => ({ nbsp: ' ', amp: '&', shy: '', quot: '"', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä',
    Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', aelig: 'æ', oslash: 'ø', aring: 'å', AElig: 'Æ', Oslash: 'Ø', Aring: 'Å', eacute: 'é' })[name] ?? whole);
const letters = text => text.normalize('NFC').replace(/[^\p{L}]/gu, '').toLowerCase();
export const onPage = (passage, html) => letters(plain(html)).includes(letters(passage));

async function compare(files) {
  let short = 0;
  for (const language of languages) {
    const { sources } = JSON.parse(files.get(`origin-${language}.json`));
    const texts = new Map(JSON.parse(files.get(`items-${language}.json`)).items.map(item => [item.id, item.text]));
    const pages = new Map();
    const lost = [];
    const closed = [];
    let found = 0;
    for (const [id, source] of Object.entries(sources)) {
      if (!source.url) continue;
      if (!pages.has(source.url)) {
        pages.set(source.url, await fetch(source.url, { headers: { 'user-agent': 'reader-suitability-check/1.0' } })
          .then(answer => answer.ok ? answer.text() : null, () => null));
      }
      const page = pages.get(source.url);
      if (page === null) closed.push(id);
      else if (onPage(source.baseline ?? texts.get(id), page)) found++;
      else lost.push(id);
    }
    short += lost.length + closed.length;
    console.log(`${language}: ${found} passages found on their page, ${lost.length} not found, ${closed.length} pages not opened`);
    if (lost.length) console.log(`  not found, look by hand: ${lost.sort().join(', ')}`);
    if (closed.length) console.log(`  not opened: ${closed.sort().join(', ')}`);
  }
  return short ? 1 : 0;
}

async function main([step, target]) {
  if (step === 'check') {
    const files = originals();
    const wrong = [...reduced(files)].filter(([name, text]) =>
      !existsSync(join(references, name)) || readFileSync(join(references, name), 'utf8') !== text).map(([name]) => name);
    console.log(`${files.size} files with their exact bytes, ${files.size - wrong.length} of them named without the passages`);
    for (const name of wrong) console.log(`  references/${name} says something else`);
    return wrong.length ? 1 : 0;
  }
  if (step === 'get' && target) {
    const files = originals();
    const other = [...files].find(([name, bytes]) => existsSync(join(target, name)) && !readFileSync(join(target, name)).equals(bytes));
    if (other) throw new Stop(`${other[0]} is there with other bytes. Nothing was written`);
    mkdirSync(target, { recursive: true });
    for (const [name, bytes] of files) writeFileSync(join(target, name), bytes);
    console.log(`${files.size} files written. These are local copies. Don't commit them.`);
    return 0;
  }
  if (step === 'compare') return compare(originals());
  throw new Stop('usage: originals.mjs check | get <folder> | compare');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, error => {
    console.error(`STOP: ${error.message}`);
    process.exitCode = 2;
  });
}
