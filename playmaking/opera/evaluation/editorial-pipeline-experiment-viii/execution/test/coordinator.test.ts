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
const base = mkdtempSync(join(tmpdir(), 'khai-viii-test-'));
const runs = join(base, 'runs');
const secrets = join(base, 'secrets');
const reading = join(base, 'reading');
const review = join(base, 'review');
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const stubEnv = { KHAI_VIII_CODEX: stub, KHAI_VIII_RUNS: runs, KHAI_VIII_SECRETS: secrets };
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

function deadPid() {
  const child = spawnSync(process.execPath, ['-e', 'console.log(process.pid)'], { encoding: 'utf8' });
  return Number(child.stdout.trim());
}

const outcome = (p: string) => read(join(runs, 'i-g', p, 'pipeline.json'));
const round = (p: string, n: number, file: string) => read(join(runs, 'i-g', p, 'rounds', String(n), file));

test('the preparation checks clean: every digest, the Skill change, the issued classification and no record in the Workshop', () => {
  const result = run(['check'], {}, false);
  assert.equal(result.status, 0, result.out);
  const report = JSON.parse(result.out.trim().split('\n').at(-1)!);
  assert.deepEqual(report.problems, []);
  assert.equal(report.fromVii, 12, 'eleven frozen Experiment VII inputs and the commission');
  assert.equal(report.verifierFiles, 5);
  assert.ok(report.dependencyFiles > 5 && report.baseline === 1);
});

test('a real session never starts without --launch, and stub mode never writes into the Workshop', () => {
  const result = run(['pipeline', 'i-g', 'P1'], {}, false);
  assert.equal(result.status, 2);
  assert.match(result.out, /only with --launch/);
  assert.ok(!existsSync(join(workshop, 'runs')));
  const inside = run(['pipeline', 'i-g', 'T1'], { KHAI_VIII_RUNS: join(workshop, 'runs') });
  assert.notEqual(inside.status, 0);
  assert.match(inside.out, /outside the Workshop/);
  assert.match(run(['pipeline', 'ii-g2', 'P1']).out, /unknown pipeline/, 'one source only');
});

