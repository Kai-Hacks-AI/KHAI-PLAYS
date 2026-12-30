import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused } from './envelope.ts';
import { appendLine, engagements, expectFile, expectGrowth, heldAt, header, readFile, roleOf, type Row } from './engagements.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const at = (minute: number) => `2026-12-30T14:${String(minute).padStart(2, '0')}:00Z`;
// A unit, and what it may do. The agents it actually starts show in each round's record, not here.
const claude = { unit: 'Claude Code 2.1.358', web: 'no', models: 'claude-opus-5-6, claude-sonnet-5-5', agents: '4' };
const codex = { unit: 'Codex CLI 0.98', web: 'yes', models: 'gpt-5.5', agents: '1' };
const path = 'company/engagements/critic.md';
const known = (role: { scope: string; role: string }) => role.scope === 'company' && role.role === 'critic';
const row = (n: number, step: string, by: string, more: Partial<Row> = {}): Row => ({ id: id(n), sent: at(n), step, by, words: 'Some words.', ...more });
const file = (...rows: Row[]) => rows.reduce((text, one) => appendLine(text, one), header);
const judge = (...rows: Row[]) => expectFile(path, Buffer.from(file(...rows)), known);
const ids = (list: { id: string }[]) => list.map(one => one.id);
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

const opened = row(1, 'opened', 'impresario');
const applied = row(2, 'applied', 'unit', claude);
const accepted = row(3, 'accepted', 'impresario', { ...claude, line: id(2) });
const approved = row(4, 'approved', 'intendant', { line: id(3) });

test('a role lies where it lives, and only a role that the Company or the post knows has a file', () => {
  assert.deepEqual(roleOf('company/engagements/critic.md', known), { scope: 'company', role: 'critic' });
  assert.deepEqual(roleOf('playhouses/grimm/engagements/the-wolf.md', () => true), { scope: 'playhouses/grimm', role: 'the-wolf' });
  for (const wrong of ['company/engagements/Critic.md', 'company/critic.md', 'company/engagements/critic.txt', 'plays/tea/engagements/critic.md', 'company/engagements/x/critic.md'])
    assert.throws(() => roleOf(wrong, known), refused(/Its path isn't/), wrong);
  assert.throws(() => roleOf('company/engagements/dramaturg.md', known), refused(/no Position, Persona or seat "dramaturg"/));
});

test('a unit applies to an open role, the Impresario accepts, the Owner\'s approval is written down, and then it holds', () => {
  const lines = judge(opened, applied, accepted, approved);
  const [one] = engagements(lines);
  assert.deepEqual([one.id, one.unit, one.web, one.models, one.agents, one.approved?.id, one.ended], [id(3), claude.unit, 'no', claude.models, '4', id(4), undefined]);
  assert.deepEqual(ids(heldAt(lines)), [id(3)]);
  assert.deepEqual(heldAt(judge(opened, applied, accepted)), []);
  // The Impresario may accept without an application.
  assert.deepEqual(ids(heldAt(judge(opened, row(2, 'accepted', 'impresario', claude), row(3, 'approved', 'intendant', { line: id(2) })))), [id(2)]);
});

test('what a unit may do is part of its engagement: web access, its models, and how many agents', () => {
  for (const [more, why] of [[{ unit: undefined }, /names the unit/], [{ web: 'maybe' }, /"web" is yes or no/], [{ models: '' }, /"models" names the models/],
    [{ models: 'claude opus' }, /"models" names the models/], [{ agents: '0' }, /"agents" says how many/], [{ agents: 'four' }, /"agents" says how many/]] as const)
    assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, ...more })), refused(why), JSON.stringify(more));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'intendant', { line: id(3), unit: claude.unit })), refused(/"approved" names no unit/));
});

test('an approval names the line it approves, so a second acceptance before the first approval goes wrong nowhere', () => {
  const lines = judge(opened, applied, accepted, row(5, 'accepted', 'impresario', codex), row(6, 'approved', 'intendant', { line: id(3) }));
  assert.deepEqual(ids(heldAt(lines)), [id(3)]);
  assert.equal(engagements(lines).find(({ id: one }) => one === id(5))?.approved, undefined);
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'approved', 'intendant', { line: id(3) })), refused(/already approved/));
  assert.throws(() => judge(opened, applied, row(3, 'approved', 'intendant', { line: id(2) })), refused(/names no acceptance/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'intendant')), refused(/"approved" names the line/));
});

