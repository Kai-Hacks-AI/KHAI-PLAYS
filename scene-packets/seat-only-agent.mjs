#!/usr/bin/env node
// Stand-in for a model that knows nothing about the scene driver except seat.txt. No model is called.
// It takes the form of its answer and the files to read from that text, follows the links and `uses`
// of persona.md, and fails if a file of its folder stays unread.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const rules = readFileSync(process.argv[process.argv.indexOf('--append-system-prompt-file') + 1], 'utf8');
const form = rules.split('\n').find(line => line.startsWith('{') && line.endsWith('}'));
if (!form) throw new Error('seat.txt shows no form for the answer');
const message = JSON.parse(readFileSync(0, 'utf8'));
const session = message.session_id || `sess-${message.seat}`;
const emit = event => console.log(JSON.stringify(event));
emit({ type: 'system', subtype: 'init', session_id: session, model: 'stub-model-1', claude_code_version: '2.0.0-stub', tools: ['Read'] });

if (!message.session_id) {
  const named = [...rules.matchAll(/\b[a-z]+\.md\b/g)].map(m => m[0]);
  const queue = message.seat === 'director' ? named.slice(0, 1) : [...new Set(named)];
  const read = new Set();
  while (queue.length) {
    // `uses` is written with slashes, but Windows lists files with backslashes.
    const file = normalize(queue.shift());
    if (read.has(file) || !existsSync(file)) continue;
    read.add(file);
    emit({ type: 'assistant', message: { model: 'stub-model-1', content: [{ type: 'tool_use', name: 'Read', input: { file_path: join(process.cwd(), file) } }] } });
    if (file === 'card.md' || file === 'promptbook.md') continue;
    const text = readFileSync(file, 'utf8');
    const [head, ...body] = text.split('\n---\n');
    const uses = /^uses:\n((?: .*\n?)*)/m.exec(head)?.[1] ?? '';
    for (const m of uses.matchAll(/- (\S+)/g)) queue.push(m[1].split('#')[0]);
    for (const m of body.join('\n---\n').matchAll(/\]\(([^)#]+)[^)]*\)/g)) queue.push(normalize(join(dirname(file), m[1])));
  }
  const all = readdirSync('.', { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => normalize(join(f.parentPath, f.name)));
  const unread = all.filter(f => !read.has(f));
  if (unread.length) throw new Error(`never reached: ${unread.join(', ')}`);
}

const answer = JSON.parse(form);
if (message.seat !== 'director') answer.public_speech = `[${message.seat}, turn ${message.turn}]`;
else if (message.turn === 0) answer.public_speech = message.opening_prompt;
else answer.target = message.next_seat;
emit({ type: 'result', subtype: 'success', is_error: false, session_id: session, result: JSON.stringify(answer) });
