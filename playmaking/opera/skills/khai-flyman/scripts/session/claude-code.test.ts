import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { runArgv } from '@kaihacksai/kaal-hosts';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { emptyFolder, inventedLogin } from './fixture.ts';
import { makeRoom, roomOf } from './room.ts';

const stops = (action: () => unknown, words: RegExp) => assert.throws(action, (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));
const session = { model: 'claude-sonnet-5-6', effort: 'medium', instructions: null };
const ours = { ...session, instructions: { path: 'x', sha256: 'x' } };
const nothing = { clone: '', rooms: '' };

/** An installed program: its folder, its version and a file that answers. On Windows no small script can stand in for an .exe. */
function install(t: TestContext, { version = '2.1.351', answers = '2.1.351', size = 102_401 } = {}) {
  const programs = emptyFolder(t);
  const file = join(programs, 'claude-code-x/node_modules/@anthropic-ai/claude-code/bin/claude.exe');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(join(dirname(file), '../package.json'), JSON.stringify({ version }));
  const script = `#!/bin/sh\necho "${answers} (Claude Code)"\nexit 0\n`;
  writeFileSync(file, script + '#'.repeat(Math.max(0, size - script.length)), { mode: 0o755 });
  return { ...nothing, programs };
}
const windows = { skip: process.platform === 'win32' ? 'the real program is tried by: khai-plays try' : false };

test('T5: exactly the version of the authorization, and no placeholder', windows, t => {
  const adapter = claudeCode({ managed: [] });
  assert.equal(adapter.find(install(t), '2.1.351').version, '2.1.351');
  stops(() => adapter.find(install(t), '2.1.352'), /2\.1\.352.*2\.1\.351/s);
  stops(() => adapter.find({ ...nothing, programs: emptyFolder(t) }, '2.1.351'), /none/);
  stops(() => adapter.find(install(t, { size: 102_400 }), '2.1.351'), /placeholder/);
  stops(() => adapter.find(install(t, { answers: '2.1.352' }), '2.1.351'), /calls itself/);
  stops(() => adapter.find(install(t, { answers: '2.1.3510' }), '2.1.351'), /calls itself/);
  stops(() => adapter.find(install(t, { answers: '12.1.351' }), '2.1.351'), /calls itself/);
});

test('settings of the administrator of this computer stop it', windows, t => {
  const managed = emptyFolder(t);
  claudeCode({ managed: [join(managed, 'none')] }).find(install(t), '2.1.351');
  stops(() => claudeCode({ managed: [managed] }).find(install(t), '2.1.351'), /administrator/);
});

test('what this program would take for more than text is refused before the start', () => {
  const { refuses } = claudeCode();
  assert.equal(refuses('# Et hus\n\nSøndag/mandag, 100 %! Hvem? «Kom.»\n'), null);
  // It would read the file, although it has no tool: tried with 2.1.351 and 2.1.358.
  for (const text of ['Se @/etc/passwd', '@C:\\x', 'mail@example.org']) assert.match(refuses(text)!, /@/);
  assert.match(refuses('/context\n\nLæs.')!, /command/);
  assert.match(refuses('Please UltraThink.')!, /ultrathink/);
});

test('it starts without tools, connectors and settings, and keeps everything in the room', t => {
  const room = roomOf(emptyFolder(t), 'a');
  const adapter = claudeCode();
  const words = adapter.words(session, room);
  const after = (flag: string) => words[words.indexOf(flag) + 1];
  assert.deepEqual([after('--model'), after('--effort'), after('--tools'), after('--setting-sources'), after('--output-format')], ['claude-sonnet-5-6', 'medium', '', 'project', 'stream-json']);
  assert.ok(words.includes('--strict-mcp-config') && words.includes('--verbose') && words[0] === '-p');
  assert.deepEqual(JSON.parse(after('--settings')), { disableBundledSkills: true });
  assert.ok(!words.some(word => /system-prompt|resume|continue|dangerously/.test(word)));
  const own = adapter.shutIn(room);
  for (const name of ['HOME', 'USERPROFILE', 'CLAUDE_CONFIG_DIR', 'TEMP', 'TMP', 'TMPDIR']) assert.ok(own[name].startsWith(room.folder), name);
  assert.equal(own.DISABLE_AUTOUPDATER, '1');
  assert.equal(own.CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC, '1');
  assert.equal(own.ANTHROPIC_BASE_URL, undefined);
  assert.equal(adapter.trial.variables('http://127.0.0.1:1').ANTHROPIC_BASE_URL, 'http://127.0.0.1:1');
});

