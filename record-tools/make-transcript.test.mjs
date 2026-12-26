// node --test make-transcript.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'make-transcript.mjs');
const start = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

function scene(change = {}) {
  return {
    schema: 'khai-scene-run@3', scene_id: 'p-01', director_mode: 'per-turn', max_turns: 12, cast_turns_completed: 2,
    closed_by_seat: true, timed_out: false, turn_limit_reached: false, harness_faults: [], undelivered_cues: [],
    turns: [
      { turn: 0, seat: 'director', raw_public: 'Ein Raum.', raw_private: null, shown_props: [] },
      { turn: 1, seat: 'director', raw_public: '', raw_private: null, shown_props: [] },
      { turn: 1, seat: 'performer-a', raw_public: 'Guten Abend.\n\n# Kein Titel', raw_private: 'Ich warte noch.', shown_props: [{ label: 'a slip', content: 'Dienstag\n' }] },
      { turn: 2, seat: 'director', raw_public: 'Es klopft.', raw_private: null, shown_props: [] },
      { turn: 2, seat: 'performer-b', raw_public: 'Ja?', raw_private: null, shown_props: [] },
    ],
    ...change,
  };
}

function make(run, write = text => text) {
  const folder = mkdtempSync(join(tmpdir(), 'khai-transcript-'));
  const record = join(folder, 'scene-run.json');
  const transcript = join(folder, 'transcript.md');
  writeFileSync(record, write(`${JSON.stringify(run, null, 2)}\n`));
  const result = start(record, transcript);
  return { result, record, transcript, text: existsSync(transcript) ? readFileSync(transcript, 'utf8') : null };
}

test('the whole transcript, word for word', () => {
  const { result, text } = make(scene());
  assert.equal(result.status, 0, result.stderr);
  assert.equal(text.replace(/`[0-9a-f]{64}`/, '`HASH`'), `# Transcript of p-01

Made from \`scene-run.json\`, SHA-256 \`HASH\`. The record counts, not this text.

2 of at most 12 turns were played. The cast closed the scene.

## Opening, Director

> Ein Raum.

## Turn 1, Performer A

*Private, heard by nobody in the scene:*

> Ich warte noch.

*Said aloud:*

> Guten Abend.
>
> # Kein Titel

*Shown to everyone, "a slip":*

> Dienstag

## Turn 2, Director

> Es klopft.

## Turn 2, Performer B

> Ja?
`);
});

test('the same record gives the same transcript, also with Windows line ends', () => {
  const plain = make(scene());
  const windows = make(scene(), text => text.replace(/\n/g, '\r\n'));
  assert.equal(windows.text, plain.text);
});

test('--check notices a changed transcript and a changed record', () => {
  const { record, transcript, text } = make(scene());
  assert.equal(start('--check', record, transcript).status, 0);
  writeFileSync(transcript, text.replace(/\n/g, '\r\n'));
  assert.equal(start('--check', record, transcript).status, 0);
  writeFileSync(transcript, text.replace('Ja?', 'Ja!'));
  assert.equal(start('--check', record, transcript).status, 1);
  writeFileSync(transcript, text);
  writeFileSync(record, `${JSON.stringify(scene({ max_turns: 13 }))}\n`);
  assert.equal(start('--check', record, transcript).status, 1);
});

test('every way a scene can end is named', () => {
  assert.match(make(scene({ closed_by_seat: false, timed_out: true })).text, /The time limit was reached\. The scene counts as it stands/);
  assert.match(make(scene({ closed_by_seat: false, turn_limit_reached: true })).text, /The limit of 12 turns was reached/);
  const fault = { code: 'wrong_model', seat: 'performer-b', turn: 2 };
  assert.match(make(scene({ harness_faults: [fault] })).text, /The machinery stopped the scene: wrong_model \(Performer B, turn 2\)\. Nobody reads or grades it/);
});

test('a turn without words and words that came too late are shown', () => {
  const run = scene({ undelivered_cues: [{ seat: 'performer-a', cue_turn: 2 }] });
  run.turns[4] = { turn: 2, seat: 'performer-b', raw_public: null, raw_private: null, shown_props: [], timed_out: true };
  run.turns.push({ turn: 3, seat: 'performer-a', raw_public: '', raw_private: null, shown_props: [] });
  const { text } = make(run);
  assert.match(text, /## Turn 2, Performer B\n\n\*The time limit was reached in this turn\.\*/);
  assert.match(text, /## Turn 3, Performer A\n\n\*Nothing was said\.\*/);
  assert.match(text, /\*The scene ended before Performer A could hear what the Director said in turn 2\.\*\n$/);
});

test('it refuses what it does not know and never overwrites', () => {
  for (const change of [{ schema: 'khai-scene-run@4' }, { director_mode: 'cue-file' }, { turns: [{ turn: 1, seat: 'audience' }] }]) {
    const { result, text } = make(scene(change));
    assert.equal(result.status, 2);
    assert.equal(text, null);
  }
  const { record, transcript, text } = make(scene());
  assert.equal(start(record, transcript).status, 2);
  assert.equal(readFileSync(transcript, 'utf8'), text);
});
