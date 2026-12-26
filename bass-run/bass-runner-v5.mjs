#!/usr/bin/env node
// bass-runner-v5.mjs — isolated BASS evaluation runner for #363.
// Probe wiring (do NOT pass raw `claude`, which exits 0 regardless of answer):
//   --probe-cmd node --probe-arg <path>/probe.mjs --probe-arg {arm}
// Values starting with "-" MUST use "=" syntax (e.g. --agent-arg=-p --agent-arg=--model --agent-arg=--effort).
// Timeout behavior: reaching --timeout-minutes (default 60) preserves partial work, records timed_out: true
// and counts_as_it_stands: true, does NOT mark the cell failed, and continues to the remaining cells.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const isWindows = process.platform === 'win32';
const BINARY_EXTENSIONS = /\.(tgz|tar|gz|zip|png|jpe?g|gif|exe|bin|node|wasm|so|dll)$/i;
const RESULT_FILES = new Set(['run.json', 'benchmark.json', 'grading.json', 'timing.json', 'evals.json']);
const FORBIDDEN_INPUT_SEGMENTS = new Set(['pilot', '10-intent', 'runs']);
const ZERO_DIGEST = /^(?:sha256|sha384|sha512):0+$|^(?:sha256|sha384|sha512)-A+=*$/;
const BASE_ENV_KEYS = isWindows
  ? ['PATH', 'Path', 'LANG', 'LC_ALL', 'SYSTEMROOT', 'SystemRoot', 'COMSPEC', 'ComSpec', 'PATHEXT', 'WINDIR', 'windir']
  : ['PATH', 'LANG', 'LC_ALL'];

function toPosix(p) {
  return p.split(sep).join('/');
}

