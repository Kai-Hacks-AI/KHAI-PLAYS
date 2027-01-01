// A Workshop may be brought current by merging its own base, as GitHub's "Update branch" does. Every other merge stays refused.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check.mjs', import.meta.url));
const env = {
  ...process.env, GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_NAME: 'Fixture',
  GIT_COMMITTER_EMAIL: 'fixture@example.invalid', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.autocrlf', GIT_CONFIG_VALUE_0: 'false',
};
const main = 'repertoire';
const skill = 'playmaking/opera/skills/khai-director';
const one = 'rehearsal/opera/one';
const two = 'rehearsal/opera/two';
const workshop = 'workshop/opera/one/round';
const page = (name: string) => `${skill}/references/${name}.md`;

type Files = Record<string, string>;

/** Two open Rehearsals of one unit. The first has a landed Casting, and a second one that landed later. */
function repository(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'base-sync-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  const stand = (branch: string, sha: string) => git('update-ref', `refs/remotes/origin/${branch}`, sha);
  const write = (files: Files) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), text);
    }
    git('add', '-A');
  };
  const commit = (from: string | null, files: Files) => {
    if (from) git('checkout', '-q', '--detach', from);
    write(files);
    git('commit', '-qm', 'work', '--allow-empty');
    return git('rev-parse', 'HEAD');
  };
  /** Merges, and may add something by hand before the merge is committed. */
  const merge = (first: string, second: string, own: Files = {}) => {
    git('checkout', '-q', '--detach', first);
    spawnSync('git', ['merge', '-q', '--no-ff', '--no-commit', second], { cwd, env });
    write(own);
    git('commit', '-qm', 'merge');
    return git('rev-parse', 'HEAD');
  };
  const registration = (name: string, more = '') => ({ [`delivery/commissions/${name}.json`]: `{"rehearsal":"rehearsal/opera/${name}","unit":"${skill}","issue":613${more}}` });
  git('init', '-q', '--initial-branch=fixture');
  const start = commit(null, { 'README.md': 'first\n', [`${skill}/SKILL.md`]: 'first\n', ...registration('one'), ...registration('two') });
  stand(main, start);
  const landed = merge(start, commit(start, { [page('landed')]: 'one\ntwo\nthree\n' }));
  const tip = merge(landed, commit(landed, { [page('later')]: 'later\n' }));
  stand(one, tip);
  stand(two, start);
  const verdict = (head: string, { from = workshop, to = one, base = tip } = {}) => {
    const proposed = merge(base, head);
    const event = join(cwd, '.git', 'event.json');
    writeFileSync(event, JSON.stringify({ number: 1, repository: { default_branch: main }, pull_request: {
      base: { sha: base, ref: to, repo: { id: 7 } }, head: { sha: head, ref: from, repo: { id: 7 } } } }));
    const { status, stdout, stderr } = spawnSync(process.execPath, [checker], { cwd, env: { ...env, GITHUB_EVENT_PATH: event, GITHUB_SHA: proposed }, encoding: 'utf8' });
    return { status, said: stdout + stderr, proposed };
  };
  return { git, stand, commit, merge, registration, verdict, start, landed, tip };
}

const passes = ({ status, said }: { status: number | null; said: string }, route = 'Casting') => {
  assert.equal(status, 0, said);
  assert.match(said, new RegExp(`Delivery route passed: ${route}\\.`));
};
const refuses = ({ status, said }: { status: number | null; said: string }, why: RegExp) => {
  assert.equal(status, 1, said);
  assert.match(said, why);
};
const merges = /must not contain merge commits/;

test('a merge of the base\'s tip passes, and a commit that an authorization pins keeps its name', t => {
  const r = repository(t);
  const pinned = r.commit(r.landed, { [page('round')]: 'the round\n' });
  const authorized = r.commit(pinned, { [page('authorization')]: `${pinned}\n` });
  const result = r.verdict(r.merge(authorized, r.tip));
  passes(result);
  r.git('merge-base', '--is-ancestor', pinned, result.proposed);
  assert.equal(r.git('show', `${result.proposed}:${page('round')}`), 'the round');
});

test('a merge of an older commit of the base passes', t => {
  const r = repository(t);
  passes(r.verdict(r.merge(r.commit(r.start, { [page('round')]: 'the round\n' }), r.landed)));
});

test('two merges of the base in a row pass, with work between and after them', t => {
  const r = repository(t);
  const first = r.merge(r.commit(r.start, { [page('round')]: 'the round\n' }), r.landed);
  const second = r.merge(r.commit(first, { [page('more')]: 'more\n' }), r.tip);
  passes(r.verdict(second));
  passes(r.verdict(r.commit(second, { [page('last')]: 'last\n' })));
});

