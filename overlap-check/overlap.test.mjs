import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findSharedRuns, makeDocument, wordsOf } from './overlap.mjs';

const script = fileURLToPath(new URL('overlap.mjs', import.meta.url));
const NINE = 'eins zwei drei vier fünf sechs sieben acht neun';
const runs = (play, source, size) => findSharedRuns([makeDocument('p.md', play)], [makeDocument('s.txt', source)], size);

function inFolder(files, use) {
  const folder = mkdtempSync(join(tmpdir(), 'overlap '));
  try {
    for (const [name, content] of Object.entries(files)) {
      mkdirSync(dirname(join(folder, name)), { recursive: true });
      writeFileSync(join(folder, name), content);
    }
    return use((...args) => spawnSync(process.execPath, [script, ...args], { cwd: folder, encoding: 'utf8' }), folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('eight shared words are allowed, nine are reported', () => {
  assert.equal(runs('Alt eins zwei drei vier fünf sechs sieben acht. Ende', 'Neu eins zwei drei vier fünf sechs sieben acht, Schluss').length, 0);
  const [run, ...rest] = runs(`Alt ${NINE}. Ende`, `Neu ${NINE}, Schluss`);
  assert.equal(rest.length, 0);
  assert.equal(run.words, 9);
  assert.equal(run.text, NINE);
});

test('a longer run is reported once, in full length', () => {
  const [run, ...rest] = runs(`a ${NINE} zehn elf b`, `c ${NINE} zehn elf d`);
  assert.equal(rest.length, 0);
  assert.equal(run.words, 11);
});

test('one changed word divides a run', () => {
  assert.equal(runs('eins zwei drei vier FÜNF sechs sieben acht neun', 'eins zwei drei vier funf sechs sieben acht neun').length, 0);
  const second = NINE.replaceAll(/\w*[a-zü]+/g, word => `${word}x`);
  assert.equal(runs(`${NINE} neu ${second}`, `${NINE} alt ${second}`).length, 2);
});

test('offsets, line and column lead back to the text', () => {
  for (const br of ['\n', '\r\n']) {
    const play = `# Titel${br}${br}😀 Sie sagt: „Eins zwei drei${br}vier fünf sechs sieben acht neun.“`;
    const [run] = runs(play, `Vorher.${br}${NINE}`);
    assert.equal(play.slice(run.play.start, run.play.end), `Eins zwei drei${br}vier fünf sechs sieben acht neun`);
    assert.deepEqual([run.play.line, run.play.column, run.play.firstWord], [3, 15, 4]);
    assert.deepEqual([run.sources[0].line, run.sources[0].column, run.sources[0].firstWord], [2, 1, 2]);
  }
});

test('punctuation, case, emphasis, quotation marks and paragraphs do not hide a run', () => {
  assert.equal(runs('Eins, *zwei* — **DREI**\n\n> vier; „fünf“ (sechs) _sieben_ acht: neun!', NINE)[0].words, 9);
});

test('older print and typing forms count as the same word', () => {
  const same = [['ſie', 'sie'], ['groß', 'gross'], ['Mädchen', 'Maedchen'], ['paa', 'på'], ['Ærten', 'ærten'], ['fu\u0308r', 'für'], ['ﬁel', 'fiel'], ['geht’s', "geht's"], ['Prin\u00adzessin', 'Prinzessin']];
  for (const [a, b] of same) assert.equal(wordsOf(a)[0].key, wordsOf(b)[0].key, `${a} ${b}`);
});

test('a word divided at a line end is one word', () => {
  for (const hyphen of ['-', '\u00ad', '¬', '⸗', '=']) {
    for (const br of ['\n', '\r\n']) {
      const words = wordsOf(`die Prin${hyphen}${br}zeſſin kam`);
      assert.deepEqual(words.map(w => w.key), ['die', 'prinzessin', 'kam'], JSON.stringify(hyphen + br));
    }
  }
  assert.deepEqual(wordsOf('Vor-\nund Nachteile').map(w => w.key), ['vor', 'und', 'nachteile']);
  assert.deepEqual(wordsOf('Rosen-Kranz').map(w => w.key), ['rosen', 'kranz']);
});

test('link targets are skipped, link texts are read', () => {
  const play = 'eins zwei [drei vier](https://example.org/a_(b)/fremde-worte) fünf sechs sieben acht neun';
  assert.equal(runs(play, NINE)[0].words, 9);
});

test('every place in every source is named', () => {
  const found = findSharedRuns([makeDocument('p.md', NINE)], [makeDocument('a.txt', `${NINE} x ${NINE}`), makeDocument('b.txt', NINE)]);
  assert.equal(found.length, 1);
  assert.deepEqual(found[0].sources.map(s => [s.file, s.firstWord]), [['a.txt', 1], ['a.txt', 11], ['b.txt', 1]]);
});

test('a run does not cross from one file into the next', () => {
  const [a, b] = [NINE.slice(0, 20), NINE.slice(20)];
  assert.equal(findSharedRuns([makeDocument('p.md', NINE)], [makeDocument('a.txt', a), makeDocument('b.txt', b)]).length, 0);
});

test('the command reads folders and answers with the exit code', () => {
  inFolder({ 'play/play.md': 'Nichts Gemeinsames.', 'play/plot/b.md': `x ${NINE}`, 'play/image.png': 'x', 'src/tale.txt': `y ${NINE}`, 'src/other.txt': 'Etwas anderes.' }, run => {
    const found = run('--play', 'play', '--source', 'src', '--json');
    assert.equal(found.status, 1, found.stderr);
    const result = JSON.parse(found.stdout);
    assert.deepEqual(result.plays.map(p => p.file), ['play/play.md', 'play/plot/b.md']);
    assert.deepEqual(result.runs.map(r => [r.play.file, r.sources[0].file, r.play.start]), [['play/plot/b.md', 'src/tale.txt', 2]]);
    assert.equal(run('--play', 'play', '--source', 'src', '--json').stdout, found.stdout);
    assert.match(run('--play', 'play', '--source', 'src').stdout, /play\/plot\/b\.md:1:3 \(characters 2 to 49\)/);
    assert.equal(run('--play', 'play/play.md', '--source', 'src').status, 0);
    assert.equal(run('--play', 'play', '--source', 'src', '--words', '10').status, 0);
  });
});

test('unusable input is an error, never a clean result', () => {
  inFolder({ 'a.md': NINE, 'b.txt': NINE, 'empty.txt': '***\n', 'latin1.txt': Buffer.from([0x66, 0xfc, 0x72]), 'page.html': NINE, 'none/x.png': 'x' }, run => {
    for (const args of [
      [], ['--play', 'a.md'], ['--play', 'a.md', '--source', 'missing.txt'], ['--play', 'a.md', '--source', 'empty.txt'],
      ['--play', 'a.md', '--source', 'latin1.txt'], ['--play', 'a.md', '--source', 'page.html'], ['--play', 'a.md', '--source', 'none'],
      ['--play', 'a.md', '--source', 'a.md'], ['--play', 'a.md', '--source', 'b.txt', '--source', './b.txt'],
      ['--play', 'a.md', '--source', 'b.txt', '--words', '0'], ['--play', 'a.md', '--source', 'b.txt', '--word', '9'],
    ]) {
      const result = run(...args);
      assert.equal(result.status, 2, args.join(' '));
      assert.match(result.stderr, /^overlap: /);
      assert.equal(result.stdout, '');
    }
  });
});