test('a delivery verified by the Editor on exactly its files is verified-final, round after round', () => {
  const result = run(['pipeline', 'i-g', 'P1'], { KHAI_VIII_STUB_DECISION: 'return-then-accept' });
  assert.equal(result.status, 0, result.out);
  const record = outcome('P1');
  assert.equal(record.outcome, 'accepted');
  assert.equal(record.returnsUsed, 2);
  for (const r of record.rounds) {
    assert.deepEqual([r.delivered, r.selfVerification, r.verification, r.technical], [true, 'verified-final', 'PASS', 'pass'], `round ${r.round}`);
    assert.deepEqual(r.roomChanged, []);
  }
  assert.equal(record.rounds[2].selfVerificationRuns, 3, 'every run in the session is compared, and only the last one binds');
  const work = readFileSync(join(runs, 'i-g', 'P1', 'rounds', '3', 'work.md'));
  assert.match(work.toString(), /^# Revised\n\n/, 'the files are taken whole, as the Editor left them');
  assert.equal(round('P1', 3, 'extraction.json').files['work.md'].sha256, sha256(work));
  assert.ok(existsSync(join(runs, 'i-g', 'P1', 'colophon.md')));
  assert.match(run(['pipeline', 'i-g', 'P1'], { KHAI_VIII_STUB_DECISION: 'decline' }).out, /never relaunched/);
});

test('a change after the Editor\'s PASS unbinds it; no run is not-run; a failing run is not-verified-final', () => {
  const cases: [string, string, string, string, string][] = [
    ['T1', 'edit-after-pass', 'unbound', 'FAIL', 'fidelity-evidence'],
    ['T2', 'no-verify', 'not-run', 'PASS', 'pass'],
    ['T3', 'contract', 'not-verified-final', 'FAIL', 'contract'],
  ];
  for (const [p, editor, status, verification, technical] of cases) {
    const result = run(['pipeline', 'i-g', p], { KHAI_VIII_STUB_EDITOR: editor, KHAI_VIII_STUB_DECISION: 'decline' });
    assert.equal(result.status, 0, result.out);
    const r = outcome(p).rounds[0];
    assert.deepEqual([r.selfVerification, r.verification, r.technical], [status, verification, technical], editor);
    assert.equal(outcome(p).outcome, 'declined');
  }
  assert.deepEqual(round('T1', 1, 'self-verification.json').runs[0].attempt.differs, ['edition']);
  assert.equal(round('T3', 1, 'self-verification.json').outcome, 'FAIL');
  assert.match(readFileSync(join(runs, 'i-g', 'T3', 'rounds', '1', 'verification.json'), 'utf8'), /record-shape: \d+ problems?; first: passages\[1\]\.from\[0\]/);
});

test('a verifier changed in the Editor\'s room is reported, and its PASS binds to nothing', () => {
  const result = run(['pipeline', 'i-g', 'T4'], { KHAI_VIII_STUB_EDITOR: 'tamper' });
  assert.equal(result.status, 0, result.out);
  const r = outcome('T4').rounds[0];
  assert.deepEqual(r.roomChanged, ['skills/khai-flyman/scripts/identity.ts']);
  assert.equal(r.selfVerification, 'unbound');
  assert.deepEqual(round('T4', 1, 'self-verification.json').runs[0].attempt.differs, ['verifier']);
  assert.equal(r.verification, 'PASS', 'the Coordinator verifies with its own copy');
});

test('a work given only in the answer is no delivery; a session failure and a settings deviation fail the pipeline', () => {
  const cases: [string, string, RegExp][] = [
    ['T5', 'answer-only', /round 1: no delivery \(work\.md, edition-record\.json, editorial-note\.md\)/],
    ['T6', 'crash', /round 1: no delivery \(session failed\)/],
    ['T7', 'wrong-sandbox', /settings deviation: turn 1: sandbox danger-full-access, not workspace-write/],
    ['T8', 'wrong-model', /settings deviation: turn 1: model some-other-model, not gpt-6\.2-sol/],
  ];
  for (const [p, editor, reason] of cases) {
    assert.equal(run(['pipeline', 'i-g', p], { KHAI_VIII_STUB_EDITOR: editor }).status, 0);
    assert.equal(outcome(p).outcome, 'failed', editor);
    assert.match(outcome(p).reason, reason);
  }
  assert.equal(outcome('T5').lastDelivery, null);
});

test('pinned settings and sandboxes, read back from the native record, on every new and resumed turn', () => {
  const editor = read(join(runs, 'i-g', 'P1', 'editor-session.json'));
  const publisher = read(join(runs, 'i-g', 'P1', 'publisher-session.json'));
  for (const [session, sandbox] of [[editor, 'workspace-write'], [publisher, 'read-only']] as const) {
    assert.equal(session.native.found, true);
    assert.deepEqual(session.native.deviations, []);
    assert.ok(session.native.inputsMatch && session.native.assistantMatch);
    for (const turn of session.turns) {
      assert.match(turn.command, new RegExp(`-m gpt-6\\.2-sol -c model_reasoning_effort="medium" -c approval_policy="on-request" -c sandbox_mode="${sandbox}"`));
      assert.deepEqual(turn.deviations, []);
    }
    assert.match(session.turns[1].command, /^codex exec resume /);
  }
  assert.equal(editor.native.settings.length, 3);
  assert.equal(editor.native.commands.filter((c: { command: string }) => c.command.includes('verify-edition')).length, 3);
});

test('rooms receive only their role\'s material, and the Editor\'s verifier is the frozen one', () => {
  const staged = (role: string) => read(join(runs, 'i-g', 'P1', `${role}-room.json`)).staged as { path: string; from: string }[];
  const editor = staged('editor').map(s => s.path);
  const publisher = staged('publisher').map(s => s.path);
  for (const path of ['skills/khai-editor/SKILL.md', 'commission.md', 'commission/human-turns.json', 'source/source.json', 'skills/khai-flyman/scripts/verify-edition.ts', 'skills/khai-flyman/package.json', 'skills/khai-flyman/node_modules/@kaihacksai/kaal-shares/package.json']) {
    assert.ok(editor.includes(path), path);
  }
  assert.ok(!editor.some(p => p.includes('khai-publisher') || p === 'brief.md' || p.endsWith('.test.ts') || p.includes('prepare-sources')));
  assert.ok(publisher.includes('skills/khai-publisher/SKILL.md') && publisher.includes('commission.md') && publisher.includes('brief.md'));
  assert.ok(!publisher.some(p => p.includes('khai-editor') || p.includes('scripts/') || p.includes('human-turns')));
  assert.ok(publisher.includes('delivered/1/work.md') && publisher.includes('delivered/1/verification.json'));
  const commission = staged('editor').find(s => s.path === 'commission.md')!;
  assert.match(commission.from, /artistic-transformation-experiment-vii\/runs\/i-g\/P1\/commission\.md$/);
  assert.ok(readFileSync(join(runs, 'i-g', 'P1', 'commission.md')).equals(readFileSync(join(workshop, '..', 'artistic-transformation-experiment-vii', 'runs', 'i-g', 'P1', 'commission.md'))));
  for (const path of [...editor, ...publisher]) assert.ok(!/views|packets|production-promptbook|experiment-vi\//.test(path), path);
});

test('the Publisher prepares, then reads each work before its record', () => {
  const inputs = read(join(runs, 'i-g', 'P1', 'publisher-session.json')).inputs as string[];
  assert.match(inputs[0]!, /^You are the Publisher/);
  assert.match(inputs[0]!, /## Prepared$/m);
  const reading1 = inputs.findIndex(i => i.includes('has delivered round 1'));
  const decision1 = inputs.findIndex(i => i.includes('for round 1 are now'));
  assert.ok(reading1 === 1 && decision1 === 2);
  assert.match(inputs.at(-1)!, /Returns remaining under the commission: 0/);
  const editor = read(join(runs, 'i-g', 'P1', 'editor-session.json')).inputs as string[];
  assert.match(editor[1]!, /Concern from round 1\./);
});

test('a concurrent second launch of the same pipeline runs nothing', async () => {
  const [a, b] = await Promise.all([0, 1].map(() => runAsync(['pipeline', 'i-g', 'T9'], { KHAI_VIII_STUB_EDITOR: 'slow' })));
  assert.equal(outcome('T9').outcome, 'accepted');
  const concluded = [a!, b!].filter(r => /i-g T9 accepted/.test(r.out));
  assert.equal(concluded.length, 1, `${a!.out}\n${b!.out}`);
  assert.equal(read(join(runs, 'i-g', 'T9', 'publisher-session.json')).inputs.length, 3, 'one opening, one reading, one decision');
});

test('an interrupted pipeline is never relaunched and is closed as failed with its last delivery', () => {
  const dir = join(runs, 'i-g', 'P2');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: process.pid }));
  assert.match(run(['close', 'i-g', 'P2']).out, /may still be running/, 'a live starter blocks closing');
  rmSync(dir, { recursive: true });
  const killed = run(['pipeline', 'i-g', 'P2'], { KHAI_VIII_STUB_EDITOR: 'die' });
  assert.notEqual(killed.status, 0);
  assert.ok(existsSync(join(dir, 'started.json')) && !existsSync(join(dir, 'pipeline.json')));
  assert.match(run(['pipeline', 'i-g', 'P2']).out, /never relaunched/);
  assert.equal(run(['close', 'i-g', 'P2']).status, 0);
  assert.equal(outcome('P2').outcome, 'interrupted');
  assert.equal(outcome('P2').lastDelivery, 1);
  assert.equal(round('P2', 1, 'verification.json').outcome, 'PASS');
});

