// The verdict on what a merge queue would land: the default tip with one pull request, judged like the pull request itself.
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
  const verdict = (merge: string, base: string, change: Record<string, unknown> = {}) => {
    const event = join(cwd, '.git', 'event.json');
    writeFileSync(event, JSON.stringify({ action: 'checks_requested', repository: { id: 7, default_branch: main }, merge_group: {
      head_sha: merge, head_ref: `refs/heads/gh-readonly-queue/${main}/pr-12-${base}`, base_sha: base, base_ref: `refs/heads/${main}`, ...change } }));
    const { status, stdout, stderr } = spawnSync(process.execPath, [checker], { cwd, env: { ...env, GITHUB_EVENT_PATH: event, GITHUB_SHA: merge }, encoding: 'utf8' });
    return { status, said: stdout + stderr };
  };
  return { git, commit, stand, land, verdict, first };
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
  passes(r.verdict(r.land(tip, head), tip), 'Registration');
});

test('what the default tip has gained since the approval counts', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/commissions/second.json': `{"rehearsal":"rehearsal/opera/one","unit":"${skill}","issue":613}` });
  r.stand('commission/second', head);
  const tip = r.commit(r.first, { 'delivery/commissions/first.json': `{"rehearsal":"rehearsal/opera/one","unit":"${skill}","issue":613}` });
  r.stand(main, tip);
  refuses(r.verdict(r.land(tip, head), tip), /unique Rehearsal name|Multiple registrations name the same Rehearsal/);
});

test('the branch decides the route as it does for a pull request', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  r.stand('rigging/note', head);
  passes(r.verdict(r.land(r.first, head), r.first), 'Rigging');
  r.git('update-ref', '-d', 'refs/remotes/origin/rigging/note');
  r.stand('workshop/opera/director/note', head);
  refuses(r.verdict(r.land(r.first, head), r.first), /Delivery changes require a same-repository rigging/);
});

test('a head that no branch or more than one branch stands at is refused', t => {
  const r = repository(t);
  const head = r.commit(r.first, { 'delivery/note.md': '# A note\n' });
  const merge = r.land(r.first, head);
  refuses(r.verdict(merge, r.first), /No branch of this repository stands at the head/);
  r.stand('rigging/note', head);
  r.stand('rigging/other', head);
  refuses(r.verdict(merge, r.first), /rigging\/note, rigging\/other all stand/);
});

test('a group of two, another target, another commit and a tip that moved are refused', t => {
  const r = repository(t);
  const one = r.commit(r.first, { 'delivery/one.md': '# One\n' });
  const two = r.commit(r.first, { 'delivery/two.md': '# Two\n' });
  r.stand('rigging/one', one);
  r.stand('rigging/two', two);
  const first = r.land(r.first, one);
  const both = r.land(first, two);
  refuses(r.verdict(both, r.first), /not the default tip with one pull request/);
  refuses(r.verdict(first, r.first, { base_ref: 'refs/heads/other' }), /did not name one pull request/);
  refuses(r.verdict(first, r.first, { head_ref: 'refs/heads/rigging/one' }), /did not name one pull request/);
  refuses(r.verdict(first, r.first, { head_sha: two }), /did not name one pull request/);
  r.stand(main, two);
  refuses(r.verdict(first, r.first), /not the default tip with one pull request/);
});
