#!/usr/bin/env node
// Finishes the start question of one Princess Play, once its Playhouse has opened. No model, no commit, no push.
//   node writing-sessions/ready-to-ask.mjs <grimm-play|andersen-play> <clone> <folder with the tale> <new folder> [the texts to offer, with commas]
// Fetch in the clone first. It looks which texts the house has opened and which of them a person wants to offer, fills them into the brief and the draft, and names every file by its hash.
// The new folder gets brief.patch, auth-001.md without a commit, and question.md with the words of a yes.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../page-images/check-pages.mjs';
import { check as checkText } from '../page-images/tale-text.mjs';

// The brief as reviewed, with its open places. If the patch or the Rehearsal changes, this value has to be looked at again.
const PLAYS = {
  'grimm-play': { title: 'Grimm Play', house: 'grimm', name: 'Grimm', brief: '467aef90d770c7610051ec499f2384da85957d552f1008dd849e9fadf9b7098e', look: checkText },
  'andersen-play': { title: 'Andersen Play', house: 'andersen', name: 'Andersen', brief: '01597ed457cdeea49b36c2d732165ea6bacccc0bfa1839c7b6c2232625ff4e3e', look: folder => check('andersen-play', folder) },
};
const here = dirname(fileURLToPath(import.meta.url));
const [play, clone, tale, target, chosen] = process.argv.slice(2);
const own = Object.hasOwn(PLAYS, play ?? '') ? PLAYS[play] : null;
const stop = (text, code = 1) => { console.error(`STOP: ${text}`); process.exit(code); };
if (!own || !target) stop('usage: ready-to-ask.mjs <grimm-play|andersen-play> <clone> <folder with the tale> <new folder> [the texts to offer, with commas]', 2);
if (existsSync(target)) stop(`${target} exists already`, 2);

const run = (cwd, ...args) => spawnSync('git', ['-C', cwd, ...args], { maxBuffer: 1 << 26 });
const git = (...args) => { const done = run(clone, ...args); if (done.status) stop(`git ${args[0]}: ${done.stderr.toString().trim()}`, 2); return done.stdout; };
const line = (...args) => git(...args).toString().trim();
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

const main = line('rev-parse', 'refs/remotes/origin/repertoire');
const tip = line('rev-parse', `refs/remotes/origin/rehearsal/plays/${play}`);
const folder = `playhouses/${own.house}`;
const all = line('ls-tree', '-r', '--name-only', main, `${folder}/`).split('\n').filter(Boolean);
if (!all.includes(`${folder}/playhouse.md`) || !all.includes(`${folder}/company/README.md`)) stop(`the ${own.name} Playhouse hasn't opened yet`);

// Offered are the storyteller, the Process and the Pitch, under whatever name their author gave them, or the texts that a person names.
// Never the Director, a Persona or the overview. To be offered is no duty: the author may borrow none of them.
const typeOf = path => git('show', `${main}:${path}`).toString().match(/^type: *"?([a-z]+)"?\r?$/m)?.[1];
const lendable = all.filter(path => path.startsWith(`${folder}/company/`) && path.endsWith('.md') && !/\/(README|director)\.md$/.test(path) && ![undefined, 'persona', 'place'].includes(typeOf(path)));
const usual = ['position', 'process', 'pitch'].flatMap(type => lendable.filter(path => typeOf(path) === type));
const offered = chosen ? [...new Set(chosen.split(',').map(each => each.trim()).filter(Boolean))] : usual;
for (const path of offered) if (!lendable.includes(path)) stop(`${path} can't be offered. The house can lend: ${lendable.join(' ') || 'nothing'}`);
if (!chosen) for (const type of ['position', 'process', 'pitch']) if (usual.filter(path => typeOf(path) === type).length > 1) stop(`the house has more than one ${type}. Which texts mean something to this Play is a decision for people. Name them at the end, with commas: ${lendable.join(',')}`);
if (!offered.length) stop('the house has nothing to lend. The Play may go without, but its brief and its start script speak of an offer. Say so on the stream, and both change first');
const left = lendable.filter(path => !offered.includes(path));
const opening = line('log', '-1', '--first-parent', '--format=%H', main, '--', folder);

const seen = own.look(tale);
if (seen.wrong.length) stop(`the tale: ${seen.wrong[0]}`);

