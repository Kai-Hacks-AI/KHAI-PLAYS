import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  APPROVAL_AGE_WORKFLOW_PATH,
  CHECK_RUN_NAME,
  DEFAULT_OWNER_LOGIN,
  computeTiming,
  evaluateApprovalAge,
  formatCheckRunSummary,
  parseArgs,
  parseQueuedPullRequestNumber,
  resolveStateArrival,
} from './approval-age.mjs';

const PR_872_HEAD = '9e7994d7593e2e6712ff0379887ffed66feb3d3e';
const PR_872_PREV = '1521ff57b96caee2fae86ee35ad047c95b9c851e';
const PR_880_HEAD = '00699ce29ef95db5c4fda8f120018174d49ab3bc';
const OTHER_HEAD = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';

test('1. historical PR #872 exact data evaluates RED despite platform-rewritten commit_id', () => {
  const arrival = resolveStateArrival({
    headSha: PR_872_HEAD,
    checkSuites: [
      {
        id: 143903261805,
        head_sha: PR_872_HEAD,
        app: { slug: 'claude' },
        created_at: '2027-01-01T20:56:12Z',
      },
      {
        id: 143903287861,
        head_sha: PR_872_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T20:56:17Z',
      },
    ],
    workflowRuns: [
      {
        id: 53198460785,
        head_sha: PR_872_HEAD,
        event: 'pull_request',
        path: '.github/workflows/delivery.yml',
        created_at: '2027-01-01T20:56:17Z',
      },
    ],
  });

  assert.equal(arrival.ok, true);
  assert.equal(arrival.at, '2027-01-01T20:56:17Z');
  assert.equal(arrival.source, 'check-suite (143903287861)');

  const verdict = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival,
    reviews: [
      {
        id: 6584158475,
        user: { login: 'kaihacksai' },
        state: 'DISMISSED',
        commit_id: PR_872_PREV,
        submitted_at: '2027-01-01T15:10:22Z',
      },
      {
        id: 6584835123,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_872_HEAD,
        submitted_at: '2027-01-01T17:05:55Z',
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'stale');
  assert.match(verdict.message, /2027-01-01T17:05:55Z/);
  assert.match(verdict.message, /2027-01-01T20:56:17Z/);
  assert.match(verdict.message, /check-suite \(143903287861\)/);
  assert.match(verdict.message, /fresh approval is required/i);
});

test('2. same-text new-state commit arriving at T2 with approval at T1 < T2 evaluates RED', () => {
  const newHead = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
  const arrival = resolveStateArrival({
    headSha: newHead,
    workflowRuns: [
      {
        id: 9001,
        head_sha: newHead,
        event: 'pull_request_target',
        path: APPROVAL_AGE_WORKFLOW_PATH,
        created_at: '2027-01-01T21:00:00Z',
      },
    ],
  });

  const verdict = evaluateApprovalAge({
    headSha: newHead,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: DEFAULT_OWNER_LOGIN },
        state: 'APPROVED',
        commit_id: newHead,
        submitted_at: '2027-01-01T19:00:00Z',
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'stale');
});

test('3. historical PR #880 exact data evaluates GREEN when fresh Owner approval follows arrival', () => {
  const arrival = resolveStateArrival({
    headSha: PR_880_HEAD,
    checkSuites: [
      {
        id: 143926653930,
        head_sha: PR_880_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T22:06:32Z',
      },
      {
        id: 143926774888,
        head_sha: PR_880_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T22:06:54Z',
      },
    ],
    workflowRuns: [
      {
        id: 53206809854,
        head_sha: PR_880_HEAD,
        event: 'pull_request',
        path: '.github/workflows/delivery.yml',
        created_at: '2027-01-01T22:06:32Z',
      },
      {
        id: 53206853691,
        head_sha: PR_880_HEAD,
        event: 'pull_request',
        path: '.github/workflows/delivery.yml',
        created_at: '2027-01-01T22:06:54Z',
      },
    ],
  });

  assert.equal(arrival.ok, true);
  assert.equal(arrival.at, '2027-01-01T22:06:32Z');
  assert.equal(arrival.source, 'check-suite (143926653930)');

  const verdict = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    reviews: [
      {
        id: 6584839169,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T17:06:44Z',
      },
      {
        id: 6586359726,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T22:12:20Z',
      },
    ],
  });

  assert.equal(verdict.ok, true);
  assert.equal(verdict.state, 'fresh');
  assert.equal(verdict.review.id, 6586359726);
});

