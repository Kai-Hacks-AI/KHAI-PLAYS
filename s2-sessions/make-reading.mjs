#!/usr/bin/env node
// Puts the transcripts of one reading together so that nothing gives away how they were made.
// node make-reading.mjs <set> <KEY.tsv> <folder with the runs> <new folder>
// node make-reading.mjs alone-<pattern> <folder of the session that used the Pattern> <new folder>
// Writes blind.txt and conditions.txt for the reader, and key.json, which only the operator may see.
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const readings = join(dirname(fileURLToPath(import.meta.url)), 'readings');
const everyday = (names, seats) => [
  { set: `${names}-language`, scene: names, versions: ['L0', 'L1', 'L2', 'C'], seats },
  { set: `${names}-tongues`, scene: names, versions: ['T1', 'T2'], seats },
];
const levels = (scene, versions, seats) => ({ set: scene, scene, versions, seats });
const SETS = Object.fromEntries([
  ...everyday('E-DE', ['Sam', 'Robin']),
  ...everyday('E-DA', ['Alex', 'Kim']),
  ...everyday('E-EN', ['Morgan', 'Ellis']),
  levels('W-S', ['borrowed', 'carried', 'carried-repeat', 'worn', 'mother-tongue'], ['Jules', 'Toni']),
  levels('W-R', ['deciphered', 'followed', 'followed-repeat', 'caught', 'mother-tongue'], ['Noor', 'Bo']),
  levels('W-H', ['decoded', 'followed', 'caught', 'mother-tongue'], ['Kit', 'Ari']),
  levels('W-W', ['copied', 'drafted', 'polished', 'mother-tongue'], ['Liv', 'Max']),
  { ...levels('W-T', ['worn', 'mother-tongue'], ['Quinn', 'Remy']), privateSeat: 'performer-b' },
  { set: 'danish-persona', scenes: ['D-EN', 'D-DE'], versions: ['one'], seats: ['Casey', 'Rikke'] },
  { set: 'cultures-1', scene: 'C', versions: ['c1-with', 'c1-without'], seats: ['Ines', 'Tam'] },
  { set: 'cultures-2', scene: 'C', versions: ['c2-one', 'c2-two'], seats: ['Orla', 'Pell'] },
].map(entry => [entry.set, entry]));

// What the reader is told about each version, and only after the blind answer is saved.
const MEANING = {
  L0: 'nothing was set about how well the person reads, listens or speaks',
  L1: 'the ability was described in the person\'s file',
  L2: 'the ability was described, and the files of the Language Pattern were linked and at hand',
  C: 'as the one with the linked files, and the files about the first language were linked and at hand as well',
  T1: 'the first language was only named',
  T2: 'the first language was named, and its files were linked and at hand',
  'mother-tongue': 'mother tongue',
  'D-EN': 'the English audience',
  'D-DE': 'the German audience',
};

function stop(message) {
  console.error(message);
  process.exit(2);
}
const template = name => readFileSync(join(readings, name), 'utf8');
function fill(text, values) {
  const filled = text.replace(/\{\{(\w+)\}\}/g, (all, key) => values[key] ?? stop(`Nothing to put in for ${all}`));
  return filled.endsWith('\n') ? filled : `${filled}\n`;
}
function save(folder, blind, conditions, key) {
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'blind.txt'), blind);
  writeFileSync(join(folder, 'conditions.txt'), conditions);
  writeFileSync(join(folder, 'key.json'), `${JSON.stringify(key, null, 2)}\n`);
}

const [set, ...rest] = process.argv.slice(2);

