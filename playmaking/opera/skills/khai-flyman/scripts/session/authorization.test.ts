import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readAuthorization, Stop } from './authorization.ts';
import { authorization, commission, folder, opening, sha256, texts, unit, withOpening } from './fixture.ts';

const pin = 'a'.repeat(40);
const harness = 'b'.repeat(40);
const good = authorization({ pin, harness });
const refused = (text: string, words: RegExp) => assert.throws(() => readAuthorization(text), (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));
const swap = (from: string | RegExp, to: string) => { const text = good.replace(from, to); assert.notEqual(text, good, `nothing to change: ${from}`); return text; };

test('a complete authorization of a reading is read as it stands', () => {
  const found = readAuthorization(good);
  assert.deepEqual([found.id, found.unit, found.commission, found.supersedes, found.pin, found.harness], ['auth-006', unit, commission, null, pin, harness]);
  assert.deepEqual([found.session.model, found.session.effort, found.session.program, found.session.version, found.session.minutes], ['claude-sonnet-5-6', 'medium', 'Claude Code', '2.1.351', 30]);
  assert.deepEqual(found.session.message.map(({ path }) => path), Object.keys(texts));
  assert.equal(found.session.message[1].sha256, sha256(Object.values(texts)[1]));
});

test('Codex can be named too', () => {
  const { session } = readAuthorization(swap('Claude Code 2.1.351', 'Codex 0.179.0').replace('claude-sonnet-5-6', 'gpt-6.2-astra'));
  assert.deepEqual([session.program, session.version, session.model], ['Codex', '0.179.0', 'gpt-6.2-astra']);
});

test('every field that is missing stops it, and the field is named', () => {
  for (const field of ['title', 'type', 'id', 'guid', 'commission', 'unit', 'supersedes', 'ceiling', 'cost_ceiling']) refused(swap(new RegExp(`^${field}: .*\\n`, 'm'), ''), new RegExp(`${field} is missing`));
  for (const field of ['role', 'model', 'effort', 'program', 'tools', 'minutes', 'instructions', 'layout']) refused(swap(new RegExp(`^    ${field}: .*\\n`, 'm'), ''), new RegExp(`${field} is missing`));
  refused(swap(/^  harness_commit: .*\n/m, ''), /harness_commit is missing/);
});

test('a field that stands twice or that nobody knows stops it', () => {
  refused(swap('    minutes: 30\n', '    minutes: 30\n    minutes: 90\n'), /unique|twice/i);
  refused(swap('    minutes: 30\n', '    minutes: 30\n    network: true\n'), /network is unknown/);
  refused(swap('ceiling: 2\n', 'ceiling: 2\nnote: hello\n'), /note is unknown/);
});

test('a reading has no tool, and nothing but a reading is known', () => {
  refused(swap('tools: []', 'tools:\n      - Read'), /no tool/);
  refused(swap('role: reading', 'role: writing'), /only.*reading/);
});

test('model and program have an exact version', () => {
  for (const model of ['sonnet', 'claude-sonnet-latest', 'claude-sonnet', 'claude-sonnet-5-6[1m]', '"claude-sonnet-5-6 --verbose"']) refused(swap('claude-sonnet-5-6', model), /model/);
  for (const program of ['Claude Code', 'Claude Code 2.1', 'Claude Code latest', 'Antigravity 1.0.0', 'Claude Code 2.1.351-beta']) refused(swap('Claude Code 2.1.351', program), /program/);
});

test('the commits are whole, and the runner has one', () => {
  refused(authorization({ pin: 'abc123', harness }), /definition_pin/);
  refused(swap(`harness_commit: "${harness}"`, 'harness_commit: null'), /harness_commit/);
  refused(swap('repo: Kai-Hacks-AI/KHAI-PLAYS', 'repo: Somebody/ELSE'), /repo/);
});

test('one authorization is one reading with at most one in reserve', () => {
  const session = /  - id: R1[\s\S]*?(?=reserve:)/.exec(good)![0];
  refused(swap('reserve:\n', `${session.replace('R1', 'R2')}reserve:\n`), /one session/);
  refused(swap('ceiling: 2', 'ceiling: 3'), /ceiling/);
  refused(swap('  reading: 1', '  reading: 5').replace('ceiling: 2', 'ceiling: 6'), /reserve/);
  refused(swap('minutes: 30', 'minutes: 0'), /minutes/);
  refused(swap('minutes: 30', 'minutes: 100000'), /minutes/);
});

test('an opening text of ours is a file of the commission with its hash, and nothing else', () => {
  assert.equal(readAuthorization(good).session.instructions, null);
  assert.deepEqual(readAuthorization(withOpening(good)).session.instructions, { path: opening[0], sha256: sha256(opening[1]) });
  refused(swap('instructions: null', 'instructions: words.md'), /instructions holds no fields/);
  for (const path of [`${folder}/reading-danish.md`, `${folder}/author-brief-company.md`, `${folder}/authorizations/critic-opening.md`, `${unit}/critic-opening.md`, 'playhouses/grimm/commissions/playhouses-grimm/critic-opening.md', '../critic-opening.md', `${'x'.repeat(folder.length + 1)}critic-opening.md`]) refused(withOpening(good).replace(opening[0], path), /no opening text/);
  refused(withOpening(good).replace(sha256(opening[1]), 'abc'), /critic-opening\.md has no whole hash/);
  const [first, ...rest] = Object.entries(texts).map(([path, text]) => [path, sha256(text)] as [string, string]);
  refused(authorization({ pin, harness, message: [first, [opening[0], sha256(opening[1])], ...rest] }), /must not reach/);
});