test('4. later approval for a DIFFERENT commit evaluates RED (wrong_commit)', () => {
  const arrival = { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' };
  const verdict = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival,
    reviews: [
      {
        id: 10,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: OTHER_HEAD,
        submitted_at: '2027-01-01T21:00:00Z',
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'wrong_commit');
  assert.match(verdict.message, /aaaaaaa/);
  assert.match(verdict.message, /9e7994d/);
});

test('5. non-Owner fresh approval (ChBrain) evaluates RED (missing)', () => {
  const arrival = { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' };
  const verdict = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    reviews: [
      {
        id: 11,
        user: { login: 'ChBrain' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T21:00:00Z',
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'missing');
  assert.match(verdict.message, /No Owner approval stands/i);

  // Override via ownerLogin works for testing alternate Owners.
  const overridden = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    ownerLogin: 'chbrain',
    reviews: [
      {
        id: 11,
        user: { login: 'ChBrain' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T21:00:00Z',
      },
    ],
  });
  assert.equal(overridden.ok, true);
  assert.equal(overridden.state, 'fresh');
});

test('6. DISMISSED review after APPROVED evaluates RED (dismissed)', () => {
  const arrival = { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' };
  const verdict = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:10:00Z',
      },
      {
        id: 2,
        user: { login: 'kaihacksai' },
        state: 'DISMISSED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:20:00Z',
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'dismissed');
});

test('7. CHANGES_REQUESTED after fresh APPROVED is RED; COMMENTED and PENDING are ignored', () => {
  const arrival = { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' };

  const changesRequested = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:05:00Z',
      },
      {
        id: 2,
        user: { login: 'kaihacksai' },
        state: 'CHANGES_REQUESTED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:10:00Z',
      },
    ],
  });
  assert.equal(changesRequested.ok, false);
  assert.equal(changesRequested.state, 'changes_requested');

  const commentedAfterApproved = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:05:00Z',
      },
      {
        id: 2,
        user: { login: 'kaihacksai' },
        state: 'COMMENTED',
        commit_id: PR_880_HEAD,
        submitted_at: '2027-01-01T20:15:00Z',
      },
      {
        id: 3,
        user: { login: 'kaihacksai' },
        state: 'PENDING',
        commit_id: PR_880_HEAD,
        submitted_at: null,
      },
    ],
  });
  assert.equal(commentedAfterApproved.ok, true);
  assert.equal(commentedAfterApproved.state, 'fresh');
  assert.equal(commentedAfterApproved.review.id, 1);
});

test('8. forged/backdated committer date is ignored in favour of platform arrival', () => {
  // Even if the commit claims 2020-01-01T00:00:00Z, resolveStateArrival accepts no commit date fields.
  const arrival = resolveStateArrival({
    headSha: PR_872_HEAD,
    commit: {
      committer: { date: '2020-01-01T00:00:00Z' },
      author: { date: '2020-01-01T00:00:00Z' },
    },
    checkSuites: [
      {
        id: 143903287861,
        head_sha: PR_872_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T20:56:17Z',
      },
    ],
  });

  assert.equal(arrival.ok, true);
  assert.equal(arrival.at, '2027-01-01T20:56:17Z');

  const verdict = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_872_HEAD,
        submitted_at: '2027-01-01T17:05:55Z',
      },
    ],
  });
  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'stale');
});

