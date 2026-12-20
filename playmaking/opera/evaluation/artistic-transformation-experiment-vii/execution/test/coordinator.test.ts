// Exercises the coordinator end to end against a stub `codex`. No model session is launched, and every output goes to a
// temporary folder outside the Workshop. Launches check the committed freeze, so commit digests.json before running.
// Run: node --test execution/test/coordinator.test.ts
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = fileURLToPath(new URL('.', import.meta.url));
const coordinator = join(here, '..', 'coordinator.ts');
const stub = join(here, 'stub-codex.mjs');
const workshop = join(here, '..', '..');
const base = mkdtempSync(join(tmpdir(), 'khai-vii-test-'));
const runs = join(base, 'runs');
const secrets = join(base, 'secrets');
const reading = join(base, 'reading');
const review = join(base, 'review');
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const stubEnv = { KHAI_VII_CODEX: stub, KHAI_VII_RUNS: runs, KHAI_VII_SECRETS: secrets };
const baseGit = (...args: string[]) => execFileSync('git', ['-C', base, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...args], { encoding: 'utf8' });

function run(args: string[], env: Record<string, string> = {}, useStub = true) {
  const child = spawnSync(process.execPath, [coordinator, ...args], { encoding: 'utf8', env: { ...process.env, ...(useStub ? stubEnv : {}), ...env } });
  return { status: child.status, out: child.stdout + child.stderr };
}

function runAsync(args: string[], env: Record<string, string>) {
  return new Promise<{ status: number | null; out: string }>(done => {
    const child = spawn(process.execPath, [coordinator, ...args], { env: { ...process.env, ...stubEnv, ...env } });
    let out = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { out += chunk; });
    child.on('close', status => done({ status, out }));
  });
}

/** The pid of a process that has already exited. */
function deadPid() {
  const child = spawnSync(process.execPath, ['-e', 'console.log(process.pid)'], { encoding: 'utf8' });
  return Number(child.stdout.trim());
}

const SCENARIOS: [string, string, string][] = [
  ['i-g', 'P1', 'return-then-accept'], ['i-g', 'P2', 'accept'],
  ['ii-g2', 'P1', 'always-return'], ['ii-g2', 'P2', 'decline'],
  ['iv-d2', 'P1', 'escalate'], ['iv-d2', 'P2', 'no-delivery'],
  ['i-v', 'P1', 'crash'], ['i-v', 'P2', 'accept'],
  ['wm', 'P1', 'return-then-accept'], ['wm', 'P2', 'wrong-model'],
];
const outcome = (s: string, p: string) => read(join(runs, s, p, 'pipeline.json'));

test('the preparation checks clean: every digest, the pinned Flyman, both derivations, and no record in the Workshop', () => {
  const result = run(['check'], {}, false);
  assert.equal(result.status, 0, result.out);
  const report = JSON.parse(result.out.trim().split('\n').at(-1)!);
  assert.deepEqual(report.problems, []);
  assert.ok(report.flymanFiles > 5 && report.dependencyFiles > 5 && report.baselines === 3);
});

test('a real session never starts without --launch', () => {
  const result = run(['pipeline', 'i-g', 'P1'], {}, false);
  assert.equal(result.status, 2);
  assert.match(result.out, /only with --launch/);
  assert.ok(!existsSync(join(workshop, 'runs')));
});

test('stub mode refuses to write into the Workshop', () => {
  const result = run(['pipeline', 'i-g', 'P1'], { KHAI_VII_RUNS: join(workshop, 'runs') });
  assert.notEqual(result.status, 0);
  assert.match(result.out, /outside the Workshop/);
});

