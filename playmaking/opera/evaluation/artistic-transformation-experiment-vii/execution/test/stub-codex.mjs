// A stand-in for `codex exec` used only by coordinator.test.ts. It launches no model. It answers each kind of message
// the coordinator sends with a fixed, well-formed answer chosen by KHAI_VII_STUB_SCENARIO, prints Codex-style JSON
// events, and appends a Codex-style native session record under KHAI_VII_SESSIONS with the settings it was given. The
// Editor's "work" is the Raw Performance kept verbatim, so the Flyman can verify it mechanically.
import { randomUUID } from 'node:crypto';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const resumed = args[1] === 'resume' ? args.at(-2) : null;
const thread = resumed ?? randomUUID();
const input = readFileSync(0, 'utf8');
const scenario = process.env.KHAI_VII_STUB_SCENARIO ?? 'accept';
const emit = event => process.stdout.write(JSON.stringify(event) + '\n');
const config = key => args.map((arg, i) => arg === '-c' && args[i + 1].startsWith(`${key}=`) ? args[i + 1].slice(key.length + 1).replace(/^"|"$/g, '') : null).find(Boolean) ?? null;
const sleep = ms => new Promise(done => setTimeout(done, ms));

const isEditor = input.includes('You are the Editor') || input.includes('The Publisher returns the work');
if (scenario === 'crash' && isEditor) {
  process.stderr.write('stub: simulated harness failure\n');
  process.exit(1);
}
if (scenario === 'die' && input.includes('The Publisher returns the work')) {
  process.kill(process.ppid); // the coordinator itself stops mid-pipeline
  process.exit(1);
}
if (scenario === 'slow') await sleep(1500);

function delivery() {
  if (scenario === 'no-delivery') return 'I could not produce the work.';
  const source = JSON.parse(readFileSync('source/source.json', 'utf8'));
  const passages = source.messages.map((m, n) => {
    const text = m.text.replace(/^\n+|\n+$/g, '');
    return { n: n + 1, edition: text, treatment: 'kept', from: [{ message: m.id, span: text }] };
  });
  const record = { source: source.source, passages, extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] };
  return `## Work\n\n${passages.map(p => p.edition).join('\n\n')}\n\n## Edition record\n\n\`\`\`json\n${JSON.stringify(record, null, 2)}\n\`\`\`\n\n## Editorial note\n\nStub delivery.`;
}

function decide() {
  const round = Number(input.match(/for round (\d+)/)?.[1] ?? 1);
  const remaining = Number(input.match(/Returns remaining under the commission: (\d+)/)?.[1] ?? 0);
  if (scenario === 'escalate') return 'ESCALATE\n\n## Concerns\n\nThe Human must decide the extent.';
  if (scenario === 'decline') return 'DECLINE\n\n## Concerns\n\nThe work reads as a record.';
  if (scenario === 'always-return') return 'RETURN\n\n## Concerns\n\nStill a record.';
  if ((scenario === 'return-then-accept' || scenario === 'die') && round <= 2 && remaining > 0) return `RETURN\n\n## Concerns\n\nConcern from round ${round}.`;
  return 'ACCEPT\n\n## Colophon\n\nStub colophon.';
}

let answer;
if (input.includes('You are the Publisher')) answer = '## Commission\n\nCompose a standalone work for general readers.';
else if (isEditor) answer = delivery();
else if (input.includes('has delivered round')) answer = '## Reading\n\nRead as its audience.';
else if (input.includes('Returns remaining under the commission')) answer = decide();
else if (input.includes('You are the Reviewer')) answer = '## U\n\nStub assessment.';
else answer = 'unrecognised message';

const sessions = process.env.KHAI_VII_SESSIONS;
mkdirSync(sessions, { recursive: true });
const rollout = join(sessions, `rollout-stub-${thread}.jsonl`);
const entry = (type, payload) => appendFileSync(rollout, JSON.stringify({ timestamp: new Date().toISOString(), type, payload }) + '\n');
if (!resumed) entry('session_meta', { id: thread, cli_version: 'stub' });
const model = scenario === 'wrong-model' ? 'some-other-model' : args[args.indexOf('-m') + 1];
entry('turn_context', { model, effort: config('model_reasoning_effort'), approval_policy: config('approval_policy') });
entry('response_item', { type: 'message', role: 'user', content: [{ type: 'input_text', text: input }] });
entry('response_item', { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: answer }] });

emit({ type: 'thread.started', thread_id: thread });
emit({ type: 'item.completed', item: { type: 'agent_message', phase: 'final_answer', text: answer } });
emit({ type: 'turn.completed', usage: { input_tokens: 0, output_tokens: 0 } });