test('9. silent or missing arrival source fails closed and explains what is unknown', () => {
  const arrival = resolveStateArrival({
    headSha: PR_872_HEAD,
    workflowRuns: [
      // Unrelated event/app entries must not satisfy arrival.
      {
        id: 1,
        head_sha: PR_872_HEAD,
        event: 'pull_request_review',
        path: APPROVAL_AGE_WORKFLOW_PATH,
        created_at: '2027-01-01T20:00:00Z',
      },
    ],
    checkSuites: [
      {
        id: 2,
        head_sha: PR_872_HEAD,
        app: { slug: 'claude' },
        created_at: '2027-01-01T20:00:00Z',
      },
    ],
  });

  assert.equal(arrival.ok, false);
  assert.match(arrival.reason, /9e7994d/);
  assert.match(arrival.reason, /unavailable/i);
  assert.match(arrival.reason, /committer date/i);

  const verdict = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_872_HEAD,
        submitted_at: '2027-01-01T21:00:00Z',
      },
    ],
  });
  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'unknown_arrival');
  assert.equal(verdict.message, arrival.reason);
});

test('10. exact timestamp tie (submitted_at === arrival) evaluates RED (must be strictly younger)', () => {
  const at = '2027-01-01T20:56:17Z';
  const arrival = { ok: true, at, ms: Date.parse(at), source: 'test' };
  const verdict = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_872_HEAD,
        submitted_at: at,
      },
    ],
  });

  assert.equal(verdict.ok, false);
  assert.equal(verdict.state, 'stale');
});

test('11. A -> B -> A re-arrival uses latest approval-age.yml pull_request_target; fallback uses earliest', () => {
  // Primary: approval-age.yml pull_request_target takes LATEST (captures push-back of A).
  const reArrival = resolveStateArrival({
    headSha: PR_872_HEAD,
    workflowRuns: [
      {
        id: 100,
        head_sha: PR_872_HEAD,
        event: 'pull_request_target',
        path: APPROVAL_AGE_WORKFLOW_PATH,
        created_at: '2027-01-01T18:00:00Z',
      },
      {
        id: 200,
        head_sha: PR_872_HEAD,
        event: 'pull_request_review',
        path: APPROVAL_AGE_WORKFLOW_PATH,
        created_at: '2027-01-01T23:00:00Z',
      },
    ],
    currentRun: {
      id: 150,
      head_sha: PR_872_HEAD,
      event: 'pull_request_target',
      path: APPROVAL_AGE_WORKFLOW_PATH,
      created_at: '2027-01-01T22:00:00Z',
    },
    checkSuites: [
      {
        id: 50,
        head_sha: PR_872_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T18:00:00Z',
      },
    ],
  });

  assert.equal(reArrival.ok, true);
  assert.equal(reArrival.at, '2027-01-01T22:00:00Z');
  assert.equal(reArrival.source, 'pull_request_target:approval-age.yml (run 150)');

  // Old approval from 19:00 is now stale against 22:00 re-arrival.
  const staleAfterPushback = evaluateApprovalAge({
    headSha: PR_872_HEAD,
    arrival: reArrival,
    reviews: [
      {
        id: 10,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_872_HEAD,
        submitted_at: '2027-01-01T19:00:00Z',
      },
    ],
  });
  assert.equal(staleAfterPushback.ok, false);
  assert.equal(staleAfterPushback.state, 'stale');

  // Fallback: later Delivery edited/rerun does NOT shift earliest github-actions arrival.
  const fallback = resolveStateArrival({
    headSha: PR_880_HEAD,
    workflowRuns: [
      {
        id: 300,
        head_sha: PR_880_HEAD,
        event: 'pull_request',
        path: '.github/workflows/delivery.yml',
        created_at: '2027-01-01T22:06:32Z',
      },
      {
        id: 301,
        head_sha: PR_880_HEAD,
        event: 'pull_request',
        path: '.github/workflows/delivery.yml',
        created_at: '2027-01-01T22:55:00Z',
      },
    ],
    checkSuites: [
      {
        id: 400,
        head_sha: PR_880_HEAD,
        app: { slug: 'github-actions' },
        created_at: '2027-01-01T22:55:00Z',
      },
    ],
  });

  assert.equal(fallback.ok, true);
  assert.equal(fallback.at, '2027-01-01T22:06:32Z');
  assert.equal(fallback.source, 'workflow-run (300)');
});

