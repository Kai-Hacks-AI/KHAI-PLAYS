import assert from 'node:assert/strict';
import { homedir } from 'node:os';
import { test } from 'node:test';
import { readAuthorization, Stop } from './authorization.ts';
import { authorization, folder, opening, sha256, texts } from './fixture.ts';
import { layOut } from './message.ts';
import { lookThrough, recordOf, type Reading } from './record.ts';

const pin = 'a'.repeat(40);
const harness = 'b'.repeat(40);
const found = {
  authorization: readAuthorization(authorization({ pin, harness })), acceptedIn: 'c'.repeat(40), rehearsal: 'rehearsal/playhouses/andersen', path: `${folder}/authorizations/auth-006.md`, commissionFolder: folder,
  opening: null, files: Object.entries(texts).map(([path, text]) => ({ path, sha256: sha256(text), bytes: Buffer.from(text) })),
};
const message = layOut(found);
const answer = 'Kære ejer, her er mit brev om zirkoner.';
const good: Reading = {
  began: new Date('2026-12-29T09:00:00.500Z'), milliseconds: 61_400, end: 'answered', exitCode: 0,
  ran: { program: 'Claude Code', version: '2.1.351', model: 'claude-sonnet-5-6', effort: 'medium', tools: [], connectors: [], otherSkills: [] },
  answer: Buffer.from(answer), said: Buffer.from(`{"said":"${answer}"}`), secrets: ['an-invented-login-000111222'],
};
const refused = (change: Partial<Reading>, words: RegExp) => assert.throws(() => recordOf(found, message, { ...good, ...change }), (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));

test('the page has every hash, the time, what ran and how it ended', () => {
  const page = recordOf(found, message, good);
  assert.equal(page.path, `${folder}/authorizations/auth-006-record.md`);
  for (const part of [pin, harness, found.acceptedIn, message.sha256, sha256(answer), sha256(good.said!), '2026-12-29 09:00:00', '61', 'claude-sonnet-5-6', '2.1.351', 'It answered', ...found.files.flatMap(file => [file.path, file.sha256])]) assert.ok(page.text.includes(part), part);
  assert.match(page.text, /^---\ntitle: "Record of the reading under auth-006"\nlanguage: en\n---\n\n# Record of the reading under auth-006\n/);
  assert.equal(recordOf(found, message, good).text, page.text);
  assert.match(page.text, /## What is not written here\n\nNeither the answer nor the raw transcript stands in this record\. The raw transcript stays private; whether the answer is published beside this record depends on the round\. While they exist, they can be recognized by their SHA-256:/);
  assert.doesNotMatch(page.text, /## What stays private/);
});

test('the page says which words stood before the message, and how the texts were laid out', () => {
  assert.match(recordOf(found, message, good).text, /stood the program's own words/);
  const ours = { ...found, opening: { path: opening[0], sha256: sha256(opening[1]), bytes: Buffer.from(opening[1]) } };
  const page = recordOf(ours, message, good).text;
  assert.ok(page.includes(opening[0]) && page.includes(sha256(opening[1])));
  assert.doesNotMatch(page, /stood the program's own words/);
  assert.doesNotMatch(page, /in passages/);
  const cut = structuredClone(found.authorization);
  cut.session.layout = 'passages';
  assert.match(recordOf({ ...found, authorization: cut }, message, good).text, /in passages/);
});

test('a reading that failed gets its page too, whatever is missing', () => {
  for (const end of ['time limit', 'error', 'empty answer', 'cut off', 'tool used', 'another program', 'not started'] as const) {
    const page = recordOf(found, message, { ...good, end, exitCode: null, ran: null, answer: null, said: null }).text;
    assert.match(page, /\*\*This reading doesn't count\.\*\*/);
    assert.ok(page.includes(message.sha256));
  }
  const page = recordOf(found, message, { ...good, end: 'another program', ran: { ...good.ran!, model: 'claude-other-1-0', tools: ['Read'] } }).text;
  assert.match(page, /claude-other-1-0/);
  assert.match(page, /Read/);
  const codex = recordOf(found, message, { ...good, end: 'another program', ran: { ...good.ran!, helpers: ['functions.exec', 'functions.wait'] } }).text;
  assert.match(codex, /always offers.*functions\.exec, functions\.wait/);
  assert.doesNotMatch(page, /always offers/);
  const skill = recordOf(found, message, { ...good, end: 'another Skill', ran: { ...good.ran!, otherSkills: ['deep-research'] } }).text;
  assert.match(skill, /a Skill that nobody allowed.*\*\*This reading doesn't count\.\*\*/);
  assert.match(skill, /\| Other Skills \| none \| deep-research \|/);
});

test('it doesn\'t call a reading good that ran otherwise than authorized, or that says nothing', () => {
  for (const ran of [{ model: 'claude-other-1-0' }, { version: '2.1.352' }, { program: 'Codex' }, { effort: 'high' }, { tools: ['Read'] }, { connectors: ['mail'] }, { otherSkills: ['deep-research'] }, { otherSkills: ['unknown'] }]) refused({ ran: { ...good.ran!, ...ran } }, /answered/);
  refused({ ran: null }, /answered/);
  refused({ answer: Buffer.from(' \n') }, /answered/);
  refused({ said: null }, /answered/);
  refused({ exitCode: 1 }, /answered/);
});

test('no login, no folder of this computer, no number of a session and no word of what was said can stand in it', () => {
  const ran = good.ran!;
  assert.ok(!recordOf(found, message, good).text.includes('zirkoner'));
  for (const model of ['sk-ant-oat01-abc', 'an-invented-login-000111222', 'C:\\Users\\somebody', 'C:/rooms/one', '/home/somebody', '\\\\server\\share', homedir(), 'daef6fee-68d2-5368-9584-138cbc174589', answer]) refused({ end: 'another program', ran: { ...ran, model } }, /must not stand|can't stand/);
  refused({ end: 'tool used', ran: { ...ran, tools: ['a|b'] } }, /can't stand/);
  refused({ end: 'tool used', secrets: ['claude-sonnet-5-6'] }, /must not stand/);
});

test('the finished page is looked through once more, whatever let something in', () => {
  lookThrough('A page about `playhouses/andersen/playhouse.md`, see https://github.com/x.', ['an-invented-login-000111222']);
  for (const found of ['an-invented-login-000111222', 'sk-ant-oat01-x', 'eyJhbGciOiJIUzI1NiJ9', 'D:\\rooms', 'D:/rooms', '\\\\server\\share', '/home/x/y', '/Users/x/y', homedir(), 'daef6fee-68d2-5368-9584-138cbc174589']) assert.throws(() => lookThrough(`A page with ${found} in it.`, ['an-invented-login-000111222']), Stop, found);
});
