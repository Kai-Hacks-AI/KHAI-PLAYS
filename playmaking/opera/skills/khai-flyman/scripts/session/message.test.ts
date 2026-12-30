import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Stop } from './authorization.ts';
import { folder, opening, page, sha256, texts, unit } from './fixture.ts';
import { layOut, passagesOf } from './message.ts';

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

test('a text of a commission that serves a Skill keeps its title', () => {
  const place = 'playmaking/opera/skills/khai-director/commissions/try-a-file';
  const { text } = layOut({ ...files({ [`${place}/text-hettie.md`]: page('Hettie', '## Tell\n\nHer ear.'), [`${place}/reading-letter.md`]: page('The letter', 'Try her.') }), commissionFolder: place });
  assert.equal(text, '# Hettie\n\n## Tell\n\nHer ear.\n\nTry her.\n');
});

test('the opening text is what stands below its front matter, and it is no part of the message', () => {
  assert.equal(layOut(files(texts)).opening, null);
  const message = layOut({ ...files(texts), opening: { path: opening[0], sha256: '', bytes: Buffer.from(opening[1]) } });
  assert.equal(message.opening, 'You are a reader. Answer in a letter.');
  assert.equal(message.text, layOut(files(texts)).text);
  assert.throws(() => layOut({ ...files(texts), opening: { path: opening[0], sha256: '', bytes: Buffer.from('---\ntitle: x\n---\n\n') } }), /critic-opening\.md.*empty/);
});

const long = (sign: string, count: number) => `${Array.from({ length: count }, (_, at) => `${sign}${at}`).join(' ')}.`;

test('passages are cut at sentences, long enough to be judged alone, and no word is lost or changed', () => {
  const body = `## A\n\n${long('A', 30)} ${long('B', 30)} Kort.\n\n${long('C', 50)}\n\n## B\n\nKun lidt.\n\n- [Et navn](x.md), en ting\n- **To**`;
  const found = passagesOf(body, 'da');
  assert.deepEqual(found, [`${long('A', 30)} ${long('B', 30)}`, `Kort.\n\n${long('C', 50)}`, 'Kun lidt.\n\nEt navn, en ting\n**To**']);
  assert.deepEqual(passagesOf(`${long('A', 60)} ${long('B', 10)}`, 'da'), [`${long('A', 60)} ${long('B', 10)}`], 'a short end joins what stands before it');
  assert.equal(passagesOf(`${long('A', 50)} ${long('B', 50)}`, 'da').length, 2);
  assert.equal(passagesOf(`${long('A', 49)} ${long('B', 99)}`, 'da').length, 1);
  assert.equal(passagesOf(`${long('A', 50)} ${long('B', 49)}`, 'da').length, 1);
});

test('in passages the question comes first, then every text in numbered pieces in an order of its own', () => {
  const asked = { ...texts, [question]: page('Instruks', 'You get 4 short texts, numbered.') };
  const arranged = (id: string, all = asked) => layOut({ ...files(all), authorization: { id, session: { layout: 'passages' } } });
  const { text } = arranged('auth-004');
  const [head, list] = text.split(/\n\n(?=\[)/);
  assert.equal(head, 'You get 4 short texts, numbered.');
  const pieces = JSON.parse(list) as { n: number; text: string }[];
  assert.deepEqual(pieces.map(({ n }) => n), [1, 2, 3, 4]);
  assert.deepEqual(pieces.map(piece => piece.text).sort(), ['Huset taler selv.', 'Huset er åbent til søndag.', 'Her er et selskab.', 'Man må begynde, før alle har sat sig.'].sort());
  assert.equal(arranged('auth-004').text, text);
  assert.notEqual(arranged('auth-005').text, text);
});

test('a question that speaks of another number of passages is refused', () => {
  const arranged = (words: string) => layOut({ ...files({ ...texts, [question]: page('Instruks', words) }), authorization: { id: 'auth-004', session: { layout: 'passages' } } });
  assert.throws(() => arranged('You get 64 short texts.'), /4 passages/);
  assert.throws(() => arranged('You get some texts.\n\n4'), /4 passages/);
  assert.equal(arranged('You get 4 short texts.').text.startsWith('You get 4'), true);
});

test('a text without a title or without words, and bytes that are no clean text, are refused', () => {
  refused({ [question]: texts[question], [`${unit}/playhouse.md`]: 'No front matter.\n' }, /playhouse\.md.*front matter/);
  refused({ [question]: texts[question], [`${unit}/playhouse.md`]: '---\nlanguage: da\n---\n\nWords.\n' }, /playhouse\.md.*title/);
  refused({ [question]: page('Instruks', ''), [`${unit}/playhouse.md`]: texts[`${unit}/playhouse.md`] }, /reading-danish\.md.*empty/);
  for (const bytes of [Buffer.from([0xff, 0xfe, 0x41]), Buffer.from('\uFEFF---\ntitle: x\n---\n\nx\n'), Buffer.from('---\r\ntitle: x\r\n---\r\n\r\nx\r\n'), Buffer.from('---\ntitle: x\n---\n\nx\0\n')]) refused({ [question]: texts[question], [`${unit}/playhouse.md`]: bytes }, /playhouse\.md/);
});

test('a reading copy from the commission arrives as the text itself would, whole and in passages', () => {
  const place = page('Et hus', 'Huset taler selv.').replace('---\n\n', 'voice: Som en vært.\n---\n\n');
  const there = { [question]: page('Instruks', 'You get 2 short texts.'), [`${unit}/playhouse.md`]: place };
  const copied = { [question]: there[question], [`${folder}/text-house.md`]: place };
  assert.match(layOut(files(there)).text, /# Et hus\n\nSom en vært\./);
  assert.equal(layOut(files(copied)).text, layOut(files(there)).text);
  const authorization = { id: 'auth-004', session: { layout: 'passages' as const } };
  assert.equal(layOut({ ...files(copied), authorization }).text, layOut({ ...files(there), authorization }).text);
  refused({ [question]: texts[question], [`${folder}/text-house.md`]: '---\nlanguage: da\n---\n\nWords.\n' }, /text-house\.md.*title/);
});