test('every pipeline outcome is recorded with pinned settings, and a deviation stops the pipeline', () => {
  for (const [source, p, scenario] of SCENARIOS) {
    const result = run(['pipeline', source, p], { KHAI_VII_STUB_SCENARIO: scenario });
    assert.equal(result.status, 0, `${source} ${p}: ${result.out}`);
  }
  assert.equal(outcome('i-g', 'P1').outcome, 'accepted');
  assert.equal(outcome('i-g', 'P1').returnsUsed, 2);
  assert.equal(outcome('i-g', 'P1').lastDelivery, 3);
  assert.ok(existsSync(join(runs, 'i-g', 'P1', 'colophon.md')));
  assert.equal(outcome('ii-g2', 'P1').outcome, 'return-beyond-limit', 'a third return is refused');
  assert.equal(outcome('ii-g2', 'P1').returnsUsed, 2);
  assert.equal(outcome('ii-g2', 'P2').outcome, 'declined');
  assert.equal(outcome('iv-d2', 'P1').outcome, 'escalated');
  assert.equal(outcome('iv-d2', 'P2').outcome, 'failed');
  assert.equal(outcome('iv-d2', 'P2').lastDelivery, null);
  assert.equal(outcome('i-v', 'P1').outcome, 'failed');
  assert.match(outcome('i-v', 'P1').reason, /no delivery/);
  assert.equal(outcome('wm', 'P2').outcome, 'failed');
  assert.match(outcome('wm', 'P2').reason, /settings deviation: turn 1: model some-other-model, not gpt-6\.2-sol/);
  for (const [s, p] of [['i-g', 'P2'], ['wm', 'P1']]) {
    const last = outcome(s!, p!).lastDelivery;
    assert.equal(read(join(runs, s!, p!, 'rounds', String(last), 'verification.json')).outcome, 'PASS', `${s} ${p} verified`);
  }
  const session = read(join(runs, 'i-g', 'P1', 'editor-session.json'));
  assert.equal(session.native.found, true);
  assert.deepEqual(session.native.deviations, []);
  assert.ok(session.native.inputsMatch && session.native.assistantMatch);
  assert.equal(session.native.settings.length, 3, 'one native turn context per Editor turn');
  for (const turn of session.turns) {
    assert.match(turn.command, /-m gpt-6\.2-sol -c model_reasoning_effort="medium" -c approval_policy="on-request"/);
    assert.deepEqual(turn.deviations, []);
  }
  assert.match(session.turns[1].command, /^codex exec resume /, 'resumed turns carry the same pinned settings');
  assert.equal(typeof outcome('i-g', 'P1').freeze.digestsSha256, 'string');
  const again = run(['pipeline', 'i-g', 'P1'], { KHAI_VII_STUB_SCENARIO: 'decline' });
  assert.match(again.out, /never relaunched/);
  assert.equal(outcome('i-g', 'P1').outcome, 'accepted');
});

test('a concurrent second launch of the same pipeline runs nothing', async () => {
  const [a, b] = await Promise.all([0, 1].map(() => runAsync(['pipeline', 'hz', 'P1'], { KHAI_VII_STUB_SCENARIO: 'slow' })));
  assert.equal(outcome('hz', 'P1').outcome, 'accepted');
  const concluded = [a!, b!].filter(r => /hz P1 accepted/.test(r.out));
  assert.equal(concluded.length, 1, `${a!.out}\n${b!.out}`);
  const other = [a!, b!].find(r => !/hz P1 accepted/.test(r.out))!;
  assert.match(other.out, /has not concluded|already concluded/);
  assert.equal(read(join(runs, 'hz', 'P1', 'publisher-session.json')).inputs.length, 3, 'one commission, one reading, one decision');
});

test('an interrupted pipeline is never relaunched and is closed as failed with its last delivery', () => {
  const dir = join(runs, 'hz', 'P2');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: process.pid }));
  assert.match(run(['pipeline', 'hz', 'P2']).out, /never relaunched/);
  assert.match(run(['close', 'hz', 'P2']).out, /may still be running/, 'a live starter blocks closing');
  rmSync(dir, { recursive: true });

  const killed = run(['pipeline', 'hz', 'P2'], { KHAI_VII_STUB_SCENARIO: 'die' });
  assert.notEqual(killed.status, 0, 'the coordinator was stopped mid-pipeline');
  assert.ok(existsSync(join(dir, 'started.json')) && !existsSync(join(dir, 'pipeline.json')));
  const relaunch = run(['pipeline', 'hz', 'P2'], { KHAI_VII_STUB_SCENARIO: 'accept' });
  assert.notEqual(relaunch.status, 0);
  assert.match(relaunch.out, /never relaunched/);
  assert.equal(run(['close', 'hz', 'P2']).status, 0);
  assert.equal(outcome('hz', 'P2').outcome, 'interrupted');
  assert.equal(outcome('hz', 'P2').lastDelivery, 1);
  assert.equal(read(join(dir, 'rounds', '1', 'verification.json')).outcome, 'PASS');
  assert.ok(existsSync(join(dir, 'editor-session.json')), 'the session evidence up to the interruption is kept');
});

