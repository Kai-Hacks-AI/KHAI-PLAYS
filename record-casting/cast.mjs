#!/usr/bin/env node
// Puts one finished test record into a clean clone, ready for its Casting. No model, no commit, no push.
//   node cast.mjs tongues <the folder evaluation-1 that make-record.mjs finished> <clone of KHAI-PLAYS>
//   node cast.mjs bass <the folder that bass-record.mjs made> <clone of KHAI-PLAYS>
//   node cast.mjs grimm|andersen <the folder evaluation-1 that lens-record/make-record.mjs finished> <clone> <tip of the rehearsal branch> <posted hash of findings.md> <posted hash of SHA256SUMS-results>
// It looks for logins and private names first, copies byte for byte, stages, and compares what Git holds with the files.
// It prints names, numbers and hashes, never a line of a text. Exit 0: the commit may be made. Anything else: stop and report.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, lstatSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { userInfo } from 'node:os';
import { join, relative, resolve } from 'node:path';

const MiB = 1024 * 1024;
const SENTENCES = `## Restrictions

This Pattern was tested once, on 27 December 2026, and [it did not pass](rehearsals/evaluation-1/findings.md). A Persona had one of these Positions at hand in each of three short scenes, and a reader could not tell the first language from the speech in any of them. One model played each version once, so the record says what happened in those scenes and not how often it would happen again. The Positions here are the ones that were tested.
`;
const KINDS = {
  tongues: {
    base: 'b062f33be943d7d4e2522151ec5b930c2691486c',
    branch: 'rehearsal/patterns/tongues',
    target: 'patterns/tongues/rehearsals/evaluation-1',
    // As printed by make-record.mjs and posted on #438.
    posted: {
      'findings.md': 'e819eb8c9fbb32b2bc56a093f9eabafe6a9e86893d70c8ce92da88101fe60e43',
      'protocol.md': '9a0d0bc39f1c36848d2f553b9c828ca1116beaffb7279de8c5b3b123f105d0cb',
      'SHA256SUMS-results': '2e014f3f188dc006b4ad38abcd9d640459048ae865793873ef8373978d4b0ed1',
    },
    list: 'SHA256SUMS-results',
    beside: ['SHA256SUMS-results', 'protocol.md'],
    attributes: true,
    edit: { file: 'patterns/tongues/sourcebook.md', before: '## Restrictions\n', after: SENTENCES },
  },
  bass: {
    base: '7596e722ddfce01035a4bad5818ded6781872acc',
    branch: 'rehearsal/opera/khai-playwright-bass-1',
    target: 'playmaking/opera/skills/khai-playwright/evaluation/bass-1/laundry-booking-danish/runs',
    posted: {},
    list: '261226-record/SHA256SUMS-record',
    beside: ['261226-record/SHA256SUMS-record'],
    attributes: false,
  },
  ...Object.fromEntries(['grimm', 'andersen'].map(lens => [lens, {
    // The tip and the hashes exist only after the test, so they come with the command.
    branch: `rehearsal/patterns/${lens}`,
    target: `patterns/${lens}/rehearsals/evaluation-1`,
    list: 'SHA256SUMS-results',
    beside: ['SHA256SUMS-results', 'protocol.md'],
    attributes: true,
  }])),
};

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = data => createHash('sha256').update(data).digest('hex');
const blob = data => createHash('sha1').update(`blob ${data.length}\0`).update(data).digest('hex');

/** Every file below a folder, with forward slashes. A link or anything else that is no plain file stops the program. */
export function filesIn(folder, at = folder) {
  return readdirSync(at).flatMap(name => {
    const path = join(at, name);
    const entry = lstatSync(path);
    if (entry.isDirectory()) return filesIn(folder, path);
    if (!entry.isFile()) stop(`${relative(folder, path)} is no plain file`);
    return [relative(folder, path).replaceAll('\\', '/')];
  }).sort();
}

