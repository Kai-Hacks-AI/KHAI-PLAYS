import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addressed, gathered } from './addressed.ts';

const cast = ['Nan', 'Abel Strand', 'The Place'];
const heard = (text: string) => { const found = addressed(text, cast); return found && [...found]; };

test('each hears what is under their name, in its order and without the line that calls them', () => {
  assert.deepEqual(heard('To Nan:\n\nIt snows.\n\nIt is late.\n\nTo Abel Strand:\nSomebody stops.\n\nTo Nan:\n\nA window opens.'), [['Nan', 'It snows.\n\nIt is late.\n\nA window opens.'], ['Abel Strand', 'Somebody stops.']]);
  assert.deepEqual(heard('To The Place, Nan:\n\nIt snows.'), [['Nan', 'It snows.'], ['The Place', 'It snows.']]);
});

test('the ways in which a model writes such a line are understood', () => {
  for (const line of ['**To Nan:**', '## To Nan:', 'to nan:', '*To Nan*:', 'To Nan and Abel Strand:']) assert.equal(heard(`${line}\nIt snows.`)?.[0][1], 'It snows.', line);
  assert.deepEqual(heard('To Nan: It snows.\nMore.'), [['Nan', 'It snows.\nMore.']]);
});

test('what stands before the first name goes to nobody', () => {
  assert.deepEqual(heard('I hold Abel back for now.\n\nTo Nan:\n\nIt snows.'), [['Nan', 'It snows.']]);
});

test('no name, an unknown one or no words: nobody hears anything', () => {
  for (const text of ['It snows.', 'To Nan:\n\n', 'To Nan:\nIt snows.\n\nTo Abel:\nA secret.', 'To Nan:\nIt snows.\n\nTo Nan, Somebody:\nA secret.', 'To Nan:\nIt snows.\nTo Abel Strnd: a secret', '']) assert.equal(heard(text), null, text);
  assert.deepEqual(heard('To Nan:\nA voice.\nTo be honest: it is cold.'), [['Nan', 'A voice.\nTo be honest: it is cold.']], 'an ordinary sentence calls nobody');
});

test('the Director hears each answer under the name of who gave it', () => {
  assert.equal(gathered([['Nan', 'No.\n'], ['Abel Strand', 'Perhaps.']]), 'From Nan:\n\nNo.\n\nFrom Abel Strand:\n\nPerhaps.');
});