test('reading: the two works and the Experiment VI baseline, a nonce-bearing key behind a digest', () => {
  const result = run(['reading']);
  assert.equal(result.status, 0, result.out);
  const key = readFileSync(join(secrets, 'reading-key.json'));
  assert.equal(readFileSync(join(reading, 'reading-key.sha256'), 'utf8').split(/\s+/)[0], sha256(key));
  assert.ok(!existsSync(join(reading, 'reading-key.json')));
  const parsed = JSON.parse(key.toString());
  assert.match(parsed.nonce, /^[0-9a-f]{64}$/);
  assert.deepEqual(Object.values(parsed.sources['i-g'].labels).sort(), ['P1', 'P2', 'VI-E2-final']);
  assert.deepEqual(readdirSync(join(reading, 'i-g')).sort(), ['A.md', 'B.md', 'C.md']);
  const index = readFileSync(join(reading, 'README.md'), 'utf8');
  assert.ok(!/P1|P2|VI-E2|T\d/.test(index), 'no label is given away');
  for (const [label, arm] of Object.entries(parsed.sources['i-g'].labels as Record<string, string>)) {
    if (arm === 'VI-E2-final') continue;
    assert.ok(readFileSync(join(reading, 'i-g', `${label}.md`)).equals(readFileSync(join(runs, 'i-g', arm, 'rounds', String(outcome(arm).lastDelivery), 'work.md'))));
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
  assert.match(run(['disclose']).out, /committed again after the original/);
  assert.ok(!existsSync(join(reading, 'reading-key.json')));
  writeFileSync(keyFile, original.key);
  writeFileSync(digestFile, original.digest);
  rmSync(join(base, '.git'), { recursive: true, force: true });
  rmSync(join(reading, 'owner-notes.md'));
});

test('the key is disclosed only after the notes; the Reviewer rates fidelity first, then classifies the concerns', () => {
  baseGit('init', '-q');
  assert.match(run(['disclose']).out, /digest was never committed/);
  baseGit('add', 'reading');
  baseGit('commit', '-q', '-m', 'reading copies and key digest');
  assert.notEqual(run(['reviewer', 'i-g']).status, 0, 'the Reviewer waits for the key');
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  assert.match(run(['disclose']).out, /notes are not lodged/);
  baseGit('add', 'reading/owner-notes.md');
  baseGit('commit', '-q', '-m', 'Owner notes');
  assert.equal(run(['disclose']).status, 0);
  const reviewed = run(['reviewer', 'i-g']);
  assert.equal(reviewed.status, 0, reviewed.out);
  assert.equal(read(join(review, 'i-g', 'session.json')).outcome, 'completed');
  assert.doesNotMatch(readFileSync(join(review, 'i-g', 'assessment.md'), 'utf8'), /history was visible/, 'fidelity is rated before the history is given');
  assert.doesNotMatch(readFileSync(join(review, 'i-g', 'concerns.md'), 'utf8'), /no history/);
  const staged = read(join(review, 'i-g', 'reviewer-room.json')).staged.map((s: { path: string }) => s.path) as string[];
  const label = Object.entries(read(join(review, 'i-g', 'blind-key.json'))).find(([, p]) => p === 'P1')![0];
  for (const n of [1, 2, 3]) assert.ok(staged.includes(`history/${label}/round-${n}/publisher-decision.md`) && staged.includes(`history/${label}/round-${n}/self-verification.json`));
  assert.ok(!staged.some(p => /T\d/.test(p)));
  const session = read(join(review, 'i-g', 'reviewer-session.json'));
  assert.equal(session.inputs.length, 2);
  assert.deepEqual(session.native.deviations, []);
  assert.match(run(['reviewer', 'i-g']).out, /never relaunched/);
});

test('an interrupted Reviewer session is never relaunched and is closed as failed', () => {
  const dir = join(review, 'i-g');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: process.pid }));
  assert.match(run(['close-review', 'i-g']).out, /may still be running/);
  writeFileSync(join(dir, 'started.json'), JSON.stringify({ startedAt: 'now', pid: deadPid() }));
  assert.match(run(['reviewer', 'i-g']).out, /never relaunched/);
  assert.equal(run(['close-review', 'i-g']).status, 0);
  assert.equal(read(join(dir, 'session.json')).outcome, 'interrupted');
});
