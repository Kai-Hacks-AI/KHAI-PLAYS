import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastSigns, presence, rows, show, type Claim, type Presence, type Sign, type Wait } from './signs.ts';

const min = 60_000;
const now = 10_000 * min;
const standing: Presence = { there: 'standing', holders: 1 };
const sign = (seat: string, ago: number, kind = 'commit on', what = 'queue/communication'): Sign => ({ seat, at: now - ago * min, kind, what });
const wait = (seat: string, ago: number, what = `${seat}/2027-01/02-impresario-1`): Wait => ({ seat, at: now - ago * min, kind: 'letter', what, from: 'impresario' });
const claim = (seat: string, ago: number, what = 'company/252'): Claim => ({ seat, at: now - ago * min, what });
const rowOf = (seat: string, signs: Sign[], waits: Wait[], claims: Claim[] = [], there: Presence = standing) =>
  rows([seat], new Map([[seat, there]]), signs, waits, claims, now, 20 * min, 240 * min)[0];
const stateOf = (...args: Parameters<typeof rowOf>) => rowOf(...args).state;

test('the last sign of a seat is its newest, whatever its kind', () => {
  const last = lastSigns([sign('impresario', 30), sign('impresario', 5, 'letter', 'x'), sign('impresario', 10)]);
  assert.equal(last.get('impresario')?.kind, 'letter');
});

test('who should be there comes from the engagements: vacant, called only when every holder is, else standing', () => {
  assert.deepEqual(presence([]), { there: 'vacant', holders: 0 });
  assert.deepEqual(presence([{ allowances: ['called', 'web'] }]), { there: 'called', holders: 1 });
  assert.deepEqual(presence([{ allowances: ['called'] }, { allowances: ['web'] }]), { there: 'standing', holders: 2 });
});

test('a letter owed stays owed after the seat has done something else: busy elsewhere, it is alive, and the letter shows', () => {
  // Asked three times while it worked hard at something else.
  const asks = [wait('writing-wing', 300, 'writing-wing/2027-01/02-impresario-3'), wait('writing-wing', 200, 'writing-wing/2027-01/02-impresario-5'), wait('writing-wing', 100, 'writing-wing/2027-01/02-impresario-8')];
  const row = rowOf('writing-wing', [sign('writing-wing', 250), sign('writing-wing', 150), sign('writing-wing', 3, 'commit on', 'play/danish')], asks);
  assert.equal(row.state, 'alive');
  assert.equal(row.owed.length, 3);
  const text = show(row, 'Writing Wing', now);
  assert.match(text, /open letters that ask something: 3, the oldest for 5 h/);
  for (const n of [3, 5, 8]) assert.match(text, new RegExp(`^  - writing-wing/2027-01/02-impresario-${n}, `, 'm'));
});

test('once the busy seat stops, what it owes before its last sign makes it silent', () => {
  assert.equal(stateOf('writing-wing', [sign('writing-wing', 60)], [wait('writing-wing', 300)]), 'silent');
});

test('something owed, but not yet long: alive; nothing owed: quiet, however long ago the last sign was', () => {
  assert.equal(stateOf('intendant', [sign('intendant', 600)], [wait('intendant', 5)]), 'alive');
  assert.equal(stateOf('intendant', [sign('intendant', 600)], []), 'quiet');
  assert.equal(stateOf('dramaturg', [], [wait('dramaturg', 30)]), 'silent');
});

test('a fresh claim keeps a seat at work without a sign; an old one no longer does, and its age shows', () => {
  assert.equal(stateOf('writing-wing', [sign('writing-wing', 90)], [wait('writing-wing', 60)], [claim('writing-wing', 100)]), 'at work');
  const row = rowOf('writing-wing', [sign('writing-wing', 900)], [wait('writing-wing', 60)], [claim('writing-wing', 900)]);
  assert.equal(row.state, 'silent');
  assert.match(show(row, 'Writing Wing', now), /^  claimed company\/252, 15 h ago$/m);
});

test('called and vacant come from the engagements and are never silent', () => {
  assert.equal(stateOf('critic', [sign('critic', 900)], [wait('critic', 600)], [], { there: 'called', holders: 1 }), 'called');
  const row = rowOf('colombina', [], [wait('colombina', 600)], [], { there: 'vacant', holders: 0 });
  assert.equal(row.state, 'vacant');
  assert.match(show(row, 'Colombina', now), /^  nobody holds the role$/m);
});

test('for the Critic only whether and when it gave a sign is shown, whom a letter is from, and how many commissions wait', () => {
  const owed: Wait[] = [wait('critic', 30, 'critic/2027-01/02-postmaster-1'), { seat: 'critic', at: now - 20 * min, kind: 'commission', what: 'company/999' }];
  const row = rowOf('critic', [sign('critic', 90, 'letter', 'postmaster/2027-01/01-critic-4')], owed, [claim('critic', 40, 'company/998')]);
  const text = show(row, 'Critic', now);
  assert.match(text, /last sign .*90 min ago$/m);
  assert.match(text, /commissions where it is next: 1, the oldest for 20 min/);
  assert.match(text, /^  - from impresario, 30 min, since the last sign$/m);
  assert.doesNotMatch(text, /letter \S|company\/99|postmaster\/|critic\//);
});

test('for another seat the sign, the engagement and each thing owed are named', () => {
  const row = rowOf('intendant', [sign('intendant', 60, 'review of pull request', '921')], [wait('intendant', 30)]);
  const text = show(row, 'Intendant', now);
  assert.match(text, /^Intendant: silent$/m);
  assert.match(text, /^  standing, held by 1$/m);
  assert.match(text, /review of pull request 921/);
  assert.match(text, /^  - intendant\/2027-01\/02-impresario-1, 30 min, since the last sign$/m);
});

test('of many letters owed, the oldest and the newest three, and all of them on request', () => {
  const owed = Array.from({ length: 9 }, (_, i) => wait('intendant', 100 - i, `intendant/2027-01/02-impresario-${i + 1}`));
  const row = rowOf('intendant', [sign('intendant', 5)], owed);
  const short = show(row, 'Intendant', now);
  assert.match(short, /open letters that ask something: 9/);
  assert.match(short, /… 5 between, all with --all/);
  assert.deepEqual(short.match(/impresario-\d+/g), ['impresario-1', 'impresario-7', 'impresario-8', 'impresario-9']);
  assert.equal(show(row, 'Intendant', now, true).match(/impresario-\d+/g)?.length, 9);
});
