import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused } from './envelope.ts';
import { appendLine, engagements, expectFile, expectGrowth, heldAt, header, readAgents, readFile, readRound, roleOf, roundFits, type Row } from './engagements.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const at = (minute: number) => `2026-12-30T14:${String(minute).padStart(2, '0')}:00Z`;
// Two levels: the unit, and the agents it proposes to start, each kind with count, model, effort and allowances.
const claude = { unit: 'Claude Code 2.1.358', agents: '1 claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none' };
const codex = { unit: 'Codex CLI 0.98', agents: '1 gpt-5.5 high web,files' };
const path = 'company/engagements/critic.md';
const known = (role: { scope: string; role: string }) => role.scope === 'company' && role.role === 'critic';
const row = (n: number, step: string, by: string, more: Partial<Row> = {}): Row => ({ id: id(n), sent: at(n), step, by, words: 'Some words.', ...more });
const file = (...rows: Row[]) => rows.reduce((text, one) => appendLine(text, one), header);
const judge = (...rows: Row[]) => expectFile(path, Buffer.from(file(...rows)), known);
const ids = (list: { id: string }[]) => list.map(one => one.id);
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

const opened = row(1, 'opened', 'impresario');
const applied = row(2, 'applied', 'unit', claude);
const accepted = row(3, 'accepted', 'impresario', { line: id(2) });
const approved = row(4, 'approved', 'intendant', { line: id(3) });
// A second unit applies, is accepted and approved, at lines 5 to 7.
const second = [row(5, 'applied', 'unit', codex), row(6, 'accepted', 'impresario', { line: id(5) }), row(7, 'approved', 'intendant', { line: id(6) })];

test('a role lies where it lives, and only a role that the Company or the post knows has a file', () => {
  assert.deepEqual(roleOf('company/engagements/critic.md', known), { scope: 'company', role: 'critic' });
  assert.deepEqual(roleOf('playhouses/grimm/engagements/the-wolf.md', () => true), { scope: 'playhouses/grimm', role: 'the-wolf' });
  for (const wrong of ['company/engagements/Critic.md', 'company/critic.md', 'company/engagements/critic.txt', 'plays/tea/engagements/critic.md', 'company/engagements/x/critic.md'])
    assert.throws(() => roleOf(wrong, known), refused(/Its path isn't/), wrong);
  assert.throws(() => roleOf('company/engagements/dramaturg.md', known), refused(/no Position, Persona or seat "dramaturg"/));
});

test('a unit applies with its agents, the Impresario accepts that very application, the Owner approves it, and then it holds', () => {
  const lines = judge(opened, applied, accepted, approved);
  const [one] = engagements(lines);
  assert.deepEqual([one.id, one.application.id, one.unit, one.agents, one.approved?.id], [id(3), id(2), claude.unit, claude.agents, id(4)]);
  assert.deepEqual(ids(heldAt(lines)), [id(3)]);
  assert.deepEqual(heldAt(judge(opened, applied, accepted)), []);
});

test('the acceptance binds the application: it names it, adds nothing of its own, and takes it once', () => {
  assert.throws(() => judge(opened, row(2, 'accepted', 'impresario')), refused(/"accepted" names the line/));
  assert.throws(() => judge(opened, applied, row(3, 'accepted', 'impresario', { ...claude, line: id(2) })), refused(/"accepted" names no unit and no agents: it accepts the application it names, as it stands/));
  assert.throws(() => judge(opened, applied, row(3, 'accepted', 'impresario', { line: id(1) })), refused(/is no application/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'accepted', 'impresario', { line: id(2) })), refused(/accepted already\. A change is a new application/));
  // Another model or effort is another application, accepted and approved anew.
  const changed = { ...claude, agents: '1 claude-opus-5-6 high web' };
  const lines = judge(opened, applied, accepted, approved, row(5, 'applied', 'unit', changed), row(6, 'accepted', 'impresario', { line: id(5) }),
    row(7, 'approved', 'intendant', { line: id(6) }), row(8, 'replaced', 'impresario', { line: id(3), successor: id(6) }));
  assert.deepEqual(heldAt(lines).map(({ agents }) => agents), ['1 claude-opus-5-6 high web']);
});

test('an application names the unit, and each kind of agent with model, effort, allowances and any count', () => {
  assert.deepEqual(readAgents('1 claude-opus-5-6 medium web,files; 3 claude-sonnet-5-5 low none'), [{ count: 1, model: 'claude-opus-5-6', effort: 'medium', allowances: ['web', 'files'] }, { count: 3, model: 'claude-sonnet-5-5', effort: 'low', allowances: [] }]);
  for (const wrong of ['', '0 claude-opus-5-6 medium none', '1 claude-opus-5-6 medium', '1 claude opus medium none', '1 claude-opus-5-6 medium web, files', '1 claude-opus-5-6 medium none; 2 claude-opus-5-6 medium web'])
    assert.equal(readAgents(wrong), undefined, wrong);
  for (const [more, why] of [[{ unit: undefined }, /names the unit/], [{ agents: '1 claude-opus-5-6 medium' }, /"agents" proposes each kind of agent with its model, its effort and its allowances/]] as const)
    assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, ...more })), refused(why), JSON.stringify(more));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'intendant', { line: id(3), unit: claude.unit })), refused(/"approved" names no unit/));
});

