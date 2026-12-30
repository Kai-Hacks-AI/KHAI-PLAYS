import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Refused } from './envelope.ts';
import { appendLine, engagements, expectFile, expectGrowth, heldAt, header, readFile, roleOf, type Row } from './engagements.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const at = (minute: number) => `2026-12-30T14:${String(minute).padStart(2, '0')}:00Z`;
const claude = { agent: 'Claude Code 2.1.358', model: 'claude-opus-5-6', effort: 'medium' };
const codex = { agent: 'Codex CLI 0.98', model: 'gpt-5.5', effort: 'high' };
const path = 'company/engagements/critic.md';
const known = (role: { scope: string; role: string }) => role.scope === 'company' && ['critic', 'preview-panel'].includes(role.role);
const row = (n: number, step: string, by: string, more: Partial<Row> = {}): Row => ({ id: id(n), sent: at(n), step, by, words: 'Some words.', ...more });
const file = (...rows: Row[]) => rows.reduce((text, one) => appendLine(text, one), header);
const judge = (...rows: Row[]) => expectFile(path, Buffer.from(file(...rows)), known);
const refused = (why: RegExp) => (error: unknown) => error instanceof Refused && why.test(error.message);

const opened = row(1, 'opened', 'impresario');
const applied = row(2, 'applied', 'agent', claude);
const accepted = row(3, 'accepted', 'impresario', { ...claude, line: id(2) });
const approved = row(4, 'approved', 'intendant', { line: id(3) });

test('a role lies where it lives, and only a role that the Company or the post knows has a file', () => {
  assert.deepEqual(roleOf('company/engagements/critic.md', known), { scope: 'company', role: 'critic' });
  assert.deepEqual(roleOf('playhouses/grimm/engagements/the-wolf.md', () => true), { scope: 'playhouses/grimm', role: 'the-wolf' });
  for (const wrong of ['company/engagements/Critic.md', 'company/critic.md', 'company/engagements/critic.txt', 'plays/tea/engagements/critic.md', 'company/engagements/x/critic.md'])
    assert.throws(() => roleOf(wrong, known), refused(/Its path isn't/), wrong);
  assert.throws(() => roleOf('company/engagements/dramaturg.md', known), refused(/no Position, Persona or seat "dramaturg"/));
});

test('an engagement goes from an open role through application and acceptance to the Owner\'s approval, and then holds', () => {
  const lines = judge(opened, applied, accepted, approved);
  assert.equal(lines.length, 4);
  const [one] = engagements(lines);
  assert.deepEqual([one.id, one.agent, one.model, one.effort, one.approved?.id, one.ended], [id(3), claude.agent, claude.model, claude.effort, id(4), undefined]);
  assert.deepEqual(heldAt(lines).map(({ id }) => id), [id(3)]);
  // Before the approval it waits, and nobody holds the role.
  assert.deepEqual(heldAt(judge(opened, applied, accepted)), []);
  // The Impresario may accept without an application.
  assert.deepEqual(heldAt(judge(opened, row(2, 'accepted', 'impresario', claude), row(3, 'approved', 'intendant', { line: id(2) }))).map(({ id }) => id), [id(2)]);
});

test('an approval names the line it approves, so a second acceptance before the first approval goes wrong nowhere', () => {
  const second = row(5, 'accepted', 'impresario', codex);
  const lines = judge(opened, applied, accepted, second, row(6, 'approved', 'intendant', { line: id(3) }));
  assert.deepEqual(heldAt(lines).map(({ id }) => id), [id(3)]);
  assert.equal(engagements(lines).find(({ id: one }) => one === id(5))?.approved, undefined);
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'approved', 'intendant', { line: id(3) })), refused(/already approved/));
  assert.throws(() => judge(opened, applied, row(3, 'approved', 'intendant', { line: id(2) })), refused(/names no acceptance/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'intendant')), refused(/"approved" names the line/));
});

