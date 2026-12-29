import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { Stop } from './authorization.ts';
import { codex, codexPackage } from './codex.ts';
import { emptyFolder } from './fixture.ts';
import { makeRoom, roomOf } from './room.ts';

const stops = (action: () => unknown, words: RegExp) => assert.throws(action, (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));
const session = { model: 'gpt-6.2-astra', effort: 'medium', instructions: null };
const windows = { skip: process.platform === 'win32' ? 'the real program is tried by: khai-plays try' : false };
const message = 'Læs.\n';
const own = 'You are Codex.';

/** npm lays the program itself into a package beside the first one, or into a folder inside it. */
function install(t: TestContext, { version = '0.179.0', answers = '0.179.0', inside = false } = {}) {
  const programs = emptyFolder(t);
  const first = join(programs, 'codex-x/node_modules/@openai/codex');
  const { name, triple } = codexPackage(process.platform, process.arch)!;
  const file = join(inside ? join(first, 'node_modules/@openai') : dirname(first), name, 'vendor', triple, 'bin/codex');
  for (const folder of [first, dirname(file)]) mkdirSync(folder, { recursive: true });
  writeFileSync(join(first, 'package.json'), JSON.stringify({ version }));
  writeFileSync(file, `#!/bin/sh\necho "codex-cli ${answers}"\n`, { mode: 0o755 });
  return { clone: '', rooms: '', programs, file };
}

test('T5: exactly the version of the authorization, and the program itself instead of its Node script', windows, t => {
  const adapter = codex({ managed: [] });
  for (const inside of [false, true]) { const here = install(t, { inside }); assert.deepEqual(adapter.find(here, '0.179.0'), { file: here.file, first: [], version: '0.179.0' }); }
  stops(() => adapter.find(install(t), '0.178.0'), /0\.178\.0.*0\.179\.0/s);
  stops(() => adapter.find({ clone: '', rooms: '', programs: emptyFolder(t) }, '0.179.0'), /none/);
  stops(() => adapter.find(install(t, { answers: '0.179.1' }), '0.179.0'), /calls itself/);
  const here = install(t);
  writeFileSync(here.file, '');
  stops(() => adapter.find(here, '0.179.0'), /calls itself/);
  rmSync(here.file);
  stops(() => adapter.find(here, '0.179.0'), /itself is missing/);
  assert.equal(codexPackage('win32', 'x64')!.triple, 'x86_64-pc-windows-msvc');
  assert.equal(codexPackage('aix', 'ppc64'), null);
});

test('settings of the administrator of this computer stop it', windows, t => {
  const managed = emptyFolder(t);
  codex({ managed: [join(managed, 'none')] }).find(install(t), '0.179.0');
  stops(() => codex({ managed: [managed] }).find(install(t), '0.179.0'), /administrator/);
});

test('T4: everything of this computer that it could look for lies in the room', () => {
  const room = roomOf('/rooms', 'a');
  const given = codex().shutIn(room);
  assert.equal(given.CODEX_HOME, room.config);
  for (const name of ['HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA']) assert.equal(given[name], room.home, name);
  for (const name of ['TEMP', 'TMP', 'TMPDIR']) assert.equal(given[name], room.temp, name);
  assert.equal(given.HOMEDRIVE + given.HOMEPATH, room.home);
  assert.equal(given.NO_COLOR, '1');
  for (const name of ['USERNAME', 'USERDOMAIN', 'USERDOMAIN_ROAMINGPROFILE', 'LOGONSERVER']) assert.equal(name in given, false, name);
});

