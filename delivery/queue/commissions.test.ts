import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused, write, type Envelope } from './envelope.ts';
import { expectCommissions, isScope, itemFolder, readRecord, standings, type Entry, type Standing } from './commissions.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const songs = id(900);
const revision = '4'.repeat(40);
/** One step of one commission. `n` is its number in the folder, and its identity too. */
const step = (n: number, from: string, word: string, more: Envelope = {}, folder = 'playhouses/grimm/songs', commission = songs, fresh = true): Entry => {
  const envelope: Envelope = { id: id(n + Number(commission.slice(0, 8)) * 100), commission, step: word, from, sent: `2026-12-29T08:${String(n).padStart(2, '0')}:00Z`,
    ...n === 1 ? { scope: folder.split('/').slice(0, -1).join('/'), subject: 'the songs of the cook' } : { follows: id(n - 1 + Number(commission.slice(0, 8)) * 100) }, ...more };
  const path = `${itemFolder}/${folder}/${n}.md`;
  return { record: readRecord(path, Buffer.from(write('record', envelope, 'Some words.\n'))), fresh };
};
const at = (n: number) => id(n + 90000);
const stand = (...entries: Entry[]): Standing => { expectCommissions(entries); return standings(entries.map(({ record }) => record))[0]; };
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

const wanted = step(1, 'impresario', 'commissioned', { to: 'scene-shop' });
const claimed = step(2, 'scene-shop', 'claimed');
const created = step(3, 'scene-shop', 'created', { revision });

test('a commission goes from its beginning to its end, with reviews and reworks on the way', () => {
  assert.equal(stand(wanted).state, 'Commissioned');
  assert.equal(stand(wanted).asked, 'scene-shop');
  assert.equal(stand(wanted, claimed).holder, 'scene-shop');
  const all = [wanted, claimed, created,
    step(4, 'scene-shop', 'reviewed', { creation: at(3) }), step(5, 'tech-table', 'reviewed', { creation: at(3) }),
    step(6, 'scene-shop', 'reworked', { creation: at(3), answers: [at(5)], revision }),
    step(7, 'impresario', 'returned', { creation: at(6) }), step(8, 'scene-shop', 'created'), step(9, 'impresario', 'closed', { creation: at(8) })];
  const after = (n: number) => stand(...all.slice(0, n));
  assert.deepEqual([after(3).state, after(3).creation, after(3).reviewed], ['Created', at(3), 'not reviewed']);
  assert.equal(after(4).reviewed, 'own review only');
  assert.equal(after(5).reviewed, 'independently reviewed by Tech Table');
  assert.deepEqual(after(5).unanswered, [at(4), at(5)]);
  assert.deepEqual([after(6).state, after(6).creation, after(6).reviewed, after(6).last], ['Created', at(6), 'not reviewed', 'reworked']);
  assert.deepEqual(after(6).unanswered, [at(4)]);
  assert.deepEqual([after(7).state, after(7).holder, after(7).creation], ['Claimed', 'scene-shop', at(6)]);
  assert.deepEqual([after(9).state, after(9).creation], ['Closed', at(8)]);
});