function isStrictlyInside(parent, child) {
  const rel = relative(resolve(parent), resolve(child));
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

function digestAs(algo, bytes) {
  if (algo === 'sri-sha512') return 'sha512-' + createHash('sha512').update(bytes).digest('base64');
  return `${algo}:` + createHash(algo).update(bytes).digest('hex');
}

function digestFormatOf(pinned) {
  if (typeof pinned !== 'string') return 'sri-sha512';
  const hex = /^(sha256|sha384|sha512):[0-9a-f]+$/.exec(pinned);
  if (hex) return hex[1];
  if (/^sha512-[A-Za-z0-9+/]+={0,2}$/.test(pinned)) return 'sri-sha512';
  return 'sri-sha512';
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function hashDirectory(rootDir, algo, filterFn = () => true) {
  const hash = createHash(algo === 'sri-sha512' ? 'sha512' : algo);
  const files = listFiles(rootDir).filter(f => filterFn(toPosix(relative(rootDir, f))));
  for (const f of files) {
    const rel = toPosix(relative(rootDir, f));
    hash.update(rel, 'utf8');
    hash.update('\0');
    hash.update(readFileSync(f));
    hash.update('\0');
  }
  return algo === 'sri-sha512' ? 'sha512-' + hash.digest('base64') : `${algo}:` + hash.digest('hex');
}

function isBinaryFile(filePath) {
  if (BINARY_EXTENSIONS.test(filePath)) return true;
  return readFileSync(filePath).subarray(0, 8000).includes(0);
}

function seededShuffle(items, seed) {
  const arr = [...items];
  let state = (Number(seed) >>> 0) || 1;
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function runNpm(args, options = {}) {
  const candidates = [
    process.env.npm_execpath,
    join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    join(dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
  ].filter(Boolean);
  const npmCli = candidates.find(c => c.endsWith('.js') && existsSync(c));
  if (npmCli) {
    return execFileSync(process.execPath, [npmCli, ...args], { ...options, encoding: 'utf8', windowsHide: true });
  }
  return execFileSync(isWindows ? 'npm.cmd' : 'npm', args, { ...options, encoding: 'utf8', windowsHide: true });
}

function preflightNpmInstall(tgzPath, offline) {
  const preflightDir = mkdtempSync(join(tmpdir(), 'preflight-'));
  try {
    writeFileSync(
      join(preflightDir, 'package.json'),
      JSON.stringify({ name: 'preflight-workspace', private: true, version: '0.0.0' }, null, 2) + '\n',
    );
    const installArgs = [
      'install',
      offline ? '--offline' : '--prefer-offline',
      '--no-audit',
      '--no-fund',
      '--ignore-scripts',
      tgzPath,
    ];
    runNpm(installArgs, { cwd: preflightDir, stdio: 'pipe' });
  } finally {
    rmSync(preflightDir, { recursive: true, force: true });
  }
}

function readMarker(evalDir) {
  const markers = readdirSync(evalDir).filter(name => name.endsWith('.md') && statSync(join(evalDir, name)).isFile());
  if (markers.length !== 1) throw new Error(`Expected exactly one marker (<id>.md) in ${evalDir}, found ${markers.length}`);
  const text = readFileSync(join(evalDir, markers[0]), 'utf8').replaceAll('\r\n', '\n');
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) throw new Error(`Marker ${markers[0]} is missing YAML frontmatter`);
  const front = new Map();
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx > 0) front.set(line.slice(0, idx).trim(), line.slice(idx + 1).trim());
  }
  const id = front.get('id');
  const guid = front.get('guid');
  if (!id || !guid) throw new Error(`Marker ${markers[0]} requires id and guid frontmatter`);
  return { file: markers[0], path: join(evalDir, markers[0]), id, guid };
}

function extractTarball(tgzPath, destDir) {
  mkdirSync(destDir, { recursive: true });
  const tgzName = 'pkg.tgz';
  const stagedTgz = join(destDir, tgzName);
  cpSync(tgzPath, stagedTgz);
  try {
    execFileSync('tar', ['-xzf', tgzName, '--strip-components=1'], { cwd: destDir, windowsHide: true });
  } finally {
    rmSync(stagedTgz, { force: true });
  }
}

function computeDigests({ evalDir, markerPath, tgzPath, pkgExtractDir, skillName, protocolPath, formatFor }) {
  const pkgBytes = readFileSync(tgzPath);
  const agentsBytes = readFileSync(join(pkgExtractDir, 'AGENTS.md'));
  const protoBytes = readFileSync(protocolPath ? resolve(protocolPath) : markerPath);
  const skillRoot = join(pkgExtractDir, 'skills', skillName);
  if (!existsSync(join(skillRoot, 'SKILL.md'))) {
    throw new Error(`Package missing skills/${skillName}/SKILL.md`);
  }
  return {
    package: digestAs(formatFor('package'), pkgBytes),
    tarball: digestAs(formatFor('tarball'), pkgBytes),
    agents: digestAs(formatFor('agents'), agentsBytes),
    skill: hashDirectory(skillRoot, formatFor('skill'), rel => rel === 'SKILL.md' || rel.startsWith('references/')),
    inputs: hashDirectory(join(evalDir, 'files'), formatFor('inputs')),
    protocol: digestAs(formatFor('protocol'), protoBytes),
  };
}

function verifyDigests(pinnedDigests, computed) {
  const keys = Object.keys(pinnedDigests);
  if (!keys.length) throw new Error('evals.json kaal.digests is empty');
  const observed = {};
  for (const key of keys) {
    const pinned = pinnedDigests[key];
    if (typeof pinned !== 'string' || !pinned.trim() || ZERO_DIGEST.test(pinned)) {
      throw new Error(`Refusing placeholder or invalid pinned digest for "${key}": ${pinned}`);
    }
    if (!(key in computed)) {
      throw new Error(`Cannot compute digest for unknown key "${key}" (expected one of: ${Object.keys(computed).join(', ')})`);
    }
    if (computed[key] !== pinned) {
      throw new Error(`Digest mismatch for "${key}": pinned=${pinned}, computed=${computed[key]}`);
    }
    observed[key] = computed[key];
  }
  return observed;
}

function stageTaskFiles(evalDir, task, workDir) {
  const filesRoot = join(evalDir, 'files');
  const declared = Array.isArray(task.files) ? task.files : [];
  const copied = [];
  for (const rawEntry of declared) {
    const normalized = toPosix(rawEntry).replace(/\/+$/, '');
    const segments = normalized.split('/');
    if (!normalized.startsWith('files/') || segments.some(s => FORBIDDEN_INPUT_SEGMENTS.has(s) || s === '..' || s === '.' || s === '')) {
      throw new Error(`Refusing unsafe task input path: ${rawEntry}`);
    }
    const src = resolve(evalDir, ...segments);
    if (!isStrictlyInside(filesRoot, src)) {
      throw new Error(`Task input escapes files/: ${rawEntry}`);
    }
    if (!existsSync(src)) throw new Error(`Missing declared task input: ${rawEntry}`);
    const stat = statSync(src);
    const expanded = stat.isDirectory() ? listFiles(src) : [src];
    for (const file of expanded) {
      if (!isStrictlyInside(filesRoot, file)) throw new Error(`Expanded input escapes files/: ${file}`);
      const relFromEval = toPosix(relative(evalDir, file));
      if (relFromEval.split('/').some(s => FORBIDDEN_INPUT_SEGMENTS.has(s))) {
        throw new Error(`Refusing forbidden expanded input: ${relFromEval}`);
      }
      const dst = resolve(workDir, ...relFromEval.split('/'));
      if (!isStrictlyInside(workDir, dst)) throw new Error(`Staged input escapes work folder: ${relFromEval}`);
      mkdirSync(dirname(dst), { recursive: true });
      cpSync(file, dst);
      copied.push(relFromEval);
    }
  }
  return copied.sort();
}

function stageCumulativeArm({ arm, skillName, pkgExtractDir, tgzPath, workDir, offline }) {
  const staged = [];
  if (arm === 'bare') return staged;

  // Cumulative BASS: bare < agents < skill < script (always includes prior layer)
  cpSync(join(pkgExtractDir, 'AGENTS.md'), join(workDir, 'AGENTS.md'));
  staged.push('AGENTS.md');
  if (arm === 'agents') return staged;

  const skillSrc = join(pkgExtractDir, 'skills', skillName);
  const skillDst = join(workDir, '.claude', 'skills', skillName);
  mkdirSync(skillDst, { recursive: true });
  cpSync(join(skillSrc, 'SKILL.md'), join(skillDst, 'SKILL.md'));
  staged.push(`.claude/skills/${skillName}/SKILL.md`);
  const refsSrc = join(skillSrc, 'references');
  if (existsSync(refsSrc)) {
    cpSync(refsSrc, join(skillDst, 'references'), { recursive: true });
    for (const f of listFiles(join(skillDst, 'references'))) {
      staged.push(toPosix(relative(workDir, f)));
    }
  }
  if (arm === 'skill') return staged;

  if (arm === 'script') {
    const pkgJsonPath = join(workDir, 'package.json');
    if (!existsSync(pkgJsonPath)) {
      writeFileSync(pkgJsonPath, JSON.stringify({ name: 'cell-workspace', private: true, version: '0.0.0' }, null, 2) + '\n');
      staged.push('package.json');
    }
    const installArgs = [
      'install',
      offline ? '--offline' : '--prefer-offline',
      '--no-audit',
      '--no-fund',
      '--ignore-scripts',
      tgzPath,
    ];
    runNpm(installArgs, { cwd: workDir, stdio: 'pipe' });
    staged.push('node_modules');
    if (existsSync(join(workDir, 'package-lock.json'))) staged.push('package-lock.json');
  }
  return staged;
}

function buildIsolatedEnv({ cellHome, claudeConfigDir, cellTmp, passEnvKeys }) {
  const env = {};
  for (const key of BASE_ENV_KEYS) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  for (const key of passEnvKeys) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  env.HOME = cellHome;
  if (isWindows) env.USERPROFILE = cellHome;
  env.TMPDIR = cellTmp;
  env.TEMP = cellTmp;
  env.TMP = cellTmp;
  env.CLAUDE_CONFIG_DIR = claudeConfigDir;
  env.CLAUDE_CODE_DISABLE_AUTO_MEMORY = '1';
  return env;
}

function expandPlaceholders(args, vars) {
  return (args ?? []).map(arg =>
    arg
      .replaceAll('{promptFile}', vars.promptFile)
      .replaceAll('{sessionId}', vars.sessionId)
      .replaceAll('{workDir}', vars.workDir)
      .replaceAll('{arm}', vars.arm)
      .replaceAll('{taskId}', vars.taskId),
  );
}

function extractSessionIdFromLog(logPath) {
  if (!existsSync(logPath)) return undefined;
  const text = readFileSync(logPath, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || !line.startsWith('{')) continue;
    try {
      const parsed = JSON.parse(line);
      if (parsed && typeof parsed.session_id === 'string' && parsed.session_id.trim()) {
        return parsed.session_id.trim();
      }
    } catch {
      // Ignore non-JSON lines while scanning.
    }
  }
  return undefined;
}

