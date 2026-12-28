#!/usr/bin/env node
// The nine files with the texts of this test hold passages by others. Here they are named and not stored.
// It never prints a text, a key or which item is changed.
//   node originals.mjs check         the exact files can be had, and references/ says the same without the passages
//   node originals.mjs get <folder>  writes the nine exact files into <folder>, for example into this study
//   node originals.mjs compare [folder]
//                                    looks for each passage on the page that it came from. A page that the script can't open
//                                    can be saved from the browser into the folder, under the name that the script gives it
// Exit 0: as expected. Exit 1: something differs. Exit 2: it could not be done.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, parse, resolve } from 'node:path';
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

const accents = { grave: '\u0300', acute: '\u0301', circ: '\u0302', tilde: '\u0303', uml: '\u0308', ring: '\u030a', cedil: '\u0327' };
const lettersByName = { szlig: 'ß', aelig: 'æ', AElig: 'Æ', oslash: 'ø', Oslash: 'Ø' };
// A name that isn't a letter, such as &sect; or &rsquo;, must not leave its own letters behind.
const byName = (_, name) => {
  const accented = /^([a-zA-Z])(grave|acute|circ|tilde|uml|ring|cedil)$/.exec(name);
  return accented ? accented[1] + accents[accented[2]] : lettersByName[name] ?? ' ';
};
const plain = html => html.replace(/<!--.*?-->|<(style|script|sup)\b.*?<\/\1>/gs, '').replace(/<[^>]*>/g, '')
  .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
  .replace(/&([a-zA-Z]+);/g, byName);
const letters = text => text.normalize('NFC').replace(/[^\p{L}]/gu, '').toLowerCase();

// How much of a passage stands on the page, in percent: the letters that lie in some stretch of 24 that the page has too.
export function share(passage, page) {
  const [wanted, given] = [letters(passage), letters(page)];
  if (wanted && given.includes(wanted)) return 100;
  const stretch = 24;
  let covered = 0;
  let end = 0;
  for (let at = 0; at + stretch <= wanted.length; at++) {
    if (!given.includes(wanted.slice(at, at + stretch))) continue;
    covered += at + stretch - Math.max(at, end);
    end = at + stretch;
  }
  return Math.min(99, Math.floor(100 * covered / (wanted.length || 1)));
}
export const onPage = (passage, html) => share(passage, plain(html)) === 100;

// The words of a page: a PDF through pdftotext, anything else in the encoding that it names.
export function words(bytes, type = '') {
  if (bytes.subarray(0, 5).toString('latin1') === '%PDF-') {
    return execFileSync('pdftotext', ['-', '-'], { input: bytes, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'ignore'] }).toString('utf8');
  }
  const encoding = (/charset=["']?([\w-]+)/i.exec(type) ?? /(?:charset|encoding)=["']?([\w-]+)/i.exec(bytes.subarray(0, 2048).toString('latin1')))?.[1];
  const text = new TextDecoder(encoding ?? 'utf-8').decode(bytes);
  return /<\w/.test(text) ? plain(text) : text;
}

async function open(url) {
  let reason;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise(done => setTimeout(done, 2000 * attempt));
    try {
      const answer = await fetch(url, { headers: { 'user-agent': 'reader-suitability-check/1.0' }, signal: AbortSignal.timeout(60_000) });
      if (answer.ok) return { bytes: Buffer.from(await answer.arrayBuffer()), type: answer.headers.get('content-type') ?? '' };
      reason = `answered ${answer.status}`;
    } catch (error) {
      reason = error.cause?.code ?? error.name;
    }
  }
  return { reason };
}

async function read(page, folder) {
  const saved = folder && readdirSync(folder).find(name => parse(name).name === page.name);
  const { bytes, type, reason } = saved ? { bytes: readFileSync(join(folder, saved)) } : await open(page.url);
  if (!bytes) return { reason };
  try {
    return { text: words(bytes, type) };
  } catch (error) {
    return { reason: error.code === 'ENOENT' ? 'a PDF, and pdftotext is not installed' : 'could not be read' };
  }
}

async function compare(files, folder) {
  let left = 0;
  for (const language of languages) {
    const { sources } = JSON.parse(files.get(`origin-${language}.json`));
    const texts = new Map(JSON.parse(files.get(`items-${language}.json`)).items.map(item => [item.id, item.text]));
    const pages = new Map();
    for (const [id, source] of Object.entries(sources)) {
      if (!source.url) continue;
      const url = source.url.split('#')[0];
      if (!pages.has(url)) pages.set(url, { url, name: `${language}-${String(pages.size + 1).padStart(2, '0')}`, ids: [] });
      pages.get(url).ids.push(id);
    }
    let found = 0;
    const lines = [];
    for (const page of pages.values()) {
      const { text, reason } = await read(page, folder);
      const rest = page.ids.map(id => [id, text === undefined ? 0 : share(sources[id].baseline ?? texts.get(id), text)]).filter(([, part]) => part < 100);
      found += page.ids.length - rest.length;
      left += rest.length;
      if (!rest.length) continue;
      lines.push(`  ${page.name} ${page.url}`);
      lines.push(text === undefined ? `    not opened (${reason}): ${rest.map(([id]) => id).join(', ')}`
        : `    not found whole: ${rest.map(([id, part]) => `${id} ${part} %`).join(', ')}`);
    }
    console.log(`${language}: ${found} of ${Object.values(sources).filter(source => source.url).length} passages found on their page`);
    for (const line of lines) console.log(line);
  }
  return left ? 1 : 0;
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
  if (step === 'compare') return compare(originals(), target);
  throw new Stop('usage: originals.mjs check | get <folder> | compare [folder with saved pages]');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, error => {
    console.error(`STOP: ${error.message}`);
    process.exitCode = 2;
  });
}
