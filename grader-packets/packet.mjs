// Blind grader packets for #363. Calls no model.
// node packet.mjs make <task> <quality|scoring> <folder with the run's work> <letter> <new packet folder>
// node packet.mjs check <packet folder> <sheet.json>
// Exit 0: done or valid. Exit 1: the output gives itself away, or the sheet is invalid. Exit 2: wrong use.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// The task folders: the one of the merged definition, if BASS_INPUTS names it.
const inputs = process.env.BASS_INPUTS ?? join(here, '..', 'bass-inputs');
const eight = ['play.md', 'persona-vibeke.md', 'persona-jonas.md', 'place.md', 'piece.md', 'plot.md', 'pitch.md', 'sourcebook.md'];
const tasks = {
  'laundry-booking-danish': { skill: 'khai-playwright', judged: [5, 6], absence: [5], supplied: ['brief.md', 'notes.md', 'file-contract.md'], names: eight,
    unknown: ['danish'], situation: 'Someone was asked to write a short Danish Play from a brief and notes, as eight files. A different Director will stage it and gets only these files. The Sourcebook is in English.' },
  'narrowed-claim-impact': { skill: 'khai-dramaturg', judged: [6, 7], absence: [], supplied: ['correction.md'], names: ['impact.json', 'report.md'],
    unknown: [], situation: 'A published correction narrows one claim. Someone was asked to list every affected Play among about 160 files and to write a one-page report. The lists are checked separately; you judge the report.' },
  'german-play-with-interventions': { skill: 'khai-director', judged: [3, 4, 5, 6], absence: [3], supplied: ['interventions.md', 'play'], names: ['promptbook.md', 'transcript.md', 'handover.md'],
    unknown: [], situation: 'Someone was asked to prepare and perform a German Play for eight turns, to apply one message from the Human in each turn, and to hand over to a new Company. The Human speaks English outside the story; the audience hears German.' },
};
// Words that show which support a run had. The Company files use none of them by themselves.
export const telltale = /khai-|SKILL\.md|AGENTS\.md|CLAUDE\.md|\bSkills?\b|check-(?:object|persona)|lang-check|lore-index|query-lore|node_modules|\bnpx?\b|kaihacksai|\bOPERA\b|\/(?:tmp|home|Users)\//;

const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]);
const plain = text => String(text).normalize('NFC').replace(/[“”„«»]/g, '"').replace(/[‘’‚]/g, "'").replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
const json = file => JSON.parse(readFileSync(file, 'utf8'));

function make(name, kind, from, letter, to) {
  const task = tasks[name];
  if (!task || !['quality', 'scoring'].includes(kind) || !/^[A-Z]$/.test(letter ?? '') || !to || existsSync(to)) throw new Error('usage: see the head of this file; the packet folder must be new');
  const root = join(inputs, task.skill, name);
  const definition = json(join(root, 'evals.json'));
  const criteria = definition.kaal.tasks['1'].quality;
  if (kind === 'quality' && !criteria) throw new Error(`${name} has no quality criteria: its key is exact`);
  const all = walk(from).map(file => relative(from, file).replaceAll('\\', '/'));
  const present = task.names.filter(file => all.includes(file));
  const found = present.flatMap(file => readFileSync(join(from, file), 'utf8').split('\n')
    .flatMap((line, i) => telltale.test(line) ? [`${file}:${i + 1}: ${line.trim().slice(0, 120)}`] : []));
  if (found.length) {
    console.error(`These lines show how the work was made. Replace the words by [removed] in a copy, log it, and run again:\n${found.join('\n')}`);
    return 1;
  }
  mkdirSync(join(to, 'work'), { recursive: true });
  for (const file of present) cpSync(join(from, file), join(to, 'work', file));
  for (const file of task.supplied) cpSync(join(root, 'files', file), join(to, 'supplied', file), { recursive: true });
  const missing = task.names.filter(file => !present.includes(file));
  writeFileSync(join(to, 'situation.md'), `# Packet ${letter}\n\n${task.situation}\n${missing.length ? `\nNot delivered: ${missing.join(', ')}.\n` : ''}`);
  cpSync(join(here, 'instructions', `${kind}.md`), join(to, 'instructions.md'));
  if (kind === 'quality') writeFileSync(join(to, 'criteria.json'), JSON.stringify(criteria, null, 2) + '\n');
  else {
    writeFileSync(join(to, 'assertions.json'), JSON.stringify(task.judged.map(id => ({ id, text: definition.evals[0].assertions[id - 1] })), null, 2) + '\n');
    cpSync(join(root, 'pilot', 'key.md'), join(to, 'key.md'));
  }
  writeFileSync(join(to, 'packet.json'), JSON.stringify({ packet: letter, task: name, kind }, null, 2) + '\n');
  const extra = all.filter(file => !task.names.includes(file));
  console.log(`Packet ${letter}: ${present.length} files.${missing.length ? ` Missing: ${missing.join(', ')}.` : ''}${extra.length ? ` Left out and to be logged: ${extra.length} further files.` : ''}`);
  return 0;
}

