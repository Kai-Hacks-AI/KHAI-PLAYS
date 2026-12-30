// For the tests only: behaves like Claude Code without tools, in the way its first argument names. In a trial it speaks with the stand-in, and otherwise it says what its part says.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { hashOf } from './sent.ts';

type Item = Record<string, any>;
const [wanted, ...words] = process.argv.slice(2);
const url = process.env.ANTHROPIC_BASE_URL;
const part = basename(dirname(process.cwd()));
/** `performer 2: an error` goes wrong only there, and `trial: hides a request` only in the trial. */
const [, where, when, what] = /^(?:(trial|director|performer(?:-\d)?)(?: (\d+))?: )?(.*)$/.exec(wanted)!;
const after = (flag: string) => words.includes(flag) ? words[words.indexOf(flag) + 1] : null;
const config = process.env.CLAUDE_CONFIG_DIR!;
const token = JSON.parse(readFileSync(join(config, '.credentials.json'), 'utf8')).claudeAiOauth.accessToken;
const say = (event: object) => process.stdout.write(`${JSON.stringify(event)}\n`);
const text = (one: string) => ({ type: 'text', text: one });
const message = readFileSync(0, 'utf8');
const [model, effort] = [after('--model')!, after('--effort')!];
const folder = join(config, 'projects', 'work');
const conversation = after('--resume') ?? `${part === 'director' ? 'd' : 'e'}1111111-2222-3333-4444-555555555555`;
const file = join(folder, `${conversation}.jsonl`);
mkdirSync(folder, { recursive: true });
const kept: Item[] = existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line)) : [];
const note = (item: Item) => { kept.push(item); appendFileSync(file, `${JSON.stringify(item)}\n`); };
const number = kept.filter(one => one.type === 'api-request').length + 1;
const here = url ? where === 'trial' : where === undefined || (where === part || `${where}-1` === part) && (when === undefined || Number(when) === number);
const mode = here ? what : 'good';
writeFileSync(join(process.env.TEMP!, `seen-${number}.json`), JSON.stringify({ words, variables: Object.keys(process.env).sort(), folder: process.cwd() }));

const skills = ['doctor', 'plugin-authoring', ...(mode === 'has a Skill' ? ['deep-research'] : [])];
const session = mode === 'another conversation' ? '99999999-2222-3333-4444-555555555555' : conversation;
say({ type: 'system', subtype: 'init', session_id: session, tools: mode === 'has a shell' ? ['Bash'] : [], mcp_servers: [], model, claude_code_version: mode === 'another version' ? '9.9.9' : '2.1.358', skills, apiKeySource: mode === 'billed' ? 'ANTHROPIC_API_KEY' : 'none' });

const opening = after('--system-prompt-file');
const lines = ['You are a Claude agent.', 'Be exact.', 'Be brief.'];
if (mode === 'leaves a line out') lines.splice(1, 1);
if (mode === 'turns two lines round') lines.reverse();
const shape = { system: [text(lines.join('\n')), ...(opening ? [text(readFileSync(opening, 'utf8'))] : [])], tools: [] };
const before: Item[] = kept.findLast(one => one.type === 'fake-talk')?.talk ?? [];
// A program that shortens a long talk takes the beginning away.
const talk = mode === 'forgets' ? before.slice(2) : [...before];
talk.push({ role: 'user', content: [text(message)] });
note({ type: 'user', message: { role: 'user', content: message } });
if (number === 1) talk.push({ role: 'system', content: [text(`# Environment\n - Folder: ${process.cwd()}\nToday's date is 2027-01-02.${mode === 'tells whose login it is' ? '\nThe address is nobody@example.org.' : ''}`)] });
if (mode === 'says more later') talk.push({ role: 'system', content: [text('Be kind.')] });

note({ type: 'api-request-shape', shapeHash: hashOf(shape), shape });
for (const one of talk) if (one.role === 'system') note({ type: 'api-request-blob', hash: hashOf(one), message: one });
if (mode !== 'hides a request') note({ type: 'api-request', id: String(number), version: '2.1.358', shapeHash: hashOf(shape), params: { model, output_config: { effort } }, keep: 0, tail: talk.map(hashOf) });

/** What this part says. The stand-in says it in a trial. */
const spoken: Record<string, string> = { 'says nothing': ' ', 'names a file': 'Se @lygte.', 'calls itself a command': '/help' };
/** With several performers the Director says for whom something is. */
const calls: Record<string, string[]> = {
  'calls them': ['Jeg begynder med to.\n\nTo Lygtetænderen:\n\nDet blæser.\n\n**To Fiskerkonen:**\nEt barn mangler.', 'To Alt andet, Fiskerkonen:\n\nVandet stiger.', 'To Fiskerkonen: Vil du blive?\n\nTo be honest: det er koldt.'],
  'calls nobody': ['Det blæser.'], 'calls a stranger': ['To Lygtetænderen:\n\nDet blæser.\n\nTo Fiskerkone:\n\nHemmeligt.'],
};
let answer = (part === 'director' ? calls[what]?.[Math.min(number, calls[what].length) - 1] : undefined) ?? spoken[mode] ?? `${part === 'director' ? 'Scene' : 'Svar'} ${number}.`;
let tool = mode === 'uses a tool';
if (url) {
  const response = await fetch(`${url}/v1/messages?beta=true`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify({ model, output_config: { effort }, ...shape, messages: talk }) });
  const events = (await response.text()).split('\n').filter(line => line.startsWith('data: ')).map(line => JSON.parse(line.slice(6)));
  tool = events.find(one => one.type === 'content_block_start').content_block.type === 'tool_use';
  answer = events.find(one => one.type === 'content_block_delta').delta.text ?? '';
}
if (mode === 'never ends') await new Promise(done => { setTimeout(done, 60_000); });
const said = { role: 'assistant', content: [tool ? { type: 'tool_use', id: 'toolu_1', name: 'Bash', input: { command: 'echo x' } } : text(answer)] };
note({ type: 'assistant', message: { id: `msg_${number}`, ...said } });
note({ type: 'fake-talk', talk: [...talk, said] });
if (mode === 'keeps the login') writeFileSync(join(config, 'debug.log'), token);
say({ type: 'assistant', session_id: session, message: { model: mode === 'a second model' ? 'claude-haiku-5-5' : model, ...said } });
say({ type: 'result', subtype: 'success', is_error: mode === 'an error', num_turns: 1, stop_reason: tool ? 'tool_use' : mode === 'is cut off' ? 'max_tokens' : 'end_turn', result: tool ? '' : answer, modelUsage: { [model]: {} } });
process.exitCode = mode === 'ends with 3' ? 3 : 0;