function collectWorkDeliverables(workDir, stagedSupport, destWorkDir) {
  const excludedSet = new Set(stagedSupport);
  const kept = [];
  const skipped = [];
  mkdirSync(destWorkDir, { recursive: true });
  for (const file of listFiles(workDir)) {
    const rel = toPosix(relative(workDir, file));
    const top = rel.split('/')[0];
    if (top === 'node_modules' || top === '.git' || top === '.claude' || excludedSet.has(rel)) {
      skipped.push(rel);
      continue;
    }
    if (isBinaryFile(file)) {
      skipped.push(`${rel} (binary-excluded)`);
      continue;
    }
    const dst = join(destWorkDir, ...rel.split('/'));
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(file, dst);
    kept.push(rel);
  }
  return { kept, skipped };
}

function assertCleanResultNames(runDir) {
  for (const file of listFiles(runDir)) {
    const rel = toPosix(relative(runDir, file));
    const parts = rel.split('/');
    const leaf = parts.at(-1);
    if (leaf.endsWith('.json') && !RESULT_FILES.has(leaf) && !parts.includes('work')) {
      throw new Error(`Unexpected JSON file outside work/: ${rel}`);
    }
  }
}

function parsePositiveMinutes(raw, flagName) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`--${flagName} must be a positive number, got: ${raw}`);
  }
  return value;
}

function parseRunArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      eval: { type: 'string' },
      package: { type: 'string' },
      'run-id': { type: 'string' },
      protocol: { type: 'string' },
      'agent-cmd': { type: 'string' },
      'agent-arg': { type: 'string', multiple: true },
      'probe-cmd': { type: 'string' },
      'probe-arg': { type: 'string', multiple: true },
      'probe-timeout-minutes': { type: 'string', default: '5' },
      'timeout-minutes': { type: 'string', default: '60' },
      'continue-on-fail': { type: 'boolean', default: false },
      'claude-config-template': { type: 'string' },
      'pass-env': { type: 'string', multiple: true },
      'skip-arms': { type: 'string' },
      'allow-skipped-complete': { type: 'boolean', default: false },
      offline: { type: 'boolean', default: false },
      'stub-grade': { type: 'boolean', default: false },
      'print-digests': { type: 'boolean', default: false },
      harness: { type: 'string', default: 'unknown' },
      model: { type: 'string', default: 'UNKNOWN' },
      effort: { type: 'string', default: 'UNKNOWN' },
      seed: { type: 'string' },
    },
  });
  for (const req of ['eval', 'package']) {
    if (!values[req]) throw new Error(`Missing required option --${req}`);
  }
  if (values['print-digests']) return values;
  for (const req of ['run-id', 'agent-cmd', 'seed']) {
    if (!values[req]) throw new Error(`Missing required option --${req}`);
  }
  if (!/^-?\d+$/.test(values.seed)) {
    throw new Error(`--seed must be an integer, got: ${values.seed}`);
  }
  if (!/^\d{6}-\d{2}$/.test(values['run-id'])) {
    throw new Error(`--run-id must match YYMMDD-NN, got: ${values['run-id']}`);
  }
  values.timeoutMinutes = parsePositiveMinutes(values['timeout-minutes'], 'timeout-minutes');
  values.probeTimeoutMinutes = parsePositiveMinutes(values['probe-timeout-minutes'], 'probe-timeout-minutes');
  return values;
}

function recordSession(sessions, arm, taskId, repeats, k, sessionId) {
  sessions[arm] ??= {};
  if (repeats > 1) {
    sessions[arm][taskId] ??= {};
    sessions[arm][taskId][String(k)] = sessionId;
  } else {
    sessions[arm][taskId] = sessionId;
  }
}

// Ends the agent and everything it started: first politely, after ten seconds by force.
function runLimited(cmd, args, { timeout, ...options }) {
  return new Promise(done => {
    const child = spawn(cmd, args, { ...options, detached: !isWindows });
    let timedOut = false;
    let force;
    const end = signal => {
      try {
        if (isWindows) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
        else process.kill(-child.pid, signal);
      } catch { /* already gone */ }
    };
    const limit = setTimeout(() => {
      timedOut = true;
      end('SIGTERM');
      force = setTimeout(() => end('SIGKILL'), 10_000);
    }, timeout);
    const finish = result => {
      clearTimeout(limit);
      clearTimeout(force);
      if (child.pid) end('SIGKILL');
      done({ ...result, timedOut });
    };
    child.on('error', error => finish({ error, status: null, signal: null }));
    child.on('exit', (status, signal) => finish({ status, signal }));
  });
}

