import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { arrange, passages, withoutNames } from './make-packet.mjs';

const script = fileURLToPath(new URL('./make-packet.mjs', import.meta.url));
const sentence = n => `Satz Nummer ${n} beschreibt ruhig, wie er am Tisch sitzt, das Papier glatt streicht und erst dann zu sprechen beginnt.`;
const section = (name, from) => `## ${name}\n\n${[0, 1, 2, 3, 4, 5].map(i => sentence(from + i)).join(' ')}\n`;
const persona = (name, language = 'de') => `---\ntitle: "${name} Grimm"\ntype: persona\nlanguage: ${language}\n---\n\n## Taxonomy\n\n- Uses (required) [Hören](../../../patterns/x.md)\n\n${name} heißt er, und Jacobs Bruder kennt ihn.\n\n${section('Drive', 1)}\n${section('Tell', 7)}`;

function room(t) {
  const dir = mkdtempSync(join(tmpdir(), 'packet-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'controls'));
  writeFileSync(join(dir, 'controls', 'aa.txt'), 'Die erste Kontrolle.\n');
  writeFileSync(join(dir, 'controls', 'bb.txt'), 'Die zweite Kontrolle.\n');
  writeFileSync(join(dir, 'j.md'), persona('Jacob'));
  writeFileSync(join(dir, 'w.md'), persona('Wilhelm'));
  const run = (out, ...more) => spawnSync(process.execPath, [script, '--persona', 'wilhelm', '--file', join(dir, 'w.md'), '--controls', join(dir, 'controls'), '--seed', 's', '--out', join(dir, out), ...more], { encoding: 'utf8' });
  return { dir, run };
}

test('every word of the prose is read once, and lines left out are listed', () => {
  const source = persona('Wilhelm');
  const { passages: list, skipped } = passages(source, 'de');
  const read = list.map(p => p.text).join(' ').split(/\s+/);
  const prose = source.split('---\n')[2].split('\n').filter(l => l && !l.startsWith('#') && !l.startsWith('- Uses')).join(' ').split(/\s+/);
  assert.deepEqual(read, prose);
  assert.ok(skipped.some(s => s.text.includes('Uses (required)')));
  assert.equal(source.split('\n')[list.find(p => p.section === 'Drive').line - 1].startsWith('Satz Nummer 1 '), true);
});

test('controls never stand first, last or together, for a hundred seeds', () => {
  const items = Array.from({ length: 8 }, (_, i) => ({ text: String(i) }));
  for (let s = 0; s < 100; s++) {
    const at = arrange(items, [{ control: 'a' }, { control: 'b' }], `seed${s}`).flatMap((x, i) => x.control ? [i] : []);
    assert.ok(at[0] > 0 && at[1] < 9 && at[1] - at[0] > 1);
  }
  assert.throws(() => arrange(items.slice(0, 5), [{ control: 'a' }, { control: 'b' }], 's'), /stand out/);
});

test('the reader sees nothing that names a control, and the same seed gives the same packet', t => {
  const { dir, run } = room(t);
  assert.equal(run('one', '--other', join(dir, 'j.md')).status, 0);
  assert.equal(run('two', '--other', join(dir, 'j.md')).status, 0);
  const first = readFileSync(join(dir, 'one/reader/1-language.txt'), 'utf8');
  assert.equal(first, readFileSync(join(dir, 'two/reader/1-language.txt'), 'utf8'));
  assert.doesNotMatch(first, /control|"aa"|"bb"|section/);
  const order = JSON.parse(readFileSync(join(dir, 'one/operator/order.json'), 'utf8'));
  assert.equal(order.order.filter(o => o.control).length, 2);
  assert.ok(first.startsWith(`You get ${order.texts} short texts`));
  const third = readFileSync(join(dir, 'one/reader/3-two-files.txt'), 'utf8');
  assert.doesNotMatch(third, /Jacob|Wilhelm|Grimm/i);
});

test('names go, other words stay', () => {
  assert.equal(withoutNames('Jacobs Brief an Wilhelm Grimm, Grimms Haus'), 'N.s Brief an N. G., G.s Haus');
  assert.equal(withoutNames('grimmig'), 'grimmig');
});

test('refuses a wrong language, a missing second file, and an existing folder', t => {
  const { dir, run } = room(t);
  assert.match(run('a').stderr, /needs --other/);
  assert.equal(run('b', '--language-only').status, 0);
  assert.match(run('b', '--language-only').stderr, /exists already/);
  writeFileSync(join(dir, 'w.md'), persona('Wilhelm', 'da'));
  assert.match(run('c', '--language-only').stderr, /does not declare language: de/);
});
