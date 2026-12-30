// The verdict on what a merge queue would land: the tip of its target with one pull request, judged like the pull request itself.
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

type Files = Record<string, string>;

function repository(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'merge-queue-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  const stand = (branch: string, sha: string) => git('update-ref', `refs/remotes/origin/${branch}`, sha);
  const commit = (from: string | null, files: Files) => {
    if (from) git('checkout', '-q', '--detach', from);
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), text);
    }
    git('add', '-A');
    git('commit', '-qm', 'work', '--allow-empty');
    return git('rev-parse', 'HEAD');
  };
  git('init', '-q', '--initial-branch=fixture');
  const first = commit(null, { 'README.md': 'first\n', [`${skill}/SKILL.md`]: 'first\n' });
  stand(main, first);
  const land = (tip: string, head: string) => {
    git('checkout', '-q', '--detach', tip);
    git('merge', '-q', '--no-ff', '-m', 'queued', head);
    return git('rev-parse', 'HEAD');
  };
  // What GitHub's own record says of the pull request with this number. A test may change a part of it, or leave the record out.
  const recorded = (ref: string, sha: string, change: Record<string, unknown> = {}, to = main) => ({
    number: 12, state: 'open', base: { ref: to, repo: { id: 7 } }, head: { ref, sha, repo: { id: 7 } }, ...change });
  const verdict = (merge: string, base: string, pull: unknown, change: Record<string, unknown> = {}) => {
    const event = join(cwd, '.git', 'event.json');
    const record = join(cwd, '.git', 'pull.json');
    writeFileSync(event, JSON.stringify({ action: 'checks_requested', repository: { id: 7, default_branch: main }, merge_group: {
      head_sha: merge, head_ref: `refs/heads/gh-readonly-queue/${main}/pr-12-${base}`, base_sha: base, base_ref: `refs/heads/${main}`, ...change } }));
    const given = { ...env, GITHUB_EVENT_PATH: event, GITHUB_SHA: merge, QUEUED_PULL_REQUEST: record } as NodeJS.ProcessEnv;
    if (pull === undefined) delete given.QUEUED_PULL_REQUEST;
    else writeFileSync(record, typeof pull === 'string' ? pull : JSON.stringify(pull));
    const { status, stdout, stderr } = spawnSync(process.execPath, [checker], { cwd, env: given, encoding: 'utf8' });
    return { status, said: stdout + stderr };
  };
  // The same, for a queue on another branch than the default one.
  const verdictOn = (to: string, merge: string, base: string, pull: unknown) => verdict(merge, base, pull, {
    head_ref: `refs/heads/gh-readonly-queue/${to}/pr-12-${base}`, base_ref: `refs/heads/${to}` });
  return { git, commit, stand, land, recorded, verdict, verdictOn, first };
}

const passes = ({ status, said }: { status: number | null; said: string }, route: string) => {
  assert.equal(status, 0, said);
  assert.match(said, new RegExp(`Delivery route passed: ${route}\\.`));
};
const refuses = ({ status, said }: { status: number | null; said: string }, why: RegExp) => {
  assert.equal(status, 1, said);
  assert.match(said, why);
};
const registration = (name: string, more = '') => ({ [`delivery/commissions/${name}.json`]: `{"rehearsal":"rehearsal/opera/${name}","unit":"${skill}","issue":613${more}}` });

test('a registration behind the default tip lands without being brought up to date', t => {
  const r = repository(t);
  const head = r.commit(r.first, registration('khai-director'));
  r.stand('commission/khai-director', head);
  const tip = r.commit(r.first, { 'README.md': 'moved on\n' });
  r.stand(main, tip);
  passes(r.verdict(r.land(tip, head), tip, r.recorded('commission/khai-director', head)), 'Registration');
});

test('what the default tip has gained since the approval counts', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/commissions/second.json': `{"rehearsal":"rehearsal/opera/one","unit":"${skill}","issue":613}` });
  r.stand('commission/second', head);
  const tip = r.commit(r.first, { 'delivery/commissions/first.json': `{"rehearsal":"rehearsal/opera/one","unit":"${skill}","issue":613}` });
  r.stand(main, tip);
  refuses(r.verdict(r.land(tip, head), tip, r.recorded('commission/second', head)), /unique Rehearsal name|Multiple registrations name the same Rehearsal/);
});

test('the branch decides the route as it does for a pull request', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  r.stand('rigging/note', head);
  passes(r.verdict(r.land(r.first, head), r.first, r.recorded('rigging/note', head)), 'Rigging');
  r.git('update-ref', '-d', 'refs/remotes/origin/rigging/note');
  r.stand('workshop/opera/director/note', head);
  refuses(r.verdict(r.land(r.first, head), r.first, r.recorded('workshop/opera/director/note', head)), /Delivery changes require a same-repository rigging/);
});

