#!/usr/bin/env node
// Builds the packet of one Persona reading: what the reader gets, and what only the operator may see.
//   node make-packet.mjs --persona <jacob|wilhelm|andersen> --file <persona.md> --controls <folder with two .txt>
//     --seed <text> --out <new folder> [--other <the other Grimm file>] [--language-only]
// It changes no word of the Persona. No model is called.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const INSTRUCTIONS = join(here, '../reader-scorer/instructions.md');
const INSTRUCTIONS_SHA = '1a7954c559510f597c454c46fb8a7844a424d952cdbad09d3ccf6b23e565f527';
const LANGUAGE = { jacob: 'de', wilhelm: 'de', andersen: 'da' };
const MIN_WORDS = 35;

const sha256 = data => createHash('sha256').update(data).digest('hex');
const lf = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const words = text => text.split(/\s+/).filter(Boolean).length;

/** Splits a Persona into passages about as long as the control texts. Lines without prose of their own are listed, not dropped silently. */
export function passages(markdown, language) {
  const front = /^---\n[\s\S]*?\n---\n/.exec(markdown);
  if (!front) throw new Error('The Persona has no front matter.');
  const skipped = [];
  const result = [];
  const offset = front[0].split('\n').length - 1;
  let section = '';
  let open = null;
  const close = () => { if (open) result.push(open); open = null; };
  const segmenter = new Intl.Segmenter(language, { granularity: 'sentence' });
  markdown.slice(front[0].length).split('\n').forEach((raw, index) => {
    const line = offset + index + 1;
    if (!raw.trim()) return;
    const heading = /^#{1,6}\s+(.*)$/.exec(raw);
    if (heading) { close(); section = heading[1]; skipped.push({ line, text: raw }); return; }
    if (/^\s*(?:[-*]\s+)?(?:[\p{L} ()]+:?\s+)?\[[^\]]*\]\([^)]*\)\s*$/u.test(raw)) { skipped.push({ line, text: raw }); return; }
    const text = raw.replace(/^\s*[-*]\s+/, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim();
    for (const { segment } of segmenter.segment(text)) {
      if (!segment.trim()) continue;
      if (open && words(open.text) >= MIN_WORDS) close();
      open ??= { section, line, text: '' };
      open.text = open.text ? `${open.text} ${segment.trim()}` : segment.trim();
    }
  });
  close();
  return { passages: result, skipped };
}

/** The same seed always gives the same order. */
function shuffler(seed) {
  let counter = 0;
  const next = bound => Number(BigInt(`0x${sha256(`${seed}:${counter++}`).slice(0, 12)}`) % BigInt(bound));
  return list => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) { const j = next(i + 1); [copy[i], copy[j]] = [copy[j], copy[i]]; }
    return copy;
  };
}

/** Controls never stand first, last or next to each other. */
export function arrange(items, controls, seed) {
  if (items.length < 6) throw new Error(`Only ${items.length} passages: the controls would stand out.`);
  const shuffle = shuffler(seed);
  for (let attempt = 0; attempt < 10000; attempt++) {
    const order = shuffle([...items, ...controls]);
    const at = order.flatMap((item, index) => item.control ? [index] : []);
    if (at[0] > 0 && at[1] < order.length - 1 && at[1] - at[0] > 1) return order;
  }
  throw new Error('No order found.');
}

export const withoutNames = text => text
  .replace(/\bJ(?:a[ck]ob|ac\.)(?=\P{L}|$)/gu, 'N.').replace(/\bW(?:ilhelm|ilh\.)(?=\P{L}|$)/gu, 'N.')
  .replace(/\bJacobs\b/gu, 'N.s').replace(/\bWilhelms\b/gu, 'N.s').replace(/(?:jacob|wilhelm|grimm)(?=[-/.])/gu, 'n')
  .replace(/\bGrimm(s?)\b/gu, 'G.$1');

function options(argv) {
  const values = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].replace(/^--/, '');
    if (name === 'language-only') values[name] = true;
    else if (['persona', 'file', 'controls', 'seed', 'out', 'other'].includes(name) && argv[i + 1]) values[name] = argv[++i];
    else throw new Error(`Unknown or incomplete option: ${argv[i]}`);
  }
  for (const name of ['persona', 'file', 'controls', 'seed', 'out']) if (!values[name]) throw new Error(`Missing --${name}`);
  if (!LANGUAGE[values.persona]) throw new Error('--persona is jacob, wilhelm or andersen');
  if (values.persona === 'wilhelm' && !values.other && !values['language-only']) throw new Error('Wilhelm needs --other, the file of Jacob');
  return values;
}

export function build(values) {
  if (existsSync(values.out)) throw new Error(`${values.out} exists already.`);
  const language = LANGUAGE[values.persona];
  const instructions = lf(INSTRUCTIONS);
  if (sha256(instructions) !== INSTRUCTIONS_SHA) throw new Error('instructions.md is not the text of #370.');
  const persona = lf(values.file);
  if (!new RegExp(`^language: ["']?${language}["']?\\s*$`, 'm').test(persona)) throw new Error(`The Persona does not declare language: ${language}.`);
  const controlFiles = readdirSync(values.controls).filter(name => name.endsWith('.txt')).sort();
  if (controlFiles.length !== 2) throw new Error('Exactly two control texts are needed.');
  const controls = controlFiles.map(name => {
    const bytes = readFileSync(join(values.controls, name));
    return { control: basename(name, '.txt'), sha256: sha256(bytes), text: bytes.toString('utf8').trim() };
  });
  const split = passages(persona, language);
  const order = arrange(split.passages, controls, values.seed);
  const count = order.length;
  const adapted = instructions.replace('You get 64 short texts', `You get ${count} short texts`);
  if (adapted === instructions) throw new Error('The number of texts was not found in instructions.md.');

  const reader = {
    '1-language.txt': `${adapted}\n${JSON.stringify(order.map((item, index) => ({ n: index + 1, text: item.text })), null, 2)}\n`,
  };
  if (!values['language-only']) {
    reader['2-file.txt'] = `${lf(join(here, 'questions-file.md'))}\n${lf(join(here, `questions-${values.persona}.md`))}\n<file>\n${persona}</file>\n`;
    if (values.persona === 'wilhelm') {
      const [a, b] = [persona, lf(values.other)].map(withoutNames);
      reader['3-two-files.txt'] = `${lf(join(here, 'questions-two-files.md'))}\n<file-a>\n${a}</file-a>\n\n<file-b>\n${b}</file-b>\n`;
    }
  }
  mkdirSync(join(values.out, 'reader'), { recursive: true });
  mkdirSync(join(values.out, 'operator'));
  for (const [name, text] of Object.entries(reader)) writeFileSync(join(values.out, 'reader', name), text);
  writeFileSync(join(values.out, 'operator', 'order.json'), `${JSON.stringify({
    persona: values.persona, language, seed: values.seed, texts: count,
    files: { persona: sha256(readFileSync(values.file)), ...(values.other ? { other: sha256(readFileSync(values.other)) } : {}) },
    instructions: { original: INSTRUCTIONS_SHA, sent: sha256(adapted) },
    sent: Object.fromEntries(Object.entries(reader).map(([name, text]) => [name, sha256(text)])),
    order: order.map((item, index) => ({ n: index + 1, ...(item.control ? { control: item.control, sha256: item.sha256 } : { section: item.section, line: item.line }) })),
    notRead: split.skipped,
  }, null, 2)}\n`);
  return { count, files: Object.keys(reader) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const { count, files } = build(options(process.argv.slice(2)));
    console.log(`${count} texts, ${files.length} message(s): ${files.join(', ')}`);
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
