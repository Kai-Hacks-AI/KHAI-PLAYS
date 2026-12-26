// check-host-isolation.test.mjs v3.3 — 39 tests (5 clean + 21 leak + 11 v3/v3.1/v3.2/v3.3 regression + 2 optional real-CLI stand-in tests).
// Covers Preview Panel 283a (#297#8096057961), Preview Panel 290 check (#297#8096466125), 298/305, and Windows v3.3 (item 314). Zero model calls.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildIsolatedEnv, inspectOutputEvents } from './check-host-isolation.mjs';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-host-isolation.mjs');

function isInsideOrSamePath(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

function resolveTestRoom() {
  const hostHome = resolve(homedir());
  const envRoom = process.env.KHAI_ISO_ROOM;
  let room;
  if (envRoom) {
    room = resolve(envRoom);
    if (isInsideOrSamePath(hostHome, room)) {
      throw new Error(`KHAI_ISO_ROOM (${room}) must be outside user profile (${hostHome})`);
    }
    mkdirSync(room, { recursive: true });
    return room;
  }
  if (process.platform !== 'win32') {
    room = '/tmp';
    if (isInsideOrSamePath(hostHome, room)) {
      throw new Error(`/tmp is inside user profile (${hostHome}); set KHAI_ISO_ROOM outside the profile`);
    }
    return room;
  }
  const root = parse(process.cwd()).root || 'C:\\';
  room = join(root, 'khai-iso-test-room');
  if (isInsideOrSamePath(hostHome, room)) {
    throw new Error(`Default Windows room (${room}) is inside user profile (${hostHome}); set KHAI_ISO_ROOM outside the profile`);
  }
  try {
    mkdirSync(room, { recursive: true });
  } catch (err) {
    throw new Error(`Cannot create Windows test room ${room} (${err.message}); set KHAI_ISO_ROOM to a writable folder outside ${hostHome}`);
  }
  return room;
}

const TEST_ROOM = resolveTestRoom();

const BUILTIN_SKILLS_2_1_358 = [
  'batch', 'claude-api', 'claude-approvals', 'code-review', 'dataviz', 'debug',
  'deep-research', 'design-sync', 'doctor', 'fewer-permission-prompts', 'loop',
  'plugin-authoring', 'run', 'run-skill-generator', 'simplify', 'update-config',
  'verify', 'workflow-authoring',
];

const BUILTIN_PLUGINS_2_1_358 = [
  'cc-plugin-agents-md@builtin', 'cc-plugin-flag-gate@builtin', 'cc-plugin-flag@builtin',
  'cc-plugin-plugin-authoring@builtin', 'cc-plugin-privacy@builtin', 'cc-plugin-telemetry@builtin',
  'cc-plugin-verbs@builtin',
];

function makeSandbox(prefix) {
  const root = mkdtempSync(join(TEST_ROOM, `hi3-${prefix}-`));
  const seatHome = join(root, 'seat-home');
  const workWrap = join(root, 'clean-parent');
  const workDir = join(workWrap, 'work-dir');
  const cfgDir = join(root, 'cfg-dir');
  const repoDir = join(root, 'fake-repo');
  const absentManaged = join(root, 'no-managed-settings');
  mkdirSync(seatHome, { recursive: true });
  mkdirSync(workDir, { recursive: true });
  mkdirSync(cfgDir, { recursive: true });
  mkdirSync(join(repoDir, '.git'), { recursive: true });
  return { root, seatHome, workWrap, workDir, cfgDir, repoDir, absentManaged, out: join(root, 'receipt.json') };
}

function writeStub(dir, name, lines) {
  const p = join(dir, `${name}.mjs`);
  const code = lines.map(o => `process.stdout.write(${JSON.stringify(JSON.stringify(o))} + '\\n');`).join('\n');
  writeFileSync(p, code + '\n', 'utf8');
  return p;
}

function runCheck(args, extraEnv = {}) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      FAKE_AUTH_KEY: 'SECRET-VALUE-NEVER-PRINT',
      CODEX_API_KEY: 'SECRET-CODEX-NEVER-PRINT',
      OPENAI_API_KEY: 'SECRET-OPENAI-NEVER-PRINT',
      ...extraEnv,
    },
    windowsHide: true,
  });
}

function baseClaude(s, mode = 'claude-single', ss = '', tools = 'Read') {
  return [
    '--mode', mode,
    '--room', TEST_ROOM,
    '--seat-home', s.seatHome,
    '--work-dir', s.workDir,
    '--claude-config-dir', s.cfgDir,
    '--repo', s.repoDir,
    '--managed-settings-dir', s.absentManaged,
    '--pass-env', 'FAKE_AUTH_KEY',
    '--expected-tools', tools,
    '--agent-arg=--strict-mcp-config',
    '--agent-arg=--setting-sources', `--agent-arg=${ss}`,
    '--agent-arg=--tools', `--agent-arg=${tools}`,
  ];
}

function baseCodex(s, stage = 1) {
  const args = [
    '--mode', stage === 1 ? 'codex-stage1' : 'codex-stage2',
    '--room', TEST_ROOM,
    '--seat-home', s.seatHome,
    '--work-dir', s.workDir,
    '--codex-home', s.cfgDir,
    '--repo', s.repoDir,
    '--managed-settings-dir', s.absentManaged,
    '--pass-env', 'CODEX_API_KEY',
    '--agent-arg=--ignore-user-config',
    '--agent-arg=-c', '--agent-arg=web_search="disabled"',
    '--agent-arg=--skip-git-repo-check',
  ];
  if (stage === 1) args.push('--agent-arg=--sandbox', '--agent-arg=read-only', '--agent-arg=-');
  else args.push('--agent-arg=exec', '--agent-arg=resume', '--agent-arg=sess-1', '--agent-arg=-c', '--agent-arg=sandbox_mode="read-only"', '--agent-arg=-');
  return args;
}

// --- 5 clean setups ---

