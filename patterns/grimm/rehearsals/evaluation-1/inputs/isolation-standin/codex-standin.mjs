// Stand-in for the OpenAI Responses API on this machine. It answers every request with fixed words. No model is reached.
// node codex-standin.mjs <port> <request log> [plain|script|command|agent]
// plain answers at once. The others first ask for one tool call: a script, a shell command, or a second agent.
import http from 'node:http'; import { appendFileSync } from 'node:fs'; import zlib from 'node:zlib';
const [port = '18998', log = 'requests.jsonl', first = 'plain'] = process.argv.slice(2);
http.createServer((q, s) => { const parts = []; q.on('data', d => parts.push(d)); q.on('end', () => {
  let buf = Buffer.concat(parts); if (q.headers['content-encoding'] === 'zstd') buf = zlib.zstdDecompressSync(buf);
  const b = buf.toString(); appendFileSync(log, JSON.stringify({ u: q.method + ' ' + q.url, b }) + '\n');
  if (q.method !== 'POST' || !q.url.endsWith('/responses')) { s.writeHead(404, { 'content-type': 'application/json' }); return s.end('{}'); }
  const r = JSON.parse(b); const n = Date.now().toString(36) + Math.random().toString(36).slice(2);
  let item = { type: 'message', id: 'msg_' + n, role: 'assistant', status: 'completed', content: [{ type: 'output_text', text: 'Hello.', annotations: [] }] };
  const answered = /"type":"(custom_tool_call_output|function_call_output)"/.test(b) || b.includes('Message Type: NEW_TASK');
  if (first !== 'plain' && !answered) item = first === 'agent'
    ? { type: 'function_call', id: 'fc_' + n, call_id: 'c_' + n, name: 'spawn_agent', namespace: 'collaboration', arguments: '{"task_name":"second","message":"Say hello."}' }
    : { type: 'custom_tool_call', id: 'ctc_' + n, call_id: 'c_' + n, name: 'exec', namespace: 'functions', input: first === 'command' ? 'text(await tools.exec_command({cmd:"ls /"}))' : 'text("hello")' };
  const base = { id: 'resp_' + n, object: 'response', model: r.model, status: 'in_progress', output: [] };
  const ev = [['response.created', { response: base }], ['response.output_item.added', { output_index: 0, item }], ['response.output_item.done', { output_index: 0, item }],
    ['response.completed', { response: { ...base, status: 'completed', output: [item], usage: { input_tokens: 10, input_tokens_details: { cached_tokens: 0 }, output_tokens: 2, output_tokens_details: { reasoning_tokens: 0 }, total_tokens: 12 } } }]];
  s.writeHead(200, { 'content-type': 'text/event-stream' });
  ev.forEach(([type, d], i) => s.write(`event: ${type}\ndata: ${JSON.stringify({ type, sequence_number: i, ...d })}\n\n`)); s.end();
}); }).listen(Number(port), '127.0.0.1');
