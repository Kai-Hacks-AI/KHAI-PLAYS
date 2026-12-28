#!/usr/bin/env node
// Makes the authorization of one Princess Play ready to cast, once everything it waits for has arrived. No model, no commit, no push.
//   node writing-sessions/prepare-authorization.mjs <grimm-play|andersen-play> <clone> <folder with the tale> <new folder> [the draft that the Owner said yes to]
// The draft comes from ready-to-ask.mjs. Every hash in it has to fit, and only the commit is added.
// Fetch in the clone first. The new folder gets auth-001.md and pr.md. Exit 0: cast it. Anything else: it isn't time yet, and the lines say why.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from '../page-images/check-pages.mjs';
import { check as checkText } from '../page-images/tale-text.mjs';

const PLAYS = {
  'grimm-play': { title: 'Grimm Play', playhouse: 'grimm', source: /full text of the Grimms' tale[\s\S]*Revision 3491274/, issue: 503, look: checkText, tale: 'the text of the tale from the linked transcription' },
  'andersen-play': { title: 'Andersen Play', playhouse: 'andersen', source: /42(–| to | til )44/, issue: 504, look: folder => check('andersen-play', folder), tale: 'three exact page images of the tale', cut: ' Page 42 is cut above the title, because the end of another tale stands there.' },
};
const here = dirname(fileURLToPath(import.meta.url));
const [play, clone, pages, target, seenDraft] = process.argv.slice(2);
const own = Object.hasOwn(PLAYS, play ?? '') ? PLAYS[play] : null;
if (!own || !target) { console.error('usage: prepare-authorization.mjs <grimm-play|andersen-play> <clone> <folder with the tale> <new folder>'); process.exit(2); }
if (existsSync(target)) { console.error(`${target} exists already`); process.exit(2); }

const run = (...args) => spawnSync('git', ['-C', clone, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const git = (...args) => { const done = run(...args); if (done.status) { console.error(`STOP: git ${args[0]}: ${done.stderr.trim()}`); process.exit(2); } return done.stdout.trim(); };
const main = git('rev-parse', 'refs/remotes/origin/repertoire');
const tip = git('rev-parse', `refs/remotes/origin/rehearsal/plays/${play}`);
const commission = `plays/${play}/commissions/plays-${play}`;
const draft = seenDraft ?? join(here, commission, 'authorizations', 'auth-001.md');
const listed = [...readFileSync(draft, 'utf8').matchAll(/^ {6}- path: (\S+)$/gm)].map(match => match[1]);
const blob = (commit, path) => { const done = run('rev-parse', '--verify', '--quiet', `${commit}:${path}`); return done.status ? null : done.stdout.trim(); };
const show = (commit, path) => (blob(commit, path) ? run('show', `${commit}:${path}`).stdout : '');
const spent = name => { try { return JSON.parse(show(main, `delivery/commissions/${name}.json`)).spent === true; } catch { return false; } };

const open = [];
const need = (good, text) => { console.log(`${good ? 'ok   ' : 'OPEN '} ${text}`); if (!good) open.push(text); };
const playhouseFiles = listed.filter(path => path.startsWith(`playhouses/${own.playhouse}/`));
const patternFiles = listed.filter(path => path.startsWith('patterns/'));
const skillFiles = listed.filter(path => path.startsWith('playmaking/'));
need(playhouseFiles.length > 0 && blob(main, `playhouses/${own.playhouse}/playhouse.md`) && blob(main, `playhouses/${own.playhouse}/company/README.md`) && playhouseFiles.every(path => blob(main, path)), `the ${own.playhouse} Playhouse has opened, with every text of it that is offered here`);
need(spent('khai-playwright-forces'), 'the changes to the Playwright Skill have opened');
need(run('merge-base', '--is-ancestor', main, tip).status === 0, 'the Rehearsal of the Play has them all by a Sync');
need([...playhouseFiles, ...patternFiles, ...skillFiles].every(path => blob(main, path) && blob(tip, path) === blob(main, path)), 'and has the Playhouse material and the Skill exactly as opened');
const brief = show(tip, `${commission}/author-brief.md`);
need(/what can bring the Play to a stop/.test(brief), 'the brief with forces, costs and a stop is cast');
need(own.source.test(brief), 'the brief names the right source of the tale');
const offered = [...new Set(brief.match(/playhouses\/[a-z0-9-]+\/company\/[^\s`]+?\.md/g))].sort();
need(playhouseFiles.length > 0 && offered.join() === [...playhouseFiles].sort().join(), 'and offers exactly the Playhouse texts that the author gets');
need(!blob(tip, `${commission}/authorizations/auth-001.md`), 'no authorization is cast yet');
const seen = own.look(pages);
need(!seen.wrong.length, `the tale is checked${seen.wrong.length ? `: ${seen.wrong[0]}` : ''}`);
if (open.length) { console.error(`\nNOT YET: ${open.length} of 9 points are open. Nothing was written.`); process.exit(1); }

mkdirSync(target, { recursive: true });
const file = join(target, 'auth-001.md');
const stamped = spawnSync(process.execPath, [join(here, 'stamp-authorization.mjs'), draft, clone, tip, file, pages], { encoding: 'utf8' });
if (stamped.status) { console.error(stamped.stderr); process.exit(2); }
const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
writeFileSync(join(target, 'pr.md'), `CAST: authorization of the writing session for the ${own.title} (#${own.issue})

**May the ${own.title} be written in one model session, with one more only for a technical failure?** This is the draft with SHA-256 \`${createHash('sha256').update(readFileSync(draft)).digest('hex')}\`, and its only new line is the commit. If you have said yes to that draft, please check only this. If you haven't, your approval here is the yes. The session starts with exactly these files or not at all.

- **Who writes:** \`claude-opus-5-6\` at medium effort in Claude Code 2.1.358, on your subscription, at most 180 minutes. The author may get the output of the format checks back up to three times. Feedback during writing is limited to these mechanical checks; it does not direct the author to supply a particular artistic choice, image, feeling or ending.
- **What the author gets:** ${listed.length} files, each named with its hash: the brief, ${own.tale}, ${playhouseFiles.length} text${playhouseFiles.length === 1 ? '' : 's'} offered by the Playhouse, of which it may borrow one, several or none, and the thirteen Playwright Skill files named in the manifest. No other Play, evaluation criteria, reader sheets, operator notes or web access enters the author's room.${own.cut ?? ''}
- **State of the briefs:** \`${tip}\`, with the Playhouse material and the Skill as they opened.

| File | SHA-256 |
|---|---|
| \`auth-001.md\` | \`${hash}\` |
| \`author-brief.md\` | \`${createHash('sha256').update(brief).digest('hex')}\` |
${seen.hashes.map(line => `| \`tale/${line.slice(66)}\`, stays on the operator's machine | \`${line.slice(0, 64)}\` |`).join('\n')}

**It covers no reading or judgement of the Play, no second version, no Performance, no Opening and no Publication.** The work that arrives is the work to be read. The reserve is for a recorded technical failure only, not for dissatisfaction with the art.

**One file enters:** \`${commission}/authorizations/auth-001.md\`. It is frozen from then on. If a file on its list changes, it no longer holds and a new one is needed.
`);
console.log(`\nREADY TO CAST on rehearsal/plays/${play} at ${tip}\n${stamped.stdout.trim()}\nput auth-001.md under ${commission}/authorizations/ and take pr.md as the description`);
