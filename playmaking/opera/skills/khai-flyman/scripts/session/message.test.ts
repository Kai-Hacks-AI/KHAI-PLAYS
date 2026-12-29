import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Stop } from './authorization.ts';
import { folder, page, sha256, texts, unit } from './fixture.ts';
import { layOut } from './message.ts';

const files = (all: Record<string, string | Buffer>) => ({ commissionFolder: folder, files: Object.entries(all).map(([path, text]) => ({ path, sha256: sha256(text), bytes: Buffer.from(text) })) });
const refused = (all: Record<string, string | Buffer>, words: RegExp) => assert.throws(() => layOut(files(all)), (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));
const question = `${folder}/reading-danish.md`;

test('the message is the question and the texts in their order, each under its title, and nothing of our folders', () => {
  const message = layOut(files(texts));
  assert.equal(message.text, `Læs teksterne. Skriv, hvad der ikke er dansk.

# Et hus

Huset taler selv.

## Owner

Huset er åbent til søndag.

# Selskabet

Her er et selskab.

# Fortæller

## Has

Man må begynde, før alle har sat sig.
`);
  assert.equal(message.sha256, sha256(message.text));
  assert.equal(message.characters, [...message.text].length);
  assert.doesNotMatch(message.text, /playhouses\/|owner:|---/);
});

test('the same files give the same message, byte for byte, and another order gives another', () => {
  assert.deepEqual(layOut(files(texts)), layOut(files(texts)));
  const turned = Object.fromEntries(Object.entries(texts).reverse());
  assert.notEqual(layOut(files(turned)).text, layOut(files(texts)).text);
  assert.ok(layOut(files(turned)).text.endsWith('Læs teksterne. Skriv, hvad der ikke er dansk.\n'));
});

test('a text without a title or without words, and bytes that are no clean text, are refused', () => {
  refused({ [question]: texts[question], [`${unit}/playhouse.md`]: 'No front matter.\n' }, /playhouse\.md.*front matter/);
  refused({ [question]: texts[question], [`${unit}/playhouse.md`]: '---\nlanguage: da\n---\n\nWords.\n' }, /playhouse\.md.*title/);
  refused({ [question]: page('Instruks', ''), [`${unit}/playhouse.md`]: texts[`${unit}/playhouse.md`] }, /reading-danish\.md.*empty/);
  for (const bytes of [Buffer.from([0xff, 0xfe, 0x41]), Buffer.from('\uFEFF---\ntitle: x\n---\n\nx\n'), Buffer.from('---\r\ntitle: x\r\n---\r\n\r\nx\r\n'), Buffer.from('---\ntitle: x\n---\n\nx\0\n')]) refused({ [question]: texts[question], [`${unit}/playhouse.md`]: bytes }, /playhouse\.md/);
});
