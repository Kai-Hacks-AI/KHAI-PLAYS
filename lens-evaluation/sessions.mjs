#!/usr/bin/env node
// Prepares the test sessions of a lens and what its blind reader gets. No model is called. For the operator only.
//   node sessions.mjs runs     --lens <folder of the Pattern> --host <scene.md> --contrast <pitch.md> --out <new folder>
//                            [--other-lens <folder of the first lens> --other-host <its scene.md>]   for the second lens only, adds runs 5 and 6
//   node sessions.mjs check    --texts <folder with four .txt files> --out <new folder>
//   node sessions.mjs reading-0 --answers <folder with the output run-0> --tales <list of the tales> --out <new folder> [--rehearsal]
//   node sessions.mjs readings --runs <folder made by "runs"> --answers <folder with the outputs of all runs> --tales <the same list> --out <new folder> [--rehearsal]
//   node sessions.mjs quotes   --text <file the reader was given> --answer <the reader's answer> --lens <folder of the Pattern>
import { createHash, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { findSharedRuns, makeDocument, wordsOf } from '../overlap-check/overlap.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const FAMOUS = /grimm|andersen/i;
const sha256 = data => createHash('sha256').update(data).digest('hex');
const read = path => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const template = name => read(join(here, 'readings', name));

function save(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text.endsWith('\n') ? text : `${text}\n`);
}

function shuffled(list) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function fill(text, values) {
  return text.replace(/\{\{(\w+)\}\}/g, (all, key) => {
    if (values[key] === undefined) throw new Error(`nothing to put in for ${all}`);
    return values[key].trim();
  });
}

/** The files of a lens without its Sourcebook: one of each kind, as its folder has them. */
export function lensFiles(folder) {
  const files = { play: 'play.md' };
  for (const kind of ['process', 'position', 'pitch']) {
    const found = existsSync(join(folder, kind)) ? readdirSync(join(folder, kind)).filter(name => name.endsWith('.md')) : [];
    if (found.length !== 1) throw new Error(`${folder} has ${found.length} files under ${kind}, and the test needs one`);
    files[kind] = `${kind}/${found[0]}`;
  }
  if (!existsSync(join(folder, files.play))) throw new Error(`${folder} has no play.md`);
  return files;
}

