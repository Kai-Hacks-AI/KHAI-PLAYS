// scene-driver.test.mjs — tests for scene-driver.mjs v3 (Item 176; Preview Panel 171 #1–#8 + zombie check).
// Run: node --test scene-driver.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const DRIVER = join(HERE, 'scene-driver.mjs');
const STUB = join(HERE, 'scene-stub-agent.mjs');

function runDriver(args, env = {}) {
  return spawnSync(process.execPath, [DRIVER, ...args], {
    encoding: 'utf8',
    windowsHide: true,
    env: { ...process.env, ...env },
  });
}

function baseArgs(outDir, extra = []) {
  return [
    '--scene-id', 'test-scene',
    '--out-dir', outDir,
    '--agent-cmd', process.execPath,
    '--agent-arg', STUB,
    '--model', 'stub-model-1',
    '--program-version', '2.0.0-stub',
    '--pass-env', 'STUB_MODE',
    '--pass-env', 'STUB_MODEL',
    '--pass-env', 'STUB_VERSION',
    '--pass-env', 'STUB_TOOLS',
    '--pass-env', 'STUB_PID_FILE',
    ...extra,
  ];
}

// Treat Linux zombie state ('Z') as dead (reaping can lag briefly inside containers).
function pidAliveAndNotZombie(pid) {
  try {
    process.kill(pid, 0);
  } catch {
    return false;
  }
  const statPath = `/proc/${pid}/stat`;
  if (existsSync(statPath)) {
    const stat = readFileSync(statPath, 'utf8');
    const afterParen = stat.slice(stat.lastIndexOf(')') + 2);
    const state = afterParen[0];
    if (state === 'Z') return false;
  }
  return true;
}

