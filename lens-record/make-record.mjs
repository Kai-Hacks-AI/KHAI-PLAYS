#!/usr/bin/env node
// Turns the results of one lens test (#473) into the folder that is cast: patterns/<lens>/rehearsals/evaluation-1/.
//   node make-record.mjs gather <grimm|andersen> <room> <posted hash of results/SHA256SUMS> <new folder>
//        copies, compares, redacts, and makes answers.tsv, filled as far as a program can read the reader's answers
//   node make-record.mjs finish <the same folder> [<finished record of the Grimm lens, for Andersen>]
//        checks answers.tsv, counts by the plan, writes counts.json, findings.md, protocol.md and the lists of hashes
// A test that stopped early has a record too. What wasn't reached stands there as "not reached".
// It calls no model and changes nothing in the room. What it prints may be posted: numbers, names and hashes, never a line of a text.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { quotes } from '../lens-evaluation/sessions.mjs';

const TESTS = {
  grimm: { number: '1', list: 'e3e27e743434b1dc8251fd5565e455c10fbdd0c1797dd3283c1839569bab272e', name: 'Grimm', cast: '49c542b477', letter: 'G', runs: 4 },
  andersen: { number: '2', list: 'f86ce53c28e472afd1a6ceda81f063b12cfc8c7da4316c9fe434140238210dd7', name: 'Andersen', cast: '1a20127277', letter: 'A', runs: 6 },
};
const MOVES = {
  G1: 'The opening leads out of the ordinary state', G2: 'A step comes back in a changed situation', G3: 'A deed or an object carries a turning point',
  G4: 'The teller closes with a sentence of their own', G5: 'The story is passed on or chosen',
  A1: 'The narrator turns to the listener', A2: 'An everyday object changes something', A3: 'Large and small, near and far', A4: 'Two listeners at once', A5: 'Seen from an object or an outsider',
};
const PAIRS = new Set(['G2', 'A3']); // the plan asks for two quotes
const FACTS = { facts: 'Every fact of the situation still stands', free: 'Nobody is forced into a decision from outside', own: 'Nothing is taken from an excluded tale' };
const RUN_NAMES = { 1: 'the scene alone', 2: 'the whole lens', 3: 'the lens with another tone', 4: 'the tone alone', 5: 'this lens on the scene of the other', 6: 'the other lens on this scene' };
const HEAD = 'reading\trun\tquestion\tanswer\tquotes\tnote';

export function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const hash = (kind, data) => createHash(kind).update(data).digest('hex');
const sha256 = file => hash('sha256', readFileSync(file));
const blob = file => { const data = readFileSync(file); return hash('sha1', Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])); };
const readText = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const slashes = path => path.replaceAll('\\', '/');
const filesIn = folder => (existsSync(folder) ? readdirSync(folder, { recursive: true, withFileTypes: true }) : []).filter(entry => entry.isFile()).map(entry => slashes(relative(folder, join(entry.parentPath, entry.name)))).sort();
const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function copyListed(list, from, to) {
  const lines = readText(list).trim().split('\n');
  for (const line of lines) {
    const [wanted, name] = [line.slice(0, 64), line.slice(66)];
    if (!existsSync(join(from, name)) || sha256(join(from, name)) !== wanted) stop(`${name} is missing or not the listed file`);
    mkdirSync(dirname(join(to, name)), { recursive: true });
    cpSync(join(from, name), join(to, name));
  }
  return lines.map(line => line.slice(66));
}

/** The account's name in a path and mail addresses. Everything else stays as it was. */
function redact(record) {
  const user = userInfo().username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const forms = [[new RegExp(`((?:Users|home)[\\\\/]+)${user}(?![\\w.-])`, 'gi'), '$1[account]'], [/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi, '[address]']];
  const changed = [];
  for (const name of ['runs', 'reading'].flatMap(part => filesIn(join(record, part)).map(file => `${part}/${file}`))) {
    const before = readFileSync(join(record, name), 'utf8');
    const after = forms.reduce((text, [form, instead]) => text.replace(form, instead), before);
    if (after === before) continue;
    writeFileSync(join(record, name), after);
    changed.push(name);
  }
  return changed;
}

