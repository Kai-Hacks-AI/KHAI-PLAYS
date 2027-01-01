import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ghArgs, verifyVerdict } from './verify-verdict.mjs';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/verdict-api.json', import.meta.url), 'utf8'));
const pr = 'repos/{owner}/{repo}/pulls/42';
const root = 'repos/owner/repo';
const commit = `${root}/commits/${'a'.repeat(40)}`;
const checks = `${commit}/check-runs?filter=all&per_page=100`;
const statuses = `${commit}/statuses?per_page=100`;
const run = `${root}/actions/runs/50`;
const jobs = `${run}/attempts/1/jobs?per_page=100`;
const log = `${root}/actions/jobs/80/logs`;
const workflow = '.github/workflows/delivery.yml';

function replay(edit = () => {}) {
  const responses = structuredClone(fixture);
  responses[`${root}/pulls/42`] = structuredClone(responses[pr]);
  responses[root] = { default_branch: 'main' };
  const tip = 'b'.repeat(40);
  responses[`${root}/git/ref/heads/main`] = { ref: 'refs/heads/main', object: { type: 'commit', sha: tip } };
  responses[log] += `\nDelivery default tip=${tip}\n`;
  edit(responses);
  return endpoint => {
    assert.ok(Object.hasOwn(responses, endpoint), `Unexpected API call: ${endpoint}`);
    return responses[endpoint];
  };
}

