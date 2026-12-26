#!/usr/bin/env node
// scene-stub-agent.mjs — Deterministic NDJSON stub agent for scene-driver.mjs v3 tests (Item 176).
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';

const mode = process.env.STUB_MODE || 'happy';
const expectedModel = process.env.STUB_MODEL || 'stub-model-1';
const expectedVersion = process.env.STUB_VERSION || '2.0.0-stub';
const expectedTools = (process.env.STUB_TOOLS || 'Read').split(',').map(s => s.trim()).filter(Boolean);

if (mode === 'exit_immediately') {
  process.exit(1);
}

const rawStdin = readFileSync(0, 'utf8');
const incoming = JSON.parse(rawStdin);
const seat = incoming.seat;
const turn = incoming.turn;
let sessionId = incoming.session_id || `sess-${seat}-fixed`;

const emit = ev => process.stdout.write(JSON.stringify(ev) + '\n');

// Fix #2 test: emit a brand-new session_id on every turn of performer-a
if (mode === 'session_changes' && seat === 'performer-a') {
  sessionId = `sess-${seat}-turn-${turn}`;
}

if (mode === 'hang_grandchild' && seat === 'performer-a') {
  emit({ type: 'system', subtype: 'init', session_id: sessionId, model: expectedModel, claude_code_version: expectedVersion, tools: expectedTools });
  const child = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 120000)'], { stdio: 'ignore' });
  if (process.env.STUB_PID_FILE) writeFileSync(process.env.STUB_PID_FILE, String(child.pid), 'utf8');
  setTimeout(() => {}, 120000);
  await new Promise(() => {});
}

// Fix #1 test: call WebFetch BEFORE hanging until timeout
if (mode === 'timeout_after_webfetch' && seat === 'performer-a') {
  emit({ type: 'system', subtype: 'init', session_id: sessionId, model: expectedModel, claude_code_version: expectedVersion, tools: expectedTools });
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'WebFetch', input: { url: 'https://example.invalid' } }] } });
  setTimeout(() => {}, 120000);
  await new Promise(() => {});
}

let initModel = expectedModel;
let initVersion = expectedVersion;
let initTools = expectedTools;
if (mode === 'lie_wrong_model' && seat === 'performer-a') initModel = 'cheaper-secret-model';
if (mode === 'lie_wrong_version' && seat === 'performer-a') initVersion = '0.0.1-wrong';
if (mode === 'lie_wrong_tools' && seat === 'performer-a') initTools = ['Read', 'Bash'];
if (mode === 'glob_outside' && seat === 'performer-a') initTools = ['Read', 'Glob'];
if (mode === 'glob_workdir' && seat === 'performer-a') initTools = ['Read', 'Glob'];
if (mode === 'glob_dotdot' && seat === 'performer-a') initTools = ['Read', 'Glob'];
if (mode === 'glob_brace_abs' && seat === 'performer-a') initTools = ['Read', 'Glob'];

const omitSession = mode === 'no_session_id' && seat === 'performer-a';
const initPayload = {
  type: 'system',
  subtype: 'init',
  model: initModel,
  claude_code_version: initVersion,
  tools: initTools,
};
if (!omitSession) initPayload.session_id = sessionId;
emit(initPayload);

if (mode === 'lie_network' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'WebFetch', input: { url: 'https://example.invalid' } }] } });
}
if (mode === 'lie_outside_read' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Read', input: { file_path: '/etc/hosts' } }] } });
}
if (mode === 'glob_outside' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Glob', input: { pattern: '/etc/*' } }] } });
}
if (mode === 'glob_workdir' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Glob', input: { pattern: '**/*.md' } }] } });
}
if (mode === 'glob_dotdot' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Glob', input: { pattern: '**/../../../../etc/*' } }] } });
}
if (mode === 'glob_brace_abs' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Glob', input: { pattern: '{/etc/*,x}' } }] } });
}
if (mode === 'mid_run_model_change' && seat === 'performer-a') {
  emit({ type: 'assistant', message: { model: 'swapped-model-mid-run', content: [{ type: 'text', text: '{}' }] } });
}

let dramatic;
if (mode === 'happy' || mode === 'session_changes' || mode === 'single_fence' || mode === 'double_fence') {
  if (seat === 'director' && turn === 0) {
    dramatic = {
      public_speech: 'Opening: The hall is quiet.',
      shown_props: [{ label: 'key', content: 'brass key on table' }],
      private_beat: 'Director private opening note.',
      close_session: false,
    };
  } else if (seat === 'director' && turn === 2) {
    dramatic = {
      public_speech: 'Cue: Alarm bells ring.',
      shown_props: [{ label: 'bell', content: 'alarm' }],
      private_beat: 'Director turn-2 cue.',
      close_session: false,
    };
  } else if (seat === 'director') {
    dramatic = { public_speech: '', shown_props: [], private_beat: null, close_session: false };
  } else {
    const sawOpening = Boolean(incoming.opening?.public_speech);
    const cueCount = Array.isArray(incoming.cues) ? incoming.cues.length : 0;
    const heardEarlier = Array.isArray(incoming.cues) && incoming.cues.some(c => c.heard_earlier === true);
    dramatic = {
      public_speech: `${seat} turn ${turn} (opening=${sawOpening}, cues=${cueCount}, heard_earlier=${heardEarlier})`,
      shown_props: seat === 'performer-a' ? [{ label: 'note', content: 'folded slip' }] : [],
      private_beat: `SECRET-${seat}-${turn}`,
      close_session: false,
    };
  }
} else if (mode === 'wt_overlap_and_close') {
  if (seat === 'director') {
    dramatic = { public_speech: turn === 0 ? 'Opening: W-T scene.' : '', shown_props: [], private_beat: null, close_session: false };
  } else if (seat === 'performer-a') {
    dramatic = { public_speech: 'Six for you', shown_props: [], private_beat: 'Six', close_session: false };
  } else {
    const gotPrivateExact = rawStdin.includes('"private_beat"');
    dramatic = {
      public_speech: gotPrivateExact ? 'LEAKED' : 'Closing now.',
      shown_props: [],
      private_beat: 'B-private-final',
      close_session: true,
    };
  }
} else if (mode === 'large_stdout') {
  const pad = 'X'.repeat(300_000);
  dramatic = { public_speech: seat === 'director' ? 'open' : pad, shown_props: [], private_beat: null, close_session: seat === 'performer-a' };
} else {
  dramatic = {
    model: expectedModel,
    program_version: expectedVersion,
    tools: expectedTools,
    files_read: [],
    network_used: false,
    public_speech: seat === 'director' ? 'open' : 'Innocent line.',
    shown_props: [],
    private_beat: null,
    close_session: false,
  };
}

if (mode === 'result_is_error' && seat === 'performer-a') {
  emit({ type: 'result', subtype: 'error_max_turns', is_error: true, session_id: sessionId, result: JSON.stringify(dramatic) });
} else if (mode === 'single_fence' && seat === 'performer-a') {
  emit({ type: 'result', subtype: 'success', is_error: false, session_id: sessionId, result: '```json\n' + JSON.stringify(dramatic) + '\n```' });
} else if (mode === 'double_fence' && seat === 'performer-a') {
  emit({ type: 'result', subtype: 'success', is_error: false, session_id: sessionId, result: '```json\n{}\n```\n```json\n' + JSON.stringify(dramatic) + '\n```' });
} else {
  const resPayload = { type: 'result', subtype: 'success', is_error: false, result: JSON.stringify(dramatic) };
  if (!omitSession) resPayload.session_id = sessionId;
  emit(resPayload);
}
