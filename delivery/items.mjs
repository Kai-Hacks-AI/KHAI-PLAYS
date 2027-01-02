#!/usr/bin/env node
// Shows where the commissions stand, worked out from their records. It writes nothing.
import { realpathSync } from 'node:fs';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { itemDirectory, itemHouses, itemQueue, itemStanding, recordAt, seats } from './check.mjs';
import { asStored, changedInQueue, git, home, queueState, writtenHere } from './post.mjs';

const usage = `usage: node delivery/items.mjs <seat>           what this seat can begin, holds, or has to accept
       node delivery/items.mjs open             every open item, and what it is part of
       node delivery/items.mjs read <item>      one item with all its records
       node delivery/items.mjs queue            what the next pull request brings
       node delivery/items.mjs next <house>     the path for a new item
       node delivery/items.mjs next <item>      the path for its next record
       node delivery/items.mjs check <file>...  whether records can be delivered
Seats: ${Object.keys(seats).join(', ')}. Houses: ${itemHouses.join(', ')}. Fetch first: git fetch --prune`;

/** Every record that has arrived or waits in the queue, as last fetched. One that has arrived counts before one that waits. */
function collect(remote = 'origin') {
  const records = new Map();
  for (const branch of [home, itemQueue]) {
    const ref = `refs/remotes/${remote}/${branch}`;
    if (!git('for-each-ref', ref).trim()) throw new Error(`${remote}/${branch} is unknown here. Fetch first.`);
    for (const line of git('ls-tree', '-r', '-z', '--full-tree', ref, '--', `${itemDirectory}/`).split('\0').filter(Boolean)) {
      const [meta, path] = line.split('\t');
      if (recordAt(path) && !records.has(path)) records.set(path, { ...recordAt(path), branch, id: meta.split(' ')[2], bytes: Buffer.from(git('cat-file', 'blob', meta.split(' ')[2])) });
    }
  }
  return records;
}

/** Where every item stands, from the records as last fetched. */
export const standingsNow = (remote = 'origin') => standings(collect(remote));

function standings(records) {
  const items = Map.groupBy(records.values(), ({ item }) => item);
  return new Map([...items].map(([item, list]) => [item, itemStanding(item, list, other => items.has(other))]));
}

const isOpen = ({ state }) => state !== 'closed' && state !== 'withdrawn';
const order = (a, b) => a.item.localeCompare(b.item, 'en', { numeric: true });
const about = ({ item, lines, state, holder, partOf, problem }) => `- ${item}, ${state ?? 'unread'}${holder && isOpen({ state }) ? `, held by ${holder}` : ''}${partOf ? `, part of ${partOf}` : ''}\n  ${lines[0] ?? ''}${problem ? `\n  Record ${problem.number} can't be read: ${problem.text}` : ''}`;
const listed = (title, list) => `${title}: ${list.length || 'nothing'}${list.sort(order).map(one => `\n${about(one)}`).join('')}`;

function show(seat) {
  const open = [...standings(collect()).values()].filter(isOpen);
  const name = seats[seat];
  const free = open.filter(({ state }) => state === 'commissioned' || state === 'released');
  return [name,
    listed('You can begin', free.filter(({ asked }) => asked === name)),
    listed('You hold', open.filter(({ holder, state }) => holder === name && state !== 'delivered')),
    listed('Waits for your acceptance', open.filter(({ commissioner, state }) => commissioner === name && state === 'delivered')),
    listed('For any seat', free.filter(({ asked }) => !asked)),
  ].join('\n\n');
}

function read(item) {
  const records = [...collect().values()].filter(record => record.item === item).sort((a, b) => a.number - b.number);
  if (!records.length) throw new Error(`There is no item ${JSON.stringify(item)}. Fetch first.`);
  return records.map(({ path, bytes }) => `${path}\n\n${bytes.toString().trimEnd()}`).join('\n\n---\n\n');
}

/** What the next pull request brings. It can serve as its description. */
function queued() {
  const records = collect();
  const all = standings(records);
  const lines = [...records.values()].filter(({ branch }) => branch === itemQueue).sort((a, b) => order(a, b) || a.number - b.number).map(({ path, item, number, bytes }) => {
    const { problem } = all.get(item);
    return `- ${bytes.toString().split('\n')[0]}\n  ${path}${problem && problem.number <= number ? `\n  Can't be delivered: ${problem.number === number ? problem.text : `record ${problem.number} has to be repaired first.`}` : ''}`;
  }).join('\n') || 'Nothing waits.';
  const gone = changedInQueue(itemQueue, itemDirectory, true).filter(({ path, id }) => records.get(path)?.id !== id).map(({ path }) => path);
  return `${queueState(itemQueue)}\n\n${lines}${[...new Set(gone)].map(path => `\n- Changed or taken back before it arrived: ${path}`).join('')}`;
}

function next(wanted) {
  const records = [...collect().values(), ...writtenHere(itemDirectory).map(recordAt).filter(Boolean)];
  if (itemHouses.includes(wanted)) {
    const taken = records.filter(({ item }) => item.startsWith(`${wanted}/`)).map(({ item }) => Number(item.split('/')[1]));
    return `${itemDirectory}/${wanted}/${Math.max(0, ...taken) + 1}/1.md`;
  }
  const own = records.filter(({ item }) => item === wanted);
  if (!own.length) throw new Error(`There is no item ${JSON.stringify(wanted)}. Fetch first.`);
  return `${itemDirectory}/${wanted}/${Math.max(...own.map(({ number }) => number)) + 1}.md`;
}

function check(files) {
  const records = collect();
  const root = realpathSync.native(git('rev-parse', '--show-toplevel').trimEnd());
  const paths = files.map(file => relative(root, realpathSync.native(file)).split(sep).join('/'));
  const taken = new Set();
  paths.forEach((path, at) => {
    const bytes = asStored(path, files[at]);
    const sent = records.get(path);
    if (sent && !sent.bytes.equals(bytes)) taken.add(path);
    else if (recordAt(path)) records.set(path, { ...recordAt(path), branch: 'here', bytes });
  });
  const all = standings(records);
  return paths.map(path => {
    const record = recordAt(path);
    const problem = record && all.get(record.item).problem;
    const why = !record ? `Its path isn't ${itemDirectory}/<house>/<number>/<record>.md.`
      : taken.has(path) ? 'Somebody was here first: another record has this name. Read it, and take the next number.'
        : problem && problem.number <= record.number ? problem.text : undefined;
    if (why) process.exitCode = 1;
    return `${path}: ${why ?? 'can be delivered.'}`;
  }).join('\n');
}

function main(argv) {
  const { positionals: [action, ...rest] } = parseArgs({ args: argv, allowPositionals: true });
  if (action && Object.hasOwn(seats, action) && !rest.length) return show(action);
  if (action === 'open' && !rest.length) return listed('Open', [...standings(collect()).values()].filter(isOpen));
  if (action === 'read' && rest.length === 1) return read(rest[0]);
  if (action === 'queue' && !rest.length) return queued();
  if (action === 'next' && rest.length === 1) return next(rest[0]);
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
