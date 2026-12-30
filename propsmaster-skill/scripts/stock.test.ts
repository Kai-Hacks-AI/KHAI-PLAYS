import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { doubles, find, leadsNowhere, list, readStock, whoNames } from './stock.ts';

type Lines = Record<string, string>;
const file = (lines: Lines, body = 'It stands here.') => `---\n${Object.entries(lines).map(([name, value]) => `${name}: ${value}`).join('\n')}\n---\n\n${body}\n`;
const LAMP = 'Black iron, one pane replaced by oiled paper. When it burns there is still a boat. When it is out it means nothing, and that is what worries people.';
const place = (title: string) => file({ title, type: 'place', language: 'en' });

function stockOf(files: Record<string, string>, work: (root: string) => void) {
  const root = mkdtempSync(join(tmpdir(), 'stock-'));
  try {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    work(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('the list holds finished texts by type, and says what a file does not say', () => stockOf({
  'playhouses/bac/playhouse.md': place('Le Bac'),
  'playhouses/bac/pieces/lamp.md': file({ title: 'The lamp', type: 'piece', owner: 'playhouses/bac/playhouse.md' }, LAMP),
  'playhouses/bac/SOURCEBOOK.md': '# No type, no stock\n',
  'playhouses/bac/commissions/one/text-lamp.md': file({ title: 'The lamp', type: 'piece' }, LAMP),
  'node_modules/some/lamp.md': file({ title: 'The lamp', type: 'piece' }, LAMP),
}, root => {
  const stock = readStock(root);
  assert.deepEqual(stock.map(({ path }) => path), ['playhouses/bac/pieces/lamp.md', 'playhouses/bac/playhouse.md']);
  assert.deepEqual(list(stock), [
    'piece “The lamp”, language unknown, owner playhouses/bac/playhouse.md, at playhouses/bac/pieces/lamp.md. It has no number of its own.',
    'place “Le Bac”, in en, owner by its folder playhouses/bac, at playhouses/bac/playhouse.md. It has no number of its own.',
  ]);
}));

test('a double is found by its number, its name or its prose, and each pair is named once', () => stockOf({
  'playhouses/bac/pieces/lamp.md': file({ title: 'The lamp', type: 'piece', guid: 'g-1' }, LAMP),
  'playhouses/loft/pieces/lamp.md': file({ title: 'The lamp', type: 'piece', guid: 'g-1' }, `${LAMP} From the loft it looks like a well.`),
  'plays/crossing/pieces/lantern.md': file({ title: 'A lantern', type: 'piece' }, LAMP),
  'plays/crossing/plots/the-lamp.md': file({ title: 'The lamp', type: 'plot' }, 'Two people want the light, and one of them wants it out.'),
}, root => assert.deepEqual(doubles(readStock(root)), [
  'playhouses/bac/pieces/lamp.md and playhouses/loft/pieces/lamp.md have the same number, the same type and title, nearly the same prose.',
  'playhouses/bac/pieces/lamp.md and plays/crossing/pieces/lantern.md have the same prose.',
  'playhouses/loft/pieces/lamp.md and plays/crossing/pieces/lantern.md have nearly the same prose.',
])));

test('two short texts of the same kind that only share a few words are no doubles', () => stockOf({
  'a/one.md': file({ title: 'One', type: 'piece' }, 'A key that opens nothing, and a boy who shows it to everybody who asks.'),
  'a/two.md': file({ title: 'Two', type: 'piece' }, 'A key that opens the back door, and a woman who shows it to nobody.'),
}, root => assert.deepEqual(doubles(readStock(root)), [])));

test('finding takes whole words in any language, without regard to capitals, and names what was found where', () => stockOf({
  'playhouses/bac/company/process/bonnet.md': file({ title: 'Le bonnet', type: 'process', language: 'fr' }, 'Qui le met a la Parole, et les autres se taisent.'),
  'plays/salt/plots/weight.md': file({ title: 'The weight', type: 'plot', language: 'en' }, 'She takes the speaking part, and paroles are given.'),
}, root => {
  assert.deepEqual(find(readStock(root), ['parole', 'taisent', 'woord']), ['process “Le bonnet”, in fr, at playhouses/bac/company/process/bonnet.md: parole, taisent']);
  assert.deepEqual(find(readStock(root), ['woord']), ['Nothing in 2 files holds woord.']);
}));

test('letters with accents count as letters', () => stockOf({
  'a/one.md': file({ title: 'Éclusier', type: 'persona' }, 'L’eau monte. Smørrebrød.'),
}, root => {
  assert.equal(find(readStock(root), ['éclusier', 'smørrebrød']).length, 1);
  assert.deepEqual(find(readStock(root), ['clusier']), ['Nothing in 1 file holds clusier.']);
}));

test('whatever leads nowhere is named, in the technical lines, in links and in addresses in the prose', () => stockOf({
  'playhouses/bac/playhouse.md': place('Le Bac'),
  'playhouses/bac/pieces/lamp.md': file({ title: 'The lamp', type: 'piece', owner: 'playhouses/bac/house.md' }, `[The house](../playhouse.md#door), [nobody](../personas/nobody.md), [elsewhere](https://example.org/gone.md).`),
  'plays/crossing/play.md': file({ title: 'The crossing', type: 'play' }, 'Borrows `playhouses/loft/pieces/lamp.md` and `playhouses/bac/pieces/lamp.md`. It would be `drawer/lamp.md` in a folder that we never had, or `../drawer/lamp.md`.'),
}, root => assert.deepEqual(leadsNowhere(root), [
  'playhouses/bac/pieces/lamp.md names playhouses/bac/house.md as its owner, and nothing is there.',
  'playhouses/bac/pieces/lamp.md leads to playhouses/bac/personas/nobody.md, and nothing is there.',
  'plays/crossing/play.md leads to playhouses/loft/pieces/lamp.md, and nothing is there.',
])));

test('before a thing is moved, everybody who names it is named', () => stockOf({
  'playhouses/bac/playhouse.md': place('Le Bac'),
  'playhouses/bac/pieces/lamp.md': file({ title: 'The lamp', type: 'piece', owner: 'playhouses/bac/playhouse.md' }, LAMP),
  'plays/crossing/play.md': file({ title: 'The crossing', type: 'play' }, 'Borrows [it](../../playhouses/bac/pieces/lamp.md) and `playhouses/bac/pieces/lamp.md`.'),
  'performances/crossing/first-night.md': file({ title: 'First night' }, 'On stage: `playhouses/bac/pieces/lamp.md`.'),
}, root => {
  assert.deepEqual(whoNames(root, 'playhouses/bac/pieces/lamp.md'), [
    'performances/crossing/first-night.md leads to it. It is a record of what was, and stays as it is.',
    'plays/crossing/play.md leads to it.',
  ]);
  assert.deepEqual(whoNames(root, 'playhouses/bac/playhouse.md'), ['playhouses/bac/pieces/lamp.md names it as its owner.']);
  assert.deepEqual(whoNames(root, 'plays/crossing/play.md'), ['Nobody names plays/crossing/play.md.']);
}));

test('a captured Performance that leads nowhere is reported as something that stays', () => stockOf({
  'playhouses/bac/playhouse.md': place('Le Bac'),
  'performances/crossing/first-night.md': file({ title: 'First night' }, 'On stage: `playhouses/loft/pieces/lamp.md`.'),
}, root => assert.deepEqual(leadsNowhere(root), [
  'performances/crossing/first-night.md leads to playhouses/loft/pieces/lamp.md, and nothing is there. It is a record of what was, and stays as it is.',
])));

test('a file whose technical lines cannot be read stops the work and is named', () => stockOf({
  'a/one.md': '---\ntitle: [\n---\n\nText.\n',
}, root => assert.throws(() => readStock(root), /a\/one\.md/)));

test('the command answers in sentences, and changes nothing', () => stockOf({ 'a/one.md': file({ title: 'One', type: 'piece' }, LAMP) }, root => {
  const run = (...words: string[]) => execFileSync(process.execPath, [fileURLToPath(new URL('./stock.ts', import.meta.url)), root, ...words], { encoding: 'utf8' });
  assert.match(run('list'), /^piece “One”/);
  assert.equal(run('doubles'), 'Nothing stands twice.\n');
  assert.equal(run('leads-nowhere'), 'Everything leads somewhere.\n');
  assert.match(run('find', 'boat'), /: boat\n$/);
  assert.throws(() => execFileSync(process.execPath, [fileURLToPath(new URL('./stock.ts', import.meta.url)), root, 'move'], { stdio: 'pipe' }), /list, doubles, leads-nowhere, who-names/);
}));
