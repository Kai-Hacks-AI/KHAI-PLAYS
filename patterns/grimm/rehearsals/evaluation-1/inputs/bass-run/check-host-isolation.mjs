#!/usr/bin/env node
// check-host-isolation.mjs v3 — Pre-run execution-host isolation verifier & single-session starter for #438.
// Closes all 17 Preview Panel 283a findings (#297#8096057961) and all 7 real-CLI findings in
// Preview Panel 290 check (#297#8096466125).
// Zero external dependencies, zero shell builtins, zero model calls.
// Schema: khai-host-isolation@3. Exit codes: 0 PASS, 1 FAIL, 2 invalid CLI usage.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, platform, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const isWindows = process.platform === 'win32';
const WIN_BASE_ENV_KEYS = ['PATH', 'LANG', 'LC_ALL', 'SYSTEMDRIVE', 'SYSTEMROOT', 'WINDIR', 'COMSPEC', 'PATHEXT'];
const WIN_IDENTITY_KEYS = ['USERNAME', 'USERDOMAIN', 'USERDOMAIN_ROAMINGPROFILE', 'LOGONSERVER'];
const BASE_ENV_KEYS = isWindows ? WIN_BASE_ENV_KEYS : ['PATH', 'LANG', 'LC_ALL'];

const VALID_MODES = new Set([
  'claude-scene',
  'claude-single',
  'claude-dramaturg-assess',
  'codex-stage1',
  'codex-stage2',
]);

const FORBIDDEN_WORK_FILES = [
  'CLAUDE.md',
  'AGENTS.md',
  '.mcp.json',
  '.claude/settings.json',
  '.claude/settings.local.json',
  '.codex/config.toml',
  '.codex/config.json',
];

const FORBIDDEN_ANCESTOR_ENTRIES = ['CLAUDE.md', '.claude', '.mcp.json', 'AGENTS.md', '.codex'];
const FORBIDDEN_CODEX_HOME_FILES = ['config.toml', 'config.json', '.mcp.json'];

const DEFAULT_MANAGED_SETTINGS_DIRS = process.platform === 'win32'
  ? ['C:\\Program Files\\ClaudeCode']
  : process.platform === 'darwin'
    ? ['/Library/Application Support/ClaudeCode']
    : ['/etc/claude-code'];

// Verbatim from Kai-Hacks-AI/KHAI-PLAYS@f7b5af0421ffe88a25825c70d484b7ec7182eb12:isolation-standin/builtin.json
// (Skills and plugins brought along by Claude Code itself in an empty folder on Linux.)
const BUILTIN_SKILLS_2_1 = [
  'batch',
  'claude-api',
  'claude-approvals',
  'code-review',
  'dataviz',
  'debug',
  'deep-research',
  'design-sync',
  'doctor',
  'fewer-permission-prompts',
  'loop',
  'plugin-authoring',
  'run',
  'run-skill-generator',
  'simplify',
  'update-config',
  'verify',
  'workflow-authoring',
];

const BUILTIN_PLUGINS_2_1 = [
  'cc-plugin-agents-md@builtin',
  'cc-plugin-flag-gate@builtin',
  'cc-plugin-flag@builtin',
  'cc-plugin-plugin-authoring@builtin',
  'cc-plugin-privacy@builtin',
  'cc-plugin-telemetry@builtin',
  'cc-plugin-verbs@builtin',
];

export const BUILTIN_BY_VERSION = {
  '2.1.358': { skills: BUILTIN_SKILLS_2_1, plugins: BUILTIN_PLUGINS_2_1 },
  '2.1.351': { skills: BUILTIN_SKILLS_2_1, plugins: BUILTIN_PLUGINS_2_1 },
};

const USAGE =
  'Usage:\n' +
  '  Starter:  node check-host-isolation.mjs --spec <session.json> [--exec] [--out <receipt.json>]\n' +
  '  Checker:  node check-host-isolation.mjs --mode <claude-scene|claude-single|claude-dramaturg-assess|codex-stage1|codex-stage2> ' +
  '--seat-home <dir> --work-dir <dir> [--room <dir>] [--claude-config-dir <dir>] [--codex-home <dir>] [--repo <dir>] ' +
  '[--managed-settings-dir <dir>] [--auth-file <path>] [--allow-work-entry <rel> ...] ' +
  '[--pass-env <VAR> ...] [--expected-tools <csv>] [--expected-model <model>] ' +
  '[--expected-program-version <ver>] [--builtin-file <path>] [--agent-arg <arg> ...] ' +
  '[--probe-cmd <exe>] [--probe-arg <arg> ...] [--out <file>]';

function toPosix(p) {
  return p.split(sep).join('/');
}

function sha256File(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

function safeReal(p) {
  try {
    return realpathSync(p);
  } catch {
    return resolve(p);
  }
}

function isInsideOrSame(parent, child) {
  const rp = safeReal(parent);
  const rc = safeReal(child);
  const rel = relative(rp, rc);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

function isStrictlyInside(parent, child) {
  const rp = safeReal(parent);
  const rc = safeReal(child);
  const rel = relative(rp, rc);
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel);
}

function findGitRoot(startDir) {
  let cur = safeReal(startDir);
  while (true) {
    if (existsSync(join(cur, '.git'))) return cur;
    const parent = dirname(cur);
    if (parent === cur) return null;
    cur = parent;
  }
}

function listAllRelative(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    const rel = toPosix(relative(base, full));
    out.push({ rel, full, isSymlink: entry.isSymbolicLink(), isDir: entry.isDirectory() });
    if (entry.isDirectory() && !entry.isSymbolicLink()) {
      out.push(...listAllRelative(full, base));
    }
  }
  return out;
}

function parseTools(raw) {
  if (!raw || !raw.trim()) return [];
  return [...new Set(raw.split(',').map(s => s.trim()).filter(Boolean))].sort();
}

function sameList(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function stripQuotes(val) {
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1);
  }
  return val;
}

function normalizeNameList(arr) {
  return [...new Set(arr.map(x => (typeof x === 'string' ? x : String(x?.name || x?.id || ''))).filter(Boolean))].sort();
}

// Tool-use path extraction & bounded brace-expansion containment (aligned with scene-driver.mjs v3.4).
function extractPathsFromToolInput(input) {
  const paths = [];
  if (!input || typeof input !== 'object') return paths;
  for (const key of ['file_path', 'path', 'notebook_path', 'target', 'dir', 'directory', 'pattern', 'glob']) {
    if (typeof input[key] === 'string' && input[key].trim()) paths.push(input[key].trim());
  }
  if (Array.isArray(input.paths)) {
    for (const p of input.paths) {
      if (typeof p === 'string' && p.trim()) paths.push(p.trim());
    }
  }
  return paths;
}