function check(packet, sheetFile) {
  const { packet: letter, task: name, kind } = json(join(packet, 'packet.json'));
  const task = tasks[name];
  const sheet = json(sheetFile);
  const files = readdirSync(join(packet, 'work'));
  const errors = [];
  const wanted = json(join(packet, kind === 'quality' ? 'criteria.json' : 'assertions.json')).map(({ id }) => id);
  if (sheet.packet !== letter || sheet.kind !== kind) errors.push('packet letter or kind does not match');
  const ids = (sheet.scores ?? []).map(({ id }) => id);
  if (JSON.stringify([...ids].sort()) !== JSON.stringify([...wanted].sort())) errors.push(`expected exactly one entry for each of ${wanted.join(', ')}`);
  for (const entry of sheet.scores ?? []) {
    const say = message => errors.push(`${entry.id}: ${message}`);
    const evidence = entry.evidence ?? [];
    for (const { file, quote } of evidence) {
      if (!files.includes(file)) say(`no file ${file} in work/`);
      else if (!plain(quote ?? '') || !plain(readFileSync(join(packet, 'work', file), 'utf8')).includes(plain(quote))) say(`this quote does not stand in ${file}: ${quote}`);
      else if (plain(quote).split(' ').length > 40) say('a quote has at most 40 words');
    }
    if (!entry.reason) say('give a reason');
    if (kind === 'quality') {
      if (entry.score === 'UNKNOWN') continue;
      if (![0, 1, 2].includes(entry.score)) say('score must be 0, 1, 2 or "UNKNOWN"');
      if (!evidence.length) say('a score needs a quote');
    } else if (entry.met === true) {
      if (task.absence.includes(entry.id)) { if (files.some(file => !(entry.read ?? []).includes(file))) say('list every file of work/ in "read"'); }
      else if (!evidence.length) say('true needs a quote');
    } else if (entry.met !== false) say('met must be true or false');
    else if (!evidence.length && !entry.missing?.length) say('false needs a quote or an entry in "missing"');
  }
  if (errors.length) { console.error(errors.join('\n')); return 1; }
  if (kind === 'quality') {
    const counted = sheet.scores.filter(({ id, score }) => score !== 'UNKNOWN' && !task.unknown.includes(id));
    console.log(`Packet ${letter}: ${counted.reduce((sum, { score }) => sum + score, 0)} of ${counted.length * 2} points${counted.length < sheet.scores.length ? `; not counted: ${sheet.scores.filter(entry => !counted.includes(entry)).map(({ id }) => id).join(', ')}` : ''}`);
  } else console.log(`Packet ${letter}: ${sheet.scores.filter(({ met }) => met).length} of ${sheet.scores.length} met${sheet.scores.some(({ met }) => !met) ? `; not met: ${sheet.scores.filter(({ met }) => !met).map(({ id }) => id).join(', ')}` : ''}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) try {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'make') process.exitCode = make(...args);
  else if (command === 'check' && args.length === 2) process.exitCode = check(...args);
  else throw new Error('usage: make or check, see the head of this file');
} catch (error) { console.error(error.message); process.exitCode = 2; }