async function run() {
  const opts = parseRunArgs(process.argv.slice(2));
  const evalDir = resolve(opts.eval);
  const tgzPath = resolve(opts.package);
  const evalsBytes = readFileSync(join(evalDir, 'evals.json'));
  const definition = JSON.parse(evalsBytes.toString('utf8'));
  const marker = readMarker(evalDir);
  const skillName = definition.skill_name;
  const kaal = definition.kaal ?? {};
  const pinnedDigests = kaal.digests ?? {};

  const stagingRoot = mkdtempSync(join(tmpdir(), 'stage-'));
  const pkgExtractDir = join(stagingRoot, 'pkg');
  try {
    extractTarball(tgzPath, pkgExtractDir);
    const computed = computeDigests({
      evalDir,
      markerPath: marker.path,
      tgzPath,
      pkgExtractDir,
      skillName,
      protocolPath: opts.protocol,
      formatFor: key => (opts['print-digests'] ? 'sha256' : digestFormatOf(pinnedDigests[key])),
    });
    if (opts['print-digests']) {
      console.log(JSON.stringify(computed, null, 2));
      return;
    }

    // Fail BEFORE creating runs/<runId>/ if any digest is zero-placeholder or mismatched.
    const observedDigests = verifyDigests(pinnedDigests, computed);
    const initialPkgDigest = computed.package;

    const arms = (kaal.arms ?? []).map(a => a.id);
    const repeats = kaal.repeats ?? 1;
    const tasks = definition.evals ?? [];
    const skipArms = new Set((opts['skip-arms'] ?? '').split(',').map(s => s.trim()).filter(Boolean));
    const cells = [];
    for (const arm of arms) {
      if (skipArms.has(arm)) continue;
      for (const task of tasks) {
        for (let k = 1; k <= repeats; k++) cells.push({ arm, task, k });
      }
    }

    // Pre-flight npm install BEFORE creating runs/<runId>/ so a broken tarball does not burn a run ID.
    if (cells.some(c => c.arm === 'script')) {
      preflightNpmInstall(tgzPath, opts.offline);
    }

    const runId = opts['run-id'];
    const runDir = join(evalDir, 'runs', runId);
    if (existsSync(runDir)) throw new Error(`Refusing to overwrite existing run directory: ${runDir}`);
    mkdirSync(runDir, { recursive: true });
    writeFileSync(join(runDir, 'evals.json'), evalsBytes);

    const ordered = seededShuffle(cells, Number(opts.seed));
    const sessions = {};
    const benchmarkArms = {};
    for (const arm of arms) {
      if (!skipArms.has(arm)) benchmarkArms[arm] = { passed: 0, failed: 0, total: 0 };
    }
    const order = [];
    const unrunCells = [];
    const timedOutCells = [];
    let anyFailed = false;
    let stoppedEarly = false;
    let stopReason = null;

    const agentTimeoutMs = Math.max(1, Math.round(opts.timeoutMinutes * 60_000));
    const probeTimeoutMs = Math.max(1, Math.round(opts.probeTimeoutMinutes * 60_000));
    const passedSessionIdPlaceholder = (opts['agent-arg'] ?? []).some(arg => arg.includes('{sessionId}'));

    for (let idx = 0; idx < ordered.length; idx += 1) {
      const { arm, task, k } = ordered[idx];
      const taskId = String(task.id);
      const cellRel = repeats > 1 ? join(arm, taskId, String(k)) : join(arm, taskId);
      const cellDir = join(runDir, cellRel);
      mkdirSync(cellDir, { recursive: true });

      // Neutral temp folder names so even bare cannot see "khai" or "bass".
      const workDir = mkdtempSync(join(tmpdir(), 'run-'));
      const isoRoot = mkdtempSync(join(tmpdir(), 'env-'));
      const cellHome = join(isoRoot, 'home');
      const claudeConfigDir = join(isoRoot, 'cfg');
      const cellTmp = join(isoRoot, 'tmp');
      mkdirSync(cellHome, { recursive: true });
      mkdirSync(claudeConfigDir, { recursive: true });
      mkdirSync(cellTmp, { recursive: true });
      if (opts['claude-config-template']) {
        cpSync(resolve(opts['claude-config-template']), claudeConfigDir, { recursive: true });
      }

      const runnerSessionId = randomUUID();
      let sessionId = runnerSessionId;
      let sessionIdSource = passedSessionIdPlaceholder ? 'passed_arg' : 'runner_generated';
      const promptFile = join(isoRoot, 'prompt.txt');
      const sessionLogPath = join(cellDir, 'session.jsonl');
      const stderrLogPath = join(cellDir, 'stderr.txt');
      const probeLogPath = join(cellDir, 'probe.jsonl');
      const probeStderrPath = join(cellDir, 'probe-stderr.txt');
      let promptFd;
      let logFd;
      let stderrFd;
      let probeLogFd;
      let probeStderrFd;

      const startedAt = new Date().toISOString();
      const t0 = Date.now();
      let stagedInputs = [];
      let stagedSupport = [];
      let exitCode = -1;
      let agentSignal = null;
      let timedOut = false;
      let countsAsItStands = false;
      let failed = false;
      let failureReason = null;
      let errorMessage = null;
      let probeRecord = null;
      let kept = [];
      let skipped = [];

      try {
        if (arm === 'script') {
          const currentPkg = digestAs(digestFormatOf(pinnedDigests.package), readFileSync(tgzPath));
          if (currentPkg !== initialPkgDigest) {
            throw Object.assign(new Error(`Package tarball changed before ${toPosix(cellRel)}`), { failureReason: 'tarball_changed' });
          }
        }

        try {
          stagedInputs = stageTaskFiles(evalDir, task, workDir);
        } catch (err) {
          throw Object.assign(err, { failureReason: 'stage_inputs_error' });
        }

        try {
          stagedSupport = stageCumulativeArm({
            arm,
            skillName,
            pkgExtractDir,
            tgzPath,
            workDir,
            offline: opts.offline,
          });
        } catch (err) {
          throw Object.assign(err, { failureReason: 'npm_install_error' });
        }

        writeFileSync(promptFile, task.prompt);
        const vars = { promptFile, sessionId: runnerSessionId, workDir, arm, taskId };
        const cleanEnv = buildIsolatedEnv({
          cellHome,
          claudeConfigDir,
          cellTmp,
          passEnvKeys: opts['pass-env'] ?? [],
        });

        // Pre-cell probe directly before launching the main agent.
        if (opts['probe-cmd']) {
          const probeArgs = expandPlaceholders(opts['probe-arg'], vars);
          probeLogFd = openSync(probeLogPath, 'w');
          probeStderrFd = openSync(probeStderrPath, 'w');
          const pt0 = Date.now();
          const probeRes = spawnSync(opts['probe-cmd'], probeArgs, {
            cwd: workDir,
            env: cleanEnv,
            stdio: ['ignore', probeLogFd, probeStderrFd],
            timeout: probeTimeoutMs,
            killSignal: 'SIGTERM',
            windowsHide: true,
          });
          const probeElapsed = Date.now() - pt0;
          const probeTimedOut = probeRes.error?.code === 'ETIMEDOUT' || (probeRes.signal === 'SIGTERM' && probeElapsed >= probeTimeoutMs - 500);
          const probeExitCode = probeRes.status ?? -1;
          const probePassed = !probeRes.error && !probeTimedOut && probeExitCode === 0;
          probeRecord = {
            executed: true,
            passed: probePassed,
            exit_code: probeExitCode,
            timed_out: probeTimedOut,
            timeout_minutes: opts.probeTimeoutMinutes,
            duration_seconds: Math.round(probeElapsed / 1000),
            log: 'probe.jsonl',
            stderr: 'probe-stderr.txt',
            ...(probeRes.error ? { error_message: probeRes.error.message } : {}),
          };
          if (!probePassed) {
            failed = true;
            failureReason = 'probe_failed';
            errorMessage = probeTimedOut
              ? `probe timed out after ${opts.probeTimeoutMinutes}m`
              : (probeRes.error?.message ?? `probe exited ${probeExitCode}`);
            exitCode = probeExitCode;
          }
        }

        if (!failed) {
          const agentArgs = expandPlaceholders(opts['agent-arg'], vars);
          promptFd = openSync(promptFile, 'r');
          logFd = openSync(sessionLogPath, 'w');
          stderrFd = openSync(stderrLogPath, 'w');

          // Stream stdout -> session.jsonl and stderr -> stderr.txt separately (pure JSONL, no ENOBUFS cap).
          const res = await runLimited(opts['agent-cmd'], agentArgs, {
            cwd: workDir,
            env: cleanEnv,
            stdio: [promptFd, logFd, stderrFd],
            timeout: agentTimeoutMs,
            windowsHide: true,
          });
          agentSignal = res.signal ?? null;
          timedOut = res.timedOut;

          if (res.error && !timedOut) {
            failed = true;
            failureReason = 'spawn_error';
            errorMessage = res.error.message;
            exitCode = -1;
          } else {
            exitCode = res.status ?? -1;
            if (timedOut) {
              // #363 authorization: a run reaching the time limit counts as it stands and does not stop the series.
              failed = false;
              countsAsItStands = true;
              timedOutCells.push({ arm, task: taskId, ...(repeats > 1 ? { repeat: k } : {}) });
            } else if (exitCode !== 0) {
              failed = true;
              failureReason = 'exit_nonzero';
              errorMessage = `agent exited ${exitCode}`;
            }
          }

          const loggedSessionId = extractSessionIdFromLog(sessionLogPath);
          if (loggedSessionId) {
            sessionId = loggedSessionId;
            sessionIdSource = 'agent_log';
          }
        }
      } catch (err) {
        failed = true;
        failureReason = err.failureReason ?? 'cell_error';
        errorMessage = err.message ?? String(err);
        exitCode = -1;
      } finally {
        if (promptFd !== undefined) closeSync(promptFd);
        if (logFd !== undefined) closeSync(logFd);
        if (stderrFd !== undefined) closeSync(stderrFd);
        if (probeLogFd !== undefined) closeSync(probeLogFd);
        if (probeStderrFd !== undefined) closeSync(probeStderrFd);
        // Preserve any deliverables written so far (including on timeout).
        try {
          const collected = collectWorkDeliverables(workDir, stagedSupport, join(cellDir, 'work'));
          kept = collected.kept;
          skipped = collected.skipped;
        } catch {
          // Work dir collection should not mask cell failure recording.
        }
        rmSync(workDir, { recursive: true, force: true });
        rmSync(isoRoot, { recursive: true, force: true });
      }

      const completedAt = new Date().toISOString();
      const durationSeconds = Math.round((Date.now() - t0) / 1000);
      if (failed) anyFailed = true;

      const timing = {
        arm,
        task: taskId,
        ...(repeats > 1 ? { repeat: k } : {}),
        session_id: sessionId,
        session_id_source: sessionIdSource,
        ...(sessionId !== runnerSessionId ? { runner_session_id: runnerSessionId } : {}),
        harness: opts.harness,
        model: opts.model,
        effort: opts.effort,
        started_at: startedAt,
        completed_at: completedAt,
        duration_seconds: durationSeconds,
        timeout_minutes: opts.timeoutMinutes,
        timed_out: timedOut,
        ...(timedOut ? { counts_as_it_stands: true, timeout_note: 'reached time limit; counts as it stands' } : {}),
        signal: agentSignal,
        exit_code: exitCode,
        failed,
        ...(failureReason ? { failure_reason: failureReason } : {}),
        ...(errorMessage ? { error_message: errorMessage } : {}),
        ...(probeRecord ? { probe: probeRecord } : {}),
        session_log: 'session.jsonl',
        stderr_log: 'stderr.txt',
        staged_inputs: stagedInputs,
        staged_support: stagedSupport,
        kept_work: kept,
        excluded_from_work: skipped,
        token_counts: 'UNKNOWN',
      };
      writeFileSync(join(cellDir, 'timing.json'), JSON.stringify(timing, null, 2) + '\n');

      order.push({
        arm,
        task: taskId,
        ...(repeats > 1 ? { repeat: k } : {}),
        session_id: sessionId,
        session_id_source: sessionIdSource,
        ...(timedOut ? { timed_out: true, counts_as_it_stands: true } : {}),
      });
      recordSession(sessions, arm, taskId, repeats, k, sessionId);

      if (opts['stub-grade']) {
        const assertions = task.assertions ?? [];
        const results = assertions.map(text => ({
          text: String(text),
          passed: false,
          evidence: 'stub dry-run only — no model or grader called',
        }));
        writeFileSync(join(cellDir, 'grading.json'), JSON.stringify({
          arm,
          task: taskId,
          ...(repeats > 1 ? { repeat: k } : {}),
          session_id: sessionId,
          scorer: 'stub-dry-run',
          fresh_copy: false,
          findings: [failed ? `${failureReason ?? 'failed'}: ${errorMessage ?? `exit ${exitCode}`}` : (countsAsItStands ? 'reached time limit; counts as it stands (stub dry-run only)' : 'stub dry-run only')],
          assertion_results: results,
          summary: { passed: 0, failed: results.length, total: results.length },
        }, null, 2) + '\n');
        benchmarkArms[arm].failed += results.length;
        benchmarkArms[arm].total += results.length;
      }

      if (failed && !opts['continue-on-fail']) {
        stoppedEarly = true;
        stopReason = `${toPosix(cellRel)}: ${failureReason ?? 'failed'}${errorMessage ? ` (${errorMessage})` : ''}`;
        for (let rest = idx + 1; rest < ordered.length; rest += 1) {
          const item = ordered[rest];
          unrunCells.push({ arm: item.arm, task: String(item.task.id), ...(repeats > 1 ? { repeat: item.k } : {}) });
        }
        break;
      }
    }

    const complete = !anyFailed && !stoppedEarly && (skipArms.size === 0 || opts['allow-skipped-complete']) && opts['stub-grade'];
    writeFileSync(join(runDir, 'run.json'), JSON.stringify({
      run_id: runId,
      date_utc: new Date().toISOString().slice(0, 10),
      definition: { id: marker.id, guid: marker.guid, digest: digestAs('sri-sha512', evalsBytes) },
      digests: observedDigests,
      complete,
      failed_cells: anyFailed,
      timed_out_cells: timedOutCells,
      stopped_early: stoppedEarly,
      stop_reason: stopReason,
      unrun_cells: unrunCells,
      skipped_arms: [...skipArms],
      evaluator: {
        harness: opts.harness,
        model_id: opts.model,
        effort: opts.effort,
        arms_mode: 'cumulative',
        timeout_minutes: opts.timeoutMinutes,
        probe_enabled: Boolean(opts['probe-cmd']),
        probe_timeout_minutes: opts['probe-cmd'] ? opts.probeTimeoutMinutes : null,
        continue_on_fail: opts['continue-on-fail'],
        seed: Number(opts.seed),
        token_counts: 'UNKNOWN',
        not_exposed: ['token counts'],
      },
      runtime: {
        os: `${process.platform} (${process.arch})`,
        node: process.version,
        isolation: 'Neutral temp dir per cell; declared files/ expanded (pilot/ blocked); minimal allowlisted env + isolated HOME/CLAUDE_CONFIG_DIR + CLAUDE_CODE_DISABLE_AUTO_MEMORY=1; cumulative AGENTS.md + .claude/skills/ + preflight/cell npm install; tarball rehashed before every script cell; optional pre-cell probe (probe.jsonl / probe-stderr.txt); stdout streamed to session.jsonl and stderr to stderr.txt separately; timeout preserves partial work and continues (counts as it stands); hard failures (probe, spawn, install, non-zero exit) stop the series by default.',
      },
      order,
      sessions,
    }, null, 2) + '\n');

    if (opts['stub-grade']) {
      writeFileSync(join(runDir, 'benchmark.json'), JSON.stringify({
        run_id: runId,
        arms: benchmarkArms,
        note: 'Stub dry-run only: verifies cell staging, isolation, pre-cell probe, streaming logs, timeout-continues, stop-on-hard-fail, and GUIDES file layout with zero model calls.',
      }, null, 2) + '\n');
    }

    assertCleanResultNames(runDir);
    console.log(JSON.stringify({
      run_id: runId,
      run_dir: toPosix(runDir),
      cells: order.length,
      timed_out_cells: timedOutCells.length,
      unrun_cells: unrunCells.length,
      stopped_early: stoppedEarly,
      complete,
      failed_cells: anyFailed,
    }, null, 2));
    if (anyFailed || stoppedEarly) {
      process.exitCode = 1;
    }
  } finally {
    rmSync(stagingRoot, { recursive: true, force: true });
  }
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync.native(resolve(process.argv[1])) === realpathSync.native(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  await run();
}