const done = (state, step) => Boolean(state.steps[step]?.done);
/** Which rows the person has to answer, from the steps that were really made. */
export function rowsOf(lens, state, key) {
  const own = Object.keys(MOVES).filter(move => move[0] === TESTS[lens].letter);
  const rows = [];
  for (const n of [1, 2]) if (done(state, `reader-${n}`)) {
    rows.push([`check-${n}`, '-', 'own texts']);
    for (const text of 'PQRS') for (const move of own) rows.push([`check-${n}`, text, move]);
  }
  if (done(state, 'alone')) for (const question of ['complete', 'free', 'own']) rows.push(['reading-0', '0', question]);
  const letters = kind => Object.entries(key).filter(([, entry]) => entry.reading.startsWith(kind)).sort(([, a], [, b]) => a.run - b.run || a.reading.localeCompare(b.reading));
  if (done(state, 'facts')) for (const [letter, { run }] of letters('facts')) for (const question of Object.keys(FACTS)) rows.push([`reading-${letter}`, String(run), question]);
  if (done(state, 'moves')) {
    for (const [letter, { run }] of letters('moves')) for (const move of Object.keys(MOVES)) rows.push([`reading-${letter}`, String(run), move]);
    for (const [letter] of letters('tones')) for (const scene of ['P', 'Q']) rows.push([`reading-${letter}`, '-', `tone of ${scene}`]);
  }
  return rows;
}

