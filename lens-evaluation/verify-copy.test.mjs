import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cut } from './cut-text.mjs';
import { compare, plain, traces, verify } from './verify-copy.mjs';

const sentence = n => `Der ${n}te Bote lief über die Brücke und trug den Brief Nummer ${n} zum Müller.`;
const story = (from, to) => Array.from({ length: to - from }, (_, k) => sentence(from + k)).join(' ');

test('an exact copy of a short text has no difference', () => {
  const text = story(1, 20);
  const page = `<html><body><h1>Der Titel</h1><p>Von einem Verfasser.</p><p>${text.replace('Brücke', 'Brü&shy;cke')}</p><p>Anmerkungen der Ausgabe folgen hier.</p></body></html>`;
  const result = verify(text, `${text}\n`, page);
  assert.equal(result.cut_is_right, true);
  assert.equal(result.against_source.length, 1);
  assert.equal(result.against_source[0].only_in_copy, 0);
  assert.equal(result.against_source[0].only_in_source, 0);
});

test('a changed, a missing and an added word are found, with their places and without the words', () => {
  const words = story(1, 20).split(' ');
  const changed = [...words];
  changed[30] = 'Graben';
  assert.deepEqual(compare(changed.join(' '), words.join(' ')).places, [{ word: 31, count: 1 }]);
  const missing = words.toSpliced(40, 2);
  const lost = compare(missing.join(' '), words.join(' '));
  assert.equal(lost.only_in_copy, 0);
  assert.deepEqual(lost.skipped, [{ after_word: 40, count: 2 }]);
  const added = compare(words.toSpliced(50, 0, 'plötzlich').join(' '), words.join(' '));
  assert.deepEqual(added.places, [{ word: 51, count: 1 }]);
  assert.doesNotMatch(JSON.stringify([lost, added, compare(changed.join(' '), words.join(' '))]), /Graben|plötzlich|Bote/);
});

test('a modernised spelling counts as a difference', () => {
  const old = `${story(1, 6)} Da that er die Thür auf. ${story(6, 12)}`;
  assert.equal(compare(old.replace('that', 'tat').replace('Thür', 'Tür'), old).only_in_copy, 2);
});

test('a long text is compared at its beginning and its end', () => {
  const text = story(1, 200);
  const made = cut(text);
  const result = verify(text, made.text, text);
  assert.equal(result.cut_is_right, true);
  assert.equal(result.against_source.length, 2);
  for (const part of result.against_source) assert.equal(part.only_in_copy + part.only_in_source, 0);
  assert.equal(verify(text, made.text.replace('Bote', 'Knecht'), text).cut_is_right, false);
});

test('page numbers and word breaks of the source are no difference', () => {
  const page = `<div><p>Der Bote lief über die <span class="PageNumber">[157]</span>Brücke und trug den Brief zum alten Mül-\nler am Bach hinauf.</p></div>`;
  assert.equal(plain(page).includes('157'), false);
  const result = compare('Der Bote lief über die Brücke und trug den Brief zum alten Müller am Bach hinauf.', plain(page));
  assert.equal(result.only_in_copy + result.only_in_source, 0);
});

test('a copy of another text matches nothing', () => {
  const other = compare('Es war einmal ein Schneider, der saß am Fenster und nähte.', story(1, 20));
  assert.equal(other.same, 0);
});

test('left-overs of the print are counted', () => {
  assert.deepEqual(traces('Der Mül-\nler\n157\nkam.[1] &amp; ging\u00AD'), { hyphen_at_line_end: 1, soft_hyphen: 1, line_with_only_a_number: 1, note_mark: 1, markup: 1, broken_letter: 0 });
});

test('a wrong first or last word is found', () => {
  const words = story(1, 20).split(' ');
  const result = compare(['Ein', ...words.slice(1, -1), 'Bäcker'].join(' '), `Ein Titel. ${words.join(' ')} Ein Bäcker folgt.`);
  assert.equal(result.only_in_copy, 2);
  assert.deepEqual(result.places.map(place => place.word), [1, words.length]);
});
