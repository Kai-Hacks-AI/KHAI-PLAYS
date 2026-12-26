// A mock record with placeholder texts and invented answers. No real item, no model.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildPass } from './make-pass.mjs';

const script = join(import.meta.dirname, 'score-record.mjs');
const neighbour = { da: 'nb', de: 'nl', en: 'sco' };
const counts = { good: 20, broken: 20, neighbour: 6, halting: 6, clean: 6, breach: 6 };

function mockKey(language) {
  let n = 0;
  const items = Object.entries(counts).flatMap(([set, count]) => Array.from({ length: count }, (_, i) => {
    const words = Array.from({ length: 70 }, (_, w) => `${set === 'breach' ? 'clean' : set}${i}w${w}`);
    if (set === 'breach') words.splice(40, 3, 'planted', `rule${i}`, 'here');
    return { id: `item-${String(n += 1).padStart(3, '0')}`, set, language: set === 'neighbour' ? neighbour[language] : language, text: `${words.join(' ')}.`,
      ...(['clean', 'breach'].includes(set) && { pair: `scene-${i}` }),
      ...(set === 'broken' && { planted: { quote: words.slice(30, 33).join(' '), type: 'word-order', subtle: i < 8 } }),
      ...(set === 'breach' && { planted: { quote: words.slice(40, 43).join(' '), type: `P${i + 1}` } }) };
  }));
  return { language, items };
}

function mockRecord(t) {
  const folder = mkdtempSync(join(tmpdir(), 'record-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  mkdirSync(join(folder, 'answers'));
  const json = (name, value) => writeFileSync(join(folder, name), `${JSON.stringify(value, null, 2)}\n`);
  copyFileSync(join(import.meta.dirname, 'instructions.md'), join(folder, 'instructions.md'));
  const instructions = createHash('sha256').update(readFileSync(join(folder, 'instructions.md'))).digest('hex');
  writeFileSync(join(folder, '.gitattributes'), '* -text\n');
  writeFileSync(join(folder, 'protocol.md'), 'Mock.\n');
  json('dropped.json', []);
  for (const language of ['da', 'de', 'en']) {
    const key = mockKey(language);
    const items = key.items.map(({ id, text }) => ({ id, text }));
    json(`key-${language}.json`, key);
    json(`items-${language}.json`, { items });
    json(`origin-${language}.json`, { mock: true });
    const byId = new Map(key.items.map(item => [item.id, item]));
    for (const reader of ['reader-1', 'reader-2']) for (const pass of [1, 2]) {
      const seed = `${reader}${language}`;
      const { order } = buildPass(items, seed, pass);
      // The second mock reader finds no planted error.
      const answers = Object.entries(order).map(([n, id]) => {
        const item = byId.get(id);
        const sees = item.planted && !(reader === 'reader-2' && item.set === 'broken');
        return { n: Number(n), language: item.language, verdict: sees && item.set === 'broken' ? 'defect' : 'fine',
          breach: item.set === 'breach' ? item.planted.type : 'none', quote: sees ? item.planted.quote : '', sure: 0.9 };
      });
      json(`answers/${reader}-${language}-pass-${pass}.json`, { reader: { model: `mock-${reader}`, instructions: `sha256:${instructions}` }, language, pass, seed, order, answers });
      writeFileSync(join(folder, `answers/${reader}-${language}-pass-${pass}.txt`), `Here it is:\n\`\`\`json\n${JSON.stringify(answers)}\n\`\`\`\n`);
    }
  }
  return folder;
}
const run = (folder, ...more) => spawnSync(process.execPath, [script, folder, ...more], { encoding: 'utf8' });
const seal = folder => writeFileSync(join(folder, 'hashes.json'), run(folder, '--hashes').stdout);
const change = (folder, name, edit) => {
  const value = JSON.parse(readFileSync(join(folder, name), 'utf8'));
  writeFileSync(join(folder, name), `${JSON.stringify(edit(value) ?? value, null, 2)}\n`);
};

test('a complete record is scored, and --check finds the same scores', t => {
  const folder = mockRecord(t);
  assert.match(run(folder).stderr, /missing: hashes.json/);
  seal(folder);
  assert.equal(Object.keys(JSON.parse(readFileSync(join(folder, 'hashes.json'), 'utf8'))).length, 34);
  const first = run(folder);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /\| mock-reader-1 \| suitable \| suitable \| suitable \|/);
  assert.match(first.stdout, /\| mock-reader-2 \| suitable with limits \| suitable with limits \| suitable with limits \|/);
  assert.equal(run(folder, '--check').status, 0);
  writeFileSync(join(folder, 'scores', 'summary.md'), 'better\n');
  assert.match(run(folder, '--check').stderr, /scores\/ is not what the answers give/);
});

test('dropped items reach the right language only', t => {
  const folder = mockRecord(t); seal(folder);
  const id = JSON.parse(readFileSync(join(folder, 'key-de.json'), 'utf8')).items.find(item => item.set === 'breach').id;
  change(folder, 'dropped.json', () => [{ language: 'de', id, from: ['breaches'], reason: 'mock' }]);
  assert.match(run(folder).stdout, /\| mock-reader-1 \| suitable \| not established \| suitable \|/);
  change(folder, 'dropped.json', () => [{ id, from: ['breaches'], reason: 'mock' }]);
  assert.match(run(folder).stderr, /needs "language"/);
});

test('changed evidence is refused', t => {
  const folder = mockRecord(t); seal(folder);
  const file = 'answers/reader-1-da-pass-1.json';
  const original = readFileSync(join(folder, file), 'utf8');
  const refused = (edit, message) => {
    change(folder, file, edit);
    assert.match(run(folder).stderr, /does not match/, 'the hash notices it');
    seal(folder);
    const result = run(folder);
    assert.equal(result.status, 2);
    assert.match(result.stderr, message);
    writeFileSync(join(folder, file), original); seal(folder);
  };
  refused(value => { value.answers[0].verdict = 'limited-speaker'; }, /differ from the reader's own message/);
  refused(value => { value.seed = 'other'; }, /does not follow from its seed/);
  refused(value => { value.reader.instructions = '0'.repeat(64); }, /other instructions/);
  refused(value => { value.reader.model = 'another'; }, /is not one model/);
  change(folder, 'items-en.json', value => { value.items[0].text += ' More.'; }); seal(folder);
  assert.match(run(folder).stderr, /do not hold the same texts/);
});

test('a message without an array counts as no answers', t => {
  const folder = mockRecord(t);
  writeFileSync(join(folder, 'answers/reader-1-en-pass-2.txt'), 'I can not do this.\n');
  change(folder, 'answers/reader-1-en-pass-2.json', value => { value.answers = []; });
  seal(folder);
  assert.match(run(folder).stdout, /\| mock-reader-1 \| suitable \| suitable \| not established \|/);
});
