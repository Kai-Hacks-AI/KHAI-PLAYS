#!/usr/bin/env node
// Compares the work index on the front page of each Playhouse with the repository, so that no work is missed.
// It reads and writes nothing else: node works.mjs [folder of the repository]
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? '.';
// The words of each language, in the order of a work's life. A new language needs one more row.
const states = { proposed: ['Vorschlag', 'forslag', 'proposed'], planned: ['geplant', 'planlagt', 'planned'], working: ['in Arbeit', 'i gang', 'in the making'],
  held: ['zurückgestellt', 'sat på hold', 'held'], open: ['eröffnet', 'åbnet', 'open'] };
const stateOf = word => Object.keys(states).find(state => states[state].includes(word));
const read = path => readFileSync(join(root, path), 'utf8');
const findings = [];
const say = (where, what) => findings.push(`${where}: ${what}`);

const houses = readdirSync(join(root, 'playhouses'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
const rows = [];
for (const house of houses) {
  const page = `playhouses/${house}/README.md`;
  const [, index] = existsSync(join(root, page)) ? /<!-- BEGIN WORK INDEX -->\n(.*?)<!-- END WORK INDEX -->/s.exec(read(page)) ?? [] : [];
  if (index === undefined) {
    say(page, 'there is no work index.');
    continue;
  }
  for (const line of index.split('\n').filter(text => text.startsWith('| `'))) {
    const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
    const [key, work, word, next, commission] = cells;
    const row = { house, page, keys: [...key.matchAll(/`([^`]+)`/g)].map(match => match[1]), state: stateOf(word),
      issues: [...(commission ?? '').matchAll(/\/issues\/(\d+)\)/g)].map(match => Number(match[1])), items: [...(commission ?? '').matchAll(/delivery\/items\/([a-z]+\/\d+)/g)].map(match => match[1]),
      file: /\]\(([^)]+\.md)\)/.exec(work ?? '')?.[1] };
    if (cells.length !== 5) say(page, `${key} has ${cells.length} columns, not 5.`);
    else if (!row.state) say(page, `${key} has the unknown state "${word}".`);
    else if (row.state !== 'open' && (!next || next === '–')) say(page, `${key} doesn't say what comes next.`);
    if (row.state === 'open' && !(row.file && existsSync(join(root, 'playhouses', house, row.file)))) say(page, `${key} is open and has no link to its text.`);
    for (const one of row.keys) if (rows.some(other => other.house === house && other.keys.includes(one))) say(page, `${one} stands there twice.`);
    rows.push(row);
  }
}

for (const row of rows) {
  const other = rows.find(one => one.house > row.house && one.keys.some(key => row.keys.includes(key)));
  if (other && other.state !== row.state) say(row.page, `${row.keys[0]} has another state in the ${other.house} house.`);
}

const registered = readdirSync(join(root, 'delivery/commissions')).filter(name => name.endsWith('.json')).map(name => ({ name: name.slice(0, -5), ...JSON.parse(read(`delivery/commissions/${name}`)) }))
  .filter(({ unit, withdrawn }) => !withdrawn && /^(?:plays|playhouses)\//.test(unit ?? '') && existsSync(join(root, 'playhouses')));
for (const { name, unit, issue, item, spent } of registered) {
  const own = rows.filter(row => row.issues.includes(issue) || row.items.includes(item));
  if (!own.length) say(name, `${unit} is registered and stands in no index.`);
  else if (spent && !own.some(({ state }) => state === 'open')) say(name, `${unit} is closed. If its Opening has landed, its rows are out of date.`);
}

for (const house of houses) {
  for (const folder of ['company', 'personas']) {
    const at = join(root, 'playhouses', house, folder);
    if (!existsSync(at)) continue;
    for (const entry of readdirSync(at, { recursive: true }).map(path => `${folder}/${path.replaceAll('\\', '/')}`)) {
      if (entry.endsWith('.md') && entry !== 'company/README.md' && !rows.some(row => row.house === house && row.file === entry)) say(`playhouses/${house}/README.md`, `${entry} has no row.`);
    }
  }
}
console.log(findings.join('\n') || `Every work has its row: ${rows.length} rows in ${houses.length} houses.`);
process.exitCode = findings.length ? 1 : 0;
