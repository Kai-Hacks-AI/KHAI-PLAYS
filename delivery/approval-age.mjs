import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const DEFAULT_OWNER_LOGIN = 'kaihacksai';
export const CHECK_RUN_NAME = 'Approval age';
export const APPROVAL_AGE_WORKFLOW_PATH = '.github/workflows/approval-age.yml';

const SHA_RE = /^[0-9a-f]{40}$/;
const ISO_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const STATE_BEARING_REVIEW_STATES = new Set(['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED']);
const GITHUB_API_ORIGIN = 'https://api.github.com';
const MAX_PAGES = 50;

function parseIsoMs(value) {
  if (typeof value !== 'string' || !ISO_TIMESTAMP_RE.test(value)) {
    return null;
  }
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

function numericId(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function formatDuration(ms) {
  if (ms === null || !Number.isFinite(ms)) {
    return 'unavailable';
  }
  return `${ms} ms (${(ms / 1000).toFixed(2)} s)`;
}

/**
 * Resolve when GitHub received `headSha` using only trusted platform timestamps.
 * Never reads or trusts `commit.committer.date` or `commit.author.date`.
 */
export function resolveStateArrival({
  headSha,
  workflowRuns = [],
  checkSuites = [],
  currentRun = null,
}) {
  if (!SHA_RE.test(headSha ?? '')) {
    return {
      ok: false,
      reason: 'Invalid or missing 40-character head SHA; cannot resolve platform arrival time.',
    };
  }

  const sha7 = headSha.slice(0, 7);
  const runs = Array.isArray(workflowRuns) ? [...workflowRuns] : [];
  if (currentRun && typeof currentRun === 'object') {
    const alreadyPresent = currentRun.id !== undefined
      && runs.some(run => run?.id === currentRun.id);
    if (!alreadyPresent) {
      runs.push(currentRun);
    }
  }

  // Primary source: latest pull_request_target run of approval-age.yml for this head SHA.
  // approval-age.yml listens to pull_request_target only on [opened, synchronize, reopened],
  // so taking the latest run captures A -> B -> A push-backs without shifting on edits/reviews.
  const primaryCandidates = [];
  for (const run of runs) {
    if (
      run?.head_sha === headSha
      && run?.event === 'pull_request_target'
      && run?.path === APPROVAL_AGE_WORKFLOW_PATH
    ) {
      const ms = parseIsoMs(run.created_at);
      if (ms !== null) {
        primaryCandidates.push({
          ms,
          raw: run.created_at,
          id: run.id ?? 'unknown',
          numericId: numericId(run.id),
        });
      }
    }
  }

  if (primaryCandidates.length > 0) {
    primaryCandidates.sort((a, b) => (a.ms - b.ms) || (a.numericId - b.numericId));
    const latest = primaryCandidates[primaryCandidates.length - 1];
    return {
      ok: true,
      at: latest.raw,
      ms: latest.ms,
      source: `pull_request_target:approval-age.yml (run ${latest.id})`,
    };
  }

  // Secondary platform source (for PRs pushed before approval-age.yml existed):
  // earliest valid created_at among github-actions check suites and pull_request workflow runs.
  // Taking the earliest ignores later edited/manual reruns.
  const secondaryCandidates = [];
  const suites = Array.isArray(checkSuites) ? checkSuites : [];
  for (const suite of suites) {
    if (suite?.head_sha === headSha && suite?.app?.slug === 'github-actions') {
      const ms = parseIsoMs(suite.created_at);
      if (ms !== null) {
        secondaryCandidates.push({
          ms,
          raw: suite.created_at,
          kind: 'check-suite',
          id: suite.id ?? 'unknown',
          numericId: numericId(suite.id),
        });
      }
    }
  }

  for (const run of runs) {
    if (run?.head_sha === headSha && run?.event === 'pull_request') {
      const ms = parseIsoMs(run.created_at);
      if (ms !== null) {
        secondaryCandidates.push({
          ms,
          raw: run.created_at,
          kind: 'workflow-run',
          id: run.id ?? 'unknown',
          numericId: numericId(run.id),
        });
      }
    }
  }

  if (secondaryCandidates.length > 0) {
    secondaryCandidates.sort((a, b) => {
      if (a.ms !== b.ms) return a.ms - b.ms;
      if (a.kind !== b.kind) return a.kind === 'check-suite' ? -1 : 1;
      return a.numericId - b.numericId;
    });
    const earliest = secondaryCandidates[0];
    return {
      ok: true,
      at: earliest.raw,
      ms: earliest.ms,
      source: `${earliest.kind} (${earliest.id})`,
    };
  }

  return {
    ok: false,
    reason: `Platform arrival time for head ${sha7} is unavailable; refusing to trust committer date.`,
  };
}

/**
 * Evaluate whether the Owner's latest standing review belongs to `headSha`
 * AND is strictly younger than platform arrival of `headSha`.
 */
export function evaluateApprovalAge({
  headSha,
  arrival,
  reviews,
  ownerLogin = DEFAULT_OWNER_LOGIN,
}) {
  if (!SHA_RE.test(headSha ?? '')) {
    return {
      ok: false,
      state: 'invalid_head',
      message: 'Invalid or missing 40-character head SHA; cannot verify approval age.',
    };
  }

  const sha7 = headSha.slice(0, 7);

  if (!arrival?.ok || !Number.isFinite(arrival?.ms)) {
    return {
      ok: false,
      state: 'unknown_arrival',
      arrival: arrival ?? null,
      message: arrival?.reason
        || `Platform arrival time for head ${sha7} is unavailable; refusing to trust committer date.`,
    };
  }

  if (!Array.isArray(reviews)) {
    return {
      ok: false,
      state: 'invalid_reviews',
      arrival,
      message: `Pull request reviews for head ${sha7} are unavailable or malformed.`,
    };
  }

  if (typeof ownerLogin !== 'string' || ownerLogin.trim() === '') {
    return {
      ok: false,
      state: 'invalid_owner',
      arrival,
      message: 'Owner login is missing; cannot identify the Owner review.',
    };
  }

  const normalizedOwner = ownerLogin.toLowerCase();
  const stateBearing = [];

  for (const review of reviews) {
    const login = (review?.user?.login ?? '').toLowerCase();
    if (login !== normalizedOwner) continue;
    if (!STATE_BEARING_REVIEW_STATES.has(review?.state)) continue;

    const submittedMs = parseIsoMs(review.submitted_at);
    if (submittedMs === null) {
      return {
        ok: false,
        state: 'invalid_review_timestamp',
        review,
        arrival,
        message: `Owner review ${review?.id ?? '(unknown id)'} has a missing or unparseable submitted_at timestamp; cannot verify approval age for head ${sha7}.`,
      };
    }

    stateBearing.push({ review, submittedMs, idNum: numericId(review.id) });
  }

  if (stateBearing.length === 0) {
    return {
      ok: false,
      state: 'missing',
      arrival,
      message: `No Owner approval stands on head ${sha7}. A fresh Owner approval is required.`,
    };
  }

  stateBearing.sort((a, b) => (a.submittedMs - b.submittedMs) || (a.idNum - b.idNum));
  const latest = stateBearing[stateBearing.length - 1];
  const { review, submittedMs } = latest;

  if (review.state === 'CHANGES_REQUESTED') {
    return {
      ok: false,
      state: 'changes_requested',
      review,
      arrival,
      message: `Owner's latest standing review (${review.submitted_at}) requests changes on head ${sha7}. A fresh Owner approval is required.`,
    };
  }

  if (review.state === 'DISMISSED') {
    return {
      ok: false,
      state: 'dismissed',
      review,
      arrival,
      message: `Owner's latest standing review (${review.submitted_at}) was dismissed for head ${sha7}. A fresh Owner approval is required.`,
    };
  }

  // Half 1: approval must belong to the exact current head commit.
  if (review.commit_id !== headSha) {
    const other = typeof review.commit_id === 'string' && review.commit_id.length > 0
      ? review.commit_id.slice(0, 7)
      : 'an unknown commit';
    return {
      ok: false,
      state: 'wrong_commit',
      review,
      arrival,
      message: `Owner's latest approval belongs to ${other}, not current head ${sha7}. A fresh approval is required.`,
    };
  }

  // Half 2: approval must be strictly younger than arrival of current head commit.
  if (!(submittedMs > arrival.ms)) {
    return {
      ok: false,
      state: 'stale',
      review,
      arrival,
      message: `Owner's approval (${review.submitted_at}) is not younger than arrival of head ${sha7} (${arrival.at}, source: ${arrival.source}). A fresh approval is required.`,
    };
  }

  return {
    ok: true,
    state: 'fresh',
    review,
    arrival,
    message: `Owner's approval (${review.submitted_at}) on head ${sha7} is younger than arrival (${arrival.at}, source: ${arrival.source}).`,
  };
}

/**
 * Compute waiting-cost telemetry for stage-two sizing.
 */
export function computeTiming({
  triggerEvent = null,
  runCreatedAt = null,
  runStartedAt = null,
  startMs,
  nowMs = Date.now(),
}) {
  const createdMs = parseIsoMs(runCreatedAt);
  const startedMs = parseIsoMs(runStartedAt);
  const queueWaitMs = createdMs !== null && startedMs !== null ? startedMs - createdMs : null;
  const executionMs = Number.isFinite(startMs) ? Math.max(0, nowMs - startMs) : null;
  const totalWaitMs = createdMs !== null ? nowMs - createdMs : null;
  return {
    triggerEvent: triggerEvent ?? null,
    queueWaitMs,
    executionMs,
    totalWaitMs,
  };
}

/**
 * Parse the pull request number from a GitHub merge queue ref.
 */
export function parseQueuedPullRequestNumber(headRef, defaultBranch) {
  if (typeof headRef !== 'string' || typeof defaultBranch !== 'string' || defaultBranch.length === 0) {
    return null;
  }
  const prefix = `refs/heads/gh-readonly-queue/${defaultBranch}/pr-`;
  if (!headRef.startsWith(prefix)) {
    return null;
  }
  const match = /^([1-9]\d*)-[0-9a-f]{40}(?![\s\S])/.exec(headRef.slice(prefix.length));
  return match ? match[1] : null;
}

export function formatCheckRunSummary({ pr, headSha, checkSha = null, ownerLogin, result, timing }) {
  const verdict = result.ok ? 'PASS (fresh)' : `FAIL (${result.state})`;
  const lines = [
    `### Approval age — ${verdict}`,
    '',
    result.message,
    '',
    '| Field | Value |',
    '| --- | --- |',
    `| Pull request | #${pr} |`,
    `| Head SHA | \`${headSha}\` |`,
    ...(checkSha && checkSha !== headSha ? [`| Merge group commit | \`${checkSha}\` |`] : []),
    `| Owner login | \`${ownerLogin}\` |`,
    `| Arrival time | ${result.arrival?.ok ? `\`${result.arrival.at}\`` : 'unavailable'} |`,
    `| Arrival source | ${result.arrival?.ok ? `\`${result.arrival.source}\`` : (result.arrival?.reason ?? 'unavailable')} |`,
  ];

  if (result.review) {
    lines.push(
      `| Latest Owner review | id \`${result.review.id ?? 'unknown'}\`, state \`${result.review.state}\`, submitted \`${result.review.submitted_at ?? 'missing'}\`, commit \`${result.review.commit_id ?? 'missing'}\` |`,
    );
  } else {
    lines.push('| Latest Owner review | none |');
  }

  lines.push(
    '',
    '#### Waiting-cost telemetry',
    '',
    '| Metric | Value |',
    '| --- | --- |',
    `| Trigger event | \`${timing.triggerEvent ?? 'manual'}\` |`,
    `| Queue wait (\`queueWaitMs\`) | ${formatDuration(timing.queueWaitMs)} |`,
    `| Execution (\`executionMs\`) | ${formatDuration(timing.executionMs)} |`,
    `| Total wait (\`totalWaitMs\`) | ${formatDuration(timing.totalWaitMs)} |`,
    '',
    '_Stage one is display-only: this check is not required and blocks nothing. It never reads or trusts commit author/committer dates._',
  );

  return lines.join('\n');
}