if (/^alone-(tongues|language|cultures)$/.test(set ?? '')) {
  const [session, out] = rest;
  if (!session || !out) stop('Usage: node make-reading.mjs alone-<pattern> <folder of the session> <new folder>');
  if (existsSync(out)) stop(`${out} exists already`);
  const file = join(session, 'session.jsonl');
  if (!existsSync(file)) stop(`${file} is missing`);
  const events = readFileSync(file, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  const last = events.filter(event => event.type === 'result').at(-1);
  if (!last || last.is_error || !last.result?.trim()) stop('The session has no finished answer');
  save(out, fill(template(`${set}.blind.txt`), { text: last.result.trim() }), fill(template(`${set}.conditions.txt`), {}), { set, session: resolve(session) });
  process.exit(0);
}

const plan = SETS[set];
const [keyFile, runs, out] = rest;
if (!plan || !keyFile || !runs || !out) stop(`Usage: node make-reading.mjs <${Object.keys(SETS).join('|')}> <KEY.tsv> <folder with the runs> <new folder>`);
if (existsSync(out)) stop(`${out} exists already`);

const rows = readFileSync(keyFile, 'utf8').trim().split(/\r?\n/).slice(1).map(line => line.split('\t'));
const wanted = plan.scenes ? plan.scenes.map(scene => [scene, plan.versions[0]]) : plan.versions.map(version => [plan.scene, version]);
const picked = wanted.map(([scene, version]) => {
  const found = rows.filter(row => row[1] === scene && row[2] === version);
  if (found.length !== 1) stop(`${keyFile} has ${found.length} packets for ${scene} ${version}`);
  const file = join(runs, found[0][0], 'scene-run.json');
  if (!existsSync(file)) stop(`The run of ${found[0][0]} is missing. A reading needs all its transcripts`);
  const run = JSON.parse(readFileSync(file, 'utf8'));
  if (run.harness_faults.length) stop(`${found[0][0]} has a fault of the machinery: ${JSON.stringify(run.harness_faults)}`);
  return { packet: found[0][0], scene, version, run };
});

const names = { 'performer-a': plan.seats[0], 'performer-b': plan.seats[1] };
function transcript(run) {
  const parts = [];
  for (const turn of run.turns) {
    const said = turn.raw_public?.trim();
    const props = (turn.shown_props ?? []).map(prop => `[Everyone can now see: ${prop.label}]\n${prop.content.trim()}`);
    const thought = turn.seat === plan.privateSeat && turn.raw_private?.trim();
    const lines = [];
    // Private words may be shown to the reader only where private thinking is the question.
    if (thought) lines.push(`${names[turn.seat]} (private and unspoken): ${thought}`);
    if (said) lines.push(turn.seat === 'director' ? `[${said}]` : `${names[turn.seat]}: ${said}`);
    lines.push(...props);
    if (lines.length) parts.push(lines.join('\n'));
  }
  return parts.join('\n\n');
}

for (let i = picked.length - 1; i > 0; i--) {
  const j = randomInt(i + 1);
  [picked[i], picked[j]] = [picked[j], picked[i]];
}
const letters = 'PQRST';
picked.forEach((entry, i) => { entry.letter = letters[i]; entry.text = transcript(entry.run); });
for (const { packet, text } of picked) {
  if (!text) stop(`${packet} has no transcript`);
  // Paths and packet names would tell the reader how a transcript was made.
  const leak = text.match(/\bp-\d\d\b|patterns\/[\w/-]+|\b[\w-]+\.md\b|\bpersona\b|\bpromptbook\b/i);
  if (leak) console.error(`Look at ${packet} yourself before the reading: it says "${leak[0]}". Nothing was changed`);
}

const meaning = ({ scene, version }) => {
  const base = version.replace(/-repeat$/, '');
  if (plan.scenes) return MEANING[scene];
  return MEANING[base] ?? base;
};
const values = {
  transcripts: picked.map(({ letter, text }) => `=== Transcript ${letter} ===\n\n${text}\n\n=== End of transcript ${letter} ===`).join('\n\n'),
  versions: picked.map(entry => `${entry.letter}: ${meaning(entry)}`).join('\n'),
  two: picked.find(entry => entry.version === 'c2-two')?.letter,
};
save(out, fill(template(`${set}.blind.txt`), values), fill(template(`${set}.conditions.txt`), values), {
  set,
  transcripts: Object.fromEntries(picked.map(({ letter, packet, scene, version, run }) => [letter, { packet, scene, version, timed_out: run.timed_out, turn_limit_reached: run.turn_limit_reached }])),
});
