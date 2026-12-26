#!/usr/bin/env node
// Turns the record of one scene, scene-run.json, into a transcript that a person can read.
// node make-transcript.mjs <scene-run.json> <new transcript.md>
// node make-transcript.mjs --check <scene-run.json> <transcript.md>   says whether the two still belong together
// The record stays the source. The same record always gives the same transcript, on every system.
// This is for the test record only. It shows private words, so no blind reader may get it.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SEATS = { director: 'Director', 'performer-a': 'Performer A', 'performer-b': 'Performer B' };

function stop(message) {
  console.error(message);
  process.exit(2);
}

const args = process.argv.slice(2);
const check = args[0] === '--check';
if (check) args.shift();
const [recordFile, transcriptFile] = args;
if (args.length !== 2) stop('Usage: node make-transcript.mjs [--check] <scene-run.json> <transcript.md>');
if (!existsSync(recordFile)) stop(`${recordFile} is missing`);

// The driver writes plain line ends. Git on Windows may have changed them, which must not change the hash.
const plain = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const record = plain(recordFile);
let run;
try {
  run = JSON.parse(record);
} catch (error) {
  stop(`${recordFile} is not valid JSON: ${error.message}`);
}
if (run.schema !== 'khai-scene-run@3') stop(`Unknown kind of record: ${run.schema}`);
// With a cue file the opening doesn't stand among the turns, so the transcript would lack it.
if (run.director_mode !== 'per-turn') stop(`Only scenes with a Director in every turn can be turned into a transcript, not ${run.director_mode}`);
if (!Array.isArray(run.turns)) stop(`${recordFile} has no turns`);

const seatName = seat => SEATS[seat] ?? stop(`Unknown seat: ${seat}`);
// Every spoken line is quoted, so nothing in it can turn into a heading or a link of the record.
const quote = text => text.replace(/\r\n?/g, '\n').trim().split('\n').map(line => (line.trim() ? `> ${line.trimEnd()}` : '>')).join('\n');

function ending() {
  if (run.harness_faults.length) return `The machinery stopped the scene: ${run.harness_faults.map(fault => `${fault.code} (${seatName(fault.seat)}, turn ${fault.turn})`).join(', ')}. Nobody reads or grades it.`;
  if (run.timed_out) return 'The time limit was reached. The scene counts as it stands.';
  if (run.turn_limit_reached) return `The limit of ${run.max_turns} turns was reached. The scene counts as it stands.`;
  if (run.closed_by_seat) return 'The cast closed the scene.';
  return 'The record names no reason for the end.';
}

function turnText(turn) {
  const parts = [];
  const said = turn.raw_public?.trim();
  const thought = turn.raw_private?.trim();
  if (thought) parts.push(`*Private, heard by nobody in the scene:*\n\n${quote(thought)}`);
  if (said) parts.push(thought ? `*Said aloud:*\n\n${quote(said)}` : quote(said));
  for (const prop of turn.shown_props ?? []) parts.push(`*Shown to everyone, ${JSON.stringify(prop.label)}:*\n\n${quote(prop.content)}`);
  if (turn.timed_out) parts.push('*The time limit was reached in this turn.*');
  if (turn.process_error || turn.invalid_envelope) parts.push('*This turn failed. The record says why.*');
  // A Director who has nothing to add is the normal case and needs no line.
  if (!parts.length && turn.seat === 'director') return null;
  if (!parts.length) parts.push('*Nothing was said.*');
  const name = seatName(turn.seat);
  return `## ${turn.turn === 0 ? 'Opening' : `Turn ${turn.turn}`}, ${name}\n\n${parts.join('\n\n')}`;
}

const lost = run.undelivered_cues.map(cue => `*The scene ended before ${seatName(cue.seat)} could hear what the Director said in turn ${cue.cue_turn}.*`);
const text = `${[
  `# Transcript of ${run.scene_id}`,
  `Made from \`scene-run.json\`, SHA-256 \`${createHash('sha256').update(record).digest('hex')}\`. The record counts, not this text.`,
  `${run.cast_turns_completed} of at most ${run.max_turns} turns were played. ${ending()}`,
  ...run.turns.map(turnText).filter(Boolean),
  ...lost,
].join('\n\n')}\n`;

if (check) {
  if (!existsSync(transcriptFile)) stop(`${transcriptFile} is missing`);
  if (plain(transcriptFile) !== text) {
    console.error(`${transcriptFile} does not belong to ${recordFile}`);
    process.exit(1);
  }
  console.log('The transcript belongs to the record');
} else {
  if (existsSync(transcriptFile)) stop(`${transcriptFile} exists already`);
  writeFileSync(transcriptFile, text);
  console.log(`${transcriptFile}  ${createHash('sha256').update(text).digest('hex')}`);
}