test('rooms receive only their role\'s material', () => {
  const room = (p: string) => read(join(runs, 'wm', 'P1', `${p}-room.json`)).staged.map((s: { path: string }) => s.path) as string[];
  const editor = room('editor');
  const publisher = room('publisher');
  assert.ok(editor.includes('skills/khai-editor/SKILL.md') && !editor.some(p => p.includes('khai-publisher')) && !editor.includes('brief.md'));
  assert.ok(publisher.includes('skills/khai-publisher/SKILL.md') && !publisher.some(p => p.includes('khai-editor')));
  assert.ok(publisher.includes('delivered/1/work.md') && publisher.includes('delivered/1/verification.json'));
  assert.ok(editor.includes('play/play.md') && editor.includes('source/promptbook.md'));
  for (const path of [...editor, ...publisher]) assert.ok(!/views|packets|production-promptbook/.test(path), path);
  const brief = read(join(runs, 'wm', 'P1', 'publisher-room.json')).staged.find((s: { path: string }) => s.path === 'brief.md');
  assert.match(brief.from, /agreements\.json/);
});

test('the Publisher reads the work before its record', () => {
  const inputs = read(join(runs, 'i-g', 'P1', 'publisher-session.json')).inputs as string[];
  const reading1 = inputs.findIndex(i => i.includes('has delivered round 1'));
  const decision1 = inputs.findIndex(i => i.includes('for round 1 are now'));
  assert.ok(reading1 > 0 && decision1 === reading1 + 1);
  assert.match(inputs[decision1]!, /Returns remaining under the commission: 2/);
  assert.match(inputs.at(-1)!, /Returns remaining under the commission: 0/);
});

test('reading: works only, a nonce-bearing key behind a digest, and missing deliveries counted without names', () => {
  const result = run(['reading']);
  assert.equal(result.status, 0, result.out);
  const key = readFileSync(join(secrets, 'reading-key.json'));
  assert.equal(readFileSync(join(reading, 'reading-key.sha256'), 'utf8').split(/\s+/)[0], sha256(key));
  assert.ok(!existsSync(join(reading, 'reading-key.json')), 'the key stays closed');
  const parsed = JSON.parse(key.toString());
  assert.match(parsed.nonce, /^[0-9a-f]{64}$/, 'the digest hides the permutation');
  assert.deepEqual(parsed.sources['iv-d2'].missing, ['P2']);
  assert.deepEqual(parsed.sources['i-v'].missing, ['P1']);
  assert.deepEqual(parsed.sources.wm.missing, ['P2']);
  assert.deepEqual(parsed.sources.hz.missing, [], 'the interrupted pipeline is read with its last delivery');
  assert.equal(Object.keys(parsed.sources['i-g'].labels).length, 3, 'two pipelines and the Experiment VI baseline');
  assert.equal(readdirSync(join(reading, 'iv-d2')).length, 2, 'the escalated delivery and the baseline are read');
  const index = readFileSync(join(reading, 'README.md'), 'utf8');
  assert.match(index, /`iv-d2`.*1 commissioned pipeline delivered no work/);
  assert.ok(!/P1|P2|VI-E2/.test(index), 'no label is given away');
  for (const [label, arm] of Object.entries(parsed.sources.hz.labels as Record<string, string>)) {
    const last = outcome('hz', arm).lastDelivery;
    assert.ok(readFileSync(join(reading, 'hz', `${label}.md`)).equals(readFileSync(join(runs, 'hz', arm, 'rounds', String(last), 'work.md'))));
  }
  assert.notEqual(run(['reading']).status, 0, 'a key is never regenerated');
});