test('1. Happy path: 3-seat per-turn Director, opening to A & B, public cue queued for BOTH (heard_earlier on A turn 3)', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-happy-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '3', '--opening-prompt', 'Begin.']), { STUB_MODE: 'happy' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.schema, 'khai-scene-run@3');
    assert.equal(log.director_mode, 'per-turn');
    assert.equal(log.scene_timeout_minutes, 60);
    assert.equal(log.harness_faults.length, 0);
    assert.equal(log.cast_turns_completed, 3);
    const t1 = log.turns.find(t => t.seat === 'performer-a' && t.turn === 1);
    const t2 = log.turns.find(t => t.seat === 'performer-b' && t.turn === 2);
    const t3 = log.turns.find(t => t.seat === 'performer-a' && t.turn === 3);
    assert.equal(t1.opening_delivered, true);
    assert.equal(t2.opening_delivered, true);
    assert.equal(t1.opening_sha256, t2.opening_sha256);
    assert.match(t2.raw_public, /opening=true, cues=1, heard_earlier=false/);
    assert.match(t3.raw_public, /opening=false, cues=1, heard_earlier=true/); // Fix #4!
    assert.equal(t1.session_id, t3.session_id);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('2. Frozen cue file mode: target "both" reaches BOTH A and B (heard_earlier on second seat)', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-cue-'));
  try {
    const cuePath = join(out, 'cues.json');
    writeFileSync(cuePath, JSON.stringify({
      opening: { public_speech: 'Frozen opening.', shown_props: [{ label: 'card', content: 'red' }] },
      turns: { '2': { target: 'both', public_speech: 'Frozen turn-2 alarm.' } },
    }));
    const res = runDriver(baseArgs(out, ['--max-turns', '3', '--cue-file', cuePath]), { STUB_MODE: 'happy' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.director_mode, 'cue-file');
    assert.match(log.cue_file_sha256, /^[0-9a-f]{64}$/);
    const t2 = log.turns.find(t => t.seat === 'performer-b' && t.turn === 2);
    const t3 = log.turns.find(t => t.seat === 'performer-a' && t.turn === 3);
    assert.match(t2.raw_public, /cues=1, heard_earlier=false/);
    assert.match(t3.raw_public, /cues=1, heard_earlier=true/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('3. Lying agent caught: network_used, file_read_outside_folder, wrong_model/version/tools', () => {
  for (const [mode, fault] of [
    ['lie_network', 'network_used'],
    ['lie_outside_read', 'file_read_outside_folder'],
    ['lie_wrong_model', 'wrong_model'],
    ['lie_wrong_version', 'wrong_program_version'],
    ['lie_wrong_tools', 'wrong_tool_list'],
  ]) {
    const out = mkdtempSync(join(tmpdir(), `sd3-${mode}-`));
    try {
      const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: mode });
      assert.equal(res.status, 1, `${mode} should fail`);
      const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
      assert.ok(log.harness_faults.some(f => f.code === fault), `${mode} expected ${fault}`);
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }
});

test('4. Folder hierarchy preserved + duplicate destination refused', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-hier-'));
  const seatDir = mkdtempSync(join(tmpdir(), 'sd3-src-'));
  try {
    mkdirSync(join(seatDir, 'speaking'), { recursive: true });
    mkdirSync(join(seatDir, 'hearing'), { recursive: true });
    writeFileSync(join(seatDir, 'speaking', 'mother-tongue.md'), 'Speaking content.');
    writeFileSync(join(seatDir, 'hearing', 'mother-tongue.md'), 'Hearing content.');
    const res = runDriver(baseArgs(out, ['--max-turns', '1', '--performer-a-dir', seatDir]), { STUB_MODE: 'happy' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const staged = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8')).seats['performer-a'].staged_files;
    assert.deepEqual(staged.map(f => f.path).sort(), ['hearing/mother-tongue.md', 'speaking/mother-tongue.md']);
    assert.notEqual(staged[0].sha256, staged[1].sha256);
  } finally {
    rmSync(out, { recursive: true, force: true });
    rmSync(seatDir, { recursive: true, force: true });
  }
});

test('5. W-T private-beat overlap ("Six" vs "Six for you") passes; close_session stops cleanly', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-wt-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '6']), { STUB_MODE: 'wt_overlap_and_close' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.closed_by_seat, true);
    assert.equal(log.cast_turns_completed, 2);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('6. Immediate exit without reading stdin (EPIPE) does not crash driver', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-epipe-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'exit_immediately' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'seat_process_error'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('7. Timeout kills hanging grandchild PID (zombie-safe) AND preserves partial stdout', async () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-timeout-'));
  const pidFile = join(out, 'grandchild.pid');
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--seat-timeout-ms', '800']), {
      STUB_MODE: 'hang_grandchild',
      STUB_PID_FILE: pidFile,
    });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.timed_out, true);
    assert.equal(log.counts_as_it_stands, true);
    const t = log.turns.find(x => x.timed_out === true);
    assert.ok(readFileSync(join(out, t.raw_files.stdout), 'utf8').includes('"subtype":"init"'));
    if (existsSync(pidFile)) {
      const gcPid = Number(readFileSync(pidFile, 'utf8').trim());
      let dead = false;
      for (let i = 0; i < 30; i += 1) {
        if (!pidAliveAndNotZombie(gcPid)) { dead = true; break; }
        await new Promise(r => setTimeout(r, 100));
      }
      assert.equal(dead, true, `grandchild ${gcPid} still alive`);
    }
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('8. Large stdout (> 256 KB) captured completely via close event', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-large-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'large_stdout' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.turns.find(t => t.seat === 'performer-a' && t.turn === 1).raw_public.length, 300_000);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

// --- New tests for all 8 Preview Panel 171 findings ---

test('9. Preview 171 #1: WebFetch emitted before timeout is caught (exit 1, network_used)', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-to-wf-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--seat-timeout-ms', '800']), { STUB_MODE: 'timeout_after_webfetch' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.timed_out, true);
    assert.ok(log.harness_faults.some(f => f.code === 'network_used'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('10. Preview 171 #2: changing session_id across turns fails with session_changed', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-sess-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '3']), { STUB_MODE: 'session_changes' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'session_changed'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('11. Preview 171 #3: Glob with pattern "/etc/*" fails with file_read_outside_folder', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-glob-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--performer-a-tools', 'Read,Glob']), { STUB_MODE: 'glob_outside' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'file_read_outside_folder'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('12. Preview 171 #5: --first-arg omits --resume; --next-arg passes --resume <real-session-id>', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-args-'));
  try {
    const res = runDriver([
      '--scene-id', 'arg-test',
      '--out-dir', out,
      '--agent-cmd', process.execPath,
      '--first-arg', STUB,
      '--next-arg', STUB,
      '--next-arg=--resume',
      '--next-arg', '{session_id}',
      '--model', 'stub-model-1',
      '--program-version', '2.0.0-stub',
      '--max-turns', '3',
      '--pass-env', 'STUB_MODE',
    ], { STUB_MODE: 'happy' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    const t1 = log.turns.find(t => t.seat === 'performer-a' && t.turn === 1);
    const t3 = log.turns.find(t => t.seat === 'performer-a' && t.turn === 3);
    assert.ok(!t1.args_used.includes('--resume'), 'turn 1 must NOT pass --resume');
    assert.ok(t3.args_used.includes('--resume') && t3.args_used.includes('sess-performer-a-fixed'), 'turn 3 must pass real session_id');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('13. Preview 171 #6: mid-run assistant message.model change fails with wrong_model', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-midmodel-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'mid_run_model_change' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'wrong_model' && f.detail?.source === 'assistant_message'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('14. Preview 171 #7: result with is_error=true fails with result_error', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd3-reserr-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'result_is_error' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'result_error'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('15. Preview 171 #8: single outer code fence accepted & logged; double fence rejected', () => {
  const out1 = mkdtempSync(join(tmpdir(), 'sd3-fence1-'));
  const out2 = mkdtempSync(join(tmpdir(), 'sd3-fence2-'));
  try {
    const r1 = runDriver(baseArgs(out1, ['--max-turns', '2']), { STUB_MODE: 'single_fence' });
    assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    const log1 = JSON.parse(readFileSync(join(out1, 'scene-run.json'), 'utf8'));
    assert.equal(log1.turns.find(t => t.seat === 'performer-a' && t.turn === 1).unwrapped_code_fence, true);

    const r2 = runDriver(baseArgs(out2, ['--max-turns', '2']), { STUB_MODE: 'double_fence' });
    assert.equal(r2.status, 1);
    const log2 = JSON.parse(readFileSync(join(out2, 'scene-run.json'), 'utf8'));
    assert.ok(log2.harness_faults.some(f => f.code === 'invalid_seat_envelope'));
  } finally {
    rmSync(out1, { recursive: true, force: true });
    rmSync(out2, { recursive: true, force: true });
  }
});

test('16. Item 191 #1: missing session_id fails with missing_session_id and leaves session_id null', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd31-nosess-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'no_session_id' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'missing_session_id' && f.seat === 'performer-a'));
    assert.equal(log.seats['performer-a'].session_id, null);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('17. Item 191 #2: Glob with **/*.md inside seat workdir passes cleanly', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd31-globok-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--performer-a-tools', 'Read,Glob']), { STUB_MODE: 'glob_workdir' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.equal(log.harness_faults.length, 0);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('18. Item 191 #3: public cue on the final turn is listed under undelivered_cues in scene-run.json', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd31-undel-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2']), { STUB_MODE: 'happy' });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(Array.isArray(log.undelivered_cues));
    assert.equal(log.undelivered_cues.length, 1);
    assert.equal(log.undelivered_cues[0].seat, 'performer-a');
    assert.equal(log.undelivered_cues[0].cue_turn, 2);
    assert.equal(log.undelivered_cues[0].heard_earlier, true);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('19. Item 207: Glob pattern with .. segment anywhere fails with file_read_outside_folder', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd32-globdotdot-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--performer-a-tools', 'Read,Glob']), { STUB_MODE: 'glob_dotdot' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'file_read_outside_folder' && f.detail?.file === '**/../../../../etc/*'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test('20. Item 207: Glob brace alternative starting with / fails with file_read_outside_folder', () => {
  const out = mkdtempSync(join(tmpdir(), 'sd32-globbrace-'));
  try {
    const res = runDriver(baseArgs(out, ['--max-turns', '2', '--performer-a-tools', 'Read,Glob']), { STUB_MODE: 'glob_brace_abs' });
    assert.equal(res.status, 1);
    const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
    assert.ok(log.harness_faults.some(f => f.code === 'file_read_outside_folder' && f.detail?.file === '{/etc/*,x}'));
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
