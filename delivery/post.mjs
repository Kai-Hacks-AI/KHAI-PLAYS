#!/usr/bin/env node
// Shows a seat of the Company what waits for it, and tries a letter before the push. It writes nothing.
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { addressees, letterAt, letterProblem, postQueue, readLetter, voices as seats } from './check.mjs';

export const home = 'repertoire';

const usage = `usage: node delivery/post.mjs <seat>                 what waits for this seat
       node delivery/post.mjs read <letter>           one letter, after those that led to it
       node delivery/post.mjs queue                   what the next pull request brings
       node delivery/post.mjs next <sender> <seat>    the path for a new letter
       node delivery/post.mjs check <file>...         whether letters can be delivered
Seats and correspondents: ${Object.keys(seats).join(', ')}. A letter may also be for the owner. Fetch first: git fetch --prune`;
export const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });

/** Every letter that has arrived or waits in the queue, as last fetched, and the names that stand for two different letters. */
export function collect(remote = 'origin') {
  const at = `refs/remotes/${remote}/`;
  const letters = new Map();
  const clashes = [];
  for (const branch of [home, postQueue]) {
    if (!git('for-each-ref', `${at}${branch}`).trim()) throw new Error(`${remote}/${branch} is unknown here. Fetch first.`);
    for (const line of git('ls-tree', '-r', '-z', '--full-tree', `${at}${branch}`, '--', 'company/post/').split('\0').filter(Boolean)) {
      const [meta, path] = line.split('\t');
      const id = meta.split(' ')[2];
      const letter = letterAt(path);
      if (!letter) continue;
      const known = letters.get(letter.name);
      if (!known) {
        const text = git('cat-file', 'blob', id);
        letters.set(letter.name, { ...readLetter(text), ...letter, id, text, branch });
      } else if (known.id !== id) clashes.push(path);
    }
  }
  return { letters, clashes };
}

/** What lies under `directory` in this clone, sent or not: committed, staged or only written. A new name has to keep clear of it. */
export function writtenHere(directory) {
  const committed = git('ls-tree', '-r', '-z', '--name-only', '--full-tree', 'HEAD', '--', `${directory}/`);
  return [...new Set((committed + git('ls-files', '-z', '--cached', '--others', '--full-name', '--', `:/${directory}/`)).split('\0').filter(Boolean))];
}

/** Files that somebody took out of a queue or changed there, each as it was before. `waiting` looks only at what hasn't arrived. */
export function changedInQueue(queue, directory, waiting, remote = 'origin') {
  const range = [`refs/remotes/${remote}/${queue}`, ...waiting ? [`^refs/remotes/${remote}/${home}`] : [], '--', `${directory}/`];
  const changes = git('log', '-m', '--no-renames', '--no-abbrev', '--format=', '--raw', '--diff-filter=DM', ...range).split('\n').filter(Boolean);
  const gone = new Map(changes.map(line => {
    const [meta, path] = line.split('\t');
    return [`${path} ${meta.split(' ')[2]}`, { path, id: meta.split(' ')[2] }];
  }));
  return [...gone.values()];
}

/** Good letters that are no longer there as they were sent. */
function takenBack(letters, waiting = false) {
  return changedInQueue(postQueue, 'company/post', waiting).filter(({ path, id }) => letters.get(letterAt(path)?.name)?.id !== id
    // Repairing a letter that could not have been delivered is no loss.
    && !letterProblem(path, Buffer.from(git('cat-file', 'blob', id)), () => true)).map(({ path }) => path);
}

const inOrder = (a, b) => a.day.localeCompare(b.day) || a.number - b.number || a.sender.localeCompare(b.sender);

/** A letter that asks for something is open until its seat has answered, or its sender has replaced or settled it. */
export function openLetters(letters) {
  // The count holds to the rules of the check by itself, so that a wrong line that got into the queue hides nobody's work.
  const counts = (letter, { kind, name }) => {
    const target = letters.get(name);
    if (kind === 'Answers') return letter.sender === target?.seat;
    return letter.sender === target?.sender && (kind !== 'Settles' || letter.seat === target.seat);
  };
  const settled = new Set([...letters.values()].flatMap(letter => letter.refers.filter(refer => counts(letter, refer)).map(({ name }) => name)));
  return [...letters.values()].filter(letter => letter.asks && !settled.has(letter.name)).sort(inOrder);
}

function show(seat, today) {
  const { letters, clashes } = collect();
  const open = openLetters(letters);
  const yesterday = new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10);
  const parts = [
    ['Waits for you', open.filter(letter => letter.seat === seat)],
    ['You wait for an answer', open.filter(letter => letter.sender === seat)],
    ['News for you since yesterday', [...letters.values()].filter(letter => letter.seat === seat && letter.news && letter.day >= yesterday).sort(inOrder)],
  ].map(([title, list]) => `${title}: ${list.length || 'nothing'}`
    + list.map(({ text, path }) => `\n- ${text.split('\n')[0]}\n  ${path}`).join(''));
  if (clashes.length) {
    parts.push(`Two letters with one name: ${clashes.length}. The one that has arrived is shown. The sender of the other one writes it again under a new number.`
      + clashes.map(path => `\n- ${path}`).join(''));
  }
  const gone = takenBack(letters);
  if (gone.length) parts.push(`Changed or taken back in the queue: ${gone.length}. The history of ${postQueue} still has them.${gone.map(path => `\n- ${path}`).join('')}`);
  return [addressees[seat], ...parts].join('\n\n');
}

