#!/usr/bin/env node
// Puts together what the writing session of the Andersen Play will find once its house has opened, for a trial without a model.
//   node writing-sessions/trial/make-trial.ts <clone> <new folder> [--brief <full commit>] [--tale <folder with the three pages>] [--draft <file>]
// Fetch in the clone first. It is only read. Everything new lies in the new folder: a small repository of its own, a stamped draft that is no authorization, and stand-ins for the pages.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const PLAY = 'rehearsal/plays/andersen-play';
const HOUSE = 'playhouses/andersen';
const SKILL = 'playmaking/opera/skills/khai-playwright';
const COMMISSION = 'plays/andersen-play/commissions/plays-andersen-play';
const OPEN = '<commit of the Opening of the Andersen Playhouse, 40 characters>';

// A fixed date, so that the same inputs give the same commit and the same draft on every machine.
const DAY = '2026-01-01T00:00:00Z';

const here = dirname(fileURLToPath(import.meta.url));
const { values, positionals } = parseArgs({ allowPositionals: true, options: { brief: { type: 'string' }, tale: { type: 'string' }, draft: { type: 'string' } } });
const [from, to] = positionals;

class Stop extends Error {}
function run(program: string, args: string[], input?: string, env?: Record<string, string>): string {
  const done = spawnSync(program, args, { encoding: 'utf8', input, env: { ...process.env, ...env }, maxBuffer: 1 << 26 });
  if (done.status) throw new Stop(`${args.filter(each => !each.startsWith('-')).slice(0, 3).join(' ')}: ${done.stderr.trim()}`);
  return done.stdout;
}

if (!from || !to) { console.error('usage: make-trial.ts <clone> <new folder> [--brief <full commit>] [--tale <folder>] [--draft <file>]'); process.exit(2); }
if (existsSync(to)) { console.error(`STOP: ${to} exists already`); process.exit(2); }
const clone = resolve(from);
const target = resolve(to);

try {
  const source = (ref: string): string => run('git', ['-C', clone, 'rev-parse', '--verify', `${ref}^{commit}`]).trim();
  const main = source('refs/remotes/origin/repertoire');
  const house = source(`refs/remotes/origin/rehearsal/${HOUSE}`);
  const brief = source(values.brief ?? `refs/remotes/origin/${PLAY}`);

  mkdirSync(target, { recursive: true });
  const bare = join(target, 'origin.git');
  run('git', ['init', '-q', '--bare', bare]);
  const env = { GIT_INDEX_FILE: join(target, 'index'), GIT_AUTHOR_NAME: 'Trial', GIT_AUTHOR_EMAIL: 'trial@example.invalid', GIT_COMMITTER_NAME: 'Trial', GIT_COMMITTER_EMAIL: 'trial@example.invalid', GIT_AUTHOR_DATE: DAY, GIT_COMMITTER_DATE: DAY };
  const empty = join(target, 'empty');
  mkdirSync(empty);
  const git = (args: string[], input?: string): string => run('git', ['--git-dir', bare, '--work-tree', empty, ...args], input, env);
  git(['fetch', '-q', '--no-tags', clone, main, house, brief]);

  // The brief as it is to be cast, with the house and the Skill as a Sync would bring them.
  git(['read-tree', brief]);
  for (const [folder, commit] of [[HOUSE, house], [SKILL, main]]) {
    const old = git(['ls-files', '-z', '--', folder]);
    if (old) git(['update-index', '-z', '--force-remove', '--stdin'], old);
    git(['read-tree', '-i', `--prefix=${folder}/`, `${commit}:${folder}`]);
  }
  const path = `${COMMISSION}/author-brief.md`;
  const text = git(['show', `${brief}:${path}`]);
  if (!text.includes(OPEN)) throw new Stop('the brief has no open place for the commit of the Opening');
  const blob = git(['hash-object', '-w', '--stdin'], text.replace(OPEN, house)).trim();
  git(['update-index', '--cacheinfo', `100644,${blob},${path}`]);
  const tip = git(['commit-tree', git(['write-tree']).trim(), '-p', brief, '-m', 'Trial: the Rehearsal as it would stand. It goes nowhere']).trim();
  git(['update-ref', `refs/heads/${PLAY}`, tip]);
  rmSync(env.GIT_INDEX_FILE);
  rmSync(empty, { recursive: true });
  run('git', ['clone', '-q', '--no-checkout', bare, join(target, 'clone')]);

  const tale = values.tale ? resolve(values.tale) : join(target, 'tale');
  if (!values.tale) {
    mkdirSync(tale);
    for (const page of [1, 2, 3]) writeFileSync(join(tale, `page-${page}.jpg`), `Stand-in for page ${page}. No page of a book.\n`);
  }
  const draft = values.draft ? resolve(values.draft) : join(here, '..', COMMISSION, 'authorizations', 'auth-001.md');
  const auth = join(target, 'auth-trial.md');
  const said = run(process.execPath, [join(here, '..', 'stamp-authorization.mjs'), draft, join(target, 'clone'), tip, auth, tale]);

  console.log(`TRIAL READY. It is no authorization.
house    ${house}, stands in for its Opening
Skill    ${main}
brief    ${brief}
pages    ${values.tale ? tale : 'three stand-ins, no page of the book'}
draft    ${said.trim()}

-Repo "${join(target, 'clone')}" -Draft "${auth}" -PagesDir "${tale}"`);
} catch (error) {
  rmSync(target, { recursive: true, force: true });
  if (!(error instanceof Stop)) throw error;
  console.error(`STOP: ${error.message}`);
  process.exit(1);
}
