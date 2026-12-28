#!/usr/bin/env node
// Finds runs of words that a Play shares with its sources (check O6).
// Usage: node overlap.mjs --play <file|folder> --source <file|folder> [--source ...] [--words 9] [--json]
// Exit codes: 0 nothing shared, 1 shared runs found, 2 wrong use or unreadable input.
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const DEFAULT_WORDS = 9;
const TEXT_FILES = new Set(['.md', '.txt']);
const FOLD = { ß: 'ss', æ: 'ae', ä: 'ae', ø: 'oe', ö: 'oe', ü: 'ue', å: 'aa' };

const WORD = /[\p{L}\p{N}](?:[\p{L}\p{N}\p{M}\u00ad]|['’](?=\p{L}))*/gu;
const LINE_BREAK_HYPHEN = /^[-\u00ad¬⸗=][ \t]*\r?\n[ \t>]*$/;
// "Vor- und Nachteile": the hyphen stands for a missing part, not for a divided word.
const AFTER_OPEN_HYPHEN = new Set(['und', 'oder', 'bis', 'og', 'eller', 'and', 'or']);

export function foldWord(word) {
  return word
    .replace(/[\u00ad'’]/g, '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ßæäøöüå]/g, letter => FOLD[letter])
    .normalize('NFD')
    .replace(/\p{M}/gu, '');
}

// Blanks out link targets without moving anything, so that offsets stay true.
function hideLinkTargets(text) {
  const blank = part => part.replace(/[^\r\n]/g, ' ');
  return text
    .replace(/(\]\()([^()\r\n]*(?:\([^()\r\n]*\)[^()\r\n]*)*)(?=\))/g, (_, open, target) => open + blank(target))
    .replace(/\b(?:https?|mailto):[^\s<>)\]]+/g, blank);
}

export function wordsOf(text) {
  const words = [];
  const visible = hideLinkTargets(text);
  for (const match of visible.matchAll(WORD)) {
    const key = foldWord(match[0]);
    if (key === '') continue;
    const start = match.index;
    const previous = words.at(-1);
    const divided = previous !== undefined
      && LINE_BREAK_HYPHEN.test(visible.slice(previous.softEnd, start))
      && /^\p{Ll}/u.test(match[0])
      && !AFTER_OPEN_HYPHEN.has(key);
    const end = start + match[0].length;
    // The word pattern takes in a soft hyphen at a line end; the hyphen test has to see it.
    const softEnd = end - (/\u00ad+$/.exec(match[0])?.[0].length ?? 0);
    if (divided) {
      previous.key += key;
      previous.end = end;
      previous.softEnd = softEnd;
    } else {
      words.push({ key, start, end, softEnd });
    }
  }
  return words;
}

function lineStartsOf(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i += 1) if (text[i] === '\n') starts.push(i + 1);
  return starts;
}

function placeOf(document, first, last) {
  const start = document.words[first].start;
  let low = 0;
  let high = document.lineStarts.length - 1;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (document.lineStarts[middle] <= start) low = middle;
    else high = middle - 1;
  }
  return {
    file: document.name,
    line: low + 1,
    column: start - document.lineStarts[low] + 1,
    start,
    end: document.words[last].end,
    firstWord: first + 1,
  };
}

export function makeDocument(name, text) {
  return { name, text, words: wordsOf(text), lineStarts: lineStartsOf(text) };
}

const keyAt = (words, at, size) => {
  let key = '';
  for (let i = at; i < at + size; i += 1) key += `${words[i].key} `;
  return key;
};

// Every longest shared run of at least `size` words, in the order of the Play.
export function findSharedRuns(plays, sources, size = DEFAULT_WORDS) {
  const index = new Map();
  sources.forEach((source, s) => {
    for (let at = 0; at + size <= source.words.length; at += 1) {
      const key = keyAt(source.words, at, size);
      const places = index.get(key);
      if (places) places.push([s, at]);
      else index.set(key, [[s, at]]);
    }
  });

  const runs = [];
  for (const play of plays) {
    const found = new Map();
    for (let at = 0; at + size <= play.words.length; at += 1) {
      for (const [s, sourceAt] of index.get(keyAt(play.words, at, size)) ?? []) {
        const source = sources[s];
        if (at > 0 && sourceAt > 0 && play.words[at - 1].key === source.words[sourceAt - 1].key) continue;
        let length = size;
        while (at + length < play.words.length
          && sourceAt + length < source.words.length
          && play.words[at + length].key === source.words[sourceAt + length].key) length += 1;
        const place = placeOf(source, sourceAt, sourceAt + length - 1);
        const id = `${at}:${length}`;
        const run = found.get(id);
        if (run) run.sources.push(place);
        else {
          const playPlace = placeOf(play, at, at + length - 1);
          found.set(id, {
            words: length,
            text: play.text.slice(playPlace.start, playPlace.end).replace(/\s+/g, ' '),
            play: playPlace,
            sources: [place],
          });
        }
      }
    }
    runs.push(...found.values());
  }
  return runs;
}