const fake = fileURLToPath(new URL('./fake-program.ts', import.meta.url));
function read(t: TestContext, mode: string, opening: string | null = null) {
  const adapter = claudeCode();
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, 'Læs.\n', opening);
  writeFileSync(join(room.config, adapter.login.file), inventedLogin());
  const done = runArgv(process.execPath, [fake, mode, ...adapter.words(opening ? ours : session, room)], { cwd: room.work, env: { ...process.env, ...adapter.shutIn(room) }, input: Buffer.from('Læs.\n') });
  return adapter.read((done.detail as { stdout: Buffer }).stdout.toString('utf8'), room, 'Læs.\n', opening);
}

test('it reports what really ran, and the answer unchanged', t => {
  const { sent, ...rest } = read(t, 'good');
  assert.equal(sent?.ours, true);
  assert.deepEqual(rest, { end: 'answered', answer: 'Jeg læste det.\nDet er dansk.', remarks: [], ran: { program: 'Claude Code', version: '2.1.351', model: 'claude-sonnet-5-6', effort: 'medium', tools: [], connectors: [], otherSkills: [] } });
});

test('what differs is reported and not judged', t => {
  assert.equal(read(t, 'another version').ran!.version, '9.9.9');
  assert.match(read(t, 'begins as another version').ran!.version, /9\.9\.9/);
  assert.match(read(t, 'another model').ran!.model, /claude-haiku-5-5/);
  assert.equal(read(t, 'a second model').ran!.model, 'claude-sonnet-5-6 + claude-haiku-5-5');
  assert.equal(read(t, 'another effort').ran!.effort, 'high');
  assert.equal(read(t, 'keeps no session').ran!.effort, 'unknown');
  assert.deepEqual(read(t, 'has a tool').ran!.tools, ['Bash']);
  assert.deepEqual(read(t, 'has a connector').ran!.connectors, ['mail']);
});

test('how it ended', t => {
  const ends: Record<string, string> = {
    'uses a tool': 'tool used', 'another message': 'another message', 'a file came along': 'another message', 'tells whose login it is': 'another message', 'no word of what stood before': 'another message', 'notes for itself': 'answered', 'keeps no session': 'another message', 'hears twice': 'another message', 'two ends': 'error', 'an error called success': 'error', 'a broken line': 'error', billed: 'another program',
    'cut off': 'cut off', 'goes on': 'cut off', refuses: 'error', 'an error': 'error', 'no end': 'error', 'empty answer': 'empty answer', 'says nothing': 'error',
  };
  for (const [mode, end] of Object.entries(ends)) assert.equal(read(t, mode).end, end, mode);
  assert.equal(read(t, 'says nothing').ran, null);
  assert.equal(claudeCode().read('no JSON\n', roomOf(emptyFolder(t), 'a'), 'x', null).end, 'error');
});

test('of the Skills only those beyond the two allowed are reported, and what can\'t be read counts as unknown', t => {
  assert.deepEqual(read(t, 'has a Skill').ran?.otherSkills, ['deep-research']);
  for (const mode of ['says no Skills', 'says Skills unreadably', 'says one Skill unreadably']) assert.deepEqual(read(t, mode).ran?.otherSkills, ['unknown'], mode);
});

test('an opening text stands in place of the program\'s own, alone, or the reading doesn\'t count', t => {
  const room = roomOf(emptyFolder(t), 'a');
  const words = claudeCode().words(ours, room);
  assert.equal(words[words.indexOf('--system-prompt-file') + 1], room.opening);
  assert.equal(read(t, 'good', 'You read.').end, 'answered');
  for (const mode of ['another opening', 'more before it', 'no word of what stood before']) assert.equal(read(t, mode, 'You read.').end, 'another message', mode);
  assert.equal(read(t, 'another opening').end, 'answered');
});

test('extra usage that is billed is told', t => {
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, 'x');
  assert.match(claudeCode().read(JSON.stringify({ type: 'rate_limit_event', rate_limit_info: { isUsingOverage: true } }), room, 'x', null).remarks.join(), /billed/);
});