function parseNextLink(linkHeader) {
  if (typeof linkHeader !== 'string' || linkHeader.trim() === '') {
    return null;
  }
  const match = /<([^>]+)>;\s*rel="next"/.exec(linkHeader);
  if (!match) return null;
  const nextUrl = match[1];
  const parsed = new URL(nextUrl);
  if (parsed.origin !== GITHUB_API_ORIGIN) {
    throw new Error(`Refusing to follow pagination link to unexpected origin: ${parsed.origin}`);
  }
  return parsed.toString();
}

async function githubRequest(url, { token, method = 'GET', body = undefined }) {
  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'khai-plays-approval-age',
  };
  const init = { method, headers };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body);
  }

  const response = await fetch(url, init);
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${url} failed with HTTP ${response.status}: ${text.slice(0, 500)}`);
  }

  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (err) {
    throw new Error(`GitHub API ${method} ${url} returned invalid JSON: ${err.message}`);
  }

  return { data, response };
}

async function fetchAllPages(initialUrl, { token, extract }) {
  const items = [];
  let url = initialUrl;
  const seen = new Set();

  for (let page = 0; url && page < MAX_PAGES; page += 1) {
    if (seen.has(url)) {
      throw new Error(`Pagination loop detected while fetching ${initialUrl}`);
    }
    seen.add(url);
    const { data, response } = await githubRequest(url, { token });
    const slice = extract(data);
    if (!Array.isArray(slice)) {
      throw new Error(`Unexpected response shape from ${url}`);
    }
    items.push(...slice);
    url = parseNextLink(response.headers.get('link'));
  }

  if (url) {
    throw new Error(`Pagination limit (${MAX_PAGES} pages) exceeded while fetching ${initialUrl}`);
  }

  return items;
}

export function parseArgs(argv) {
  const opts = {
    repo: null,
    pr: null,
    checkSha: null,
    owner: DEFAULT_OWNER_LOGIN,
    dryRun: false,
    publish: false,
    event: null,
    runId: null,
    json: false,
    exitCode: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      opts.dryRun = true;
    } else if (arg === '--publish') {
      opts.publish = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--exit-code') {
      opts.exitCode = true;
    } else if (
      arg === '--repo'
      || arg === '--pr'
      || arg === '--check-sha'
      || arg === '--owner'
      || arg === '--event'
      || arg === '--run-id'
    ) {
      const value = argv[++i];
      if (!value || value.startsWith('--')) {
        throw new Error(`Missing value for ${arg}`);
      }
      if (arg === '--repo') opts.repo = value;
      else if (arg === '--pr') opts.pr = value;
      else if (arg === '--check-sha') opts.checkSha = value;
      else if (arg === '--owner') opts.owner = value;
      else if (arg === '--event') opts.event = value;
      else if (arg === '--run-id') opts.runId = value;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!opts.repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(opts.repo)) {
    throw new Error('Missing or invalid --repo <owner/repo>');
  }
  if (!opts.pr || !/^[1-9]\d*$/.test(opts.pr)) {
    throw new Error('Missing or invalid --pr <number>');
  }
  if (opts.checkSha !== null && !SHA_RE.test(opts.checkSha)) {
    throw new Error('Invalid --check-sha <40-hex>');
  }
  if (opts.runId !== null && !/^[1-9]\d*$/.test(opts.runId)) {
    throw new Error('Invalid --run-id <id>');
  }
  if (opts.dryRun && opts.publish) {
    throw new Error('Cannot combine --dry-run and --publish');
  }

  return opts;
}

function writeStepSummary(markdown) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    appendFileSync(summaryPath, `${markdown}\n`, 'utf8');
  }
}

async function main(argv) {
  const startMs = Date.now();
  const opts = parseArgs(argv);
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error('GH_TOKEN or GITHUB_TOKEN is required.');
  }

  const base = `${GITHUB_API_ORIGIN}/repos/${opts.repo}`;
  const prUrl = `${base}/pulls/${opts.pr}`;

  // 1. Fetch live PR.
  const { data: pr } = await githubRequest(prUrl, { token });
  const headSha = pr?.head?.sha;
  if (!SHA_RE.test(headSha ?? '')) {
    throw new Error(`Live PR #${opts.pr} returned invalid head SHA: ${headSha}`);
  }

  // 2. Fetch paginated reviews, workflow runs, check suites, and optional current run.
  const [reviews, workflowRuns, checkSuites, currentRun] = await Promise.all([
    fetchAllPages(`${base}/pulls/${opts.pr}/reviews?per_page=100`, {
      token,
      extract: data => data,
    }),
    fetchAllPages(`${base}/actions/runs?head_sha=${headSha}&per_page=100`, {
      token,
      extract: data => data?.workflow_runs,
    }),
    fetchAllPages(`${base}/commits/${headSha}/check-suites?per_page=100`, {
      token,
      extract: data => data?.check_suites,
    }),
    opts.runId
      ? githubRequest(`${base}/actions/runs/${opts.runId}`, { token }).then(r => r.data)
      : Promise.resolve(null),
  ]);

  // 3. Resolve arrival, evaluate approval age, and compute waiting-cost telemetry.
  const arrival = resolveStateArrival({
    headSha,
    workflowRuns,
    checkSuites,
    currentRun,
  });
  const result = evaluateApprovalAge({
    headSha,
    arrival,
    reviews,
    ownerLogin: opts.owner,
  });
  const timing = computeTiming({
    triggerEvent: opts.event ?? currentRun?.event ?? null,
    runCreatedAt: currentRun?.created_at ?? null,
    runStartedAt: currentRun?.run_started_at ?? null,
    startMs,
    nowMs: Date.now(),
  });

  const title = result.ok ? 'Fresh Owner approval stands' : 'Fresh Owner approval required';
  const summary = formatCheckRunSummary({
    pr: opts.pr,
    headSha,
    checkSha: opts.checkSha,
    ownerLogin: opts.owner,
    result,
    timing,
  });

  // 4. Publish check-run on exact head SHA (or merge group commit when --check-sha is given), re-checking live PR first.
  if (opts.publish) {
    const { data: latestPr } = await githubRequest(prUrl, { token });
    const latestHeadSha = latestPr?.head?.sha;
    if (latestHeadSha !== headSha) {
      const movedMessage = `Head moved mid-run for PR #${opts.pr} (${headSha.slice(0, 7)} -> ${String(latestHeadSha).slice(0, 7)}); refusing to publish a stale verdict. The new run will evaluate the new head.`;
      console.log(movedMessage);
      writeStepSummary(movedMessage);
      return;
    }

    await githubRequest(`${base}/check-runs`, {
      token,
      method: 'POST',
      body: {
        name: CHECK_RUN_NAME,
        head_sha: opts.checkSha ?? headSha,
        status: 'completed',
        conclusion: result.ok ? 'success' : 'failure',
        output: {
          title,
          summary,
        },
      },
    });

    console.log(summary);
    writeStepSummary(summary);
    return;
  }

  // 5. Dry-run / local inspection (writes nothing to GitHub).
  if (opts.json) {
    console.log(JSON.stringify({
      repo: opts.repo,
      pr: Number(opts.pr),
      headSha,
      ownerLogin: opts.owner,
      ok: result.ok,
      state: result.state,
      message: result.message,
      arrival,
      review: result.review
        ? {
          id: result.review.id ?? null,
          login: result.review.user?.login ?? null,
          state: result.review.state ?? null,
          commit_id: result.review.commit_id ?? null,
          submitted_at: result.review.submitted_at ?? null,
        }
        : null,
      timing,
    }, null, 2));
  } else {
    console.log(summary);
  }

  if (opts.exitCode && !result.ok) {
    process.exitCode = 1;
  }
}

const isEntrypoint = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  main(process.argv.slice(2)).catch(err => {
    console.error(`Approval age error: ${err.message}`);
    process.exitCode = 1;
  });
}