/** One letter with what led to it, the oldest first, so that nobody has to look through the whole post. */
function read(wanted) {
  const { letters } = collect();
  const name = wanted.replace(/^(?:\.\/)*(?:company\/post\/)?/, '').replace(/\.md$/, '');
  if (!letters.has(name)) throw new Error(`There is no letter ${JSON.stringify(name)}. Fetch first.`);
  const seen = new Set();
  const thread = [];
  const visit = one => {
    if (seen.has(one)) return;
    seen.add(one);
    const letter = letters.get(one);
    if (!letter) return;
    const earlier = letter.refers.map(refer => refer.name);
    earlier.filter(other => letters.has(other)).sort((a, b) => inOrder(letters.get(a), letters.get(b))).concat(earlier).forEach(visit);
    thread.push(letter);
  };
  visit(name);
  const missing = [...seen].filter(one => !letters.has(one));
  const later = [...letters.values()].filter(letter => letter.refers.some(refer => refer.name === name)).sort(inOrder);
  const pages = thread.map(({ path, text }) => `${path}\n\n${text.trimEnd()}`);
  if (missing.length) pages.unshift(`Not found here: ${missing.join(', ')}.`);
  if (later.length) pages.push(`Answered, replaced or settled by:${later.map(({ path }) => `\n- ${path}`).join('')}`);
  return pages.join('\n\n---\n\n');
}

/** The state of a queue that a pull request would bring, and what has to happen before it can. */
export function queueState(queue, remote = 'origin') {
  const [main, tip] = [home, queue].map(branch => git('rev-parse', `refs/remotes/${remote}/${branch}`).trim());
  const behind = git('merge-base', main, tip).trim() !== main;
  return `${queue} at ${tip}${behind ? `\nNot ready: it lacks the newest ${home}. Merge that into it first.` : ''}`;
}

/** What the next pull request brings. It can serve as its description. */
function queued() {
  const { letters } = collect();
  const gone = takenBack(letters, true);
  const waiting = [...letters.values()].filter(({ branch }) => branch === postQueue).sort(inOrder);
  const lines = waiting.map(({ path, text }) => {
    const problem = letterProblem(path, Buffer.from(text), other => letters.has(letterAt(other)?.name));
    return `- ${text.split('\n')[0]}\n  ${path}${problem ? `\n  Can't be delivered: ${problem}` : ''}`;
  }).join('\n') || 'Nothing waits.';
  return `${queueState(postQueue)}\n\n${lines}${gone.map(path => `\n- Changed or taken back before it arrived: ${path}`).join('')}`;
}

function next(sender, seat, today) {
  const known = [...collect().letters.values(), ...writtenHere('company/post').map(letterAt).filter(Boolean)];
  const taken = known.filter(letter => letter.sender === sender && letter.seat === seat && letter.day === today).map(({ number }) => number);
  return `company/post/${seat}/${today.slice(0, 7)}/${today.slice(8)}-${sender}-${Math.max(0, ...taken) + 1}.md`;
}

/** The bytes Git would keep. On Windows it may turn the line ends of a file into simple ones, depending on core.autocrlf. */
export function asStored(path, file) {
  const bytes = readFileSync(file);
  const simple = Buffer.from(bytes.toString('latin1').replaceAll('\r\n', '\n'), 'latin1');
  if (simple.equals(bytes)) return bytes;
  const stored = git('hash-object', `--path=${path}`, '--', realpathSync.native(file)).trim();
  const wanted = execFileSync('git', ['hash-object', '--stdin'], { input: simple, encoding: 'utf8', windowsHide: true }).trim();
  return stored === wanted ? simple : bytes;
}

function check(files) {
  const { letters } = collect();
  const root = realpathSync.native(git('rev-parse', '--show-toplevel').trimEnd());
  const paths = files.map(file => relative(root, realpathSync.native(file)).split(sep).join('/'));
  const known = path => paths.includes(path) || letters.has(letterAt(path)?.name);
  return paths.map((path, at) => {
    const bytes = asStored(path, files[at]);
    const sent = letters.get(letterAt(path)?.name);
    const problem = sent && sent.text !== bytes.toString() ? `There is another letter of this name on ${sent.branch}. A letter stays as it was sent. Take a new number.`
      : letterProblem(path, bytes, known);
    if (problem) process.exitCode = 1;
    return `${path}: ${problem ?? 'can be delivered.'}`;
  }).join('\n');
}

function main(argv) {
  const { positionals: [action, ...rest] } = parseArgs({ args: argv, allowPositionals: true });
  const isSeat = name => Object.hasOwn(seats, name);
  const isAddressee = name => Object.hasOwn(addressees, name);
  const today = new Date().toISOString().slice(0, 10);
  if (action && isAddressee(action) && !rest.length) return show(action, today);
  if (action === 'read' && rest.length === 1) return read(rest[0]);
  if (action === 'queue' && !rest.length) return queued();
  if (action === 'next' && rest.length === 2 && isSeat(rest[0]) && isAddressee(rest[1])) return next(...rest, today);
  if (action === 'check' && rest.length) return check(rest);
  throw new Error(usage);
}

// native gives Windows paths one spelling, whatever case the drive letter came in.
if (process.argv[1] && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
