import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fresh, itemSignals, letterSignals, meetingSignals, pullSignals, type Signal } from './attention.ts';

const letter = (path: string, seat: string, id = 'a1', text = 'Position: Impresario, wish | x | for Critic: read it\n') => [path, { path, seat, id, text }] as const;

test('a seat is told of the letters in its mailbox, each once, and again only if the letter changed in the queue', () => {
  const letters = new Map([letter('company/post/critic/2027-01/01-impresario-1.md', 'critic'), letter('company/post/intendant/2027-01/01-impresario-2.md', 'intendant')]);
  const signals = letterSignals(letters, 'critic');
  assert.deepEqual(signals.map(s => s.line), ['letter company/post/critic/2027-01/01-impresario-1.md: Position: Impresario, wish | x | for Critic: read it']);
  const first = fresh(signals, new Set());
  assert.equal(first.news.length, 1);
  assert.equal(fresh(signals, new Set(first.remember)).news.length, 0, 'named once');
  const repaired = letterSignals(new Map([letter('company/post/critic/2027-01/01-impresario-1.md', 'critic', 'b2')]), 'critic');
  assert.equal(fresh(repaired, new Set(first.remember)).news.length, 1, 'a letter repaired in the queue is named again');
});

test('a seat is told where it is next on a commission: to begin, to accept, or what came back', () => {
  const standings = [
    { item: 'company/1', state: 'commissioned', asked: 'Critic', commissioner: 'Impresario', lines: ['a'] },
    { item: 'company/2', state: 'delivered', commissioner: 'Critic', holder: 'Postmaster', lines: ['a', 'b', 'c'] },
    { item: 'company/3', state: 'returned', commissioner: 'Impresario', holder: 'Critic', lines: ['a', 'b', 'c', 'd'] },
    { item: 'company/4', state: 'claimed', commissioner: 'Impresario', holder: 'Critic', lines: ['a', 'b'] },
    { item: 'company/5', state: 'commissioned', asked: 'Intendant', commissioner: 'Impresario', lines: ['a'] },
  ];
  assert.deepEqual(itemSignals(standings, 'Critic').map(s => s.line), [
    'commission company/1: yours to begin',
    'commission company/2: delivered, yours to accept',
    'commission company/3: returned to you',
  ]);
});

test('a seat is told when a meeting it takes part in or convenes has moved', () => {
  const meetings = [
    { branch: 'meeting/a', tip: 't1', from: 'postmaster', with: ['critic', 'intendant'] },
    { branch: 'meeting/b', tip: 't2', from: 'critic', with: ['impresario'] },
    { branch: 'meeting/c', tip: 't3', from: 'postmaster', with: ['impresario'] },
  ];
  assert.deepEqual(meetingSignals(meetings, 'critic').map(s => s.line), ['meeting meeting/a moved to t1', 'meeting meeting/b moved to t2']);
});

test('a seat is told of its own pull requests when their head, their reviews or their standing change', () => {
  const pulls = [
    { number: 7, raiser: 'Critic', head: 'h1', reviews: 1, decision: 'APPROVED', open: true },
    { number: 8, raiser: 'Intendant', head: 'h2', reviews: 0, decision: 'REVIEW_REQUIRED', open: true },
    { number: 9, raiser: 'Critic', head: 'h3', reviews: 2, decision: 'APPROVED', open: false },
  ];
  assert.deepEqual(pullSignals(pulls, 'Critic').map(s => s.line), ['pull request 7: APPROVED, 1 review(s), head h1', 'pull request 9: no longer open']);
});

test('what was named is remembered, and what is gone is forgotten, so a restart names only what is new', () => {
  const a: Signal = { key: 'x 1', line: 'one' };
  const b: Signal = { key: 'y 2', line: 'two' };
  const { news, remember } = fresh([a, b], new Set(['x 1', 'z 9']));
  assert.deepEqual(news, [b]);
  assert.deepEqual(remember, ['x 1', 'y 2']);
});
