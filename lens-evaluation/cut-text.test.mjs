import assert from 'node:assert/strict';
import test from 'node:test';
import { cut } from './cut-text.mjs';

const sentence = (n, size = 10) => `Satz${n} ${'wort '.repeat(size - 2)}ende.`;
const text = (sentences, size) => Array.from({ length: sentences }, (_, i) => sentence(i + 1, size)).join(' ');
const count = value => value.match(/\p{L}+\d*/gu).length;

test('a text of 1,200 words stays whole', () => {
  const result = cut(text(120));
  assert.equal(result.words, 1200);
  assert.equal(result.text.trim(), text(120));
});

test('a longer text keeps 700 and 500 words when the sentences fit', () => {
  const result = cut(text(121));
  assert.deepEqual([result.words, result.first, result.last], [1210, 700, 500]);
  assert.match(result.text, /ende\.\n\n\[…\]\n\nSatz72 /);
});

test('both parts hold only full sentences and never more than 700 and 500 words', () => {
  const result = cut(text(100, 17));
  assert.deepEqual([result.first, result.last], [697, 493]);
  const [head, tail] = result.text.trim().split('\n\n[…]\n\n');
  assert.ok(head.endsWith('ende.') && tail.startsWith('Satz'));
});

test('a sentence can end with speech in German, Danish and French marks', () => {
  for (const [open, close] of [['„', '“'], ['»', '«'], ['«', '»'], ['"', '"']]) {
    const speech = Array.from({ length: 130 }, () => `${open}Ja ${'og '.repeat(8)}nej!${close}`).join(' ');
    const result = cut(speech);
    assert.deepEqual([result.first, result.last], [700, 500]);
    const [head, tail] = result.text.trim().split('\n\n[…]\n\n');
    assert.ok(head.endsWith(`nej!${close}`) && tail.startsWith(`${open}Ja`));
  }
});

test('a text without a sentence end in reach stops, and so does one that was cut before', () => {
  assert.throws(() => cut('wort '.repeat(1300)), /no full sentence/);
  assert.throws(() => cut('Eins. […] Zwei.'), /already/);
});

test('line ends and a byte order mark make no difference', () => {
  assert.equal(cut(`\uFEFF${text(121).replaceAll('. ', '.\r\n')}`).words, 1210);
});
