#!/usr/bin/env node
// Makes the record of the four BASS runs (#363, #427) from the two rooms on the operator's machine. No model, nothing in the rooms changes.
//   node bass-record.mjs <room of the runs> <room of the readings> <installed Opera Package> <new folder>
//   for example: node bass-record.mjs C:\khai-bass C:\khai-bass-read <folder>\node_modules\@kaihacksai\khai-plays-opera C:\khai-bass-record
// It stops when a file isn't the posted one, or when a mark differs from the table on #427.
// It prints names, numbers and hashes, never a line of a text.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summary } from '../bass-reading/open-letters.mjs';
import { accountIn, filesIn } from './cast.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const DEFINITION = '7596e722ddfce01035a4bad5818ded6781872acc';
const CASE = 'playmaking/opera/skills/khai-playwright/evaluation/bass-1/laundry-booking-danish';
const RECORD = '261226-record';
const CONDITIONS = 'af3eff65c31fd740057c122a7558b61e0ef2aa0c3c63f48396906e1942b95a23';
const READINGS = '88d9e10f285265bff6e005af27b66adf810be79ef13fa8249f8708b1c9c21994';
// As posted on #427 (8115563102).
const RUNS = {
  '261226-01': ['script', 'b35f3eb1aaefbc835bef185f67edd7c25cc7bfd17237dce79c148eab9e2c4471'],
  '261226-02': ['skill', '5342ed86aa53c0b6d7fbe3aba5663120bc3d6e83d96d7f347500a9ed1698b7e6'],
  '261226-03': ['bare', 'd0d0e13b002a251cb1cd5a3d7be659d6942fb5f5fef91a850ef7bd1df31330cf'],
  '261226-04': ['agents', '3b359ec973f8de7d46dd6b07ea3d554c07e8419e0d2b7fa30a9e14d42a99b3a1'],
};
const QUALITY = ['choice', 'danish', 'standalone', 'consistency', 'handover'];

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const same = (file, wanted) => existsSync(file) && sha256(file) === wanted;
function definition(source, name) {
  const done = spawnSync('git', ['-C', source, 'show', `${DEFINITION}:${CASE}/${name}`], { encoding: 'utf8', windowsHide: true });
  if (done.status !== 0) stop(`the definition at ${DEFINITION.slice(0, 7)} can't be read in ${source}`);
  return done.stdout;
}

/** The two rooms hold what was posted: the conditions, every file of a run, the readings and the twelve packets. */
function compare(runs, readings, packets) {
  if (!same(join(runs, 'conditions.json'), CONDITIONS)) stop('conditions.json is not the file whose hash was posted');
  const conditions = readJson(join(runs, 'conditions.json'));
  let count = 0;
  for (const [id, [level, wanted]] of Object.entries(RUNS)) {
    if (!same(join(runs, 'runs', id, 'run.json'), wanted)) stop(`run.json of ${id} is not the posted one`);
    const { arm, files_sha256: files } = conditions.runs.find(run => run.run_id === id) ?? stop(`${id} is not in conditions.json`);
    if (arm !== level) stop(`${id} was not the level ${level}`);
    const cell = join(runs, 'runs', id, level, '1');
    for (const [name, hash] of Object.entries(files)) if (!same(join(cell, name), hash)) stop(`${id}/${level}/1/${name} has changed or is missing`);
    const extra = filesIn(cell).filter(name => !Object.hasOwn(files, name));
    if (extra.length) stop(`${id} holds files that conditions.json doesn't list, the first is ${extra[0]}`);
    count += Object.keys(files).length;
  }
  console.log(`runs: 4, with ${count} files, all as listed in conditions.json`);
  if (!same(join(readings, 'SHA256SUMS'), READINGS)) stop('SHA256SUMS of the readings is not the file whose hash was posted');
  const lines = readFileSync(join(readings, 'SHA256SUMS'), 'utf8').trim().split(/\r?\n/).map(line => [line.slice(66), line.slice(0, 64)]);
  for (const [name, hash] of lines) if (!same(join(readings, name), hash)) stop(`readings: ${name} has changed or is missing`);
  console.log(`readings: ${lines.length} files, all as listed`);
  const sent = Object.entries(readJson(join(readings, 'state.json')).packets);
  for (const [name, hash] of sent) if (!same(join(packets, `${name}.txt`), hash)) stop(`the packet ${name} is not the one that was read`);
  console.log(`packets: ${sent.length}, all as read`);
  return { conditions, listed: lines.map(([name]) => name), sent: sent.map(([name]) => name) };
}

