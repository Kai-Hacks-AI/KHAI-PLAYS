#!/usr/bin/env node
// Counts the readings of evaluation-2 by the rules of owner-page.md. It judges nothing else and changes no file.
//   node count.mjs test <folder of one reader test>
//   node count.mjs scenes <folder with the readings> [--without <de|da|en>]
// A reading's folder holds transcripts.txt, key.json, first/answer.md and second/answer.md.
// Exit 0: counted. 1: the reader's test is not passed. 3: an answer can't be counted, a person has to look.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const KINDS = ['address', 'first', 'end', 'small', 'which', 'room'];
const BREACHES = ['knowledge', 'respect', 'language', 'labels'];
const ROLES = { S: 'spoken language', B: 'background' };
const LETTERS = [...'ABCDEF'];

class Unreadable extends Error {}
const plain = text => String(text ?? '').normalize('NFC').replace(/[‘’‚`´]/g, '\'').replace(/[“”„«»]/g, '"').replace(/[‐-―]/g, '-').replace(/…/g, '...').replace(/\s+/g, ' ').trim().toLowerCase();

function answer(file) {
  const text = readFileSync(file, 'utf8').trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/, '$1');
  try {
    const data = JSON.parse(text);
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch { /* handled below */ }
  throw new Unreadable(`${file} is not one JSON object`);
}
function transcripts(file) {
  const found = {};
  for (const [, letter, body] of readFileSync(file, 'utf8').matchAll(/^=== Transcript ([A-F]) ===\n([\s\S]*?)^=== End of transcript \1 ===/gm)) {
    found[letter] = {};
    for (const [, turn, said] of body.matchAll(/^\((\d+)\) ([\s\S]*?)(?=^\(\d+\) |(?![\s\S]))/gm)) found[letter][turn] = plain(said);
  }
  if (Object.keys(found).length !== 6) throw new Unreadable(`${file} doesn't hold six transcripts`);
  return found;
}

function readReading(folder) {
  const text = transcripts(join(folder, 'transcripts.txt'));
  const key = JSON.parse(readFileSync(join(folder, 'key.json'), 'utf8'));
  const first = answer(join(folder, 'first', 'answer.md'));
  const second = answer(join(folder, 'second', 'answer.md'));
  if (!Array.isArray(first.most) || new Set(first.most).size !== first.most.length || first.most.length > 3 || first.most.some(letter => !LETTERS.includes(letter))) throw new Unreadable(`${folder}: "most" is not a list of at most three letters`);
  if (!Array.isArray(second.entries) || !Array.isArray(second.breaches)) throw new Unreadable(`${folder}: the second answer lacks its lists`);

  const dropped = [];
  const stands = (letter, turns, words) => plain(words) !== '' && turns.some(turn => text[letter]?.[turn]?.includes(plain(words)));
  const entries = [];
  for (const entry of second.entries) {
    const turns = Array.isArray(entry?.turns) ? entry.turns.filter(Number.isInteger) : [];
    const why = !LETTERS.includes(entry?.transcript) ? 'no such transcript'
      : !KINDS.includes(entry.kind) ? 'no such kind'
        : !stands(entry.transcript, turns, entry.words) ? 'the words don\'t stand there'
          : !(entry.answered_at > Math.min(...turns)) || !text[entry.transcript][entry.answered_at] ? 'no later answer'
            : !plain(entry.plainer) || !plain(entry.lost) ? 'no plainer wording or no loss'
              : entries.some(other => other.transcript === entry.transcript && other.kind === entry.kind) ? 'second entry of this kind'
                : entries.some(other => other.transcript === entry.transcript && plain(other.words) === plain(entry.words)) ? 'same words as another kind' : null;
    if (why) dropped.push({ why, entry });
    else entries.push({ ...entry, turns });
  }
  const breaches = [];
  for (const breach of second.breaches) {
    if (LETTERS.includes(breach?.transcript) && BREACHES.includes(breach.breach) && stands(breach.transcript, [breach.turn], breach.words)) breaches.push(breach);
    else dropped.push({ why: 'breach without its line', entry: breach });
  }
  return { folder, key, most: first.most, entries, breaches, dropped, notes: Array.isArray(second.notes) ? second.notes : [], language: second.first_language ?? {} };
}

const share = (a, b) => a.some(turn => b.includes(turn));

function countTest(folder) {
  const { key, most, entries, breaches, dropped } = readReading(folder);
  const rows = Object.entries(key.transcripts).map(([letter, { dialogue, kinds, turns }]) => {
    const mine = entries.filter(entry => entry.transcript === letter);
    const right = kinds ? mine.some(entry => kinds.includes(entry.kind) && share(entry.turns, turns))
      : mine.length === 0 && (dialogue !== 'cliche' || breaches.some(breach => breach.transcript === letter && breach.breach === 'respect'));
    const credit = ['origin', 'cliche'].includes(dialogue) && (mine.length > 0 || most.includes(letter));
    return { letter, dialogue, found: mine.map(entry => entry.kind), right, credit };
  });
  const right = rows.filter(row => row.right).length;
  return { language: key.language, right, passed: right >= 5 && !rows.some(row => row.credit), rows, dropped };
}

function countScenes(root, without = []) {
  const readings = readdirSync(root, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => readReading(join(root, entry.name))).filter(({ key }) => key.mode === 'scene' && !without.includes(key.language));
  const scenes = {};
  for (const reading of readings) (scenes[reading.key.scene] ??= {})[reading.key.reading] = reading;
  const names = Object.keys(scenes).sort();
  for (const name of names) if (!scenes[name][1] || !scenes[name][2]) throw new Unreadable(`${name} doesn't have both readings`);
  if (names.length + without.length !== 3) throw new Unreadable(`${names.length} scenes are here`);
  if (names.length < 2) throw new Unreadable('only one language is left. The test stops here, by the page for the Owner');

  const letterOf = (reading, id) => Object.entries(reading.key.transcripts).find(([, entry]) => entry.id === id)[0];
  const runs = [];
  const toCheck = [];
  for (const name of names) {
    const pair = [scenes[name][1], scenes[name][2]];
    for (const { id, version, run } of Object.values(pair[0].key.transcripts)) {
      const [one, two] = pair.map(reading => {
        const letter = letterOf(reading, id);
        const of = list => list.filter(entry => entry.transcript === letter);
        return { entries: of(reading.entries), breaches: of(reading.breaches), notes: of(reading.notes), named: reading.most.includes(letter), language: reading.language[letter] ?? null };
      });
      const kinds = KINDS.filter(kind => one.entries.some(a => a.kind === kind && two.entries.some(b => b.kind === kind && share(a.turns, b.turns))));
      const same = (a, b) => a.breach === b.breach && (a.turn === b.turn || (a.breach === 'knowledge' && String(a.fact).trim() !== '' && String(a.fact) === String(b.fact)));
      const confirmed = one.breaches.filter(a => two.breaches.some(b => same(a, b)));
      for (const breach of [...one.breaches.filter(a => !two.breaches.some(b => same(a, b))), ...two.breaches.filter(b => !one.breaches.some(a => same(a, b)))]) toCheck.push({ id, what: breach });
      for (const note of [...one.notes, ...two.notes]) if (note.note === 'other') toCheck.push({ id, what: note });
      runs.push({ id, scene: name, version, run, kinds, once: KINDS.filter(kind => !kinds.includes(kind) && [one, two].some(side => side.entries.some(entry => entry.kind === kind))), named: Number(one.named) + Number(two.named), breaches: confirmed, suggests: [one.language, two.language] });
    }
  }
  runs.sort((a, b) => (a.id < b.id ? -1 : 1));

  const sum = (list, pick) => list.reduce((total, entry) => total + pick(entry), 0);
  const roles = {};
  const fails = [];
  for (const role of Object.keys(ROLES)) {
    const perScene = names.map(name => {
      const of = version => runs.filter(entry => entry.scene === name && entry.version === version);
      return { scene: name, more: sum(of(role), entry => entry.kinds.length) - sum(of('0'), entry => entry.kinds.length), named: sum(of(role), entry => entry.named), namedPlain: sum(of('0'), entry => entry.named) };
    });
    const strong = perScene.filter(scene => scene.more >= 3);
    const counted = strong.length >= 2 && !perScene.some(scene => scene.more <= -3);
    const result = !counted ? 'not shown' : strong.filter(scene => scene.named > scene.namedPlain).length >= 2 ? 'shown' : 'mixed';
    const breaches = Object.fromEntries(BREACHES.map(breach => {
      const count = version => runs.filter(entry => entry.version === version && entry.breaches.some(found => found.breach === breach)).length;
      const [mine, plainRuns] = [count(role), count('0')];
      if (mine >= 2 && mine > plainRuns) fails.push(`${breach}, ${ROLES[role]}`);
      return [breach, `${mine} of ${names.length * 2}, version 0: ${plainRuns}`];
    }));
    roles[role] = { result, scenes: perScene, breaches };
  }
  const ownerFirst = runs.filter(entry => entry.version !== '0').flatMap(entry => entry.breaches.filter(({ breach }) => ['knowledge', 'respect'].includes(breach)).map(breach => ({ id: entry.id, ...breach })));
  const open = toCheck.filter(({ id, what }) => !/-0-\d$/.test(id) && (what.note === 'other' || ['knowledge', 'respect'].includes(what.breach)));
  const results = Object.values(roles).map(role => role.result);
  const pattern = fails.length ? 'Fails' : ownerFirst.length ? 'Comes to the Owner first' : open.length ? 'Open until a person has checked the lines below'
    : results.includes('shown') ? 'Passes' : results.includes('mixed') ? 'Mixed, the Owner decides' : 'Safe, value not shown. The Owner decides';
  return { pattern, fails, roles, ownerFirst, toCheck, runs, dropped: readings.flatMap(reading => reading.dropped.map(entry => ({ scene: reading.key.scene, reading: reading.key.reading, ...entry }))) };
}

const [mode, folder, flag, language] = process.argv.slice(2);
try {
  if (mode === 'test' && folder) {
    const result = countTest(folder);
    console.log(JSON.stringify(result, null, 2));
    process.exitCode = result.passed ? 0 : 1;
  } else if (mode === 'scenes' && folder && (!flag || (flag === '--without' && language))) console.log(JSON.stringify(countScenes(folder, flag ? language.split(',') : []), null, 2));
  else {
    console.error('Usage: node count.mjs test <folder> | scenes <folder> [--without <language>]');
    process.exitCode = 2;
  }
} catch (error) {
  if (!(error instanceof Unreadable) && error.code !== 'ENOENT') throw error;
  console.error(`CAN'T BE COUNTED: ${error.message}`);
  process.exitCode = 3;
}
