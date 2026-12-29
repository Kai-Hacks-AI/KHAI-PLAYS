// For the tests only: behaves like Claude Code in the way its first argument names. It speaks to nobody.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hashOf } from './sent.ts';

const [wanted, ...words] = process.argv.slice(2);
// In the trial before a reading nothing is wrong yet.
const mode = process.env.ANTHROPIC_BASE_URL?.startsWith('http://127.0.0.1:') ? 'good' : wanted;
const after = (flag: string) => words[words.indexOf(flag) + 1];
const config = process.env.CLAUDE_CONFIG_DIR!;
const login = join(config, '.credentials.json');
const say = (event: object) => process.stdout.write(`${JSON.stringify(event)}\n`);
const message = readFileSync(0, 'utf8');
const model = after('--model');
const version = mode === 'another version' ? '9.9.9' : '2.1.351';
const session = '11111111-2222-3333-4444-555555555555';

writeFileSync(join(process.env.TEMP!, 'seen.json'), JSON.stringify({ words, variables: Object.keys(process.env).sort(), folder: process.cwd(), login: createHash('sha256').update(readFileSync(login)).digest('hex') }));
if (mode === 'with a child that stays') {
  const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'inherit' });
  writeFileSync(join(process.env.TEMP!, 'pids'), `${process.pid} ${child.pid}`);
  setInterval(() => {}, 1000);
} else {
  if (mode === 'renews' || mode === 'renews and fails') {
    const old = JSON.parse(readFileSync(login, 'utf8'));
    old.claudeAiOauth.accessToken = old.claudeAiOauth.accessToken.replace(/.{8}$/, 'RENEWED1');
    writeFileSync(login, JSON.stringify(old));
  }
  if (mode === 'breaks the login') writeFileSync(login, '{"claudeAiOauth":');
  if (mode === 'keeps the login') writeFileSync(join(config, 'debug.log'), `x\\u0022${JSON.parse(readFileSync(login, 'utf8')).claudeAiOauth.accessToken.slice(20, 60)}`);
  if (mode === 'renews and fails') process.exit(3);
  if (mode === 'says nothing') process.exit(0);
  say({ type: 'system', subtype: 'init', session_id: session, tools: mode === 'has a tool' ? ['Bash'] : [], mcp_servers: mode === 'has a connector' ? [{ name: 'mail', status: 'connected' }] : [], model: mode === 'another model' ? 'claude-haiku-5-5' : model, claude_code_version: mode === 'begins as another version' ? '9.9.9' : version, ...(mode === 'says no Skills' ? {} : { skills: mode === 'has a Skill' ? ['doctor', 'deep-research'] : mode === 'says Skills unreadably' ? 'doctor' : mode === 'says one Skill unreadably' ? ['doctor', { name: 'deep-research' }] : ['doctor', 'plugin-authoring'] }), apiKeySource: mode === 'billed' ? 'ANTHROPIC_API_KEY' : 'none' });
  const line = (type: string, more: object) => JSON.stringify({ type, sessionId: session, ...more });
  const effort = mode === 'another effort' ? 'high' : after('--effort');
  const folder = join(config, 'projects', 'work');
  mkdirSync(folder, { recursive: true });
  const block = (text: string) => ({ type: 'text', text });
  const opening = words.includes('--system-prompt-file') ? readFileSync(after('--system-prompt-file'), 'utf8') : 'You are an agent.\n\nBe brief.';
  const turned = (text: string) => text.split('\n').reverse().join('\n');
  const before = mode === 'its own words in another order' ? [turned(opening)] : mode === 'more before it' ? [opening, 'And more.'] : [mode === 'another opening' ? 'Be strict.' : mode === 'a word more of its own' ? `${opening}\nBe kind.` : opening];
  const shape = { system: ['You are a Claude agent.', ...before].map(block), tools: [] };
  const own = { role: 'user', content: [...(mode === 'tells whose login it is' ? [block('<system-reminder>\nThe address is nobody@example.org.\n</system-reminder>\n')] : []), block(mode === 'another message' ? `${message} and more` : message)] };
  const note = { role: 'system', content: [block(`# Environment\n - Folder: ${process.cwd()}\n\nToday's date is 2027-01-02.`)] };
  const sent = [own, ...(mode === 'hears twice' ? [own] : []), note, ...(mode === 'a file came along' ? [{ role: 'system', content: [block('A file.')] }] : [])];
  const kept = [
    line('user', { message: { role: 'user', content: message } }),
    line('attachment', { attachment: { type: 'date' } }),
    ...(mode === 'notes for itself' ? [line('attachment', { attachment: { type: 'credential_org', organizationUuid: session } })] : []),
    ...(mode === 'no word of what stood before' ? [] : [line('api-request-shape', { shapeHash: hashOf(shape), shape })]),
    ...sent.map(one => line('api-request-blob', { hash: hashOf(one), message: one })),
    line('api-request', { version, shapeHash: hashOf(shape), params: { model, output_config: { effort } }, keep: 0, tail: sent.map(hashOf) }),
  ];
  if (mode !== 'keeps no session') writeFileSync(join(folder, `${session}.jsonl`), kept.join('\n'));
  const text = mode === 'empty answer' ? ' ' : 'Jeg læste det.\nDet er dansk.';
  const content: object[] = [{ type: 'thinking', thinking: 'hm' }, { type: 'text', text }];
  if (mode === 'uses a tool') content.push({ type: 'tool_use', name: 'Bash', input: {} });
  say({ type: 'assistant', session_id: session, message: { model: mode === 'a second model' ? 'claude-haiku-5-5' : model, content } });
  if (mode === 'a broken line') process.stdout.write('{"type":\n');
  if (mode === 'no end') process.exit(0);
  say({ type: 'result', subtype: mode === 'an error' ? 'error_during_execution' : 'success', is_error: mode === 'an error' || mode === 'an error called success', num_turns: mode === 'goes on' ? 2 : 1, stop_reason: mode === 'cut off' ? 'max_tokens' : mode === 'refuses' ? 'refusal' : 'end_turn', result: text, modelUsage: { [model]: {} } });
  if (mode === 'two ends') say({ type: 'result', subtype: 'success', is_error: false, num_turns: 1, stop_reason: 'end_turn' });
  process.exitCode = mode === 'ends with 3' ? 3 : 0;
}
