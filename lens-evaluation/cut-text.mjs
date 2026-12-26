#!/usr/bin/env node
// Prepares one proofread text for the reader's two checks before run 0 (README, section 4). No model is called.
//   node cut-text.mjs <proofread.txt> <new file.txt>
// Up to 1,200 words a text stays whole. From a longer one the first 700 and the last 500 words are kept, cut at a full sentence, with […] between them.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const WORD = /[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}]+)?/gu;
const WHOLE = 1200;
const FIRST = 700;
const LAST = 500;

/** Where a sentence starts: after . ! ? and closing marks, before a capital, a number or an opening mark, and at every new paragraph. */
function starts(text) {
  const found = [0];
  for (const hit of text.matchAll(/[.!?]['"“”»«›‹’)\]]*\s+(?=['"„“”»«›‹‚‘(\[–—-]*\s?[\p{Lu}\p{N}])|\n\s*\n/gu)) found.push(hit.index + hit[0].length);
  return found;
}

export function cut(source) {
  const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (text.includes('[…]')) throw new Error('the text already holds […]');
  const words = [...text.matchAll(WORD)].map(hit => hit.index);
  if (words.length <= WHOLE) return { text: `${text}\n`, words: words.length, first: words.length, last: 0 };
  const places = starts(text);
  const end = places.filter(at => at <= words[FIRST]).at(-1);
  const start = places.find(at => at > words[words.length - LAST - 1]);
  if (!end || start === undefined) throw new Error('no full sentence ends inside the first 700 words, or none starts inside the last 500');
  const [head, tail] = [text.slice(0, end).trim(), text.slice(start).trim()];
  const count = part => [...part.matchAll(WORD)].length;
  return { text: `${head}\n\n[…]\n\n${tail}\n`, words: words.length, first: count(head), last: count(tail) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [from, to] = process.argv.slice(2);
    if (!from || !to || process.argv.length !== 4) throw new Error('usage: node cut-text.mjs <proofread.txt> <new file.txt>');
    if (existsSync(to)) throw new Error(`${to} exists already`);
    const source = readFileSync(from);
    const result = cut(new TextDecoder('utf-8', { fatal: true }).decode(source));
    const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
    writeFileSync(to, result.text);
    console.log(JSON.stringify({ source_sha256: sha256(source), reader_sha256: sha256(result.text), words: result.words, first: result.first, last: result.last }));
    if (result.last) {
      const [head, tail] = result.text.split('\n\n[…]\n\n');
      console.log(`Compare both edges with the print:\n  … ${head.slice(-90).replace(/\s+/g, ' ')}\n  ${tail.slice(0, 90).replace(/\s+/g, ' ')} …`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
