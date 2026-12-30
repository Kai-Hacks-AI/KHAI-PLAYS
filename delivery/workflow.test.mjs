import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

function workflow(name) {
  return readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n');
}

const verdict = workflow('delivery');
const policy = workflow('delivery-policy');

test('the native PR verdict and policy workflows cover all five actions', () => {
  const trigger = 'on:\n  pull_request:\n    types: [opened, synchronize, reopened, edited, ready_for_review]';
  const listens = source => source.split('\n\n')[0].split('\n').slice(1).join('\n');
  assert.equal(listens(verdict), `${trigger}\n  merge_group:\n    types: [checks_requested]`);
  assert.equal(listens(policy), trigger);
  assert.match(verdict, /^jobs:\n  route:\n    name: Delivery route$/m);
  assert.doesNotMatch(policy, /^\s*name: Delivery route\s*$/m);
});

// The one step that asks GitHub for something git can't tell. It has the read-only token of the run, and the checker has not.
const queuedRecord = /^      # A merge queue names its pull request only by number\.[\s\S]*?(?=^      - name: Check proposed merge$)/m;

test('only the step that reads the record of a queued pull request holds the token, and only for a merge queue', () => {
  const [step] = verdict.match(queuedRecord);
  assert.match(step, /^      - name: Read the queued pull request\n        if: github\.event_name == 'merge_group'\n        shell: bash\n        env:\n/m);
  assert.equal(step.match(/^      - /gm).length, 1);
  assert.deepEqual(step.match(/\$\{\{[^}]*\}\}/g), ['${{ github.token }}', '${{ github.event.merge_group.head_ref }}', '${{ github.event.merge_group.base_ref }}']);
  assert.deepEqual(step.match(/\bgh\b[^\n]*/g), ['gh-readonly-queue/$target/pr-"', 'gh api "repos/$GITHUB_REPOSITORY/pulls/${BASH_REMATCH[1]}" > "$record"']);
  assert.deepEqual(step.match(/[^\n]*GITHUB_ENV[^\n]*/g), [`          printf 'QUEUED_PULL_REQUEST=%s\\nQUEUED_TARGET=%s\\n' "$record" "$target" >> "$GITHUB_ENV"`]);
  assert.doesNotMatch(step, /\b(?:node|curl|git)\b/);
});

test('both workflows have contents read alone and retain no credentials', () => {
  for (const source of [verdict, policy]) {
    assert.deepEqual(source.match(/^ *permissions:.*\n(?: +[^\n]+\n)*/gm), [
      'permissions:\n  contents: read\n',
    ]);
    assert.deepEqual(source.match(/^ *persist-credentials:.*$/gm), ['          persist-credentials: false']);
    assert.doesNotMatch(source.replace(queuedRecord, ''), /\bsecrets\b|\btoken\b|\b[A-Z_]*TOKEN\b/i);
    assert.equal(source.match(/\buses:/g)?.length, 1);
    assert.match(source, /uses: actions\/checkout@[a-f0-9]{40}\b/);
  }
});

test('the verdict checks out the event base and executes only the fetched default-tip checker', () => {
  assert.equal(verdict.match(/^ +run: \|$/gm)?.length, 3);
  assert.match(verdict, /with:\n          ref: \$\{\{ github\.event\.pull_request\.base\.sha \|\| github\.event\.merge_group\.base_sha \}\}/);
  assert.deepEqual(verdict.match(/\bnode\b[^\n]*/g), ['node "$checker_dir/check.mjs"']);
  assert.ok(verdict.trimEnd().endsWith([
    'checker_blob="$(git rev-parse --verify "$default_tip:delivery/check.mjs")"',
    '          printf \'Delivery refs head=%s base=%s\\n\' "$GITHUB_HEAD_REF" "$GITHUB_BASE_REF"',
    '          printf \'Delivery default tip=%s\\n\' "$default_tip"',
    '          printf \'Delivery checker blob=%s workflow=%s\\n\' "$checker_blob" "$GITHUB_WORKFLOW_SHA"',
    '          checker_dir="$(mktemp -d "$RUNNER_TEMP/delivery-check.XXXXXX")"',
    '          git cat-file blob "$checker_blob" > "$checker_dir/check.mjs"',
    '          registry_blob="$(git rev-parse --verify "$default_tip:delivery/units.json")"',
    '          git cat-file blob "$registry_blob" > "$checker_dir/units.json"',
    '          # The rules of the two queues, from the same tip. The checker asks for them only where a queue is concerned.',
    '          if git cat-file -e "$default_tip:delivery/queue" 2>/dev/null; then',
    '            printf \'Delivery queue rules tree=%s\\n\' "$(git rev-parse --verify "$default_tip:delivery/queue")"',
    '            git archive "$default_tip" delivery/queue | tar -x --strip-components=1 -C "$checker_dir"',
    '          fi',
    '          node "$checker_dir/check.mjs"',
  ].join('\n')));
  assert.doesNotMatch(verdict, /node --test|\bgit (?:checkout|switch|worktree)\b|\b(?:npm|npx)\b/);
});

test('the queue builds on the tip of its target, default branch or Rehearsal', () => {
  assert.ok(verdict.includes('if [[ "$GITHUB_EVENT_NAME" == merge_group && "$BASE_SHA" != "$(git rev-parse --verify "refs/remotes/origin/$QUEUED_TARGET^{commit}")" ]]; then'));
});

