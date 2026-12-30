import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPlaying, roleOf } from './accepted.ts';
import { readAuthorization, readPlaying, readWriting, roleIn, Stop } from './authorization.ts';
import { authorization, folder, sha256, unit } from './fixture.ts';
import { added, assignments, cast, persona, playingAuthorization, playingStage } from './playing-fixture.ts';
import { writingAuthorization } from './writing-fixture.ts';

const pins = { pin: 'a'.repeat(40), harness: 'b'.repeat(40) };
const good = playingAuthorization(pins);
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const refused = (text: string, words: RegExp) => assert.throws(() => readPlaying(text), stops(words));
const swap = (from: string | RegExp, to: string) => { const text = good.replace(from, to); assert.notEqual(text, good, `nothing to change: ${from}`); return text; };
const parts = (more: Partial<typeof cast>) => playingAuthorization({ ...pins, cast: { ...cast, ...more } });

test('a complete authorization of a play is read as it stands', () => {
  const { session } = readPlaying(good);
  assert.deepEqual([session.model, session.effort, session.program, session.version, session.minutes, session.turns, session.reserve], ['claude-opus-5-6', 'medium', 'Claude Code', '2.1.358', 60, 3, 1]);
  assert.deepEqual(session.director, { instructions: null, message: cast.director.map(path => ({ path, sha256: sha256(added[path]) })) });
  assert.deepEqual(session.performer.message.map(({ path }) => path), cast.performer);
});

test('the three kinds of session are told apart, and none is taken for another', () => {
  assert.deepEqual([good, authorization(pins), writingAuthorization(pins)].map(roleIn), ['playing', 'reading', 'writing']);
  refused(authorization(pins), /is no playing/);
  assert.throws(() => readAuthorization(good), stops(/only.*reading/));
  assert.throws(() => readWriting(good), stops(/is no writing/));
});

test('every field that is missing or unknown stops it', () => {
  for (const field of ['model', 'effort', 'program', 'tools', 'minutes', 'turns']) refused(swap(new RegExp(`^    ${field}: .*\\n`, 'm'), ''), new RegExp(`${field} is missing`));
  refused(swap(/    performer:\n(      .*\n)+/, ''), /performer is missing/);
  refused(swap(/      instructions: null\n/, ''), /the director: instructions is missing/);
  refused(swap('    turns: 3\n', '    turns: 3\n    curtain: early\n'), /curtain is unknown/);
});

test('how often it goes round is a whole number, and there is no tool', () => {
  for (const turns of ['0', '1.5', '21', 'many']) refused(swap('turns: 3', `turns: ${turns}`), /turns is no whole number from 1 to 20/);
  assert.equal(readPlaying(swap('turns: 3', 'turns: 20')).session.turns, 20);
  refused(swap('tools: []', 'tools: [Read]'), /a play has no tool/);
});

test('each part has exactly one page of its own that tells it what to do, first or last', () => {
  refused(parts({ director: [persona] }), /the director needs exactly one .*director-<name>\.md/);
  refused(parts({ performer: [persona] }), /the performer needs exactly one .*performer-<name>\.md/);
  refused(parts({ director: [assignments.director, `${folder}/director-second.md`, persona] }), /exactly one/);
  refused(parts({ performer: [persona, assignments.performer, `${unit}/playhouse.md`] }), /first or last/);
  refused(parts({ performer: [assignments.performer] }), /the performer has nothing to play/);
  assert.equal(readPlaying(parts({ director: [assignments.director] })).session.director.message.length, 1, 'a Director may invent without the page');
});

test('neither gets what the other is told, nor anything else that is not for them', () => {
  refused(parts({ performer: [persona, assignments.director, assignments.performer] }), /director-harbour\.md must not reach the performer/);
  refused(parts({ director: [assignments.director, assignments.performer] }), /performer-harbour\.md must not reach the director/);
  for (const path of [`${folder}/reading-danish.md`, `${folder}/README.md`, `${folder}/authorizations/auth-001.md`, `${unit}/sourcebook.md`, `${unit}/rehearsals/one.md`, 'playhouses/grimm/playhouse.md', 'patterns/language/engine.md']) {
    refused(parts({ performer: [persona, path, assignments.performer] }), /must not reach the performer/);
  }
});

test('an opening text in place of the program\'s own words lies in the commission', () => {
  const text = swap('instructions: null', `instructions:\n        path: ${folder}/director-opening.md\n        sha256: "${'c'.repeat(64)}"`);
  assert.deepEqual(readPlaying(text).session.director.instructions, { path: `${folder}/director-opening.md`, sha256: 'c'.repeat(64) });
  refused(text.replace('director-opening.md', 'director.md'), /no opening text/);
});

test('an accepted play is found with the files of both, and a changed one stops it', t => {
  const github = playingStage(t);
  github.authorizePlaying();
  const asked = { clone: github.clone, unit, id: 'auth-006', runner: github.runner };
  assert.equal(roleOf(asked), 'playing');
  const { parts: { director, performer } } = findPlaying(asked);
  assert.deepEqual([director, performer].map(({ files }) => files.map(({ path }) => path)), [cast.director, cast.performer]);
  github.put({ [persona]: 'changed\n' });
  assert.throws(() => findPlaying(asked), stops(/lamplighter\.md has changed/));
});
