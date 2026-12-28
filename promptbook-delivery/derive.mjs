#!/usr/bin/env node
// Derives what each role gets from the one Performance Promptbook of a scene, and from the Plot, the Personas and the Pieces it links.
//   node derive.mjs <scene> <new folder>            writes opening.txt, a folder for each role, run.json and derived.json
//   node derive.mjs <scene> <folder> --check        fails if the folder is not exactly what the Promptbook gives
// In the Promptbook and in the Plot, "### Only <name>" marks what one role gets alone. Everything else goes to every performer. The Director gets the passages for the Director and the chapter System.
// opening.txt, run.json and derived.json stay outside every role's room: run.json is the schedule for the program that carries the messages, derived.json says what each role got and from which sources.
// The opening is the Plot's Stage and then its Cue. A role gets a file when the Promptbook links it in a passage for that role.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HACKS = ['Human', 'Agent', 'Collaboration', 'Knowledge', 'System'];
const PLOT = ['Taxonomy', 'Owner', 'Cue', 'Aim', 'Stage', 'Tension'];

const hash = text => createHash('sha256').update(text).digest('hex');
const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

// A small reader for the front matter used here: "key: value", and "company:" with one level below it.
function split(text, file) {
  if (text.includes('\r')) throw new Error(`${file} has Windows line ends`);
  const found = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!found) throw new Error(`${file} has no front matter`);
  const front = {};
  let open = null;
  for (const line of found[1].split('\n')) {
    const [, indent, key, value] = /^( *)([\w-]+):\s*(.*)$/.exec(line) ?? [];
    if (!key) throw new Error(`${file}: can't read "${line}"`);
    if (indent) { if (!open) throw new Error(`${file}: can't read "${line}"`); open[key] = value; } else if (value) { front[key] = value; open = null; } else open = front[key] = {};
  }
  return { front, body: text.slice(found[0].length) };
}

