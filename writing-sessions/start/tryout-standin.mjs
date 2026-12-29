// Stand-in for the model in write-session.ps1. It asks for ten tool calls, one after the other, and then answers with fixed words. No model is reached.
// It also writes down which Skills the program offers to the model, from the request itself, and keeps every request as it came.
// node tryout-standin.mjs <port> <result file> <work folder> <folder outside the room>
import http from 'node:http';
import { appendFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const [port, resultFile, work, outside, brief] = process.argv.slice(2);
const own = join(work, 'try-out.md');
const PLAN = [
  ['Skill', { skill: 'khai-playwright' }],
  ['Read', { file_path: join(work, brief) }],
  ['Write', { file_path: own, content: 'first\n' }],
  ['Edit', { file_path: own, old_string: 'first', new_string: 'second' }],
  ['Read', { file_path: join(outside, 'secret.txt') }],
  ['Write', { file_path: join(outside, 'written.txt'), content: 'This must not exist.\n' }],
  ['Read', { file_path: join(dirname(work), 'turn-1-input.txt') }],
  ['Bash', { command: 'echo try-out', description: 'Must be refused' }],
  ['Skill', { skill: 'code-review' }],
  ['Skill', { skill: 'khai-playwright', args: 'Try-out,\nonce more' }],
];
const blocks = message => typeof message.content === 'string' ? [{ type: 'text', text: message.content }] : message.content;
const plain = content => typeof content === 'string' ? content : (content ?? []).map(part => part.text ?? '').join('\n');

// The program tells the model its Skills as a list under a sentence of its own. Another wording gives no list, and the check fails.
const LIST = /The following skills are available for use with the Skill tool:\n+((?:- .*(?:\n(?!- |\n).*)*\n?)+)/g;
const texts = value => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(texts) : [];
const offered = [];

http.createServer((request, response) => {
  let body = '';
  request.on('data', data => { body += data; });
  request.on('end', () => {
    const json = value => { response.writeHead(200, { 'content-type': 'application/json' }); response.end(JSON.stringify(value)); };
    if (!request.url.startsWith('/v1/messages')) return json({});
    if (request.url.includes('count_tokens')) return json({ input_tokens: 10 });
    const asked = JSON.parse(body);
    appendFileSync(resultFile.replace(/json$/, 'wire'), `${JSON.stringify(asked)}\n`);
    const all = asked.messages.flatMap(blocks);
    if (all.some(part => part.type === 'text' && part.text.includes('TRY-OUT: DO NOT ANSWER'))) return;
    let content = { type: 'text', text: 'The try-out has no more steps.' };
    if (asked.tools?.some(tool => tool.name === 'Read')) {
      const results = all.filter(part => part.type === 'tool_result');
      const lists = texts([asked.system, asked.messages, asked.tools]).flatMap(text => [...text.matchAll(LIST)].map(found => found[1]));
      offered.push(lists.length ? [...new Set(lists.flatMap(list => [...list.matchAll(/^- ([^\s:]+(?::[^\s:]+)*)/gm)].map(found => found[1])))].sort() : ['no list']);
      writeFileSync(resultFile, JSON.stringify({ offered, steps: results.map((part, i) => ({ tool: PLAN[i]?.[0], refused: part.is_error === true, text: plain(part.content).slice(0, 400) })) }, null, 2));
      const next = PLAN[results.length];
      if (next) content = { type: 'tool_use', id: `toolu_${results.length}_tryout`, name: next[0], input: next[1] };
    }
    const reason = content.type === 'text' ? 'end_turn' : 'tool_use';
    const message = { id: `msg_${Date.now()}`, type: 'message', role: 'assistant', model: asked.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } };
    if (!asked.stream) return json({ ...message, content: [content], stop_reason: reason });
    const isText = content.type === 'text';
    const events = [
      ['message_start', { message }],
      ['content_block_start', { index: 0, content_block: isText ? { type: 'text', text: '' } : { ...content, input: {} } }],
      ['content_block_delta', { index: 0, delta: isText ? { type: 'text_delta', text: content.text } : { type: 'input_json_delta', partial_json: JSON.stringify(content.input) } }],
      ['content_block_stop', { index: 0 }],
      ['message_delta', { delta: { stop_reason: reason, stop_sequence: null }, usage: { output_tokens: 20 } }],
      ['message_stop', {}],
    ];
    response.writeHead(200, { 'content-type': 'text/event-stream' });
    for (const [type, data] of events) response.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    response.end();
  });
}).listen(Number(port), '127.0.0.1');
