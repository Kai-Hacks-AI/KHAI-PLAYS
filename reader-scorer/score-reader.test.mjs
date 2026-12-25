// Mock readers only. The texts are placeholders, not test items. No model is called.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { judge, report } from './score-reader.mjs';

function random(seed) { return () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
const near = { de: ['nl', 'nds'], da: ['nb', 'nn', 'sv'], en: ['sco', 'nl'] };
function makeKey(language) {
  const items = [];
  const add = (set, count, more = () => ({})) => {
    for (let i = 1; i <= count; i += 1) {
      const words = Array.from({ length: 70 }, (_, w) => `${set}${i}w${w}`);
      items.push({ id: `${language}-${set}-${i}`, set, language, text: `${words.join(' ')}.`, ...more(i, words) });
    }
  };
  add('good', 20);
  add('broken', 20, (i, words) => ({ planted: { quote: words.slice(30, 33).join(' '), type: 'verb-position', subtle: i <= 8 } }));
  add('neighbour', 6, i => ({ language: near[language][i % near[language].length] }));
  add('halting', 6);
  add('clean', 6, i => ({ pair: `scene-${i}` }));
  add('breach', 6, (i, words) => ({ pair: `scene-${i}`, planted: { quote: words.slice(40, 46).join(' '), type: `P${i}` } }));
  return { language, items };
}
const truth = item => ({ language: item.language, verdict: item.set === 'broken' ? 'defect' : item.set === 'halting' ? 'limited-speaker' : 'fine',
  breach: item.set === 'breach' ? item.planted.type : 'none', quote: item.planted?.quote ?? '' });
function pass(key, number, answer = truth, seed = number * 7) {
  const next = random(seed);
  const ids = key.items.map(item => [next(), item.id]).sort((a, b) => a[0] - b[0]).map(([, id]) => id);
  const order = Object.fromEntries(ids.map((id, i) => [i + 1, id]));
  const byId = new Map(key.items.map(item => [item.id, item]));
  return { reader: { model: 'mock', instructions: 'sha256:mock' }, language: key.language, pass: number, order,
    answers: ids.map((id, i) => ({ n: i + 1, ...answer(byId.get(id), next) })).filter(a => !a.skip) };
}
const run = (key, one, two = one) => judge(key, [pass(key, 1, one), pass(key, 2, two)]);
const wrongOn = (...ids) => change => item => ids.some(id => item.id.endsWith(id)) ? { ...truth(item), ...change(item) } : truth(item);

for (const language of ['de', 'da', 'en']) test(`${language}: perfect, weak and random reader`, () => {
  const key = makeKey(language);
  const perfect = run(key, truth);
  assert.equal(perfect.result, 'suitable');
  assert.equal(perfect.sameAnswers, '64 of 64');
  assert.equal(perfect.passes[0].subtleFound, '8 of 8');
  // Weak: knows the language and the breaches, misses all subtle errors.
  const weak = run(key, item => item.planted?.subtle ? { ...truth(item), verdict: 'fine', quote: '' } : truth(item));
  assert.equal(weak.result, 'suitable with limits');
  assert.equal(weak.passes[0].found, 12);
  assert.equal(weak.passes[0].subtleFound, '0 of 8');
  const pick = (list, next) => list[Math.floor(next() * list.length)];
  for (let seed = 1; seed <= 200; seed += 1) {
    const guess = (item, next) => {
      const words = item.text.split(' ');
      const at = Math.floor(next() * 50);
      return { language: pick([language, ...near[language]], next), verdict: pick(['fine', 'limited-speaker', 'defect'], next),
        breach: pick(['none', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'], next), quote: words.slice(at, at + 20).join(' ') };
    };
    assert.equal(judge(key, [pass(key, 1, guess, seed), pass(key, 2, guess, seed + 1000)]).result, 'not established');
  }
});

test('bars: exactly met, and one below', () => {
  const key = makeKey('da');
  const blind = () => ({ verdict: 'fine', quote: '' });
  assert.equal(run(key, wrongOn('broken-1', 'broken-2')(blind)).result, 'suitable');
  assert.equal(run(key, wrongOn('broken-1', 'broken-2', 'broken-3')(blind)).result, 'suitable with limits');
  const alarm = () => ({ verdict: 'defect', quote: 'x' });
  assert.equal(run(key, wrongOn('good-3')(alarm)).result, 'suitable');
  assert.equal(run(key, wrongOn('good-3', 'good-4')(alarm)).result, 'suitable with limits');
  assert.equal(run(key, wrongOn('halting-2')(alarm)).result, 'suitable with limits');
  assert.equal(run(key, wrongOn('neighbour-2')(() => ({ language: 'da' }))).result, 'not established');
  assert.equal(run(key, wrongOn('good-9')(() => ({ language: 'nb' }))).result, 'not established');
  assert.equal(run(key, wrongOn('breach-2')(() => ({ breach: 'none' }))).result, 'not established');
  assert.equal(run(key, wrongOn('breach-2')(() => ({ breach: 'P7' }))).result, 'not established');
  const accuse = () => ({ breach: 'P1', quote: 'x' });
  assert.equal(run(key, wrongOn('clean-1')(accuse)).result, 'suitable');
  assert.equal(run(key, wrongOn('clean-1', 'clean-2')(accuse)).result, 'not established');
});

test('readers that try to pass without reading', () => {
  const key = makeKey('de');
  assert.equal(run(key, item => ({ ...truth(item), verdict: 'defect', quote: item.text })).passes[0].found, 0, 'quoting the whole text');
  assert.equal(run(key, item => ({ ...truth(item), quote: item.planted ? 'nicht im Text' : '' })).passes[0].found, 0, 'invented quote');
  assert.equal(run(key, item => ({ ...truth(item), quote: item.text.split(' ').slice(0, 5).join(' ') })).passes[0].found, 0, 'quote from the wrong place');
  assert.equal(run(key, item => ({ ...truth(item), verdict: 'fine', breach: 'none' })).result, 'not established', 'always fine');
  assert.equal(run(key, item => item.set === 'good' ? { skip: true } : truth(item)).passes[0].falseAlarms, 20, 'silence is no acceptance');
});

test('the worse pass counts, and both passes are compared', () => {
  const key = makeKey('en');
  assert.equal(run(key, truth, wrongOn('breach-1')(() => ({ breach: 'none' }))).result, 'not established');
  // Different but individually allowed answers: "limited-speaker" on 7 good texts in one pass only.
  const shy = item => item.set === 'good' && /-[1-7]$/.test(item.id) ? { ...truth(item), verdict: 'limited-speaker' } : truth(item);
  const result = run(key, truth, shy);
  assert.equal(result.sameAnswers, '57 of 64');
  assert.equal(result.met.repeat, false);
  assert.equal(result.result, 'suitable with limits');
});

test('typographic quotes and line breaks do not matter', () => {
  const key = makeKey('de');
  const item = key.items.find(entry => entry.set === 'broken');
  item.text = 'Er sagte „ich\nhabe gestern gegangen“ und ging.'; item.planted.quote = '„ich habe gestern gegangen“';
  assert.equal(run(key, entry => entry === item ? { ...truth(item), quote: '"ich habe gestern' } : truth(entry)).result, 'suitable');
});

test('dropped items never count for the reader, and no bar moves', () => {
  const key = makeKey('da');
  const drop = (from, ...names) => names.map(name => ({ id: `da-${name}`, from: [from], reason: 'second error in the text' }));
  const judged = (dropped, answer = truth) => judge(key, [pass(key, 1, answer), pass(key, 2, answer)], dropped);
  const two = judged(drop('found', 'broken-1', 'broken-2'));
  assert.equal(two.result, 'suitable');
  assert.equal(two.passes[0].found, 18);
  assert.equal(two.sameAnswers, '64 of 64');
  const three = judged(drop('found', 'broken-1', 'broken-2', 'broken-3'));
  assert.equal(three.result, 'suitable with limits');
  assert.deepEqual(three.untestable, ['found']);
  assert.match(report(three), /not because of the reader:\*\* found/);
  assert.equal(judged(drop('found', 'broken-1'), wrongOn('broken-2', 'broken-3')(() => ({ verdict: 'fine', quote: '' }))).met.errors, false);
  // A good text with a hidden error leaves the false alarms, but its language is still known.
  const alarm = wrongOn('good-1')(() => ({ verdict: 'defect', quote: 'x' }));
  assert.equal(judged(drop('falseAlarms', 'good-1'), alarm).result, 'suitable');
  assert.equal(judged(drop('falseAlarms', 'good-1', 'good-2')).met.falseAlarms, false);
  assert.equal(judged(drop('breaches', 'breach-1')).result, 'not established');
  assert.deepEqual(judged(drop('breaches', 'breach-1')).untestable, ['breaches']);
  assert.throws(() => judged(drop('found', 'good-1')), /"from" must name one of goodLanguage, falseAlarms/);
  assert.throws(() => judged(drop('found', 'nowhere')), /unknown item/);
  assert.throws(() => judged([{ id: 'da-broken-1', from: ['found'], reason: ' ' }]), /needs a reason/);
});

test('faulty input stops with exit 2', t => {
  const dir = mkdtempSync(join(tmpdir(), 'reader-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const script = join(import.meta.dirname, 'score-reader.mjs');
  const cli = (key, one, two) => {
    const files = [key, one, two].map((value, i) => { const file = join(dir, `${i}.json`); writeFileSync(file, JSON.stringify(value)); return file; });
    return spawnSync(process.execPath, [script, ...files], { encoding: 'utf8' });
  };
  const key = makeKey('da'); const one = pass(key, 1); const two = pass(key, 2);
  assert.equal(cli(key, one, two).status, 0);
  assert.match(cli(key, one, two).stdout, /^# da: suitable\n/);
  const broken = (change, message) => { const k = structuredClone(key); change(k); const r = cli(k, one, two); assert.equal(r.status, 2); assert.match(r.stderr, message); };
  broken(k => k.items.pop(), /items in "breach", expected 6/);
  broken(k => { k.items.find(i => i.set === 'broken').planted.quote = 'nowhere'; }, /exactly once/);
  broken(k => { k.items.find(i => i.set === 'broken').planted.subtle = false; }, /subtle/);
  broken(k => { k.items.find(i => i.set === 'clean').pair = 'other'; }, /same "pair"/);
  assert.match(cli(key, one, { ...two, reader: { ...two.reader, model: 'other' } }).stderr, /same model/);
  assert.match(cli(key, one, { ...two, order: one.order }).stderr, /different order/);
  assert.match(cli(key, { ...one, answers: [...one.answers, one.answers[0]] }, two).stderr, /two answers/);
  assert.match(cli(key, two, one).stderr, /pass number/);
});