test('a round counts only if its engagement held then, the approved unit ran it, and the agents were approved; otherwise it stays as evidence', () => {
  const lines = judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(3) }));
  const [one] = engagements(lines);
  const round = (ran: string, more = {}) => roundFits({ unit: claude.unit, ran, at: at(4), ...more }, one, lines);
  const counts = { counts: true, why: 'what ran was approved.' };
  assert.deepEqual(round('1 claude-opus-5-6 medium web; 2 claude-sonnet-5-5 low none'), counts);
  assert.deepEqual(round('1 claude-opus-5-6 medium none'), counts);
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { at: id(4) }), counts, 'at the approval, by its line');
  // The level of the unit, and the time.
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { unit: 'Claude Code 2.1.400' }), { counts: false, why: 'Claude Code 2.1.400 ran it, and Claude Code 2.1.358 was approved.' });
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { unit: undefined }), { counts: false, why: 'it doesn\'t say which unit ran it, as "unit: <unit and version>".' });
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { at: at(3) }), { counts: false, why: `the engagement didn't hold the role at ${at(3)}.` }, 'accepted, not yet approved');
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { at: at(5) }), { counts: false, why: `the engagement didn't hold the role at ${at(5)}.` }, 'ended by then');
  assert.deepEqual(round('1 claude-opus-5-6 medium none', { at: undefined }), { counts: false, why: 'it doesn\'t say when it was played, as "at: <time or line>".' });
  assert.equal(round('1 claude-opus-5-6 medium none', { at: 'later' }).counts, false);
  // The level of the agents.
  assert.deepEqual(round('1 claude-opus-5-6 high web'), { counts: false, why: 'claude-opus-5-6 at high was not approved.' });
  assert.deepEqual(round('4 claude-sonnet-5-5 low none'), { counts: false, why: '4 agents on claude-sonnet-5-5 ran, and 3 were approved.' });
  assert.deepEqual(round('1 claude-sonnet-5-5 low web'), { counts: false, why: 'claude-sonnet-5-5 at low used web, which was not approved for it.' });
  assert.equal(round('a few agents').counts, false);
  assert.deepEqual(readRound('Engagement: x\nUnit: Claude Code 2.1.358\nran: 1 a low none\nat: 2026-12-30T14:04:00Z\n'), { unit: 'Claude Code 2.1.358', ran: '1 a low none', at: '2026-12-30T14:04:00Z' });
});