test('a replacement key and digest committed after the original are refused', () => {
  const keyFile = join(secrets, 'reading-key.json');
  const digestFile = join(reading, 'reading-key.sha256');
  const original = { key: readFileSync(keyFile), digest: readFileSync(digestFile) };
  baseGit('init', '-q');
  baseGit('add', 'reading');
  baseGit('commit', '-q', '-m', 'reading copies and key digest');
  const forged = original.key.toString().replace(/"nonce": "[0-9a-f]+"/, `"nonce": "${'0'.repeat(64)}"`);
  writeFileSync(keyFile, forged);
  writeFileSync(digestFile, `${sha256(forged)}  reading-key.json\n`);
  baseGit('commit', '-q', '-am', 'replacement digest');
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  baseGit('add', 'reading/owner-notes.md');
  baseGit('commit', '-q', '-m', 'Owner notes');
  const refused = run(['disclose']);
  assert.notEqual(refused.status, 0);
  assert.match(refused.out, /committed again after the original/);
  assert.ok(!existsSync(join(reading, 'reading-key.json')), 'nothing is disclosed');
  // Against the original digest, a replaced key alone is refused as well.
  rmSync(join(base, '.git'), { recursive: true, force: true });
  rmSync(join(reading, 'owner-notes.md'));
  writeFileSync(digestFile, original.digest);
  baseGit('init', '-q');
  baseGit('add', 'reading');
  baseGit('commit', '-q', '-m', 'reading copies and key digest');
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  baseGit('add', 'reading/owner-notes.md');
  baseGit('commit', '-q', '-m', 'Owner notes');
  assert.match(run(['disclose']).out, /does not match the original committed digest/);
  // Restore the genuine key and a fresh history for the next case.
  writeFileSync(keyFile, original.key);
  rmSync(join(base, '.git'), { recursive: true, force: true });
  rmSync(join(reading, 'owner-notes.md'));
});

test('the key is disclosed only after the notes are committed after the digest, and the Reviewer waits for it', () => {
  baseGit('init', '-q');
  assert.match(run(['disclose']).out, /digest was never committed/);
  baseGit('add', 'reading');
  baseGit('commit', '-q', '-m', 'reading copies and key digest');
  assert.notEqual(run(['reviewer', 'iv-d2']).status, 0);
  assert.match(run(['disclose']).out, /notes are not lodged/);
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  assert.match(run(['disclose']).out, /notes are not lodged/, 'an uncommitted file is not lodged');
  baseGit('add', 'reading/owner-notes.md');
  baseGit('commit', '-q', '-m', 'Owner notes');
  const disclosed = run(['disclose']);
  assert.equal(disclosed.status, 0, disclosed.out);
  assert.ok(readFileSync(join(reading, 'reading-key.json')).equals(readFileSync(join(secrets, 'reading-key.json'))));

  const reviewed = run(['reviewer', 'iv-d2']);
  assert.equal(reviewed.status, 0, reviewed.out);
  const blind = read(join(review, 'iv-d2', 'blind-key.json'));
  assert.deepEqual(blind.missing, ['P2']);
  assert.equal(blind.U, 'P1');
  assert.equal(read(join(review, 'iv-d2', 'session.json')).outcome, 'completed');
  assert.deepEqual(read(join(review, 'iv-d2', 'reviewer-session.json')).native.deviations, []);
  assert.match(run(['reviewer', 'iv-d2']).out, /never relaunched/);
});

test('an interrupted Reviewer session is never relaunched and is closed as failed', () => {
  const dir = join(review, 'hz');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: process.pid }));
  assert.match(run(['close-review', 'hz']).out, /may still be running/);
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: deadPid() }));
  const relaunch = run(['reviewer', 'hz']);
  assert.notEqual(relaunch.status, 0);
  assert.match(relaunch.out, /never relaunched/);
  assert.equal(run(['close-review', 'hz']).status, 0);
  assert.equal(read(join(dir, 'session.json')).outcome, 'interrupted');
});