test('both sides may have changed the same file, as long as Git joins them by itself', t => {
  const r = repository(t);
  const tip = r.commit(r.tip, { [page('landed')]: 'one, by another\ntwo\nthree\n' });
  r.stand(one, tip);
  const apart = r.commit(r.landed, { [page('landed')]: 'one\ntwo\nthree\nfour\nfive\nsix, by the round\n' });
  passes(r.verdict(r.merge(apart, tip), { base: tip }));
  // Side by side Git leaves it open, and what somebody writes there is work that belongs in a commit of its own.
  const near = r.commit(r.landed, { [page('landed')]: 'one, by the round\ntwo\nthree\n' });
  refuses(r.verdict(r.merge(near, tip, { [page('landed')]: 'one, by both\ntwo\nthree\n' }), { base: tip }), merges);
});

test('a merge that changes, adds or leaves out something of its own is refused', t => {
  const r = repository(t);
  const work = r.commit(r.landed, { [page('round')]: 'the round\n' });
  for (const own of [{ [page('round')]: 'changed in the merge\n' }, { [page('own')]: 'new in the merge\n' }, { [page('later')]: 'not what the base says\n' }]) {
    refuses(r.verdict(r.merge(work, r.tip, own)), merges);
  }
  // It takes in the base by name, and keeps nothing of it.
  r.git('checkout', '-q', '--detach', work);
  r.git('merge', '-q', '-s', 'ours', '--no-ff', '-m', 'merge', r.tip);
  refuses(r.verdict(r.git('rev-parse', 'HEAD')), merges);
  // A later commit doesn't heal it.
  refuses(r.verdict(r.commit(r.merge(work, r.tip, { [page('own')]: 'new\n' }), { [page('last')]: 'last\n' })), merges);
});

test('a merge of any other branch is refused, alone and beside a merge of the base', t => {
  const r = repository(t);
  const work = r.commit(r.landed, { [page('round')]: 'the round\n' });
  const other = r.commit(r.landed, { [page('other')]: 'other\n' });
  refuses(r.verdict(r.merge(work, other)), merges);
  refuses(r.verdict(r.merge(r.merge(work, other), r.tip)), merges);
  refuses(r.verdict(r.merge(r.merge(work, r.tip), other)), merges);
  // The base has to be what is merged in, not what it is merged into.
  refuses(r.verdict(r.merge(r.tip, work)), merges);
  // Three at once.
  const tree = r.git('rev-parse', `${r.merge(work, r.tip)}^{tree}`);
  refuses(r.verdict(r.git('commit-tree', tree, '-p', work, '-p', r.tip, '-p', other, '-m', 'three')), merges);
});

test('the default branch still comes in only through a Sync', t => {
  const r = repository(t);
  const moved = r.commit(r.start, { 'README.md': 'moved on\n' });
  r.stand(main, moved);
  refuses(r.verdict(r.merge(r.commit(r.tip, { [page('round')]: 'the round\n' }), moved)), /Hidden merge of the default branch/);
});

test('work of another open Rehearsal is refused, although the base\'s tip has been merged in', t => {
  const r = repository(t);
  const other = r.commit(r.start, { [page('unlanded')]: 'accepted elsewhere\n' });
  r.stand(two, other);
  const strayed = r.commit(other, { [page('round')]: 'the round\n' });
  const why = /brings work of another Rehearsal, rehearsal\/opera\/two/;
  refuses(r.verdict(r.merge(strayed, r.tip)), why);
  refuses(r.verdict(strayed), why);
  // The other Rehearsal may have moved on since.
  r.stand(two, r.commit(other, { [page('moved')]: 'moved\n' }));
  refuses(r.verdict(r.merge(strayed, r.tip)), why);
  // What both have from the default branch is nobody's own.
  passes(r.verdict(r.merge(r.commit(r.landed, { [page('round')]: 'the round\n' }), r.tip)));
});

test('a Hotfix and a Closing Casting may be brought current in the same way, and a closed Rehearsal stays closed', t => {
  const r = repository(t);
  passes(r.verdict(r.merge(r.commit(r.landed, { [page('repair')]: 'repair\n' }), r.tip), { from: 'hotfix/opera/repair' }), 'Hotfix Casting');
  const spent = r.registration('one', ',"spent":true');
  passes(r.verdict(r.merge(r.commit(r.landed, spent), r.tip), { from: 'workshop/opera/one/close' }), 'Closing Casting');
  const closed = r.commit(r.tip, spent);
  r.stand(one, closed);
  refuses(r.verdict(r.merge(r.commit(r.tip, { [page('late')]: 'late\n' }), closed), { base: closed }), /The Rehearsal is closed/);
});
