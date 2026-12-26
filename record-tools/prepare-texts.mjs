#!/usr/bin/env node
// Prepares played texts for a blind reader. No model is called, and no original is changed.
//   node prepare-texts.mjs --texts <folder of .txt> --out <new folder> [--spelling <list.tsv>] [--sources <folder>] [--words 6]
//
// --spelling: one line for each old form: old <tab> new. "?" as the new form leaves the word and counts it as unclear.
// --sources:  the files a line may not be recited from. Runs of six or more of their words are put between ⟦ and ⟧.
// Writes <out>/<name>.txt for the reader and <out>/record.json for the operator.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { findSharedRuns, makeDocument, wordsOf } from '../overlap-check/overlap.mjs';

const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const sha256 = text => createHash('sha256').update(text).digest('hex');
const lf = text => text.replace(/\r\n/g, '\n');

export function readSpelling(text) {
  const list = new Map();
  lf(text).split('\n').forEach((line, index) => {
    if (!line.trim()) return;
    const cells = line.split('\t');
    const one = cell => cell.match(WORD)?.length === 1 && cell.match(WORD)[0] === cell;
    if (cells.length !== 2 || !one(cells[0]) || !(cells[1] === '?' || one(cells[1])))
      throw new Error(`line ${index + 1} of the spelling list is not one word, a tab and one word or "?"`);
    if (list.has(cells[0])) throw new Error(`"${cells[0]}" stands in the spelling list twice`);
    list.set(cells[0], cells[1]);
  });
  return list;
}

/** Changes single words by the list. A capital at the start of a sentence stays. */
export function respell(text, list) {
  const changes = [];
  const unclear = [];
  let shift = 0;
  const result = text.replace(WORD, (word, at) => {
    const wanted = list.get(word);
    if (wanted === undefined) return word;
    if (wanted === '?') { unclear.push({ at, word }); return word; }
    const starts = /(?:^|[.!?:\n])[\s\p{P}\d]*$/u.test(text.slice(Math.max(0, at - 40), at));
    const capital = /^\p{Lu}/u.test(word);
    const next = starts && capital ? wanted[0].toUpperCase() + wanted.slice(1) : wanted;
    if (next === word) return word;
    changes.push({ at: at + shift, from: word, to: next });
    shift += next.length - word.length;
    return next;
  });
  if (restore(result, changes) !== text) throw new Error('the original can not be made again from the record');
  return { text: result, changes, unclear };
}

export function restore(text, changes) {
  let result = text;
  for (const { at, from, to } of [...changes].reverse()) {
    if (result.slice(at, at + to.length) !== to) throw new Error(`"${to}" is not where the record says`);
    result = result.slice(0, at) + from + result.slice(at + to.length);
  }
  return result;
}

/** Finds every run of `size` or more words that also stands in a source. Touching runs from different places stay apart, overlapping ones are joined. */
export function recited(text, sources, size = 6) {
  const known = sources.map((source, index) => makeDocument(String(index), source));
  const places = findSharedRuns([makeDocument('text', text)], known, size)
    .map(run => ({ at: run.play.start, end: run.play.end })).sort((a, b) => a.at - b.at || a.end - b.end);
  const runs = [];
  for (const place of places) {
    const last = runs.at(-1);
    if (last && place.at < last.end) last.end = Math.max(last.end, place.end);
    else runs.push(place);
  }
  return runs.map(({ at, end }) => ({ at, end, words: wordsOf(text.slice(at, end)).length, text: text.slice(at, end) }));
}

export function mark(text, runs) {
  let result = text;
  for (const { at, end } of [...runs].reverse()) result = `${result.slice(0, at)}⟦${result.slice(at, end)}⟧${result.slice(end)}`;
  return result;
}

function files(folder) {
  return readdirSync(folder).sort().flatMap(name => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(md|txt)$/.test(name) ? [path] : [];
  });
}

function main() {
  const { values } = parseArgs({ options: { texts: { type: 'string' }, out: { type: 'string' }, spelling: { type: 'string' }, sources: { type: 'string' }, words: { type: 'string', default: '6' } } });
  if (!values.texts || !values.out) throw new Error('give --texts and --out');
  if (existsSync(values.out)) throw new Error(`${values.out} exists already`);
  const size = Number(values.words);
  if (!Number.isInteger(size) || size < 2) throw new Error('--words needs a whole number from 2 on');
  const list = values.spelling ? readSpelling(readFileSync(values.spelling, 'utf8')) : new Map();
  const texts = files(values.texts);
  if (!texts.length) throw new Error(`no text in ${values.texts}`);
  if (new Set(texts.map(path => basename(path))).size !== texts.length) throw new Error('two texts have the same name');
  const sources = values.sources ? files(values.sources) : [];
  if (values.sources && !sources.length) throw new Error(`no source in ${values.sources}`);
  const known = sources.map(path => respell(lf(readFileSync(path, 'utf8')), list).text);
  mkdirSync(values.out, { recursive: true });
  const record = { words: size, spelling_sha256: values.spelling ? sha256(readFileSync(values.spelling)) : null,
    sources: sources.map(path => ({ file: relative(values.sources, path).replaceAll('\\', '/'), sha256: sha256(readFileSync(path)) })), texts: [] };
  for (const path of texts) {
    const original = readFileSync(path);
    const text = lf(original.toString('utf8'));
    if (/[⟦⟧]/.test(text)) throw new Error(`${path} already contains ⟦ or ⟧`);
    const spelled = respell(text, list);
    const runs = recited(spelled.text, known, size);
    const out = mark(spelled.text, runs);
    const name = basename(path).replace(/\.md$/, '.txt');
    writeFileSync(join(values.out, name), out);
    record.texts.push({ file: name, original_sha256: sha256(original), prepared_sha256: sha256(out), words: wordsOf(text).length, changes: spelled.changes, unclear: spelled.unclear, recited: runs });
  }
  writeFileSync(join(values.out, 'record.json'), JSON.stringify(record, null, 2) + '\n');
  const sum = key => record.texts.reduce((total, text) => total + text[key].length, 0);
  console.log(`${texts.length} texts, ${sum('changes')} spellings changed, ${sum('unclear')} unclear, ${sum('recited')} recited passages`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (error) { console.error(error.message); process.exit(2); }
}