test('12. waiting-cost telemetry computes queueWaitMs, executionMs, and totalWaitMs accurately', () => {
  const timing = computeTiming({
    triggerEvent: 'pull_request_review',
    runCreatedAt: '2027-01-01T22:10:00.000Z',
    runStartedAt: '2027-01-01T22:10:04.250Z',
    startMs: Date.parse('2027-01-01T22:10:06.000Z'),
    nowMs: Date.parse('2027-01-01T22:10:07.500Z'),
  });

  assert.deepEqual(timing, {
    triggerEvent: 'pull_request_review',
    queueWaitMs: 4250,
    executionMs: 1500,
    totalWaitMs: 7500,
  });

  const missingRun = computeTiming({
    triggerEvent: null,
    runCreatedAt: null,
    runStartedAt: null,
    startMs: 1000,
    nowMs: 1350,
  });

  assert.deepEqual(missingRun, {
    triggerEvent: null,
    queueWaitMs: null,
    executionMs: 350,
    totalWaitMs: null,
  });
});

test('13. static workflow security and non-blocking ruleset assertions', () => {
  const yml = readFileSync(new URL('../.github/workflows/approval-age.yml', import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n');

  // Exact triggers.
  assert.match(yml, /^  pull_request_target:\n    types: \[opened, synchronize, reopened\]$/m);
  assert.match(yml, /^  pull_request_review:\n    types: \[submitted, edited, dismissed\]$/m);
  assert.match(yml, /^  merge_group:\n    types: \[checks_requested\]$/m);

  // Concurrency and job gate support merge_group without dropping PR state filtering.
  assert.match(yml, /^concurrency:\n  group: approval-age-\$\{\{ github\.event\.pull_request\.number \|\| github\.event\.merge_group\.head_sha \}\}\n  cancel-in-progress: false$/m);
  assert.match(yml, /^    if: github\.event_name == 'merge_group' \|\| github\.event\.pull_request\.state == 'open'$/m);

  // Minimal permissions only.
  const permissionBlocks = [...yml.matchAll(/^( *)permissions:\n((?:\1 +[^\n]+\n)*)/gm)]
    .map(match => match[0]);
  assert.deepEqual(permissionBlocks, [
    'permissions:\n  contents: read\n',
    '    permissions:\n      contents: read\n      pull-requests: read\n      actions: read\n      checks: write\n',
  ]);

  // Checks out ONLY the default branch with persist-credentials: false; never PR head or merge_group commit.
  assert.equal(yml.match(/\buses:/g)?.length, 1);
  assert.match(yml, /uses: actions\/checkout@[a-f0-9]{40}\b/);
  assert.match(yml, /ref: \$\{\{ github\.event\.repository\.default_branch \}\}/);
  assert.match(yml, /persist-credentials: false/);
  assert.doesNotMatch(yml, /pull_request\.head\.sha|github\.head_ref/);
  assert.doesNotMatch(yml, /ref: [^\n]*merge_group\.head_sha/);
  assert.doesNotMatch(yml, /\bnpm\b|\bnpx\b/);

  // Display-only: must NOT be required in opening.json or rehearsal.json.
  for (const file of ['opening.json', 'rehearsal.json']) {
    const ruleset = JSON.parse(readFileSync(new URL(`./rulesets/${file}`, import.meta.url), 'utf8'));
    const required = ruleset.rules.find(({ type }) => type === 'required_status_checks')?.parameters?.required_status_checks ?? [];
    assert.equal(
      required.some(({ context }) => context === CHECK_RUN_NAME || context === 'Approval age record'),
      false,
      `${file} must not require ${CHECK_RUN_NAME}`,
    );
  }
});

test('14. merge_group PR parsing, --check-sha, arrival resolution, and summary formatting', () => {
  const shaA = 'a'.repeat(40);
  const shaB = 'b'.repeat(40);

  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/repertoire/pr-953-${shaA}`, 'repertoire'),
    '953',
  );
  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/main/pr-953-${shaA}`, 'repertoire'),
    null,
  );
  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/repertoire/pr-0-${shaA}`, 'repertoire'),
    null,
  );
  assert.equal(
    parseQueuedPullRequestNumber('refs/heads/gh-readonly-queue/repertoire/pr-953-nothex', 'repertoire'),
    null,
  );
  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/repertoire/pr-953-${shaA.slice(0, 39)}`, 'repertoire'),
    null,
  );
  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/repertoire/pr-953-${shaA}\n`, 'repertoire'),
    null,
  );
  assert.equal(parseQueuedPullRequestNumber('', 'repertoire'), null);
  assert.equal(parseQueuedPullRequestNumber(null, 'repertoire'), null);
  assert.equal(
    parseQueuedPullRequestNumber(`refs/heads/gh-readonly-queue/repertoire/pr-953-${shaA}`, ''),
    null,
  );

  const opts = parseArgs([
    '--repo', 'Kai-Hacks-AI/KHAI-PLAYS',
    '--pr', '953',
    '--check-sha', shaB,
    '--publish',
  ]);
  assert.equal(opts.checkSha, shaB);
  assert.throws(
    () => parseArgs(['--repo', 'Kai-Hacks-AI/KHAI-PLAYS', '--pr', '953', '--check-sha', 'not-a-sha']),
    /check-sha/i,
  );

  const arrival = resolveStateArrival({
    headSha: shaA,
    workflowRuns: [
      {
        id: 10,
        head_sha: shaA,
        event: 'pull_request_target',
        path: APPROVAL_AGE_WORKFLOW_PATH,
        created_at: '2027-01-01T18:00:00Z',
      },
    ],
    currentRun: {
      id: 20,
      head_sha: shaB,
      event: 'merge_group',
      path: APPROVAL_AGE_WORKFLOW_PATH,
      created_at: '2027-01-01T22:00:00Z',
    },
  });
  assert.equal(arrival.ok, true);
  assert.equal(arrival.at, '2027-01-01T18:00:00Z');
  assert.equal(arrival.source, 'pull_request_target:approval-age.yml (run 10)');

  const timing = computeTiming({
    triggerEvent: 'merge_group',
    runCreatedAt: null,
    runStartedAt: null,
    startMs: 1000,
    nowMs: 1100,
  });
  const result = evaluateApprovalAge({
    headSha: shaA,
    arrival,
    reviews: [
      {
        id: 1,
        user: { login: DEFAULT_OWNER_LOGIN },
        state: 'APPROVED',
        commit_id: shaA,
        submitted_at: '2027-01-01T19:00:00Z',
      },
    ],
  });

  const withMergeSha = formatCheckRunSummary({
    pr: '953',
    headSha: shaA,
    checkSha: shaB,
    ownerLogin: DEFAULT_OWNER_LOGIN,
    result,
    timing,
  });
  assert.match(withMergeSha, new RegExp(`\\| Merge group commit \\| \`${shaB}\` \\|`));

  const withoutMergeSha = formatCheckRunSummary({
    pr: '953',
    headSha: shaA,
    ownerLogin: DEFAULT_OWNER_LOGIN,
    result,
    timing,
  });
  assert.doesNotMatch(withoutMergeSha, /Merge group commit/);

  const sameMergeSha = formatCheckRunSummary({
    pr: '953',
    headSha: shaA,
    checkSha: shaA,
    ownerLogin: DEFAULT_OWNER_LOGIN,
    result,
    timing,
  });
  assert.doesNotMatch(sameMergeSha, /Merge group commit/);
});

test('fail-closed on malformed inputs and unparseable review timestamps', () => {
  assert.equal(resolveStateArrival({ headSha: 'not-a-sha' }).ok, false);
  assert.equal(evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival: { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' },
    reviews: null,
  }).ok, false);

  const badTimestamp = evaluateApprovalAge({
    headSha: PR_880_HEAD,
    arrival: { ok: true, at: '2027-01-01T20:00:00Z', ms: Date.parse('2027-01-01T20:00:00Z'), source: 'test' },
    reviews: [
      {
        id: 77,
        user: { login: 'kaihacksai' },
        state: 'APPROVED',
        commit_id: PR_880_HEAD,
        submitted_at: 'not-a-date',
      },
    ],
  });
  assert.equal(badTimestamp.ok, false);
  assert.equal(badTimestamp.state, 'invalid_review_timestamp');
  assert.match(badTimestamp.message, /77/);
});