test('the branch is the one that GitHub records, whatever else stands at the same commit', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  const merge = r.land(r.first, head);
  r.stand('rigging/note', head);
  r.stand('workshop/opera/director/note', head);
  passes(r.verdict(merge, r.first, r.recorded('rigging/note', head)), 'Rigging');
  refuses(r.verdict(merge, r.first, r.recorded('workshop/opera/director/note', head)), /Delivery changes require a same-repository rigging/);
});

test('one matching branch is not enough when the pull request comes from another branch or repository', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  const merge = r.land(r.first, head);
  r.stand('rigging/note', head);
  refuses(r.verdict(merge, r.first, r.recorded('rigging/gone', head)), /branch "rigging\/gone" doesn't stand at the queued head/);
  r.stand('rigging/moved', r.first);
  refuses(r.verdict(merge, r.first, r.recorded('rigging/moved', head)), /branch "rigging\/moved" doesn't stand at the queued head/);
  const fork = { head: { ref: 'rigging/note', sha: head, repo: { id: 8 } } };
  refuses(r.verdict(merge, r.first, r.recorded('rigging/note', head, fork)), /Delivery changes require a same-repository rigging/);
});

test('a record that is missing, unreadable or says something else is refused', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  const merge = r.land(r.first, head);
  r.stand('rigging/note', head);
  const says = (change: Record<string, unknown>) => r.verdict(merge, r.first, r.recorded('rigging/note', head, change));
  passes(says({}), 'Rigging');
  for (const pull of [undefined, '', 'null', '[]', '{"message":"Not Found"}']) refuses(r.verdict(merge, r.first, pull), /GitHub's record of the queued pull request/);
  refuses(says({ number: 13 }), /GitHub's record of the queued pull request/);
  refuses(says({ state: 'closed' }), /GitHub's record of the queued pull request/);
  refuses(says({ base: { ref: 'rehearsal/opera/one', repo: { id: 7 } } }), /GitHub's record of the queued pull request/);
  refuses(says({ base: { ref: main, repo: { id: 8 } } }), /GitHub's record of the queued pull request/);
  refuses(says({ head: { ref: 'rigging/note', sha: r.first, repo: { id: 7 } } }), /GitHub's record of the queued pull request/);
  refuses(says({ head: { ref: 'rigging/note', sha: head, repo: null } }), /GitHub's record of the queued pull request/);
  refuses(says({ head: { ref: '', sha: head, repo: { id: 7 } } }), /GitHub's record of the queued pull request/);
});

test('a group of two, another target, another commit and a tip that moved are refused', t => {
  const r = repository(t);
  const one = r.commit(r.first, { 'delivery/one.md': '# One\n' });
  const two = r.commit(r.first, { 'delivery/two.md': '# Two\n' });
  r.stand('rigging/one', one);
  r.stand('rigging/two', two);
  const pull = r.recorded('rigging/one', one);
  const first = r.land(r.first, one);
  const both = r.land(first, two);
  refuses(r.verdict(both, r.first, pull), /not the target's tip with one pull request/);
  refuses(r.verdict(first, r.first, pull, { base_ref: 'refs/heads/other' }), /did not name one pull request/);
  refuses(r.verdict(first, r.first, pull, { head_ref: 'refs/heads/rigging/one' }), /did not name one pull request/);
  refuses(r.verdict(first, r.first, pull, { head_sha: two }), /did not name one pull request/);
  r.stand(main, two);
  refuses(r.verdict(first, r.first, pull), /not the target's tip with one pull request/);
});

// A Rehearsal with one landed Casting, and its registration on the default tip.
const one = 'rehearsal/opera/one';
function rehearsal(t: TestContext) {
  const r = repository(t);
  const tip = r.commit(r.first, registration('one'));
  r.stand(main, tip);
  const work = r.commit(tip, { [`${skill}/references/first.md`]: 'first\n' });
  const base = r.land(tip, work);
  r.stand(one, base);
  const cast = (from: string, name: string, files: Files, branch = `workshop/opera/one/${name}`) => {
    const head = r.commit(from, files);
    r.stand(branch, head);
    return { head, pull: r.recorded(branch, head, {}, one) };
  };
  return { ...r, tip, base, cast };
}

test('a Casting behind its Rehearsal lands without being replayed, and the commit that it pins keeps its name', t => {
  const r = rehearsal(t);
  const pinned = r.commit(r.base, { [`${skill}/references/second.md`]: 'second\n' });
  const { head, pull } = r.cast(pinned, 'second', { [`${skill}/references/pin.md`]: `${pinned}\n` });
  const moved = r.land(r.base, r.commit(r.base, { [`${skill}/references/third.md`]: 'third\n' }));
  r.stand(one, moved);
  const landed = r.land(moved, head);
  passes(r.verdictOn(one, landed, moved, pull), 'Casting');
  r.git('merge-base', '--is-ancestor', pinned, landed);
  assert.equal(r.git('show', `${landed}:${skill}/references/second.md`), r.git('show', `${pinned}:${skill}/references/second.md`));
});

test('a queued Casting is judged by the Rehearsal it would land on: once that is closed, nothing more lands', t => {
  const r = rehearsal(t);
  const { head, pull } = r.cast(r.base, 'late', { [`${skill}/references/late.md`]: 'late\n' });
  passes(r.verdictOn(one, r.land(r.base, head), r.base, pull), 'Casting');
  const closed = r.land(r.base, r.commit(r.base, registration('one', ',"spent":true')));
  r.stand(one, closed);
  refuses(r.verdictOn(one, r.land(closed, head), closed, pull), /The Rehearsal is closed/);
});

test('the queue of a Rehearsal keeps the unit, the linear history, and a Sync that has to begin at the tip', t => {
  const r = rehearsal(t);
  const outside = r.cast(r.base, 'outside', { 'README.md': 'outside\n' });
  refuses(r.verdictOn(one, r.land(r.base, outside.head), r.base, outside.pull), /README\.md/);
  const side = r.commit(r.base, { [`${skill}/references/a.md`]: 'a\n' });
  const merged = r.land(side, r.commit(r.base, { [`${skill}/references/b.md`]: 'b\n' }));
  r.stand('workshop/opera/one/merged', merged);
  refuses(r.verdictOn(one, r.land(r.base, merged), r.base, r.recorded('workshop/opera/one/merged', merged, {}, one)), /must not contain merge commits/);

  const tip = r.commit(r.tip, { 'README.md': 'moved on\n' });
  r.stand(main, tip);
  const name = `workshop/opera/one/sync-${tip.slice(0, 7)}`;
  const sync = r.land(r.base, tip);
  r.stand(name, sync);
  passes(r.verdictOn(one, r.land(r.base, sync), r.base, r.recorded(name, sync, {}, one)), 'Sync');
  const moved = r.land(r.base, r.commit(r.base, { [`${skill}/references/c.md`]: 'c\n' }));
  r.stand(one, moved);
  refuses(r.verdictOn(one, r.land(moved, sync), moved, r.recorded(name, sync, {}, one)), /valid Sync/);
});

test('a Workshop that was started from another open Rehearsal of the unit is refused, with or without a queue', t => {
  const r = rehearsal(t);
  const both = r.commit(r.tip, registration('two'));
  r.stand(main, both);
  const other = r.commit(r.tip, { [`${skill}/references/not-landed-here.md`]: 'other\n' });
  r.stand('rehearsal/opera/two', other);
  const { head, pull } = r.cast(other, 'strayed', { [`${skill}/references/mine.md`]: 'mine\n' });
  const merge = r.land(r.base, head);
  refuses(r.verdictOn(one, merge, r.base, pull), /brings work of another Rehearsal, rehearsal\/opera\/two/);
  // The other Rehearsal may have moved on since.
  r.stand('rehearsal/opera/two', r.commit(other, { [`${skill}/references/later.md`]: 'later\n' }));
  refuses(r.verdictOn(one, merge, r.base, pull), /brings work of another Rehearsal/);
  // What both have from the default tip is nobody's own.
  const own = r.cast(r.base, 'own', { [`${skill}/references/mine.md`]: 'mine\n' });
  passes(r.verdictOn(one, r.land(r.base, own.head), r.base, own.pull), 'Casting');
});

test('a queue on any other branch, a record with another target and a Rehearsal that moved are refused', t => {
  const r = rehearsal(t);
  const { head, pull } = r.cast(r.base, 'work', { [`${skill}/references/work.md`]: 'work\n' });
  const merge = r.land(r.base, head);
  for (const to of ['workshop/opera/one/other', 'rehearsal', 'rehearsal/', 'rehearsal/Opera/one', 'queue/commission', 'rehearsal/../repertoire']) {
    refuses(r.verdictOn(to, merge, r.base, pull), /did not name one pull request/);
  }
  refuses(r.verdictOn(one, merge, r.base, r.recorded('workshop/opera/one/work', head)), /names another target/);
  refuses(r.verdict(merge, r.base, pull), /not the target's tip with one pull request/);
  // The event names one branch as its target and another one in the name of the queue.
  refuses(r.verdict(merge, r.base, pull, { base_ref: `refs/heads/${one}` }), /did not name one pull request/);
  r.stand(one, r.commit(r.base, {}));
  refuses(r.verdictOn(one, merge, r.base, pull), /not the target's tip with one pull request/);
  r.git('update-ref', '-d', `refs/remotes/origin/${one}`);
  refuses(r.verdictOn(one, merge, r.base, pull), /not the target's tip with one pull request/);
});
