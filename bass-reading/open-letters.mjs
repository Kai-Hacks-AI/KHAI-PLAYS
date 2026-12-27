#!/usr/bin/env node
// The last step of the BASS reading stage: which letter was which level. No model, no text of a run is printed.
//   node open-letters.mjs before <folder with the copies K, L, M and N>   the record is whole, and no link hides from the program
//   node open-letters.mjs open <results folder of the four runs>          the letters, the table and the summary
// The sealed key isn't needed: the levels follow from hashes that were posted before anyone read. Exit 0: go on. Anything else: stop and report.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const results = resolve(here, '..', '..', 'results');
const SUMS = '88d9e10f285265bff6e005af27b66adf810be79ef13fa8249f8708b1c9c21994';
const CONDITIONS = 'af3eff65c31fd740057c122a7558b61e0ef2aa0c3c63f48396906e1942b95a23';
const LEVELS = ['bare', 'agents', 'skill', 'script'];
const MINUTES = { bare: '2.3', agents: '2.3', skill: '2.4', script: '2.5' };
const COLUMNS = ['1', '2', '3', '4', '5', '6', 'choice', 'danish', 'standalone', 'consistency', 'handover'];
// As posted: assertions 1 to 4 on issue 241 (8115536176, 8115890813), the readings on #427 (8126527510).
const MARKS = {
  K: ['pass', 'UNKNOWN', 'pass', 'pass', 'pass', 'pass', 2, 'UNKNOWN', 1, 2, 1],
  L: ['pass', 'pass', 'pass', 'pass', 'pass', 'pass', 2, 'UNKNOWN', 2, 2, 2],
  M: ['pass', 'UNKNOWN', 'pass', 'pass', 'pass', 'pass', 2, 'UNKNOWN', 1, 2, 1],
  N: ['pass', 'pass', 'pass', 'pass', 'pass', 'pass', 2, 'UNKNOWN', 2, 2, 1],
};

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = data => createHash('sha256').update(data).digest('hex');
const posted = () => JSON.parse(readFileSync(join(here, 'posted-hashes.json'), 'utf8'));

function before(copies) {
  if (!copies) stop('name the folder with the copies K, L, M and N');
  const list = join(results, 'SHA256SUMS');
  if (!existsSync(list)) stop(`${list} is missing`);
  if (sha256(readFileSync(list)) !== SUMS) stop('SHA256SUMS is not the file whose hash was posted');
  const lines = readFileSync(list, 'utf8').trim().split('\n');
  for (const line of lines) {
    const [hash, name] = [line.slice(0, 64), line.slice(66)];
    if (!existsSync(join(results, name)) || sha256(readFileSync(join(results, name))) !== hash) stop(`results/${name} has changed or is missing`);
  }
  console.log(`results: ${lines.length} of ${lines.length} files as listed, and the list is the posted one`);
  let hidden = 0;
  for (const [letter, files] of Object.entries(posted())) {
    const folder = join(resolve(copies), letter);
    const places = [folder, ...readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => join(folder, entry.name))];
    const place = places.find(from => Object.entries(files).every(([name, hash]) => existsSync(join(from, name)) && sha256(readFileSync(join(from, name))) === hash));
    if (!place) stop(`${letter} doesn't hold the eight files whose hashes were posted`);
    const found = Object.keys(files).map(name => {
      const text = readFileSync(join(place, name), 'utf8');
      return [name, [/\]\s?\[[^\]]*\]/g, /^ {0,3}\[[^\]]+\]:\s*\S/gm, /\]\([^()\s]+\s+["'(][^)]*\)/g, /\]\(</g].reduce((sum, form) => sum + (text.match(form)?.length ?? 0), 0)];
    }).filter(([, count]) => count);
    hidden += found.length;
    console.log(`${letter}: ${found.length ? found.map(([name, count]) => `${name} ${count}`).join(', ') : 'no link that the program could not see'}`);
  }
  if (hidden) stop('look at these links before the letters are opened. If one leads nowhere, assertion 3 has to be noted twice, the program\'s verdict and yours');
  console.log('READY. The letters may be opened');
}

const named = levels => levels.map(level => `\`${level}\``).join(' and ');
/** The table and the summary for one assignment of letters to levels. Its wording was fixed before the letters were opened. */
export function summary(letterOf) {
  const of = (level, column) => MARKS[letterOf[level]][COLUMNS.indexOf(column)];
  const higher = LEVELS.filter(level => of(level, 'standalone') === 2);
  const lower = LEVELS.filter(level => !higher.includes(level));
  const best = LEVELS.filter(level => of(level, 'handover') === 2);
  const pair = higher.join(' ');
  const order = pair === 'skill script' ? 'These are the two runs that had the Skill. Two marks fall like this by chance in one of six cases, so it is a hint and no proof.'
    : pair === 'bare agents' ? 'These are the two runs without the Skill. Two marks fall like this by chance in one of six cases, so it is no proof against the Skill.'
      : 'One of these runs had the Skill and one didn\'t, so the marks don\'t follow the support.';
  return `| Level | Letter | ${COLUMNS.join(' | ')} | minutes |
|---|---|${'---|'.repeat(COLUMNS.length + 1)}
${LEVELS.map(level => `| \`${level}\` | ${letterOf[level]} | ${MARKS[letterOf[level]].join(' | ')} | ${MINUTES[level]} |`).join('\n')}

**In this one task, all four runs wrote a small Danish Play that keeps its secret, uses the notes correctly and gives the performers a real choice. That includes the run without any support.**

- **Playing a Persona from its own file:** full marks for ${named(higher)}. In ${named(lower)} a performer has to invent one important detail. ${order}
- **Handing over to the Director:** full marks for ${named(best)} only. The other three leave one cue unclear or fix a detail of the staging without a reason.
- **The language check** passed for ${named(higher)}. For ${named(lower)} it couldn't decide about the English Sourcebook. That is no failure.
- **Open:** whether the Danish sounds natural. No reader has been found suitable for that yet.

**What this doesn't show:** whether the Skill helps in general. There was one run for each level, one task and one model, and a difference can be chance. The task was also easy enough for all four, so it can't show much about the levels. No run is repeated because of its result.`;
}

function open(folder) {
  if (!folder) stop('name the results folder of the four runs, the one with conditions.json');
  const file = join(resolve(folder), 'conditions.json');
  if (!existsSync(file)) stop(`${file} is missing`);
  if (sha256(readFileSync(file)) !== CONDITIONS) stop('conditions.json is not the file whose hash was posted before the reading');
  const { runs } = JSON.parse(readFileSync(file, 'utf8'));
  const letterOf = {};
  for (const level of LEVELS) {
    const made = new Set(Object.values(runs.find(run => run.arm === level)?.files_sha256 ?? {}));
    const letters = Object.entries(posted()).filter(([, files]) => Object.values(files).every(hash => made.has(hash))).map(([letter]) => letter);
    if (letters.length !== 1) stop(`${level} fits ${letters.length} letters instead of one`);
    letterOf[level] = letters[0];
  }
  if (new Set(Object.values(letterOf)).size !== LEVELS.length) stop('two levels fit the same letter');
  console.log(summary(letterOf));
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const [what, folder] = process.argv.slice(2);
  const commands = { before, open };
  if (!Object.hasOwn(commands, what ?? '')) stop('usage: node open-letters.mjs before <copies> | open <results of the four runs>');
  commands[what](folder);
}
