// Exercises the coordinator end to end against a stub `codex`. No model session is launched, and every output goes to a
// temporary folder outside the Workshop. Launches check the committed freeze, so commit digests.json before running.
// Run: node --test execution/test/coordinator.test.ts
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = fileURLToPath(new URL('.', import.meta.url));
const coordinator = join(here, '..', 'coordinator.ts');
const stub = join(here, 'stub-codex.mjs');
const workshop = join(here, '..', '..');
const evaluation = join(workshop, '..');
const base = mkdtempSync(join(tmpdir(), 'khai-ix-test-'));
const runs = join(base, 'runs');
const secrets = join(base, 'secrets');
const reading = join(base, 'reading');
const review = join(base, 'review');
const confirmedDir = join(base, 'confirmed');
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const stubEnv = { KHAI_IX_CODEX: stub, KHAI_IX_RUNS: runs, KHAI_IX_SECRETS: secrets };
const gitIn = (dir: string, ...args: string[]) => execFileSync('git', ['-C', dir, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', ...args], { encoding: 'utf8' });
const baseGit = (...args: string[]) => gitIn(base, ...args);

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

const outcome = (p: string, source = 'i-g') => read(join(runs, source, p, 'pipeline.json'));
const round = (p: string, n: number, file: string, source = 'i-g') => read(join(runs, source, p, 'rounds', String(n), file));
const staged = (dir: string, role: string) => (read(join(dir, `${role}-room.json`)).staged as { path: string; from: string }[]);

test('the preparation checks clean: every digest, the approved Skill wording, the issued classifications and no record', () => {
  const result = run(['check'], {}, false);
  assert.equal(result.status, 0, result.out);
  const report = JSON.parse(result.out.trim().split('\n').at(-1)!);
  assert.deepEqual(report.problems, []);
  assert.equal(report.fromVii, 15, 'nine corpus files, two manifests, the classification and three messages');
  assert.equal(report.fromViii, 3);
  assert.equal(report.comparisons, 4, 'two comparison works, and Experiment VIII\'s key with its digest');
  assert.equal(report.verifierFiles, 5);
  assert.ok(report.dependencyFiles > 5);
});

test('a real session never starts without --launch, and stub mode never writes into the Workshop', () => {
  for (const args of [['commission', 'i-g'], ['pipeline', 'i-g', 'P1'], ['reviewer']]) {
    const result = run(args, {}, false);
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.out, /only with --launch/);
  }
  assert.ok(!existsSync(join(workshop, 'runs')) && !existsSync(join(workshop, 'commissions.json')));
  const inside = run(['commission', 'i-g'], { KHAI_IX_RUNS: join(workshop, 'runs') });
  assert.notEqual(inside.status, 0);
  assert.match(inside.out, /outside the Workshop/);
  assert.match(run(['commission', 'ii-g2']).out, /unknown source/, 'three sources only');
  assert.match(run(['pipeline', 'wm', 'P2']).out, /unknown pipeline/, 'one pipeline for wm');
});

test('one fresh Publisher session writes each source\'s commission, from a brief with the Owner\'s permission', () => {
  assert.match(run(['pipeline', 'i-g', 'P1']).out, /no commission is confirmed/);
  for (const source of ['i-g', 'iv-d2', 'wm']) {
    const result = run(['commission', source]);
    assert.equal(result.status, 0, result.out);
    const dir = join(runs, source, 'commission');
    const record = read(join(dir, 'commission.json'));
    assert.equal(record.outcome, 'written');
    assert.equal(record.sha256, sha256(readFileSync(join(dir, 'commission.md'))));
    assert.match(readFileSync(join(dir, 'commission.md'), 'utf8'), /^Stub commission/);
    const paths = staged(dir, 'publisher').map(s => s.path);
    assert.ok(paths.includes('brief.md') && paths.includes('skills/khai-publisher/SKILL.md') && paths.includes('source/promptbook.md'));
    assert.ok(!paths.some(p => p === 'commission.md' || p.includes('khai-editor') || p.includes('scripts/') || p.includes('human-turns') || p === 'source/source.json'));
    const session = read(join(dir, 'publisher-session.json'));
    assert.equal(session.inputs.length, 1);
    assert.match(session.inputs[0], /Write the commission/);
    assert.deepEqual(session.native.deviations, []);
    assert.match(session.turns[0].command, /sandbox_mode="read-only"/);
  }
  const briefText = (source: string) => readFileSync(join(read(join(runs, source, 'commission', 'publisher-room.json')).room.replace(/^~/, homedir()), 'brief.md'), 'utf8');
  assert.match(briefText('iv-d2'), /\*\*Narrated action\.\*\* The Human explicitly permits the wording of their narrated action to be transformed/);
  assert.match(briefText('iv-d2'), /was simulated/);
  for (const source of ['i-g', 'wm']) {
    assert.match(briefText(source), /\*\*Narrated action\.\*\* The Human gives no permission to transform the wording of their narrated action\./);
    assert.match(briefText(source), /took part in this Performance in person/);
  }
  assert.ok(!/\{(participation|permission|rendering)\}/.test(briefText('wm')));
  assert.match(read(join(runs, 'wm', 'commission', 'publisher-session.json')).inputs[0], /role packets and private views were not released/);
  assert.doesNotMatch(read(join(runs, 'i-g', 'commission', 'publisher-session.json')).inputs[0], /role packets/);
  assert.match(run(['commission', 'i-g']).out, /never relaunched/);
});

test('the Owner\'s confirmation: once per source, a valid setting, and committed before any pipeline', () => {
  assert.match(run(['confirm', 'wm', 'maybe']).out, /permitted or not-permitted/);
  for (const [source, setting] of [['i-g', 'permitted'], ['iv-d2', 'permitted'], ['wm', 'not-permitted']]) {
    assert.equal(run(['confirm', source!, setting!]).status, 0);
  }
  assert.match(run(['confirm', 'wm', 'permitted']).out, /already confirmed: never changed/);
  const confirmed = read(join(confirmedDir, 'commissions.json'));
  assert.deepEqual(Object.fromEntries(Object.entries(confirmed.sources).map(([s, e]: [string, any]) => [s, e.rendering])), { 'i-g': 'permitted', 'iv-d2': 'permitted', wm: 'not-permitted' });
  assert.match(run(['pipeline', 'i-g', 'P1']).out, /not the committed confirmation/);
  gitIn(confirmedDir, 'init', '-q');
  gitIn(confirmedDir, 'add', 'commissions.json');
  gitIn(confirmedDir, 'commit', '-q', '-m', 'the Owner confirms the commissions');
  assert.ok(!existsSync(join(runs, 'i-g', 'P1')), 'no pipeline was claimed while unconfirmed');
});

test('a delivery verified by the Editor on exactly its files is verified-final, round after round', () => {
  const result = run(['pipeline', 'i-g', 'P1'], { KHAI_IX_STUB_DECISION: 'return-then-accept' });
  assert.equal(result.status, 0, result.out);
  const record = outcome('P1');
  assert.equal(record.outcome, 'accepted');
  assert.equal(record.rendering, 'permitted');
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
  assert.ok(readFileSync(join(runs, 'i-g', 'P1', 'commission.md')).equals(readFileSync(join(runs, 'i-g', 'commission', 'commission.md'))));
  assert.match(run(['pipeline', 'i-g', 'P1'], { KHAI_IX_STUB_DECISION: 'decline' }).out, /never relaunched/);
});

test('a change after the Editor\'s PASS unbinds it; no run is not-run; a failing run is not-verified-final', () => {
  const cases: [string, string, string, string, string][] = [
    ['T1', 'edit-after-pass', 'unbound', 'FAIL', 'fidelity-evidence'],
    ['T2', 'no-verify', 'not-run', 'PASS', 'pass'],
    ['T3', 'contract', 'not-verified-final', 'FAIL', 'contract'],
  ];
  for (const [p, editor, status, verification, technical] of cases) {
    const result = run(['pipeline', 'i-g', p], { KHAI_IX_STUB_EDITOR: editor, KHAI_IX_STUB_DECISION: 'decline' });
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
  const result = run(['pipeline', 'i-g', 'T4'], { KHAI_IX_STUB_EDITOR: 'tamper' });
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
    assert.equal(run(['pipeline', 'i-g', p], { KHAI_IX_STUB_EDITOR: editor }).status, 0);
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

test('rooms receive only their role\'s material, the confirmed commission and the source\'s own classification', () => {
  const dir = join(runs, 'i-g', 'P1');
  const editor = staged(dir, 'editor').map(s => s.path);
  const publisher = staged(dir, 'publisher').map(s => s.path);
  for (const path of ['skills/khai-editor/SKILL.md', 'commission.md', 'commission/human-turns.json', 'source/source.json', 'skills/khai-flyman/scripts/verify-edition.ts', 'skills/khai-flyman/package.json', 'skills/khai-flyman/node_modules/@kaihacksai/kaal-shares/package.json']) {
    assert.ok(editor.includes(path), path);
  }
  assert.ok(!editor.some(p => p.includes('khai-publisher') || p === 'brief.md' || p.endsWith('.test.ts')));
  assert.ok(publisher.includes('skills/khai-publisher/SKILL.md') && publisher.includes('commission.md') && publisher.includes('brief.md'));
  assert.ok(!publisher.some(p => p.includes('khai-editor') || p.includes('scripts/') || p.includes('human-turns')));
  assert.ok(publisher.includes('delivered/1/work.md') && publisher.includes('delivered/1/verification.json'));
  assert.match(staged(dir, 'editor').find(s => s.path === 'commission.md')!.from, /editorial-experiment-ix\/runs\/i-g\/commission\/commission\.md$/);
  assert.match(staged(dir, 'editor').find(s => s.path === 'commission/human-turns.json')!.from, /classification\/i-g\.json$/);
  for (const path of [...editor, ...publisher]) assert.ok(!/views|packets|production-promptbook|experiment-vi\/|experiment-viii/.test(path), path);
});

test('the Publisher prepares, then reads each work before its record; the Editor verifies with the confirmed setting', () => {
  const inputs = read(join(runs, 'i-g', 'P1', 'publisher-session.json')).inputs as string[];
  assert.match(inputs[0]!, /^You are the Publisher/);
  assert.match(inputs[0]!, /## Prepared$/m);
  const reading1 = inputs.findIndex(i => i.includes('has delivered round 1'));
  const decision1 = inputs.findIndex(i => i.includes('for round 1 are now'));
  assert.ok(reading1 === 1 && decision1 === 2);
  assert.match(inputs.at(-1)!, /Returns remaining under the commission: 0/);
  const editor = read(join(runs, 'i-g', 'P1', 'editor-session.json')).inputs as string[];
  assert.match(editor[0]!, /--human-rendering permitted\n```/);
  assert.match(editor[0]!, /`--human-rendering permitted` states the rendering setting the commission establishes/);
  assert.match(editor[1]!, /Concern from round 1\./);
});

test('wm runs under not-permitted: its Human turns held to their wording, a rendered turn fails', () => {
  assert.equal(run(['pipeline', 'wm', 'P1']).status, 0);
  const record = outcome('P1', 'wm');
  assert.equal(record.rendering, 'not-permitted');
  assert.deepEqual([record.outcome, record.rounds[0].selfVerification, record.rounds[0].verification], ['accepted', 'verified-final', 'PASS']);
  assert.match(read(join(runs, 'wm', 'P1', 'editor-session.json')).inputs[0], /--human-rendering not-permitted\n```/);
  assert.equal(run(['pipeline', 'wm', 'T10'], { KHAI_IX_STUB_EDITOR: 'render', KHAI_IX_STUB_DECISION: 'decline' }).status, 0);
  const rendered = outcome('T10', 'wm').rounds[0];
  assert.deepEqual([rendered.verification, rendered.technical, rendered.selfVerification], ['FAIL', 'fidelity-evidence', 'not-verified-final']);
  const verification = read(join(runs, 'wm', 'T10', 'rounds', '1', 'verification.json'));
  assert.equal(verification.detail.checks['human-turns'].detail.turns.m02.status, 'FAIL-rendered-without-agreement');
  const brief = staged(join(runs, 'wm', 'P1'), 'publisher').find(s => s.path === 'brief.md')!;
  assert.match(brief.from, /permissions\.json \(wm\)/);
});

test('iv-d2 runs under permitted: a rendered turn passes, and its speech evidence is recorded', () => {
  assert.equal(run(['pipeline', 'iv-d2', 'P1']).status, 0);
  assert.deepEqual([outcome('P1', 'iv-d2').outcome, outcome('P1', 'iv-d2').rendering], ['accepted', 'permitted']);
  assert.equal(run(['pipeline', 'iv-d2', 'T11'], { KHAI_IX_STUB_EDITOR: 'render' }).status, 0);
  assert.deepEqual([outcome('T11', 'iv-d2').rounds[0].verification, outcome('T11', 'iv-d2').rounds[0].selfVerification], ['PASS', 'verified-final']);
  const part = round('T11', 1, 'human-part.json', 'iv-d2');
  assert.equal(part.readable, true);
  assert.deepEqual(part.turns.map((t: { message: string }) => t.message), ['m03', 'm05', 'm07', 'm09', 'm11', 'm13']);
  const m03 = part.turns[0];
  assert.deepEqual(m03.quoted, ['Thanks. Shall I tell the two who just went round that we’re waiting here?']);
  assert.deepEqual(m03.citing.map((c: { treatment: string }) => c.treatment), ['rendered']);
  const wm = round('P1', 1, 'human-part.json', 'wm');
  assert.deepEqual(wm.turns.find((t: { message: string }) => t.message === 'm02').quoted, [], 'unquoted words stay for judgement');
});

test('a concurrent second launch of the same pipeline runs nothing', async () => {
  const [a, b] = await Promise.all([0, 1].map(() => runAsync(['pipeline', 'i-g', 'T9'], { KHAI_IX_STUB_EDITOR: 'slow' })));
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
  const killed = run(['pipeline', 'i-g', 'P2'], { KHAI_IX_STUB_EDITOR: 'die' });
  assert.notEqual(killed.status, 0);
  assert.ok(existsSync(join(dir, 'started.json')) && !existsSync(join(dir, 'pipeline.json')));
  assert.match(run(['pipeline', 'i-g', 'P2']).out, /never relaunched/);
  assert.equal(run(['close', 'i-g', 'P2']).status, 0);
  assert.equal(outcome('P2').outcome, 'interrupted');
  assert.equal(outcome('P2').lastDelivery, 1);
  assert.equal(round('P2', 1, 'verification.json').outcome, 'PASS');
  assert.ok(existsSync(join(dir, 'rounds', '1', 'human-part.json')));
});

test('reading: six works in three sets, with the two comparisons, and a nonce-bearing key behind a digest', () => {
  const result = run(['reading']);
  assert.equal(result.status, 0, result.out);
  const key = readFileSync(join(secrets, 'reading-key.json'));
  assert.equal(readFileSync(join(reading, 'reading-key.sha256'), 'utf8').split(/\s+/)[0], sha256(key));
  assert.ok(!existsSync(join(reading, 'reading-key.json')));
  const parsed = JSON.parse(key.toString());
  assert.match(parsed.nonce, /^[0-9a-f]{64}$/);
  assert.deepEqual(Object.keys(parsed.sources), ['i-g', 'iv-d2', 'wm']);
  assert.deepEqual(Object.values(parsed.sources['i-g'].labels).sort(), ['P1', 'P2', 'VIII-P1']);
  assert.deepEqual(Object.values(parsed.sources['iv-d2'].labels).sort(), ['P1', 'VI-E2-final']);
  assert.deepEqual(Object.values(parsed.sources.wm.labels), ['P1']);
  assert.deepEqual(Object.keys(parsed.sources['i-g'].labels).sort(), ['A', 'B', 'C']);
  assert.deepEqual(Object.keys(parsed.sources['iv-d2'].labels).sort(), ['D', 'E']);
  assert.deepEqual(Object.keys(parsed.sources.wm.labels), ['F']);
  const index = readFileSync(join(reading, 'README.md'), 'utf8');
  assert.ok(!/P1|P2|VI-E2|VIII|T\d/.test(index), 'no label is given away');
  const comparisons: Record<string, string> = {
    'VIII-P1': join(evaluation, 'editorial-pipeline-experiment-viii', 'reading', 'i-g', 'C.md'),
    'VI-E2-final': join(evaluation, 'publisher-editorial-experiment-vi', 'runs', 'iv-d2', 'E2', 'revised', 'edition.md'),
  };
  for (const [source, { labels }] of Object.entries(parsed.sources as Record<string, { labels: Record<string, string> }>)) {
    for (const [label, arm] of Object.entries(labels)) {
      const expected = comparisons[arm] ?? join(runs, source, arm, 'rounds', String(outcome(arm, source).lastDelivery), 'work.md');
      assert.ok(readFileSync(join(reading, source, `${label}.md`)).equals(readFileSync(expected)), `${source} ${label}`);
    }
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

test('the key is disclosed only after the notes; one Reviewer rates every work first, then classifies the concerns', () => {
  baseGit('init', '-q');
  assert.match(run(['disclose']).out, /digest was never committed/);
  baseGit('add', 'reading');
  baseGit('commit', '-q', '-m', 'reading copies and key digest');
  assert.notEqual(run(['reviewer']).status, 0, 'the Reviewer waits for the key');
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  assert.match(run(['disclose']).out, /notes are not lodged/);
  baseGit('add', 'reading/owner-notes.md');
  baseGit('commit', '-q', '-m', 'Owner notes');
  assert.equal(run(['disclose']).status, 0);
  const reviewed = run(['reviewer']);
  assert.equal(reviewed.status, 0, reviewed.out);
  assert.equal(read(join(review, 'session.json')).outcome, 'completed');
  assert.doesNotMatch(readFileSync(join(review, 'assessment.md'), 'utf8'), /history was visible/, 'fidelity is rated before the history is given');
  assert.doesNotMatch(readFileSync(join(review, 'concerns.md'), 'utf8'), /no history/);
  const key = read(join(review, 'blind-key.json'));
  assert.deepEqual(Object.keys(key.labels).sort(), ['U', 'V', 'W', 'X']);
  assert.deepEqual(Object.values(key.labels as Record<string, { source: string; pipeline: string }>).map(w => `${w.source} ${w.pipeline}`).sort(), ['i-g P1', 'i-g P2', 'iv-d2 P1', 'wm P1']);
  const paths = staged(review, 'reviewer').map(s => s.path);
  const [label, work] = Object.entries(key.labels as Record<string, { source: string; pipeline: string }>).find(([, w]) => w.source === 'i-g' && w.pipeline === 'P1')!;
  assert.ok(paths.includes(`works/${work.source}/${label}/commission.md`) && paths.includes(`works/${work.source}/${label}/work.md`));
  for (const n of [1, 2, 3]) assert.ok(paths.includes(`history/${label}/round-${n}/publisher-decision.md`) && paths.includes(`history/${label}/round-${n}/self-verification.json`));
  for (const source of ['i-g', 'iv-d2', 'wm']) assert.ok(paths.includes(`sources/${source}/source.json`) && paths.some(p => p.startsWith(`sources/${source}/play/`)));
  assert.ok(paths.includes('forms/fidelity.md') && !paths.some(p => /T\d|human-part/.test(p)));
  const session = read(join(review, 'reviewer-session.json'));
  assert.equal(session.inputs.length, 2);
  assert.match(session.inputs[0], /## Unquoted speech/);
  assert.deepEqual(session.native.deviations, []);
  assert.match(run(['reviewer']).out, /never relaunched/);
});

test('an interrupted Reviewer session is never relaunched and is closed as failed', () => {
  rmSync(review, { recursive: true, force: true });
  mkdirSync(review, { recursive: true });
  writeFileSync(join(review, 'started.json'), JSON.stringify({ startedAt: 'now', pid: process.pid }));
  assert.match(run(['close-review']).out, /may still be running/);
  writeFileSync(join(review, 'started.json'), JSON.stringify({ startedAt: 'now', pid: deadPid() }));
  assert.match(run(['reviewer']).out, /never relaunched/);
  assert.equal(run(['close-review']).status, 0);
  assert.equal(read(join(review, 'session.json')).outcome, 'interrupted');
});

test('an interrupted commission session is never relaunched and is closed as failed', () => {
  const dir = join(base, 'runs-commission');
  const env = { KHAI_IX_RUNS: dir };
  mkdirSync(join(dir, 'wm', 'commission'), { recursive: true });
  writeFileSync(join(dir, 'wm', 'commission', 'started.json'), JSON.stringify({ startedAt: 'now', pid: deadPid() }));
  assert.match(run(['commission', 'wm'], env).out, /never relaunched/);
  assert.equal(run(['close-commission', 'wm'], env).status, 0);
  assert.equal(read(join(dir, 'wm', 'commission', 'commission.json')).outcome, 'interrupted');
  assert.match(run(['confirm', 'wm', 'not-permitted'], env).out, /no commission was written/);
  assert.ok(readdirSync(join(dir, 'wm', 'commission')).every(name => ['started.json', 'commission.json'].includes(name)));
});
