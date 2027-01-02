import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentCount, lastSigns, presence, rows, show, type Agent, type Claim, type Presence, type Sign, type Wait } from './signs.ts';

const min = 60_000;
const now = 10_000 * min;
const agent = (allowances: string[], count: number | undefined = 1, model = 'model-a'): Agent => ({ count, model, effort: 'medium', allowances });
const standing: Presence = presence([[agent(['web'])]]);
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

test('who should be there comes from the engagements: vacant, called only when every agent of every one is, else standing', () => {
  assert.equal(presence([]).there, 'vacant');
  assert.equal(presence([[agent(['called', 'web'])]]).there, 'called');
  assert.equal(presence([[agent(['called'])], [agent(['web'])]]).there, 'standing');
  assert.equal(presence([[agent(['called']), agent(['web'], 3, 'model-b')]]).there, 'standing');
});

test('agents are counted, not engagements, and each kind keeps its own allowances', () => {
  assert.equal(agentCount([[agent(['web'], 4), agent(['none'], 1, 'model-b')], [agent(['web'])]]), '6 agents');
  assert.equal(agentCount([[{ model: 'model-a', effort: 'medium', allowances: ['web'] }], [agent(['web'], 1, 'model-b')]]), '1 agent, and as many as the work needs of 1 kind');
  const row = rowOf('writing-wing', [sign('writing-wing', 5)], [], [], presence([[agent(['queue-push', 'own-branch-push'], 1), agent(['own-branch-push'], 3, 'model-b')]]));
  const text = show(row, 'Writing Wing', now);
  assert.match(text, /^  standing, 1 engagement, 4 agents$/m);
  assert.match(text, /^  - 1 model-a medium \(queue-push, own-branch-push\); 3 model-b medium \(own-branch-push\)$/m);
});

test('engagements that can\'t be read are unknown, said aloud, and never taken for vacant or silent', () => {
  const row = rowOf('intendant', [], [wait('intendant', 600)], [], { there: 'unknown', engagements: [], why: 'queue/engagement can\'t be read' });
  assert.equal(row.state, 'unknown');
  assert.match(show(row, 'Intendant', now), /^  whether somebody should be there is unknown: queue\/engagement can't be read$/m);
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
  assert.equal(stateOf('critic', [sign('critic', 900)], [wait('critic', 600)], [], presence([[agent(['called'])]])), 'called');
  const row = rowOf('colombina', [], [wait('colombina', 600)], [], presence([]));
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
  assert.match(text, /^  standing, 1 engagement, 1 agent$/m);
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
