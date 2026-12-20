// Exercises the coordinator end to end against a stub `codex`. No model session is launched, and every output goes to a
// temporary folder outside the Workshop. Run: node --test execution/test/coordinator.test.ts
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

function run(args: string[], env: Record<string, string> = {}, useStub = true) {
  const child = spawnSync(process.execPath, [coordinator, ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...(useStub ? { KHAI_VII_CODEX: stub, KHAI_VII_RUNS: runs, KHAI_VII_SECRETS: secrets } : {}), ...env },
  });
  return { status: child.status, out: child.stdout + child.stderr };
}

const SCENARIOS: Record<string, Record<string, string>> = {
  'i-g': { P1: 'return-then-accept', P2: 'accept' },
  'ii-g2': { P1: 'always-return', P2: 'decline' },
  'iv-d2': { P1: 'escalate', P2: 'no-delivery' },
  'i-v': { P1: 'crash', P2: 'accept' },
  hz: { P1: 'accept', P2: 'accept' },
  wm: { P1: 'return-then-accept', P2: 'accept' },
};

test('the preparation checks clean: every digest, both derivations, and no run in the Workshop', () => {
  const result = run(['check'], {}, false);
  assert.equal(result.status, 0, result.out);
  assert.deepEqual(JSON.parse(result.out.trim().split('\n').at(-1)!).problems, []);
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

test('every pipeline outcome is recorded, and nothing is relaunched', () => {
  for (const [source, pipelines] of Object.entries(SCENARIOS)) {
    for (const [p, scenario] of Object.entries(pipelines)) {
      const result = run(['pipeline', source, p], { KHAI_VII_STUB_SCENARIO: scenario });
      assert.equal(result.status, 0, `${source} ${p}: ${result.out}`);
    }
  }
  const outcome = (s: string, p: string) => read(join(runs, s, p, 'pipeline.json'));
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
  for (const [s, p] of [['i-g', 'P2'], ['hz', 'P1'], ['wm', 'P1']]) {
    const last = outcome(s!, p!).lastDelivery;
    assert.equal(read(join(runs, s!, p!, 'rounds', String(last), 'verification.json')).outcome, 'PASS', `${s} ${p} verified`);
  }
  const again = run(['pipeline', 'i-g', 'P1'], { KHAI_VII_STUB_SCENARIO: 'decline' });
  assert.match(again.out, /never relaunched/);
  assert.equal(outcome('i-g', 'P1').outcome, 'accepted');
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

test('reading: works only, a committed key digest, and missing deliveries counted without names', () => {
  const result = run(['reading']);
  assert.equal(result.status, 0, result.out);
  const key = readFileSync(join(secrets, 'reading-key.json'));
  assert.equal(readFileSync(join(reading, 'reading-key.sha256'), 'utf8').split(/\s+/)[0], sha256(key));
  assert.ok(!existsSync(join(reading, 'reading-key.json')), 'the key stays closed');
  const parsed = JSON.parse(key.toString());
  assert.deepEqual(parsed['iv-d2'].missing, ['P2']);
  assert.deepEqual(parsed['i-v'].missing, ['P1']);
  assert.equal(Object.keys(parsed['i-g'].labels).length, 3, 'two pipelines and the Experiment VI baseline');
  assert.equal(Object.keys(parsed.wm.labels).length, 2);
  assert.equal(readdirSync(join(reading, 'iv-d2')).length, 2, 'the escalated delivery and the baseline are read');
  const index = readFileSync(join(reading, 'README.md'), 'utf8');
  assert.match(index, /`iv-d2`.*1 commissioned pipeline delivered no work/);
  assert.ok(!/P1|P2|VI-E2/.test(index), 'no label is given away');
  for (const [label, arm] of Object.entries(parsed.hz.labels as Record<string, string>)) {
    const last = read(join(runs, 'hz', arm, 'pipeline.json')).lastDelivery;
    assert.ok(readFileSync(join(reading, 'hz', `${label}.md`)).equals(readFileSync(join(runs, 'hz', arm, 'rounds', String(last), 'work.md'))));
  }
  assert.notEqual(run(['reading']).status, 0, 'a key is never regenerated');
});

test('the key is disclosed only after the notes, and the Reviewer waits for it', () => {
  assert.notEqual(run(['reviewer', 'hz']).status, 0);
  assert.notEqual(run(['disclose']).status, 0);
  mkdirSync(reading, { recursive: true });
  writeFileSync(join(reading, 'owner-notes.md'), '# Notes\n');
  assert.equal(run(['disclose']).status, 0);
  assert.ok(readFileSync(join(reading, 'reading-key.json')).equals(readFileSync(join(secrets, 'reading-key.json'))));
  const review = run(['reviewer', 'iv-d2']);
  assert.equal(review.status, 0, review.out);
  const blind = read(join(base, 'review', 'iv-d2', 'blind-key.json'));
  assert.deepEqual(blind.missing, ['P2']);
  assert.equal(blind.U, 'P1');
});