const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function filesBelow(path) {
  const status = lstatSync(path);
  if (status.isSymbolicLink()) throw new Error(`${path} is a link; name the real file or folder`);
  if (status.isFile()) {
    if (!TEXT_FILES.has(extname(path).toLowerCase())) throw new Error(`${path} is not a .md or .txt file`);
    return [{ path, name: basename(path) }];
  }
  if (!status.isDirectory()) throw new Error(`${path} is neither a file nor a folder`);
  const files = [];
  const walk = (folder, prefix) => {
    for (const entry of readdirSync(folder, { withFileTypes: true }).sort((a, b) => byName(a.name, b.name))) {
      const name = `${prefix}${entry.name}`;
      const full = join(folder, entry.name);
      if (entry.isSymbolicLink()) throw new Error(`${full} is a link; name the real file or folder`);
      if (entry.isDirectory()) walk(full, `${name}/`);
      else if (TEXT_FILES.has(extname(entry.name).toLowerCase())) files.push({ path: full, name });
    }
  };
  walk(path, `${basename(resolve(path))}/`);
  if (files.length === 0) throw new Error(`${path} holds no .md or .txt file`);
  return files;
}

function readDocuments(paths, role) {
  const documents = [];
  const seen = new Set();
  for (const { path, name } of paths.flatMap(filesBelow)) {
    const real = realpathSync(path);
    if (seen.has(real)) throw new Error(`${path} is named twice as a ${role}`);
    seen.add(real);
    const bytes = readFileSync(path);
    let text;
    try {
      // Keeps a byte order mark, so that offsets count from the first character of the file.
      text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch {
      throw new Error(`${path} is not valid UTF-8`);
    }
    const document = makeDocument(name, text);
    if (document.words.length === 0) throw new Error(`${path} holds no words`);
    document.real = real;
    document.sha256 = createHash('sha256').update(bytes).digest('hex');
    documents.push(document);
  }
  return documents;
}

export function check({ play, source, words = DEFAULT_WORDS }) {
  const plays = readDocuments(play, 'Play');
  const sources = readDocuments(source, 'source');
  const both = plays.find(p => sources.some(s => s.real === p.real));
  if (both) throw new Error(`${both.name} is named both as a Play and as a source`);
  const inputs = list => list.map(d => ({ file: d.name, sha256: d.sha256, words: d.words.length }));
  return {
    schema: 'khai-overlap-1',
    minimumWords: words,
    plays: inputs(plays),
    sources: inputs(sources),
    runs: findSharedRuns(plays, sources, words),
  };
}

function report(result) {
  const at = place => `${place.file}:${place.line}:${place.column} (characters ${place.start} to ${place.end})`;
  const list = inputs => inputs.map(i => `  ${i.file}, ${i.words} words, sha256 ${i.sha256}`);
  return [
    `Shared runs of ${result.minimumWords} words or more: ${result.runs.length}`,
    'Play:', ...list(result.plays),
    'Sources:', ...list(result.sources),
    ...result.runs.flatMap((run, i) => [
      '',
      `${i + 1}. ${run.words} words: "${run.text}"`,
      `  Play:   ${at(run.play)}`,
      ...run.sources.map(place => `  Source: ${at(place)}`),
    ]),
  ].join('\n');
}

export function main(argv) {
  try {
    const { values } = parseArgs({
      args: argv,
      options: {
        play: { type: 'string', multiple: true },
        source: { type: 'string', multiple: true },
        words: { type: 'string', default: String(DEFAULT_WORDS) },
        json: { type: 'boolean', default: false },
      },
    });
    if (!values.play || !values.source) throw new Error('name at least one --play and one --source');
    if (!/^[1-9]\d{0,3}$/.test(values.words)) throw new Error('--words must be a whole number from 1 to 9999');
    const result = check({ play: values.play, source: values.source, words: Number(values.words) });
    process.stdout.write(`${values.json ? JSON.stringify(result, null, 2) : report(result)}\n`);
    return result.runs.length === 0 ? 0 : 1;
  } catch (error) {
    process.stderr.write(`overlap: ${error.message}\n`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
