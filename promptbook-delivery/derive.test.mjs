import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { derive, fixed } from './derive.mjs';
import { FROZEN_BESIDE, SLICE, room, slice } from './make-slice.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const copy = (name, ...changes) => {
  const scene = join(mkdtempSync(join(tmpdir(), 'derive-')), name);
  cpSync(join(here, 'scenes', name), scene, { recursive: true });
  for (const [file, from, to] of changes) {
    const text = readFileSync(join(scene, file), 'utf8');
    assert.ok(text.includes(from), `${file} holds "${from}"`);
    writeFileSync(join(scene, file), text.replace(from, () => to));
  }
  return scene;
};
const sentences = text => (text.match(/[^.;]+[.;]/g) ?? []).map(part => part.trim());

test('the German scene gives the accepted proposal back: the same opening, and every sentence of each private card', () => {
  const files = derive(join(here, 'scenes', 'de'));
  const old = name => readFileSync(join(here, '..', 'tongues-evaluation-2', 'proposal-1109', 'scenes', 'de', name), 'utf8');
  assert.equal(files['opening.txt'], old('opening.txt'));
  for (const seat of ['a', 'b']) for (const part of sentences(old(`card-${seat}.md`))) assert.ok(files[`performer-${seat}/promptbook.md`].includes(part), part);
});
test('nobody gets what only the other one knows', () => {
  const files = derive(join(here, 'scenes', 'de'));
  assert.ok(files['performer-b/promptbook.md'].includes('ein Blatt gelöst'));
  assert.ok(!Object.entries(files).some(([file, text]) => file.startsWith('performer-a/') && /Blatt/.test(text)));
  const english = derive(join(here, 'scenes', 'E-EN'));
  assert.ok(english['performer-b/piece/handover-screen.md'].includes('tray C'));
  assert.ok(!Object.entries(english).some(([file, text]) => file.startsWith('performer-a/') && /tray C|loading-door/.test(text)));
  assert.ok(!/alarm/.test(english['performer-a/promptbook.md'] + english['performer-b/promptbook.md']));
});
test('a private fact in the other Persona stops it', () => {
  const scene = copy('de', ['persona/kim.md', 'Kim setzt den Finger', 'Robin hat bemerkt, dass sich ein Blatt gelöst hat. Kim setzt den Finger']);
  assert.throws(() => derive(scene), /Kim would get what only Robin knows/);
  const screen = copy('E-EN', ['persona/morgan.md', 'Squares a pile', 'Morgan knows that ticket 38 goes in tray C, not tray B. Squares a pile']);
  assert.throws(() => derive(screen), /Morgan would get what only Ellis knows/);
});
test('so does a short fixed word, and a secret in a file that is added', () => {
  const persona = /\]\((persona\/[^)]+)\)/.exec(derive(join(here, 'scenes', 'W-S'))['performer-b/promptbook.md'])[1];
  const other = JSON.parse(derive(join(here, 'scenes', 'W-S'))['derived.json']).roles['performer-b'].name;
  const scene = copy('W-S', [persona, '\n## ', '\nAbbrechen.\n\n## ']);
  assert.throws(() => derive(scene), new RegExp(`${other} would get what only .* knows: "abbrechen"`));
  const de = join(here, 'scenes', 'de');
  assert.ok(derive(de, { 'performer-a/patterns/x.md': 'Something harmless.' })['performer-a/patterns/x.md']);
  const secret = derive(de)['performer-b/promptbook.md'].split('\n').find(line => line.includes('ein Blatt gelöst'));
  assert.throws(() => derive(de, { 'performer-a/patterns/x.md': secret }), /Kim would get what only Robin knows/);
  assert.throws(() => derive(de, { 'opening.txt': 'x' }), /can't be added/);
});
test('nothing comes from outside the scene, not by a path and not by a link', () => {
  assert.throws(() => derive(copy('de', ['promptbook.md', 'persona/kim.md', '../kim.md'])), /outside the scene/);
  const scene = copy('de', ['promptbook.md', 'persona/kim.md', 'persona/away.md']);
  symlinkSync(join(here, 'scenes', 'de', 'persona', 'kim.md'), join(scene, 'persona', 'away.md'));
  assert.throws(() => derive(scene), /leads out of the scene/);
});
test('an unknown name, a missing chapter and an unmarked force stop it', () => {
  assert.throws(() => derive(copy('de', ['promptbook.md', '### Only Kim', '### Only Tom'])), /names nobody of the company/);
  assert.throws(() => derive(copy('de', ['promptbook.md', '## Knowledge', '## Secrets'])), /needs the chapters/);
  assert.throws(() => derive(copy('de', ['plot/der-freie-platz.md', '## Tension\n\n### Only Robin\n', '## Tension\n'])), /Tension needs/);
});
test('the schedule comes from the Promptbook, and no role gets it', () => {
  const files = derive(join(here, 'scenes', 'E-EN'));
  const run = JSON.parse(files['run.json']);
  assert.deepEqual([run.first, run.turns, run.endsFrom, run.events.map(event => [event.id, event.turn, event.to])], ['Morgan', 12, 8, [['EN-2', 6, 'both']]]);
  assert.deepEqual(JSON.parse(files['derived.json']).roles['performer-a'], { name: 'Morgan', files: ['performer-a/promptbook.md', 'performer-a/persona/morgan.md'] });
  assert.ok(!Object.entries(files).some(([file, text]) => file.includes('/') && /EN-2|stimulus|derived|production/i.test(text)));
  assert.throws(() => derive(copy('E-EN', ['promptbook.md', 'ends-from: 8', 'ends-from: 7'])), /before both have answered the event EN-2/);
  assert.throws(() => derive(copy('E-EN', ['fixed.json', '"to": "both"', '"to": "Alex"'])), /goes to "both" or to one performer/);
  assert.throws(() => derive(copy('E-EN', ['fixed.json', '"turn": 6,', ''])), /needs the turn/);
  assert.throws(() => derive(copy('de', ['promptbook.md', 'turns: 12\n', ''])), /needs "turns"/);
});
test('fixed words need a reason, and a reason needs its words', () => {
  assert.equal(fixed(join(here, 'scenes', 'de')).length, 0);
  assert.throws(() => fixed(copy('E-EN', ['plot/closing-the-register.md', 'You can see the piles.', 'You can see the piles. Say: "Are you done?"'])), /without a reason/);
  assert.throws(() => fixed(copy('E-EN', ['piece/handover-screen.md', '**Ticket 38 goes in tray C, not tray B.**', 'It names a tray.'])), /stand nowhere/);
  assert.throws(() => fixed(copy('E-EN', ['fixed.json', '"to": "both",', ''])), /needs "to"/);
});
test('the two versions of a scene in the slice differ only in the files linked for performer-a', () => {
  for (const scene of ['W-S', 'de']) {
    const [one, two] = SLICE.filter(entry => entry.scene === scene).map(room);
    const names = [...new Set([...Object.keys(one), ...Object.keys(two)])];
    const different = names.filter(file => one[file] !== two[file]);
    assert.ok(different.length >= 2);
    for (const file of different) assert.match(file, /^performer-a\/(patterns|persona)\//);
    const without = files => Object.entries(files).find(([file]) => file.startsWith('performer-a/persona/'))[1].replace(/uses:\n  required:\n    - \S+\n/, '');
    assert.equal(without(one), without(two));
    for (const files of [one, two]) assert.ok(!Object.keys(files).some(file => file.startsWith('performer-b/patterns/')));
  }
});
test('the frozen slice is what the scenes give today, and the program names its hash', () => {
  const sha256 = data => createHash('sha256').update(data).digest('hex');
  const files = slice();
  const list = readFileSync(join(here, 'slice-1', 'SHA256SUMS'), 'utf8');
  for (const [file, text] of Object.entries(files)) assert.equal(readFileSync(join(here, 'slice-1', file), 'utf8'), text, file);
  const wanted = [...Object.entries(files).map(([file, text]) => `${sha256(text)}  promptbook-delivery/slice-1/${file}`), ...FROZEN_BESIDE.map(file => `${sha256(readFileSync(join(here, '..', file)))}  ${file}`)];
  assert.deepEqual(list.trim().split('\n').sort(), wanted.sort());
  assert.ok(readFileSync(join(here, 'run-slice.mjs'), 'utf8').includes(`FROZEN = '${sha256(list)}'`));
  assert.ok(readFileSync(join(here, 'start-slice.ps1'), 'utf8').includes(`PROGRAM_SHA = '${sha256(readFileSync(join(here, 'run-slice.mjs')))}'`));
  assert.deepEqual(JSON.parse(files['slice.json']).map(entry => entry.names['performer-a']), ['Jules', 'Jules', 'Kim', 'Kim']);
});
