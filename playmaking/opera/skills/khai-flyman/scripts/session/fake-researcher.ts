// For the tests only: behaves like Claude Code with a search and a tool to open a page, in the way its first argument names. In a trial it does what the stand-in asks for, and otherwise what its part does.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hashOf } from './sent.ts';

type Item = Record<string, any>;
const [wanted, ...words] = process.argv.slice(2);
const url = process.env.ANTHROPIC_BASE_URL;
const mode = wanted.startsWith('trial: ') ? url ? wanted.slice(7) : 'good' : url ? 'good' : wanted;
const after = (flag: string) => words.includes(flag) ? words[words.indexOf(flag) + 1] : null;
const config = process.env.CLAUDE_CONFIG_DIR!;
const token = JSON.parse(readFileSync(join(config, '.credentials.json'), 'utf8')).claudeAiOauth.accessToken;
const say = (event: object) => process.stdout.write(`${JSON.stringify(event)}\n`);
const text = (one: string) => ({ type: 'text', text: one });
const message = readFileSync(0, 'utf8');
const [model, effort] = [after('--model')!, after('--effort')!];
const folder = join(config, 'projects', 'work');
mkdirSync(folder, { recursive: true });
const conversation = after('--resume') ?? 'd1111111-2222-3333-4444-555555555555';
const note = (item: Item) => { appendFileSync(join(folder, `${conversation}.jsonl`), `${JSON.stringify(item)}\n`); };
const door: string = JSON.parse(after('--mcp-config')!).mcpServers.web.url;
writeFileSync(join(process.env.TEMP!, 'seen.json'), JSON.stringify({ words: words.map(word => word.replaceAll(door, '<door>')), variables: Object.keys(process.env).sort() }));

const tools = ['WebSearch', 'mcp__web__open', ...(mode === 'has a shell' ? ['Bash'] : [])];
say({ type: 'system', subtype: 'init', session_id: conversation, tools, mcp_servers: [{ name: 'web', status: mode === 'finds no web' ? 'failed' : 'connected' }, ...(mode === 'has a connector' ? [{ name: 'mail', status: 'connected' }] : [])], model, claude_code_version: '2.1.358', skills: ['doctor', 'plugin-authoring'], apiKeySource: 'none' });

const opening = after('--system-prompt-file');
const shape = { system: [text('You are a Claude agent.'), ...(opening ? [text(readFileSync(opening, 'utf8'))] : [])], tools: tools.map(name => ({ name })) };
note({ type: 'api-request-shape', shapeHash: hashOf(shape), shape });
const talk: Item[] = [{ role: 'user', content: [text(message)] }, { role: 'system', content: [text(`# Environment\n - Folder: ${process.cwd()}\nToday's date is 2027-01-02.`)] }];

const call = async (name: string, input: object) => (await (await fetch(door, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: input } }) })).json() as Item).result;
const post = async (body: object) => {
  const response = await fetch(`${url}/v1/messages?beta=true`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  return (await response.text()).split('\n').filter(line => line.startsWith('data: ')).map(line => JSON.parse(line.slice(6)) as Item);
};
/** Does what a tool does, and says what goes back to the model. */
async function use(name: string, input: Item): Promise<{ words: string; refused: boolean }> {
  if (name === 'mcp__web__open') { const { content, isError } = await call('open', input); return { words: content[0].text, refused: isError }; }
  if (name !== 'WebSearch') return { words: `No such tool available: ${name}`, refused: true };
  const { behavior, message: why } = mode === 'asks nobody' ? { behavior: 'allow' } as Item : JSON.parse((await call('may', { tool_name: name, input })).content[0].text);
  if (behavior !== 'allow') return { words: why, refused: true };
  if (url) await post({ model, output_config: { effort }, tools: [{ type: 'web_search_20250305', name: 'web_search' }], system: [], messages: [{ role: 'user', content: [text(`Perform a web search for the query: ${input.query}${mode === 'tells too much' ? `\n${message}` : ''}`)] }] });
  return { words: `Web search results for query: "${input.query}"`, refused: false };
}

const parts: Item[] = mode === 'looks nowhere' ? [] : [
  { name: 'WebSearch', input: { query: 'gadelygter 1846' } }, { name: 'WebSearch', input: { query: 'lygte | olie' } }, { name: 'WebSearch', input: { query: 'noget om nogen@example.org' } },
  { name: 'mcp__web__open', input: { url: 'https://example.org/home/lygte' } }, { name: 'mcp__web__open', input: { url: 'https://example.org/gone' } }, { name: 'mcp__web__open', input: { url: 'http://example.org/' } },
];
let answer = mode === 'says nothing' ? ' ' : 'Jeg fandt en lygte.';
for (let number = 1; ; number++) {
  if (mode === 'says more later' && number === 2) talk.push({ role: 'system', content: [text('Be kind.')] });
  for (const one of talk) note({ type: 'api-request-blob', hash: hashOf(one), message: one });
  note({ type: 'api-request', id: String(number), version: '2.1.358', shapeHash: hashOf(shape), params: { model, output_config: { effort } }, keep: 0, tail: talk.map(hashOf) });
  let next = parts[number - 1];
  if (url) {
    const events = await post({ model, output_config: { effort }, ...shape, messages: talk });
    const block = events.find(one => one.type === 'content_block_start')!.content_block;
    const { delta } = events.find(one => one.type === 'content_block_delta')!;
    next = block.type === 'tool_use' ? { name: block.name, input: JSON.parse(delta.partial_json) } : undefined!;
    answer = delta.text ?? '';
  }
  if (mode === 'never ends') await new Promise(done => { setTimeout(done, 60_000); });
  const said = { role: 'assistant', content: [next ? { type: 'tool_use', id: `toolu_${number}`, ...next } : text(answer)] };
  say({ type: 'assistant', session_id: conversation, message: { model, ...said } });
  talk.push(said);
  if (!next) break;
  const { words: back, refused } = await use(next.name, next.input);
  talk.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: `toolu_${number}`, content: [text(back)], is_error: refused }] });
}
say({ type: 'result', subtype: 'success', is_error: mode === 'ends with an error', num_turns: 3, stop_reason: 'end_turn', result: answer, modelUsage: { [model]: {} } });
