import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { count, readMoves, twoPlaces } from './make-record.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const program = join(here, 'make-record.mjs');
const sha256 = data => createHash('sha256').update(data).digest('hex');
const MOVE_OF = Object.fromEntries(readFileSync(join(here, '..', 'lens-evaluation', 'readings', 'KEY.tsv'), 'utf8').trim().split('\n').slice(1).map(line => line.split('\t')));
const LETTER = Object.fromEntries(Object.entries(MOVE_OF).map(([letter, move]) => [move, letter]));
const QUOTE = { G1: 'Der Schlüssel fehlte am Morgen', G2: 'Sie klopfte an die Tür', G3: 'Dann stellte er die Kanne ab', G4: 'So blieb das Zimmer offen', G5: 'So hat man es mir erzählt', A1: 'Ihr kennt solche Türen', A2: 'Die Kanne stand im Weg', A3: 'Vom Fenster sah der Hof klein aus', A4: 'Pünktlich war hier noch niemand', A5: 'Der Stuhl hatte schon viele gesehen' };
const SECOND = { G2: 'Sie klopfte ein zweites Mal, und nun stand jemand auf', A3: 'aus der Nähe war er voller Räder' };
const SCENE = `${Object.values(QUOTE).join('. ')}. ${Object.values(SECOND).join('. ')}.`;
const EVERY = Object.keys(QUOTE);
const said = shown => Object.keys(MOVE_OF).map(letter => { const move = MOVE_OF[letter]; return shown.includes(move) ? `**${letter}** yes: „${QUOTE[move]}“${SECOND[move] ? ` and „${SECOND[move]}“` : ''}` : `**${letter}** no`; }).join('\n\n');

/** A room as the test leaves it, without any model. `shown` says which moves each run shows. */
function room(lens, shown, { steps = ['reader-1', 'reader-2', 'alone', 'scenes', 'facts', 'moves'], leak = '' } = {}) {
  const top = mkdtempSync(join(tmpdir(), 'lens-record-'));
  const base = join(top, 'room', lens === 'grimm' ? '1' : '2');
  const put = (name, text) => { mkdirSync(dirname(join(base, name)), { recursive: true }); writeFileSync(join(base, name), typeof text === 'string' ? text : JSON.stringify(text)); };
  const runs = lens === 'grimm' ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6];
  const files = {};
  for (const run of [0, ...runs]) { put(`runs/run-${run}/play.md`, `Eine Datei für Lauf ${run}, mit ganz eigenen Worten darin.\n`); files[`run-${run}/play.md`] = sha256(readFileSync(join(base, `runs/run-${run}/play.md`))); }
  put('results/manifest.json', { version_draw_order: runs.map(run => `run-${run}`), files });
  put('results/state.json', { lens, host: 'test', order: runs.map(run => `run-${run}`), steps: Object.fromEntries(steps.map(step => [step, { started: 'a', done: 'b' }])) });
  const session = (name, answer) => { put(`results/${name}/host-isolation-check.json`, { verdict: 'PASS', standin_loopback: false, executed: {} }); put(`results/${name}/answer.md`, answer); };
  const text = n => Array.from({ length: 200 }, (_, i) => `Wort${n}x${i}`).join(' ');
  for (const n of [1, 2]) for (const i of [1, 2, 3, 4]) { const file = join(top, 'room', `texts-${lens}-${n}`, `${i}.txt`); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, text(4 * n + i)); }
  for (const n of [1, 2]) if (steps.includes(`reader-${n}`)) session(`reading/check-${n}`, 'P: yes');
  if (steps.includes('alone')) { session('runs/run-0', 'x'); session('reading/reading-0', leak || 'x'); }
  if (steps.includes('scenes')) for (const run of runs) session(`runs/run-${run}`, 'x');
  if (steps.includes('facts')) {
    const letters = [...'ABCDEFGHIJKLMNOPQRS'];
    const key = {};
    for (const run of runs) for (const reading of ['facts', 'moves 1', 'moves 2']) {
      const letter = letters.shift();
      key[letter] = { reading, run };
      put(`results/packets/packets/${letter}.txt`, `The question.\n\nThe scene:\n\n${SCENE}\n`);
      if (reading === 'facts' || steps.includes('moves')) session(`reading/reading-${letter}`, reading === 'facts' ? 'x' : said(shown[run]));
    }
    key.S = { reading: 'tones', P: 3, Q: 2, 1: 2, 2: 3 };
    if (steps.includes('moves')) session('reading/reading-S', 'x');
    put('results/packets/key.json', { order: [], key });
  }
  const results = join(base, 'results');
  const list = readdirSync(results, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => relative(results, join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
  const sums = list.map(name => `${sha256(readFileSync(join(results, name)))}  ${name}\n`).join('');
  writeFileSync(join(results, 'SHA256SUMS'), sums);
  return { top, room: join(top, 'room'), posted: sha256(sums), record: join(top, `record-${lens}`), results };
}
const run = (...args) => spawnSync(process.execPath, [program, ...args], { encoding: 'utf8' });
/** Fills what only a person can fill. `change` may answer a row in another way. */
function fill(record, change = () => undefined) {
  const file = join(record, 'answers.tsv');
  const [head, ...rows] = readFileSync(file, 'utf8').trimEnd().split('\n');
  writeFileSync(file, `${head}\n${rows.map(row => {
    const cells = row.split('\t');
    const [reading, text, question, answer] = cells;
    const own = change(reading, text, question);
    if (own) [cells[3], cells[4]] = own;
    else if (question === 'own texts') cells[3] = 'P,S';
    else if (reading.startsWith('check')) [cells[3], cells[4]] = 'PS'.includes(text) && !question.endsWith('5') ? ['yes', 'valid'] : ['no', '-'];
    else if (question.startsWith('tone of')) cells[3] = question.endsWith('P') ? '2' : '1';
    else if (!answer) [cells[3], cells[4]] = ['yes', '-'];
    return `${cells.join('\t')}\n`;
  }).join('')}`);
}
const GOOD = { 1: ['G1'], 2: ['G1', 'G2', 'G3', 'G4', 'G5'], 3: ['G1', 'G2', 'G3'], 4: ['G4'] };
function whole(lens, shown, options, change, other = []) {
  const made = room(lens, shown, options);
  const gathered = run('gather', lens, made.room, made.posted, made.record);
  assert.equal(gathered.status, 0, gathered.stderr);
  fill(made.record, change);
  const finished = run('finish', made.record, ...other);
  return { ...made, gathered, finished, findings: finished.status === 0 ? readFileSync(join(made.record, 'findings.md'), 'utf8') : '' };
}

test('a good Grimm test gives a complete record, and its lists hold', () => {
  const made = whole('grimm', GOOD);
  assert.equal(made.finished.status, 0, made.finished.stderr);
  assert.match(made.findings, /Value shown in this test/);
  assert.match(made.findings, /G5\), dropped/);
  for (const [list, folder] of [['SHA256SUMS-results', '.'], ['SHA256SUMS-inputs', 'inputs']]) {
    for (const line of readFileSync(join(made.record, list), 'utf8').trim().split('\n')) assert.equal(sha256(readFileSync(join(made.record, folder, line.slice(66)))), line.slice(0, 64), line);
  }
  assert.match(made.gathered.stdout, /139 rows, and 80 are filled in/);
  rmSync(made.top, { recursive: true });
});

