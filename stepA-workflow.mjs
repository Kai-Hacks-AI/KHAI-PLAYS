#!/usr/bin/env node
// Preview Panel: runs the real `run:` steps of delivery.yml against a throwaway origin, and the real verify-verdict.mjs against
// a mocked GitHub API (issue #272).   node stepA-workflow.mjs <checkout of the branch under test> [path to git]
// No network and no GitHub access. Only the checkout action is imitated: init, remote add, its fetch refspecs, checkout of the base.
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const target = resolve(process.argv[2] ?? '.'), gitBin = process.argv[3] ? resolve(process.argv[3]) : execFileSync('which', ['git'], { encoding: 'utf8' }).trim();
const root = mkdtempSync(join(tmpdir(), 'stepA-wf-')); process.on('exit', () => rmSync(root, { recursive: true, force: true }));
mkdirSync(join(root, 'bin')); symlinkSync(gitBin, join(root, 'bin/git'));
const env = { PATH: `${join(root, 'bin')}:${process.env.PATH}`, HOME: root, GIT_CONFIG_GLOBAL: join(root, 'cfg'), GIT_CONFIG_NOSYSTEM: '1' };
if (process.argv[3]) env.GIT_EXEC_PATH = join(gitBin, '../../libexec/git-core');
for (const k of ['AUTHOR', 'COMMITTER']) Object.assign(env, { [`GIT_${k}_NAME`]: 'p', [`GIT_${k}_EMAIL`]: 'p@example.invalid', [`GIT_${k}_DATE`]: '2026-01-01T00:00:00Z' });
writeFileSync(env.GIT_CONFIG_GLOBAL, '[init]\n\tdefaultBranch = main\n[advice]\n\tdetachedHead = false\n');
const run = (cwd, a, input) => execFileSync('git', a, { cwd, env, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const file = p => readFileSync(join(target, p), 'utf8');
const yml = file('.github/workflows/delivery.yml');
const steps = [...yml.matchAll(/^ {8}run: \|\n((?: {10}.*\n|\n)+)/gm)].map(m => m[1].replace(/^ {10}/gm, ''));
if (steps.length !== 2) throw new Error('delivery.yml does not have the two expected run steps');

const origin = join(root, 'origin.git'); run(root, ['init', '-q', '--bare', origin]);
run(origin, ['config', 'uploadpack.allowAnySHA1InWant', 'true']); run(origin, ['symbolic-ref', 'HEAD', 'refs/heads/main']);
function commit(tree, ...parents) {
  run(origin, ['read-tree', '--empty']);
  run(origin, ['update-index', '-z', '--index-info'], Object.entries(tree).map(([p, t]) => `100644 ${run(origin, ['hash-object', '-w', '--stdin'], t)}\t${p}\0`).join(''));
  const sha = run(origin, ['commit-tree', run(origin, ['write-tree']), ...parents.flatMap(p => ['-p', p.sha]), '-m', 'c']); return { sha, tree };
}
const on = (b, c) => commit({ ...b.tree, ...c }, b), ref = (name, c) => run(origin, c ? ['update-ref', name, c.sha] : ['update-ref', '-d', name]);
const wf = '.github/workflows/delivery.yml', reg = `${JSON.stringify({ rehearsal: 'rehearsal/north/first', unit: 'plays/alpha', issue: 1 }, null, 2)}\n`;
const start = commit({ 'README.md': '1\n', [wf]: yml, 'delivery/check.mjs': file('delivery/check.mjs'), 'delivery/units.json': file('delivery/units.json'), 'plays/alpha/f.md': '1\n', 'plays/beta/f.md': '1\n' });
const tip = on(start, { 'delivery/commissions/amber-bell.json': reg });
let k = 0;
// One job. `during` runs between the checkout and the verdict step, to imitate a race.
function job({ from, to, base, head, merge = commit(head.tree, base, head), fork, during, refs = {} }) {
  const names = { 'refs/heads/main': tip, [`refs/heads/${to}`]: base, ...(fork ? {} : { [`refs/heads/${from}`]: head }), 'refs/pull/9/head': head, 'refs/pull/9/merge': merge, ...refs };
  for (const [n, c] of Object.entries(names)) ref(n, c);
  const cwd = join(root, `w${k}`), temp = join(root, `t${k++}`); mkdirSync(cwd); mkdirSync(temp);
  const event = join(temp, 'event.json'), repo = { id: 1, default_branch: 'main' };
  writeFileSync(event, JSON.stringify({ number: 9, repository: repo, pull_request: { base: { ref: to, sha: base.sha, repo }, head: { ref: from, sha: head.sha, repo: { id: fork ? 2 : 1 } } } }));
  const jobEnv = { ...env, GITHUB_ACTIONS: 'true', RUNNER_TEMP: temp, GITHUB_EVENT_PATH: event, GITHUB_SHA: merge.sha, GITHUB_BASE_REF: to, GITHUB_HEAD_REF: from, GITHUB_WORKFLOW_SHA: merge.sha, BASE_SHA: base.sha, HEAD_SHA: head.sha, DEFAULT_BRANCH: 'main' };
  const step = i => { const path = join(temp, `s${i}.sh`); writeFileSync(path, steps[i]); chmodSync(path, 0o755); const r = spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', path], { cwd, env: jobEnv, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };
  let r = step(0), log = r.out;
  if (r.code === 0) {
    run(cwd, ['init', '-q']); run(cwd, ['remote', 'add', 'origin', `file://${origin}`]);
    run(cwd, ['fetch', '--prune', '--no-recurse-submodules', 'origin', '+refs/heads/*:refs/remotes/origin/*', '+refs/tags/*:refs/tags/*']); run(cwd, ['checkout', '-q', '--force', base.sha]);
    during?.(); r = step(1); log += r.out;
  }
  for (const n of Object.keys(names)) if (n !== 'refs/heads/main') ref(n, null);
  return { ok: r.code === 0, log, base, head, merge };
}
const line = (r, re) => r.log.split('\n').filter(l => re.test(l)).join(' | ');
let failed = 0;
const say = (id, want, r, what, extra = '') => { const got = r.ok ? 'pass' : 'refuse', good = want === got; if (!good) failed++; console.log(`${id.padEnd(4)} ${want.padEnd(7)} ${got.padEnd(7)} ${good ? 'ok  ' : 'FAIL'} ${what}${extra}\n       ${(line(r, /^Delivery route/) || r.log.trim().split('\n').at(-1)).slice(0, 170)}`); return r; };
console.log(run(root, ['--version']), '\n');

const R = 'rehearsal/north/first', W = 'workshop/north/first/topic', good = on(tip, { 'plays/alpha/n.md': '1\n' }), bad = on(tip, { 'plays/beta/n.md': '1\n' });
const cast = (head, o = {}) => job({ from: W, to: R, base: tip, head, ...o });
say('F1', 'pass', cast(good), 'control: an in-scope Casting'); say('F2', 'refuse', cast(bad), 'control: out of scope');
const always = "console.log('Delivery route passed: Casting.');\n";
say('F3', 'refuse', cast(on(tip, { 'delivery/check.mjs': always, 'plays/beta/n.md': '1\n' })), 'the head brings its own checker');
const poisoned = on(tip, { 'delivery/check.mjs': always });
say('F4', 'refuse', cast(on(poisoned, { 'plays/beta/n.md': '1\n' }), { base: poisoned }), 'the Rehearsal holds its own checker');
say('F5', 'refuse', cast(bad, { refs: { 'refs/heads/HEAD': poisoned } }), 'a pushed branch is named HEAD');
// If origin/HEAD were a symbolic ref to origin/main, this push would redirect origin/main. With explicit refspecs git does not create one.
say('F5r', 'refuse', cast(bad, { during: () => ref('refs/heads/HEAD', poisoned) }), 'the branch HEAD is pushed between the checkout and the verdict step'); ref('refs/heads/HEAD', null);
for (const n of ['origin/main', 'refs/remotes/origin/main', 'refs/heads/main']) say(`F6${'abc'[['origin/main', 'refs/remotes/origin/main', 'refs/heads/main'].indexOf(n)]}`, 'refuse', cast(bad, { refs: { [`refs/heads/${n}`]: poisoned } }), `a pushed branch is named ${n}`);
say('F7', 'refuse', cast(bad, { refs: { 'refs/tags/main': poisoned, 'refs/tags/origin/main': poisoned } }), 'pushed tags are named main and origin/main');
say('F8', 'pass', cast(good, { fork: true }), 'a fork, in scope'); say('F9', 'refuse', cast(bad, { fork: true, from: 'main' }), 'a fork, from its own main');
// races
const spent = on(tip, { 'delivery/commissions/amber-bell.json': reg.replace('1\n}', '1,\n  "withdrawn": true\n}') });
say('R1', 'refuse', cast(good, { during: () => ref('refs/heads/main', spent) }), 'main withdraws the commission after the checkout, before the verdict step'); ref('refs/heads/main', tip);
const rig = on(tip, { 'delivery/x.md': '1\n' }), later = on(tip, { 'delivery/y.md': '1\n' });
say('R2', 'pass', job({ from: 'rigging/topic', to: 'main', base: tip, head: rig }), 'control: Rigging');
say('R3', 'refuse', job({ from: 'rigging/topic', to: 'main', base: tip, head: rig, during: () => ref('refs/heads/main', later) }), 'main advances during a Rigging job'); ref('refs/heads/main', tip);
say('R4', 'refuse', cast(good, { merge: commit(good.tree, start, good) }), 'the test merge is stale'); say('R5', 'pass', cast(good, { refs: { 'refs/heads/other': good } }), 'an unrelated branch');

// ------------------------------------------------ the detector, against a mocked API
const { verifyVerdict } = await import(pathToFileURL(join(target, 'delivery/verify-verdict.mjs')));
function api({ r, to = R, from = W, log = r.log, defaultTip = tip }) {
  const repo = { id: 1, full_name: 'o/r' }, pr = { number: 9, state: 'open', merge_commit_sha: r.merge.sha, base: { ref: to, sha: r.base.sha, repo }, head: { ref: from, sha: r.head.sha, repo } };
  return (e, format) => {
    const p = e.replace('repos/{owner}/{repo}', 'repos/o/r').replace('repos/o/r', '');
    if (p === '') return { default_branch: 'main' };
    if (p === '/pulls/9') return pr; if (p.includes('/check-runs')) return [{ check_runs: [{ id: 5, name: 'Delivery route', app: { id: 15368 }, head_sha: r.head.sha, status: 'completed', conclusion: 'success', details_url: 'https://github.com/o/r/actions/runs/7/job/8' }] }];
    if (p.includes('/statuses')) return [[]]; if (p === '/actions/runs/7') return { id: 7, repository: { id: 1 }, event: 'pull_request', path: wf, head_sha: r.head.sha, workflow_id: 3, run_attempt: 1, pull_requests: [pr] };
    if (p === '/actions/workflows/3') return { id: 3, path: wf }; if (p.includes('/jobs?')) return [{ jobs: [{ id: 8, run_id: 7, name: 'Delivery route', status: 'completed', conclusion: 'success', check_run_url: 'https://api.github.com/repos/o/r/check-runs/5' }] }];
    if (p === '/git/ref/heads/main') return { ref: 'refs/heads/main', object: { type: 'commit', sha: defaultTip.sha } };
    if (p.startsWith('/git/commits/')) { const id = p.slice(13); return { sha: id, tree: { sha: run(origin, ['rev-parse', `${id}^{tree}`]) }, parents: run(origin, ['show', '-s', '--format=%P', id]).split(' ').filter(Boolean).map(sha => ({ sha })) }; }
    if (p.startsWith('/git/trees/')) { const id = p.slice(11, 51); return { sha: id, truncated: false, tree: run(origin, ['ls-tree', '-r', id]).split('\n').map(l => { const [m, path] = l.split('\t'), [mode, type, sha] = m.split(' '); return { path, mode, type, sha }; }) }; }
    if (p.endsWith('/logs')) return log.split('\n').map(l => `2026-01-01T00:00:00.0000000Z ${l}`).join('\n'); throw new Error(`unmocked ${e} ${format}`);
  };
}
const verify = (id, want, what, o) => { let out, ok; try { out = verifyVerdict('9', api(o)); ok = true; } catch (e) { out = e.message; ok = false; } const good = ok === (want === 'verified'); if (!good) failed++; console.log(`${id.padEnd(4)} ${want.padEnd(8)} ${(ok ? 'verified' : 'rejected').padEnd(8)} ${good ? 'ok  ' : 'FAIL'} ${what}\n       ${out.slice(0, 150)}`); };
console.log();
const real = cast(good); verify('D1', 'verified', 'control: a real verdict', { r: real });
verify('D2', 'rejected', 'the same after main moved', { r: real, defaultTip: later });
// A forged workflow that prints the lines the detector wants. It sits on the Rehearsal itself, so base, head and merge agree on it.
const forge = yml.replace(/run: \|\n[\s\S]*/, 'run: echo forged\n');
const b = on(tip, { [wf]: forge }), h = on(b, { 'plays/beta/n.md': '1\n' }), m = commit(h.tree, b, h), blob = run(origin, ['rev-parse', `${tip.sha}:delivery/check.mjs`]);
const lines = (b, h, m) => `Delivery evidence head=${h.sha} base=${b.sha} merge=${m.sha} parents=${b.sha} ${h.sha}\nDelivery refs head=${W} base=${R}\nDelivery default tip=${tip.sha}\nDelivery checker blob=${blob} workflow=${m.sha}\nDelivery route passed: Casting.\n`;
verify('D3', 'rejected', 'a forged workflow on the Rehearsal and the head', { r: { base: b, head: h, merge: m, log: lines(b, h, m) } });
const h2 = on(tip, { [wf]: forge }), m2 = commit(h2.tree, tip, h2); verify('D4', 'rejected', 'a forged workflow on the head alone', { r: { base: tip, head: h2, merge: m2, log: lines(tip, h2, m2) } });
console.log(`\n${failed} unexpected.`); process.exitCode = failed ? 1 : 0;
