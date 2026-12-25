// Checks a finished reader-suitability record and scores all its readers (#370). Calls no model.
// node score-record.mjs <record folder>           checks everything and writes scores/
// node score-record.mjs <record folder> --check   checks everything and that scores/ is unchanged
// node score-record.mjs <record folder> --hashes  prints the SHA-256 of every file that hashes.json must name
// Exit 0: scored, whatever the result. Exit 2: the record is not complete or not consistent.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { buildPass } from './make-pass.mjs';
import { judge, report } from './score-reader.mjs';

const languages = ['da', 'de', 'en'];
const readers = ['reader-1', 'reader-2'];
const passes = [1, 2];
const sessions = readers.flatMap(reader => languages.flatMap(language => passes.map(pass => `${reader}-${language}-pass-${pass}`)));
const hashed = ['instructions.md', ...languages.flatMap(language => ['items', 'key', 'origin'].map(kind => `${kind}-${language}.json`)),
  ...sessions.flatMap(name => [`answers/${name}.json`, `answers/${name}.txt`])];
const needed = ['.gitattributes', 'protocol.md', 'dropped.json', 'hashes.json', ...hashed];

function fail(message) { throw new Error(message); }
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');

// The reader's own words: the outermost JSON array of its last message. No array means no answers.
export function answersIn(text) {
  try {
    const list = JSON.parse(text.slice(text.indexOf('['), text.lastIndexOf(']') + 1));
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

export function scoreRecord(folder) {
  const missing = needed.filter(name => !existsSync(join(folder, name)));
  if (missing.length) fail(`missing: ${missing.join(', ')}`);
  const read = name => JSON.parse(readFileSync(join(folder, name), 'utf8'));
  const extra = readdirSync(join(folder, 'answers')).filter(name => !hashed.includes(`answers/${name}`));
  if (extra.length) fail(`answers/: unexpected ${extra.join(', ')}`);

  const hashes = read('hashes.json');
  for (const name of hashed) if (hashes[name] !== sha256(join(folder, name))) fail(`hashes.json: ${name} does not match`);

  const dropped = read('dropped.json');
  const instructions = sha256(join(folder, 'instructions.md'));
  const keys = {};
  const items = {};
  for (const language of languages) {
    keys[language] = read(`key-${language}.json`);
    items[language] = read(`items-${language}.json`).items;
    const texts = new Map(items[language].map(item => [item.id, item.text]));
    if (texts.size !== keys[language].items.length || keys[language].items.some(item => texts.get(item.id) !== item.text)) {
      fail(`key-${language}.json and items-${language}.json do not hold the same texts`);
    }
  }
  const strangers = dropped.filter(entry => !languages.includes(entry.language));
  if (strangers.length) fail('dropped.json: every entry needs "language"');

  const files = {};
  const results = [];
  const models = {};
  for (const reader of readers) for (const language of languages) {
    const both = passes.map(pass => {
      const name = `answers/${reader}-${language}-pass-${pass}`;
      const answers = read(`${name}.json`);
      if (answers.reader?.instructions?.replace(/^sha256:/, '') !== instructions) fail(`${name}.json: other instructions than instructions.md`);
      if (!isDeepStrictEqual(answers.order, buildPass(items[language], String(answers.seed), pass).order)) fail(`${name}.json: "order" does not follow from its seed`);
      if (!isDeepStrictEqual(answers.answers, answersIn(readFileSync(join(folder, `${name}.txt`), 'utf8')))) fail(`${name}.json: "answers" differ from the reader's own message`);
      models[reader] ??= answers.reader.model;
      if (models[reader] !== answers.reader.model) fail(`${name}.json: ${reader} is not one model`);
      return answers;
    });
    const result = judge(keys[language], both, dropped.filter(entry => entry.language === language));
    results.push({ reader, model: models[reader], language, result });
    files[`${reader}-${language}.json`] = `${JSON.stringify(result, null, 2)}\n`;
    files[`${reader}-${language}.md`] = `${report(result)}\n`;
  }
  if (models[readers[0]] === models[readers[1]]) fail('both readers are the same model');
  files['summary.md'] = [`| Reader | ${languages.join(' | ')} |`, `|---|${languages.map(() => '---').join('|')}|`,
    ...readers.map(reader => `| ${models[reader]} | ${languages.map(language => results.find(r => r.reader === reader && r.language === language).result.result).join(' | ')} |`),
    '', `Dropped items: ${dropped.length}.`, ''].join('\n');
  return files;
}

if (process.argv[1] && import.meta.filename === (await import('node:fs')).realpathSync(process.argv[1])) {
  try {
    const [folder, mode] = process.argv.slice(2);
    if (!folder || (mode && !['--check', '--hashes'].includes(mode))) fail('usage: node score-record.mjs <record folder> [--check | --hashes]');
    if (mode === '--hashes') console.log(JSON.stringify(Object.fromEntries(hashed.filter(name => existsSync(join(folder, name))).map(name => [name, sha256(join(folder, name))])), null, 2));
    else {
      const files = scoreRecord(folder);
      const place = join(folder, 'scores');
      if (mode === '--check') {
        const found = existsSync(place) ? readdirSync(place).sort() : [];
        if (!isDeepStrictEqual(found, Object.keys(files).sort()) || found.some(name => readFileSync(join(place, name), 'utf8') !== files[name])) fail('scores/ is not what the answers give');
      } else {
        mkdirSync(place, { recursive: true });
        for (const [name, text] of Object.entries(files)) writeFileSync(join(place, name), text);
      }
      console.log(files['summary.md']);
    }
  } catch (error) { console.error(error.message); process.exitCode = 2; }
}