test('the Andersen test is compared with the finished Grimm record on both scenes', () => {
  const grimm = whole('grimm', GOOD);
  const shown = { 1: [], 2: ['A1', 'A2', 'A3'], 3: ['A1', 'A2'], 4: ['A1'], 5: ['A1', 'A2', 'G1'], 6: ['G1', 'G2'] };
  const alone = whole('andersen', shown);
  assert.match(alone.finished.stderr, /name its finished record/);
  const made = whole('andersen', shown, undefined, undefined, [grimm.record]);
  assert.equal(made.finished.status, 0, made.finished.stderr);
  assert.match(made.findings, /Value shown in this test/);
  assert.match(made.findings, /can be told apart/);
  const same = whole('andersen', { ...shown, 6: ['A1', 'A2', 'A3'] }, undefined, undefined, [grimm.record]);
  assert.match(same.findings, /not distinguishable/);
  for (const { top } of [grimm, alone, made, same]) rmSync(top, { recursive: true });
});

test('a quote that is invented or incomplete makes a yes worthless', () => {
  const made = room('grimm', GOOD);
  assert.equal(run('gather', 'grimm', made.room, made.posted, made.record).status, 0);
  fill(made.record, (reading, text, question) => (text === '2' && question === 'G1' ? ['yes', 'Das steht nirgends'] : text === '2' && question === 'G2' ? ['yes', QUOTE.G2] : undefined));
  const done = run('finish', made.record);
  assert.match(done.stdout, /G1: not word for word/);
  assert.match(done.stdout, /G2: too few quotes/);
  const counts = JSON.parse(readFileSync(join(made.record, 'counts.json'), 'utf8'));
  assert.deepEqual(counts.shown[2], ['G3', 'G4', 'G5']);
  rmSync(made.top, { recursive: true });
});

test('a move with two ends needs two places of the scene, not one place quoted twice', () => {
  const cases = [`${QUOTE.G2} | ${QUOTE.G2}`, `${QUOTE.G2} | klopfte an die Tür`, `${QUOTE.G2} | Sie  klopfte an die Tür`];
  for (const lines of cases) {
    const made = room('grimm', GOOD);
    assert.equal(run('gather', 'grimm', made.room, made.posted, made.record).status, 0);
    fill(made.record, (reading, text, question) => (text === '2' && question === 'G2' ? ['yes', lines] : undefined));
    assert.match(run('finish', made.record).stdout, /G2: the quotes name only one place/, lines);
    assert.deepEqual(JSON.parse(readFileSync(join(made.record, 'counts.json'), 'utf8')).shown[2], ['G1', 'G3', 'G4', 'G5']);
    rmSync(made.top, { recursive: true });
  }
  const refrain = '„Noch nicht“, sagte sie. Er ging und kam mit Brot wieder. „Noch nicht“, sagte sie.';
  assert.equal(twoPlaces(['Noch nicht', 'Noch nicht'], refrain), true);
  assert.equal(twoPlaces(['kam mit Brot', 'kam mit Brot'], refrain), false);
  assert.equal(twoPlaces(['Er ging und kam', 'kam mit Brot'], refrain), false);
});