test('every step has its moment and its seat', () => {
  const free = step(1, 'impresario', 'commissioned');
  assert.equal(stand(free, step(2, 'tech-table', 'claimed')).holder, 'tech-table');
  const given = [wanted, claimed, step(3, 'scene-shop', 'released')];
  assert.deepEqual([stand(...given).state, stand(...given).asked], ['Commissioned', undefined]);
  assert.equal(stand(...given, step(4, 'tech-table', 'claimed')).holder, 'tech-table');
  // Every word, on every standing, from the right seat. What isn't in this table is refused.
  const states: Record<string, Entry[]> = { nothing: [], Commissioned: [wanted], Claimed: [wanted, claimed], Created: [wanted, claimed, created],
    Closed: [wanted, claimed, created, step(4, 'impresario', 'closed', { creation: at(3) })], Withdrawn: [wanted, step(2, 'impresario', 'withdrawn')] };
  const may: Record<string, string[]> = { nothing: ['commissioned'], Commissioned: ['claimed', 'withdrawn'], Claimed: ['released', 'created', 'withdrawn'],
    Created: ['reviewed', 'reworked', 'returned', 'closed', 'withdrawn'], Closed: [], Withdrawn: [] };
  const says: Record<string, string> = { commissioned: 'impresario', claimed: 'scene-shop', released: 'scene-shop', created: 'scene-shop', reviewed: 'critic', reworked: 'scene-shop',
    returned: 'impresario', closed: 'impresario', withdrawn: 'impresario' };
  for (const [state, before] of Object.entries(states)) for (const [word, from] of Object.entries(says)) {
    const creation: Envelope = state === 'Created' && word !== 'commissioned' ? { creation: at(3) } : {};
    const next = () => stand(...before, step(before.length + 1, from, word, creation));
    if (may[state].includes(word)) assert.doesNotThrow(next, `${word} on ${state}`);
    else assert.throws(next, refused(/can't follow|has no/), `${word} on ${state}`);
  }
  for (const [before, next, why] of [
    [[wanted], step(2, 'tech-table', 'claimed'), /written to Scene Shop/],
    [[wanted], step(2, 'impresario', 'claimed'), /written to Scene Shop/],
    [[wanted, claimed], step(3, 'tech-table', 'created'), /Only Scene Shop/],
    [[wanted, claimed], step(3, 'impresario', 'released'), /Only Scene Shop/],
    [[wanted, claimed], step(3, 'scene-shop', 'withdrawn'), /Only Impresario or the Owner/],
    [[wanted, claimed, created], step(4, 'scene-shop', 'closed', { creation: at(3) }), /Only Impresario/],
    [[wanted, claimed, created], step(4, 'tech-table', 'reworked', { creation: at(3) }), /Only Scene Shop/],
    [[wanted, claimed, created], step(4, 'tech-table', 'returned', { creation: at(3) }), /Only Impresario/],
  ] as const) assert.throws(() => stand(...before, next), refused(why), String(why));
});

test('whoever speaks about a creation names the current one', () => {
  const reworked = step(4, 'scene-shop', 'reworked', { creation: at(3) });
  for (const [word, from] of [['closed', 'impresario'], ['returned', 'impresario'], ['reviewed', 'critic'], ['withdrawn', 'impresario'], ['reworked', 'scene-shop']] as const) {
    assert.throws(() => stand(wanted, claimed, created, reworked, step(5, from, word, { creation: at(3) })), refused(/has been replaced/), word);
    assert.throws(() => stand(wanted, claimed, created, step(4, from, word)), refused(/names the current creation/), word);
    assert.throws(() => stand(wanted, claimed, created, step(4, from, word, { creation: at(2) })), refused(/no creation/), word);
  }
  assert.throws(() => stand(wanted, step(2, 'impresario', 'withdrawn', { creation: at(1) })), refused(/no creation/));
  assert.throws(() => stand(wanted, claimed, step(3, 'scene-shop', 'created', { creation: at(2) })), refused(/"created" has no "creation"/));
  assert.throws(() => stand(wanted, claimed, created, step(4, 'scene-shop', 'reworked', { creation: at(3), answers: [at(2)] })), refused(/no review/));
});

test('the Owner may withdraw, and nothing else, and somebody has written it down', () => {
  const by = stand(wanted, claimed, step(3, 'owner', 'withdrawn', { carried: 'intendant' }));
  assert.deepEqual([by.state, by.withdrawnBy], ['Withdrawn', 'owner']);
  assert.throws(() => stand(wanted, step(2, 'owner', 'withdrawn')), refused(/carried/));
  for (const word of ['claimed', 'reviewed']) assert.throws(() => stand(wanted, claimed, created, step(4, 'owner', word, { carried: 'intendant' })), refused(/Owner/), word);
  assert.throws(() => stand(step(1, 'owner', 'commissioned', { carried: 'intendant' })), refused(/Owner/));
});

test('the fields that belong to a step, and no others', () => {
  for (const [entry, why] of [
    [() => step(1, 'impresario', 'commissioned', { follows: at(2) }), /"commissioned" has no "follows"/],
    [() => step(2, 'scene-shop', 'claimed', { subject: 'songs' }), /"claimed" has no "subject"/],
    [() => step(2, 'scene-shop', 'claimed', { to: 'critic' }), /"claimed" has no "to"/],
    [() => step(2, 'scene-shop', 'claimed', { formerly: 'company/1' }), /"claimed" has no "formerly"/],
    [() => step(4, 'critic', 'reviewed', { creation: at(3), revision }), /"reviewed" has no "revision"/],
    [() => step(2, 'scene-shop', 'began'), /no step "began"/],
  ] as const) assert.throws(entry, refused(why));
  const bare = (fields: Envelope) => readRecord(`${itemFolder}/company/a/1.md`, Buffer.from(write('record', { id: at(1), commission: songs, step: 'commissioned', from: 'impresario', sent: '2026-12-29T08:00:00Z', ...fields }, 'Words.\n')));
  assert.throws(() => bare({ scope: 'company' }), refused(/"subject"/));
  assert.throws(() => bare({ subject: 'songs' }), refused(/"scope"/));
  assert.throws(() => bare({ scope: 'company', subject: 'songs, see #641' }), refused(/pull request/));
});

test('one commission lies in one folder, without a gap, and its scope says where', () => {
  assert.throws(() => stand(wanted, step(3, 'scene-shop', 'claimed', { follows: at(1) })), refused(/2\.md is missing/));
  assert.throws(() => stand(wanted, step(2, 'scene-shop', 'claimed', { follows: at(7) })), refused(/follows/));
  assert.throws(() => stand(wanted, step(2, 'scene-shop', 'claimed', { commission: id(901) })), refused(/another commission/));
  assert.throws(() => stand(wanted, step(1, 'impresario', 'commissioned', { id: at(50) }, 'playhouses/grimm/verses')), refused(/two folders/));
  assert.throws(() => stand(step(1, 'impresario', 'commissioned', { scope: 'playhouses/andersen' })), refused(/scope/));
  // Once it has arrived, a move may take it elsewhere, and its envelope still says what the scope is.
  assert.equal(stand(step(1, 'impresario', 'commissioned', { scope: 'playhouses/andersen' }, undefined, undefined, false)).scope, 'playhouses/andersen');
  const orphan = { id: at(1), commission: songs, follows: at(9), step: 'claimed', from: 'scene-shop', sent: '2026-12-29T08:00:00Z' };
  assert.throws(() => stand({ record: readRecord(`${itemFolder}/company/songs/1.md`, Buffer.from(write('record', orphan, 'Mine.\n'))), fresh: true }), refused(/begins with "commissioned"/));
  for (const path of ['company/24/1.md', 'company/songs/01.md', 'company/songs/0.md', 'company/Songs/1.md', 'company/1.md', 'nowhere/songs/1.md', 'company/songs/notes.md', 'company/con/1.md'])
    assert.throws(() => readRecord(`${itemFolder}/${path}`, Buffer.from('')), refused(/path/), path);
});

test('scopes are the units that the registry knows, and the delivery', () => {
  for (const good of ['company', 'delivery', 'playhouses/grimm', 'plays/meeting-1845', 'performances/a/b', 'patterns/language', 'playmaking/opera/skills/khai-flyman', 'playmaking/opera/company'])
    assert.ok(isScope(good), good);
  for (const bad of ['', 'playhouses', 'playhouses/grimm/company', 'performances/a', 'playmaking/opera', 'playmaking/opera/skills', 'somewhere/a', 'toString', 'plays/con']) assert.ok(!isScope(bad), bad);
});

test('commissions belong together, and never in a circle', () => {
  const house = id(901); const third = id(902);
  const part = (commission: string, name: string, more: Envelope) => step(1, 'impresario', 'commissioned', more, `company/${name}`, commission);
  assert.equal(standings([part(house, 'house', {}), part(third, 'third', { 'part-of': house })].map(({ record }) => record))[1].partOf, house);
  expectCommissions([part(house, 'house', {}), part(third, 'third', { 'part-of': house })]);
  assert.throws(() => expectCommissions([part(third, 'third', { 'part-of': house })]), refused(/no commission/));
  assert.throws(() => expectCommissions([part(house, 'house', { 'part-of': third }), part(third, 'third', { 'part-of': house })]), refused(/part of itself/));
  assert.throws(() => expectCommissions([part(house, 'house', { replaces: house })]), refused(/itself/));
  // A new commission takes the place of one that was withdrawn, and of no other.
  assert.throws(() => expectCommissions([part(house, 'house', {}), part(third, 'third', { replaces: house })]), refused(/withdrawn/));
  expectCommissions([part(house, 'house', {}), step(2, 'impresario', 'withdrawn', {}, 'company/house', house), part(third, 'third', { replaces: house })]);
});

test('a note on an open commission comes from whoever commissioned or holds it, and changes nothing else', () => {
  const note = (n: number, from: string) => step(n, from, 'noted');
  // Before anyone holds it, only the commissioner adds a word.
  const early = stand(wanted, note(2, 'impresario'));
  assert.deepEqual([early.state, early.asked, early.holder, early.last, early.notes.map(({ from }) => from)], ['Commissioned', 'scene-shop', undefined, 'commissioned', ['impresario']]);
  assert.throws(() => stand(wanted, note(2, 'scene-shop')), refused(/Only Impresario can say "noted"/));
  // It is still written to Scene Shop, and Scene Shop still claims it.
  assert.equal(stand(wanted, note(2, 'impresario'), step(3, 'scene-shop', 'claimed')).holder, 'scene-shop');
  // Once it is held, the holder may ask, and the commissioner may answer. Whose turn it is stays as it was.
  const held = stand(wanted, claimed, note(3, 'scene-shop'), note(4, 'impresario'));
  assert.deepEqual([held.state, held.holder, held.last, held.notes.length], ['Claimed', 'scene-shop', 'claimed', 2]);
  assert.throws(() => stand(wanted, claimed, note(3, 'tech-table')), refused(/Only Impresario or Scene Shop can say "noted"/));
  // After a creation a note leaves the creation, its reviews and the last step alone.
  const made = stand(wanted, claimed, created, step(4, 'tech-table', 'reviewed', { creation: at(3) }), note(5, 'impresario'));
  assert.deepEqual([made.state, made.creation, made.last, made.reviewed, made.unanswered], ['Created', at(3), 'reviewed', 'independently reviewed by Tech Table', [at(4)]]);
  // The next record follows the note, and the work goes on as before.
  assert.equal(stand(wanted, claimed, created, note(4, 'scene-shop'), step(5, 'impresario', 'closed', { creation: at(3) })).state, 'Closed');
  // A note has no fields of its own, and none on a commission that has ended. The Owner withdraws, and notes nothing.
  assert.throws(() => step(4, 'impresario', 'noted', { creation: at(3) }), refused(/says "noted" has no "creation"/));
  assert.throws(() => stand(wanted, claimed, created, step(4, 'impresario', 'closed', { creation: at(3) }), note(5, 'impresario')), refused(/"noted" can't follow here\. The commission is Closed/));
  assert.throws(() => stand(wanted, step(2, 'impresario', 'withdrawn'), note(3, 'impresario')), refused(/The commission is Withdrawn/));
  assert.throws(() => step(2, 'owner', 'noted', { carried: 'impresario' }), refused(/The Owner can withdraw a commission/));
});