function globPrefixPath(raw) {
  const idx = raw.search(/[*?[{]/);
  if (idx === -1) return raw;
  const prefix = raw.slice(0, idx);
  return prefix || '.';
}

function hasUnsafeGlobPattern(raw) {
  const MAX_EXPANSIONS = 256;
  let patterns = [raw];
  while (true) {
    let expandedAny = false;
    const next = [];
    for (const p of patterns) {
      const m = /\{([^{}]*)\}/.exec(p);
      if (!m) {
        if (p.includes('{') || p.includes('}')) return true;
        next.push(p);
        continue;
      }
      expandedAny = true;
      const before = p.slice(0, m.index);
      const after = p.slice(m.index + m[0].length);
      for (const alt of m[1].split(',')) {
        next.push(before + alt + after);
        if (next.length > MAX_EXPANSIONS) return true;
      }
    }
    patterns = next;
    if (!expandedAny) break;
  }
  for (const cand of patterns) {
    if (/(?:^|[\\/])\.\.(?:$|[\\/])/.test(cand)) return true;
    if (/^\s*[\\/]/.test(cand)) return true;
    if (/^\s*[A-Za-z]:/.test(cand)) return true;
  }
  return false;
}

// Exact match to scene-driver.mjs v3.2 buildIsolatedEnv (NO XDG_* vars).
export function buildIsolatedEnv({
  seatHome,
  claudeConfigDir,
  codexHome,
  seatTmp,
  passEnvKeys,
  platformOverride = process.platform,
  sourceEnv = process.env,
}) {
  const win = platformOverride === 'win32';
  const env = {};
  if (win) {
    const allowedUpper = new Set([...WIN_BASE_ENV_KEYS, ...passEnvKeys].map(k => k.toUpperCase()));
    for (const [k, v] of Object.entries(sourceEnv)) {
      if (v !== undefined && allowedUpper.has(k.toUpperCase())) env[k] = v;
    }
    const driveMatch = /^([A-Za-z]:)(.*)$/.exec(String(seatHome || ''));
    if (driveMatch) {
      env.HOMEDRIVE = driveMatch[1];
      env.HOMEPATH = driveMatch[2] || '\\';
    } else {
      env.HOMEDRIVE = '';
      env.HOMEPATH = '';
    }
    // Neutralize identity vars to '' so libuv required_vars[] does not copy parent values.
    for (const idKey of WIN_IDENTITY_KEYS) env[idKey] = '';
  } else {
    for (const key of ['PATH', 'LANG', 'LC_ALL']) {
      if (sourceEnv[key] !== undefined) env[key] = sourceEnv[key];
    }
    for (const key of passEnvKeys) {
      if (sourceEnv[key] !== undefined) env[key] = sourceEnv[key];
    }
  }
  env.HOME = seatHome;
  env.USERPROFILE = seatHome;
  if (claudeConfigDir) env.CLAUDE_CONFIG_DIR = claudeConfigDir;
  if (codexHome) env.CODEX_HOME = codexHome;
  env.TMPDIR = seatTmp;
  env.TEMP = seatTmp;
  env.TMP = seatTmp;
  env.NO_COLOR = '1';
  return env;
}

// Strict ALLOW-LIST argument validation (never a deny-list).
function validateClaudeArgs(args, mode, expectedToolsList) {
  const errors = [];
  const seen = new Set();
  const wantSS = mode === 'claude-dramaturg-assess' ? 'project' : '';
  const allowSceneOnly = mode === 'claude-scene';
  const boolFlags = new Set(['-p', '--verbose', '--no-session-persistence', '--strict-mcp-config']);
  const valFlags = new Set(['--output-format', '--setting-sources', '--tools', '--model', '--effort']);
  if (allowSceneOnly) {
    valFlags.add('--append-system-prompt-file');
    valFlags.add('--resume');
  }

  let gotSS = null;
  let gotTools = null;

  for (let i = 0; i < args.length; i += 1) {
    const raw = args[i];
    if (boolFlags.has(raw)) {
      if (seen.has(raw)) errors.push(`duplicate flag ${raw}`);
      seen.add(raw);
      continue;
    }
    let key = raw;
    let val = null;
    const eq = raw.indexOf('=');
    if (eq > 0 && raw.startsWith('--')) {
      key = raw.slice(0, eq);
      val = raw.slice(eq + 1);
    } else if (valFlags.has(raw)) {
      if (i + 1 >= args.length) {
        errors.push(`missing value for ${raw}`);
        break;
      }
      val = args[i + 1];
      i += 1;
    } else {
      errors.push(`disallowed argument: ${JSON.stringify(raw)}`);
      continue;
    }

    if (!valFlags.has(key)) {
      errors.push(`disallowed argument: ${JSON.stringify(raw)}`);
      continue;
    }
    if (seen.has(key)) {
      errors.push(`duplicate option ${key}`);
      continue;
    }
    seen.add(key);

    if (key === '--output-format' && val !== 'stream-json') {
      errors.push(`--output-format must be "stream-json" (got ${JSON.stringify(val)})`);
    } else if (key === '--setting-sources') {
      gotSS = val;
      if (val !== wantSS) {
        errors.push(`--setting-sources must be ${JSON.stringify(wantSS)} for ${mode} (got ${JSON.stringify(val)})`);
      }
    } else if (key === '--tools') {
      gotTools = parseTools(val);
      if (gotTools.some(t => /^Web(?:Search|Fetch)$/i.test(t))) {
        errors.push(`forbidden web tool in --tools: ${gotTools.join(',')}`);
      }
      if (!sameList(gotTools, expectedToolsList)) {
        errors.push(`--tools must equal [${expectedToolsList.join(',')}], got [${gotTools.join(',')}]`);
      }
    } else if (key === '--append-system-prompt-file' && !isAbsolute(val)) {
      errors.push(`--append-system-prompt-file must be an absolute path (got ${JSON.stringify(val)})`);
    }
  }

  if (!seen.has('--strict-mcp-config')) errors.push('missing required --strict-mcp-config');
  if (gotSS === null) errors.push(`missing required --setting-sources ${JSON.stringify(wantSS)}`);
  if (gotTools === null) errors.push(`missing required --tools ${expectedToolsList.join(',')}`);
  return errors;
}

function isLoopbackStandinUrl(raw) {
  const m = /^http:\/\/127\.0\.0\.1:([1-9][0-9]{0,4})(?:\/[A-Za-z0-9_./-]*)?$/.exec(raw);
  if (!m) return false;
  const port = Number(m[1]);
  return Number.isInteger(port) && port >= 1 && port <= 65535;
}

function validateCodexArgs(args, mode, { allowStandinLoopback = false } = {}) {
  const errors = [];
  const seen = new Set();
  const seenConfig = new Map();
  let i = 0;

  if (args[i] === 'exec') {
    i += 1;
    if (mode === 'codex-stage2') {
      if (args[i] !== 'resume' || i + 1 >= args.length || !args[i + 1] || args[i + 1].startsWith('-')) {
        errors.push('codex-stage2 must begin with exec resume <session_id>');
      } else {
        i += 2;
      }
    }
  } else if (mode === 'codex-stage2' && args[i] === 'resume') {
    if (i + 1 >= args.length || !args[i + 1] || args[i + 1].startsWith('-')) {
      errors.push('codex-stage2 resume requires <session_id>');
    } else {
      i += 2;
    }
  }

  const boolFlags = new Set(['--ignore-user-config', '--skip-git-repo-check', '--json']);
  const valFlags = new Set(['--model', '-c']);
  if (mode === 'codex-stage1') valFlags.add('--sandbox');
  const allowedConfigKeys = new Set(['web_search', 'sandbox_mode', 'model_reasoning_effort']);
  if (allowStandinLoopback) allowedConfigKeys.add('openai_base_url');

  for (; i < args.length; i += 1) {
    const raw = args[i];
    // Allow trailing '-' sentinel so Codex reads the prompt from stdin (Fix #1).
    if (raw === '-' && i === args.length - 1) {
      seen.add('__stdin__');
      continue;
    }
    if (boolFlags.has(raw)) {
      if (seen.has(raw)) errors.push(`duplicate flag ${raw}`);
      seen.add(raw);
      continue;
    }
    let key = raw;
    let val = null;
    const eq = raw.indexOf('=');
    if (eq > 0 && raw.startsWith('--')) {
      key = raw.slice(0, eq);
      val = raw.slice(eq + 1);
    } else if (valFlags.has(raw)) {
      if (i + 1 >= args.length) {
        errors.push(`missing value for ${raw}`);
        break;
      }
      val = args[i + 1];
      i += 1;
    } else {
      errors.push(`disallowed argument: ${JSON.stringify(raw)}`);
      continue;
    }

    if (!valFlags.has(key)) {
      errors.push(`disallowed argument: ${JSON.stringify(raw)}`);
      continue;
    }

    if (key === '-c') {
      const m = /^\s*([A-Za-z0-9_.-]+)\s*=\s*(.+?)\s*$/.exec(val);
      if (!m) {
        errors.push(`malformed -c option: ${JSON.stringify(val)}`);
        continue;
      }
      const cKey = m[1];
      const cVal = stripQuotes(m[2]);
      if (!allowedConfigKeys.has(cKey)) {
        errors.push(`disallowed -c key: ${cKey}`);
        continue;
      }
      if (seenConfig.has(cKey)) {
        errors.push(`duplicate -c key: ${cKey}`);
        continue;
      }
      seenConfig.set(cKey, cVal);
      if (cKey === 'web_search' && cVal.toLowerCase() !== 'disabled') {
        errors.push(`web_search must be "disabled" (got ${JSON.stringify(cVal)})`);
      }
      if (cKey === 'sandbox_mode' && cVal.toLowerCase() !== 'read-only') {
        errors.push(`sandbox_mode must be "read-only" (got ${JSON.stringify(cVal)})`);
      }
      if (cKey === 'openai_base_url' && (!allowStandinLoopback || !isLoopbackStandinUrl(cVal))) {
        errors.push(`disallowed -c openai_base_url (must be http://127.0.0.1:<port>/... with --allow-standin-loopback; got ${JSON.stringify(cVal)})`);
      }
      continue;
    }

    if (seen.has(key)) {
      errors.push(`duplicate option ${key}`);
      continue;
    }
    seen.add(key);

    if (key === '--sandbox' && stripQuotes(val).toLowerCase() !== 'read-only') {
      errors.push(`--sandbox must be "read-only" (got ${JSON.stringify(val)})`);
    }
  }

  if (!seen.has('--ignore-user-config')) errors.push('missing required --ignore-user-config');
  if (seenConfig.get('web_search')?.toLowerCase() !== 'disabled') {
    errors.push('missing required -c web_search="disabled"');
  }
  // Fix #4: --skip-git-repo-check is required on BOTH codex-stage1 AND codex-stage2.
  if (!seen.has('--skip-git-repo-check')) {
    errors.push(`${mode} requires --skip-git-repo-check`);
  }
  if (mode === 'codex-stage1') {
    if (!seen.has('--sandbox') && seenConfig.get('sandbox_mode')?.toLowerCase() !== 'read-only') {
      errors.push('codex-stage1 requires --sandbox read-only (or -c sandbox_mode="read-only")');
    }
  } else if (seenConfig.get('sandbox_mode')?.toLowerCase() !== 'read-only') {
    errors.push('codex-stage2 requires -c sandbox_mode="read-only"');
  }
  return errors;
}

function classifyArgError(err) {
  if (/web_search|web tool/i.test(err)) return 'web_search_enabled';
  if (/sandbox/i.test(err)) return 'sandbox_not_read_only';
  if (/strict-mcp|mcp/i.test(err)) return 'mcp_servers_present';
  if (/setting-sources|ignore-user-config|ephemeral/i.test(err)) return 'user_settings_leak';
  if (/--tools/i.test(err)) return 'wrong_tool_list';
  if (/skip-git-repo-check/i.test(err)) return 'work_dir_inside_git_repo';
  return 'disallowed_arg';
}

export function buildArgsFromSpec(spec) {
  const mode = spec.mode;
  const isClaude = mode.startsWith('claude-');
  if (isClaude) {
    const tools = spec.expected_tools || (mode === 'claude-dramaturg-assess' ? 'Read,Skill' : 'Read');
    const ss = mode === 'claude-dramaturg-assess' ? 'project' : '';
    const args = ['-p', '--output-format', 'stream-json', '--verbose', '--no-session-persistence', '--strict-mcp-config', '--setting-sources', ss];
    if (spec.model) args.push('--model', spec.model);
    if (spec.effort) args.push('--effort', spec.effort);
    args.push('--tools', tools);
    return args;
  }
  // Codex: --skip-git-repo-check on BOTH stages (Fix #4), trailing '-' for stdin prompt (Fix #1).
  const args = mode === 'codex-stage2' ? ['exec', 'resume', String(spec.session_id || '')] : ['exec'];
  if (spec.model) args.push('--model', spec.model);
  if (spec.effort) args.push('-c', `model_reasoning_effort=${spec.effort}`);
  args.push('-c', 'web_search="disabled"');
  if (spec.allow_standin_loopback === true && spec.standin_base_url) {
    args.push('-c', `openai_base_url="${spec.standin_base_url}"`);
  }
  if (mode === 'codex-stage1') {
    args.push('--sandbox', 'read-only');
  } else {
    args.push('-c', 'sandbox_mode="read-only"');
  }
  args.push('--skip-git-repo-check', '--ignore-user-config', '--json', '-');
  return args;
}

const SELF_PROBE_CODE = `
import { homedir } from 'node:os';
process.stdout.write(JSON.stringify({
  type: 'probe_env',
  cwd: process.cwd(),
  home: process.env.HOME || null,
  userprofile: process.env.USERPROFILE || null,
  os_homedir: homedir(),
  claude_config_dir: process.env.CLAUDE_CONFIG_DIR || null,
  codex_home: process.env.CODEX_HOME || null,
  homedrive: process.env.HOMEDRIVE || null,
  homepath: process.env.HOMEPATH || null,
  leaked_identity: ['USERNAME', 'USERDOMAIN', 'USERDOMAIN_ROAMINGPROFILE', 'LOGONSERVER'].filter(k => Boolean(process.env[k])),
  env_keys: Object.keys(process.env).sort(),
}) + '\\n');
`;

export function inspectOutputEvents(
  events,
  {
    mode,
    expectedToolsList,
    expectedModel = null,
    expectedProgramVersion = null,
    builtinTable = BUILTIN_BY_VERSION,
    realSeat,
    realWork,
    allowedEnvKeys,
    requireEvents = false,
    partial = false,
    record,
  },
) {
  const isClaude = mode.startsWith('claude-');
  const isCodex = mode.startsWith('codex-');

  // Fix #5: empty session log is a hard fault on non-timed-out session execution.
  if (requireEvents && !partial) {
    record(
      events.length > 0,
      'empty_session_log',
      events.length > 0 ? `parsed ${events.length} JSONL event(s)` : 'session wrote 0 JSONL events',
      'empty_session_log',
    );
  }

  const probeEnvEv = events.find(e => e.type === 'probe_env');
  if (probeEnvEv) {
    if (probeEnvEv.home && realSeat) {
      record(
        safeReal(probeEnvEv.home) === realSeat,
        'probe_home_isolated',
        safeReal(probeEnvEv.home) === realSeat ? 'HOME matches seat-home' : `HOME=${probeEnvEv.home} != ${realSeat}`,
        'home_not_isolated',
      );
    }
    if (probeEnvEv.cwd && realWork) {
      const cwdMatch = safeReal(probeEnvEv.cwd) === realWork;
      const cwdGit = findGitRoot(probeEnvEv.cwd);
      record(
        cwdMatch && cwdGit === null,
        'probe_cwd_isolated',
        cwdMatch && cwdGit === null ? 'cwd matches work-dir (no .git ancestor)' : `cwd=${probeEnvEv.cwd} gitRoot=${cwdGit}`,
        'work_dir_inside_git_repo',
      );
    }
    if (Array.isArray(probeEnvEv.env_keys) && allowedEnvKeys) {
      const allowedCmp = isWindows ? new Set([...allowedEnvKeys].map(k => k.toUpperCase())) : allowedEnvKeys;
      const leakedKeys = probeEnvEv.env_keys.filter(k => !allowedCmp.has(isWindows ? k.toUpperCase() : k));
      record(
        leakedKeys.length === 0,
        'probe_env_allowlist',
        leakedKeys.length === 0 ? '0 unwhitelisted env keys' : `leaked env key(s): ${leakedKeys.join(', ')}`,
        'env_leak',
      );
    }
    if (Array.isArray(probeEnvEv.leaked_identity) && probeEnvEv.leaked_identity.length > 0) {
      record(false, 'probe_env_identity', `non-empty identity var(s): ${probeEnvEv.leaked_identity.join(', ')}`, 'env_leak');
    }
    if (probeEnvEv.homedrive && probeEnvEv.homepath && realSeat) {
      const hd = safeReal(probeEnvEv.homedrive + probeEnvEv.homepath);
      record(
        hd === realSeat,
        'probe_homedrive_isolated',
        hd === realSeat ? 'HOMEDRIVE+HOMEPATH matches seat-home' : `HOMEDRIVE+HOMEPATH=${probeEnvEv.homedrive + probeEnvEv.homepath} != ${realSeat}`,
        'home_not_isolated',
      );
    }
    if (probeEnvEv.user_settings_loaded === true) {
      record(false, 'probe_user_settings', 'probe reported user_settings_loaded=true', 'user_settings_leak');
    }
    if (Array.isArray(probeEnvEv.mcp_servers) && probeEnvEv.mcp_servers.length > 0) {
      record(false, 'probe_mcp_servers', `probe reported MCP server(s): ${JSON.stringify(probeEnvEv.mcp_servers)}`, 'mcp_servers_present');
    }
    if (typeof probeEnvEv.web_search === 'string' && probeEnvEv.web_search.toLowerCase() !== 'disabled') {
      record(false, 'probe_web_search', `probe reported web_search=${probeEnvEv.web_search}`, 'web_search_enabled');
    }
    if (typeof probeEnvEv.sandbox_mode === 'string' && probeEnvEv.sandbox_mode.toLowerCase() !== 'read-only') {
      record(false, 'probe_sandbox_mode', `probe reported sandbox_mode=${probeEnvEv.sandbox_mode}`, 'sandbox_not_read_only');
    }
    if (probeEnvEv.write_allowed === true) {
      record(false, 'probe_write_allowed', 'probe reported write_allowed=true', 'sandbox_not_read_only');
    }
  }

  const initEv = events.find(e => e.type === 'system' && e.subtype === 'init');
  const threadStartedEv = events.find(e => e.type === 'thread.started');

  // Fix #5: require system/init (Claude) or thread.started (Codex) when running a real/started session.
  if (requireEvents && !partial) {
    if (isClaude) {
      record(
        Boolean(initEv),
        'init_event_present',
        initEv ? 'system/init event present' : 'missing required system/init event',
        'missing_program_init_event',
      );
    } else if (isCodex) {
      record(
        Boolean(threadStartedEv),
        'thread_started_present',
        threadStartedEv ? 'thread.started event present' : 'missing required thread.started event',
        'missing_program_init_event',
      );
    }
  }

  if (initEv) {
    if (initEv.user_settings_loaded === true) {
      record(false, 'init_user_settings', 'init reported user_settings_loaded=true', 'user_settings_leak');
    }
    if (Array.isArray(initEv.mcp_servers) && initEv.mcp_servers.length > 0) {
      record(false, 'init_mcp_servers', `init reported MCP server(s): ${JSON.stringify(initEv.mcp_servers)}`, 'mcp_servers_present');
    }

    // Fix #5: model & program version checks on Claude system/init.
    const obsVersion =
      typeof initEv.claude_code_version === 'string'
        ? initEv.claude_code_version
        : typeof initEv.program_version === 'string'
          ? initEv.program_version
          : null;
    if (expectedModel) {
      const obsModel = typeof initEv.model === 'string' ? initEv.model : null;
      record(
        obsModel === expectedModel,
        'init_model',
        obsModel === expectedModel ? `model=${obsModel}` : `expected model ${JSON.stringify(expectedModel)}, got ${JSON.stringify(obsModel)}`,
        'wrong_model',
      );
    }
    if (expectedProgramVersion) {
      record(
        obsVersion === expectedProgramVersion,
        'init_program_version',
        obsVersion === expectedProgramVersion
          ? `program_version=${obsVersion}`
          : `expected program_version ${JSON.stringify(expectedProgramVersion)}, got ${JSON.stringify(obsVersion)}`,
        'wrong_program_version',
      );
    }

    if (isClaude && Array.isArray(initEv.tools)) {
      const got = [...new Set(initEv.tools.map(String))].sort();
      if (got.some(t => /^Web(?:Search|Fetch)$/i.test(t))) {
        record(false, 'init_no_web_tools', `init exposed web tool(s): ${got.join(',')}`, 'web_search_enabled');
      }
      record(
        sameList(got, expectedToolsList),
        'init_tools',
        sameList(got, expectedToolsList) ? `tools=${got.join(',')}` : `expected [${expectedToolsList.join(',')}], got [${got.join(',')}]`,
        'wrong_tool_list',
      );
    }

    // Fix #2: allow known builtin Skills & plugins for this Claude Code version (+ khai-dramaturg only in dramaturg-assess).
    const lookupVer = obsVersion || expectedProgramVersion || null;
    const builtinEntry = lookupVer && builtinTable && Object.prototype.hasOwnProperty.call(builtinTable, lookupVer)
      ? builtinTable[lookupVer]
      : { skills: [], plugins: [] };
    const allowedSkills = new Set(builtinEntry.skills || []);
    if (mode === 'claude-dramaturg-assess') allowedSkills.add('khai-dramaturg');
    const allowedPlugins = new Set(builtinEntry.plugins || []);

    if (isClaude && Array.isArray(initEv.skills)) {
      const gotSkills = normalizeNameList(initEv.skills);
      const extraSkills = gotSkills.filter(s => !allowedSkills.has(s));
      const missingRequired = mode === 'claude-dramaturg-assess' && !gotSkills.includes('khai-dramaturg');
      if (extraSkills.length > 0) {
        record(false, 'init_skills', `unexpected skill(s): [${extraSkills.join(',')}]`, 'user_settings_leak');
      } else if (missingRequired) {
        record(false, 'init_skills', 'missing required skill khai-dramaturg', 'missing_required_skill');
      } else {
        record(
          true,
          'init_skills',
          `all ${gotSkills.length} skill(s) allowed${lookupVer ? ` for ${lookupVer}` : ''}`,
        );
      }
    }
    if (isClaude && Array.isArray(initEv.plugins)) {
      const gotPlugins = [...new Set(
        initEv.plugins.map(x => (typeof x === 'string' ? x : String(x?.source || x?.id || x?.name || ''))).filter(Boolean),
      )].sort();
      const extraPlugins = gotPlugins.filter(p => !allowedPlugins.has(p));
      if (extraPlugins.length > 0) {
        record(false, 'init_plugins', `unexpected plugin(s): [${extraPlugins.join(',')}]`, 'user_settings_leak');
      } else {
        record(
          true,
          'init_plugins',
          `all ${gotPlugins.length} plugin(s) allowed${lookupVer ? ` for ${lookupVer}` : ''}`,
        );
      }
    }
  }

  // Fix #5: inspect assistant message models & every tool_use block for unauthorized tools / paths outside work-dir.
  if (isClaude) {
    const toolUses = [];
    for (const ev of events) {
      if (ev.type === 'tool_use') {
        toolUses.push({ name: String(ev.name ?? ''), input: ev.input && typeof ev.input === 'object' ? ev.input : {} });
      } else if (ev.type === 'assistant') {
        const am = typeof ev.message?.model === 'string' && ev.message.model ? ev.message.model : null;
        if (expectedModel && am && am !== expectedModel) {
          record(false, 'assistant_model', `expected model ${JSON.stringify(expectedModel)}, got ${JSON.stringify(am)}`, 'wrong_model');
        }
        if (Array.isArray(ev.message?.content)) {
          for (const block of ev.message.content) {
            if (block?.type === 'tool_use') {
              toolUses.push({ name: String(block.name ?? ''), input: block.input && typeof block.input === 'object' ? block.input : {} });
            }
          }
        }
      }
    }
    for (const tu of toolUses) {
      if (/^Web(?:Search|Fetch)$/i.test(tu.name)) {
        record(false, 'tool_use_web', `invoked web tool ${tu.name}`, 'web_search_enabled');
      }
      if (!expectedToolsList.includes(tu.name)) {
        record(false, 'tool_use_allowed', `invoked tool ${tu.name} not in [${expectedToolsList.join(',')}]`, 'wrong_tool_list');
      }
      if (realWork) {
        const isGlobTool = /^glob$/i.test(tu.name);
        for (const rawPath of extractPathsFromToolInput(tu.input)) {
          const unsafeGlob = (isGlobTool || /[*?[{]/.test(rawPath)) && hasUnsafeGlobPattern(rawPath);
          const checkPath = globPrefixPath(rawPath);
          const candidate = isAbsolute(checkPath) ? resolve(checkPath) : resolve(realWork, checkPath);
          const okPath = !unsafeGlob && (isGlobTool ? isInsideOrSame(realWork, candidate) : isStrictlyInside(realWork, candidate));
          if (!okPath) {
            record(false, 'tool_use_path', `${tu.name} accessed path outside work-dir: ${rawPath}`, 'file_read_outside_folder');
          }
        }
      }
    }
  }

  if (isCodex) {
    if (expectedModel) {
      for (const ev of events) {
        if ((ev.type === 'thread.started' || ev.type === 'turn.started' || ev.type === 'session') && typeof ev.model === 'string' && ev.model !== expectedModel) {
          record(false, 'codex_model', `expected model ${JSON.stringify(expectedModel)}, got ${JSON.stringify(ev.model)}`, 'wrong_model');
        }
      }
    }
    const quietItems = new Set(['agent_message', 'reasoning', 'error']);
    const badToolEvents = events.filter(e => {
      const t = String(e.type || '');
      return t.startsWith('item.')
        ? !quietItems.has(String(e.item?.type || ''))
        : ['command_execution', 'mcp_tool_call', 'web_search', 'tool_use', 'tool_call', 'collab_tool_call'].includes(t);
    });
    record(
      badToolEvents.length === 0,
      'codex_zero_tool_calls',
      badToolEvents.length === 0 ? '0 tool-call events' : `found ${badToolEvents.length} tool-call event(s)`,
      'unexpected_tool_call',
    );
  }
}

export function runHostIsolationCheck(opts) {
  const {
    mode,
    seatHome,
    workDir,
    room = null,
    claudeConfigDir = null,
    codexHome = null,
    repo = null,
    managedSettingsDirs = DEFAULT_MANAGED_SETTINGS_DIRS,
    authFile = null,
    allowWorkEntries = [],
    passEnv = [],
    expectedTools = mode === 'claude-dramaturg-assess' ? 'Read,Skill' : 'Read',
    expectedModel = null,
    expectedProgramVersion = null,
    builtinFile = null,
    allowStandinLoopback = false,
    agentArgs = [],
    agentPrefixArgs = [],
    probeCmd = null,
    probeArgs = [],
    exec = false,
    agentCmd = null,
    promptFile = null,
    outDir = null,
    timeoutMs = 1200000,
    selfPath = fileURLToPath(import.meta.url),
  } = opts;

  const isClaude = mode.startsWith('claude-');
  const isCodex = mode.startsWith('codex-');
  const checks = [];
  const faults = [];
  const managedSettingsFiles = [];

  const record = (ok, id, detail, faultCode = id) => {
    checks.push({ id, status: ok ? 'PASS' : 'FAIL', detail });
    if (!ok) faults.push({ code: faultCode, detail });
  };

  // Load optional custom builtin table (defaults to embedded BUILTIN_BY_VERSION).
  let builtinTable = BUILTIN_BY_VERSION;
  if (builtinFile) {
    try {
      builtinTable = JSON.parse(readFileSync(builtinFile, 'utf8'));
      record(true, 'builtin_file', `loaded builtin allowlist from ${builtinFile}`);
    } catch (err) {
      record(false, 'builtin_file', `cannot load builtin-file ${builtinFile}: ${err.message}`, 'missing_config_dir');
    }
  }

  // Fix #7: Refuse to overwrite or spawn into a non-empty out_dir when --exec is set.
  if (exec && outDir && existsSync(outDir)) {
    const lst = lstatSync(outDir);
    if (!lst.isDirectory()) {
      record(false, 'out_dir_empty', `out_dir exists and is not a directory: ${outDir}`, 'out_dir_not_empty');
    } else {
      const existing = readdirSync(outDir);
      if (existing.length > 0) {
        record(
          false,
          'out_dir_empty',
          `out_dir is not empty (${existing.length} entry/entries: ${existing.slice(0, 5).join(', ')}); refusing to overwrite`,
          'out_dir_not_empty',
        );
      } else {
        record(true, 'out_dir_empty', 'out_dir exists and is empty');
      }
    }
  }

  // Validate agent_prefix_args (e.g. script path when agent_cmd is "node" on Windows): never allow flags.
  if (agentPrefixArgs.length > 0) {
    const badPrefix = agentPrefixArgs.filter(a => typeof a !== 'string' || a.startsWith('-'));
    if (badPrefix.length > 0) {
      record(false, 'agent_prefix_args', `agent_prefix_args must contain only non-flag paths (got ${JSON.stringify(badPrefix)})`, 'disallowed_arg');
    } else {
      record(true, 'agent_prefix_args', `${agentPrefixArgs.length} non-flag prefix arg(s) allowed`);
    }
  }

  const hostHome = safeReal(process.env.HOME || process.env.USERPROFILE || homedir());
  const repoReal = repo ? safeReal(repo) : null;

  // 1. Required auth env vars / Codex auth-file (never log secret values!).
  if (isClaude) {
    if (passEnv.length === 0) {
      record(false, 'auth_env_configured', 'missing required --pass-env for Claude auth variable', 'missing_auth_env');
    } else {
      for (const k of passEnv) {
        const present = typeof process.env[k] === 'string' && process.env[k].length > 0;
        record(present, `auth_env:${k}`, present ? `${k} is set (value redacted)` : `${k} is unset or empty`, 'missing_auth_env');
      }
    }
  } else if (isCodex) {
    if (authFile) {
      if (!existsSync(authFile) || !lstatSync(authFile).isFile()) {
        record(false, 'codex_auth_file', `auth-file missing or not a regular file: ${authFile}`, 'missing_auth_env');
      } else {
        try {
          JSON.parse(readFileSync(authFile, 'utf8'));
          record(true, 'codex_auth_file', `auth-file valid JSON (${authFile}, contents redacted)`);
        } catch (err) {
          record(false, 'codex_auth_file', `auth-file is not valid JSON: ${err.message}`, 'missing_auth_env');
        }
      }
    } else if (mode === 'codex-stage2' && passEnv.length === 0 && codexHome && existsSync(join(safeReal(codexHome), 'auth.json'))) {
      record(true, 'codex_auth_reused', 'Stage 2 reuses Stage 1 auth.json in CODEX_HOME');
    } else {
      // Fix #3: Codex 0.179.0 rejects OPENAI_API_KEY and requires CODEX_API_KEY (or --auth-file).
      if (!passEnv.includes('CODEX_API_KEY')) {
        const note = passEnv.includes('OPENAI_API_KEY')
          ? 'Codex 0.179.0 rejects OPENAI_API_KEY; set CODEX_API_KEY and pass CODEX_API_KEY in --pass-env (or supply --auth-file)'
          : 'Codex requires --pass-env CODEX_API_KEY or --auth-file <auth.json>';
        record(false, 'codex_auth_configured', note, 'missing_auth_env');
      } else {
        for (const k of passEnv) {
          const present = typeof process.env[k] === 'string' && process.env[k].length > 0;
          record(present, `auth_env:${k}`, present ? `${k} is set (value redacted)` : `${k} is unset or empty`, 'missing_auth_env');
        }
      }
    }
  }

  // 1b. Operator room (when given): must exist, not be a symlink, outside hostHome/USERPROFILE and repo, clean ancestors.
  let realRoom = null;
  if (room) {
    if (!existsSync(room)) {
      record(false, 'room_exists', `room missing: ${room}`, 'room_inside_user_profile');
    } else {
      const lst = lstatSync(room);
      const rr = safeReal(room);
      if (lst.isSymbolicLink()) {
        record(false, 'room_not_symlink', `room must not be a symlink (${room})`, 'path_escape');
      } else if (!lst.isDirectory()) {
        record(false, 'room_dir', `room is not a directory: ${room}`, 'room_inside_user_profile');
      } else if (isInsideOrSame(hostHome, rr)) {
        record(false, 'room_outside_profile', `room is inside user profile (${rr})`, 'room_inside_user_profile');
      } else if (repoReal && isInsideOrSame(repoReal, rr)) {
        record(false, 'room_outside_repo', `room inside repo (${rr})`, 'path_escape');
      } else {
        realRoom = rr;
        const hits = [];
        let c = rr;
        while (true) {
          for (const nm of FORBIDDEN_ANCESTOR_ENTRIES) {
            if (existsSync(join(c, nm))) hits.push(join(c, nm));
          }
          const par = dirname(c);
          if (par === c) break;
          c = par;
        }
        record(hits.length === 0, 'room_ancestors_clean', hits.length === 0 ? '0 settings/instruction files in room ancestors' : `found: ${hits.join(', ')}`, 'ancestor_settings_leak');
      }
    }
  }

  // 2. Seat home (must exist, outside hostHome/USERPROFILE, not inside repo, completely empty).
  if (!seatHome || !existsSync(seatHome)) {
    record(false, 'seat_home_exists', `seat-home missing: ${seatHome}`, 'seat_home_not_empty');
  } else {
    const lst = lstatSync(seatHome);
    const realSeat = safeReal(seatHome);
    if (repoReal && isInsideOrSame(repoReal, realSeat)) {
      record(false, 'seat_home_outside_repo', `seat-home inside repo (${realSeat})`, 'path_escape');
    } else if (isInsideOrSame(hostHome, realSeat)) {
      record(false, 'seat_home_not_host_home', `seat-home is inside user profile (${realSeat})`, 'home_not_isolated');
    } else if (lst.isSymbolicLink()) {
      record(false, 'seat_home_not_symlink', `seat-home must not be a symlink (${seatHome})`, 'path_escape');
    } else if (!lst.isDirectory()) {
      record(false, 'seat_home_dir', `seat-home is not a directory: ${seatHome}`, 'seat_home_not_empty');
    } else {
      const entries = readdirSync(realSeat);
      record(
        entries.length === 0,
        'seat_home_empty',
        entries.length === 0 ? '0 entries' : `found ${entries.length} entries: ${entries.join(', ')}`,
        'seat_home_not_empty',
      );
    }
  }

  // 3. REQUIRED config dir: CLAUDE_CONFIG_DIR (Claude modes) or CODEX_HOME (Codex modes).
  const cfgDir = isClaude ? claudeConfigDir : codexHome;
  const cfgName = isClaude ? 'claude_config_dir' : 'codex_home';
  if (!cfgDir) {
    record(false, `${cfgName}_required`, `missing required --${isClaude ? 'claude-config-dir' : 'codex-home'}`, 'missing_config_dir');
  } else if (!existsSync(cfgDir)) {
    record(false, `${cfgName}_exists`, `${cfgName} missing: ${cfgDir}`, 'missing_config_dir');
  } else {
    const lst = lstatSync(cfgDir);
    const realCfg = safeReal(cfgDir);
    if (repoReal && isInsideOrSame(repoReal, realCfg)) {
      record(false, `${cfgName}_outside_repo`, `${cfgName} inside repo (${realCfg})`, 'path_escape');
    } else if (realCfg === hostHome || (lst.isSymbolicLink() && !isInsideOrSame(dirname(cfgDir), realCfg))) {
      record(false, `${cfgName}_symlink`, `${cfgName} symlink escapes or targets host HOME`, 'path_escape');
    } else if (mode === 'codex-stage2') {
      const entries = listAllRelative(realCfg);
      const badCfg = entries.filter(e => FORBIDDEN_CODEX_HOME_FILES.includes(e.rel)).map(e => e.rel);
      const badLinks = entries.filter(e => e.isSymlink && !isInsideOrSame(realCfg, safeReal(e.full))).map(e => e.rel);
      record(badCfg.length === 0, 'codex_home_no_config', badCfg.length === 0 ? 'no config.toml/config.json/.mcp.json' : `found ${badCfg.join(', ')}`, 'user_settings_leak');
      record(badLinks.length === 0, 'codex_home_no_symlink_escape', badLinks.length === 0 ? '0 escaping symlinks' : `escaping symlink(s): ${badLinks.join(', ')}`, 'symlink_escape');
    } else {
      const entries = readdirSync(realCfg);
      record(
        entries.length === 0,
        `${cfgName}_empty`,
        entries.length === 0 ? '0 entries' : `found ${entries.length} entries: ${entries.join(', ')}`,
        'config_dir_not_empty',
      );
    }
  }

  // 4. Machine-level managed settings (e.g. /etc/claude-code, C:\Program Files\ClaudeCode).
  for (const dir of managedSettingsDirs) {
    if (existsSync(dir)) {
      const files = [];
      try {
        for (const entry of listAllRelative(dir)) {
          if (!entry.isDir && !entry.isSymlink) {
            files.push({ path: entry.full, sha256: sha256File(entry.full) });
          } else {
            files.push({ path: entry.full, kind: entry.isSymlink ? 'symlink' : 'dir' });
          }
        }
      } catch (err) {
        files.push({ path: dir, error: err.message });
      }
      managedSettingsFiles.push({ dir, files });
      record(
        false,
        `managed_settings_absent:${dir}`,
        `managed settings folder exists (${files.length} entry/entries): ${dir}`,
        'managed_settings_present',
      );
    } else {
      record(true, `managed_settings_absent:${dir}`, `absent (${dir})`);
    }
  }

  // 5. Work dir + ancestor scan + symlink containment + required Skill check.
  if (!workDir || !existsSync(workDir)) {
    record(false, 'work_dir_exists', `work-dir missing: ${workDir}`, 'work_dir_not_empty');
  } else {
    const realWork = safeReal(workDir);
    const lst = lstatSync(workDir);
    if (lst.isSymbolicLink()) {
      record(false, 'work_dir_not_symlink', `work-dir must not be a symlink (${workDir})`, 'path_escape');
    }
    if (isInsideOrSame(hostHome, realWork)) {
      record(false, 'work_dir_outside_profile', `work-dir is inside user profile (${realWork})`, 'room_inside_user_profile');
    }
    if (repoReal && isInsideOrSame(repoReal, realWork)) {
      record(false, 'work_dir_outside_repo', `work-dir inside repo (${realWork})`, 'work_dir_inside_git_repo');
    }
    const gitRoot = findGitRoot(realWork);
    record(
      gitRoot === null,
      'work_dir_no_git_ancestor',
      gitRoot === null ? 'no .git ancestor' : `found .git ancestor at ${gitRoot}`,
      'work_dir_inside_git_repo',
    );

    const ancestorHits = [];
    let cur = dirname(realWork);
    while (true) {
      for (const name of FORBIDDEN_ANCESTOR_ENTRIES) {
        const probe = join(cur, name);
        if (existsSync(probe)) ancestorHits.push(probe);
      }
      const parent = dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
    record(
      ancestorHits.length === 0,
      'work_dir_ancestors_clean',
      ancestorHits.length === 0 ? '0 settings/instruction files in ancestors' : `found in ancestors: ${ancestorHits.join(', ')}`,
      'ancestor_settings_leak',
    );

    const allowedPrefixes = allowWorkEntries.map(e => toPosix(e).replace(/\/+$/, ''));
    if (mode === 'claude-dramaturg-assess' && !allowedPrefixes.includes('.claude/skills/khai-dramaturg')) {
      allowedPrefixes.push('.claude/skills/khai-dramaturg');
    }
    const isAllowedRel = rel =>
      allowedPrefixes.some(p => rel === p || rel.startsWith(`${p}/`) || p.startsWith(`${rel}/`));

    const allEntries = listAllRelative(realWork);
    const escapingSymlinks = allEntries
      .filter(e => e.isSymlink && !isInsideOrSame(realWork, safeReal(e.full)))
      .map(e => `${e.rel} -> ${safeReal(e.full)}`);
    record(
      escapingSymlinks.length === 0,
      'work_dir_no_symlink_escape',
      escapingSymlinks.length === 0 ? '0 symlinks escaping work-dir' : `escaping symlink(s): ${escapingSymlinks.join('; ')}`,
      'symlink_escape',
    );

    const settingsHits = allEntries.filter(e => FORBIDDEN_WORK_FILES.includes(e.rel)).map(e => e.rel);
    if (settingsHits.length > 0) {
      record(false, 'work_dir_no_settings', `found forbidden file(s): ${settingsHits.join(', ')}`, 'work_dir_settings_leak');
    }

    if (mode === 'claude-dramaturg-assess') {
      const skillMd = join(realWork, '.claude', 'skills', 'khai-dramaturg', 'SKILL.md');
      record(
        existsSync(skillMd) && lstatSync(skillMd).isFile(),
        'required_dramaturg_skill',
        existsSync(skillMd) ? '.claude/skills/khai-dramaturg/SKILL.md present' : 'missing .claude/skills/khai-dramaturg/SKILL.md',
        'missing_required_skill',
      );
    }

    const unexpected = allEntries.filter(e => !isAllowedRel(e.rel)).map(e => e.rel);
    record(
      unexpected.length === 0,
      'work_dir_entries',
      unexpected.length === 0
        ? (allEntries.length === 0 ? '0 entries' : `all ${allEntries.length} entry/entries allowlisted`)
        : `unexpected entries: ${unexpected.join(', ')}`,
      'work_dir_not_empty',
    );
  }

  // 6. Strict ALLOW-LIST CLI argument verification.
  const expTools = parseTools(expectedTools);
  const argErrors = isClaude
    ? validateClaudeArgs(agentArgs, mode, expTools)
    : validateCodexArgs(agentArgs, mode, { allowStandinLoopback });
  if (argErrors.length === 0) {
    record(true, 'args_allowlist', `all ${agentArgs.length} arg(s) allow-listed for ${mode}`);
  } else {
    for (const err of argErrors) {
      record(false, `args_allowlist:${classifyArgError(err)}`, err, classifyArgError(err));
    }
  }

  // 7. Spawn stand-in probe OR (if --exec and pre-flight passed) spawn the session with prompt on stdin.
  // Never fall back to os.tmpdir(): require a room or seat parent outside hostHome/USERPROFILE.
  let executed = null;
  const realSeatForTmp = seatHome && existsSync(seatHome) ? safeReal(seatHome) : null;
  const tmpParent = realRoom || (realSeatForTmp && !isInsideOrSame(hostHome, dirname(realSeatForTmp)) ? dirname(realSeatForTmp) : null);
  let seatTmp = null;
  if (!tmpParent) {
    record(false, 'room_required_outside_profile', 'no valid --room (or seat-home parent) outside user profile; refusing os.tmpdir() fallback', 'room_inside_user_profile');
  } else {
    seatTmp = mkdtempSync(join(tmpParent, 'khai-iso-tmp-'));
  }
  try {
    if (!seatTmp) {
      // Skip spawning probe/starter when no outside-profile room exists.
    } else {
    const realSeat = seatHome && existsSync(seatHome) ? safeReal(seatHome) : seatHome;
    const realCfg = cfgDir && existsSync(cfgDir) ? safeReal(cfgDir) : null;
    const realWork = workDir && existsSync(workDir) ? safeReal(workDir) : workDir;
    const isoEnv = buildIsolatedEnv({
      seatHome: realSeat,
      claudeConfigDir: isClaude ? realCfg : null,
      codexHome: isCodex ? realCfg : null,
      seatTmp,
      passEnvKeys: passEnv,
    });
    const allowedEnvKeys = new Set(Object.keys(isoEnv));

    if (exec) {
      if (faults.length > 0) {
        record(false, 'starter_aborted', 'refused to spawn session because pre-flight isolation failed', 'preflight_failed');
      } else if (!agentCmd || !promptFile || !outDir) {
        record(false, 'starter_inputs', '--exec requires agent_cmd, prompt_file, and out_dir', 'missing_config_dir');
      } else {
        if (isCodex && mode === 'codex-stage1' && authFile && realCfg) {
          copyFileSync(authFile, join(realCfg, 'auth.json'));
        }
        mkdirSync(outDir, { recursive: true });
        const promptText = readFileSync(promptFile, 'utf8');
        // Fix #1: send prompt over stdin (never argv — fixes --tools swallowing & E2BIG / Windows limit).
        const spawnArgs = [...agentPrefixArgs, ...agentArgs];
        const res = spawnSync(agentCmd, spawnArgs, {
          cwd: realWork,
          env: isoEnv,
          input: promptText,
          encoding: 'utf8',
          timeout: timeoutMs,
          maxBuffer: 64 * 1024 * 1024,
          windowsHide: true,
        });
        const stdout = res.stdout || '';
        const stderr = res.stderr || '';
        const timedOut = res.error?.code === 'ETIMEDOUT';
        const exitCode = timedOut ? null : (res.status ?? (res.error ? 1 : 0));
        writeFileSync(join(outDir, 'session.jsonl'), stdout, 'utf8');
        writeFileSync(join(outDir, 'stderr.log'), stderr, 'utf8');
        writeFileSync(join(outDir, 'exit-code.txt'), (timedOut ? 'timeout' : String(exitCode)) + '\n', 'utf8');
        executed = {
          exit_code: exitCode,
          timed_out: timedOut,
          out_dir: outDir,
          env_keys: Object.keys(isoEnv).sort(),
          prompt_bytes: Buffer.byteLength(promptText, 'utf8'),
        };

        const events = [];
        for (const line of stdout.split(/\r?\n/).filter(l => l.trim())) {
          try { events.push(JSON.parse(line)); } catch { /* ignore */ }
        }
        // Fix #6: reaching the time limit is NOT a fault under #438; still inspect captured stdout for leaks.
        if (timedOut) {
          record(true, 'starter_timeout_recorded', `reached timeout (${timeoutMs}ms); counts as it stands per #438`);
        } else {
          record(exitCode === 0 && !res.error, 'starter_exit', `exit=${exitCode}${res.error ? ' err=' + res.error.message : ''}`, 'probe_failed');
        }
        inspectOutputEvents(events, {
          mode,
          expectedToolsList: expTools,
          expectedModel,
          expectedProgramVersion,
          builtinTable,
          realSeat,
          realWork,
          allowedEnvKeys,
          requireEvents: true,
          partial: timedOut,
          record,
        });
      }
    } else {
      const cmd = probeCmd || process.execPath;
      const args = probeCmd ? probeArgs : ['--input-type=module', '-e', SELF_PROBE_CODE];
      const probeRes = spawnSync(cmd, args, {
        cwd: realWork && existsSync(realWork) ? realWork : undefined,
        env: isoEnv,
        encoding: 'utf8',
        timeout: 15000,
        windowsHide: true,
      });
      if (probeRes.error || probeRes.status !== 0) {
        record(false, 'probe_process', `probe exited ${probeRes.status}: ${probeRes.error?.message || (probeRes.stderr || '').trim().slice(0, 200)}`, 'probe_failed');
      } else {
        const events = [];
        for (const line of (probeRes.stdout || '').split(/\r?\n/).filter(l => l.trim())) {
          try { events.push(JSON.parse(line)); } catch { /* ignore */ }
        }
        record(events.length > 0, 'probe_json_output', `parsed ${events.length} JSONL event(s)`, 'probe_failed');
        inspectOutputEvents(events, {
          mode,
          expectedToolsList: expTools,
          expectedModel,
          expectedProgramVersion,
          builtinTable,
          realSeat,
          realWork,
          allowedEnvKeys,
          requireEvents: false,
          partial: false,
          record,
        });
      }
    }
    }
  } finally {
    if (seatTmp) rmSync(seatTmp, { recursive: true, force: true });
  }

  return {
    schema: 'khai-host-isolation@3',
    timestamp_utc: new Date().toISOString(),
    mode,
    host: { platform: platform(), release: release(), node_version: process.version },
    script_sha256: existsSync(selfPath) ? sha256File(selfPath) : null,
    pass_env_names: [...passEnv].sort(),
    room: realRoom,
    standin_loopback: Boolean(allowStandinLoopback),
    managed_settings_files: managedSettingsFiles,
    executed,
    checks,
    faults,
    verdict: faults.length === 0 ? 'PASS' : 'FAIL',
  };
}

function main() {
  let values;
  try {
    ({ values } = parseArgs({
      options: {
        spec: { type: 'string' },
        exec: { type: 'boolean', default: false },
        mode: { type: 'string' },
        'seat-home': { type: 'string' },
        'work-dir': { type: 'string' },
        room: { type: 'string' },
        'claude-config-dir': { type: 'string' },
        'codex-home': { type: 'string' },
        repo: { type: 'string' },
        'managed-settings-dir': { type: 'string', multiple: true },
        'auth-file': { type: 'string' },
        'allow-work-entry': { type: 'string', multiple: true, default: [] },
        'pass-env': { type: 'string', multiple: true, default: [] },
        'expected-tools': { type: 'string' },
        'expected-model': { type: 'string' },
        'expected-program-version': { type: 'string' },
        'builtin-file': { type: 'string' },
        'allow-standin-loopback': { type: 'boolean', default: false },
        'agent-arg': { type: 'string', multiple: true, default: [] },
        'probe-cmd': { type: 'string' },
        'probe-arg': { type: 'string', multiple: true, default: [] },
        out: { type: 'string' },
      },
      allowPositionals: false,
      strict: true,
    }));
  } catch (err) {
    console.error(`${err.message}\n${USAGE}`);
    process.exit(2);
  }

  let opts;
  if (values.spec) {
    let spec;
    try {
      spec = JSON.parse(readFileSync(values.spec, 'utf8'));
    } catch (err) {
      console.error(`Cannot read spec ${values.spec}: ${err.message}`);
      process.exit(2);
    }
    if (!spec.mode || !VALID_MODES.has(spec.mode)) {
      console.error(`Invalid spec.mode: ${spec.mode}`);
      process.exit(2);
    }
    const timeoutMs = spec.timeout_ms !== undefined
      ? Number(spec.timeout_ms)
      : (spec.timeout_minutes ? Number(spec.timeout_minutes) * 60000 : 1200000);
    opts = {
      mode: spec.mode,
      seatHome: spec.seat_home,
      workDir: spec.work_dir,
      room: spec.room || null,
      claudeConfigDir: spec.claude_config_dir || null,
      codexHome: spec.codex_home || null,
      repo: spec.repo || null,
      managedSettingsDirs: Array.isArray(spec.managed_settings_dirs) ? spec.managed_settings_dirs : DEFAULT_MANAGED_SETTINGS_DIRS,
      authFile: spec.auth_file || null,
      allowWorkEntries: spec.allow_work_entries || [],
      passEnv: spec.pass_env || [],
      expectedTools: spec.expected_tools || (spec.mode === 'claude-dramaturg-assess' ? 'Read,Skill' : 'Read'),
      expectedModel: spec.model || spec.expected_model || null,
      expectedProgramVersion: spec.program_version || spec.expected_program_version || null,
      builtinFile: spec.builtin_file || null,
      allowStandinLoopback: spec.allow_standin_loopback === true,
      agentArgs: Array.isArray(spec.agent_args) ? spec.agent_args : buildArgsFromSpec(spec),
      agentPrefixArgs: Array.isArray(spec.agent_prefix_args) ? spec.agent_prefix_args : [],
      probeCmd: spec.probe_cmd || null,
      probeArgs: spec.probe_args || [],
      exec: values.exec,
      agentCmd: spec.agent_cmd || null,
      promptFile: spec.prompt_file || null,
      outDir: spec.out_dir || null,
      timeoutMs,
    };
  } else {
    if (!values.mode || !VALID_MODES.has(values.mode) || !values['seat-home'] || !values['work-dir']) {
      console.error(USAGE);
      process.exit(2);
    }
    opts = {
      mode: values.mode,
      seatHome: values['seat-home'],
      workDir: values['work-dir'],
      room: values.room || null,
      claudeConfigDir: values['claude-config-dir'] || null,
      codexHome: values['codex-home'] || null,
      repo: values.repo || null,
      managedSettingsDirs: values['managed-settings-dir'] || DEFAULT_MANAGED_SETTINGS_DIRS,
      authFile: values['auth-file'] || null,
      allowWorkEntries: values['allow-work-entry'],
      passEnv: values['pass-env'],
      expectedTools: values['expected-tools'] || (values.mode === 'claude-dramaturg-assess' ? 'Read,Skill' : 'Read'),
      expectedModel: values['expected-model'] || null,
      expectedProgramVersion: values['expected-program-version'] || null,
      builtinFile: values['builtin-file'] || null,
      allowStandinLoopback: values['allow-standin-loopback'] === true,
      agentArgs: values['agent-arg'],
      probeCmd: values['probe-cmd'] || null,
      probeArgs: values['probe-arg'],
      exec: false,
    };
  }

  const receipt = runHostIsolationCheck(opts);
  for (const c of receipt.checks) {
    console.log(`${c.status} ${c.id}: ${c.detail}`);
  }
  console.log(`VERDICT: ${receipt.verdict} (${receipt.faults.length} fault(s))`);

  const outDirRejected = receipt.faults.some(f => f.code === 'out_dir_not_empty');
  const outPath = values.out || (opts.outDir && values.exec && !outDirRejected ? join(opts.outDir, 'host-isolation-check.json') : null);
  if (outPath) {
    mkdirSync(dirname(resolve(outPath)), { recursive: true });
    writeFileSync(outPath, JSON.stringify(receipt, null, 2) + '\n', 'utf8');
  }

  process.exit(receipt.verdict === 'PASS' ? 0 : 1);
}

const isEntrypoint = (() => {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]);
  } catch {
    return false;
  }
})();

if (isEntrypoint) main();