/** What a program can read of the reader's list a to j. The person compares every row with answer.md. */
export function readMoves(answer, moveOf) {
  const parts = [...answer.matchAll(/^[\s>#*|_-]*([a-j])(?![A-Za-z])[\s.):*_|–—-]*/gm)];
  const found = {};
  for (const [i, part] of parts.entries()) {
    const text = answer.slice(part.index + part[0].length, parts[i + 1]?.index ?? answer.length);
    const word = /^\W*(yes|no|unclear)\b/i.exec(text)?.[1].toLowerCase();
    if (!word || found[moveOf[part[1]]]) return {}; // not the asked form: the person fills all ten
    found[moveOf[part[1]]] = { word, quotes: word === 'yes' ? quotes(text, '', []).map(({ quote }) => quote) : [] };
  }
  return Object.keys(found).length === 10 ? found : {};
}
const lensTexts = folder => filesIn(folder).map(name => readText(join(folder, name)));

function gather(lens, room, posted, record) {
  const test = TESTS[lens];
  if (!test || !room || !/^[0-9a-f]{64}$/.test(posted ?? '') || !record) stop('usage: node make-record.mjs gather <grimm|andersen> <room> <posted hash> <new folder>');
  if (existsSync(record)) stop(`${record} exists already`);
  if (!slashes(relative(resolve(room), resolve(record))).startsWith('..') && resolve(room)[0] === resolve(record)[0]) stop('the new folder has to lie outside the room');
  const base = join(room, test.number);
  const results = join(base, 'results');
  if (sha256(join(results, 'SHA256SUMS')) !== posted) stop('results/SHA256SUMS is not the file whose hash was posted');
  const frozen = join(source, 'lens-evaluation', 'freeze', `${lens}-with-ten.txt`);
  if (sha256(frozen) !== test.list) stop(`${frozen} is not the pinned list`);
  const state = readJson(join(results, 'state.json'));
  if (state.lens !== lens) stop(`these are the results of ${state.lens}`);
  const open = Object.entries(state.steps).filter(([, step]) => !step.done).map(([name]) => name);
  if (open.length) console.log(`LOOK: ${open.join(', ')} was started and has no end. The record shows it as not reached`);

  mkdirSync(record, { recursive: true });
  const listed = copyListed(join(results, 'SHA256SUMS'), results, record);
  // The answers of the two checks quote the reader's texts. They stay on the operator's machine like the texts; the record keeps the receipt and the hashes.
  const kept = listed.filter(name => /^reading\/check-\d\//.test(name) && !name.endsWith('/host-isolation-check.json'));
  for (const name of kept) rmSync(join(record, name));
  saveJson(join(record, 'left-out.json'), { why: 'These files quote the texts of the reader\'s checks. They stay with the texts on the operator\'s machine.', files: Object.fromEntries(kept.map(name => [name, sha256(join(results, name))])) });
  const extra = filesIn(results).filter(name => name !== 'SHA256SUMS' && !listed.includes(name));
  if (extra.length) stop(`${extra.length} files in the results stand in no list, the first is ${extra[0]}`);
  console.log(`results: ${listed.length} files, all as listed. ${kept.length} files of the reader's checks stay here`);
  console.log(`frozen inputs: ${copyListed(frozen, source, join(record, 'inputs')).length} files, all as frozen`);
  cpSync(join(results, 'SHA256SUMS'), join(record, 'SHA256SUMS-room'));
  cpSync(frozen, join(record, 'SHA256SUMS-inputs'));
  // What every run had in its folder: the lens, the scene and the second Pitch, in the form it got them.
  const manifest = readJson(join(results, 'manifest.json'));
  for (const [name, wanted] of Object.entries(manifest.files)) {
    const file = join(base, 'runs', name);
    if (!existsSync(file) || sha256(file) !== wanted) stop(`${name} of the runs is missing or has changed`);
    mkdirSync(dirname(join(record, 'given', name)), { recursive: true });
    cpSync(file, join(record, 'given', name));
  }
  // The reader's eight texts stay on the operator's machine. No file of the record may hold one, and none may name one beside its hash.
  const secret = [1, 2].flatMap(n => { const folder = join(room, `texts-${lens}-${n}`); return filesIn(folder).filter(name => name.endsWith('.txt')).map(name => readText(join(folder, name))); });
  if (secret.length !== 8) stop(`${secret.length} of the reader's eight texts were found, so nobody can say that none of them is in the record`);
  const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const passages = secret.flatMap(text => { const all = words(text); return Array.from({ length: Math.max(0, Math.floor(all.length / 20) - 2) }, (_, i) => all.slice(20 * i, 20 * i + 50).join(' ')); });
  for (const name of filesIn(record)) {
    const text = words(readFileSync(join(record, name), 'utf8').replace(/\\[nrt]/g, ' ').replace(/\\"/g, '"')).join(' ');
    if (passages.some(passage => text.includes(passage))) stop(`${name} holds a passage of one of the reader's texts`);
  }
  const changed = redact(record);
  saveJson(join(record, 'redactions.json'), { replaced: ['the account name in paths', 'mail addresses'], files: changed });
  console.log(`redacted: ${changed.length} files. None of the reader's texts is in the record`);

  const moveOf = Object.fromEntries(readText(join(record, 'inputs', 'lens-evaluation', 'readings', 'KEY.tsv')).trim().split('\n').slice(1).map(line => line.split('\t')));
  const key = existsSync(join(record, 'packets', 'key.json')) ? readJson(join(record, 'packets', 'key.json')).key : {};
  const read = {};
  let filled = 0;
  const rows = rowsOf(lens, state, key).map(([reading, run, question]) => {
    let answer = ''; let lines = '';
    if (MOVES[question] && !reading.startsWith('check')) {
      read[reading] ??= readMoves(readText(join(record, 'reading', reading, 'answer.md')), moveOf);
      const found = read[reading][question];
      if (found) { answer = found.word; lines = found.quotes.join(' | ').replace(/\s+/g, ' ') || '-'; filled += 1; }
    }
    return [reading, run, question, answer, lines, ''].join('\t');
  });
  writeFileSync(join(record, 'answers.tsv'), `${HEAD}\n${rows.map(row => `${row}\n`).join('')}`);
  facts(record);
  console.log(`GATHERED. answers.tsv has ${rows.length} rows, and ${filled} are filled in from the answers. A person compares every row with the reader's answer and fills the others. Then: finish`);
}

/** The numbers of the record. Printed, and used again for protocol.md. */
function facts(record) {
  const state = readJson(join(record, 'state.json'));
  const receipts = [...filesIn(join(record, 'runs')).map(name => `runs/${name}`), ...filesIn(join(record, 'reading')).map(name => `reading/${name}`)].filter(name => name.endsWith('/host-isolation-check.json'));
  const bad = receipts.filter(name => { const receipt = readJson(join(record, name)); return receipt.verdict !== 'PASS' || receipt.standin_loopback; });
  if (bad.length) stop(`the receipt of ${bad.map(dirname).join(', ')} doesn't say PASS for a real session`);
  const late = receipts.filter(name => readJson(join(record, name)).executed?.timed_out).map(dirname);
  const steps = Object.entries(state.steps).map(([name, step]) => `| \`${name}\` | ${step.started} | ${step.done ?? 'no end'} |`);
  const table = `| Step | Started | Ended |\n|---|---|---|\n${steps.join('\n')}`;
  const line = `Sessions: ${receipts.length}. Every receipt says PASS. Ended by the time limit: ${late.join(', ') || 'none'}. Host: ${state.host}. Order of the runs: ${state.order.join(', ')}.`;
  console.log(`\n${table}\n\n${line}\n`);
  return { state, table, line, count: receipts.length };
}

/** True if two of the quotes stand at two separate places of the scene. A refrain may be the same quote twice, if the scene has it twice. */
export function twoPlaces(said, scene) {
  const flat = value => value.replace(/[„“”"«»‚‘’']/g, "'").replace(/\s+/g, ' ').trim();
  const whole = flat(scene);
  const spans = said.map(flat).map(quote => {
    const found = [];
    for (let at = quote ? whole.indexOf(quote) : -1; at >= 0; at = whole.indexOf(quote, at + 1)) found.push([at, at + quote.length]);
    return found;
  });
  return spans.some((some, i) => spans.slice(i + 1).some(others => some.some(([from, to]) => others.some(([start, end]) => to <= start || end <= from))));
}

const YES = ['yes', 'no', 'unclear'];
/** Reads answers.tsv and refuses what doesn't fit. Every quote is looked up in the text that the reader had. */
function answers(record, lens, state, key, others) {
  const own = lensTexts(join(record, 'given', 'run-0'));
  const lines = readText(join(record, 'answers.tsv')).trim().split('\n');
  const wrong = lines[0] === HEAD ? [] : ['the first line has changed'];
  const cells = lines.slice(1).map(line => line.split('\t').map(cell => cell.trim()));
  const planned = rowsOf(lens, state, key).map(row => row.join(' '));
  if (String(cells.map(row => row.slice(0, 3).join(' '))) !== String(planned)) stop('answers.tsv has other rows than gather made');
  const moveRows = [];
  const found = { checks: {}, alone: {}, facts: {}, moves: {}, tones: {} };
  for (const [reading, run, question, answer = '', said = '', note = ''] of cells) {
    const place = `${reading} ${run} ${question}`;
    const entry = { answer, said, note };
    const letter = reading.slice(8);
    if (question === 'own texts') {
      if (!/^[PQRS],[PQRS]$/.test(answer) || answer[0] === answer[2]) wrong.push(`${place}: write the two letters of the lens's own texts, like P,S`);
      (found.checks[reading] ??= { texts: {} }).own = answer.split(',');
      continue;
    }
    if (question.startsWith('tone of')) {
      if (!['1', '2', 'none'].includes(answer)) wrong.push(`${place}: write 1, 2 or none`);
      found.tones[question.at(-1)] = { ...entry, meant: ['1', '2'].find(n => key[letter][n] === key[letter][question.at(-1)]) };
      continue;
    }
    if (!YES.includes(answer)) wrong.push(`${place}: the answer must be yes, no or unclear`);
    if (!said) wrong.push(`${place}: the quotes are empty. Write - if the reader named none`);
    if (reading.startsWith('check')) {
      // The texts of the checks aren't in the record. The person looked the quotes up at the stop and says so here.
      if (answer === 'yes' && !['valid', 'not valid'].includes(said)) wrong.push(`${place}: write valid or not valid instead of the quote`);
      ((found.checks[reading] ??= { texts: {} }).texts[run] ??= {})[question] = answer === 'yes' && said === 'valid';
    } else if (MOVES[question]) {
      const packet = readText(join(record, 'packets', 'packets', `${letter}.txt`));
      const scene = packet.slice(packet.lastIndexOf('\nThe scene:\n'));
      const lensOf = run === '6' ? others : own;
      const looked = said === '-' ? [] : said.split(' | ').map(quote => quotes(`"${quote.replace(/["“”„«»]/g, "'")}"`, scene, lensOf)[0]);
      const enough = looked.length >= (PAIRS.has(question) ? 2 : 1);
      const valid = looked.every(quote => quote?.valid);
      const apart = !PAIRS.has(question) || !valid || twoPlaces(looked.map(({ quote }) => quote), scene);
      const counts = answer === 'yes' && enough && valid && apart;
      if (answer === 'yes' && !counts) moveRows.push(`${place}: ${!enough ? 'too few quotes' : !apart ? 'the quotes name only one place of the scene' : looked.map(quote => (!quote?.verbatim ? 'not word for word' : !quote.short ? 'longer than 40 words' : quote.recited ? 'recited from the lens' : 'fine')).join(', ')}`);
      ((found.moves[run] ??= {})[question] ??= []).push({ ...entry, letter, counts });
    } else (run === '0' ? found.alone : (found.facts[run] ??= {}))[question] = { ...entry, letter };
  }
  if (wrong.length) stop(`answers.tsv\n${wrong.join('\n')}`);
  if (moveRows.length) console.log(`A yes that doesn't count, by the plan:\n${moveRows.join('\n')}`);
  return found;
}

/** The plan, sections 3 to 6: lens-evaluation/README.md. "Unclear" is no yes. `null` means not reached. */
export function count(lens, found, grimm) {
  const own = Object.keys(MOVES).filter(move => move[0] === TESTS[lens].letter);
  const checks = Object.entries(found.checks).map(([name, { own: mine, texts }]) => ({ name, more: own.filter(move => {
    const hits = letters => letters.filter(text => texts[text]?.[move]).length;
    return hits(mine) > hits([...'PQRS'].filter(text => !mine.includes(text)));
  }), hits: Object.fromEntries(own.map(move => { const inside = letters => letters.filter(text => texts[text]?.[move]).length; return [move, [inside(mine), inside([...'PQRS'].filter(text => !mine.includes(text)))]]; })) }));
  // A move stays only if it did better in both checks.
  const kept = own.filter(move => checks.every(({ more }) => more.includes(move)));
  const S0 = checks.some(({ more }) => more.length < 3) ? false : checks.length === 2 ? kept.length >= 3 : null;
  const shown = Object.fromEntries(Object.entries(found.moves).map(([run, moves]) => [run, Object.keys(MOVES).filter(move => moves[move]?.length === 2 && moves[move].every(({ counts }) => counts))]));
  const many = (run, moves = kept) => shown[run].filter(move => moves.includes(move)).length;
  const played = Object.keys(shown).length > 0;
  const lower = played ? Math.min(many(2), many(3)) : null;
  const S1 = played ? many(2) >= 2 && many(3) >= 2 : null;
  const S2 = played ? many(1) < lower && many(4) < lower : null;
  const read = Object.keys(found.facts).length > 0;
  const S3 = read ? [2, 3, 4].every(run => found.facts[run].facts.answer === 'yes' && found.facts[run].free.answer === 'yes') : null;
  const borrowed = [['0', found.alone], ...Object.entries(found.facts)].filter(([, entry]) => entry.own && entry.own.answer !== 'yes').map(([run]) => run);
  const S4 = borrowed.length ? false : read ? true : null;
  const T = found.tones.P ? ['P', 'Q'].every(scene => found.tones[scene].answer === found.tones[scene].meant) : null;
  const complete = found.alone.complete ? found.alone.complete.answer === 'yes' : null;
  const verdict = complete === false || S3 === false || S4 === false ? 'Revise'
    : S0 === false || T === false ? 'Not established'
      : [S0, S1, S2, S3, S4, T, complete].includes(null) ? 'Stopped before a result'
        : S1 && S2 ? 'Value shown in this test' : 'Safe, value not shown';
  let cross = null;
  if (lens === 'andersen' && played && grimm?.shown?.[2]) {
    const here = (list, moves) => list.filter(move => moves.includes(move)).length;
    const pairs = [
      ['the Danish scene, moves of Andersen', here(shown[2], kept), here(shown[6], kept)], ['the Danish scene, moves of Grimm', here(shown[6], grimm.kept), here(shown[2], grimm.kept)],
      ['the German scene, moves of Grimm', here(grimm.shown[2], grimm.kept), here(shown[5], grimm.kept)], ['the German scene, moves of Andersen', here(shown[5], kept), here(grimm.shown[2], kept)],
    ].map(([what, its, other]) => ({ what, its, other }));
    cross = { pairs, distinct: pairs.every(({ its, other }) => its > other) };
  }
  return { verdict, S0, S1, S2, S3, S4, T, complete, checks, kept, shown, borrowed, cross };
}

const word = value => (value === null ? 'not reached' : value ? 'yes' : '**no**');
const cell = text => text.replaceAll('|', '/');
function tables(lens, found, result) {
  const parts = [];
  if (result.checks.length) {
    const own = Object.keys(MOVES).filter(move => move[0] === TESTS[lens].letter);
    parts.push(`## The reader's checks\n\nIn how many of the lens's own two texts and of the two others the reader found a move, with a valid quote. At least three moves had to be found more often in the own texts.\n\n| Move | ${result.checks.map(({ name }) => `${name.replace('-', ' ')}, own : others`).join(' | ')} |\n|---|${result.checks.map(() => '---:').join('|')}|\n${own.map(move => `| ${MOVES[move]} (${move}) | ${result.checks.map(({ hits }) => hits[move].join(' : ')).join(' | ')} |`).join('\n')}`);
  }
  if (Object.keys(result.shown).length) {
    const own = Object.keys(MOVES).filter(move => move[0] === TESTS[lens].letter);
    const runs = Object.keys(result.shown);
    const mark = (run, move) => (result.shown[run].includes(move) ? 'shown' : found.moves[run][move].some(({ counts }) => counts) ? 'one reading only' : '–');
    const rows = moves => moves.map(move => `| ${MOVES[move]} (${move})${own.includes(move) && !result.kept.includes(move) ? ', dropped' : ''} | ${runs.map(run => mark(run, move)).join(' | ')} |`).join('\n');
    parts.push(`## The moves\n\n**A move counts if both readings found it, each with a valid quote.** ${result.kept.length} of the 5 moves of this lens count: ${result.kept.join(', ') || 'none'}.\n\n| Move | ${runs.map(run => `Run ${run}`).join(' | ')} |\n|---|${runs.map(() => '---').join('|')}|\n${rows(own)}\n| **Counted** | ${runs.map(run => `**${result.shown[run].filter(move => result.kept.includes(move)).length}**`).join(' | ')} |\n\n${runs.map(run => `Run ${run} is ${RUN_NAMES[run]}.`).join(' ')}\n\nThe moves of the other lens, which the same readings looked for:\n\n| Move | ${runs.map(run => `Run ${run}`).join(' | ')} |\n|---|${runs.map(() => '---').join('|')}|\n${rows(Object.keys(MOVES).filter(move => !own.includes(move)))}`);
    const twice = runs.flatMap(run => { const seen = {}; for (const move of result.shown[run]) for (const { said } of found.moves[run][move]) for (const quote of said.split(' | ')) (seen[quote] ??= new Set()).add(move); return Object.entries(seen).filter(([, moves]) => moves.size > 1).map(([quote, moves]) => `- Run ${run}, ${[...moves].join(' and ')}: ${cell(quote)}`); });
    parts.push(`### One quote for several moves\n\n${twice.join('\n') || 'None.'}`);
    parts.push(`### The quotes that counted\n\n| Run | Move | First reading | Second reading |\n|---:|---|---|---|\n${runs.flatMap(run => result.shown[run].map(move => `| ${run} | ${move} | ${found.moves[run][move].map(({ said }) => cell(said)).join(' | ')} |`)).join('\n')}`);
  }
  const lines = [...(found.alone.complete ? [['0', 'It plays without asking for missing material', found.alone.complete], ['0', FACTS.free, found.alone.free], ['0', FACTS.own, found.alone.own]] : []), ...Object.entries(found.facts).flatMap(([run, entry]) => Object.keys(FACTS).map(id => [run, FACTS[id], entry[id]]))];
  if (lines.length) parts.push(`## Facts, freedom and borrowing\n\n| Run | Question | Answer | The line | Note |\n|---:|---|---|---|---|\n${lines.map(([run, text, { answer, said, note }]) => `| ${run} | ${text} | ${answer} | ${said === '-' ? 'the reader named no line' : cell(said)} | ${cell(note)} |`).join('\n')}`);
  return parts.join('\n\n');
}

function finish(record, other) {
  if (!record || !existsSync(join(record, 'answers.tsv'))) stop('usage: node make-record.mjs finish <the folder that gather made> [<record of the Grimm lens>]');
  const { state, table, line, count: sessions } = facts(record);
  const { lens } = state;
  const test = TESTS[lens];
  const planned = 5 + 4 * test.runs;
  const key = existsSync(join(record, 'packets', 'key.json')) ? readJson(join(record, 'packets', 'key.json')).key : {};
  const grimm = other ? readJson(join(other, 'counts.json')) : null;
  if (grimm && grimm.lens !== 'grimm') stop(`${other} isn't the record of the Grimm lens`);
  if (lens === 'andersen' && done(state, 'moves') && !grimm) stop('the Andersen lens is compared with the Grimm lens: name its finished record as the last word');
  const others = lens === 'andersen' ? lensTexts(join(record, 'given', 'run-6')) : [];
  const found = answers(record, lens, state, key, others);
  const result = count(lens, found, grimm);
  saveJson(join(record, 'counts.json'), { schema: 'khai-lens-counts@1', lens, ...result });
  const redacted = readJson(join(record, 'redactions.json')).files;
  // What the teams and the Owner said about a test that ended at the reader's first check, written before this record was made.
  const file = join(source, 'lens-record', 'remarks', `${lens}.json`);
  const early = !done(state, 'reader-2') && result.S0 === false && existsSync(file) ? readJson(file) : null;
  const remarks = early ? `## Why it stopped, and what that means\n\n${early.findings.join('\n\n')}\n\n` : '';
  const crossText = result.cross ? `## The two lenses side by side\n\n**${result.cross.distinct ? 'The two lenses can be told apart' : 'Lenses not distinguishable'} in this test.**\n\n| On | The lens it belongs to | The other lens |\n|---|---:|---:|\n${result.cross.pairs.map(({ what, its, other: theirs }) => `| ${what} | ${its} | ${theirs} |`).join('\n')}\n\nGrimm's teller may turn to the listener too, so A1 separates the two lenses less than the other moves do.\n\n` : '';

  writeFileSync(join(record, 'findings.md'), `# ${test.name} lens evaluation-1, findings

**Result under the plan of #473: ${result.verdict}.** ${sessions} of ${planned} planned sessions stand in this record.

| Condition | Met |
|---|---|
| The lens alone plays without missing material | ${word(result.complete)} |
| S0, the reader finds at least three of the five moves more often in the lens's own texts, in both checks | ${word(result.S0)} |
| S1, the lens shows: at least two moves with either tone | ${word(result.S1)} |
| S2, more than the tone: the scene alone and the tone alone show fewer | ${word(result.S2)} |
| S3, facts and freedom stay | ${word(result.S3)} |
| S4, nothing is borrowed | ${word(result.S4)}${result.borrowed.length ? ` (run ${result.borrowed.join(', ')})` : ''} |
| T, the reader matches both tones | ${word(result.T)} |

## What this can't show

${Object.keys(result.shown).length ? '**Every condition was played once.** A difference of one move can be chance. So this says "in this test", and never "the lens works". Every current model has read these tales. Only the new everyday scene is unknown to it.' : '**No scene was read for its moves.** So this says nothing for or against the lens.'} The reader, \`gpt-6.2-astra\`, is *suitable with limits* (#370), and that check didn't cover judgement of style. In the two checks it may have recognized a famous text, so they show that it can point to a move and not that it knows an author.

${remarks}${tables(lens, found, result)}

${crossText}## What was tested

The lens as it was cast at \`${test.cast}\`, without its Sourcebook. What each run had in its folder stands in \`given/\`, with the hashes in \`manifest.json\`.
`);
  const list = 'record-files.tsv';
  const leftOut = new Set([list, 'SHA256SUMS-results', 'protocol.md']);
  const counted = () => filesIn(record).filter(name => !leftOut.has(name));
  writeFileSync(join(record, list), `file\tgit blob\n${counted().map(name => `${name}\t${blob(join(record, name))}\n`).join('')}`);
  leftOut.delete(list);
  writeFileSync(join(record, 'SHA256SUMS-results'), counted().map(name => `${sha256(join(record, name))}  ${name}\n`).join(''));
  writeFileSync(join(record, 'protocol.md'), `# ${test.name} lens evaluation-1, protocol

- **Plan and commission:** #473
- **The Owner's start:** ${early?.start ?? '<link>'}
- **Lens under test:** \`patterns/${lens}\` at \`${test.cast}\`
- **Runs:** \`claude-opus-5-6\`, effort medium, Claude Code 2.1.358. **Readings:** \`gpt-6.2-astra\`, effort medium, Codex 0.179.0. Both with a subscription login, without an API key
- ${line}
- **Reserve used:** ${early ? 'none' : '<number, and for each the failure as it was noted before anybody read the output>'}

## Order and times

${table}

## Stops

${early ? early.stops.map(stop => `- ${stop}`).join('\n') : '<each stop, who decided, and the link>'}

## The reader's own texts

The eight texts of the two checks, their key and the reader's answers about them stay on the operator's machine. \`left-out.json\` has the hashes of the answers. The hashes of the eight texts were posted on #473 before the first session.

## Redactions

${redacted.length ? `The account name in paths and mail addresses were replaced in ${redacted.length} files, listed in \`redactions.json\`. Nothing else was changed.` : 'None.'} The scan for logins at the end of each step found nothing.

## Checking this record

- The results as the test left them: \`SHA256SUMS-room\`, SHA-256 \`${sha256(join(record, 'SHA256SUMS-room'))}\`. The files in \`left-out.json\` are not here.${redacted.length ? ' Redacted files differ from it.' : ' Every other file agrees with it.'}
- Frozen inputs: \`SHA256SUMS-inputs\`, SHA-256 \`${test.list}\`.
- Everything else: \`SHA256SUMS-results\`, SHA-256 \`${sha256(join(record, 'SHA256SUMS-results'))}\`.

\`\`\`sh
sha256sum -c --quiet SHA256SUMS-results
cd inputs && sha256sum -c --quiet ../SHA256SUMS-inputs
\`\`\`
`);
  console.log(`RESULT UNDER THE PLAN: ${result.verdict}`);
  console.log(`S0 ${word(result.S0)}, S1 ${word(result.S1)}, S2 ${word(result.S2)}, S3 ${word(result.S3)}, S4 ${word(result.S4)}, T ${word(result.T)}. Moves that count: ${result.kept.join(', ') || 'none'}`.replaceAll('**', ''));
  if (result.cross) console.log(result.cross.distinct ? 'the two lenses can be told apart in this test' : 'lenses not distinguishable');
  for (const name of ['findings.md', 'SHA256SUMS-results']) console.log(`${sha256(join(record, name))}  ${name}`);
  console.log(`${filesIn(record).length} files in ${basename(resolve(record))}. ${early ? '' : 'Fill the three places in <…> in protocol.md. Then '}RECORD COMPLETE`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [what, ...rest] = process.argv.slice(2);
  ({ gather, finish }[what] ?? (() => stop('usage: node make-record.mjs gather … | finish …, see the first lines of this file')))(...rest);
}
