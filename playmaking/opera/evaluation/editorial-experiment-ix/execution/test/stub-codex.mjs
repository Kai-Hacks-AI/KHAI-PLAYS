// A stand-in for `codex exec` used only by coordinator.test.ts. It launches no model. It answers each kind of message the
// coordinator sends, prints Codex-style JSON events, and appends a Codex-style native session record under
// KHAI_IX_SESSIONS with the settings it was given. Its Publisher writes a commission when asked. Its Editor writes the three delivery files in its room, with an
// edition record built from the reference's own captured template, and runs the staged verifier there with the opening
// message's command, with the rendering setting that message gives, recording the command and its whole output as Codex
// does. KHAI_IX_STUB_EDITOR chooses what the Editor does, and KHAI_IX_STUB_DECISION what the Publisher decides.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const resumed = args[1] === 'resume' ? args.at(-2) : null;
const thread = resumed ?? randomUUID();
const input = readFileSync(0, 'utf8');
const editorScenario = process.env.KHAI_IX_STUB_EDITOR ?? 'verify';
const decision = process.env.KHAI_IX_STUB_DECISION ?? 'accept';
const emit = event => process.stdout.write(JSON.stringify(event) + '\n');
const config = key => args.map((arg, i) => arg === '-c' && args[i + 1].startsWith(`${key}=`) ? args[i + 1].slice(key.length + 1).replace(/^"|"$/g, '') : null).find(Boolean) ?? null;
const sleep = ms => new Promise(done => setTimeout(done, ms));