test('verifies a unique successful native check for the current PR and matching blobs', () => {
  assert.match(verifyVerdict('42', replay()), /^Verified Delivery route for owner\/repo#42, .*check 23\.$/);
});

function replayWithDifferentDefaultTip(workflowBlob) {
  const tip = 'd'.repeat(40);
  const tree = '4'.repeat(40);
  const checker = 'f'.repeat(40);
  return replay(r => {
    r[`${root}/git/ref/heads/main`].object.sha = tip;
    r[`${root}/git/commits/${tip}`] = { sha: tip, tree: { sha: tree } };
    r[`${root}/git/trees/${tree}?recursive=1`] = {
      sha: tree, truncated: false, tree: [
        { path: workflow, type: 'blob', mode: '100644', sha: workflowBlob },
        { path: 'delivery/check.mjs', type: 'blob', mode: '100644', sha: checker },
      ],
    };
    r[log] = r[log].replace('e'.repeat(40), checker).replace(/Delivery default tip=\w+/, `Delivery default tip=${tip}`);
  });
}

test('verifies the checker from a default tip different from the PR base', () => {
  const baseTree = fixture[`${root}/git/trees/${'2'.repeat(40)}?recursive=1`].tree;
  assert.match(verifyVerdict('42', replayWithDifferentDefaultTip(baseTree.find(entry => entry.path === workflow).sha)),
    /^Verified Delivery route/);
});

test('refuses when the base, head and test merge workflow differs from the default tip', () => {
  assert.throws(() => verifyVerdict('42', replayWithDifferentDefaultTip('f'.repeat(40))),
    /workflow blob differs from the default tip/);
});

test('refuses when the default tip advances during verification', () => {
  const api = replay();
  let reads = 0;
  assert.throws(() => verifyVerdict('42', endpoint => {
    const response = api(endpoint);
    if (endpoint === `${root}/git/ref/heads/main` && ++reads === 2) {
      return { ...response, object: { ...response.object, sha: 'f'.repeat(40) } };
    }
    return response;
  }), /default tip changed during verification/);
});

test('verifies the latest matching native check when an earlier run stands on the same head', () => {
  const result = verifyVerdict('42', replay(r => {
    r[checks][0].check_runs[0].conclusion = 'failure';
    r[checks].push({
      check_runs: [{
        ...r[checks][0].check_runs[0],
        id: 25,
        conclusion: 'success',
        details_url: 'https://github.com/owner/repo/actions/runs/51/job/81',
      }],
    });
    const run51 = `${root}/actions/runs/51`;
    r[run51] = { ...r[run], id: 51 };
    r[`${run51}/attempts/1/jobs?per_page=100`] = [{
      jobs: [{
        ...r[jobs][0].jobs[0],
        id: 81,
        run_id: 51,
        check_run_url: `https://api.github.com/${root}/check-runs/25`,
      }],
    }];
    r[`${root}/actions/jobs/81/logs`] = r[log];
  }));
  assert.match(result, /^Verified Delivery route for owner\/repo#42, .*run 51, check 25\.$/);
});

test('refuses when the latest matching native check failed even if an earlier one passed', () => {
  assert.throws(() => verifyVerdict('42', replay(r => {
    r[checks].push({
      check_runs: [{
        ...r[checks][0].check_runs[0],
        id: 25,
        conclusion: 'failure',
        details_url: 'https://github.com/owner/repo/actions/runs/51/job/81',
      }],
    });
  })), /latest Delivery route check \(25\) is not a successful/);
});

for (const [description, edit, reason] of [
  ['no matching check on the PR head', r => { r[checks][0].check_runs = []; }, /found 0/],
  ['non-native same-name check on a second page', r => r[checks].push({ check_runs: [{ name: 'Delivery route' }] }), /not a native GitHub Actions check/],
  ['same-name status on a second page', r => r[statuses].push([{ context: 'delivery ROUTE' }]), /commit status exists/],
  ['a check that is still in progress', r => { r[checks][0].check_runs[0].status = 'in_progress'; }, /not a successful/],
  ['forged link to a real job', r => { r[checks][0].check_runs[0].id = 24; }, /not the successful native job/],
  ['non-PR event', r => { r[run].event = 'push'; }, /not the expected pull_request workflow/],
  ['different workflow path', r => { r[run].path = '.github/workflows/other.yml'; }, /not the expected pull_request workflow/],
  ['different registered path with a misleading suffix', r => {
    r[`${root}/actions/workflows/60`].path = '.github/workflows/delivery.yml@other.yml';
  }, /registered workflow/],
  ['other PR with the same head', r => { r[run].pull_requests[0].number = 43; }, /not bound to this PR/],
  ['missing PR association', r => { r[run].pull_requests = []; }, /not bound to this PR/],
  ['prior attempt job', r => { r[jobs][0].jobs = []; }, /not the successful native job/],
  ['moved base in metadata', r => { r[run].pull_requests[0].base.sha = 'f'.repeat(40); }, /not bound to this PR/],
  ['stale merge in the job log', r => { r[log] = r[log].replace('c'.repeat(40), 'f'.repeat(40)); }, /job log does not bind/],
  ['reversed merge parents', r => {
    r[`${root}/git/commits/${'c'.repeat(40)}`].parents.reverse();
  }, /ordered parents/],
  ['retarget to a ref with the same SHA', r => { r[log] = r[log].replace('base=main', 'base=scratch'); }, /job log does not bind/],
  ['different merge workflow blob', r => {
    r[`${root}/git/trees/${'3'.repeat(40)}?recursive=1`].tree[0].sha = 'f'.repeat(40);
  }, /workflow blob differs/],
  ['stale default tip', r => { r[log] = r[log].replace('Delivery default tip=', 'Stale default tip='); }, /current default tip/],
  ['wrong checker blob in the job log', r => { r[log] = r[log].replace('e'.repeat(40), 'f'.repeat(40)); }, /default-tip checker/],
  ['green check without a passing checker log', r => {
    r[log] = r[log].replace('Delivery route passed: Rigging.', 'Delivery route refused: fixture.');
  }, /passing checker verdict/],
  ['head moves during verification', r => { r[`${root}/pulls/42`].head.sha = 'f'.repeat(40); }, /changed during verification/],
]) {
  test(`refuses ${description}`, () => {
    assert.throws(() => verifyVerdict('42', replay(edit)), reason);
  });
}

test('job logs are fetched with escape sequences allowed; JSON calls are not', () => {
  assert.ok(ghArgs('repos/o/r/actions/jobs/1/logs', 'text').includes('--allow-escape-sequences'));
  assert.ok(!ghArgs('repos/o/r/pulls/1').includes('--allow-escape-sequences'));
  assert.deepEqual(ghArgs('x', 'text').slice(0, 5), ['api', '--hostname', 'github.com', '--method', 'GET']);
});