/** Gives a file its neutral form for runs 1 to 6: nothing in it names the lens, and links lead only to files that are there. */
export function neutral(text, path, present) {
  const parts = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!parts) throw new Error(`${path} has no front matter`);
  const front = parts[1].replace(/^(title|owner):.*$/gim, (line, key) => FAMOUS.test(line) ? `${key}: "[removed]"` : line);
  const body = parts[2]
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (all, words, target) => {
      const there = present[posix.normalize(posix.join(posix.dirname(path), target.replace(/#.*$/, '')))];
      return there ? `[${words}](${there})` : words;
    })
    .replace(/(^## Owner\n+)([\s\S]*?)(?=\n## |$(?![\s\S]))/m, (all, head, owner) => FAMOUS.test(owner) ? `${head}[removed]\n` : all);
  const result = `---\n${front}\n---\n${body}`;
  const left = result.split('\n').filter(line => FAMOUS.test(line));
  if (left.length) throw new Error(`${path} still names the lens. Decide about this line before anything runs: ${left[0]}`);
  return result;
}

function runs({ lens, host, contrast, out, 'other-lens': otherLens, 'other-host': otherHost }) {
  if (Boolean(otherLens) !== Boolean(otherHost)) throw new Error('--other-lens and --other-host belong together');
  const load = folder => {
    const files = lensFiles(folder);
    const text = Object.fromEntries(Object.entries(files).map(([kind, path]) => [kind, read(join(folder, path))]));
    const own = Object.fromEntries(['process', 'position', 'pitch'].map(kind => [files[kind], `${kind}.md`]));
    return { files, text, plain: (kind, present = own) => neutral(text[kind], files[kind], present) };
  };
  const { files, text, plain } = load(lens);
  const names = { process: 'process.md', position: 'position.md', pitch: 'pitch.md' };
  const sceneOf = path => {
    const scene = read(path);
    if (FAMOUS.test(scene)) throw new Error(`${path} names one of the lenses`);
    return scene;
  };
  const whole = (scene, from) => ({ 'host.md': scene, [names.process]: from('process'), [names.position]: from('position'), [names.pitch]: from('pitch') });
  const scene = sceneOf(host);
  const other = neutral(read(contrast), basename(contrast), {});
  const folders = {
    'run-0': Object.fromEntries(Object.entries(files).map(([kind, path]) => [path, text[kind]])),
    'run-1': { 'host.md': scene },
    'run-2': whole(scene, plain),
    'run-3': { ...whole(scene, plain), [names.pitch]: other },
    // The Pitch stands alone in run 4, so it may not lead to the other two there.
    'run-4': { 'host.md': scene, [names.pitch]: plain('pitch', { [files.pitch]: names.pitch }) },
  };
  if (otherLens) {
    folders['run-5'] = whole(sceneOf(otherHost), plain);
    folders['run-6'] = whole(scene, load(otherLens).plain);
  }
  const manifest = { version_draw_order: [...shuffled(['run-1', 'run-2', 'run-3', 'run-4']), ...(otherLens ? shuffled(['run-5', 'run-6']) : [])], files: {} };
  for (const [run, content] of Object.entries(folders)) {
    for (const [name, value] of Object.entries(content)) {
      save(join(out, run, name), value);
      manifest.files[`${run}/${name}`] = sha256(readFileSync(join(out, run, name)));
    }
  }
  save(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return `${Object.keys(folders).length} runs. After run 0 and its reading, start them in this order: ${manifest.version_draw_order.join(', ')}`;
}

function check({ texts, out }) {
  const names = readdirSync(texts).filter(name => name.endsWith('.txt')).sort();
  if (names.length !== 4) throw new Error(`${texts} has ${names.length} texts, and a check needs four`);
  const order = shuffled(names);
  const packet = order.map((name, i) => `=== Text ${'PQRS'[i]} ===\n\n${read(join(texts, name)).trim()}\n\n=== End of text ${'PQRS'[i]} ===`).join('\n\n');
  save(join(out, 'reader-check.txt'), fill(template('reader-check.txt'), { texts: packet }));
  save(join(out, 'key.json'), JSON.stringify(Object.fromEntries(order.map((name, i) => ['PQRS'[i], name])), null, 2));
  return '1 reading';
}

const tenor = path => read(path).match(/^## Tenor\n+([\s\S]*?)(?=\n## |$(?![\s\S]))/m)?.[1].trim() ?? (() => { throw new Error(`${path} has no Tenor`); })();

/** The text of one run, but only if its receipt holds. A run that reached the time limit counts as it stands. */
function answerOf(folder, rehearsal) {
  const receipt = JSON.parse(read(join(folder, 'host-isolation-check.json')));
  const logins = receipt.pass_env_names ?? [];
  if (receipt.verdict !== 'PASS' || receipt.standin_loopback !== false) throw new Error(`the receipt in ${folder} does not hold. Nobody may read this run`);
  if (!rehearsal && (logins.length > 1 || logins.some(name => /BASE_URL/.test(name)))) throw new Error(`${folder} got more than its login: ${logins.join(', ')}`);
  const events = read(join(folder, 'session.jsonl')).trim().split('\n').map(line => JSON.parse(line));
  const said = events.filter(event => event.type === 'assistant').map(event => event.message.content.filter(part => part.type === 'text').map(part => part.text).join('')).filter(Boolean);
  const last = events.findLast(event => event.type === 'result');
  if (last?.is_error) throw new Error(`the run in ${folder} ended with an error`);
  const text = (last?.result || said.at(-1) || '').trim();
  if (!text) throw new Error(`the run in ${folder} has no answer`);
  return text;
}

// Run 0 is read before runs 1 to 4 start, because its reading can stop the test.
function reading0({ answers, tales, out, rehearsal }) {
  save(join(out, 'run-0.txt'), fill(template('facts-run-0.txt'), { tales: read(tales), scene: answerOf(join(answers, 'run-0'), rehearsal) }));
  return '1 reading. Runs 1 to 4 wait for its answer';
}

function readings({ runs: folder, answers, tales: list, out, rehearsal }) {
  const numbers = [1, 2, 3, 4, 5, 6].filter(n => existsSync(join(folder, `run-${n}`)));
  const scene = Object.fromEntries(numbers.map(n => [n, answerOf(join(answers, `run-${n}`), rehearsal)]));
  const situation = n => read(join(folder, `run-${n}`, 'host.md')).replace(/^---\n[\s\S]*?\n---\n/, '');
  const tales = read(list);
  const letters = shuffled([...'ABCDEFGHIJKLMNOPQRS'.slice(0, 3 * numbers.length + 1)]);
  const key = {};
  const packet = (kind, run, name, values) => {
    const letter = letters.pop();
    key[letter] = { reading: kind, run };
    save(join(out, 'packets', `${letter}.txt`), fill(template(name), values));
  };
  for (const n of numbers) {
    packet('facts', n, 'facts.txt', { tales, situation: situation(n), scene: scene[n] });
    for (const pass of [1, 2]) packet(`moves ${pass}`, n, 'moves.txt', { scene: scene[n] });
  }
  const scenes = shuffled([2, 3]);
  const tones = shuffled([2, 3]);
  const letter = letters.pop();
  key[letter] = { reading: 'tones', P: scenes[0], Q: scenes[1], 1: tones[0], 2: tones[1] };
  save(join(out, 'packets', `${letter}.txt`), fill(template('tones.txt'), {
    sceneP: scene[scenes[0]], sceneQ: scene[scenes[1]],
    tone1: tenor(join(folder, `run-${tones[0]}`, 'pitch.md')), tone2: tenor(join(folder, `run-${tones[1]}`, 'pitch.md')),
  }));
  const order = kind => Object.keys(key).filter(name => key[name].reading.startsWith(kind)).sort();
  save(join(out, 'key.json'), JSON.stringify({ order: [...order('facts'), ...order('moves'), ...order('tones')], key }, null, 2));
  return `${Object.keys(key).length} readings, in the order of key.json`;
}

/** Looks at every quote in an answer: is it in the text word for word, is it short enough, and is it recited from the lens? */
export function quotes(answer, text, lens, size = 6) {
  const flat = value => value.replace(/[„“”"«»‚‘’']/g, "'").replace(/\s+/g, ' ').trim();
  const whole = flat(text);
  const sources = lens.map((value, i) => makeDocument(String(i), value));
  return [...answer.matchAll(/„([^“”"]+)[“”"]|“([^“”]+)”|"([^"]+)"|»([^«»]+)«|«([^«»]+)»/g)].map(match => {
    const quote = match.slice(1).find(Boolean).trim();
    const words = wordsOf(quote).length;
    const verbatim = whole.includes(flat(quote));
    const shared = sources.length ? findSharedRuns([makeDocument('quote', quote)], sources, size).length > 0 : false;
    return { quote, words, verbatim, short: words <= 40, recited: shared, valid: words > 0 && verbatim && words <= 40 && !shared };
  });
}

function main() {
  const command = process.argv[2];
  const wanted = { runs: ['lens', 'host', 'contrast', 'out'], check: ['texts', 'out'], 'reading-0': ['answers', 'tales', 'out'], readings: ['runs', 'answers', 'tales', 'out'], quotes: ['text', 'answer', 'lens'] }[command];
  if (!wanted) throw new Error('the first word is runs, check, reading-0, readings or quotes');
  const { values } = parseArgs({ args: process.argv.slice(3), options: { ...Object.fromEntries(wanted.map(name => [name, { type: 'string' }])), ...(command.startsWith('reading') ? { rehearsal: { type: 'boolean', default: false } } : {}), ...(command === 'runs' ? { 'other-lens': { type: 'string' }, 'other-host': { type: 'string' } } : {}) } });
  for (const name of wanted) if (!values[name]) throw new Error(`--${name} is missing`);
  if (values.out && existsSync(values.out)) throw new Error(`${values.out} exists already`);
  if (command === 'quotes') {
    const lens = Object.values(lensFiles(values.lens)).map(path => read(join(values.lens, path)));
    return JSON.stringify(quotes(read(values.answer), read(values.text), lens), null, 2);
  }
  return { runs, check, 'reading-0': reading0, readings }[command](values);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { console.log(main()); } catch (error) { console.error(error.message); process.exit(2); }
}
