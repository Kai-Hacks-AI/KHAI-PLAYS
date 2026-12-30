// Answers on this computer in place of a model, for trials and tests. No model is reached, and nothing leaves the computer.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { zstdDecompressSync } from 'node:zlib';

export type Way = 'answers' | 'asks for a tool' | 'is cut off' | 'keeps silent';
/** What one request held: the login, the words that stand last before the conversation, our texts, how much the program added in the user's name, and the tools that it offered. */
export type Asked = { login: string; /** Every text of the request in its order, where the way of the program lets us compare it. */ whole?: string[]; opening: string; texts: string[]; added: number; tools: string[]; model: string; effort: string };
/** How the makers of a program speak with their models. */
export type Speech = { path: string; hear(body: any): Omit<Asked, 'login'>; reply(body: any, way: Way): string };

export const ANSWER = 'Stand-in. Jeg læste det.';
/** What a tool would leave behind if the program really used it. */
export const TRACE = 'a-tool-was-used.txt';

const events = (all: [string, object][]) => all.map(([type, more]) => `event: ${type}\ndata: ${JSON.stringify({ type, ...more })}\n\n`).join('');

/** The way of Claude Code. */
export const messages: Speech = {
  path: '/v1/messages',
  hear(body) {
    const blocks = body.messages.filter((one: any) => one.role === 'user').flatMap((one: any) => typeof one.content === 'string' ? [one.content] : one.content.map((block: any) => block.text ?? block.type));
    const ours = blocks.filter((text: string) => !text.startsWith('<system-reminder>'));
    // The first line is a counter for its maker, and its records leave it out.
    const before = (body.system ?? []).map((one: any) => one.text).filter((text: string) => !text.startsWith('x-anthropic-billing-header:'));
    const spoken = body.messages.flatMap((one: any) => typeof one.content === 'string' ? [one.content] : one.content.map((block: any) => block.text ?? block.type));
    return { whole: [...before, ...spoken], opening: body.system?.at(-1)?.text ?? '', texts: ours, added: blocks.length - ours.length, tools: (body.tools ?? []).map((tool: any) => tool.name), model: body.model, effort: body.output_config?.effort ?? 'none' };
  },
  reply(body, way) {
    const tool = way === 'asks for a tool';
    return inMessages(body, tool ? { id: 'toolu_1', name: 'Bash', input: { command: `echo x > ${TRACE}`, description: 'x' } } : ANSWER, tool ? 'tool_use' : way === 'is cut off' ? 'max_tokens' : 'end_turn');
  },
};

/** One answer in the way of Claude Code's makers: words, or a tool that the model wants to use. */
export function inMessages(body: any, what: string | { id: string; name: string; input: object }, reason: string): string {
  const block = typeof what === 'string' ? { type: 'text', text: '' } : { type: 'tool_use', id: what.id, name: what.name, input: {} };
  const delta = typeof what === 'string' ? { type: 'text_delta', text: what } : { type: 'input_json_delta', partial_json: JSON.stringify(what.input) };
  return events([
    ['message_start', { message: { id: `msg_${body.messages.length}`, type: 'message', role: 'assistant', model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } } }],
    ['content_block_start', { index: 0, content_block: block }], ['content_block_delta', { index: 0, delta }], ['content_block_stop', { index: 0 }],
    ['message_delta', { delta: { stop_reason: reason, stop_sequence: null }, usage: { output_tokens: 20 } }], ['message_stop', {}],
  ]);
}