test('two holders stay until an end names each; a replacement names its successor, which already holds the role', () => {
  const both = [opened, applied, accepted, approved, row(5, 'accepted', 'impresario', codex), row(6, 'approved', 'intendant', { line: id(5) })];
  assert.deepEqual(ids(heldAt(judge(...both))), [id(3), id(5)]);
  assert.deepEqual(ids(heldAt(judge(...both, row(7, 'ended', 'impresario', { line: id(3) })))), [id(5)]);
  const replaced = judge(...both, row(7, 'replaced', 'impresario', { line: id(3), successor: id(5) }));
  assert.deepEqual(ids(heldAt(replaced)), [id(5)]);
  assert.equal(engagements(replaced)[0].ended?.successor, id(5));
  // The successor is an approved holder of this role at that moment, and not the one it replaces.
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'replaced', 'impresario', { line: id(3) })), refused(/names the engagement that takes its place\. Without one it is "ended"/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'accepted', 'impresario', codex), row(6, 'replaced', 'impresario', { line: id(3), successor: id(5) })), refused(/successor .* no approved engagement/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'replaced', 'impresario', { line: id(3), successor: id(3) })), refused(/successor .* no approved engagement/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'replaced', 'impresario', { line: id(3), successor: id(9) })), refused(/successor .* no approved engagement/));
  assert.throws(() => judge(...both, row(7, 'ended', 'impresario', { line: id(5), successor: id(3) })), refused(/"ended" names no successor/));
  // A waiting acceptance is withdrawn with "ended", and can't be replaced.
  judge(opened, applied, accepted, row(4, 'ended', 'impresario', { line: id(3) }));
  assert.throws(() => judge(...both, row(7, 'accepted', 'impresario', claude), row(8, 'replaced', 'impresario', { line: id(7), successor: id(5) })), refused(/never approved/));
  assert.throws(() => judge(...both, row(7, 'ended', 'impresario', { line: id(3) }), row(8, 'ended', 'impresario', { line: id(3) })), refused(/has ended already/));
});

test('who held the role at an event follows the order of the lines, also in one second, and a time is read as an instant', () => {
  const second = '2026-12-30T14:07:00Z';
  // The successor is approved, and the old holder replaced, in the same second.
  const lines = judge(opened, applied, accepted, approved, row(5, 'accepted', 'impresario', codex),
    { ...row(6, 'approved', 'intendant', { line: id(5) }), sent: second }, { ...row(7, 'replaced', 'impresario', { line: id(3), successor: id(5) }), sent: second });
  assert.deepEqual(ids(heldAt(lines, id(6))), [id(3), id(5)], 'at the approval, both hold');
  assert.deepEqual(ids(heldAt(lines, id(7))), [id(5)], 'at the replacement, only the successor');
  assert.deepEqual(ids(heldAt(lines, id(3))), [], 'at the acceptance, nobody yet');
  // A time takes every line of that second.
  assert.deepEqual(ids(heldAt(lines, second)), [id(5)]);
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T15:06:59+01:00')), [id(3)], 'an offset is read as the same instant');
  assert.deepEqual(ids(heldAt(lines, '2026-12-30T15:07:00+01:00')), [id(5)]);
  assert.deepEqual(ids(heldAt(lines, at(3))), []);
  assert.throws(() => heldAt(lines, 'yesterday'), refused(/neither a line of this role nor a time/));
});

test('each step has its writer, its fields and its place', () => {
  assert.throws(() => judge(applied), refused(/begins with "opened"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'impresario', claude)), refused(/"applied" is written by the unit/));
  assert.throws(() => judge(opened, row(2, 'accepted', 'critic', claude)), refused(/"accepted" is written by Impresario/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'critic', { line: id(3) })), refused(/"approved" is written by Intendant or Impresario/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, line: id(1) })), refused(/"applied" names no line/));
  assert.throws(() => judge(opened, row(2, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(3) }), row(6, 'opened', 'impresario'));
});

test('a file is a plain table that grows at its end, and says nothing that must stay private', () => {
  const text = file(opened, applied);
  assert.equal(text.split('\n')[0], '| id | sent | step | by | unit | web | models | agents | line | successor | words |');
  assert.match(text, /\n\| 00000002-0000-4000-8000-000000000000 \| 2026-12-30T14:02:00Z \| applied \| unit \| Claude Code 2\.1\.358 \| no \| claude-opus-5-6, claude-sonnet-5-5 \| 4 \|  \|  \| Some words\. \|\n$/);
  assert.deepEqual(readFile(path, Buffer.from(text)).map(({ step }) => step), ['opened', 'applied']);
  expectGrowth(path, Buffer.from(file(opened)), Buffer.from(text));
  assert.throws(() => expectGrowth(path, Buffer.from(text), Buffer.from(file(opened, row(2, 'applied', 'unit', codex)))), refused(/Earlier lines stay as they are/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: 'Mail me at someone@example.org.' })), refused(/an address for mail/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: 'a | b' })), refused(/no "\|"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'unit', { ...claude, words: '' })), refused(/says nothing/));
  assert.throws(() => judge(opened, { ...applied, sent: at(0) }), refused(/earlier than the line before it/));
  assert.throws(() => judge(opened, { ...applied, id: id(1) }), refused(/identity .* twice/));
  assert.throws(() => expectFile(path, Buffer.from(file(opened).replace('| words |', '| word |')), known), refused(/begins with the header/));
});
