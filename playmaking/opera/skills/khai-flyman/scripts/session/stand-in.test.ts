import assert from 'node:assert/strict';
import { test } from 'node:test';
import { messages, standIn } from './stand-in.ts';

const ask = (url: string, more: object = {}) => fetch(`${url}/v1/messages?beta=true`, { method: 'POST', headers: { authorization: 'Bearer invented' }, body: JSON.stringify({ model: 'm', stream: true, system: [{ type: 'text', text: 'A line.' }, { type: 'text', text: 'You read.' }], messages: [{ role: 'user', content: 'Læs.' }], ...more }) });

test('it answers on this computer only, and keeps what it was asked', async () => {
  const one = await standIn(messages, 'answers');
  try {
    assert.match(one.url, /^http:\/\/127\.0\.0\.1:\d+$/);
    const text = await (await ask(one.url)).text();
    assert.match(text, /message_start[\s\S]*Stand-in\.[\s\S]*end_turn[\s\S]*message_stop/);
    assert.equal((await fetch(`${one.url}/anything`)).status, 404);
    assert.deepEqual(one.asked, [{ login: 'Bearer invented', opening: 'You read.', texts: ['Læs.'], added: 0, tools: [], model: 'm', effort: 'none' }]);
  } finally { await one.close(); }
});

test('it asks for a tool, cuts an answer off, or keeps silent', async () => {
  for (const [way, words] of [['asks for a tool', /tool_use/], ['is cut off', /max_tokens/]] as const) {
    const one = await standIn(messages, way);
    try { assert.match(await (await ask(one.url)).text(), words); } finally { await one.close(); }
  }
  const silent = await standIn(messages, 'keeps silent');
  await assert.rejects(fetch(`${silent.url}/v1/messages`, { method: 'POST', body: '{"messages":[]}', signal: AbortSignal.timeout(300) }));
  assert.equal(silent.asked.length, 1);
  await silent.close();
});