test('an approval names the line it approves, so a second acceptance before the first approval goes wrong nowhere', () => {
  const lines = judge(opened, applied, accepted, second[0], second[1], row(7, 'approved', 'intendant', { line: id(3) }));
  assert.deepEqual(ids(heldAt(lines)), [id(3)]);
  assert.equal(engagements(lines).find(({ id: one }) => one === id(6))?.approved, undefined);
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'approved', 'intendant', { line: id(3) })), refused(/already approved/));
  assert.throws(() => judge(opened, applied, row(3, 'approved', 'intendant', { line: id(2) })), refused(/names no acceptance/));
});

test('two holders stay until an end names each; a replacement names its successor, which already holds the role', () => {
  const both = [opened, applied, accepted, approved, ...second];
  assert.deepEqual(ids(heldAt(judge(...both))), [id(3), id(6)]);
  assert.deepEqual(ids(heldAt(judge(...both, row(8, 'ended', 'impresario', { line: id(3) })))), [id(6)]);
  const replaced = judge(...both, row(8, 'replaced', 'impresario', { line: id(3), successor: id(6) }));
  assert.deepEqual(ids(heldAt(replaced)), [id(6)]);
  assert.equal(engagements(replaced)[0].ended?.successor, id(6));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'replaced', 'impresario', { line: id(3) })), refused(/names the engagement that takes its place\. Without one it is "ended"/));
  assert.throws(() => judge(opened, applied, accepted, approved, second[0], second[1], row(7, 'replaced', 'impresario', { line: id(3), successor: id(6) })), refused(/successor .* no approved engagement/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'replaced', 'impresario', { line: id(3), successor: id(3) })), refused(/successor .* no approved engagement/));
  assert.throws(() => judge(...both, row(8, 'ended', 'impresario', { line: id(6), successor: id(3) })), refused(/"ended" names no successor/));
  // A waiting acceptance is withdrawn with "ended", and can't be replaced.
  judge(opened, applied, accepted, row(4, 'ended', 'impresario', { line: id(3) }));
  assert.throws(() => judge(opened, applied, accepted, ...second, row(8, 'replaced', 'impresario', { line: id(3), successor: id(6) })), refused(/never approved/));
  assert.throws(() => judge(...both, row(8, 'ended', 'impresario', { line: id(3) }), row(9, 'ended', 'impresario', { line: id(3) })), refused(/has ended already/));
});

test('who held the role at an event follows the order of the lines, also in one second, and a time is read as an instant', () => {
  const instant = '2026-12-30T14:08:00Z';
  // The successor is approved, and the old holder replaced, in the same second.
  const lines = judge(opened, applied, accepted, approved, second[0], second[1],
    { ...row(7, 'approved', 'intendant', { line: id(6) }), sent: instant }, { ...row(8, 'replaced', 'impresario', { line: id(3), successor: id(6) }), sent: instant });
  assert.deepEqual(ids(heldAt(lines, id(7))), [id(3), id(6)], 'at the approval, both hold');
  assert.deepEqual(ids(heldAt(lines, id(8))), [id(6)], 'at the replacement, only the successor');
  assert.deepEqual(ids(heldAt(lines, id(3))), [], 'at the acceptance, nobody yet');
  assert.deepEqual(ids(heldAt(lines, instant)), [id(6)]);
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T15:07:59+01:00')), [id(3)], 'an offset is read as the same instant');
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T15:08:00+01:00')), [id(6)]);
  assert.throws(() => heldAt(lines, 'yesterday'), refused(/neither a line of this role nor a time/));
});

test('each step has its writer, its fields and its place', () => {
  assert.throws(() => judge(applied), refused(/begins with "opened"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'impresario', claude)), refused(/"applied" is written by the unit/));
  assert.throws(() => judge(opened, applied, row(3, 'accepted', 'critic', { line: id(2) })), refused(/"accepted" is written by Impresario/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'critic', { line: id(3) })), refused(/"approved" is written by Intendant or Impresario/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, line: id(1) })), refused(/"applied" names no line/));
  assert.throws(() => judge(opened, row(2, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(3) }), row(6, 'opened', 'impresario'));
});