test('the verdict validates and logs immutable event evidence before executing the checker', () => {
  assert.deepEqual(verdict.match(/^ +env:.*$/gm), ['    env:', '        env:']);
  assert.equal(verdict.match(/^    env:\n([\s\S]*?)^    steps:/m)?.[1],
    '      BASE_SHA: ${{ github.event.pull_request.base.sha || github.event.merge_group.base_sha }}\n' +
    '      HEAD_SHA: ${{ github.event.pull_request.head.sha || github.event.merge_group.head_sha }}\n' +
    '      DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}\n');
  assert.match(verdict, /if \[\[ ! "\$sha" =~ \^\[0-9a-f\]\{40\}\$ \]\]; then\n +echo [^\n]+\n +exit 1/);
  assert.match(verdict, /git fetch --no-tags --no-recurse-submodules --no-write-fetch-head origin "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"\n/);
  assert.match(verdict, /for sha in "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"; do\n +\[\[ "\$\(git rev-parse --verify "\$sha\^\{commit\}"\)" == "\$sha" \]\]/);
  assert.ok(verdict.includes('git check-ref-format "refs/heads/$DEFAULT_BRANCH"'));
  assert.ok(verdict.includes("git fetch --prune --no-tags --no-recurse-submodules --no-write-fetch-head origin '+refs/heads/*:refs/remotes/origin/*'"));
  assert.ok(verdict.includes('default_tip="$(git rev-parse --verify "refs/remotes/origin/$DEFAULT_BRANCH^{commit}")"'));
  assert.ok(verdict.includes('if [[ "$GITHUB_BASE_REF" == "$DEFAULT_BRANCH" && "$BASE_SHA" != "$default_tip" ]]; then'));
  assert.match(verdict, /The default branch advanced\. Update the branch to regenerate the test merge\./);
  assert.match(verdict, /parents="\$\(git show -s --format=%P "\$GITHUB_SHA"\)"/);
  assert.match(verdict, /printf 'Delivery evidence head=%s base=%s merge=%s parents=%s\\n' "\$HEAD_SHA" "\$BASE_SHA" "\$GITHUB_SHA" "\$parents"/);
  assert.match(verdict, /if \[\[ "\$parents" != "\$BASE_SHA \$HEAD_SHA" \]\]; then\n +echo [^\n]+\n +exit 1\n +fi[\s\S]*git cat-file blob/);
});

test('the separate policy job runs the same-repository Rigging PR head tests', () => {
  assert.match(policy, /^jobs:\n  policy:\n    name: Delivery policy tests$/m);
  assert.match(policy, /github\.base_ref == github\.event\.repository\.default_branch &&\n +github\.event\.pull_request\.head\.repo\.id == github\.event\.pull_request\.base\.repo\.id &&\n +\(startsWith\(github\.head_ref, 'rigging\/'\)/);
  assert.match(policy, /with:\n          ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  assert.match(policy, /^      - run: node --test --test-concurrency=2 delivery\/\*\.test\.mjs delivery\/\*\.test\.ts delivery\/queue\/\*\.test\.ts$/m);
});

test('every check that a merge queue has to wait for listens to the merge queue', () => {
  const required = ['opening', 'positions-queue'].flatMap(name => JSON.parse(readFileSync(new URL(`./rulesets/${name}.json`, import.meta.url), 'utf8'))
    .rules.find(({ type }) => type === 'required_status_checks').parameters.required_status_checks);
  const sources = readdirSync(new URL('../.github/workflows/', import.meta.url)).map(file => workflow(file.replace(/\.yml$/, '')));
  for (const { context } of required) {
    const owners = sources.filter(source => source.includes(`\n    name: ${context}\n`));
    assert.equal(owners.length, 1, context);
    assert.match(owners[0], /^  merge_group:\n    types: \[checks_requested\]$/m, context);
  }
  assert.ok(verdict.includes('if [[ "$GITHUB_EVENT_NAME" == merge_group ]]; then\n            HEAD_SHA="$(git rev-parse --verify "$GITHUB_SHA^2")"\n'));
});

// The step itself, with a stand-in for GitHub's program.
test('the step takes a queue on the default branch or on a Rehearsal, and no other', { skip: process.platform === 'win32' }, t => {
  const cwd = mkdtempSync(join(tmpdir(), 'queued-record-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  writeFileSync(join(cwd, 'gh'), '#!/bin/sh\nprintf \'{"asked":"%s"}\' "$2"\n', { mode: 0o755 });
  const [step] = verdict.match(queuedRecord);
  const script = step.split('        run: |\n')[1].replace(/^ {10}/gm, '');
  const sha = 'a'.repeat(40);
  const run = (base, head = `refs/heads/gh-readonly-queue/${base}/pr-12-${sha}`) => {
    const env = { PATH: `${cwd}:${process.env.PATH}`, RUNNER_TEMP: cwd, GITHUB_ENV: join(cwd, 'env'), GITHUB_REPOSITORY: 'o/r',
      DEFAULT_BRANCH: 'repertoire', QUEUED_BASE: `refs/heads/${base}`, QUEUED_REF: head };
    const { status, stdout, stderr } = spawnSync('bash', ['-eo', 'pipefail', '-c', script], { cwd, env, encoding: 'utf8' });
    return { status, said: stdout + stderr };
  };
  for (const base of ['repertoire', 'rehearsal/company/positions']) {
    const { status, said } = run(base);
    assert.equal(status, 0, said);
    assert.equal(readFileSync(join(cwd, 'queued-pull-request.json'), 'utf8'), '{"asked":"repos/o/r/pulls/12"}');
  }
  for (const base of ['queue/commission', 'workshop/a/b', 'rehearsal', 'rehearsal/a b', 'rehearsal/../x', 'x/repertoire']) assert.equal(run(base).status, 1, base);
  assert.equal(run('rehearsal/company/positions', `refs/heads/gh-readonly-queue/repertoire/pr-12-${sha}`).status, 1);
  assert.equal(run('repertoire', 'refs/heads/gh-readonly-queue/repertoire/pr-12-abc').status, 1);
});
