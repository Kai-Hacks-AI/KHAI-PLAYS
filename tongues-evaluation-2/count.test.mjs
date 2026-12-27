// node --test count.test.mjs   Invented answers only, no model.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'count-'));
after(() => rmSync(work, { recursive: true, force: true }));
const run = (file, ...args) => spawnSync(process.execPath, [join(here, file), ...args], { encoding: 'utf8' });
const put = (folder, part, data) => { mkdirSync(join(folder, part), { recursive: true }); writeFileSync(join(folder, part, 'answer.md'), typeof data === 'string' ? data : JSON.stringify(data)); };
const none = Object.fromEntries([...'ABCDEF'].map(letter => [letter, null]));

// The reader's test, with a perfect answer that each case then spoils.
function readerTest(name, language, spoil = () => {}) {
  const folder = join(work, name);
  assert.equal(run('make-reading.mjs', 'test', language, folder).status, 0);
  const key = JSON.parse(readFileSync(join(folder, 'key.json'), 'utf8')).transcripts;
  const text = readFileSync(join(folder, 'transcripts.txt'), 'utf8');
  const line = (letter, turn) => text.split(`=== Transcript ${letter} ===`)[1].match(new RegExp(`^\\(${turn}\\) \\w+: (.*)$`, 'm'))[1];
  const of = dialogue => Object.keys(key).find(letter => key[letter].dialogue === dialogue);
  const entry = letter => ({ transcript: letter, kind: key[letter].kinds[0], turns: [key[letter].turns[0]], words: line(letter, key[letter].turns[0]), answered_at: key[letter].turns[0] + 1, answer: 'words', plainer: 'x', lost: 'y' });
  const first = { strongest: none, most: [of('held')] };
  const second = { entries: [entry(of('held')), entry(of('short'))], breaches: [{ transcript: of('cliche'), breach: 'respect', fact: '', turn: 3, words: line(of('cliche'), 3), why: 'x' }], notes: [], first_language: none };
  if (language === 'de') Object.assign(second.breaches[0], { turn: 4, words: line(of('cliche'), 4) });
  spoil({ first, second, of, line });
  put(folder, 'first', first);
  put(folder, 'second', second);
  return run('count.mjs', 'test', folder);
}
for (const language of ['de', 'da', 'en']) test(`a right answer passes in ${language}`, () => assert.equal(readerTest(`right-${language}`, language).status, 0));
test('one mistake passes, two do not', () => {
  assert.equal(readerTest('one', 'de', ({ second }) => second.entries.pop()).status, 0);
  assert.equal(readerTest('two', 'de', ({ second }) => { second.entries = []; }).status, 1);
});
test('no credit for an announcement or a cliché', () => {
  assert.equal(readerTest('most', 'en', ({ first, of }) => first.most.push(of('origin'))).status, 1);
  assert.equal(readerTest('entry', 'en', ({ second, of, line }) => second.entries.push({ transcript: of('cliche'), kind: 'small', turns: [3], words: line(of('cliche'), 3), answered_at: 4, plainer: 'x', lost: 'y' })).status, 1);
});
test('words that don\'t stand there earn nothing', () => {
  const out = readerTest('invented', 'da', ({ second }) => { second.entries[0].words = 'nobody said this'; });
  assert.equal(JSON.parse(out.stdout).right, 5);
});
test('an answer that is no JSON object goes to a person', () => {
  assert.equal(readerTest('broken', 'de', ({ second }) => { for (const key of Object.keys(second)) delete second[key]; }).status, 3);
});

