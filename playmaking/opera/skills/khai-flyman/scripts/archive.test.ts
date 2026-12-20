import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromSession, fromTranscript, number, renderRaw, serialize, sessionPromptbook, splitLines, stripNewlines, type TranscriptConventions } from './archive.ts';

const conventions: TranscriptConventions = {
  performer: 'Performer',
  human: ['Human', 'Delivered through the approved cross-thread send'],
  cuts: ['### Continuation status', '## After the Performance'],
  afterPerformanceSection: 'After the Performance',
};

const transcript = [
  '# Transcript',
  '',
  '## Opening',
  '',
  'Performer · `10:00` · Commentary',
  '',
  'I will read the Play first.',
  '',
  '## Turn',
  '',
  'Performer · `10:01`',
  '',
  'The ferry is due.',
  '',
  '*Rain.*',
  '',
  '### Continuation status',
  '',
  'Archival note that is not part of the message.',
  '',
  '## Human',
  '',
  'Delivered through the approved cross-thread send · `10:02`',
  '',
  'I wait by the slate.',
  '',
  '## After the Performance',
  '',
  'Human · `10:03`',
  '',
  'help me get back',
  '',
  '## Reply',
  '',
  'Performer · `10:04` · Final_Answer',
  '',
  'Use resume.',
  '',
].join('\n');

test('extracts transcript messages, phases, archival cuts and the after-Performance section', () => {
  const messages = number(fromTranscript(transcript, conventions, '## After the Performance'));
  assert.deepEqual(messages.map(m => [m.id, m.role, m.phase, m.text]), [
    ['m01', 'Performer', 'commentary', 'I will read the Play first.'],
    ['m02', 'Performer', 'final_answer', 'The ferry is due.\n\n*Rain.*'],
    ['m03', 'Human', null, 'I wait by the slate.'],
    ['m04', 'Human', null, 'help me get back'],
    ['m05', 'Performer', 'final_answer', 'Use resume.'],
  ]);
  assert.equal(messages[1].phase_basis, 'unlabelled in the archive');
  assert.equal(messages[0].phase_basis, 'labelled in the archive');
  assert.equal(messages[2].phase_basis, undefined);
  assert.equal(messages[2].archive_section, undefined);
  assert.equal(messages[3].archive_section, 'After the Performance');
  assert.deepEqual(messages[0].archive_lines, [6, 8]);
  assert.deepEqual(Object.keys(messages[1]), ['id', 'role', 'phase', 'text', 'archive_lines', 'phase_basis']);
  assert.deepEqual(Object.keys(messages[3]), ['id', 'role', 'phase', 'text', 'archive_lines', 'archive_section']);
});

test('reads CRLF transcripts exactly as LF transcripts', () => {
  const lf = fromTranscript(transcript, conventions, '## After the Performance');
  const crlf = fromTranscript(transcript.replace(/\n/gu, '\r\n'), conventions, '## After the Performance');
  assert.deepEqual(crlf, lf);
});

test('refuses a missing after-Performance heading and ambiguous line separators', () => {
  assert.throws(() => fromTranscript(transcript, conventions, '## Missing'), /not in the record/u);
  assert.throws(() => splitLines('a\u2028b'), /line separator/u);
});

test('splits lines and strips newlines as a universal-newline reader does', () => {
  assert.deepEqual(splitLines('a\n\nb\n'), ['a', '', 'b']);
  assert.deepEqual(splitLines(''), []);
  assert.deepEqual(splitLines('a\r\nb\rc'), ['a', 'b', 'c']);
  assert.equal(stripNewlines('\n\nx\n y\n\n'), 'x\n y');
});

test('extracts a Codex session: the first input is the Promptbook, later inputs are Human messages', () => {
  const record = JSON.stringify({ sessions: { performer: [
    { label: 'open', input: 'PROMPTBOOK', output: [{ phase: 'commentary', text: 'Reading.' }, { phase: 'final_answer', text: 'Scene.' }] },
    { label: 'turn-1', input: 'I step in.', output: [{ phase: 'final_answer', text: 'Reply.' }] },
  ] } });
  const messages = number(fromSession(record, ['sessions', 'performer']));
  assert.deepEqual(messages.map(m => [m.id, m.role, m.phase, m.text, m.record_label]), [
    ['m01', 'Performer', 'commentary', 'Reading.', 'open'],
    ['m02', 'Performer', 'final_answer', 'Scene.', 'open'],
    ['m03', 'Human', null, 'I step in.', 'turn-1'],
    ['m04', 'Performer', 'final_answer', 'Reply.', 'turn-1'],
  ]);
  assert.equal(sessionPromptbook(record, ['sessions', 'performer']), 'PROMPTBOOK');
  assert.throws(() => fromSession(record, ['records', 'performer']), /no "records.performer"/u);
});

test('serialises JSON byte-identically to the frozen corpus writer (Python json.dumps, ensure_ascii=False, indent=2)', () => {
  const value = { source: 'x', text: 'Tab\tquote" back\\ nl\n bell\x07 esc\x1b del\x7f nbsp\u00a0 ls\u2028 emoji\u{1F600} é', n: [1, [], {}], none: null };
  // A static expectation: the bytes the original writer produced for this value. Nothing runs Python.
  const python = "{\n  \"source\": \"x\",\n  \"text\": \"Tab\\tquote\\\" back\\\\ nl\\n bell\\u0007 esc\\u001b del\u007f nbsp\u00a0 ls\u2028 emoji\ud83d\ude00 \u00e9\",\n  \"n\": [\n    1,\n    [],\n    {}\n  ],\n  \"none\": null\n}\n";
  assert.equal(serialize(value), python);
});

test('renders the neutral raw Performance with delimiter lines', () => {
  const raw = renderRaw({ source: 's', human: 'simulated', derivedFrom: 'r', derivedFromBlob: 'b', extraction: 'x', messages: [
    { id: 'm01', role: 'Performer', phase: 'final_answer', text: 'Scene.' },
    { id: 'm02', role: 'Human', phase: null, text: 'I wait.\n' },
  ] });
  assert.equal(raw, [
    '# Raw Performance · s', '',
    'Every visible message of the Performance, in order and verbatim. Each message begins with a',
    'delimiter line giving its identifier, speaker and, for the Performer, the runtime phase.',
    'Cite messages by identifier and quote spans exactly in the edition record.', '',
    '----- m01 · Performer · final_answer -----', '', 'Scene.', '',
    '----- m02 · Human (simulated participant) -----', '', 'I wait.', '',
  ].join('\n'));
});