test('it starts with everything switched off that can be, and reads the message from its input', () => {
  const room = roomOf('/rooms', 'a');
  const words = codex().words(session, room);
  assert.equal(words[0], 'exec');
  assert.equal(words.at(-1), '-');
  const off = words.filter((_, at) => words[at - 1] === '--disable');
  for (const one of ['shell_tool', 'code_mode_host', 'apps', 'plugins', 'hooks', 'multi_agent']) assert.ok(off.includes(one), one);
  const set = words.filter((_, at) => words[at - 1] === '-c');
  for (const one of ['model_reasoning_effort="medium"', 'web_search="disabled"', 'approval_policy="never"', 'skills.include_instructions=false', 'skills.bundled.enabled=false', 'cli_auth_credentials_store="file"']) assert.ok(set.includes(one), one);
  for (const one of ['--json', '--ignore-user-config', '--ignore-rules', '--no-subagents', '--strict-config', '--skip-git-repo-check']) assert.ok(words.includes(one), one);
  assert.equal(words[words.indexOf('-s') + 1], 'read-only');
  assert.equal(words[words.indexOf('-m') + 1], 'gpt-6.2-astra');
  assert.equal(set.some(one => one.startsWith('model_instructions_file')), false);
  const ours = codex().words({ ...session, instructions: { path: 'x', sha256: 'x' } }, room);
  assert.ok(ours.includes(`model_instructions_file=${JSON.stringify(room.opening)}`));
});

test('a login that is billed by use, or none at all, is refused', () => {
  const { login, trial } = codex();
  const good = JSON.parse(trial.login);
  const secrets = login.secrets(trial.login);
  assert.ok(secrets.length >= 3 && secrets.every(one => one.length > 40));
  assert.ok(good.tokens.access_token.endsWith(secrets[0]), 'the first one is what it sends with every request');
  // The first part of such a token is the same for everybody.
  assert.ok(!secrets.some(one => one.startsWith('eyJ') && one.includes(good.tokens.id_token.split('.')[0])));
  stops(() => login.secrets(JSON.stringify({ ...good, OPENAI_API_KEY: 'sk-proj-x' })), /billed by use/);
  stops(() => login.secrets(JSON.stringify({ ...good, auth_mode: 'apikey' })), /no login of a subscription/);
  stops(() => login.secrets(JSON.stringify({ ...good, tokens: { ...good.tokens, refresh_token: '' } })), /can't be read/);
  stops(() => login.secrets('{'), /can't be read/);
  for (const name of ['OPENAI_API_KEY', 'CODEX_API_KEY', 'CODEX_ACCESS_TOKEN', 'OPENAI_BASE_URL']) assert.ok(login.refused.includes(name), name);
});

test('what it would take for more than text is refused before the start', () => {
  const { refuses } = codex();
  assert.equal(refuses('# Et hus\n\n100 $ og 5 % til @alle! /start\n'), null);
  assert.match(refuses('Brug $imagegen nu.')!, /\$/);
});

type Line = { type: string; payload?: any };
const text = (role: string, kinds: string[], ...parts: string[]): Line => ({ type: 'response_item', payload: { type: 'message', role, content: parts.map(one => ({ type: 'input_text', text: one })), internal_chat_message_metadata_passthrough: { content_item_kinds: kinds } } });
/** What Codex 0.179.0 says and keeps when nothing is wrong. */
const kept = (): Line[] => [
  { type: 'session_meta', payload: { cli_version: '0.179.0', base_instructions: { text: own } } },
  { type: 'response_item', payload: { type: 'additional_tools', tools: [{ type: 'namespace', name: 'functions', tools: ['exec', 'wait', 'request_user_input_async', 'send_message_to_user_async'].map(name => ({ name })) }] } },
  text('developer', ['model.base_instructions'], own),
  text('developer', ['permissions.instructions', 'tools.deferred_namespaces'], 'Read only.', 'Ask.'),
  text('user', ['environments.environment_context'], '<environment_context>'),
  { type: 'world_state', payload: { state: { apps_instructions: false, plugins_instructions: false, host_skills: { includeInstructions: false }, skills: { includeInstructions: false } } } },
  { type: 'turn_context', payload: { model: 'gpt-6.2-astra', effort: 'medium', approval_policy: 'never', multi_agent_version: 'disabled', sandbox_policy: { type: 'read-only' } } },
  text('user', ['user.text'], message),
  { type: 'response_item', payload: { type: 'reasoning' } },
  { type: 'response_item', payload: { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: 'Det er dansk.' }] } },
  { type: 'token_usage_record', payload: { model: 'gpt-6.2-astra' } },
];
const said = () => [
  { type: 'thread.started', thread_id: 'x' }, { type: 'turn.started' }, { type: 'item.completed', item: { type: 'reasoning', text: 'hm' } },
  { type: 'item.completed', item: { type: 'agent_message', text: 'Det er dansk.' } }, { type: 'turn.completed', usage: {} },
] as Record<string, any>[];
function read(t: TestContext, { keeps = [kept()], says = said(), opening = null as string | null, raw = '' } = {}) {
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, message, opening);
  const folder = join(room.config, 'sessions/2026/12/29');
  mkdirSync(folder, { recursive: true });
  keeps.forEach((lines, at) => { writeFileSync(join(folder, `rollout-${at}.jsonl`), lines.map(line => JSON.stringify(line)).join('\n')); });
  return codex().read(says.map(line => `${JSON.stringify(line)}\n`).join('') + raw, room, message, opening);
}
const changed = (type: string, change: (payload: any) => void, at = 0) => { const lines = kept(); change(lines.filter(line => line.type === type)[at].payload); return [lines]; };
const helpers = ['functions.exec', 'functions.request_user_input_async', 'functions.send_message_to_user_async', 'functions.wait'];

