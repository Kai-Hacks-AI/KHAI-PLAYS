import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { mark, readSpelling, recited, respell, restore } from './prepare-texts.mjs';

const tool = fileURLToPath(new URL('prepare-texts.mjs', import.meta.url));

test('changes whole words only and can be undone', () => {
  const text = 'Die Thüre war zu, die Hausthüre nicht. thun, sagte er: Thüre!';
  const done = respell(text, readSpelling('Thüre\tTüre\nthun\ttun\n'));
  assert.equal(done.text, 'Die Türe war zu, die Hausthüre nicht. tun, sagte er: Türe!');
  assert.equal(done.changes.length, 3);
  assert.equal(restore(done.text, done.changes), text);
});

test('a capital at the start of a sentence stays, for Danish nouns', () => {
  const list = readSpelling('Huus\thus\nBrev\tbrev\npaa\tpå\n');
  assert.equal(respell('Brev paa Brev. Huus og Huus. »Brev!«\nBrev', list).text, 'Brev på brev. Hus og hus. »Brev!«\nBrev');
});

test('nouns in lower case get their capital', () => {
  assert.equal(respell('der brief an den freund', readSpelling('brief\tBrief\nfreund\tFreund\n')).text, 'der Brief an den Freund');
});

test('an unclear form stays and is counted', () => {
  const done = respell('Sie gieng', readSpelling('gieng\t?\n'));
  assert.equal(done.text, 'Sie gieng');
  assert.deepEqual(done.unclear, [{ at: 4, word: 'gieng' }]);
});

test('a broken spelling list is refused', () => {
  assert.throws(() => readSpelling('zu Hause\tzuhause\n'), /line 1/);
  assert.throws(() => readSpelling('a\tb\na\tc\n'), /twice/);
});

test('six words in a row count as recited, five do not', () => {
  const source = ['eins zwei drei vier fünf sechs sieben'];
  assert.equal(recited('Und eins zwei drei vier fünf.', source).length, 0);
  const runs = recited('Und Eins, zwei: drei vier fünf sechs. Dann nichts.', source);
  assert.equal(runs.length, 1);
  assert.equal(mark('Und Eins, zwei: drei vier fünf sechs. Dann nichts.', runs), 'Und ⟦Eins, zwei: drei vier fünf sechs⟧. Dann nichts.');
  assert.equal(recited('eins zwei drei vier fünf sechs sieben', source)[0].words, 7);
});

test('two runs next to each other stay two', () => {
  const runs = recited('a b c x y z', ['a b c', 'x y z'], 3);
  assert.deepEqual(runs.map(run => run.text), ['a b c', 'x y z']);
});

test('the command finds a line recited in the other spelling and leaves the originals alone', () => {
  const root = mkdtempSync(join(tmpdir(), 'prepare-'));
  for (const name of ['texts', 'sources']) mkdirSync(join(root, name));
  const original = 'Er blieb vor der Thüre stehen und sagte nichts.\r\n';
  writeFileSync(join(root, 'texts', 'q.txt'), original);
  writeFileSync(join(root, 'sources', 'modern.md'), 'Er bleibt gern vor der Türe stehen und sagte nichts dazu.\n');
  writeFileSync(join(root, 'list.tsv'), 'Thüre\tTüre\n');
  const args = [tool, '--texts', join(root, 'texts'), '--sources', join(root, 'sources'), '--spelling', join(root, 'list.tsv'), '--out', join(root, 'out')];
  assert.match(execFileSync(process.execPath, args, { encoding: 'utf8' }), /1 texts, 1 spellings changed, 0 unclear, 1 recited/);
  assert.equal(readFileSync(join(root, 'out', 'q.txt'), 'utf8'), 'Er blieb ⟦vor der Türe stehen und sagte nichts⟧.\n');
  assert.equal(readFileSync(join(root, 'texts', 'q.txt'), 'utf8'), original);
  const again = spawnSync(process.execPath, args, { encoding: 'utf8' });
  assert.equal(again.status, 2);
  assert.match(again.stderr, /exists already/);
});
