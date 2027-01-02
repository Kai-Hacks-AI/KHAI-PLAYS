import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lastSigns, rows, show, type Sign, type Wait } from './signs.ts';

const min = 60_000;
const now = 1_000 * min;
const sign = (seat: string, ago: number, kind = 'commit on', what = 'queue/communication'): Sign => ({ seat, at: now - ago * min, kind, what });
const wait = (seat: string, ago: number, what = `${seat}/2027-01/02-impresario-1`): Wait => ({ seat, at: now - ago * min, kind: 'letter', what, from: 'impresario' });
const stateOf = (seat: string, signs: Sign[], waits: Wait[], held = new Map<string, string[]>()) =>
  rows([seat], signs, waits, held, now, 20 * min)[0].state;

test('the last sign of a seat is its newest, whatever its kind', () => {
  const last = lastSigns([sign('impresario', 30), sign('impresario', 5, 'letter', 'x'), sign('impresario', 10)]);
  assert.equal(last.get('impresario')?.kind, 'letter');
});

test('nothing waits after the last sign: quiet, even if old letters stand unanswered', () => {
  assert.equal(stateOf('impresario', [sign('impresario', 10)], [wait('impresario', 60)]), 'quiet');
});

test('something came after the last sign and waited longer than the limit: silent', () => {
  assert.equal(stateOf('intendant', [sign('intendant', 60)], [wait('intendant', 30)]), 'silent');
});

test('something came after the last sign, but not long ago: alive', () => {
  assert.equal(stateOf('intendant', [sign('intendant', 60)], [wait('intendant', 5)]), 'alive');
});

test('a seat with no sign at all is silent once something has waited too long', () => {
  assert.equal(stateOf('dramaturg', [], [wait('dramaturg', 30)]), 'silent');
  assert.equal(stateOf('dramaturg', [], []), 'quiet');
});

test('a seat that holds a claimed commission is at work, though it leaves nothing behind meanwhile', () => {
  assert.equal(stateOf('writing-wing', [sign('writing-wing', 90)], [wait('writing-wing', 60)], new Map([['writing-wing', ['company/252']]])), 'at work');
});

test('a called seat is never silent', () => {
  assert.equal(stateOf('critic', [sign('critic', 900)], [wait('critic', 600)]), 'called');
});

test('for the Critic only whether and when it gave a sign is shown, how much came since when, and whom a letter is from', () => {
  const [row] = rows(['critic'], [sign('critic', 90, 'letter', 'postmaster/2027-01/01-critic-4')], [wait('critic', 30, 'critic/2027-01/02-postmaster-1')],
    new Map([['critic', ['company/999']]]), now, 20 * min, new Set());
  const text = show(row, 'Critic', now);
  assert.match(text, /last sign .*90 min ago$/m);
  assert.match(text, /came since then: 1, the oldest for 30 min/);
  assert.match(text, /^  - from impresario, 30 min, since the last sign$/m);
  assert.doesNotMatch(text, /letter \S|company\/999|postmaster\/|critic\//);
});

test('for another seat the sign and each thing that waits are named', () => {
  const [row] = rows(['intendant'], [sign('intendant', 60, 'review of pull request', '921')], [wait('intendant', 30)], new Map(), now, 20 * min);
  const text = show(row, 'Intendant', now);
  assert.match(text, /^Intendant: silent$/m);
  assert.match(text, /review of pull request 921/);
  assert.match(text, /^  - intendant\/2027-01\/02-impresario-1, 30 min, since the last sign$/m);
});

test('open letters that ask something stay in sight, though a sign given elsewhere makes the seat quiet', () => {
  const [row] = rows(['intendant'], [sign('intendant', 5, 'review of pull request', '833')], [wait('intendant', 40), wait('intendant', 30, 'intendant/2027-01/02-impresario-2')], new Map(), now, 20 * min);
  assert.equal(row.state, 'quiet');
  const text = show(row, 'Intendant', now);
  assert.match(text, /open letters that ask something: 2, the oldest for 40 min/);
  assert.match(text, /^  - intendant\/2027-01\/02-impresario-1, 40 min$/m);
  assert.match(text, /^  - intendant\/2027-01\/02-impresario-2, 30 min$/m);
});