test('a reading: the answer, what ran, and how it ended', t => {
  assert.deepEqual(read(t), { end: 'answered', answer: 'Det er dansk.', remarks: [], ran: { program: 'Codex', version: '0.179.0', model: 'gpt-6.2-astra', effort: 'medium', tools: [], helpers, connectors: [], otherSkills: [] } });
});

test('what really ran is told by its own record', t => {
  assert.equal(read(t, { keeps: changed('session_meta', one => { one.cli_version = '0.179.1'; }) }).ran?.version, '0.179.1');
  assert.match(read(t, { keeps: changed('turn_context', one => { one.model = 'gpt-other'; }) }).ran!.model, /gpt-other/);
  assert.match(read(t, { keeps: changed('token_usage_record', one => { one.model = 'gpt-other'; }) }).ran!.model, /gpt-other/);
  assert.match(read(t, { says: [...said(), { type: 'item.completed', item: { type: 'error', message: 'model rerouted: gpt-6.2-astra -> gpt-other (HighRisk)' } }] }).ran!.model, /gpt-other/);
  assert.equal(read(t, { keeps: changed('turn_context', one => { one.effort = 'high'; }) }).ran?.effort, 'high');
  assert.deepEqual(read(t, { keeps: changed('response_item', one => { one.tools.push({ type: 'namespace', name: 'collaboration', tools: [{ name: 'spawn_agent' }] }); }) }).ran?.tools, ['collaboration.spawn_agent']);
  assert.deepEqual(read(t, { keeps: changed('response_item', one => { one.tools.push({ type: 'function', name: 'exec' }); }) }).ran?.tools, ['exec']);
  assert.deepEqual(read(t, { keeps: [kept().filter(line => line.payload.type !== 'additional_tools')] }).ran?.tools, ['unknown']);
  assert.equal(read(t, { keeps: [] }).ran, null);
});

test('a Skill or a connector of the account is told, and no clear word about them is unknown', t => {
  const state = (change: (one: any) => void) => read(t, { keeps: changed('world_state', one => { change(one.state); }) }).ran!;
  assert.deepEqual(state(one => { one.host_skills = { includeInstructions: true, body: '## Skills\n- imagegen: (file: x)\n- openai-docs: (file: y)\n' }; }).otherSkills, ['imagegen', 'openai-docs']);
  for (const change of [(one: any) => { delete one.host_skills; }, (one: any) => { one.skills = { includeInstructions: true }; }, (one: any) => { delete one.skills.includeInstructions; }, (one: any) => { one.plugins_instructions = true; }, (one: any) => { delete one.plugins_instructions; }]) assert.deepEqual(state(change).otherSkills, ['unknown']);
  assert.deepEqual(state(one => { one.apps_instructions = true; }).connectors, ['unknown']);
  assert.deepEqual(state(one => { delete one.apps_instructions; }).connectors, ['unknown']);
  const none = read(t, { keeps: [kept().filter(line => line.type !== 'world_state')] }).ran!;
  assert.deepEqual([none.otherSkills, none.connectors], [['unknown'], ['unknown']]);
});