test('a file is a plain table that grows at its end, and says nothing that must stay private', () => {
  const text = file(opened, applied);
  assert.equal(text.split('\n')[0], '| id | sent | step | by | unit | agents | line | successor | words |');
  assert.match(text, /\n\| 00000002-0000-4000-8000-000000000000 \| 2026-12-30T14:02:00Z \| applied \| unit \| Claude Code 2\.1\.358 \| 1 claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none \|  \|  \| Some words\. \|\n$/);
  assert.deepEqual(readFile(path, Buffer.from(text)).map(({ step }) => step), ['opened', 'applied']);
  expectGrowth(path, Buffer.from(file(opened)), Buffer.from(text));
  assert.throws(() => expectGrowth(path, Buffer.from(text), Buffer.from(file(opened, row(2, 'applied', 'unit', codex)))), refused(/Earlier lines stay as they are/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: 'Mail me at someone@example.org.' })), refused(/an address for mail/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: 'a | b' })), refused(/no "\|"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: '' })), refused(/says nothing/));
  assert.throws(() => judge(opened, { ...applied, sent: at(0) }), refused(/earlier than the line before it/));
  assert.throws(() => judge(opened, { ...applied, id: id(1) }), refused(/identity .* twice/));
});

test('a kind of agent may be named without a number: the scope is approved, not how many', () => {
  assert.deepEqual(readAgents('claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none'), [{ count: undefined, model: 'claude-opus-5-6', effort: 'medium', allowances: ['web'] }, { count: 3, model: 'claude-sonnet-5-5', effort: 'low', allowances: [] }]);
  assert.equal(readAgents('claude-opus-5-6 medium none; 2 claude-opus-5-6 medium web'), undefined, 'each kind once, with or without a number');
  const open = { unit: claude.unit, agents: 'claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none' };
  const lines = judge(opened, row(2, 'applied', 'unit', open), accepted, approved);
  const [one] = engagements(lines);
  const round = (ran: string) => roundFits({ unit: claude.unit, ran, at: at(4) }, one, lines);
  assert.equal(round('12 claude-opus-5-6 medium web').counts, true, 'no number approved, so any number may run');
  assert.equal(round('claude-opus-5-6 medium web').counts, true, 'and the round need not count them');
  assert.deepEqual(round('4 claude-sonnet-5-5 low none'), { counts: false, why: '4 agents on claude-sonnet-5-5 ran, and 3 were approved.' }, 'a number that is given still binds');
  assert.deepEqual(round('claude-sonnet-5-5 low none'), { counts: false, why: 'it doesn\'t say how many agents on claude-sonnet-5-5 ran, and 3 were approved.' });
  assert.deepEqual(round('claude-opus-5-6 high web'), { counts: false, why: 'claude-opus-5-6 at high was not approved.' }, 'model, effort and allowances stay named and bind');
});

test('a line may be sent with fractions of a second, as a program writes it, and is read as that instant', () => {
  const fine = { ...approved, sent: '2026-12-30T14:04:00.718Z' };
  const lines = judge(opened, applied, accepted, fine);
  assert.equal(lines.length, 4);
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T14:04:00.718Z')), [id(3)], 'held from that very instant');
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T14:04:00.717Z')), [], 'and not a millisecond before');
  for (const wrong of ['2026-12-30T14:04:00.Z', '2026-12-30T14:04:00.1234567890Z', '2026-12-30T24:00:00.5Z'])
    assert.throws(() => judge(opened, applied, accepted, { ...approved, sent: wrong }), refused(/is no time/), wrong);
});

test('a time names a real moment: 24:00 and days that don\'t exist are refused, also in whole seconds', () => {
  for (const wrong of ['2026-12-30T24:00:00Z', '2026-02-31T10:00:00Z'])
    assert.throws(() => judge(opened, applied, accepted, { ...approved, sent: wrong }), refused(/is no time/), wrong);
});
