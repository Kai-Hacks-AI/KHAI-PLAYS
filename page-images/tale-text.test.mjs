import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { check, faults, tidy } from './tale-text.mjs';

// No line of the tale beyond the few words that the script itself looks for. The rest is filler.
const filler = 'Hier steht nur Füllstoff ohne Sinn, und er mußte lang genug sein. '.repeat(30).trim();
const page = `Die Erbsenprobe\n\n[433]\u00a0182.\n\nEs war einmal ein König, ${filler}\n\n„Thüre, Thor, Waizen, Thurm und Linnentücher,“ [434] und in der Nähe eine zu haben.  ${filler}\n\n${filler} noch heute die Hochzeit feiern.“\n\nAnmerkungen (Wikisource)\n`;

test('two ways of copying give the same text', () => {
  const text = tidy(page);
  assert.deepEqual(faults(text), []);
  assert.ok(text.startsWith('Es war einmal ein König,') && text.endsWith('feiern.“\n'));
  assert.doesNotMatch(text, /433|434|Anmerkungen|\u00a0/);
  assert.equal(tidy(page.replaceAll('\n\n', '\r\n').replaceAll(' ', '\u00a0').normalize('NFD')), text);
  assert.equal(tidy(text), text);
});
test('a later edition, a cut text, a mended print error and leftovers are refused', () => {
  const text = tidy(page);
  assert.match(faults(text.replaceAll('mußte', 'musste')).join(), /not the wording of 1843.*mußte/);
  assert.match(faults(text.replace('eine zu haben', 'keine zu haben')).join(), /eine zu haben/);
  assert.match(faults(text.replace('König,', 'König,[1]')).join(), /signs that the tale doesn't have: \[ 1 \]/);
  assert.match(faults(text.split('\n')[0]).join(), /isn't in this text/);
  assert.match(faults(text.replaceAll('\n', '\r\n')).join(), /as "make" writes it/);
});
test('nothing else lies in the folder', () => {
  const folder = mkdtempSync(join(tmpdir(), 'tale-'));
  writeFileSync(join(folder, 'tale.txt'), tidy(page));
  assert.deepEqual(check(folder).wrong, []);
  assert.match(check(folder).hashes[0], /^[0-9a-f]{64} {2}tale\.txt$/);
  writeFileSync(join(folder, 'raw.txt'), page);
  assert.match(check(folder).wrong[0], /nothing else/);
  rmSync(folder, { recursive: true });
});