test('two holders at once stay until a replacement or an end names each of them', () => {
  const both = [opened, applied, accepted, approved, row(5, 'accepted', 'impresario', codex), row(6, 'approved', 'intendant', { line: id(5) })];
  assert.deepEqual(heldAt(judge(...both)).map(({ id }) => id), [id(3), id(5)]);
  const one = judge(...both, row(7, 'ended', 'impresario', { line: id(3) }));
  assert.deepEqual(heldAt(one).map(({ id }) => id), [id(5)]);
  // Who held it at an event is read back from the times.
  assert.deepEqual(heldAt(one, at(6)).map(({ id }) => id), [id(3), id(5)]);
  assert.deepEqual(heldAt(one, at(4)).map(({ id }) => id), [id(3)]);
  assert.deepEqual(heldAt(one, at(3)).map(({ id }) => id), []);
  // A change of model is a new engagement: the old one is replaced by name.
  const sonnet = { ...claude, model: 'claude-sonnet-5-5' };
  const changed = judge(opened, applied, accepted, approved, row(5, 'accepted', 'impresario', sonnet), row(6, 'approved', 'intendant', { line: id(5) }), row(7, 'replaced', 'impresario', { line: id(3) }));
  assert.deepEqual(heldAt(changed).map(({ model }) => model), ['claude-sonnet-5-5']);
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(3) }), row(6, 'ended', 'impresario', { line: id(3) })), refused(/has ended already/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(2) })), refused(/names no acceptance/));
});

test('each step has its writer, its fields and its place', () => {
  assert.throws(() => judge(applied), refused(/begins with "opened"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'impresario', claude)), refused(/"applied" is written by the agent/));
  assert.throws(() => judge(opened, row(2, 'accepted', 'critic', claude)), refused(/"accepted" is written by Impresario/));
  assert.throws(() => judge(opened, applied, accepted, row(4, 'approved', 'critic', { line: id(3) })), refused(/"approved" is written by Intendant or Impresario/));
  assert.throws(() => judge(opened, row(2, 'applied', 'agent', { agent: claude.agent, model: claude.model })), refused(/"applied" names the agent, its model and its effort/));
  assert.throws(() => judge(opened, row(2, 'applied', 'agent', { ...claude, line: id(1) })), refused(/"applied" names no line/));
  assert.throws(() => judge(opened, row(2, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  assert.throws(() => judge(opened, applied, accepted, approved, row(5, 'opened', 'impresario')), refused(/"opened" only where nobody holds or waits/));
  // Once every holder has gone, the role may be opened again.
  judge(opened, applied, accepted, approved, row(5, 'ended', 'impresario', { line: id(3) }), row(6, 'opened', 'impresario'));
});

test('a file is a plain table that grows at its end, and says nothing that must stay private', () => {
  const text = file(opened, applied);
  assert.equal(text.split('\n')[0], '| id | sent | step | by | agent | model | effort | line | words |');
  assert.match(text, /\n\| 00000002-0000-4000-8000-000000000000 \| 2026-12-30T14:02:00Z \| applied \| agent \| Claude Code 2\.1\.358 \| claude-opus-5-6 \| medium \|  \| Some words\. \|\n$/);
  assert.deepEqual(readFile(path, Buffer.from(text)).map(({ step }) => step), ['opened', 'applied']);
  expectGrowth(path, Buffer.from(file(opened)), Buffer.from(text));
  assert.throws(() => expectGrowth(path, Buffer.from(text), Buffer.from(file(opened, row(2, 'applied', 'agent', codex)))), refused(/Earlier lines stay as they are/));
  assert.throws(() => judge(opened, row(2, 'applied', 'agent', { ...claude, words: 'Mail me at someone@example.org.' })), refused(/an address for mail/));
  assert.throws(() => judge(opened, row(2, 'applied', 'agent', { ...claude, words: 'a | b' })), refused(/no "\|"/));
  assert.throws(() => judge(opened, row(2, 'applied', 'agent', { ...claude, words: '' })), refused(/says nothing/));
  assert.throws(() => judge(opened, { ...applied, sent: at(0) }), refused(/earlier than the line before it/));
  assert.throws(() => judge(opened, { ...applied, id: id(1) }), refused(/identity .* twice/));
  assert.throws(() => expectFile(path, Buffer.from(file(opened).replace('| words |', '| word |')), known), refused(/begins with the header/));
});
