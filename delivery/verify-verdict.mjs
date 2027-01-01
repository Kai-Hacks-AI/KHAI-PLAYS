import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const name = 'Delivery route';
const workflow = '.github/workflows/delivery.yml';
const checker = 'delivery/check.mjs';
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const named = value => typeof value === 'string' && value.toLowerCase() === name.toLowerCase();

function requireEvidence(condition, reason) {
  if (!condition) throw new Error(reason);
}

export function ghArgs(endpoint, format = 'json') {
  const args = ['api', '--hostname', 'github.com', '--method', 'GET'];
  if (format === 'pages') args.push('--paginate', '--slurp');
  // Job logs carry ANSI colour codes; gh refuses to emit them without this flag. The text goes to this
  // process, never to a terminal, and is only matched against expected lines (R0 demonstration, PR #229).
  if (format === 'text') args.push('--allow-escape-sequences');
  args.push(endpoint);
  return args;
}

function ghApi(endpoint, format = 'json') {
  const args = ghArgs(endpoint, format);
  const body = execFileSync('gh', args, { encoding: 'utf8', timeout: 60000, maxBuffer: 32 * 1024 * 1024 });
  return format === 'text' ? body : JSON.parse(body);
}

export function verifyVerdict(number, api = ghApi) {
  requireEvidence(typeof number === 'string' && /^[1-9][0-9]*$/.test(number) &&
    Number.isSafeInteger(Number(number)), 'Usage: node delivery/verify-verdict.mjs <pr-number>');
  const pr = api(`repos/{owner}/{repo}/pulls/${number}`);
  const repo = pr.base?.repo?.full_name;
  const head = pr.head?.sha;
  const base = pr.base?.sha;
  const merge = pr.merge_commit_sha;
  requireEvidence(typeof repo === 'string' && /^[\w.-]+\/[\w.-]+$/.test(repo) &&
    pr.number === Number(number) && pr.state === 'open' && sha(head) && sha(base) && sha(merge),
  'The open PR or its current head, base and test merge could not be established.');
  const root = `repos/${repo}`;
  function currentDefaultTip() {
    const branch = api(root).default_branch;
    requireEvidence(typeof branch === 'string' && branch.length > 0, 'The default branch is unavailable.');
    const ref = api(`${root}/git/ref/heads/${branch.split('/').map(encodeURIComponent).join('/')}`);
    requireEvidence(ref.ref === `refs/heads/${branch}` && ref.object?.type === 'commit' && sha(ref.object.sha),
      'The default tip is unavailable.');
    return ref.object.sha;
  }

  function matchingChecks() {
    const checks = api(`${root}/commits/${head}/check-runs?filter=all&per_page=100`, 'pages')
      .flatMap(page => page.check_runs).filter(check => named(check.name));
    const statuses = api(`${root}/commits/${head}/statuses?per_page=100`, 'pages').flat()
      .filter(status => named(status.context));
    requireEvidence(statuses.length === 0, 'A Delivery route commit status exists on the PR head.');
    requireEvidence(checks.length > 0, 'Expected at least one Delivery route check on the PR head, found 0.');
    requireEvidence(checks.every(check => check.name === name && check.app?.id === 15368 &&
      check.head_sha === head && Number.isSafeInteger(check.id) && check.id > 0),
    'A Delivery route check on the PR head is not a native GitHub Actions check.');
    requireEvidence(new Set(checks.map(check => check.id)).size === checks.length,
      'Duplicate Delivery route check identities exist on the PR head.');
    const latest = checks.reduce((best, candidate) => (candidate.id > best.id ? candidate : best));
    requireEvidence(latest.status === 'completed' && latest.conclusion === 'success',
      `The latest Delivery route check (${latest.id}) is not a successful GitHub Actions check on the PR head.`);
    return latest;
  }

  const check = matchingChecks();
  const details = new URL(check.details_url);
  const runPath = /^\/([^/]+\/[^/]+)\/actions\/runs\/([1-9][0-9]*)(?:\/job\/[1-9][0-9]*)?\/?$/.exec(details.pathname);
  requireEvidence(details.origin === 'https://github.com' && runPath?.[1] === repo,
    'The check does not link to an Actions run in this repository.');
  const runId = runPath[2];
  const run = api(`${root}/actions/runs/${runId}`);
  const samePR = attached => attached.number === pr.number &&
    attached.head?.sha === head && attached.base?.sha === base &&
    attached.head?.ref === pr.head.ref && attached.base?.ref === pr.base.ref &&
    attached.head?.repo?.id === pr.head.repo?.id && attached.base?.repo?.id === pr.base.repo.id;
  requireEvidence(String(run.id) === runId && run.repository?.id === pr.base.repo.id &&
    run.event === 'pull_request' &&
    (run.path === workflow || run.path?.startsWith(`${workflow}@`)) && [head, merge].includes(run.head_sha),
  'The linked run is not the expected pull_request workflow for this head.');
  requireEvidence(Number.isSafeInteger(run.workflow_id) && run.workflow_id > 0,
    'The run has no registered workflow identity.');
  const registered = api(`${root}/actions/workflows/${run.workflow_id}`);
  requireEvidence(registered.id === run.workflow_id && registered.path === workflow,
    'The registered workflow does not have the exact delivery.yml path.');
  requireEvidence(run.pull_requests?.some(samePR),
    'The run is not bound to this PR and its current head and base.');
  requireEvidence(Number.isSafeInteger(run.run_attempt) && run.run_attempt > 0,
    'The current Actions run attempt could not be established.');

  const jobs = api(`${root}/actions/runs/${runId}/attempts/${run.run_attempt}/jobs?per_page=100`, 'pages')
    .flatMap(page => page.jobs);
  const job = jobs.find(candidate => candidate.check_run_url === `https://api.github.com/${root}/check-runs/${check.id}`);
  requireEvidence(job?.name === name && String(job.run_id) === runId && Number.isSafeInteger(job.id) &&
    job.status === 'completed' && job.conclusion === 'success',
  'The check is not the successful native job of the current run attempt.');

  const commits = [base, head, merge].map(id => api(`${root}/git/commits/${id}`));
  requireEvidence(commits.every((commit, i) => commit.sha === [base, head, merge][i]) &&
    commits[2].parents?.length === 2 && commits[2].parents[0].sha === base && commits[2].parents[1].sha === head,
  'The current test merge does not have the PR base and head as ordered parents.');
  function readTree(commit) {
    requireEvidence(sha(commit.tree?.sha), 'A commit has no usable tree identity.');
    const tree = api(`${root}/git/trees/${commit.tree.sha}?recursive=1`);
    requireEvidence(tree.sha === commit.tree.sha && tree.truncated === false, 'A Git tree is incomplete.');
    return tree.tree;
  }
  const trees = commits.map(readTree);
  function blob(tree, path) {
    const file = tree.find(entry => entry.path === path);
    requireEvidence(file?.type === 'blob' && /^100(?:644|755)$/.test(file.mode) && sha(file.sha),
      `Missing regular blob for ${path}.`);
    return file.sha;
  }
  const [baseWorkflow, headWorkflow, mergeWorkflow] = trees.map(tree => blob(tree, workflow));
  requireEvidence(baseWorkflow === headWorkflow && baseWorkflow === mergeWorkflow,
    'The head or test merge workflow blob differs from the PR base workflow.');

  const log = api(`${root}/actions/jobs/${job.id}/logs`, 'text');
  const lines = log.split(/\r?\n/).map(line => line.replace(/^\d{4}-\d\d-\d\dT\S+ /, ''));
  requireEvidence(lines.includes(`Delivery evidence head=${head} base=${base} merge=${merge} parents=${base} ${head}`) &&
    lines.includes(`Delivery refs head=${pr.head.ref} base=${pr.base.ref}`),
  'The job log does not bind the verdict to the current PR head, base, merge and refs.');
  const defaultTip = currentDefaultTip();
  requireEvidence(lines.includes(`Delivery default tip=${defaultTip}`),
    'The verdict does not identify the current default tip.');
  const defaultCommit = commits.find(commit => commit.sha === defaultTip) ?? api(`${root}/git/commits/${defaultTip}`);
  requireEvidence(defaultCommit.sha === defaultTip, 'The default commit identity could not be established.');
  const defaultTree = readTree(defaultCommit);
  requireEvidence(baseWorkflow === blob(defaultTree, workflow),
    'The PR workflow blob differs from the default tip workflow.');
  const checkerBlob = blob(defaultTree, checker);
  requireEvidence([head, merge].some(id => lines.includes(`Delivery checker blob=${checkerBlob} workflow=${id}`)),
    'The job log does not identify the default-tip checker and a verified workflow revision.');
  requireEvidence(lines.some(line => /^Delivery route passed: .+\.$/.test(line)) &&
    !lines.some(line => line.startsWith('Delivery route refused:')),
  'The job log does not contain a passing checker verdict.');

  const current = api(`${root}/pulls/${number}`);
  requireEvidence(current.state === 'open' && samePR(current) && current.merge_commit_sha === merge,
    'The PR head, base or merge changed during verification.');
  requireEvidence(matchingChecks().id === check.id, 'The head check changed during verification.');
  requireEvidence(currentDefaultTip() === defaultTip, 'The default tip changed during verification.');
  return `Verified ${name} for ${repo}#${number}, head ${head}, base ${base}, merge ${merge}, run ${runId}, check ${check.id}.`;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    requireEvidence(process.argv.length === 3, 'Usage: node delivery/verify-verdict.mjs <pr-number>');
    console.log(verifyVerdict(process.argv[2]));
  } catch (error) {
    console.error(`Delivery verdict not verified: ${error.message}`);
    process.exitCode = 1;
  }
}
