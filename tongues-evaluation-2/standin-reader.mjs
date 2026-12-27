// Stand-in for the reader on this machine. It answers in the asked form and finds nothing. No model is reached.
// node standin-reader.mjs <port> <request log>
import { appendFileSync } from 'node:fs';
import http from 'node:http';
import zlib from 'node:zlib';

const [port, log] = process.argv.slice(2);
const none = Object.fromEntries([...'ABCDEF'].map(letter => [letter, null]));
const FIRST = JSON.stringify({ strongest: none, most: [] });
const SECOND = JSON.stringify({ entries: [], breaches: [], notes: [], first_language: none });
http.createServer((request, reply) => {
  const parts = [];
  request.on('data', part => parts.push(part));
  request.on('end', () => {
    let body = Buffer.concat(parts);
    if (request.headers['content-encoding'] === 'zstd') body = zlib.zstdDecompressSync(body);
    const b = body.toString();
    appendFileSync(log, `${JSON.stringify({ u: `${request.method} ${request.url}`, b })}\n`);
    if (request.method !== 'POST' || !request.url.endsWith('/responses')) { reply.writeHead(404, { 'content-type': 'application/json' }); return reply.end('{}'); }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    const text = b.includes('Now read the same six transcripts again') ? SECOND : FIRST;
    const item = { type: 'message', id: `msg_${id}`, role: 'assistant', status: 'completed', content: [{ type: 'output_text', text, annotations: [] }] };
    const base = { id: `resp_${id}`, object: 'response', model: JSON.parse(b).model, status: 'in_progress', output: [] };
    const usage = { input_tokens: 10, input_tokens_details: { cached_tokens: 0 }, output_tokens: 2, output_tokens_details: { reasoning_tokens: 0 }, total_tokens: 12 };
    reply.writeHead(200, { 'content-type': 'text/event-stream' });
    [['response.created', { response: base }], ['response.output_item.added', { output_index: 0, item }], ['response.output_item.done', { output_index: 0, item }], ['response.completed', { response: { ...base, status: 'completed', output: [item], usage } }]]
      .forEach(([type, data], i) => reply.write(`event: ${type}\ndata: ${JSON.stringify({ type, sequence_number: i, ...data })}\n\n`));
    reply.end();
  });
}).listen(Number(port), '127.0.0.1');