test('the texts arrive whole or in passages, and passages need their question first', () => {
  assert.equal(readAuthorization(good).session.layout, 'texts');
  assert.equal(readAuthorization(swap('layout: texts', 'layout: passages')).session.layout, 'passages');
  refused(swap('layout: texts', 'layout: words'), /layout/);
  const [first, ...rest] = Object.entries(texts).map(([path, text]) => [path, sha256(text)] as [string, string]);
  refused(authorization({ pin, harness, message: [...rest, first], change: text => text.replace('layout: texts', 'layout: passages') }), /question has to stand first/);
});

test('each file has a plain path and a whole hash, and stands once', () => {
  const one = Object.entries(texts).map(([path, text]) => [path, sha256(text)] as [string, string]);
  refused(authorization({ pin, harness, message: [...one, one[1]] }), /twice/);
  refused(authorization({ pin, harness, message: [...one, [one[1][0].replace('playhouse.md', 'Playhouse.md'), one[1][1]]] }), /twice/);
  refused(authorization({ pin, harness, message: [one[0], [one[1][0], 'abc']] }), /hash/);
  for (const path of ['playhouses/andersen/../grimm/playhouse.md', '/etc/passwd', 'C:/x.md', 'playhouses\\andersen\\playhouse.md', '"playhouses/andersen/company/a b.md"']) refused(authorization({ pin, harness, message: [one[0], [path, one[1][1]]] }), /plain path|must not reach/);
});

test('a reader gets one question and finished texts of this unit, and nothing from behind the stage', () => {
  const sha = 'c'.repeat(64);
  const [question] = Object.keys(texts);
  for (const path of [
    `${folder}/author-brief-company.md`, `${folder}/operator-brief.md`, `${folder}/acceptance.md`, `${folder}/commission.md`,
    `${folder}/authorizations/auth-002.md`, `${folder}/authorizations/reading-danish.md`, `${unit}/sourcebook.md`, `${unit}/repertoire.md`, `${unit}/AGENTS.md`, `${unit}/README.md`,
    'playhouses/grimm/playhouse.md', 'playhouses/andersen-two/playhouse.md', 'company/critic.md', 'plays/andersen-play/play.md', `${unit}/rehearsals/one/playhouse.md`, `${unit}/company/evaluation/x.md`, `${unit}/company/notes.txt`,
    `${folder}/text-.md`, `${folder}/text-Overview.md`, `${folder}/authorizations/text-overview.md`, `${folder}/my-text-overview.md`, 'playhouses/grimm/commissions/playhouses-grimm/text-overview.md',
  ]) refused(authorization({ pin, harness, message: [[question, sha], [path, sha]] }), /must not reach/);
  refused(authorization({ pin, harness, message: [[`${unit}/playhouse.md`, sha]] }), /one question/);
  refused(authorization({ pin, harness, message: [[question, sha]] }), /no text/);
  refused(authorization({ pin, harness, message: [[question, sha], [`${unit}/playhouse.md`, sha], [`${folder}/reading-critic.md`, sha]] }), /one question/);
  refused(authorization({ pin, harness, message: [[`${unit}/playhouse.md`, sha], [question, sha], [`${unit}/company/README.md`, sha]] }), /first or last/);
  assert.equal(readAuthorization(authorization({ pin, harness, message: [[`${unit}/playhouse.md`, sha], [question, sha]] })).session.message.length, 2);
});

test('names, numbers and effort have their form', () => {
  refused(swap('id: auth-006', 'id: auth-6'), /three digits/);
  refused(swap(`unit: ${unit}`, 'unit: ../andersen'), /unit is no plain path/);
  refused(swap(`commission: ${commission}`, 'commission: a/b'), /commission is no plain name/);
  refused(swap('supersedes: null', 'supersedes: the first one'), /supersedes/);
  refused(swap('id: R1', 'id: 1'), /letter with a number/);
  refused(swap('effort: medium', 'effort: much'), /effort/);
  refused(swap(/    message:\n(      .*\n)+/, '    message: all of it\n'), /message is no list/);
});

test('all that is wrong is said at once, and text that is no authorization is refused', () => {
  refused(swap('ceiling: 2', 'ceiling: 9').replace('minutes: 30', 'minutes: no'), /minutes[\s\S]*ceiling|ceiling[\s\S]*minutes/);
  refused('Hello.\n', /begins with no front matter/);
  refused('---\n- one\n---\n\nx\n', /front matter holds no fields/);
  refused(good.replaceAll('\n', '\r\n'), /line ends/);
  refused(swap('type: run-authorization', 'type: note'), /type/);
});

test('a reading copy of a text can lie in the commission, and it is a text and no question', () => {
  const sha = 'c'.repeat(64);
  const [question] = Object.keys(texts);
  const copy = `${folder}/text-overview.md`;
  assert.deepEqual(readAuthorization(authorization({ pin, harness, message: [[question, sha], [copy, sha]] })).session.message.map(({ path }) => path), [question, copy]);
  refused(authorization({ pin, harness, message: [[copy, sha], [`${unit}/playhouse.md`, sha]] }), /one question/);
});