const TRACES = [
  ['a key of Anthropic or OpenAI', /\bsk-[A-Za-z0-9_-]{24,}/g],
  ['a token of GitHub', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/g],
  ['a signed token', /\beyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{8,}/g],
  ['a login field with a value', /(?:access|refresh|id|oauth)_?token\\?["']?\s*[:=]\s*\\?["'][^"'\\\s]{20,}/gi],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ['a mail address', /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}\b/gi],
];
/** The ways in which a path can name the account: in full, as Claude Code writes a folder with dashes, or as a short Windows name. */
export function accountIn(user = userInfo().username) {
  const own = user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const dashed = user.replace(/[^A-Za-z0-9]/g, '-');
  return [new RegExp(`((?:Users|home)[\\\\/]+)${own}(?![\\w.-])`, 'gi'), new RegExp(`((?:Users|home)-)${dashed}(?![A-Za-z0-9])`, 'gi'), /(Users[\\/]+)[^\\/\s"'~]{1,8}~\d/gi];
}
/** What must not reach the repository: logins, mail addresses and the folder of the account. Names the file and the kind, never the text. */
export function traces(folder, names) {
  const forms = [...TRACES, ...accountIn().map(form => ['the account in a path', form])];
  return names.flatMap(name => {
    const text = readFileSync(join(folder, name), 'utf8');
    return forms.map(([kind, form]) => [name, kind, (text.match(form) ?? []).filter(hit => !/-invented["']?$/.test(hit) && !/@(?:example\.(?:com|org)|users\.noreply\.github\.com)$/i.test(hit)).length]);
  }).filter(([, , count]) => count);
}

function git(clone, ...args) {
  const done = spawnSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', '-c', 'core.longpaths=true', '-C', clone, ...args], { encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  if (done.status !== 0) stop(`git ${args[0]} ended with ${done.status}: ${done.stderr.trim()}`);
  return done.stdout;
}

function cast(kind, record, clone, late) {
  const { base, branch, target, posted, list, beside, attributes, edit } = { ...KINDS[kind], ...late };
  const from = resolve(record);
  const repo = resolve(clone);
  if (!existsSync(join(from, list))) stop(`${list} is missing in ${from}`);

  const names = filesIn(from);
  for (const [name, wanted] of Object.entries(posted)) if (sha256(readFileSync(join(from, name))) !== wanted) stop(`${name} is not the file whose hash was posted`);
  if (late && /<[^>]*(?:link|number|stop)[^>]*>/.test(readFileSync(join(from, 'protocol.md'), 'utf8'))) stop('protocol.md still has an open place in <…>');
  const listed = new Map(readFileSync(join(from, list), 'utf8').trim().split(/\r?\n/).map(line => [line.slice(66), line.slice(0, 64)]));
  for (const [name, wanted] of listed) if (!existsSync(join(from, name)) || sha256(readFileSync(join(from, name))) !== wanted) stop(`${name} has changed or is missing`);
  const extra = names.filter(name => !listed.has(name) && !beside.includes(name));
  if (extra.length) stop(`${extra.length} files stand in no list, the first is ${extra[0]}`);
  const large = names.filter(name => lstatSync(join(from, name)).size > 5 * MiB);
  if (large.length) stop(`${large.join(', ')}: more than 5 MiB. Ask first, because nothing can be taken out later`);
  const found = traces(from, names);
  if (found.length) stop(`this must not reach the repository:\n${found.map(([name, what, count]) => `${name}: ${what}, ${count} times`).join('\n')}`);
  console.log(`record: ${names.length} files, all as listed, no login, no mail address and no path with the account found`);

  if (git(repo, 'status', '--porcelain').trim()) stop('the clone is not clean');
  if (git(repo, 'rev-parse', 'HEAD').trim() !== base) stop(`check out ${base} first`);
  if (git(repo, 'rev-parse', `refs/remotes/origin/${branch}`).trim() !== base) stop(`${branch} has moved on. Ask before casting`);
  if (names.some(name => existsSync(join(repo, target, name)))) stop(`${target} holds some of these files already`);

  const wanted = new Map(names.map(name => [`${target}/${name}`, blob(readFileSync(join(from, name)))]));
  for (const name of names) cpSync(join(from, name), join(repo, target, name));
  const put = (path, text) => {
    writeFileSync(join(repo, path), text);
    wanted.set(path, blob(Buffer.from(text)));
  };
  // Without this line Git on Windows could change line ends at a later checkout, and the lists of hashes would fail there.
  if (attributes) put(`${target}/.gitattributes`, '* -text\n');
  if (edit) {
    const text = git(repo, 'show', `HEAD:${edit.file}`);
    if (text.split(edit.before).length !== 2) stop(`${edit.file} is not the file this was written for`);
    put(edit.file, text.replace(edit.before, () => edit.after));
  }
  git(repo, 'add', '--force', '--', target, ...(edit ? [edit.file] : []));

  const changed = git(repo, 'diff', '--cached', '--no-renames', '--raw', '--no-abbrev', '-z', 'HEAD').split('\0').filter(Boolean);
  let added = 0;
  for (let i = 0; i < changed.length; i += 2) {
    const [, mode, , id, state] = changed[i].split(' ');
    const path = changed[i + 1];
    if (mode !== '100644' || wanted.get(path) !== id || state !== (path === edit?.file ? 'M' : 'A')) stop(`${path} would not be cast as it is`);
    wanted.delete(path);
    added += state === 'A';
  }
  if (wanted.size) stop(`${wanted.size} files are not staged, the first is ${[...wanted.keys()][0]}`);
  if (git(repo, 'status', '--porcelain').split('\n').some(line => line && !/^[AM] {2}/.test(line))) stop('something else in the clone has changed');
  console.log(`staged: ${added} new files${edit ? ` and one change in ${edit.file} (SHA-256 ${sha256(readFileSync(join(repo, edit.file)))})` : ''}`);
  console.log(`tree: ${git(repo, 'write-tree').trim()}\nREADY TO COMMIT`);
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const [kind, record, clone, tip, findings, results] = process.argv.slice(2);
  if (!Object.hasOwn(KINDS, kind ?? '') || !record || !clone) stop('usage: node cast.mjs tongues|bass|grimm|andersen <record> <clone>, see the first lines of this file');
  const lens = !KINDS[kind].base;
  if (lens && !(/^[0-9a-f]{40}$/.test(tip ?? '') && [findings, results].every(hash => /^[0-9a-f]{64}$/.test(hash ?? '')))) stop('for a lens, name the full tip of its rehearsal branch and the two posted hashes');
  cast(kind, record, clone, lens ? { base: tip, posted: { 'findings.md': findings, 'SHA256SUMS-results': results } } : undefined);
}
