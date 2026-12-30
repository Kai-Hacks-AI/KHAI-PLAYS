import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused } from './envelope.ts';
import { expectLetterWords, expectRecordWords, plainText } from './text.ts';

const said = (judge: () => unknown): string | undefined => {
  try { judge(); } catch (error) {
    assert.ok(error instanceof Refused);
    return error.message;
  }
};

test('a text is plain, and every machine shows it alike', () => {
  const problem = (bytes: string | number[]) => said(() => plainText(Buffer.from(bytes as string)));
  assert.equal(problem('Jeg så det.\n\tDu også.\n'), undefined);
  for (const [bytes, why] of [['a\r\n', /Windows/], ['\ufeffa\n', /hidden/], ['a\u202eb\n', /hidden/], ['a', /no end/], [[0xff, 0xfe, 0x0a], /UTF-8/], [`${'x'.repeat(16384)}\n`, /larger/]] as [string | number[], RegExp][]) {
    assert.match(problem(bytes) ?? 'passed', why);
  }
});

test('no letter points at a pull request, and ordinary words pass', () => {
  const problem = (body: string) => said(() => expectLetterWords(body, () => false));
  for (const body of [
    'See https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/579.', 'raw.githubusercontent.com/Kai-Hacks-AI/KHAI-PLAYS/main/README.md',
    'See https://github.com/Kai-Hacks-AI/KHAI%2DPLAYS/pull/579.', 'See https://github.com/Kai-Hacks-AI/KHAI%2525252DPLAYS/pull/579.', 'See https://example.org/?to=https%3A%2F%2Fgithub.com%2FKai-Hacks-AI%2FKHAI-PLAYS.', 'github.com/Kai-Hacks-AI/KHAI&#45;PLAYS',
    'It is in #579.', 'It is in &#35;579.', 'It is in GH-579.', 'It is in PR 7.', 'It is in pull request #7.', 'It is in issue #7.', 'It is in ../pull/579.', 'See /actions/runs/123456.', 'Look at 4614441a.', 'Run check.js.', 'Run start.sh.', `Look at ${'ab12'.repeat(10)}.`,
    'On rehearsal/patterns/andersen now.', 'On workshop/a/b/c now.', 'On rigging/post now.', 'On rehearsal/foo now.', 'On workshop/cloud/foo now.', 'On claude/project-thread-abc now.', 'On queue/communication now.', 'On queue/commission now.', 'On origin/repertoire now.',
    'Read patterns/language/play.md.', 'Read delivery/check.mjs.', 'Read delivery/foo.sha256.', 'Read README.md.', 'Read units.json.', '[here](../../../delivery/README.md)', '[here](28-impresario-2.md)', '[here]\n\n[here]: ../x',
  ]) assert.match(problem(body) ?? 'passed', /^It (?:names|links)/, body);
  for (const body of [
    'The Andersen lens has opened, and plays/ has a new neighbour.', 'In 1845, on page 9350, with 1234567 or 12345678 words.', 'The facade was defaced.', 'Item #1 is ready, and #12 too.', 'The colour is #123456.', 'It is 123e4567-e89b-12d3-a456-426614174000.', 'Node.js counts 3 issues.',
    'See https://de.wikipedia.org/wiki/Knud_%28K%C3%B6nig%29#1234 and https://github.com/Kai-Hacks-AI/KAAL/pull/5.', 'See https://andersen.sdu.dk/liv/index.html#1845 and [the map](https://example.org/a1b2c3d4).', 'In the workshop/rehearsal of today.', 'Tea &#38; rum.', 'As I wrote in 0b9f4a2c-1111-4222-8333-444455556666.',
  ]) assert.equal(problem(body), undefined, body);
});

test('digits alone are a commit only if this repository has one', () => {
  const problem = (body: string) => said(() => expectLetterWords(body, digits => digits === '1234567'));
  assert.match(problem('Look at 1234567.') ?? 'passed', /names a commit/);
  assert.equal(problem('Look at 1234568.'), undefined);
});

test('a record names the commit of the work, and never a pull request', () => {
  const problem = (body: string) => said(() => expectRecordWords(body));
  const home = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS';
  for (const good of ['It lies at 9c44c4c04b19f77e59f7d4498ab938a6deb1a755.', 'It lies at 9c44c4c, in plays/songs/cook.md.', `See ${home}/commit/9c44c4c.`,
    `The Owner decided it in ${home}/issues/581#issuecomment-8163264340.`, 'See https://github.com/nodejs/node/pull/12345.', 'It serves company/1610.', 'It went through a pull request.']) assert.equal(problem(good), undefined, good);
  for (const bad of ['It is in #579.', 'It is in PR 7.', 'It is in pull request #7.', 'It is in GH-579.', `See ${home}/pull/579.`, `See ${home}/%70ull/579/files.`, 'See ../pull/579.', 'It is in &#35;579.']) assert.match(problem(bad) ?? 'passed', /names a pull request/, bad);
});