const sessions = process.env.KHAI_IX_SESSIONS;
mkdirSync(sessions, { recursive: true });
const rollout = join(sessions, `rollout-stub-${thread}.jsonl`);
const entry = (type, payload) => appendFileSync(rollout, JSON.stringify({ timestamp: new Date().toISOString(), type, payload }) + '\n');
/** The opening message's verify command, from this input or, on a resumed turn, from the session's first input. */
const commandIn = text => text.match(/^node skills\/khai-flyman\/scripts\/verify-edition\.ts .*$/mu)?.[0] ?? null;
const VERIFY = commandIn(input) ?? (existsSync(rollout) ? readFileSync(rollout, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
  .filter(e => e.type === 'response_item' && e.payload.role === 'user').map(e => commandIn(e.payload.content[0].text)).find(Boolean) : null);

const isEditor = input.includes('You are the Editor') || input.includes('The Publisher returns the work');
const revision = input.includes('The Publisher returns the work');
if (editorScenario === 'crash' && isEditor) {
  process.stderr.write('stub: simulated harness failure\n');
  process.exit(1);
}
if (editorScenario === 'die' && revision) {
  process.kill(process.ppid);
  process.exit(1);
}
if (editorScenario === 'slow') await sleep(1500);

/** Run a command in the room as the session's shell would, and record it with its whole output. */
function run(command) {
  let output;
  let exitCode = 0;
  try {
    output = execFileSync(process.execPath, command.split(' ').slice(1), { encoding: 'utf8' });
  } catch (error) {
    output = String(error.stdout ?? '') + String(error.stderr ?? '');
    exitCode = error.status ?? 1;
  }
  entry('event_msg', { type: 'item_completed', item: { type: 'CommandExecution', command: ['powershell.exe', '-Command', command], aggregated_output: output, exit_code: exitCode } });
}

/** A record built from the reference's own captured template, filled for this source with every message kept. */
function delivery(title) {
  const reference = readFileSync('skills/khai-flyman/references/publication-delivery.md', 'utf8');
  const template = JSON.parse(reference.match(/```json\n([\s\S]*?)\n```/)[1]);
  const proto = template.passages[0];
  const spanKeys = Object.keys(proto.from[0]);
  const source = JSON.parse(readFileSync('source/source.json', 'utf8'));
  const passages = source.messages.map(m => {
    const text = m.text.replace(/^\n+|\n+$/g, '');
    const fill = { edition: text, treatment: 'kept', from: [Object.fromEntries(spanKeys.map(k => [k, k === 'message' ? m.id : text]))], labels: [], speech: [] };
    return Object.fromEntries(Object.keys(proto).map(key => [key, fill[key]]));
  });
  passages[0].edition = `# ${title}\n\n${passages[0].edition}`;
  passages[0].treatment = 'reshaped';
  const record = { passages, extent: Object.fromEntries(Object.keys(template.extent).map(k => [k, k === 'decision' ? 'the whole record' : []])), omissions: [], flags: [] };
  if (editorScenario === 'render') { const human = source.messages.find(m => m.role === 'Human').id; record.passages.find(p => p.from[0].message === human).treatment = 'rendered'; }
  if (editorScenario === 'contract') record.passages[1].from = [{ message: record.passages[1].from[0].message, quote: record.passages[1].from[0].span }];
  mkdirSync('delivery', { recursive: true });
  writeFileSync('delivery/work.md', passages.map(p => p.edition).join('\n\n') + '\n');
  writeFileSync('delivery/edition-record.json', JSON.stringify(record, null, 2) + '\n');
  writeFileSync('delivery/editorial-note.md', `Stub delivery: ${title}.\n`);
}

function edit() {
  const title = revision ? 'Revised' : 'First';
  if (editorScenario === 'answer-only') return '## Work\n\nThe work, in the answer only.';
  if (editorScenario === 'tamper') appendFileSync('skills/khai-flyman/scripts/identity.ts', '\n// changed in the room\n');
  delivery(title);
  if (editorScenario !== 'no-verify') run(VERIFY);
  if (editorScenario === 'edit-after-pass') appendFileSync('delivery/work.md', '\nA line added after verifying.\n');
  return 'The three files are delivered.';
}

function decide() {
  const round = Number(input.match(/for round (\d+)/)?.[1] ?? 1);
  const remaining = Number(input.match(/Returns remaining under the commission: (\d+)/)?.[1] ?? 0);
  if (decision === 'escalate') return 'ESCALATE\n\n## Concerns\n\nThe Human must decide the extent.';
  if (decision === 'decline') return 'DECLINE\n\n## Concerns\n\nThe work reads as a record.';
  if (decision === 'always-return') return 'RETURN\n\n## Concerns\n\nStill a record.';
  if ((decision === 'return-then-accept' || editorScenario === 'die') && round <= 2 && remaining > 0) return `RETURN\n\n## Concerns\n\nConcern from round ${round}.`;
  return 'ACCEPT\n\n## Colophon\n\nStub colophon.';
}

const model = editorScenario === 'wrong-model' ? 'some-other-model' : args[args.indexOf('-m') + 1];
const sandbox = editorScenario === 'wrong-sandbox' && isEditor ? 'danger-full-access' : config('sandbox_mode');
if (!resumed) entry('session_meta', { id: thread, cli_version: 'stub' });
entry('turn_context', { model, effort: config('model_reasoning_effort'), approval_policy: config('approval_policy'), sandbox_policy: { type: sandbox } });
entry('response_item', { type: 'message', role: 'user', content: [{ type: 'input_text', text: input }] });

let answer;
if (input.includes('Write the commission')) answer = '## Commission\n\nStub commission: the relation, the permissions and the Flyman setting.';
else if (input.includes('You are the Publisher')) answer = '## Prepared\n\nI have read the brief, the commission and the source material.';
else if (isEditor) answer = edit();
else if (input.includes('has delivered round')) answer = '## Reading\n\nRead as its audience.';
else if (input.includes('Returns remaining under the commission')) answer = decide();
else if (input.includes('You are the Reviewer')) answer = `## U\n\nStub assessment.${existsSync('history') ? ' (history was visible)' : ''}`;
else if (input.includes('Your fidelity assessment is recorded')) answer = `## U\n\n| Round | Concern | Kind | Actionable | Addressed |\n| --- | --- | --- | --- | --- |\n| 1 | stub | artistic | yes | yes |${existsSync('history') ? '' : ' (no history)'}`;
else answer = 'unrecognised message';

entry('response_item', { type: 'message', role: 'assistant', content: [{ type: 'output_text', text: answer }] });
emit({ type: 'thread.started', thread_id: thread });
emit({ type: 'item.completed', item: { type: 'agent_message', phase: 'final_answer', text: answer } });
emit({ type: 'turn.completed', usage: { input_tokens: 0, output_tokens: 0 } });