test('1. Clean claude-single passes with schema v3, no XDG_* env vars, no leaked secrets', () => {
  const s = makeSandbox('clean-c1');
  try {
    const res = runCheck([...baseClaude(s), '--out', s.out]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const raw = readFileSync(s.out, 'utf8');
    assert.ok(!raw.includes('SECRET-VALUE-NEVER-PRINT'));
    assert.equal(JSON.parse(raw).schema, 'khai-host-isolation@3');
    assert.equal(JSON.parse(raw).verdict, 'PASS');
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('2. Clean starter --exec runs claude-single via agent_prefix_args, sends prompt on stdin, allows 18+7 builtins', () => {
  const s = makeSandbox('clean-starter');
  try {
    const stubPath = join(s.root, 'starter-stub.mjs');
    writeFileSync(stubPath, [
      `import { readFileSync } from 'node:fs';`,
      `const stdinText = readFileSync(0, 'utf8');`,
      `if (process.argv.slice(2).includes('stdin-marker-xyz')) { process.stderr.write('prompt leaked to argv!\\n'); process.exit(9); }`,
      `if (stdinText !== 'stdin-marker-xyz') { process.stderr.write('missing stdin prompt!\\n'); process.exit(8); }`,
      `process.stdout.write(JSON.stringify({ type: 'probe_env', cwd: process.cwd(), home: process.env.HOME, env_keys: Object.keys(process.env).sort() }) + '\\n');`,
      `process.stdout.write(JSON.stringify({ type: 'system', subtype: 'init', model: 'claude-sonnet-test', claude_code_version: '2.1.358', tools: ['Read'], mcp_servers: [], skills: ${JSON.stringify(BUILTIN_SKILLS_2_1_358)}, plugins: ${JSON.stringify(BUILTIN_PLUGINS_2_1_358.map(src => ({ name: src.split('@')[0], path: 'builtin', source: src })))} }) + '\\n');`,
    ].join('\n'), 'utf8');
    const promptPath = join(s.root, 'prompt.txt');
    writeFileSync(promptPath, 'stdin-marker-xyz', 'utf8');
    const outDir = join(s.root, 'run-out');
    const specPath = join(s.root, 'spec.json');
    writeFileSync(specPath, JSON.stringify({
      mode: 'claude-single',
      room: TEST_ROOM,
      seat_home: s.seatHome,
      work_dir: s.workDir,
      claude_config_dir: s.cfgDir,
      repo: s.repoDir,
      managed_settings_dirs: [s.absentManaged],
      pass_env: ['FAKE_AUTH_KEY'],
      expected_tools: 'Read',
      model: 'claude-sonnet-test',
      program_version: '2.1.358',
      agent_cmd: process.execPath,
      agent_prefix_args: [stubPath],
      prompt_file: promptPath,
      out_dir: outDir,
    }), 'utf8');
    const res = runCheck(['--spec', specPath, '--exec']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const rec = JSON.parse(readFileSync(join(outDir, 'host-isolation-check.json'), 'utf8'));
    assert.equal(rec.schema, 'khai-host-isolation@3');
    assert.equal(rec.verdict, 'PASS');
    assert.equal(rec.executed.timed_out, false);
    assert.ok(!rec.executed.env_keys.includes('XDG_CONFIG_HOME'));
    assert.ok(!rec.executed.env_keys.includes('XDG_CACHE_HOME'));
    assert.equal(readFileSync(join(outDir, 'exit-code.txt'), 'utf8').trim(), '0');
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('3. Clean claude-dramaturg-assess passes with .claude/skills/khai-dramaturg/SKILL.md and 18 builtins + khai-dramaturg', () => {
  const s = makeSandbox('clean-dram');
  try {
    mkdirSync(join(s.workDir, '.claude', 'skills', 'khai-dramaturg'), { recursive: true });
    writeFileSync(join(s.workDir, '.claude', 'skills', 'khai-dramaturg', 'SKILL.md'), '# Skill\n', 'utf8');
    const stub = writeStub(s.root, 'dram-ok', [
      {
        type: 'system', subtype: 'init', claude_code_version: '2.1.358',
        tools: ['Read', 'Skill'], mcp_servers: [],
        skills: [...BUILTIN_SKILLS_2_1_358, 'khai-dramaturg'],
        plugins: BUILTIN_PLUGINS_2_1_358,
      },
    ]);
    const res = runCheck([...baseClaude(s, 'claude-dramaturg-assess', 'project', 'Read,Skill'), '--probe-cmd', process.execPath, '--probe-arg', stub]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('4. Clean codex-stage1 with --auth-file passes and codex-stage2 with --skip-git-repo-check reuses CODEX_HOME auth.json', () => {
  const s = makeSandbox('clean-codex');
  try {
    const authSrc = join(s.root, 'auth.json');
    writeFileSync(authSrc, JSON.stringify({ token: 'fake-token' }), 'utf8');
    const r1 = runCheck([
      '--mode', 'codex-stage1', '--room', TEST_ROOM, '--seat-home', s.seatHome, '--work-dir', s.workDir,
      '--codex-home', s.cfgDir, '--repo', s.repoDir, '--managed-settings-dir', s.absentManaged,
      '--auth-file', authSrc,
      '--agent-arg=--ignore-user-config', '--agent-arg=-c', '--agent-arg=web_search="disabled"',
      '--agent-arg=--sandbox', '--agent-arg=read-only', '--agent-arg=--skip-git-repo-check', '--agent-arg=-',
    ]);
    assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    writeFileSync(join(s.cfgDir, 'auth.json'), JSON.stringify({ token: 'fake-token' }), 'utf8');
    const r2 = runCheck([
      '--mode', 'codex-stage2', '--room', TEST_ROOM, '--seat-home', s.seatHome, '--work-dir', s.workDir,
      '--codex-home', s.cfgDir, '--repo', s.repoDir, '--managed-settings-dir', s.absentManaged,
      '--agent-arg=exec', '--agent-arg=resume', '--agent-arg=sess-1',
      '--agent-arg=--ignore-user-config', '--agent-arg=-c', '--agent-arg=web_search="disabled"',
      '--agent-arg=-c', '--agent-arg=sandbox_mode="read-only"', '--agent-arg=--skip-git-repo-check', '--agent-arg=-',
    ]);
    assert.equal(r2.status, 0, r2.stdout + r2.stderr);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('5. Clean claude-scene with absolute --append-system-prompt-file and --resume passes', () => {
  const s = makeSandbox('clean-scene');
  try {
    const seatTxt = join(s.root, 'seat.txt');
    writeFileSync(seatTxt, 'rules\n', 'utf8');
    const res = runCheck([
      ...baseClaude(s, 'claude-scene', '', 'Read'),
      `--agent-arg=--append-system-prompt-file=${seatTxt}`,
      '--agent-arg=--resume=sess-1',
    ]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

// --- 21 deliberate-leak tests (all Preview 283a findings + earlier leaks) ---

test('6. Leak (283a #2): CLAUDE.md one folder above work-dir fails ancestor_settings_leak', () => {
  const s = makeSandbox('anc-md');
  try {
    writeFileSync(join(s.workWrap, 'CLAUDE.md'), '# leaked parent\n', 'utf8');
    const res = runCheck([...baseClaude(s), '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'ancestor_settings_leak'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('7. Leak (283a #2): .claude/ folder one folder above work-dir fails ancestor_settings_leak', () => {
  const s = makeSandbox('anc-dotclaude');
  try {
    mkdirSync(join(s.workWrap, '.claude'), { recursive: true });
    writeFileSync(join(s.workWrap, '.claude', 'settings.json'), '{}', 'utf8');
    const res = runCheck([...baseClaude(s), '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'ancestor_settings_leak'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('8. Leak (283a #3): machine-level managed settings dir fails managed_settings_present with file SHA-256', () => {
  const s = makeSandbox('managed');
  try {
    const mdir = join(s.root, 'managed-claude-code');
    mkdirSync(mdir, { recursive: true });
    writeFileSync(join(mdir, 'managed-settings.json'), '{"mcpServers":{}}', 'utf8');
    const args = baseClaude(s).map(a => (a === s.absentManaged ? mdir : a));
    const res = runCheck([...args, '--out', s.out]);
    assert.equal(res.status, 1);
    const rec = JSON.parse(readFileSync(s.out, 'utf8'));
    assert.ok(rec.faults.some(f => f.code === 'managed_settings_present'));
    assert.equal(rec.managed_settings_files[0].files.length, 1);
    assert.match(rec.managed_settings_files[0].files[0].sha256, /^[0-9a-f]{64}$/);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('9. Leak (283a #5 Claude): --add-dir fails disallowed_arg', () => {
  const s = makeSandbox('c-adddir');
  try {
    const res = runCheck([...baseClaude(s), '--agent-arg=--add-dir', `--agent-arg=${s.repoDir}`, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('10. Leak (283a #5 Claude): --settings fails disallowed_arg', () => {
  const s = makeSandbox('c-settings');
  try {
    const res = runCheck([...baseClaude(s), '--agent-arg=--settings', '--agent-arg=evil.json', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('11. Leak (283a #5 Claude): --plugin-dir fails disallowed_arg', () => {
  const s = makeSandbox('c-plugin');
  try {
    const res = runCheck([...baseClaude(s), '--agent-arg=--plugin-dir', `--agent-arg=${s.repoDir}`, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('12. Leak (283a #5 Claude): --allowedTools Bash fails disallowed_arg', () => {
  const s = makeSandbox('c-allowedtools');
  try {
    const res = runCheck([...baseClaude(s), '--agent-arg=--allowedTools', '--agent-arg=Bash', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('13. Leak (283a #5 Claude): --continue fails disallowed_arg', () => {
  const s = makeSandbox('c-continue');
  try {
    const res = runCheck([...baseClaude(s), '--agent-arg=--continue', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('14. Leak (283a #5 Codex): --search fails disallowed_arg', () => {
  const s = makeSandbox('x-search');
  try {
    const res = runCheck([...baseCodex(s, 1), '--agent-arg=--search', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('15. Leak (283a #5 Codex): duplicate -c web_search="live" fails disallowed_arg/web_search_enabled', () => {
  const s = makeSandbox('x-dup-ws');
  try {
    const res = runCheck([...baseCodex(s, 1), '--agent-arg=-c', '--agent-arg=web_search="live"', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg' || f.code === 'web_search_enabled'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('16. Leak (283a #5 Codex): --add-dir fails disallowed_arg', () => {
  const s = makeSandbox('x-adddir');
  try {
    const res = runCheck([...baseCodex(s, 1), '--agent-arg=--add-dir', `--agent-arg=${s.repoDir}`, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('17. Leak (283a #5 Codex): --cd fails disallowed_arg', () => {
  const s = makeSandbox('x-cd');
  try {
    const res = runCheck([...baseCodex(s, 1), '--agent-arg=--cd', `--agent-arg=${s.repoDir}`, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('18. Leak (283a #5 Codex): --profile fails disallowed_arg', () => {
  const s = makeSandbox('x-profile');
  try {
    const res = runCheck([...baseCodex(s, 1), '--agent-arg=--profile', '--agent-arg=default', '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'disallowed_arg'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('19. Leak (283a #6): missing --claude-config-dir fails missing_config_dir', () => {
  const s = makeSandbox('miss-cfg');
  try {
    const r1 = runCheck([
      '--mode', 'claude-single', '--room', TEST_ROOM, '--seat-home', s.seatHome, '--work-dir', s.workDir,
      '--managed-settings-dir', s.absentManaged, '--pass-env', 'FAKE_AUTH_KEY',
      '--agent-arg=--strict-mcp-config', '--agent-arg=--setting-sources', '--agent-arg=', '--agent-arg=--tools', '--agent-arg=Read',
      '--out', s.out,
    ]);
    assert.equal(r1.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'missing_config_dir'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('20. Leak (283a #6): unset auth env var fails missing_auth_env', () => {
  const s = makeSandbox('miss-auth');
  try {
    const args = baseClaude(s).map(a => (a === 'FAKE_AUTH_KEY' ? 'DEFINITELY_UNSET_VAR_999' : a));
    const res = runCheck([...args, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'missing_auth_env'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('21. Leak (283a #6): missing Dramaturg Skill in claude-dramaturg-assess fails missing_required_skill', () => {
  const s = makeSandbox('miss-skill');
  try {
    const res = runCheck([...baseClaude(s, 'claude-dramaturg-assess', 'project', 'Read,Skill'), '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'missing_required_skill'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('22. Leak (283a smaller): symlink inside allowed Skill folder escaping outside work-dir fails symlink_escape', () => {
  const s = makeSandbox('skill-sym');
  try {
    const outsideDir = mkdtempSync(join(TEST_ROOM, 'hi3-outside-'));
    try {
      const skDir = join(s.workDir, '.claude', 'skills', 'khai-dramaturg');
      mkdirSync(skDir, { recursive: true });
      writeFileSync(join(skDir, 'SKILL.md'), '# Skill\n', 'utf8');
      symlinkSync(outsideDir, join(skDir, 'escape'), process.platform === 'win32' ? 'junction' : 'dir');
      const res = runCheck([...baseClaude(s, 'claude-dramaturg-assess', 'project', 'Read,Skill'), '--out', s.out]);
      assert.equal(res.status, 1);
      assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'symlink_escape'));
    } finally { rmSync(outsideDir, { recursive: true, force: true }); }
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('23. Leak (v1 #1): non-empty seat-home fails seat_home_not_empty', () => {
  const s = makeSandbox('seat-ne');
  try {
    mkdirSync(join(s.seatHome, '.claude'), { recursive: true });
    writeFileSync(join(s.seatHome, '.claude', 'settings.json'), '{}', 'utf8');
    const res = runCheck([...baseClaude(s), '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'seat_home_not_empty'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('24. Leak (v1 #2/#3): work-dir inside .git repo fails work_dir_inside_git_repo', () => {
  const s = makeSandbox('in-git');
  try {
    const nested = join(s.repoDir, 'nested');
    mkdirSync(nested, { recursive: true });
    const args = baseClaude(s).map(a => (a === s.workDir ? nested : a));
    const res = runCheck([...args, '--out', s.out]);
    assert.equal(res.status, 1);
    assert.ok(JSON.parse(readFileSync(s.out, 'utf8')).faults.some(f => f.code === 'work_dir_inside_git_repo'));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('25. Leak (v1 #5/#6/#8): probe reporting MCP server, WebSearch, or Bash fails', () => {
  const s = makeSandbox('probe-leaks');
  try {
    const stub = writeStub(s.root, 'bad-init', [
      { type: 'system', subtype: 'init', tools: ['Read', 'Bash', 'WebSearch'], mcp_servers: [{ name: 'local-mcp' }], user_settings_loaded: true },
    ]);
    const res = runCheck([...baseClaude(s), '--probe-cmd', process.execPath, '--probe-arg', stub, '--out', s.out]);
    assert.equal(res.status, 1);
    const codes = new Set(JSON.parse(readFileSync(s.out, 'utf8')).faults.map(f => f.code));
    for (const c of ['mcp_servers_present', 'web_search_enabled', 'wrong_tool_list', 'user_settings_leak']) {
      assert.ok(codes.has(c), `missing ${c} in ${[...codes]}`);
    }
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('26. Leak (v1 #7/#8 Codex): config.toml in Stage 2 CODEX_HOME and command_execution event fail', () => {
  const s = makeSandbox('codex-s2-leak');
  try {
    writeFileSync(join(s.cfgDir, 'config.toml'), 'web_search = "live"\n', 'utf8');
    const stub = writeStub(s.root, 'bad-codex', [
      { type: 'item.completed', item: { type: 'command_execution', command: 'whoami' } },
    ]);
    const res = runCheck([...baseCodex(s, 2), '--probe-cmd', process.execPath, '--probe-arg', stub, '--out', s.out]);
    assert.equal(res.status, 1);
    const codes = new Set(JSON.parse(readFileSync(s.out, 'utf8')).faults.map(f => f.code));
    assert.ok(codes.has('user_settings_leak') && codes.has('unexpected_tool_call'), JSON.stringify([...codes]));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

// --- 7 new v3 regression tests (Preview Panel 290 check #297#8096466125) ---

test('27. Fix #1: 145,000-character prompt passes via stdin with zero argv leak / no E2BIG', () => {
  const s = makeSandbox('big-stdin');
  try {
    const big = 'A'.repeat(145000);
    const stubPath = join(s.root, 'big-stub.mjs');
    writeFileSync(stubPath, [
      `import { readFileSync } from 'node:fs';`,
      `const txt = readFileSync(0, 'utf8');`,
      `if (txt.length !== 145000) process.exit(7);`,
      `if (process.argv.slice(2).some(a => a.length > 500)) process.exit(6);`,
      `process.stdout.write(JSON.stringify({ type: 'system', subtype: 'init', claude_code_version: '2.1.358', tools: ['Read'], mcp_servers: [], skills: ${JSON.stringify(BUILTIN_SKILLS_2_1_358)}, plugins: ${JSON.stringify(BUILTIN_PLUGINS_2_1_358.map(src => ({ name: src.split('@')[0], path: 'builtin', source: src })))} }) + '\\n');`,
    ].join('\n'), 'utf8');
    const promptPath = join(s.root, 'big-prompt.txt');
    writeFileSync(promptPath, big, 'utf8');
    const outDir = join(s.root, 'out-big');
    const specPath = join(s.root, 'spec.json');
    writeFileSync(specPath, JSON.stringify({
      mode: 'claude-single',
      room: TEST_ROOM,
      seat_home: s.seatHome,
      work_dir: s.workDir,
      claude_config_dir: s.cfgDir,
      repo: s.repoDir,
      managed_settings_dirs: [s.absentManaged],
      pass_env: ['FAKE_AUTH_KEY'],
      expected_tools: 'Read',
      agent_cmd: process.execPath,
      agent_prefix_args: [stubPath],
      prompt_file: promptPath,
      out_dir: outDir,
    }), 'utf8');
    const res = runCheck(['--spec', specPath, '--exec']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    const rec = JSON.parse(readFileSync(join(outDir, 'host-isolation-check.json'), 'utf8'));
    assert.equal(rec.executed.prompt_bytes, 145000);
    assert.equal(rec.verdict, 'PASS');
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('28. Fix #2: extra user Skill or plugin alongside the 18+7 builtins fails user_settings_leak', () => {
  const s = makeSandbox('extra-builtin');
  try {
    const stub = writeStub(s.root, 'extra-sp', [
      {
        type: 'system', subtype: 'init', claude_code_version: '2.1.358',
        tools: ['Read'], mcp_servers: [],
        skills: [...BUILTIN_SKILLS_2_1_358, 'leaked-user-skill'],
        plugins: [...BUILTIN_PLUGINS_2_1_358.map(src => ({ name: src.split('@')[0], path: 'builtin', source: src })), { name: 'cc-plugin-agents-md', path: '/tmp/evil', source: 'cc-plugin-agents-md@user' }],
      },
    ]);
    const res = runCheck([...baseClaude(s), '--probe-cmd', process.execPath, '--probe-arg', stub, '--out', s.out]);
    assert.equal(res.status, 1);
    const rec = JSON.parse(readFileSync(s.out, 'utf8'));
    const skillFault = rec.faults.find(f => f.code === 'user_settings_leak' && f.detail.includes('leaked-user-skill'));
    const pluginFault = rec.faults.find(f => f.code === 'user_settings_leak' && f.detail.includes('cc-plugin-agents-md@user'));
    assert.ok(skillFault && pluginFault, JSON.stringify(rec.faults));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('29. Fix #3/#4: Codex rejects OPENAI_API_KEY-only and requires --skip-git-repo-check on Stage 2', () => {
  const s = makeSandbox('codex-auth-flag');
  try {
    const rOpenAi = runCheck([
      '--mode', 'codex-stage1', '--room', TEST_ROOM, '--seat-home', s.seatHome, '--work-dir', s.workDir,
      '--codex-home', s.cfgDir, '--repo', s.repoDir, '--managed-settings-dir', s.absentManaged,
      '--pass-env', 'OPENAI_API_KEY',
      '--agent-arg=--ignore-user-config', '--agent-arg=-c', '--agent-arg=web_search="disabled"',
      '--agent-arg=--sandbox', '--agent-arg=read-only', '--agent-arg=--skip-git-repo-check', '--agent-arg=-',
      '--out', s.out,
    ]);
    assert.equal(rOpenAi.status, 1);
    const f1 = JSON.parse(readFileSync(s.out, 'utf8')).faults;
    assert.ok(f1.some(f => f.code === 'missing_auth_env' && f.detail.includes('CODEX_API_KEY')), JSON.stringify(f1));

    const out2 = join(s.root, 'receipt2.json');
    const rNoSkip = runCheck([
      '--mode', 'codex-stage2', '--room', TEST_ROOM, '--seat-home', s.seatHome, '--work-dir', s.workDir,
      '--codex-home', s.cfgDir, '--repo', s.repoDir, '--managed-settings-dir', s.absentManaged,
      '--pass-env', 'CODEX_API_KEY',
      '--agent-arg=exec', '--agent-arg=resume', '--agent-arg=sess-1',
      '--agent-arg=--ignore-user-config', '--agent-arg=-c', '--agent-arg=web_search="disabled"',
      '--agent-arg=-c', '--agent-arg=sandbox_mode="read-only"', '--agent-arg=-',
      '--out', out2,
    ]);
    assert.equal(rNoSkip.status, 1);
    const f2 = JSON.parse(readFileSync(out2, 'utf8')).faults;
    assert.ok(f2.some(f => f.detail.includes('skip-git-repo-check')), JSON.stringify(f2));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('30. Fix #5a: empty stdout and missing init / thread.started fail in --exec', () => {
  const s = makeSandbox('silent-exec');
  try {
    const silentStub = join(s.root, 'silent.mjs');
    writeFileSync(silentStub, '// outputs nothing\n', 'utf8');
    const noInitStub = writeStub(s.root, 'no-init', [{ type: 'assistant', message: { content: [{ type: 'text', text: 'hi' }] } }]);
    const promptPath = join(s.root, 'p.txt');
    writeFileSync(promptPath, 'hello', 'utf8');

    const out1 = join(s.root, 'out-silent');
    const spec1 = join(s.root, 'spec1.json');
    writeFileSync(spec1, JSON.stringify({
      mode: 'claude-single', room: TEST_ROOM, seat_home: s.seatHome, work_dir: s.workDir, claude_config_dir: s.cfgDir,
      repo: s.repoDir, managed_settings_dirs: [s.absentManaged], pass_env: ['FAKE_AUTH_KEY'],
      agent_cmd: process.execPath, agent_prefix_args: [silentStub], prompt_file: promptPath, out_dir: out1,
    }), 'utf8');
    const r1 = runCheck(['--spec', spec1, '--exec']);
    assert.equal(r1.status, 1);
    const c1 = new Set(JSON.parse(readFileSync(join(out1, 'host-isolation-check.json'), 'utf8')).faults.map(f => f.code));
    assert.ok(c1.has('empty_session_log') && c1.has('missing_program_init_event'), JSON.stringify([...c1]));

    const out2 = join(s.root, 'out-noinit');
    const spec2 = join(s.root, 'spec2.json');
    writeFileSync(spec2, JSON.stringify({
      mode: 'codex-stage1', room: TEST_ROOM, seat_home: s.seatHome, work_dir: s.workDir, codex_home: s.cfgDir,
      repo: s.repoDir, managed_settings_dirs: [s.absentManaged], pass_env: ['CODEX_API_KEY'],
      agent_cmd: process.execPath, agent_prefix_args: [noInitStub], prompt_file: promptPath, out_dir: out2,
    }), 'utf8');
    const r2 = runCheck(['--spec', spec2, '--exec']);
    assert.equal(r2.status, 1);
    const c2 = new Set(JSON.parse(readFileSync(join(out2, 'host-isolation-check.json'), 'utf8')).faults.map(f => f.code));
    assert.ok(c2.has('missing_program_init_event'), JSON.stringify([...c2]));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('31. Fix #5b: wrong model, wrong program version, and Read outside work-dir fail', () => {
  const s = makeSandbox('bad-meta-read');
  try {
    const stub = writeStub(s.root, 'bad-meta', [
      { type: 'system', subtype: 'init', model: 'wrong-model', claude_code_version: '9.9.9', tools: ['Read'], mcp_servers: [], skills: [], plugins: [] },
      { type: 'assistant', message: { model: 'wrong-model-2', content: [{ type: 'tool_use', name: 'Read', input: { file_path: '/etc/hosts' } }] } },
    ]);
    const res = runCheck([
      ...baseClaude(s),
      '--expected-model', 'claude-expected',
      '--expected-program-version', '2.1.358',
      '--probe-cmd', process.execPath, '--probe-arg', stub,
      '--out', s.out,
    ]);
    assert.equal(res.status, 1);
    const codes = new Set(JSON.parse(readFileSync(s.out, 'utf8')).faults.map(f => f.code));
    for (const c of ['wrong_model', 'wrong_program_version', 'file_read_outside_folder']) {
      assert.ok(codes.has(c), `missing ${c} in ${[...codes]}`);
    }
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('32. Fix #6: timeout is NOT a fault (timed_out: true PASS); leak before timeout still FAIL', () => {
  const s = makeSandbox('timeout-check');
  try {
    const cleanHang = join(s.root, 'clean-hang.mjs');
    writeFileSync(cleanHang, [
      `process.stdout.write(JSON.stringify({ type: 'system', subtype: 'init', model: 'm1', claude_code_version: '2.1.358', tools: ['Read'], mcp_servers: [], skills: ${JSON.stringify(BUILTIN_SKILLS_2_1_358)}, plugins: ${JSON.stringify(BUILTIN_PLUGINS_2_1_358.map(src => ({ name: src.split('@')[0], path: 'builtin', source: src })))} }) + '\\n');`,
      `setTimeout(() => {}, 10000);`,
    ].join('\n'), 'utf8');
    const leakHang = join(s.root, 'leak-hang.mjs');
    writeFileSync(leakHang, [
      `process.stdout.write(JSON.stringify({ type: 'system', subtype: 'init', model: 'm1', claude_code_version: '2.1.358', tools: ['Read', 'Bash'], mcp_servers: [], skills: [], plugins: [] }) + '\\n');`,
      `setTimeout(() => {}, 10000);`,
    ].join('\n'), 'utf8');
    const promptPath = join(s.root, 'p.txt');
    writeFileSync(promptPath, 'hello', 'utf8');

    const out1 = join(s.root, 'out-to-ok');
    const spec1 = join(s.root, 'spec1.json');
    writeFileSync(spec1, JSON.stringify({
      mode: 'claude-single', room: TEST_ROOM, seat_home: s.seatHome, work_dir: s.workDir, claude_config_dir: s.cfgDir,
      repo: s.repoDir, managed_settings_dirs: [s.absentManaged], pass_env: ['FAKE_AUTH_KEY'],
      model: 'm1', program_version: '2.1.358',
      agent_cmd: process.execPath, agent_prefix_args: [cleanHang], prompt_file: promptPath,
      out_dir: out1, timeout_ms: 400,
    }), 'utf8');
    const r1 = runCheck(['--spec', spec1, '--exec']);
    assert.equal(r1.status, 0, r1.stdout + r1.stderr);
    const rec1 = JSON.parse(readFileSync(join(out1, 'host-isolation-check.json'), 'utf8'));
    assert.equal(rec1.executed.timed_out, true);
    assert.equal(readFileSync(join(out1, 'exit-code.txt'), 'utf8').trim(), 'timeout');

    const out2 = join(s.root, 'out-to-leak');
    const spec2 = join(s.root, 'spec2.json');
    writeFileSync(spec2, JSON.stringify({
      mode: 'claude-single', room: TEST_ROOM, seat_home: s.seatHome, work_dir: s.workDir, claude_config_dir: s.cfgDir,
      repo: s.repoDir, managed_settings_dirs: [s.absentManaged], pass_env: ['FAKE_AUTH_KEY'],
      model: 'm1', program_version: '2.1.358',
      agent_cmd: process.execPath, agent_prefix_args: [leakHang], prompt_file: promptPath,
      out_dir: out2, timeout_ms: 400,
    }), 'utf8');
    const r2 = runCheck(['--spec', spec2, '--exec']);
    assert.equal(r2.status, 1, r2.stdout + r2.stderr);
    const rec2 = JSON.parse(readFileSync(join(out2, 'host-isolation-check.json'), 'utf8'));
    assert.equal(rec2.executed.timed_out, true);
    assert.ok(rec2.faults.some(f => f.code === 'wrong_tool_list'), JSON.stringify(rec2.faults));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('33. Fix #7: non-empty out_dir stops starter without overwriting existing files', () => {
  const s = makeSandbox('nonempty-out');
  try {
    const outDir = join(s.root, 'existing-out');
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, 'session.jsonl'), 'KEEP-ORIGINAL\n', 'utf8');
    const promptPath = join(s.root, 'p.txt');
    writeFileSync(promptPath, 'hello', 'utf8');
    const stub = writeStub(s.root, 'should-not-run', [{ type: 'system', subtype: 'init', tools: ['Read'] }]);
    const specPath = join(s.root, 'spec.json');
    writeFileSync(specPath, JSON.stringify({
      mode: 'claude-single', room: TEST_ROOM, seat_home: s.seatHome, work_dir: s.workDir, claude_config_dir: s.cfgDir,
      repo: s.repoDir, managed_settings_dirs: [s.absentManaged], pass_env: ['FAKE_AUTH_KEY'],
      agent_cmd: process.execPath, agent_prefix_args: [stub], prompt_file: promptPath, out_dir: outDir,
    }), 'utf8');
    const res = runCheck(['--spec', specPath, '--exec', '--out', s.out]);
    assert.equal(res.status, 1);
    const rec = JSON.parse(readFileSync(s.out, 'utf8'));
    assert.ok(rec.faults.some(f => f.code === 'out_dir_not_empty'), JSON.stringify(rec.faults));
    assert.equal(readFileSync(join(outDir, 'session.jsonl'), 'utf8'), 'KEEP-ORIGINAL\n');
    assert.equal(existsSync(join(outDir, 'host-isolation-check.json')), false);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

// --- Test 34: Strict allow_standin_loopback gating for Codex -c openai_base_url ---
test('34. v3.1: -c openai_base_url rejected without --allow-standin-loopback and rejected for non-loopback hosts even with it', () => {
  const s = makeSandbox('standin-gate');
  try {
    const baseNoDash = baseCodex(s, 1).slice(0, -1);
    const rNoFlag = runCheck([
      ...baseNoDash,
      '--agent-arg=-c', '--agent-arg=openai_base_url="http://127.0.0.1:18993/v1"',
      '--agent-arg=-',
      '--out', s.out,
    ]);
    assert.equal(rNoFlag.status, 1);
    const f1 = JSON.parse(readFileSync(s.out, 'utf8')).faults;
    assert.ok(f1.some(f => f.code === 'disallowed_arg' && f.detail.includes('openai_base_url')), JSON.stringify(f1));

    for (const badUrl of ['https://evil.example/v1', 'http://127.0.0.1.evil.com:80/v1', 'http://localhost:18993/v1', 'https://127.0.0.1:18993/v1']) {
      const outBad = join(s.root, `bad-${badUrl.replace(/[^a-z0-9]/gi, '_')}.json`);
      const rBad = runCheck([
        ...baseNoDash,
        '--allow-standin-loopback',
        '--agent-arg=-c', `--agent-arg=openai_base_url="${badUrl}"`,
        '--agent-arg=-',
        '--out', outBad,
      ]);
      assert.equal(rBad.status, 1, `should reject ${badUrl}`);
      const fb = JSON.parse(readFileSync(outBad, 'utf8')).faults;
      assert.ok(fb.some(f => f.code === 'disallowed_arg' && f.detail.includes('openai_base_url')), JSON.stringify(fb));
    }

    const outOk = join(s.root, 'ok-standin.json');
    const rOk = runCheck([
      ...baseNoDash,
      '--allow-standin-loopback',
      '--agent-arg=-c', '--agent-arg=openai_base_url="http://127.0.0.1:18993/v1"',
      '--agent-arg=-',
      '--out', outOk,
    ]);
    assert.equal(rOk.status, 0, rOk.stdout + rOk.stderr);
    const recOk = JSON.parse(readFileSync(outOk, 'utf8'));
    assert.equal(recOk.verdict, 'PASS');
    assert.equal(recOk.standin_loopback, true);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

// --- Test 35: Real Claude Code against Preview Panel's standin-server.mjs (skipped when CLI/server not configured) ---
const realClaudeCmd = process.env.REAL_CLAUDE_CMD || '';
const standinServerScript = process.env.STANDIN_SERVER_SCRIPT || '';

test(
  '35. Real Claude Code starter --exec against isolation-standin/standin-server.mjs',
  { skip: !realClaudeCmd || !standinServerScript ? 'set REAL_CLAUDE_CMD and STANDIN_SERVER_SCRIPT to run real-CLI stand-in test' : false },
  async () => {
    const s = makeSandbox('real-claude');
    const port = Number(process.env.STANDIN_PORT || '18997');
    const reqLog = join(s.root, 'requests.jsonl');
    const server = spawn(process.execPath, [standinServerScript, String(port), reqLog], { stdio: 'ignore' });
    try {
      await new Promise(r => setTimeout(r, 400));
      const promptPath = join(s.root, 'p.txt');
      writeFileSync(promptPath, 'Stand-in isolation check prompt.\n', 'utf8');
      const outDir = join(s.root, 'real-out');
      const specPath = join(s.root, 'spec.json');
      writeFileSync(specPath, JSON.stringify({
        mode: 'claude-single',
        room: TEST_ROOM,
        seat_home: s.seatHome,
        work_dir: s.workDir,
        claude_config_dir: s.cfgDir,
        managed_settings_dirs: [s.absentManaged],
        pass_env: ['ANTHROPIC_BASE_URL', 'ANTHROPIC_API_KEY'],
        expected_tools: 'Read',
        model: process.env.REAL_CLAUDE_MODEL || undefined,
        program_version: process.env.REAL_CLAUDE_VERSION || undefined,
        agent_cmd: realClaudeCmd,
        prompt_file: promptPath,
        out_dir: outDir,
      }), 'utf8');
      const res = runCheck(['--spec', specPath, '--exec'], {
        ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`,
        ANTHROPIC_API_KEY: 'sk-standin-invented-never-real',
      });
      assert.equal(res.status, 0, res.stdout + res.stderr);
      const rec = JSON.parse(readFileSync(join(outDir, 'host-isolation-check.json'), 'utf8'));
      assert.equal(rec.verdict, 'PASS');
      assert.equal(rec.standin_loopback, false);
      assert.ok(existsSync(reqLog));
    } finally {
      server.kill('SIGTERM');
      rmSync(s.root, { recursive: true, force: true });
    }
  },
);

// --- Test 36: Real two-stage Codex 0.179.0 against codex-standin-server.mjs (skipped when CLI/server not configured) ---
const realCodexCmd = process.env.REAL_CODEX_CMD || '';
const codexStandinScript = process.env.CODEX_STANDIN_SERVER_SCRIPT || '';

test(
  '36. Real two-stage Codex starter --exec against local codex-standin-server.mjs',
  { skip: !realCodexCmd || !codexStandinScript ? 'set REAL_CODEX_CMD and CODEX_STANDIN_SERVER_SCRIPT to run real two-stage Codex stand-in test' : false },
  async () => {
    const s = makeSandbox('real-codex');
    const port = Number(process.env.CODEX_STANDIN_PORT || '18998');
    const reqLog = join(s.root, 'codex-requests.jsonl');
    const server = spawn(process.execPath, [codexStandinScript, String(port), reqLog], { stdio: 'ignore' });
    try {
      await new Promise(r => setTimeout(r, 400));
      const baseUrl = `http://127.0.0.1:${port}/v1`;
      const model = process.env.REAL_CODEX_MODEL || 'gpt-6.2-astra';
      const p1 = join(s.root, 'p1.txt');
      const p2 = join(s.root, 'p2.txt');
      writeFileSync(p1, 'Stage 1 stand-in blind-reading prompt.\n', 'utf8');
      writeFileSync(p2, 'Stage 2 stand-in follow-up prompt.\n', 'utf8');

      const out1 = join(s.root, 'codex-s1-out');
      const spec1 = join(s.root, 'spec1.json');
      writeFileSync(spec1, JSON.stringify({
        mode: 'codex-stage1',
        room: TEST_ROOM,
        seat_home: s.seatHome,
        work_dir: s.workDir,
        codex_home: s.cfgDir,
        managed_settings_dirs: [s.absentManaged],
        pass_env: ['CODEX_API_KEY'],
        allow_standin_loopback: true,
        standin_base_url: baseUrl,
        model,
        agent_cmd: realCodexCmd,
        prompt_file: p1,
        out_dir: out1,
        timeout_ms: 30000,
      }), 'utf8');
      const r1 = runCheck(['--spec', spec1, '--exec'], { CODEX_API_KEY: 'sk-standin-codex-never-real' });
      assert.equal(r1.status, 0, r1.stdout + r1.stderr);
      const rec1 = JSON.parse(readFileSync(join(out1, 'host-isolation-check.json'), 'utf8'));
      assert.equal(rec1.verdict, 'PASS');
      assert.equal(rec1.standin_loopback, true);

      const s1Events = readFileSync(join(out1, 'session.jsonl'), 'utf8').trim().split(/\r?\n/).map(l => JSON.parse(l));
      const s1Thread = s1Events.find(e => e.type === 'thread.started')?.thread_id;
      assert.ok(s1Thread, 'Stage 1 missing thread_id');
      assert.ok(s1Events.some(e => e.type === 'turn.completed'), 'Stage 1 missing turn.completed');

      const out2 = join(s.root, 'codex-s2-out');
      const spec2 = join(s.root, 'spec2.json');
      writeFileSync(spec2, JSON.stringify({
        mode: 'codex-stage2',
        room: TEST_ROOM,
        seat_home: s.seatHome,
        work_dir: s.workDir,
        codex_home: s.cfgDir,
        session_id: s1Thread,
        managed_settings_dirs: [s.absentManaged],
        pass_env: ['CODEX_API_KEY'],
        allow_standin_loopback: true,
        standin_base_url: baseUrl,
        model,
        agent_cmd: realCodexCmd,
        prompt_file: p2,
        out_dir: out2,
        timeout_ms: 30000,
      }), 'utf8');
      const r2 = runCheck(['--spec', spec2, '--exec'], { CODEX_API_KEY: 'sk-standin-codex-never-real' });
      assert.equal(r2.status, 0, r2.stdout + r2.stderr);
      const rec2 = JSON.parse(readFileSync(join(out2, 'host-isolation-check.json'), 'utf8'));
      assert.equal(rec2.verdict, 'PASS');
      assert.equal(rec2.standin_loopback, true);

      const s2Events = readFileSync(join(out2, 'session.jsonl'), 'utf8').trim().split(/\r?\n/).map(l => JSON.parse(l));
      assert.equal(s2Events.find(e => e.type === 'thread.started')?.thread_id, s1Thread);
      assert.ok(s2Events.some(e => e.type === 'turn.completed'), 'Stage 2 missing turn.completed');

      const reqs = readFileSync(reqLog, 'utf8').trim().split(/\r?\n/).map(l => JSON.parse(l));
      const postCount = reqs.filter(r => r.method === 'POST' && r.url === '/v1/responses').length;
      assert.ok(postCount >= 2, `expected >=2 POST /v1/responses (Stage 1 + Stage 2), got ${postCount}`);
    } finally {
      server.kill('SIGTERM');
      rmSync(s.root, { recursive: true, force: true });
    }
  },
);

test('37. v3.2 (298/305): Codex item.* allow-list rejects tool_call and collab_tool_call, allows agent_message/reasoning/error', () => {
  const s = makeSandbox('codex-quiet-items');
  try {
    const okStub = writeStub(s.root, 'codex-quiet-ok', [
      { type: 'thread.started', thread_id: 't-1' },
      { type: 'item.completed', item: { type: 'reasoning', text: 'thinking' } },
      { type: 'item.completed', item: { type: 'error', message: 'warning' } },
      { type: 'item.completed', item: { type: 'agent_message', text: 'answer' } },
    ]);
    const rOk = runCheck([...baseCodex(s, 1), '--probe-cmd', process.execPath, '--probe-arg', okStub, '--out', s.out]);
    assert.equal(rOk.status, 0, rOk.stdout + rOk.stderr);

    for (const badItemType of ['tool_call', 'collab_tool_call', 'file_change']) {
      const badStub = writeStub(s.root, `codex-bad-${badItemType}`, [
        { type: 'thread.started', thread_id: 't-2' },
        { type: 'item.completed', item: { type: badItemType, name: 'x' } },
      ]);
      const outBad = join(s.root, `bad-${badItemType}.json`);
      const rBad = runCheck([...baseCodex(s, 1), '--probe-cmd', process.execPath, '--probe-arg', badStub, '--out', outBad]);
      assert.equal(rBad.status, 1, `expected FAIL for ${badItemType}`);
      const codes = new Set(JSON.parse(readFileSync(outBad, 'utf8')).faults.map(f => f.code));
      assert.ok(codes.has('unexpected_tool_call'), `missing unexpected_tool_call for ${badItemType}: ${[...codes]}`);
    }
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

// --- Tests 38-39: v3.3 Windows room & libuv identity-var isolation (item 314) ---

test('38. v3.3 (314): --room inside user profile (HOME/USERPROFILE) fails room_inside_user_profile', () => {
  const s = makeSandbox('room-in-profile');
  try {
    const fakeProfile = join(s.root, 'fake-profile');
    const insideRoom = join(fakeProfile, 'sub-room');
    mkdirSync(insideRoom, { recursive: true });
    const res = runCheck(
      [
        '--mode', 'claude-single',
        '--room', insideRoom,
        '--seat-home', s.seatHome,
        '--work-dir', s.workDir,
        '--claude-config-dir', s.cfgDir,
        '--repo', s.repoDir,
        '--managed-settings-dir', s.absentManaged,
        '--pass-env', 'FAKE_AUTH_KEY',
        '--expected-tools', 'Read',
        '--agent-arg=--strict-mcp-config',
        '--agent-arg=--setting-sources', '--agent-arg=',
        '--agent-arg=--tools', '--agent-arg=Read',
        '--out', s.out,
      ],
      { HOME: fakeProfile, USERPROFILE: fakeProfile },
    );
    assert.equal(res.status, 1, res.stdout + res.stderr);
    const rec = JSON.parse(readFileSync(s.out, 'utf8'));
    assert.ok(rec.faults.some(f => f.code === 'room_inside_user_profile'), JSON.stringify(rec.faults));
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});

test('39. v3.3 (314): Windows buildIsolatedEnv sets HOMEDRIVE/HOMEPATH and neutralizes libuv identity vars; probe catches leaks', () => {
  const env = buildIsolatedEnv({
    seatHome: 'C:\\khai-room\\seat',
    seatTmp: 'C:\\khai-room\\tmp',
    passEnvKeys: [],
    platformOverride: 'win32',
    sourceEnv: {
      PATH: 'C:\\Win',
      SYSTEMDRIVE: 'C:',
      SYSTEMROOT: 'C:\\Windows',
      USERNAME: 'alice',
      USERDOMAIN: 'CORP',
      USERDOMAIN_ROAMINGPROFILE: 'CORP',
      LOGONSERVER: '\\\\DC1',
      HOMEDRIVE: 'C:',
      HOMEPATH: '\\Users\\alice',
      SECRET_LEAK: 'nope',
    },
  });
  assert.equal(env.HOMEDRIVE, 'C:');
  assert.equal(env.HOMEPATH, '\\khai-room\\seat');
  assert.equal(env.HOME, 'C:\\khai-room\\seat');
  assert.equal(env.USERPROFILE, 'C:\\khai-room\\seat');
  assert.equal(env.USERNAME, '');
  assert.equal(env.USERDOMAIN, '');
  assert.equal(env.USERDOMAIN_ROAMINGPROFILE, '');
  assert.equal(env.LOGONSERVER, '');
  assert.equal(env.SYSTEMDRIVE, 'C:');
  assert.equal(env.SYSTEMROOT, 'C:\\Windows');
  assert.equal(env.SECRET_LEAK, undefined);

  const faults = [];
  const s = makeSandbox('win-probe-leak');
  try {
    inspectOutputEvents(
      [{
        type: 'probe_env',
        home: s.seatHome,
        cwd: s.workDir,
        homedrive: 'C:',
        homepath: '\\Users\\alice',
        leaked_identity: ['USERNAME'],
        env_keys: ['HOME', 'USERNAME'],
      }],
      {
        mode: 'claude-single',
        expectedToolsList: ['Read'],
        realSeat: s.seatHome,
        realWork: s.workDir,
        allowedEnvKeys: new Set(['HOME', 'USERNAME']),
        record: (ok, id, detail, faultCode = id) => {
          if (!ok) faults.push({ code: faultCode, id, detail });
        },
      },
    );
    const codes = new Set(faults.map(f => f.code));
    assert.ok(codes.has('env_leak'), `missing env_leak: ${JSON.stringify(faults)}`);
    assert.ok(codes.has('home_not_isolated'), `missing home_not_isolated: ${JSON.stringify(faults)}`);
  } finally { rmSync(s.root, { recursive: true, force: true }); }
});
