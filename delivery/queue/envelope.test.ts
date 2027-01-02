import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isId, isSafeName, isTime, newId, read, Refused, slug, write, type Envelope } from './envelope.ts';

const id = '36f88860-5df2-4906-b85c-9a6a5082f339';
const other = '97eb0570-d50e-4254-8795-c14a81f337a1';
const letter: Envelope = { id, from: 'intendant', to: ['impresario', 'owner'], sent: '2026-12-29T08:05:25Z',
  subject: 'both houses, "in parallel": and # the \\ relay', wants: 'say yes or no', answers: [other], carried: 'impresario' };
const page = `---
id: ${id}
from: intendant
to: [impresario, owner]
sent: 2026-12-29T08:05:25Z
subject: "both houses, \\"in parallel\\": and # the \\\\ relay"
wants: "say yes or no"
answers: [${other}]
carried: impresario
---

Both houses go on.
`;
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

test('what is written is read again, sign for sign', () => {
  assert.equal(write('letter', letter, 'Both houses go on.\n'), page);
  assert.deepEqual(read('letter', page), { envelope: letter, body: 'Both houses go on.\n' });
});

test('there is one way to write an envelope, and nothing is repaired in silence', () => {
  const change = (from: string, to: string) => { assert.ok(page.includes(from), from); return page.replace(from, () => to); };
  for (const [text, why] of [
    ['Both houses go on.\n', /begins with/],
    [change('\n---\n\n', '\n\n'), /no end/],
    [change('---\n\nBoth', '---\nBoth'), /empty line/],
    [change('Both houses go on.\n', ''), /says nothing/],
    [change('Both houses go on.', '\n\nBoth houses go on.'), /one empty line/],
    [change('from: intendant\nto: [impresario, owner]', 'to: [impresario, owner]\nfrom: intendant'), /order/],
    [change('wants: ', 'wishes: '), /no field "wishes"/],
    [change('wants: "say yes or no"', 'wants: say yes or no'), /quotation marks/],
    [change('wants: "say yes or no"', 'wants:  "say yes or no"'), /wants/],
    [change('wants: "say yes or no"', 'wants: "say yes or no" '), /wants/],
    [change('wants: "say yes or no"', 'wants: "say \\u0079es"'), /wants/],
    [change('wants: "say yes or no"', 'wants: ""'), /wants/],
    [change('wants: "say yes or no"', 'wants: " say"'), /wants/],
    [change('carried: impresario', 'carried: impresario\ncarried: critic'), /twice/],
    [change('from: intendant\n', ''), /"from" is missing/],
    [change('from: intendant', 'from: Intendant'), /no seat "Intendant"/],
    [change('from: intendant', 'from: somebody'), /no seat "somebody"/],
    [change('carried: impresario', 'carried: owner'), /no seat "owner"/],
    [change('[impresario, owner]', '[impresario, impresario]'), /twice/],
    [change('[impresario, owner]', '[impresario,owner]'), /to/],
    [change('[impresario, owner]', 'impresario'), /square brackets/],
    [change('[impresario, owner]', '[]'), /to/],
    [change('2026-12-29T08:05:25Z', '2026-12-29T09:05:25+01:00'), /UTC/],
    [change('2026-12-29T08:05:25Z', '2026-02-30T08:05:25Z'), /UTC/],
    [change(id, id.toUpperCase()), /identity/],
    [change(id, 'casting-regie'), /identity/],
  ] as const) assert.throws(() => read('letter', text), refused(why), `${why}\n${text}`);
});

test('a record has fields of its own', () => {
  const record: Envelope = { id, commission: other, step: 'commissioned', from: 'impresario', to: 'scene-shop', sent: '2026-12-29T07:56:46Z',
    scope: 'playhouses/grimm', subject: 'a casting proposal for Regie', formerly: 'company/1' };
  const text = write('record', record, 'Propose it.\n');
  assert.deepEqual(read('record', text).envelope, record);
  assert.match(text, /\nto: scene-shop\n/);
  assert.throws(() => read('letter', text), refused(/no field "commission"/));
  // Forty digits could be read as a number, so the commit stands in quotation marks.
  const made: Envelope = { id, commission: other, follows: id, step: 'created', from: 'scene-shop', sent: '2026-12-29T07:56:46Z', revision: '1'.repeat(40) };
  assert.match(write('record', made, 'Here.\n'), /\nrevision: "1{40}"\n/);
  assert.throws(() => write('record', { ...made, revision: '4ac8ee9d' }, 'Here.\n'), refused(/revision/));
});

test('a program makes identities and names that every machine can keep', () => {
  assert.ok(isId(newId()));
  assert.notEqual(newId(), newId());
  assert.ok(!isId('36f88860-5df2-1906-b85c-9a6a5082f339'), 'version 4 only');
  assert.ok(isTime('2026-12-29T08:05:25Z') && !isTime('2026-12-29T24:00:00Z') && !isTime('2026-12-29'));
  assert.equal(slug('Für Ødis: "Die Größe" & æble, café!'), 'fuer-oedis-die-groesse-aeble-cafe');
  assert.equal(slug('Старый дом'), 'untitled');
  assert.equal(slug('CON'), 'con-1');
  const long = slug('one word after the other until nobody wants to read the name of this file any more');
  assert.ok(long.length <= 48 && !long.endsWith('-') && 'one-word-after-the-other-until-nobody-wants-to-read'.startsWith(long), long);
  for (const good of ['casting-regie', '0805-both-houses', 'a1']) assert.ok(isSafeName(good), good);
  for (const bad of ['', 'Regie', 'ø', 'a b', 'a--b', '-a', 'a-', 'a.b', 'con', 'aux', 'lpt9', 'com1', 'nul', 'prn', 'a'.repeat(65)]) assert.ok(!isSafeName(bad), bad);
});

test('the Stage Manager is a seat of the new post as well', async () => {
  const { isSeat, seats } = await import('./envelope.ts');
  assert.equal(isSeat('stage-manager'), true);
  assert.equal(seats['stage-manager'], 'Stage Manager');
});

test('the Fly Floor is a seat of the new post as well', async () => {
  const { isSeat, seats } = await import('./envelope.ts');
  assert.equal(isSeat('fly-floor'), true);
  assert.equal(seats['fly-floor'], 'Fly Floor');
});

test('the Dramaturg is a seat of the new post as well', async () => {
  const { isSeat, seats } = await import('./envelope.ts');
  assert.equal(isSeat('dramaturg'), true);
  assert.equal(seats['dramaturg'], 'Dramaturg');
});
