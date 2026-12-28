#!/usr/bin/env node
// Brings back the literary sources of the closed evaluations. They are named here and not stored.
//   node sources.mjs check                  every text can be had with its exact bytes, and every record names its hash
//   node sources.mjs get <id|all> <folder>  writes the exact bytes below <folder>, at the paths the evaluations used
//   node sources.mjs compare <id> [file]    compares the text with the pinned page, or with a saved copy of that page
// Exit 0: as expected. Exit 1: something differs. Exit 2: it could not be done.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { history, sources } = JSON.parse(readFileSync(join(here, 'sources.json'), 'utf8'));
class Stop extends Error {}
const git = (...args) => execFileSync('git', args, { cwd: here, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] });
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// The exact bytes come from this repository's own history, which nobody rewrites.
function bytesOf(source) {
  let bytes;
  try {
    bytes = git('cat-file', 'blob', source.blob);
  } catch {
    try {
      git('fetch', '--quiet', '--no-tags', '--depth=1', '--no-write-fetch-head', history.repository, history.commit);
      bytes = git('cat-file', 'blob', source.blob);
    } catch (error) {
      throw new Stop(`${source.id} is neither in this clone nor can it be fetched: ${error.stderr ?? error.message}`);
    }
  }
  if (bytes.length !== source.bytes || sha256(bytes) !== source.sha256) throw new Stop(`${source.id} has other bytes than its record`);
  return bytes;
}

const named = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', shy: '', auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß' };
export function pageText(html) {
  return html.replace(/<!--.*?-->|<(style|script|sup)\b.*?<\/\1>/gs, '').replace(/<[^>]*>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&([a-z]+);/gi, (whole, name) => named[name] ?? whole);
}

// Layout, page numbers and punctuation differ on a page, so only the letters count, line by line and in order.
export function compare(text, page) {
  const letters = value => value.normalize('NFC').replace(/[^\p{L}]/gu, '');
  const all = letters(page);
  const missing = [];
  let at = 0;
  text.split('\n').forEach((line, index) => {
    const wanted = letters(line);
    if (!wanted) return;
    const found = all.indexOf(wanted, at);
    if (found === -1) missing.push(index + 1);
    else at = found + wanted.length;
  });
  return missing;
}

function pick(id) {
  const found = id === 'all' ? sources : sources.filter(source => source.id === id);
  if (!found.length) throw new Stop(`name one of: all, ${sources.map(source => source.id).join(', ')}`);
  return found;
}

async function main([step, id, target]) {
  if (step === 'check') {
    const root = git('rev-parse', '--show-toplevel').toString().trim();
    let wrong = 0;
    for (const source of sources) {
      bytesOf(source);
      const silent = source.records.filter(path => !existsSync(join(root, path)) || !readFileSync(join(root, path), 'utf8').includes(source.sha256));
      wrong += silent.length;
      console.log(`${source.id}: ${source.bytes} bytes as recorded, ${source.records.length - silent.length} of ${source.records.length} records name the hash`);
      for (const path of silent) console.log(`  doesn't name it: ${path}`);
    }
    return wrong ? 1 : 0;
  }
  if (step === 'get' && target) {
    const files = pick(id).flatMap(source => source.paths.map(path => [join(target, path), bytesOf(source)]));
    const other = files.find(([path, bytes]) => existsSync(path) && !readFileSync(path).equals(bytes));
    if (other) throw new Stop(`${other[0]} is there with other bytes. Nothing was written`);
    for (const [path, bytes] of files) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
      console.log(path);
    }
    console.log('These are local copies. Don\'t commit them.');
    return 0;
  }
  if (step === 'compare' && id && id !== 'all') {
    const [source] = pick(id);
    let page;
    if (target) page = readFileSync(target, 'utf8');
    else {
      const response = await fetch(`https://de.wikisource.org/w/index.php?oldid=${source.revision}&action=render`,
        { headers: { 'user-agent': 'literary-sources-check/1.0' } });
      if (!response.ok) throw new Stop(`the page answered ${response.status}`);
      page = await response.text();
    }
    const text = bytesOf(source).toString('utf8');
    const missing = compare(text, pageText(page));
    const lines = text.split('\n');
    console.log(`${source.id}, revision ${source.revision}: ${lines.filter(line => /\p{L}/u.test(line)).length - missing.length} lines found in order, ${missing.length} not`);
    for (const number of missing) console.log(`  ${number}: ${lines[number - 1].slice(0, 80)}`);
    return missing.length ? 1 : 0;
  }
  throw new Stop('usage: sources.mjs check | get <id|all> <folder> | compare <id> [saved page]');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(code => { process.exitCode = code; }, error => {
    console.error(`STOP: ${error.message}`);
    process.exitCode = 2;
  });
}
