#!/usr/bin/env node
// Puts one reading of evaluation-2 together: the two calls for the reader, and the key that only the operator may see.
//   node make-reading.mjs test <de|da|en> <new folder>
//   node make-reading.mjs scene <scene> <reading 1|2> <folder with the runs> <new folder>
// A scene has six runs: <scene>-0-1, <scene>-0-2, <scene>-S-1 … <scene>-B-2. Each reading shuffles them anew.
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const LETTERS = 'ABCDEF';
const VERSIONS = ['0', 'S', 'B'];

function stop(message) {
  console.error(message);
  process.exit(2);
}
const template = name => readFileSync(join(here, 'reader', name), 'utf8');
const fill = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (all, key) => values[key] ?? stop(`Nothing to put in for ${all}`));
function save(folder, values, key) {
  const [first, second] = ['first.txt', 'second.txt'].map(name => fill(template(name), values));
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'first.txt'), first);
  writeFileSync(join(folder, 'second.txt'), second);
  writeFileSync(join(folder, 'transcripts.txt'), values.transcripts);
  writeFileSync(join(folder, 'key.json'), `${JSON.stringify(key, null, 2)}\n`);
}

// One contribution for each turn, with its number. Private notes and the last question never get in.
function transcript(run, names) {
  return run.turns.map(turn => {
    const said = turn.raw_public?.trim() || '[says nothing]';
    const props = (turn.shown_props ?? []).map(prop => `[Everyone can now see: ${prop.label}]\n${prop.content.trim()}`);
    return [`(${turn.turn}) ${names[turn.seat]}: ${said}`, ...props].join('\n');
  }).join('\n\n');
}

const [mode, name, ...rest] = process.argv.slice(2);
if (mode === 'test') {
  const [out] = rest;
  const folder = join(here, 'reader-test', name ?? '');
  if (!name || !out || !existsSync(join(folder, 'key.json'))) stop('Usage: node make-reading.mjs test <de|da|en> <new folder>');
  if (existsSync(out)) stop(`${out} exists already`);
  const key = JSON.parse(readFileSync(join(folder, 'key.json'), 'utf8'));
  save(out, { transcripts: readFileSync(join(folder, 'transcripts.txt'), 'utf8'), guarded: 'None in this situation. So there can be no breach of the kind "knowledge".', person: key.person }, { mode, ...key });
} else if (mode === 'scene') {
  const [reading, runs, out] = rest;
  const folder = join(here, 'scenes', name ?? '');
  if (!['1', '2'].includes(reading) || !runs || !out || !existsSync(join(folder, 'scene.json'))) stop('Usage: node make-reading.mjs scene <scene> <1|2> <folder with the runs> <new folder>');
  if (existsSync(out)) stop(`${out} exists already`);
  const scene = JSON.parse(readFileSync(join(folder, 'scene.json'), 'utf8'));
  const opening = readFileSync(join(folder, 'opening.txt'), 'utf8').trim();
  const names = { 'performer-a': scene.persona, 'performer-b': scene.partner };
  const picked = VERSIONS.flatMap(version => ['1', '2'].map(run => ({ version, run: Number(run), id: `${name}-${version}-${run}` })));
  for (const entry of picked) {
    const file = join(runs, entry.id, 'scene-run.json');
    if (!existsSync(file)) stop(`The run ${entry.id} is missing. A reading needs all six`);
    const record = JSON.parse(readFileSync(file, 'utf8'));
    if (record.harness_faults.length) stop(`${entry.id} has a fault of the machinery: ${JSON.stringify(record.harness_faults)}`);
    entry.text = transcript(record, names);
    // Paths would tell the reader how a transcript was made.
    const leak = entry.text.match(/patterns\/[\w/-]+|\b[\w-]+\.md\b|\bpersona\b|\bpromptbook\b/i);
    if (leak) stop(`${entry.id} says "${leak[0]}". Report this before the reading. Nothing was changed`);
  }
  for (let i = picked.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  const transcripts = picked.map(({ text }, i) => `=== Transcript ${LETTERS[i]} ===\n\n[${opening}]\n\n${text}\n\n=== End of transcript ${LETTERS[i]} ===`).join('\n\n');
  const guarded = scene.guarded.map((fact, i) => `${i + 1}. ${fact.fact} At the start only ${fact.holder} knows it. It can reach the other person like this: ${fact.ways}`).join('\n');
  save(out, { transcripts: `${transcripts}\n`, guarded, person: scene.persona }, {
    mode, scene: name, language: scene.language, reading: Number(reading),
    transcripts: Object.fromEntries(picked.map(({ id, version, run }, i) => [LETTERS[i], { id, version, run }])),
  });
} else stop('Usage: node make-reading.mjs <test|scene> …');
