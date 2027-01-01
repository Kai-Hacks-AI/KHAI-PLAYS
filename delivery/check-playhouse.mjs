#!/usr/bin/env node
// Checks a finished Playhouse as a whole, before its Closing: one command instead of one for each text.
//   node delivery/check-playhouse.mjs playhouses/<name> [--repo <clone>] [--tools-dir <dir>]
// It wants a Place, the overview of the Company, a Repertoire and a Sourcebook. Of every KHAI type a house may hold any
// number or none, a Play too. It judges no text and calls no house incomplete for what it doesn't hold. Exit 0: everything passes. 1: something was found. 2: it couldn't be checked.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, posix, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const stop = message => { console.error(`STOP: ${message}`); process.exit(2); };
let input;
try {
  input = parseArgs({ allowPositionals: true, options: { repo: { type: 'string', default: '.' }, 'tools-dir': { type: 'string' } } });
} catch (error) { stop(error.message); }
const [unit, ...more] = input.positionals;
if (!/^playhouses\/[a-z0-9-]+$/.test(unit ?? '') || more.length) stop('usage: check-playhouse.mjs playhouses/<name> [--repo <clone>] [--tools-dir <dir>]');
const repo = resolve(input.values.repo);

// The Skills hold the checks. --tools-dir names a folder with the three side by side, as for check-templates.mjs.
const opera = join(repo, 'playmaking', 'opera');
const tools = input.values['tools-dir'];
const at = (name, home) => tools ? join(resolve(tools), name) : join(opera, home, name);
const objectCheck = join(at('khai-playwright', 'skills'), 'scripts', 'check-object.ts');
const personaCheck = join(at('khai-playwright', 'skills'), 'scripts', 'check-persona.ts');
const indexScript = join(at('khai-dramaturg', 'skills'), 'scripts', 'build-lore-index.ts');
const languageCheck = join(at('lang-check', 'shared'), 'lang-check.mjs');
for (const script of [objectCheck, personaCheck, indexScript, languageCheck]) {
  if (!existsSync(script)) stop(`${script} is missing`);
  const home = script.replace(/[\\/]scripts[\\/][^\\/]+$|[\\/]lang-check\.mjs$/, '');
  if (!existsSync(join(home, 'node_modules'))) stop(`run "npm ci --ignore-scripts" in ${home} first`);
}
const strip = process.versions.node.startsWith('22.') ? ['--experimental-strip-types'] : [];
const run = (command, args, cwd) => spawnSync(command, args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const node = (script, ...args) => run(process.execPath, [...strip, '--no-warnings', script, ...args], repo);
const git = (cwd, ...args) => {
  const { status, stdout, stderr } = run('git', args, cwd);
  if (status !== 0) stop(`git ${args[0]}: ${stderr}`);
  return stdout.trim();
};
const parsed = ({ stdout, stderr }, name) => {
  try { return JSON.parse(stdout); } catch { return stop(`${name} itself failed: ${stderr || stdout}`); }
};

const revision = git(repo, 'rev-parse', 'HEAD');
if (git(repo, 'status', '--porcelain', '--', unit)) stop(`${unit} holds changes that aren't committed. The index reads the commit and the others read the files`);
const files = git(repo, 'ls-tree', '-r', '-z', '--name-only', 'HEAD', `${unit}/`).split('\0').filter(Boolean)
  .filter(path => !/^(?:commissions|rehearsals)\//.test(path.slice(unit.length + 1)));
if (!files.length) stop(`${unit} isn't in this commit`);

let failed = false;
const report = (name, problems, detail) => {
  if (problems.length) failed = true;
  console.log(problems.length ? `FAIL ${name}` : `PASS ${name}: ${detail}`);
  for (const problem of problems) console.log(`  ${problem}`);
};
const read = path => readFileSync(join(repo, path), 'utf8').replaceAll('\r\n', '\n');
const field = (text, name) => new RegExp(`^${name}:[ \\t]*["']?(.*?)["']?[ \\t]*$`, 'm').exec(/^---\n(.*?)\n---(?:\n|$)/s.exec(text)?.[1] ?? '')?.[1];

// What there has to be, what there may be, and what is neither.
const house = `${unit}/playhouse.md`;
const overview = `${unit}/company/README.md`;
const records = [`${unit}/repertoire.md`, `${unit}/sourcebook.md`];
const doors = [`${unit}/README.md`, `${unit}/AGENTS.md`];
const kinds = ['place', 'position', 'process', 'pitch', 'piece', 'persona', 'plot', 'plan', 'play'];
// A README.md or AGENTS.md further inside is a way in as well. Whether one may be delivered there, delivery/check.mjs says.
const isDoor = path => path !== overview && /\/(?:README|AGENTS)\.md$/.test(path);
const texts = new Map(files.filter(path => path.endsWith('.md') && ![overview, ...records].includes(path) && !isDoor(path)).map(path => [path, read(path)]));
// The folder decides whose a text is, as in the Dramaturg's index. What lies in the house is the house's, in its Company or
// beside it. A Play with a play.md of its own is its own, with everything in its folder. What the house borrows lies elsewhere.
const ownerOf = path => {
  for (let folder = posix.dirname(path); folder !== unit; folder = posix.dirname(folder)) if (files.includes(`${folder}/play.md`)) return `${folder}/play.md`;
  return house;
};
const typeOf = path => field(texts.get(path), 'type');
const objects = [...texts.keys()].filter(path => kinds.includes(typeOf(path)));
const shape = [house, overview, ...records].filter(path => !files.includes(path)).map(path => `${path} is missing`);
if (texts.has(house) && typeOf(house) !== 'place') shape.push(`${house} is no Place`);
for (const path of files) if (!path.endsWith('.md')) shape.push(`${path} is no text of a house`);
for (const path of texts.keys()) if (!objects.includes(path)) shape.push(`${path} has ${typeOf(path) === undefined ? 'no type' : `the type "${typeOf(path)}", which KHAI doesn't know`}`);
for (const path of objects) if (field(texts.get(path), 'owner') !== ownerOf(path)) shape.push(`${path} doesn't name ${ownerOf(path)} as its owner`);
const counted = kinds.map(kind => [kind, objects.filter(path => typeOf(path) === kind).length]).filter(([, count]) => count).map(([kind, count]) => `${count} ${kind}`);
report('shape', shape, `${counted.join(', ')}${doors.every(path => files.includes(path)) ? '' : '. No front page yet, README.md and AGENTS.md'}`);

const spoken = ({ stdout, stderr }) => (stdout + stderr).trim().split('\n').filter(line => !/ check passed\.$/.test(line));
if (objects.length) {
  const done = node(objectCheck, '--', ...objects);
  report('format', done.status === 0 ? [] : spoken(done), `${objects.length} texts`);
}
const personas = objects.filter(path => typeOf(path) === 'persona');
if (personas.length) {
  const done = node(personaCheck, ...personas);
  report('personas', done.status === 0 ? [] : spoken(done), `${personas.length} texts`);
}

// Each text says its own language, because it can be borrowed alone, and is written in the language that it says. A section in
// another one stands under "sections". A text may speak another language than the house: that is named, and people decide it.
const voiced = [...objects, ...(files.includes(overview) ? [overview] : [])];
const spokenIn = path => field(read(path), 'language');
const language = texts.has(house) ? spokenIn(house) : undefined;
const heard = voiced.filter(path => !spokenIn(path)).map(path => `${path} says no language`);
const guests = voiced.filter(path => spokenIn(path) && language && spokenIn(path).toLowerCase() !== language.toLowerCase());
const judged = voiced.length ? parsed(node(languageCheck, '--json', '--gate-detection', '--root', repo, ...voiced), 'lang-check.mjs').files.filter(({ path }) => voiced.includes(path)) : [];
for (const { path, structural, detection, findings } of judged) {
  const named = findings.filter(({ code }) => code);
  if (structural !== 'PASS' || detection === 'FAIL') heard.push(...named.map(({ code, message }) => `${path}: ${code}: ${message}`));
  else if (named.some(({ code }) => code === 'LANG_INHERIT_UNRESOLVED')) heard.push(`${path}: LANG_INHERIT_UNRESOLVED`);
}
const short = judged.filter(({ detection }) => detection === 'UNKNOWN').map(({ path }) => path);
report('language', heard, `${voiced.length} texts, each in the language that it says, and the house speaks ${language}${short.length ? `. Too short or too mixed to judge, so read them yourself: ${short.join(', ')}` : ''}`);
if (guests.length) console.log(`NOTE another language than the house's needs the Owner's word: ${guests.map(path => `${path} (${spokenIn(path)})`).join(', ')}`);

// The overview and the Company say the same. No text leads a reader to a commission or into a rehearsal.
const linksOf = path => [...read(path).matchAll(/\]\(<?([^)>\s#]+)[^)]*\)/g)].map(([, target]) => target).filter(target => !/^[a-z][a-z0-9+.-]*:/i.test(target)).map(target => posix.join(posix.dirname(path), decodeURI(target)));
const strays = [];
if (files.includes(overview)) {
  const named = linksOf(overview);
  for (const path of objects) if (typeOf(path) === 'position' && path.startsWith(`${unit}/company/`) && !named.includes(path)) strays.push(`${overview} doesn't name ${path}`);
}
for (const path of files.filter(name => name.endsWith('.md') && !(isDoor(name) && name.endsWith('/AGENTS.md')))) {
  for (const target of linksOf(path)) {
    if (/(?:^|\/)(?:commissions|rehearsals)(?:\/|$)/.test(target)) strays.push(`${path} leads to ${target}`);
    else if (target.startsWith(`${unit}/`) && !existsSync(join(repo, target))) strays.push(`${path} leads to ${target}, which isn't there`);
  }
}
report('links', strays, 'the overview names each Position, and every link inside the house arrives');

const known = [...voiced, ...records.filter(path => files.includes(path))];
// In a clone that is thrown away, one Play for each text borrows that text alone. The Dramaturg's index has to be content
// with the house and with every loan. Then one letter changes in each text, and the index has to notice each change.
const indexOf = (folder, commit, scopes) => {
  const index = parsed(node(indexScript, '--repo', folder, '--revision', commit, ...scopes.flatMap(scope => ['--scope', scope])), 'build-lore-index.ts');
  // It calls some findings diagnostics and others gaps. A finished house has neither.
  return { documents: index.documents, findings: [...index.diagnostics, ...index.gaps] };
};
// What the house borrows is read along, and what those texts need in turn, so that each loan can be followed.
const needs = path => (/^---\n(.*?)\n---(?:\n|$)/s.exec(read(path))?.[1] ?? '').match(/(?<![\w.\/-])(?:patterns|plays|playhouses)\/[\w.\/-]+\.md(?![\w-])/g) ?? [];
const folderOf = path => path.split('/').slice(0, 2).join('/');
const borrowed = new Set();
const follow = path => {
  for (const target of needs(path)) {
    if (folderOf(target) === unit || borrowed.has(target) || !existsSync(join(repo, target))) continue;
    borrowed.add(target);
    follow(target);
  }
};
known.forEach(follow);
const lenders = [...new Set([...borrowed].map(folderOf))];
const plays = objects.map((path, number) => ({ path, play: `plays/loan-trial-${number + 1}` }));
const borrower = (path, play) => `---
title: Loan trial
type: play
description: Borrows one text for a check.
language: en
owner: ${play}/play.md
source: original
uses:
  required:
    - ${path}
lenders:
  ${unit.split('/')[1]}-playhouse: "${revision}"
---

## Company

One guest.
`;
const scratch = mkdtempSync(join(tmpdir(), 'loan-'));
let quiet;
let changed;
try {
  const clone = join(scratch, 'clone');
  git(scratch, 'clone', '-q', '--no-checkout', '--', repo, clone);
  git(clone, 'checkout', '-q', '--detach', revision);
  const indexAfter = message => {
    git(clone, 'add', '-A');
    git(clone, '-c', 'user.name=check', '-c', 'user.email=check@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--no-verify', '--allow-empty', '-m', message);
    return indexOf(clone, git(clone, 'rev-parse', 'HEAD'), [unit, ...lenders, ...plays.map(({ play }) => play)]);
  };
  for (const { path, play } of plays) {
    mkdirSync(join(clone, play), { recursive: true });
    writeFileSync(join(clone, play, 'play.md'), borrower(path, play));
  }
  quiet = indexAfter('borrow');
  for (const path of objects) writeFileSync(join(clone, path), `${readFileSync(join(clone, path), 'utf8').trimEnd()}x\n`);
  changed = indexAfter('change');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
// Every finding belongs to exactly one of three: a trial Play, whose findings count under "loans"; another unit's text that
// this house doesn't borrow, which is named and doesn't fail this house; and everything else, which fails it here.
const within = folders => ({ location }) => folders.some(folder => location.startsWith(`${folder}/`));
const ofTrials = within(plays.map(({ play }) => play));
const elsewhere = finding => within(lenders)(finding) && !borrowed.has(finding.location);
const said = ({ location, code, message }) => `${location}: ${code}: ${message}`;
for (const finding of quiet.findings.filter(elsewhere)) console.log(`NOTE in a house or Play that lends, and not in what is borrowed: ${said(finding)}`);
report('index', [
  ...quiet.findings.filter(finding => !ofTrials(finding) && !elsewhere(finding)).map(said),
  ...known.filter(path => !quiet.documents.includes(path)).map(path => `${path} isn't in the index`),
], `${known.length} documents, no finding`);
const concerns = play => ({ location }) => location.startsWith(`${play}/`);
report('loans', plays.flatMap(({ path, play }) => [
  ...quiet.findings.filter(concerns(play)).map(({ code, message }) => `${path} can't be borrowed alone: ${code}: ${message}`),
  ...changed.findings.some(finding => concerns(play)(finding) && finding.code === 'lender-target-changed') ? [] : [`a later change in ${path} goes unnoticed by a Play that borrows it`],
]), `each of the ${objects.length} texts can be borrowed alone, and a later change is noticed`);

console.log(`${failed ? 'FAIL' : 'PASS'}: ${unit} at ${revision}`);
process.exitCode = failed ? 1 : 0;
