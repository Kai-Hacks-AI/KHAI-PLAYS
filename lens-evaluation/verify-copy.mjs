#!/usr/bin/env node
// Compares one prepared text for the reader's checks with its public source. No model is called, and no word of the text is printed.
//   node verify-copy.mjs <proofread.txt> <reader copy.txt> <source.html or source.txt>
// The source is saved by the operator separately from the copy: the page of Wikisource, or the text layer of the scan.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { cut } from './cut-text.mjs';

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu;
const clean = text => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').normalize('NFC');
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', shy: '\u00AD' };

/** The visible text of a saved page, without page numbers and editing links. */
export function plain(source) {
  let text = clean(source);
  if (/<(html|div|p|span)\b/i.test(text)) {
    text = text
      .replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<(span|sup)\b[^>]*\b(?:class|id)="[^"]*(?:pagenum|pagenumber|mw-editsection|reference)[^"]*"[^>]*>(?:(?!<\1\b)[\s\S])*?<\/\1>/gi, '')
      .replace(/<\/?(?:p|div|br|h\d|li|tr|td|table|section)\b[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi, (_, hex, dec) => String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)))
      .replace(/&([a-z]+);/gi, (whole, name) => NAMED[name.toLowerCase()] ?? whole);
  }
  return text.normalize('NFC').replace(/\u00AD/g, '').replace(/(\p{L})[-⸗=¬]\n\s*(?=\p{Ll})/gu, '$1');
}
const words = text => (text.match(WORD) ?? []).map(word => word.replace(/’/g, "'"));

/** The longest common run of words in order: pairs of [place in a, place in b]. */
export function align(a, b) {
  const width = b.length + 1;
  const best = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    best[i * width + j] = a[i] === b[j] ? best[(i + 1) * width + j + 1] + 1 : Math.max(best[(i + 1) * width + j], best[i * width + j + 1]);
  }
  const pairs = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) pairs.push([i++, j++]);
    else if (best[(i + 1) * width + j] >= best[i * width + j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** One stretch of the copy against the source: only counts and places. */
export function compare(copy, source) {
  const [a, b] = [words(copy), words(source)];
  const pairs = align(a, b);
  const same = pairs.length;
  // Short chance matches before the text begins or after it ends would stretch the range, so it starts and ends at five words in a row.
  const run = at => at.length === 5 && at.every((pair, k) => k === 0 || (pair[0] === at[0][0] + k && pair[1] === at[0][1] + k));
  let from = 0;
  while (from < same && !run(pairs.slice(from, from + 5))) from++;
  let to = same - 1;
  while (to >= 4 && !run(pairs.slice(to - 4, to + 1))) to--;
  if (from > to) return { words: a.length, same: 0, only_in_copy: a.length, only_in_source: null, places: [] };
  const inside = pairs.slice(from, to + 1);
  // A word at the edge may have found a partner outside the text. Next to the range the same words belong together.
  for (let [i, j] = inside[0]; i > 0 && j > 0 && a[i - 1] === b[j - 1];) inside.unshift([--i, --j]);
  for (let [i, j] = inside.at(-1); i + 1 < a.length && j + 1 < b.length && a[i + 1] === b[j + 1];) inside.push([++i, ++j]);
  const matched = new Set(inside.map(pair => pair[0]));
  const places = [];
  for (let i = 0; i < a.length; i++) if (!matched.has(i)) {
    const last = places.at(-1);
    if (last && last.word + last.count === i + 1) last.count++;
    else places.push({ word: i + 1, count: 1 });
  }
  const skipped = [];
  for (let k = 1; k < inside.length; k++) {
    const gap = inside[k][1] - inside[k - 1][1] - 1;
    if (gap) skipped.push({ after_word: inside[k - 1][0] + 1, count: gap });
  }
  return {
    words: a.length, same: inside.length, only_in_copy: a.length - inside.length,
    only_in_source: skipped.reduce((sum, gap) => sum + gap.count, 0), places, skipped,
  };
}

/** Things that a reader's copy must not hold. */
export function traces(text) {
  const count = pattern => (text.match(pattern) ?? []).length;
  return {
    hyphen_at_line_end: count(/\p{L}[-⸗=¬]\n/gu), soft_hyphen: count(/\u00AD/g), line_with_only_a_number: count(/^\s*[\[(]?\d+[\])]?\s*$/gmu),
    note_mark: count(/\[\d+\]|[¹²³⁴⁵⁶⁷⁸⁹†‡]/gu), markup: count(/<[^>\n]+>|&[a-z]+;|\{\{|\]\]/gi), broken_letter: count(/\uFFFD/g),
  };
}

export function verify(proofread, reader, source) {
  const made = cut(proofread);
  const text = plain(source);
  const parts = made.last ? made.text.split('\n\n[…]\n\n') : [made.text];
  return {
    cut_is_right: made.text === reader, words_in_full: made.words, first: made.first, last: made.last,
    against_source: parts.map(part => compare(part, text)), traces: traces(reader),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const files = process.argv.slice(2);
    if (files.length !== 3) throw new Error('usage: node verify-copy.mjs <proofread.txt> <reader copy.txt> <source.html or source.txt>');
    const bytes = files.map(file => readFileSync(file));
    const sha256 = data => createHash('sha256').update(data).digest('hex');
    const [proofread, reader, source] = bytes.map(data => new TextDecoder('utf-8', { fatal: true }).decode(data));
    console.log(JSON.stringify({ proofread_sha256: sha256(bytes[0]), reader_sha256: sha256(bytes[1]), source_sha256: sha256(bytes[2]), ...verify(proofread, reader, source) }, null, 1));
  } catch (error) {
    console.error(`STOP: ${error.message}`);
    process.exit(1);
  }
}