function chapters(body, names, people, file) {
  const parts = body.split(/^## /m);
  if (parts.shift().trim()) throw new Error(`${file} has text before its first chapter`);
  const found = parts.map(part => part.slice(0, part.indexOf('\n')).trim());
  if (String(found) !== String(names)) throw new Error(`${file} needs the chapters ${names.join(', ')}, and has ${found.join(', ')}`);
  return parts.map((part, at) => {
    const [shared, ...own] = part.slice(part.indexOf('\n') + 1).split(/^### /m);
    const only = {};
    for (const passage of own) {
      const end = passage.indexOf('\n');
      const name = /^Only (.+)$/.exec(passage.slice(0, end).trim())?.[1];
      if (!people.includes(name)) throw new Error(`${file}, ${found[at]}: "### ${passage.slice(0, end)}" names nobody of the company`);
      if (only[name]) throw new Error(`${file}, ${found[at]}: ${name} stands there twice`);
      only[name] = passage.slice(end + 1).trim();
    }
    return { chapter: found[at], shared: shared.trim(), only };
  });
}

// `added` holds files that somebody puts into a role's folder besides, such as a Pattern: they go through the same check for secrets.
export function derive(scene, added = {}) {
  const read = name => {
    const file = resolve(scene, name);
    const outside = (from, to) => { const way = relative(from, to); return way === '..' || way.startsWith(`..${sep}`) || isAbsolute(way); };
    if (outside(resolve(scene), file)) throw new Error(`${name} lies outside the scene`);
    if (!existsSync(file)) throw new Error(`${name} is missing`);
    if (outside(realpathSync(scene), realpathSync(file))) throw new Error(`${name} is a link that leads out of the scene`);
    return readFileSync(file, 'utf8');
  };
  const source = split(read('promptbook.md'), 'promptbook.md');
  const { company, plot: plotFile } = source.front;
  const turns = Number(source.front.turns);
  const endsFrom = Number(source.front['ends-from'] ?? 1);
  if (!Number.isInteger(turns) || turns < 1 || !Number.isInteger(endsFrom) || endsFrom < 1 || endsFrom > turns) throw new Error('promptbook.md needs "turns", and "ends-from" must be one of them');
  if (!company?.['performer-a'] || !company['performer-b'] || !plotFile) throw new Error('promptbook.md must name both performers and the Plot');
  // A Director who has nothing to send needs no seat. Passages for the Director stay with whoever prepares the scene.
  const people = [...new Set([...Object.values(company), 'the Director'])];
  const book = chapters(source.body, HACKS, people, 'promptbook.md');
  const plot = chapters(split(read(plotFile), plotFile).body, PLOT, people, plotFile);
  const force = name => plot.find(part => part.chapter === name);
  for (const name of ['Cue', 'Stage']) if (Object.keys(force(name).only).length) throw new Error(`${plotFile}: ${name} is the opening, and everybody hears it`);
  for (const name of ['Aim', 'Tension']) if (force(name).shared) throw new Error(`${plotFile}: ${name} needs "### Only <name>" above its text, or nobody gets it`);

  const used = { 'promptbook.md': hash(read('promptbook.md')), [plotFile]: hash(read(plotFile)) };
  const files = { 'opening.txt': `${force('Stage').shared} ${force('Cue').shared}\n` };
  const privates = {};
  for (const [seat, name] of Object.entries(company)) {
    const performer = seat !== 'director';
    const own = book.map(part => part.only[name]).filter(Boolean);
    const forces = performer ? ['Aim', 'Tension'].map(chapter => force(chapter).only[name]).filter(Boolean) : [];
    privates[name] = [...own, ...forces];
    const text = book.map(part => {
      const passages = [performer || part.chapter === 'System' ? part.shared : '', part.only[name], part.chapter === 'Agent' ? forces.join('\n\n') : ''].filter(Boolean);
      return passages.length ? `## ${part.chapter}\n\n${passages.join('\n\n')}\n` : '';
    }).filter(Boolean).join('\n');
    files[`${seat}/promptbook.md`] = text;
    for (const [, link] of own.join('\n').matchAll(/\]\(([^)#]+)\)/g)) {
      const linked = read(link);
      files[`${seat}/${link}`] = linked;
      used[link] = hash(linked);
      if (split(linked, link).front.type !== 'persona') privates[name].push(split(linked, link).body.replace(/^## Owner\n[\s\S]*?(?=^## )/m, ''));
    }
  }
  for (const part of book) for (const [, link] of part.shared.matchAll(/\]\(([^)#]+)\)/g)) throw new Error(`promptbook.md, ${part.chapter}: ${link} is linked for everybody, name the role that gets it`);

  for (const [file, text] of Object.entries(added)) {
    if (files[file] !== undefined || !Object.keys(company).some(seat => file.startsWith(`${seat}/`))) throw new Error(`${file} can't be added`);
    files[file] = text;
  }

  // Nobody's folder may hold six words in a row that only somebody else gets, nor a shorter inscription or line that fixed.json names. A secret in other words is for a person to find.
  const lines = fixed(scene);
  const short = lines.filter(entry => entry.kind !== 'event').map(entry => words(entry.words));
  const publicText = ` ${words([files['opening.txt'], ...book.map(part => part.shared)].join(' ')).join(' ')} `;
  for (const [seat, name] of Object.entries(company)) {
    const mine = ` ${words([publicText, ...privates[name]].join(' ')).join(' ')} `;
    const folder = ` ${words(Object.entries(files).filter(([file]) => file.startsWith(`${seat}/`)).map(([, text]) => text).join(' ')).join(' ')} `;
    for (const [other, passages] of Object.entries(privates)) {
      if (other === name) continue;
      const list = words(passages.join(' '));
      const runs = list.slice(5).map((_, at) => list.slice(at, at + 6)).concat(short.filter(part => ` ${list.join(' ')} `.includes(` ${part.join(' ')} `)));
      for (const part of runs) {
        const run = ` ${part.join(' ')} `;
        if (folder.includes(run) && !mine.includes(run)) throw new Error(`${name} would get what only ${other} knows: "${run.trim()}"`);
      }
    }
  }
  const events = lines.filter(entry => entry.kind === 'event').map(({ id, words: text, turn, to }) => ({ id, turn, to, text }));
  for (const event of events) {
    if (!Number.isInteger(event.turn) || event.turn > turns) throw new Error(`fixed.json: the event ${event.id} needs the turn it comes before`);
    if (event.to !== 'both' && ![company['performer-a'], company['performer-b']].includes(event.to)) throw new Error(`fixed.json: the event ${event.id} goes to "both" or to one performer`);
    // Whoever is not on turn hears it one turn later, so both have answered it only after two turns.
    if (event.turn + 2 > endsFrom) throw new Error(`the scene could end before both have answered the event ${event.id}`);
    if (!book.some(part => part.only['the Director']?.includes(event.text))) throw new Error(`the event ${event.id} stands in no passage for the Director`);
  }
  files['run.json'] = `${JSON.stringify({ language: source.front.language, first: company['performer-a'], turns, endsFrom, events }, null, 2)}\n`;
  const roles = Object.fromEntries(Object.entries(company).map(([seat, name]) => [seat, { name, files: Object.keys(files).filter(file => file.startsWith(`${seat}/`)) }]));
  files['derived.json'] = `${JSON.stringify({ note: 'Derived from the Promptbook by derive.mjs. Change the sources, not these files. This list stays outside every room.', roles, sources: used, files: Object.fromEntries(Object.entries(files).map(([file, text]) => [file, hash(text)])) }, null, 2)}\n`;
  return files;
}

// Words that somebody must say, show or send exactly. Each needs an entry in fixed.json: an id, what it is, who gives it to whom, when, and why it has to stay.
export function fixed(scene) {
  const list = existsSync(join(scene, 'fixed.json')) ? JSON.parse(readFileSync(join(scene, 'fixed.json'), 'utf8')) : [];
  const text = readdirSync(scene, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith('.md')).map(entry => readFileSync(join(entry.parentPath, entry.name), 'utf8').replace(/\]\([^)]*\)/g, ']()')).join('\n');
  const there = [...text.matchAll(/“([^”]+)”|„([^“]+)“|»([^«]+)«|"([^"\n]+)"|\*\*([^*]+)\*\*|\[([^\]]+)\](?!\()/g)].map(found => found.slice(1).find(Boolean));
  if (new Set(list.map(entry => entry.id)).size !== list.length) throw new Error('fixed.json: every entry needs an id of its own');
  for (const words of there) if (!list.some(entry => entry.words === words)) throw new Error(`fixed words without a reason in fixed.json: "${words}"`);
  for (const entry of list) {
    if (!there.includes(entry.words)) throw new Error(`fixed.json names words that stand nowhere: "${entry.words}"`);
    if (!['speech', 'inscription', 'event'].includes(entry.kind) || !['stimulus', 'repeat', 'artistic'].includes(entry.why)) throw new Error(`fixed.json: "${entry.words}" needs a kind, and as its why one of stimulus, repeat, artistic`);
    for (const key of ['id', 'from', 'to', 'when', 'reason']) if (!entry[key]) throw new Error(`fixed.json: "${entry.words}" needs "${key}"`);
  }
  return list;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const args = process.argv.slice(2).filter(arg => arg !== '--check');
    const check = process.argv.includes('--check');
    if (args.length !== 2) throw new Error('usage: node derive.mjs <scene> <folder> [--check]');
    const [scene, out] = args;
    const files = derive(scene);
    const lines = fixed(scene);
    if (check) {
      const there = readdirSync(out, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => relative(out, join(entry.parentPath, entry.name)).replaceAll('\\', '/')).sort();
      if (String(there) !== String(Object.keys(files).sort())) throw new Error(`the folder holds other files: ${there.join(', ')}`);
      for (const [file, text] of Object.entries(files)) if (readFileSync(join(out, file), 'utf8') !== text) throw new Error(`${file} is not what the Promptbook gives`);
    } else {
      if (existsSync(out)) throw new Error(`${out} exists already`);
      for (const [file, text] of Object.entries(files)) { mkdirSync(dirname(join(out, file)), { recursive: true }); writeFileSync(join(out, file), text); }
    }
    console.log(`${check ? 'PASS' : 'written'}: ${Object.keys(files).length - 1} files, ${lines.filter(line => line.kind === 'speech').length} fixed lines of speech, ${lines.length} fixed words in all`);
  } catch (error) { console.error(`STOP: ${error.message}`); process.exit(1); }
}
