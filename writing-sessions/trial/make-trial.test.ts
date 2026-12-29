import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tool = join(dirname(fileURLToPath(import.meta.url)), 'make-trial.ts');
const BRIEF = 'plays/andersen-play/commissions/plays-andersen-play/author-brief.md';
const SKILL = 'playmaking/opera/skills/khai-playwright';
const OPEN = '<commit of the Opening of the Andersen Playhouse, 40 characters>';

function git(folder: string, ...args: string[]): string {
  const done = spawnSync('git', ['-C', folder, '-c', 'user.name=x', '-c', 'user.email=x@x', '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8' });
  assert.equal(done.status, 0, done.stderr);
  return done.stdout.trim();
}
function put(folder: string, files: Record<string, string>): void {
  for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), text); }
}

// A small repository with the three branches that the trial is put together from.
function source(root: string, brief: string): string {
  const repo = join(root, 'source');
  mkdirSync(repo);
  git(repo, 'init', '-q', '-b', 'start');
  const commit = (branch: string, files: Record<string, string>) => {
    git(repo, 'checkout', '-q', '-B', branch, 'start');
    put(repo, files); git(repo, 'add', '-A'); git(repo, 'commit', '-qm', branch);
    git(repo, 'update-ref', `refs/remotes/origin/${branch}`, 'HEAD');
  };
  put(repo, { 'README.md': 'x\n' }); git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'start');
  commit('repertoire', { [`${SKILL}/SKILL.md`]: 'new skill\n', [`${SKILL}/references/play.md`]: 'play\n' });
  commit('rehearsal/playhouses/andersen', { 'playhouses/andersen/company/narrator.md': 'narrator\n' });
  commit('rehearsal/plays/andersen-play', { [BRIEF]: brief, [`${SKILL}/SKILL.md`]: 'old skill\n', [`${SKILL}/references/gone.md`]: 'gone\n' });
  return repo;
}
const draftText = `definition_pin:\n  repo: x\n  commit: null\nsessions:\n${[BRIEF, 'playhouses/andersen/company/narrator.md', 'tale/page-1.jpg', 'tale/page-2.jpg', 'tale/page-3.jpg', `${SKILL}/SKILL.md`, `${SKILL}/references/play.md`].map(path => `      - path: ${path}\n        sha256: null\n`).join('')}`;

function within(run: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), 'trial-'));
  try { run(root); } finally { rmSync(root, { recursive: true, force: true }); }
}
function make(root: string, repo: string, ...more: string[]) {
  writeFileSync(join(root, 'draft.md'), draftText);
  return spawnSync(process.execPath, [...process.execArgv, tool, repo, join(root, 'out'), '--draft', join(root, 'draft.md'), ...more], { encoding: 'utf8' });
}

test('puts brief, house and Skill into one Rehearsal, and stamps the draft', () => within(root => {
  const repo = source(root, `brief\n${OPEN}\n`);
  const before = git(repo, 'for-each-ref');
  const done = make(root, repo);
  assert.equal(done.status, 0, done.stderr);
  const clone = join(root, 'out', 'clone');
  const tip = 'refs/remotes/origin/rehearsal/plays/andersen-play';
  assert.equal(git(clone, 'show', `${tip}:${SKILL}/SKILL.md`), 'new skill');
  assert.equal(git(clone, 'ls-tree', '--name-only', tip, `${SKILL}/references/`), `${SKILL}/references/play.md`);
  assert.equal(git(clone, 'show', `${tip}:playhouses/andersen/company/narrator.md`), 'narrator');
  assert.equal(git(clone, 'show', `${tip}:${BRIEF}`), `brief\n${git(repo, 'rev-parse', 'refs/remotes/origin/rehearsal/playhouses/andersen')}`);
  const auth = readFileSync(join(root, 'out', 'auth-trial.md'), 'utf8');
  assert.match(auth, new RegExp(`commit: "${git(clone, 'rev-parse', tip)}"`));
  assert.doesNotMatch(auth, /null/);
  assert.deepEqual(readdirSync(join(root, 'out', 'tale')).sort(), ['page-1.jpg', 'page-2.jpg', 'page-3.jpg']);
  assert.match(done.stdout, /stand-ins/);
  git(clone, 'fetch', 'origin', `+refs/heads/rehearsal/plays/andersen-play:${tip}`);
  assert.equal(git(repo, 'for-each-ref'), before, 'the clone it reads stays as it is');
}));

test('takes a brief that is not on the Rehearsal yet', () => within(root => {
  const repo = source(root, `old\n${OPEN}\n`);
  put(repo, { [BRIEF]: `newer\n${OPEN}\n` }); git(repo, 'commit', '-qam', 'newer');
  const done = make(root, repo, '--brief', git(repo, 'rev-parse', 'HEAD'));
  assert.equal(done.status, 0, done.stderr);
  assert.match(git(join(root, 'out', 'clone'), 'show', `refs/remotes/origin/rehearsal/plays/andersen-play:${BRIEF}`), /^newer/);
}));

test('stops at a brief without the open place, and leaves nothing behind', () => within(root => {
  const done = make(root, source(root, 'brief\n'));
  assert.equal(done.status, 1);
  assert.match(done.stderr, /open place/);
  assert.equal(existsSync(join(root, 'out')), false);
}));

test('never writes into a folder that exists', () => within(root => {
  const repo = source(root, `brief\n${OPEN}\n`);
  mkdirSync(join(root, 'out'));
  const done = make(root, repo);
  assert.equal(done.status, 2);
  assert.match(done.stderr, /exists already/);
}));