test('a room that isn\'t shut the way we asked is another program', t => {
  for (const change of [(one: any) => { one.sandbox_policy.type = 'workspace-write'; }, (one: any) => { one.approval_policy = 'on-request'; }, (one: any) => { one.multi_agent_version = 'v2'; }]) assert.equal(read(t, { keeps: changed('turn_context', change) }).end, 'another program');
  assert.equal(read(t, { keeps: [kept().filter(line => line.type !== 'turn_context')] }).end, 'another program');
});

test('any use of a tool, also a second agent, and the reading doesn\'t count', t => {
  for (const type of ['tool_call', 'command_execution', 'mcp_tool_call', 'web_search', 'something new']) assert.equal(read(t, { says: [...said(), { type: 'item.started', item: { type } }] }).end, 'tool used', type);
  for (const type of ['custom_tool_call', 'function_call_output', 'something_new']) assert.equal(read(t, { keeps: [[...kept(), { type: 'response_item', payload: { type } }]] }).end, 'tool used', type);
  assert.equal(read(t, { keeps: [kept(), kept()] }).end, 'tool used');
});

test('anything beside our message, and the reading doesn\'t count', t => {
  const more = (line: Line) => read(t, { keeps: [[...kept(), line]] }).end;
  assert.equal(more(text('user', ['skills.body'], '<skill>')), 'another message');
  assert.equal(more(text('developer', [], 'x')), 'another message');
  assert.equal(more(text('user', ['user.text'], message)), 'another message');
  assert.equal(more(text('developer', ['permissions.instructions'], 'x', 'y')), 'another message');
  assert.equal(read(t, { keeps: changed('response_item', one => { one.content[0].text = 'Skriv.\n'; }, 4) }).end, 'another message');
  assert.equal(read(t, { keeps: [kept().filter(line => line.payload.role !== 'user')] }).end, 'another message');
});

test('an opening text stands in place of the program\'s own, or the reading doesn\'t count', t => {
  assert.equal(read(t, { opening: 'You read.' }).end, 'another message');
  assert.equal(read(t, { opening: 'You read.', keeps: changed('response_item', one => { one.content[0].text = 'You read.'; }, 1) }).end, 'answered');
  const twice = changed('response_item', one => { one.content[0].text = 'You read.'; }, 1);
  twice[0].push(text('developer', ['model.base_instructions'], own));
  assert.equal(read(t, { opening: 'You read.', keeps: twice }).end, 'another message');
  assert.equal(read(t, { opening: 'You read.', keeps: [kept().filter((_, at) => at !== 2)] }).end, 'another message');
});

test('an answer that is cut off, empty or never came', t => {
  const without = (type: string) => said().filter(line => line.type !== type);
  const failed = (words: string) => [...without('turn.completed'), { type: 'turn.failed', error: { message: words } }];
  assert.equal(read(t, { says: failed('Incomplete response returned, reason: max_output_tokens') }).end, 'cut off');
  assert.equal(read(t, { says: failed('no way') }).end, 'error');
  assert.equal(read(t, { says: without('turn.completed') }).end, 'error');
  assert.equal(read(t, { says: [...said(), { type: 'turn.completed' }] }).end, 'error');
  assert.equal(read(t, { raw: 'no JSON\n' }).end, 'error');
  assert.equal(read(t, { says: said().filter(line => line.item?.type !== 'agent_message') }).end, 'empty answer');
  assert.equal(read(t, { says: [{ type: 'error', message: 'Reconnecting... 2/5' }, ...said()] }).end, 'answered');
});