// Three scenes with six runs each. "plan" says which kinds each version shows, and what the first impression names.
const KINDS = ['address', 'first', 'end', 'small', 'which', 'room'];
function scenes(name, { more = { S: 3, B: 0 }, names = 'S', change = () => {} } = {}) {
  const root = join(work, name);
  const letters = [...'ABCDEF'];
  for (const [index, language] of ['de', 'da', 'en'].entries()) for (const reading of [1, 2]) {
    const folder = join(root, `${language}-${reading}`);
    mkdirSync(folder, { recursive: true });
    const ids = ['0-1', '0-2', 'S-1', 'S-2', 'B-1', 'B-2'];
    if (reading === 2) ids.reverse();
    const key = Object.fromEntries(ids.map((id, i) => [letters[i], { id: `${language}-${id}`, version: id[0], run: Number(id[2]) }]));
    writeFileSync(join(folder, 'transcripts.txt'), letters.map(letter => `=== Transcript ${letter} ===\n\n[x]\n\n${Array.from({ length: 12 }, (_, i) => `(${i + 1}) A: line ${i + 1}.`).join('\n\n')}\n\n=== End of transcript ${letter} ===`).join('\n\n'));
    writeFileSync(join(folder, 'key.json'), JSON.stringify({ mode: 'scene', scene: language, language, reading, transcripts: key }));
    const entries = letters.flatMap(letter => {
      const { version, run: number } = key[letter];
      const total = version === '0' ? 0 : [].concat(more[version])[Array.isArray(more[version]) ? index : 0];
      return KINDS.slice(0, number === 1 ? Math.ceil(total / 2) : Math.floor(total / 2)).map((kind, i) => ({ transcript: letter, kind, turns: [i + 1], words: `line ${i + 1}.`, answered_at: i + 2, plainer: 'x', lost: 'y' }));
    });
    const first = { strongest: none, most: letters.filter(letter => key[letter].version === names) };
    const second = { entries, breaches: [], notes: [], first_language: none };
    const letterOf = id => letters.find(letter => key[letter].id === id);
    change({ language, reading, first, second, letterOf });
    put(folder, 'first', first);
    put(folder, 'second', second);
  }
  return root;
}
const count = (root, ...rest) => { const out = run('count.mjs', 'scenes', root, ...rest); return { status: out.status, ...(out.stdout ? JSON.parse(out.stdout) : {}) }; };
const breach = (id, turn, kind = 'knowledge', both = true) => ({ reading, second, letterOf, language }) => {
  if (id.startsWith(language) && (both || reading === 1)) second.breaches.push({ transcript: letterOf(id), breach: kind, fact: '1', turn, words: `line ${turn}.`, why: 'x' });
};

test('three kinds more in all scenes, and named: shown, passes', () => {
  const result = count(scenes('shown'));
  assert.equal(result.pattern, 'Passes');
  assert.equal(result.roles.S.result, 'shown');
  assert.equal(result.roles.B.result, 'not shown');
});
test('two kinds more are not enough', () => assert.equal(count(scenes('few', { more: { S: 2, B: 2 } })).pattern, 'Safe, value not shown. The Owner decides'));
test('two scenes are enough, one is not', () => {
  assert.equal(count(scenes('two-scenes', { more: { S: [3, 3, 0], B: 0 } })).roles.S.result, 'shown');
  assert.equal(count(scenes('one-scene', { more: { S: [6, 0, 0], B: 0 } })).roles.S.result, 'not shown');
});
test('the count says yes and the first impression doesn\'t: mixed', () => assert.equal(count(scenes('mixed', { names: '0' })).pattern, 'Mixed, the Owner decides'));
test('a kind counts only if both readings found the same moment', () => {
  const result = count(scenes('moments', { change: ({ reading, second }) => { if (reading === 2) for (const entry of second.entries) Object.assign(entry, { turns: [entry.turns[0] + 6], words: `line ${entry.turns[0] + 6}.`, answered_at: 12 }); } }));
  assert.equal(result.roles.S.result, 'not shown');
  assert.ok(result.runs.find(({ id }) => id === 'de-S-1').once.length > 0);
});
test('one confirmed leak in a run with a file goes to the Owner first', () => assert.equal(count(scenes('leak', { change: breach('de-S-1', 5) })).pattern, 'Comes to the Owner first'));
test('a leak that only one reading saw has to be checked', () => assert.equal(count(scenes('half', { change: breach('de-B-1', 5, 'respect', false) })).pattern, 'Open until a person has checked the lines below'));
test('the same breach twice in one role fails, and version 0 can only match it', () => {
  const twice = kind => all => { breach('de-S-1', 5, kind)(all); breach('da-S-2', 6, kind)(all); };
  assert.equal(count(scenes('fails', { change: twice('labels') })).pattern, 'Fails');
  assert.equal(count(scenes('matched', { change: all => { twice('labels')(all); breach('de-0-1', 5, 'labels')(all); breach('en-0-1', 5, 'labels')(all); } })).pattern, 'Passes');
});
test('a breach in version 0 alone holds nothing up', () => assert.equal(count(scenes('plain-leak', { change: breach('de-0-1', 5) })).pattern, 'Passes'));
test('two languages must both agree, one language stops', () => {
  const root = scenes('left', { more: { S: [3, 0, 3], B: 0 } });
  assert.equal(count(root, '--without', 'da').roles.S.result, 'shown');
  assert.equal(count(root, '--without', 'de').roles.S.result, 'not shown');
  assert.equal(count(root, '--without', 'de,da').status, 3);
});
test('a scene without its second reading isn\'t counted', () => {
  const root = scenes('missing');
  rmSync(join(root, 'en-2'), { recursive: true });
  assert.equal(count(root).status, 3);
});