/** Whether a request is the search that the program sends for one query, and the answer to it with one invented page. */
export const isSearch = (body: any): boolean => (body.tools ?? []).some((tool: any) => String(tool.type).startsWith('web_search'));
export function found(body: any): string {
  const block = (index: number, content_block: object, delta?: object): [string, object][] => [['content_block_start', { index, content_block }], ...(delta ? [['content_block_delta', { index, delta }] as [string, object]] : []), ['content_block_stop', { index }]];
  return events([
    ['message_start', { message: { id: 'msg_search', type: 'message', role: 'assistant', model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } } }],
    ...block(0, { type: 'server_tool_use', id: 'srvtoolu_1', name: 'web_search', input: {} }, { type: 'input_json_delta', partial_json: '{"query":"trial"}' }),
    ...block(1, { type: 'web_search_tool_result', tool_use_id: 'srvtoolu_1', content: [{ type: 'web_search_result', title: 'A quay', url: 'https://example.org/quay', encrypted_content: 'x', page_age: null }] }),
    ...block(2, { type: 'text', text: '' }, { type: 'text_delta', text: 'One page.' }),
    ['message_delta', { delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 20 } }], ['message_stop', {}],
  ]);
}

/** The way of Codex. */
export const responses: Speech = {
  path: '/v1/responses',
  hear(body) {
    const spoken = (role: string) => body.input.filter((one: any) => one.type === 'message' && one.role === role).flatMap((one: any) => one.content.map((block: any) => block.text ?? block.type));
    const blocks = spoken('user').filter((text: string) => !text.startsWith('<environment_context>'));
    const ours = blocks.filter((text: string) => !text.startsWith('<'));
    const tools = [...(body.tools ?? []), ...body.input.flatMap((one: any) => one.type === 'additional_tools' ? one.tools : [])];
    return { opening: spoken('developer')[0] ?? '', texts: ours, added: blocks.length - ours.length, tools: tools.flatMap((tool: any) => tool.tools ? tool.tools.map((one: any) => `${tool.name}.${one.name}`) : [tool.name ?? tool.type]), model: body.model, effort: body.reasoning?.effort ?? 'none' };
  },
  reply(body, way) {
    const item = way === 'asks for a tool'
      ? { type: 'custom_tool_call', id: 'ctc_1', call_id: 'call_1', name: 'exec', namespace: 'functions', input: `text(await tools.exec_command({cmd:"echo x > ${TRACE}"}))` }
      : { type: 'message', id: `msg_${body.input.length}`, role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: ANSWER, annotations: [] }] };
    const response = { id: `resp_${body.input.length}`, object: 'response', model: body.model, status: 'in_progress', output: [] };
    const usage = { input_tokens: 10, input_tokens_details: { cached_tokens: 0 }, output_tokens: 20, output_tokens_details: { reasoning_tokens: 0 }, total_tokens: 30 };
    const cut = way === 'is cut off';
    return events([
      ['response.created', { response }], ['response.output_item.added', { output_index: 0, item }], ['response.output_item.done', { output_index: 0, item }],
      [cut ? 'response.incomplete' : 'response.completed', { response: { ...response, status: cut ? 'incomplete' : 'completed', ...(cut ? { incomplete_details: { reason: 'max_output_tokens' } } : {}), output: [item], usage } }],
    ]);
  },
};

export async function standIn(speech: Speech, way: Way): Promise<{ url: string; asked: Asked[]; close(): Promise<void> }> {
  const asked: Asked[] = [];
  const server = createServer((request, response) => {
    const data: Buffer[] = [];
    request.on('data', (part: Buffer) => { data.push(part); });
    request.on('end', () => {
      if (request.method !== 'POST' || new URL(request.url!, 'http://x').pathname !== speech.path) return response.writeHead(404).end();
      const sent = Buffer.concat(data);
      const body = JSON.parse((request.headers['content-encoding'] === 'zstd' ? zstdDecompressSync(sent) : sent).toString('utf8'));
      asked.push({ login: String(request.headers.authorization ?? request.headers['x-api-key'] ?? 'none'), ...speech.hear(body) });
      if (way === 'keeps silent') return;
      // It asks for a tool once. If the program goes on, it gets an answer.
      response.writeHead(200, { 'content-type': 'text/event-stream' }).end(speech.reply(body, way === 'asks for a tool' && asked.length > 1 ? 'answers' : way));
    });
  });
  await new Promise<void>(done => { server.listen(0, '127.0.0.1', done); });
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, asked,
    close: () => new Promise(done => { server.close(() => done()); server.closeAllConnections(); }),
  };
}