// The change to the briefs, with its open places filled in.
const commission = `plays/${play}/commissions/plays-${play}`;
const names = ['acceptance.md', 'author-brief.md', 'commission.md', 'operator-brief.md'];
const work = mkdtempSync(join(tmpdir(), 'ready-'));
let patch; let brief;
try {
  mkdirSync(join(work, commission), { recursive: true });
  for (const name of names) writeFileSync(join(work, commission, name), git('show', `${tip}:${commission}/${name}`));
  const local = (...args) => { const done = run(work, '-c', 'core.autocrlf=false', '-c', 'user.name=x', '-c', 'user.email=x@x', '-c', 'commit.gpgsign=false', ...args); if (done.status) stop(`git ${args[0]}: ${done.stderr.toString().trim()}`, 2); return done.stdout; };
  local('init', '-q'); local('add', '-A'); local('commit', '-qm', 'as on the Rehearsal');
  const file = join(work, commission, 'author-brief.md');
  // Already cast on the Rehearsal, or still to come: both are fine, as long as it is the brief that was reviewed.
  if (sha256(readFileSync(file)) !== own.brief) local('apply', resolve(here, '..', 'princess-play-briefs', `${own.house}-playhouse.patch`));
  if (sha256(readFileSync(file)) !== own.brief) stop('the brief is another one than the one reviewed. Look at it before anybody is asked');
  for (const name of ['author-brief.md', 'operator-brief.md']) {
    const path = join(work, commission, name);
    const list = new RegExp(`(?:^  - ${folder}/company/\\S+\\.md\\n)+`, 'm');
    let text = readFileSync(path, 'utf8');
    if (!list.test(text)) stop(`${name} has no list of the offered texts`);
    text = text.replace(list, offered.map(each => `  - ${each}\n`).join('')).replace(/<commit of the Opening of the \w+ Playhouse, 40 characters>/, opening);
    if (text.includes('<name>') || text.includes('<commit of')) stop(`${name} still has an open place`);
    writeFileSync(path, text);
  }
  brief = readFileSync(file);
  patch = local('diff', '--full-index');
} finally { rmSync(work, { recursive: true, force: true }); }

// The draft, with every hash. Only the commit stays open.
let draft = readFileSync(join(here, commission, 'authorizations', 'auth-001.md'), 'utf8');
draft = draft.replace(new RegExp(`(?:^      - path: ${folder}/company/\\S+\\n        sha256: null\\n)+`, 'm'), offered.map(path => `      - path: ${path}\n        sha256: null\n`).join(''));
draft = draft.replace(/^( {6}- path: (\S+)\n {8}sha256:) *(.*)$/gm, (whole, head, path, named) => {
  const hash = sha256(path.endsWith('/author-brief.md') ? brief : path.startsWith('tale/') ? readFileSync(join(tale, basename(path))) : git('cat-file', 'blob', `${main}:${path}`));
  if (named !== 'null' && named !== `"${hash}"`) stop(`${path} has changed since this draft was made. The page for the Owner has to be renewed first`);
  return `${head} "${hash}"`;
});
if (/sha256: null$/m.test(draft.split('\nreserve:')[0].split('\nsessions:')[1]) || !/^ {2}commit: null$/m.test(draft)) stop('the draft still has an open hash, or a commit already');
const count = draft.match(/^ {6}- path: /gm).length;

mkdirSync(target, { recursive: true });
writeFileSync(join(target, 'brief.patch'), patch);
writeFileSync(join(target, 'auth-001.md'), draft);
writeFileSync(join(target, 'question.md'), `**May one author write the ${own.title}, in one model session, with one more only for a technical failure?**

> Yes to one session that writes the ${own.title}, as in the draft \`auth-001\` with SHA-256 \`${sha256(draft)}\`, with one in reserve. Writing only. It holds once the brief and the authorization have been cast with my reviews, and only if nothing but the commit has been added to the draft.

| | |
|---|---|
| The author gets | ${count} files, each named in the draft with its hash |
| Offered by the house. **The author may borrow one, several or none** | ${offered.map(path => `\`${path}\``).join(', ')} |
| Also open in the house, and not offered | ${left.length ? left.map(path => `\`${path}\``).join(', ') : 'nothing else that could be lent'} |
| The house as it opened | \`${opening}\` |
| The brief, SHA-256 | \`${sha256(brief)}\` |
| The tale, on the operator's machine | ${seen.hashes.map(each => `\`${each.slice(66)}\` \`${each.slice(0, 64)}\``).join('<br>')} |
`);
console.log(`READY TO ASK: ${count} files, only the commit is open\noffered: ${offered.join(' ')}\nbrief ${sha256(brief)}\ndraft ${sha256(draft)}`);