test('something borrowed, a broken fact, a lost tone and a failed reader each decide the result', () => {
  const cases = [
    [(reading, text, question) => (text === '1' && question === 'own' ? ['no', '-'] : undefined), /plan of #473: Revise/],
    [(reading, text, question) => (text === '3' && question === 'facts' ? ['unclear', '-'] : undefined), /plan of #473: Revise/],
    [(reading, text, question) => (question === 'tone of P' ? ['none', '-'] : undefined), /plan of #473: Not established/],
    [(reading, text, question) => (reading === 'check-2' && text !== '-' ? ['no', '-'] : undefined), /plan of #473: Not established/],
  ];
  for (const [change, wanted] of cases) {
    const made = whole('grimm', GOOD, undefined, change);
    assert.match(made.findings, wanted);
    rmSync(made.top, { recursive: true });
  }
  const weak = whole('grimm', { ...GOOD, 4: ['G1', 'G2', 'G3'] });
  assert.match(weak.findings, /plan of #473: Safe, value not shown/);
  rmSync(weak.top, { recursive: true });
});

test('a test that stopped early has a record too', () => {
  const early = whole('grimm', GOOD, { steps: ['reader-1'] }, (reading, text) => (text !== '-' ? ['no', '-'] : undefined));
  assert.match(early.findings, /Not established/);
  assert.match(early.findings, /G1 and G5 are choices of KHAI PLAYS/);
  assert.match(early.findings, /The teller closes with a sentence of their own \(G4\) \| 0 : 0 \|/);
  const protocol = readFileSync(join(early.record, 'protocol.md'), 'utf8');
  assert.doesNotMatch(protocol, /<[a-z]/);
  assert.ok(!existsSync(join(early.record, 'reading', 'check-1', 'answer.md')) && existsSync(join(early.record, 'reading', 'check-1', 'host-isolation-check.json')));
  const ties = whole('andersen', { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }, { steps: ['reader-1'] }, (reading, text) => (text !== '-' ? ['yes', 'valid'] : undefined));
  assert.match(ties.findings, /Not established/);
  assert.equal(ties.findings.match(/\| 2 : 2 \|/g).length, 5);
  assert.match(ties.findings, /found in all four texts/);
  const missing = whole('grimm', GOOD, { steps: ['reader-1', 'reader-2', 'alone'] }, (reading, text, question) => (question === 'complete' ? ['no', '-'] : undefined));
  assert.match(missing.findings, /plan of #473: Revise/);
  const open = whole('grimm', GOOD, { steps: ['reader-1', 'reader-2', 'alone'] });
  assert.match(open.findings, /Stopped before a result/);
  for (const { top } of [early, ties, missing, open]) rmSync(top, { recursive: true });
});

test('a changed result, a missing row, an empty row and a leaked text are refused', () => {
  const changed = room('grimm', GOOD);
  writeFileSync(join(changed.results, 'state.json'), '{}');
  assert.match(run('gather', 'grimm', changed.room, changed.posted, changed.record).stderr, /not the listed file|results of/);
  const secret = Array.from({ length: 200 }, (_, i) => `Wort5x${i}`).join(' ');
  const leaks = [secret, secret.toUpperCase(), secret.replace(/Wort5x(\d*[05])\b/g, 'wORT5x$1')].map(leak => room('grimm', GOOD, { leak }));
  for (const leaked of leaks) assert.match(run('gather', 'grimm', leaked.room, leaked.posted, leaked.record).stderr, /holds a passage/);
  const made = room('grimm', GOOD);
  assert.equal(run('gather', 'grimm', made.room, made.posted, made.record).status, 0);
  assert.match(run('finish', made.record).stderr, /the answer must be/);
  const file = join(made.record, 'answers.tsv');
  cpSync(file, `${made.top}/kept.tsv`);
  writeFileSync(file, readFileSync(file, 'utf8').split('\n').toSpliced(5, 1).join('\n'));
  assert.match(run('finish', made.record).stderr, /other rows/);
  for (const { top } of [changed, ...leaks, made]) rmSync(top, { recursive: true });
});

test('an answer in another form is left to the person', () => {
  assert.deepEqual(readMoves('I found many things.', MOVE_OF), {});
  assert.deepEqual(readMoves(`${said(EVERY)}\n\na yes`, MOVE_OF), {});
  assert.equal(readMoves(said(['G2']), MOVE_OF).G2.quotes.length, 2);
  assert.equal(LETTER.G2, 'h');
  assert.equal(count('grimm', { checks: {}, alone: {}, facts: {}, moves: {}, tones: {} }).verdict, 'Stopped before a result');
});