/** The program's own marks for assertions 1 to 4, in a fresh copy of the folder with the eight files. */
function score(program, made, tool) {
  const done = spawnSync(process.execPath, [program, made, tool], { encoding: 'utf8', windowsHide: true });
  if (done.status !== 0) stop(`score.mjs ended with ${done.status}`);
  return JSON.parse(done.stdout);
}

const quoted = entry => [...entry.evidence.map(({ file, quote }) => `${file}: "${quote}"`), entry.reason].filter(Boolean).join(' | ');
const word = passed => (passed === null ? 'UNKNOWN' : passed ? 'pass' : 'fail');

function redact(folder) {
  const forms = [...accountIn().map(form => [form, '$1[account]']), [/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi, '[address]']];
  return filesIn(folder).filter(name => {
    const file = join(folder, name);
    const before = readFileSync(file, 'utf8');
    const after = forms.reduce((text, [form, instead]) => text.replace(form, instead), before);
    if (after !== before) writeFileSync(file, after);
    return after !== before;
  });
}

function make(runRoom, readRoom, tool, target) {
  if (!target) stop('usage: node bass-record.mjs <room of the runs> <room of the readings> <installed Opera Package> <new folder>');
  const [runs, readings, packets, out] = [join(resolve(runRoom), 'results'), join(resolve(readRoom), 'results'), join(resolve(readRoom), 'packets'), resolve(target)];
  if (existsSync(out)) stop(`${out} exists already`);
  for (const room of [runRoom, readRoom]) if (!/^(?:\.\.|[A-Za-z]:)/.test(relative(resolve(room), out))) stop('the new folder has to lie outside both rooms');
  if (!existsSync(join(resolve(tool), 'package.json'))) stop(`${tool} is not the installed package`);
  const { conditions, listed, sent } = compare(runs, readings, packets);

  const record = join(out, RECORD);
  mkdirSync(record, { recursive: true });
  for (const id of Object.keys(RUNS)) cpSync(join(runs, 'runs', id), join(out, id), { recursive: true });
  for (const name of filesIn(runs).filter(file => !file.startsWith('runs/'))) cpSync(join(runs, name), join(record, 'series', name));
  for (const name of [...listed, 'SHA256SUMS']) cpSync(join(readings, name), join(record, 'reading', name));
  for (const name of sent) cpSync(join(packets, `${name}.txt`), join(record, 'packets', `${name}.txt`));
  writeFileSync(join(record, 'SHA256SUMS-rooms'), filesIn(out).map(name => `${sha256(join(out, name))}  ${name}\n`).join(''));

  const source = resolve(readRoom, 'source');
  const { evals: [task], kaal } = JSON.parse(definition(source, 'evals.json'));
  const temp = mkdtempSync(join(tmpdir(), 'bass-record-'));
  const program = join(temp, 'score.mjs');
  writeFileSync(program, definition(source, 'pilot/score.mjs'));
  const posted = readJson(join(here, '..', 'bass-reading', 'posted-hashes.json'));
  const letterOf = {};
  const rows = {};
  for (const [id, [level]] of Object.entries(RUNS)) {
    const cell = join(out, id, level, '1');
    const places = [...new Set(filesIn(join(cell, 'work')).filter(name => /(?:^|\/)play\.md$/.test(name)).map(name => dirname(join(cell, 'work', name))))];
    const [letter, ...others] = Object.keys(posted).filter(key => places.some(place => Object.entries(posted[key]).every(([name, hash]) => same(join(place, name), hash))));
    if (!letter || others.length) stop(`${level} doesn't fit exactly one letter`);
    const made = places.find(place => same(join(place, 'play.md'), posted[letter]['play.md']));
    letterOf[level] = letter;
    const read = kind => readJson(join(readings, 'sessions', `${letter}-${kind}`, 'sheet.json')).scores;
    const byProgram = score(program, made, resolve(tool));
    const assertions = [
      ...byProgram.map(({ passed, evidence }) => ({ passed, evidence })),
      ...[5, 6].map(number => { const entry = read('scoring').find(item => item.id === number); return { passed: entry.met, evidence: quoted(entry) }; }),
    ].map((entry, i) => ({ text: task.assertions[i], ...entry }));
    const quality = QUALITY.map(name => {
      const entry = read('quality').find(item => item.id === name);
      return { id: name, score: name === 'danish' ? null : entry.score, evidence: quoted(entry) };
    });
    const count = value => assertions.filter(({ passed }) => passed === value).length;
    saveJson(join(cell, 'grading.json'), {
      arm: level, task: '1', session_id: readJson(join(cell, 'timing.json')).session_id,
      scorer: `pilot/score.mjs with the pinned package (assertions 1 to 4); reader: gpt-6.2-astra in Codex, effort medium, blind, as ${letter} (assertions 5 and 6, quality)`,
      fresh_copy: true,
      findings: [`Before anyone read: ${conditions.runs.find(run => run.run_id === id).note_before_reading}`, 'The eight files lie in a subfolder of the run\'s own naming, and that subfolder was scored.'],
      assertion_results: assertions, quality,
      summary: { passed: count(true), failed: count(false), unknown: count(null), total: assertions.length },
    });
    rows[level] = `| \`${level}\` | ${letter} | ${[...assertions.map(({ passed }) => word(passed)), ...quality.map(({ score: mark }) => mark ?? 'UNKNOWN')].join(' | ')} |`;
  }
  rmSync(temp, { recursive: true, force: true });
  const text = summary(letterOf);
  for (const [level, row] of Object.entries(rows)) if (!text.includes(row)) stop(`${level}: the marks worked out here are not those posted on #427:\n${row}`);
  console.log('marks: the same as in the table on #427, assertions 1 to 4 worked out again');

  writeFileSync(join(record, 'findings.md'), `# BASS evaluation of the Playwright, findings

${text}

## How the runs went

- **Task:** \`laundry-booking-danish\`, as defined at \`${DEFINITION}\`. One run for each level, in the order script, skill, bare, agents.
- **Model:** \`claude-opus-5-6\`, effort medium, in Claude Code 2.1.358. **Reader:** \`gpt-6.2-astra\`, effort medium, in Codex 0.179.0. Both with a subscription login, without an API key.
- **Sessions:** 9 to check the harness, 4 probes, 4 runs, 4 to calibrate the reader and 8 blind readings. None was repeated or replaced.
- **Calibration:** the good pilot scored higher than the poor one both times, 5 to 2 and 2 to 0.
- **Layout:** all four runs wrote into a subfolder of their own naming, and that subfolder was scored. On the whole folder every assertion fails, only because of the layout.
- **\`"complete": false\`** in each \`run.json\` is no fault. Every run had one level, so the runner counts the other three as skipped.
- **The definition check** reports \`REPEATS_TOO_FEW\`. The Owner accepted one run for each level for this exploratory evaluation.

## Limits set before the runs

${kaal.exploratory.limits.map(limit => `- ${limit}`).join('\n')}

## Where things stand

| Path beside this file | Holds |
|---|---|
| \`../261226-01\` to \`../261226-04\` | the four runs as the runner made them, and \`grading.json\` with the evidence for every mark |
| \`series/\` | conditions, state and harness check of the four runs |
| \`packets/\` | the twelve messages that the reader got |
| \`reading/\` | the reader's twelve sessions, with \`state.json\`, which names the letters of the pilots |
| \`SHA256SUMS-rooms\` | the hash of every file as it lay on the operator's machine |
| \`redactions.json\` | the files in which the account's folder name or a mail address was replaced |
| \`SHA256SUMS-record\` | the hash of every file of this record |
`);
  const changed = redact(out).filter(name => name !== `${RECORD}/SHA256SUMS-rooms`);
  saveJson(join(record, 'redactions.json'), { replaced: ['the account name in paths', 'mail addresses'], files: changed });
  console.log(`redacted: ${changed.length} files${changed.length ? `\n${changed.join('\n')}` : ''}`);
  const all = filesIn(out);
  writeFileSync(join(record, 'SHA256SUMS-record'), all.map(name => `${sha256(join(out, name))}  ${name}\n`).join(''));
  for (const name of ['findings.md', 'SHA256SUMS-record']) console.log(`${sha256(join(record, name))}  ${RECORD}/${name}`);
  console.log(`${all.length + 1} files. RECORD COMPLETE`);
}

make(...process.argv.slice(2));
