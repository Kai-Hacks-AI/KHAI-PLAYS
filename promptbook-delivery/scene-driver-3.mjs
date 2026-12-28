#!/usr/bin/env node
// The scene driver for the first slice: tongues-evaluation-2/scene-driver-2.mjs (a0813a0c...) with two additions.
// C. An answer may have words around its one JSON object. They are the performer's own voice beside the role, and no fault. The object
//    is the contribution. The words are kept as "beside_role" in the record, and they reach neither the other performer nor the page
//    for the reader.
// D. --plain-text: the performers get and give plain text, and this program carries the structure. The whole answer is the contribution.
//    A line that begins with // is kept as "beside_role", and a line [END] says that the scene may end. An answer in the JSON form is
//    still read as before. An empty answer, or one that began the JSON form and broke it, stays a fault.
// What scene-driver-2.mjs says about itself: host-checks/scene-driver.mjs (815eae03...) with two additions.
// A. --close-mode both: the scene ends when two contributions in a row carry "close_session": true, one from each performer,
//    and never before contribution --min-turns.
//    The second performer learns of the first signal through "other_would_end" in the message.
// B. --last-question <file>: after scene-run.json is saved, performer-a gets this question once, in the same session.
//    The answer goes into last-question.json. Whatever goes wrong there, the scene stays as it was saved,
//    and an unusable answer is no fault of the scene.
// scene-driver.mjs — 3-seat isolated scene driver v3 (Item 176; fixes all 8 Preview Panel 171 rows + zombie state check),
// extending bass-runner-v5.mjs (SHA-256 bb29aba5aa8a29a948009c58e9771f4669323f17e91a7d69950ac143115705a0)
// with the same runLimited process-group / Windows taskkill kill path and isolation helpers.
//
// v3 fixes (Preview Panel 171):
// 1. Inspect partial stdout on timeout BEFORE returning timeout result (catches WebFetch/tool_use before hang).
// 2. session_changed fault if a seat's session_id changes from its first observed session_id.
// 3. Check 'pattern' and 'glob' tool-input fields (e.g. Glob with /etc/*) against seat workdir.
// 4. Queue undelivered public cues for the OTHER performer and deliver on their next turn (heard_earlier: true).
// 5. Separate --first-arg and --next-arg (keeping --agent-arg fallback) so turn 1 never passes --resume "".
// 6. Inspect assistant ev.message.model mid-run and fault wrong_model if it changes from expected model.
// 7. Fault result_error when result event has is_error: true or subtype !== 'success'.
// 8. Accept exactly ONE outer Markdown code fence (``` or ```json) around JSON result, logging unwrapped_code_fence: true.
import { spawn, spawnSync } from 'node:child_process';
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
  writeSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const isWindows = process.platform === 'win32';
const BASE_ENV_KEYS = isWindows
  ? ['PATH', 'Path', 'LANG', 'LC_ALL', 'SYSTEMROOT', 'SystemRoot', 'COMSPEC', 'ComSpec', 'PATHEXT', 'WINDIR', 'windir']
  : ['PATH', 'LANG', 'LC_ALL'];

const SEATS = ['director', 'performer-a', 'performer-b'];
const NETWORK_TOOL_RE = /^(?:WebFetch|WebSearch|Fetch|Http\w*|mcp__.*)$/i;
const SHELL_NETWORK_RE = /(?:^|[\s;|&(])(?:curl|wget|ssh|scp|sftp|nc|ncat|netcat|Invoke-WebRequest|Invoke-RestMethod)\b|https?:\/\//i;
const SHELL_TOOL_RE = /^(?:Bash|Shell|PowerShell|Command|Terminal)$/i;

function sha256Hex(value) {
  return createHash('sha256').update(value).digest('hex');
}

function toPosix(p) {
  return p.split(sep).join('/');
}

function isStrictlyInside(parent, child) {
  const realParent = existsSync(parent) ? realpathSync(parent) : resolve(parent);
  const realChild = existsSync(child) ? realpathSync(child) : resolve(child);
  const rel = relative(realParent, realChild);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

function isInsideOrSame(parent, child) {
  const realParent = existsSync(parent) ? realpathSync(parent) : resolve(parent);
  const realChild = existsSync(child) ? realpathSync(child) : resolve(child);
  const rel = relative(realParent, realChild);
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

function listFilesRecursive(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFilesRecursive(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function buildIsolatedEnv({ seatHome, claudeConfigDir, seatTmp, passEnvKeys }) {
  const env = {};
  for (const key of BASE_ENV_KEYS) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  for (const key of passEnvKeys) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  env.HOME = seatHome;
  env.USERPROFILE = seatHome;
  env.CLAUDE_CONFIG_DIR = claudeConfigDir;
  env.TMPDIR = seatTmp;
  env.TEMP = seatTmp;
  env.TMP = seatTmp;
  env.NO_COLOR = '1';
  return env;
}

function parsePositiveMinutes(raw, flagName) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`--${flagName} must be a positive number (got ${JSON.stringify(raw)})`);
  }
  return n;
}

function parseTools(raw) {
  if (!raw || raw.trim() === '') return [];
  return [...new Set(raw.split(',').map(s => s.trim()).filter(Boolean))].sort();
}

function sameList(a, b) {
  if (a.length !== b.length) return false;
  return a.every((v, i) => v === b[i]);
}

function normalizeProps(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(p => ({ label: String(p?.label ?? ''), content: String(p?.content ?? '') }));
}

function canonicalCuePayload({ publicSpeech = '', shownProps = [] }) {
  return JSON.stringify({
    public_speech: String(publicSpeech),
    shown_props: normalizeProps(shownProps),
  });
}

// Fix #8: Accept plain JSON OR exactly ONE outer Markdown code fence (``` or ```json).
function parseJsonWithSingleFence(rawText) {
  const trimmed = rawText.trim();
  try {
    return { ok: true, value: JSON.parse(trimmed), unwrappedFence: false };
  } catch {
    const m = /^```(?:json)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/i.exec(trimmed);
    if (m && !m[1].includes('```')) {
      try {
        return { ok: true, value: JSON.parse(m[1].trim()), unwrappedFence: true };
      } catch {
        return { ok: false, error: `Fenced JSON is invalid: ${m[1].slice(0, 160)}` };
      }
    }
    // Addition C: from the first brace to the last there must be exactly one object, and it must be an answer.
    const from = trimmed.indexOf('{');
    const to = trimmed.lastIndexOf('}');
    const words = text => text.replace(/^```\w*$/gm, '').trim();
    if (from >= 0 && to > from) {
      try {
        const value = JSON.parse(trimmed.slice(from, to + 1));
        if (typeof value.public_speech === 'string') {
          return { ok: true, value, unwrappedFence: false, besideRole: { before: words(trimmed.slice(0, from)), after: words(trimmed.slice(to + 1)) } };
        }
      } catch { /* the fault below */ }
    }
    return { ok: false, error: `Agent result text is not valid JSON (or contains multiple fences): ${trimmed.slice(0, 160)}` };
  }
}

// Addition D: what a performer reads, and what the program makes of the answer.
function plainMessage({ turn, opening, relay, other_would_end: wouldEnd }) {
  const heard = ({ public_speech: speech, shown_props: props }) => [speech.trim() || '[says nothing]', ...props.map(prop => `[shows ${prop.label}: ${prop.content}]`)].join('\n');
  return [`Contribution ${turn} is yours.`, opening && `The scene opens:\n\n${heard(opening)}`, relay && `The other performer:\n\n${heard(relay)}`,
    wouldEnd && 'The other performer is ready to end the scene here.'].filter(Boolean).join('\n\n') + '\n';
}
function parsePlainText(rawText) {
  const parsed = parseJsonWithSingleFence(rawText);
  if (parsed.ok && typeof parsed.value?.public_speech === 'string') return parsed;
  if (!rawText.trim()) return { ok: false, error: 'The answer is empty' };
  if (/"public_speech"\s*:/.test(rawText)) return { ok: false, error: `The answer began the JSON form and broke it: ${rawText.trim().slice(0, 160)}` };
  const lines = rawText.trim().split(/\r?\n/);
  const beside = lines.filter(line => /^\s*\/\//.test(line));
  const ends = lines.filter(line => /^\s*\[END\]\s*$/i.test(line));
  const speech = lines.filter(line => !beside.includes(line) && !ends.includes(line)).join('\n').trim();
  return { ok: true, value: { public_speech: speech, shown_props: [], private_beat: null, close_session: ends.length > 0 }, unwrappedFence: false,
    besideRole: beside.length ? { before: beside.map(line => line.replace(/^\s*\/\/\s?/, '')).join('\n'), after: '' } : null };
}

function runLimited(cmd, args, { timeout, stdinText = '', stdoutPath, stderrPath, ...options }) {
  return new Promise(done => {
    const startMs = Date.now();
    const outFd = stdoutPath ? openSync(stdoutPath, 'w') : null;
    const errFd = stderrPath ? openSync(stderrPath, 'w') : null;
    const outChunks = [];
    const errChunks = [];
    let timedOut = false;
    let settled = false;
    let force;
    let child;

    const closeFds = () => {
      if (outFd !== null) {
        try { closeSync(outFd); } catch { /* ignore */ }
      }
      if (errFd !== null) {
        try { closeSync(errFd); } catch { /* ignore */ }
      }
    };

    const end = signal => {
      try {
        if (!child?.pid) return;
        if (isWindows) spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true });
        else process.kill(-child.pid, signal);
      } catch {
        /* already gone */
      }
    };

    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(limit);
      clearTimeout(force);
      if (child?.pid) end('SIGKILL');
      closeFds();
      done({
        ...result,
        stdout: Buffer.concat(outChunks).toString('utf8'),
        stderr: Buffer.concat(errChunks).toString('utf8'),
        timedOut,
        elapsedMs: Date.now() - startMs,
      });
    };

    try {
      child = spawn(cmd, args, { ...options, detached: !isWindows, stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (error) {
      finish({ error, status: null, signal: null });
      return;
    }

    const limit = setTimeout(() => {
      timedOut = true;
      end('SIGTERM');
      force = setTimeout(() => end('SIGKILL'), 10_000);
    }, timeout);

    child.stdout.on('data', chunk => {
      outChunks.push(chunk);
      if (outFd !== null) {
        try { writeSync(outFd, chunk); } catch { /* ignore */ }
      }
    });
    child.stderr.on('data', chunk => {
      errChunks.push(chunk);
      if (errFd !== null) {
        try { writeSync(errFd, chunk); } catch { /* ignore */ }
      }
    });
    child.on('error', error => finish({ error, status: null, signal: null }));
    child.on('close', (status, signal) => finish({ status, signal }));

    if (child.stdin) {
      child.stdin.on('error', () => { /* captured via child close status */ });
      try {
        if (stdinText) child.stdin.write(stdinText, 'utf8');
        child.stdin.end();
      } catch {
        /* child already closed stdin */
      }
    }
  });
}

// Parse NDJSON runtime stream. When partial=true (timeout inspection), tolerate truncated trailing line
// and missing result event so init/tool_use events emitted before a hang are still checked.
function parseClaudeJsonlStream(stdout, { partial = false, plainText = false } = {}) {
  const lines = stdout.split(/\r?\n/).filter(l => l.trim().length > 0);
  let initEvent = null;
  const toolUses = [];
  const assistantModels = [];
  let resultEvent = null;
  let lastAssistantText = null;
  let sessionId = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    let ev;
    try {
      ev = JSON.parse(line);
    } catch {
      if (partial && i === lines.length - 1) break;
      return { ok: false, error: `Non-JSON line in agent event stream: ${line.slice(0, 120)}` };
    }
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type === 'system' && ev.subtype === 'init') {
      initEvent = ev;
      if (typeof ev.session_id === 'string' && ev.session_id) sessionId = ev.session_id;
      continue;
    }
    if (ev.type === 'tool_use') {
      toolUses.push({ name: String(ev.name ?? ''), input: ev.input && typeof ev.input === 'object' ? ev.input : {} });
      continue;
    }
    if (ev.type === 'assistant') {
      // Fix #6: record mid-run model reported on assistant events
      if (typeof ev.message?.model === 'string' && ev.message.model) {
        assistantModels.push(ev.message.model);
      }
      if (Array.isArray(ev.message?.content)) {
        for (const block of ev.message.content) {
          if (block?.type === 'tool_use') {
            toolUses.push({ name: String(block.name ?? ''), input: block.input && typeof block.input === 'object' ? block.input : {} });
          } else if (block?.type === 'text' && typeof block.text === 'string') {
            lastAssistantText = block.text;
          }
        }
      }
      continue;
    }
    if (ev.type === 'result') {
      resultEvent = ev;
      if (typeof ev.session_id === 'string' && ev.session_id) sessionId = ev.session_id;
    }
  }

  if (partial) {
    return { ok: true, initEvent, sessionId, toolUses, assistantModels, resultEvent, dramatic: null, unwrappedFence: false };
  }

  // Fix #7: Check result event error flags BEFORE trying to parse dramatic text
  const resultIsError = Boolean(
    resultEvent && (resultEvent.is_error === true || (resultEvent.subtype !== undefined && resultEvent.subtype !== 'success')),
  );

  const candidate = resultEvent && resultEvent.result !== undefined ? resultEvent.result : lastAssistantText;
  let dramatic = null;
  let unwrappedFence = false;
  let besideRole = null;
  if (candidate && typeof candidate === 'object') {
    dramatic = candidate;
  } else if (typeof candidate === 'string') {
    const parsedText = plainText && !resultIsError ? parsePlainText(candidate) : parseJsonWithSingleFence(candidate);
    if (!parsedText.ok) {
      if (resultIsError) {
        return { ok: true, initEvent, sessionId, toolUses, assistantModels, resultEvent, resultIsError: true, dramatic: null, unwrappedFence: false };
      }
      return { ok: false, error: parsedText.error };
    }
    dramatic = parsedText.value;
    unwrappedFence = parsedText.unwrappedFence;
    besideRole = parsedText.besideRole ?? null;
  } else if (resultIsError) {
    return { ok: true, initEvent, sessionId, toolUses, assistantModels, resultEvent, resultIsError: true, dramatic: null, unwrappedFence: false };
  } else {
    return { ok: false, error: 'Missing result/assistant text event in agent event stream' };
  }

  if (!dramatic || typeof dramatic !== 'object') {
    return { ok: false, error: 'Parsed dramatic output must be a JSON object' };
  }

  return { ok: true, initEvent, sessionId, toolUses, assistantModels, resultEvent, resultIsError, dramatic, unwrappedFence, besideRole };
}

// Fix #3: Also extract 'pattern' and 'glob' (and strip glob wildcards to base path for containment check).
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
  // Trim at the first glob wildcard character so e.g. '/etc/*' -> '/etc/' for safe containment check.
  const idx = raw.search(/[*?[{]/);
  if (idx === -1) return raw;
  const prefix = raw.slice(0, idx);
  return prefix || '.';
}

function hasUnsafeGlobPattern(raw) {
  // v3.2: Catch '..' path segments anywhere (e.g. '**/../../../../etc/*') and brace alternatives
  // starting with '/', '\', or a Windows drive letter (e.g. '{/etc/*,x}', 'sub/{x,/etc/*}', '{C:\\Windows\\*,a}').
  if (/(?:^|[\\/{,])\.\.(?:$|[\\/},])/.test(raw)) return true;
  let depth = 0;
  let atAltStart = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '{') {
      depth += 1;
      atAltStart = true;
    } else if (ch === '}') {
      depth = Math.max(0, depth - 1);
      atAltStart = false;
    } else if (depth > 0 && ch === ',') {
      atAltStart = true;
    } else if (depth > 0 && atAltStart) {
      if (ch === ' ' || ch === '\t') continue;
      if (ch === '/' || ch === '\\') return true;
      if (/[A-Za-z]/.test(ch) && raw[i + 1] === ':') return true;
      atAltStart = false;
    }
  }
  return false;
}

function parseSceneArgs(argv) {
  const { values } = parseArgs({
    args: argv,
    options: {
      'scene-id': { type: 'string', default: 'scene-1' },
      'out-dir': { type: 'string' },
      adapter: { type: 'string', default: 'claude-jsonl' },
      'agent-cmd': { type: 'string' },
      'agent-arg': { type: 'string', multiple: true, default: [] },
      'first-arg': { type: 'string', multiple: true, default: [] },
      'next-arg': { type: 'string', multiple: true, default: [] },
      model: { type: 'string' },
      'program-version': { type: 'string' },
      'director-tools': { type: 'string', default: 'Read' },
      'performer-a-tools': { type: 'string', default: 'Read' },
      'performer-b-tools': { type: 'string', default: 'Read' },
      'director-dir': { type: 'string', multiple: true, default: [] },
      'performer-a-dir': { type: 'string', multiple: true, default: [] },
      'performer-b-dir': { type: 'string', multiple: true, default: [] },
      'director-file': { type: 'string', multiple: true, default: [] },
      'performer-a-file': { type: 'string', multiple: true, default: [] },
      'performer-b-file': { type: 'string', multiple: true, default: [] },
      'director-mode': { type: 'string', default: 'per-turn' },
      'cue-file': { type: 'string' },
      'plain-text': { type: 'boolean', default: false },
      'close-mode': { type: 'string', default: 'one' },
      'min-turns': { type: 'string', default: '1' },
      'last-question': { type: 'string' },
      'opening-prompt': { type: 'string', default: '' },
      'max-turns': { type: 'string', default: '12' },
      'seat-timeout-minutes': { type: 'string', default: '60' },
      'seat-timeout-ms': { type: 'string' },
      'scene-timeout-minutes': { type: 'string', default: '60' },
      'pass-env': { type: 'string', multiple: true, default: [] },
      'keep-temp': { type: 'boolean', default: false },
    },
  });
  for (const req of ['out-dir', 'agent-cmd', 'model', 'program-version']) {
    if (!values[req]) throw new Error(`Missing required --${req}`);
  }
  if (values.adapter !== 'claude-jsonl') {
    throw new Error(`Unsupported --adapter "${values.adapter}" (only "claude-jsonl" is supported)`);
  }
  if (values['director-mode'] !== 'per-turn') {
    throw new Error(`Unsupported --director-mode "${values['director-mode']}" (use "per-turn" or pass --cue-file)`);
  }
  if (!['one', 'both'].includes(values['close-mode'])) throw new Error('--close-mode must be "one" or "both"');
  const maxTurns = Number(values['max-turns']);
  if (!Number.isInteger(maxTurns) || maxTurns < 1) {
    throw new Error(`--max-turns must be a positive integer (got ${JSON.stringify(values['max-turns'])})`);
  }
  const minTurns = Number(values['min-turns']);
  if (!Number.isInteger(minTurns) || minTurns < 1 || minTurns > maxTurns) throw new Error('--min-turns must be a whole number from 1 to --max-turns');
  const seatTimeoutMs = values['seat-timeout-ms']
    ? Math.max(1, Math.round(Number(values['seat-timeout-ms'])))
    : Math.max(1, Math.round(parsePositiveMinutes(values['seat-timeout-minutes'], 'seat-timeout-minutes') * 60_000));
  const sceneTimeoutMinutes = parsePositiveMinutes(values['scene-timeout-minutes'], 'scene-timeout-minutes');
  const sceneTimeoutMs = Math.max(1, Math.round(sceneTimeoutMinutes * 60_000));
  return {
    sceneId: values['scene-id'],
    outDir: resolve(values['out-dir']),
    adapter: values.adapter,
    agentCmd: values['agent-cmd'],
    agentArgs: values['agent-arg'],
    firstArgs: values['first-arg'].length > 0 ? values['first-arg'] : null,
    nextArgs: values['next-arg'].length > 0 ? values['next-arg'] : null,
    expectedModel: values.model,
    expectedProgramVersion: values['program-version'],
    expectedTools: {
      director: parseTools(values['director-tools']),
      'performer-a': parseTools(values['performer-a-tools']),
      'performer-b': parseTools(values['performer-b-tools']),
    },
    seatDirs: {
      director: values['director-dir'],
      'performer-a': values['performer-a-dir'],
      'performer-b': values['performer-b-dir'],
    },
    seatFiles: {
      director: values['director-file'],
      'performer-a': values['performer-a-file'],
      'performer-b': values['performer-b-file'],
    },
    cueFile: values['cue-file'] ? resolve(values['cue-file']) : null,
    closeMode: values['close-mode'],
    minTurns,
    lastQuestion: values['last-question'] ? readFileSync(resolve(values['last-question']), 'utf8').trim() : null,
    openingPrompt: values['opening-prompt'],
    plainText: values['plain-text'],
    maxTurns,
    seatTimeoutMs,
    sceneTimeoutMinutes,
    sceneTimeoutMs,
    passEnvKeys: values['pass-env'],
    keepTemp: values['keep-temp'],
  };
}

function stageSeatWorkspace(seatName, dirs, files) {
  const root = mkdtempSync(join(tmpdir(), `scene-${seatName}-`));
  const workdir = join(root, 'work');
  const home = join(root, 'home');
  const claudeConfigDir = join(root, 'claude-config');
  const tmp = join(root, 'tmp');
  for (const d of [workdir, home, claudeConfigDir, tmp]) mkdirSync(d, { recursive: true });

  const seenDest = new Set();
  const registerFile = (absSrc, relDestPosix) => {
    const cleanRel = relDestPosix.replace(/^\/+/, '');
    if (!cleanRel || cleanRel.split('/').some(seg => seg === '.' || seg === '..' || seg === '')) {
      throw new Error(`Invalid destination path for seat ${seatName}: "${relDestPosix}"`);
    }
    if (seenDest.has(cleanRel)) {
      throw new Error(`Duplicate staged destination path for seat ${seatName}: "${cleanRel}" (refusing overwrite)`);
    }
    seenDest.add(cleanRel);
    const dest = join(workdir, ...cleanRel.split('/'));
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(absSrc, dest);
  };

  for (const d of dirs) {
    const absDir = resolve(d);
    if (!existsSync(absDir) || !statSync(absDir).isDirectory()) {
      throw new Error(`Seat ${seatName} directory not found: ${absDir}`);
    }
    for (const absFile of listFilesRecursive(absDir)) {
      registerFile(absFile, toPosix(relative(absDir, absFile)));
    }
  }

  for (const spec of files) {
    const colonIdx = spec.indexOf(':');
    const hasCustomDest = colonIdx > 1 || (colonIdx === 1 && !/^[A-Za-z]$/.test(spec[0]));
    const srcRaw = hasCustomDest ? spec.slice(0, colonIdx) : spec;
    const absSrc = resolve(srcRaw);
    if (!existsSync(absSrc)) throw new Error(`Seat ${seatName} file not found: ${absSrc}`);
    if (statSync(absSrc).isDirectory()) {
      const prefix = hasCustomDest ? toPosix(spec.slice(colonIdx + 1)).replace(/\/+$/, '') : basename(absSrc);
      for (const absFile of listFilesRecursive(absSrc)) {
        registerFile(absFile, `${prefix}/${toPosix(relative(absSrc, absFile))}`);
      }
    } else {
      const relDest = hasCustomDest ? toPosix(spec.slice(colonIdx + 1)) : basename(absSrc);
      registerFile(absSrc, relDest);
    }
  }

  const staged = listFilesRecursive(workdir).map(abs => {
    const buf = readFileSync(abs);
    return { path: toPosix(relative(workdir, abs)), bytes: buf.length, sha256: sha256Hex(buf) };
  });
  return { root, workdir, home, claudeConfigDir, tmp, staged };
}

function expandArgs(args, vars) {
  return args.map(a =>
    a
      .replaceAll('{seat}', vars.seat)
      .replaceAll('{session_id}', vars.sessionId ?? '')
      .replaceAll('{model}', vars.model)
      .replaceAll('{tools}', vars.tools.join(','))
      .replaceAll('{workdir}', vars.workdir),
  );
}

function loadCueFile(cueFilePath) {
  const bytes = readFileSync(cueFilePath);
  const data = JSON.parse(bytes.toString('utf8'));
  if (!data || typeof data !== 'object') throw new Error('Cue file must be a JSON object');
  const opening = data.opening ?? { public_speech: '', shown_props: [] };
  const turns = data.turns && typeof data.turns === 'object' ? data.turns : {};
  return {
    sha256: sha256Hex(bytes),
    opening: { public_speech: String(opening.public_speech ?? ''), shown_props: normalizeProps(opening.shown_props) },
    turns,
  };
}

async function run() {
  const opts = parseSceneArgs(process.argv.slice(2));
  mkdirSync(opts.outDir, { recursive: true });
  const rawDir = join(opts.outDir, 'raw');
  mkdirSync(rawDir, { recursive: true });
  const startedAt = new Date().toISOString();
  const sceneDeadline = Date.now() + opts.sceneTimeoutMs;

  const cueData = opts.cueFile ? loadCueFile(opts.cueFile) : null;
  const activeSeats = cueData ? ['performer-a', 'performer-b'] : SEATS;

  const workspaces = {};
  const seatMeta = {};
  for (const seat of activeSeats) {
    const ws = stageSeatWorkspace(seat, opts.seatDirs[seat], opts.seatFiles[seat]);
    workspaces[seat] = ws;
    seatMeta[seat] = {
      seat,
      session_id: null,
      seat_workdir: ws.workdir,
      staged_files: ws.staged,
      expected_model: opts.expectedModel,
      expected_program_version: opts.expectedProgramVersion,
      expected_tools: opts.expectedTools[seat],
      observed_models: [],
      observed_program_versions: [],
      observed_tools: [],
      files_read: [],
      network_used: false,
      turns_completed: 0,
      timed_out: false,
    };
  }

  const clean = () => {
    if (opts.keepTemp) return;
    for (const seat of activeSeats) if (workspaces[seat]?.root) rmSync(workspaces[seat].root, { recursive: true, force: true });
  };

  const turns = [];
  const faults = [];
  let closed = false;
  let timedOut = false;
  let turnLimitReached = false;
  let callSeq = 0;

  const recordFault = (code, seat, turn, detail) => {
    faults.push({ code, seat, turn, detail, at: new Date().toISOString() });
  };

  // Authoritative inspection from runtime init, assistant.message.model, tool_use, and result events.
  const inspectRuntimeEvents = (seat, turnNum, parsed, { partial = false } = {}) => {
    const meta = seatMeta[seat];
    const ws = workspaces[seat];

    if (parsed.initEvent) {
      const obsModel = typeof parsed.initEvent.model === 'string' ? parsed.initEvent.model : null;
      const obsVersion =
        typeof parsed.initEvent.claude_code_version === 'string'
          ? parsed.initEvent.claude_code_version
          : typeof parsed.initEvent.program_version === 'string'
            ? parsed.initEvent.program_version
            : null;
      const obsTools = Array.isArray(parsed.initEvent.tools)
        ? [...new Set(parsed.initEvent.tools.map(String))].sort()
        : null;

      if (obsModel !== opts.expectedModel) {
        recordFault('wrong_model', seat, turnNum, { source: 'init', expected: opts.expectedModel, observed: obsModel });
      }
      if (obsModel && !meta.observed_models.includes(obsModel)) meta.observed_models.push(obsModel);

      if (obsVersion !== opts.expectedProgramVersion) {
        recordFault('wrong_program_version', seat, turnNum, { expected: opts.expectedProgramVersion, observed: obsVersion });
      }
      if (obsVersion && !meta.observed_program_versions.includes(obsVersion)) meta.observed_program_versions.push(obsVersion);

      if (!obsTools || !sameList(obsTools, opts.expectedTools[seat])) {
        recordFault('wrong_tool_list', seat, turnNum, { expected: opts.expectedTools[seat], observed: obsTools });
      }
      meta.observed_tools = obsTools ?? [];
    } else if (!partial) {
      recordFault('missing_program_init_event', seat, turnNum, { reason: 'No system/init event emitted by runtime' });
    }

    // Fix #6: Mid-run model check on assistant events
    for (const am of parsed.assistantModels ?? []) {
      if (!meta.observed_models.includes(am)) meta.observed_models.push(am);
      if (am !== opts.expectedModel) {
        recordFault('wrong_model', seat, turnNum, { source: 'assistant_message', expected: opts.expectedModel, observed: am });
      }
    }

    // Fix #2 + v3.1 #1: Persistent session check and missing_session_id fault
    if (!partial && !parsed.sessionId) {
      recordFault('missing_session_id', seat, turnNum, { reason: 'agent_did_not_report_session_id' });
    } else if (meta.session_id && parsed.sessionId && parsed.sessionId !== meta.session_id) {
      recordFault('session_changed', seat, turnNum, { expected: meta.session_id, observed: parsed.sessionId });
    }

    // Fix #7: Check result error flags
    if (!partial && parsed.resultIsError) {
      recordFault('result_error', seat, turnNum, {
        is_error: parsed.resultEvent?.is_error === true,
        subtype: parsed.resultEvent?.subtype ?? null,
      });
    }

    // Fix #3 + v3.1 #2: Tool use inspection; Glob/pattern checks allow seat workdir itself (e.g. **/*.md)
    for (const tu of parsed.toolUses) {
      if (NETWORK_TOOL_RE.test(tu.name)) {
        meta.network_used = true;
        recordFault('network_used', seat, turnNum, { tool: tu.name });
      }
      if (!opts.expectedTools[seat].includes(tu.name)) {
        recordFault('wrong_tool_list', seat, turnNum, { reason: 'invoked_tool_not_in_expected_list', tool: tu.name, expected: opts.expectedTools[seat] });
      }
      if (SHELL_TOOL_RE.test(tu.name) && typeof tu.input?.command === 'string' && SHELL_NETWORK_RE.test(tu.input.command)) {
        meta.network_used = true;
        recordFault('network_used', seat, turnNum, { tool: tu.name, command: tu.input.command.slice(0, 200) });
      }
      const isGlobTool = /^glob$/i.test(tu.name);
      for (const rawPath of extractPathsFromToolInput(tu.input)) {
        const unsafeGlob = (isGlobTool || /[*?[{]/.test(rawPath)) && hasUnsafeGlobPattern(rawPath);
        const checkPath = globPrefixPath(rawPath);
        const candidate = isAbsolute(checkPath) ? resolve(checkPath) : resolve(ws.workdir, checkPath);
        meta.files_read.push(rawPath);
        const okPath = !unsafeGlob && (isGlobTool ? isInsideOrSame(ws.workdir, candidate) : isStrictlyInside(ws.workdir, candidate));
        if (!okPath) {
          recordFault('file_read_outside_folder', seat, turnNum, { file: rawPath, seat_workdir: ws.workdir, tool: tu.name });
        }
      }
    }

    return faults.length > 0;
  };

  const invokeSeat = async (seat, turnNum, incomingObj) => {
    const remainingSceneMs = sceneDeadline - Date.now();
    if (remainingSceneMs <= 0) {
      timedOut = true;
      return { timedOut: true, aborted: true };
    }
    const timeoutMs = Math.min(opts.seatTimeoutMs, remainingSceneMs);
    const ws = workspaces[seat];
    const meta = seatMeta[seat];
    callSeq += 1;
    const prefix = `${String(callSeq).padStart(3, '0')}-${seat}-t${turnNum}`;
    const stdinPath = join(rawDir, `${prefix}.stdin.${opts.plainText ? 'txt' : 'json'}`);
    const stdoutPath = join(rawDir, `${prefix}.stdout.log`);
    const stderrPath = join(rawDir, `${prefix}.stderr.log`);
    const stdinText = opts.plainText ? plainMessage(incomingObj) : JSON.stringify(incomingObj);
    const sentSha256 = sha256Hex(stdinText);
    writeFileSync(stdinPath, stdinText, 'utf8');

    // Fix #5: Separate first-turn vs next-turn CLI arguments (never pass --resume "" on turn 1!)
    const templateArgs = meta.session_id
      ? (opts.nextArgs ?? opts.agentArgs)
      : (opts.firstArgs ?? opts.agentArgs);
    const args = expandArgs(templateArgs, {
      seat,
      sessionId: meta.session_id ?? '',
      model: opts.expectedModel,
      tools: opts.expectedTools[seat],
      workdir: ws.workdir,
    });

    const res = await runLimited(opts.agentCmd, args, {
      cwd: ws.workdir,
      env: buildIsolatedEnv({
        seatHome: ws.home,
        claudeConfigDir: ws.claudeConfigDir,
        seatTmp: ws.tmp,
        passEnvKeys: opts.passEnvKeys,
      }),
      timeout: timeoutMs,
      stdinText,
      stdoutPath,
      stderrPath,
    });

    const rawPaths = {
      stdin: toPosix(relative(opts.outDir, stdinPath)),
      stdout: toPosix(relative(opts.outDir, stdoutPath)),
      stderr: toPosix(relative(opts.outDir, stderrPath)),
    };

    if (res.timedOut) {
      meta.timed_out = true;
      timedOut = true;
      // Fix #1: Inspect partial stdout BEFORE returning timeout result!
      const partialParsed = parseClaudeJsonlStream(res.stdout, { partial: true });
      if (partialParsed.ok) {
        inspectRuntimeEvents(seat, turnNum, partialParsed, { partial: true });
      }
      turns.push({
        turn: turnNum,
        seat,
        timed_out: true,
        elapsed_ms: res.elapsedMs,
        args_used: args,
        sent_to_seat_sha256: sentSha256,
        raw_files: rawPaths,
        raw_private: null,
        raw_public: null,
        shown_props: [],
        relay_sent_sha256: null,
        opening_delivered: Boolean(incomingObj.opening),
        opening_sha256: incomingObj.opening?.sha256 ?? null,
        unwrapped_code_fence: false,
        close_session: false,
      });
      return { timedOut: true, aborted: true };
    }

    if (res.error || res.status !== 0) {
      recordFault('seat_process_error', seat, turnNum, {
        status: res.status,
        signal: res.signal,
        error: res.error ? res.error.message : null,
        stderr: res.stderr.slice(0, 500),
      });
      turns.push({
        turn: turnNum,
        seat,
        timed_out: false,
        process_error: true,
        elapsed_ms: res.elapsedMs,
        args_used: args,
        sent_to_seat_sha256: sentSha256,
        raw_files: rawPaths,
        raw_private: null,
        raw_public: null,
        shown_props: [],
        relay_sent_sha256: null,
        opening_delivered: Boolean(incomingObj.opening),
        opening_sha256: incomingObj.opening?.sha256 ?? null,
        unwrapped_code_fence: false,
        close_session: false,
      });
      return { aborted: true };
    }

    const parsed = parseClaudeJsonlStream(res.stdout, { plainText: opts.plainText });
    if (!parsed.ok) {
      recordFault('invalid_seat_envelope', seat, turnNum, { error: parsed.error, stdout: res.stdout.slice(0, 500) });
      turns.push({
        turn: turnNum,
        seat,
        timed_out: false,
        invalid_envelope: true,
        elapsed_ms: res.elapsedMs,
        args_used: args,
        sent_to_seat_sha256: sentSha256,
        raw_files: rawPaths,
        raw_private: null,
        raw_public: null,
        shown_props: [],
        relay_sent_sha256: null,
        opening_delivered: Boolean(incomingObj.opening),
        opening_sha256: incomingObj.opening?.sha256 ?? null,
        unwrapped_code_fence: false,
        close_session: false,
      });
      return { aborted: true };
    }

    const hasFault = inspectRuntimeEvents(seat, turnNum, parsed);
    if (!meta.session_id && parsed.sessionId) {
      meta.session_id = parsed.sessionId;
    }
    meta.turns_completed += 1;

    const d = parsed.dramatic ?? {};
    const publicSpeech = typeof d.public_speech === 'string' ? d.public_speech : '';
    const rawPrivate = typeof d.private_beat === 'string' ? d.private_beat : null;
    const shownProps = normalizeProps(d.shown_props);
    const closeSession = d.close_session === true;
    const outPayload = canonicalCuePayload({ publicSpeech, shownProps });
    const outHash = sha256Hex(outPayload);

    const record = {
      turn: turnNum,
      seat,
      session_id: parsed.sessionId || meta.session_id,
      model: parsed.initEvent?.model ?? null,
      program_version: parsed.initEvent?.claude_code_version ?? parsed.initEvent?.program_version ?? null,
      tools: Array.isArray(parsed.initEvent?.tools) ? [...new Set(parsed.initEvent.tools.map(String))].sort() : null,
      tool_calls: parsed.toolUses.map(tu => ({ name: tu.name, paths: extractPathsFromToolInput(tu.input) })),
      network_used: meta.network_used,
      elapsed_ms: res.elapsedMs,
      timed_out: false,
      args_used: args,
      sent_to_seat_sha256: sentSha256,
      raw_files: rawPaths,
      raw_private: rawPrivate,
      raw_public: publicSpeech,
      shown_props: shownProps,
      relay_sent_sha256: outHash,
      opening_delivered: Boolean(incomingObj.opening),
      opening_sha256: incomingObj.opening?.sha256 ?? null,
      cues_received: Array.isArray(incomingObj.cues) ? incomingObj.cues : [],
      unwrapped_code_fence: parsed.unwrappedFence,
      beside_role: parsed.besideRole,
      close_session: closeSession,
    };
    turns.push(record);

    if (hasFault || faults.length > 0) return { aborted: true };
    return { aborted: false, publicSpeech, shownProps, outPayload, outHash, closeSession, dramatic: d };
  };

  const cueQueue = { 'performer-a': [], 'performer-b': [] };
  try {
    let openingObj = null;
    if (cueData) {
      const openingPayload = canonicalCuePayload({
        publicSpeech: cueData.opening.public_speech,
        shownProps: cueData.opening.shown_props,
      });
      openingObj = {
        public_speech: cueData.opening.public_speech,
        shown_props: cueData.opening.shown_props,
        payload: openingPayload,
        sha256: sha256Hex(openingPayload),
      };
    } else {
      const dirOpen = await invokeSeat('director', 0, {
        scene_id: opts.sceneId,
        seat: 'director',
        turn: 0,
        session_id: null,
        opening_prompt: opts.openingPrompt,
        relay: null,
      });
      if (!dirOpen.aborted) {
        openingObj = {
          public_speech: dirOpen.publicSpeech,
          shown_props: dirOpen.shownProps,
          payload: dirOpen.outPayload,
          sha256: dirOpen.outHash,
        };
        if (dirOpen.closeSession) closed = true;
      }
    }

    // Fix #4: Keep undelivered public cues queued per performer so BOTH A and B receive public cues!
    const openingSent = { 'performer-a': false, 'performer-b': false };
    let pendingRelay = null;

    const enqueueCue = (target, cue) => {
      if (target === 'performer-a' || target === 'both') cueQueue['performer-a'].push({ ...cue, heard_earlier: target === 'both' && false });
      if (target === 'performer-b' || target === 'both') cueQueue['performer-b'].push({ ...cue, heard_earlier: target === 'both' && false });
    };

    for (let castTurn = 1; castTurn <= opts.maxTurns && !closed && !timedOut && faults.length === 0; castTurn += 1) {
      const activeSeat = castTurn % 2 === 1 ? 'performer-a' : 'performer-b';
      const otherSeat = activeSeat === 'performer-a' ? 'performer-b' : 'performer-a';

      if (cueData) {
        const entry = cueData.turns[String(castTurn)];
        if (entry) {
          if (entry.close_session === true) {
            closed = true;
            break;
          }
          const target = entry.target || 'both';
          const pSpeech = String(entry.public_speech ?? '');
          const sProps = normalizeProps(entry.shown_props);
          const payload = canonicalCuePayload({ publicSpeech: pSpeech, shownProps: sProps });
          const cue = { source: 'cue_file', cue_turn: castTurn, public_speech: pSpeech, shown_props: sProps, payload, sha256: sha256Hex(payload) };
          if (target === 'both') {
            cueQueue[activeSeat].push({ ...cue, heard_earlier: false });
            cueQueue[otherSeat].push({ ...cue, heard_earlier: true });
          } else {
            enqueueCue(target, cue);
          }
        }
      } else {
        const dirCue = await invokeSeat('director', castTurn, {
          scene_id: opts.sceneId,
          seat: 'director',
          turn: castTurn,
          next_seat: activeSeat,
          session_id: seatMeta.director.session_id,
          relay: pendingRelay
            ? {
                from_seat: pendingRelay.fromSeat,
                public_speech: pendingRelay.publicSpeech,
                shown_props: pendingRelay.shownProps,
                payload: pendingRelay.sentPayload,
                sha256: pendingRelay.sentHash,
              }
            : null,
        });
        if (dirCue.aborted) break;
        if (dirCue.closeSession) {
          closed = true;
          break;
        }
        if (dirCue.publicSpeech || dirCue.shownProps.length > 0) {
          const target = dirCue.dramatic?.target || 'both';
          const cue = { source: 'director', cue_turn: castTurn, public_speech: dirCue.publicSpeech, shown_props: dirCue.shownProps, payload: dirCue.outPayload, sha256: dirCue.outHash };
          if (target === 'both') {
            cueQueue[activeSeat].push({ ...cue, heard_earlier: false });
            cueQueue[otherSeat].push({ ...cue, heard_earlier: true });
          } else {
            enqueueCue(target, cue);
          }
        }
      }

      const deliveredCues = cueQueue[activeSeat].splice(0);
      const incoming = {
        scene_id: opts.sceneId,
        seat: activeSeat,
        turn: castTurn,
        session_id: seatMeta[activeSeat].session_id,
        opening: !openingSent[activeSeat] ? openingObj : null,
        cues: deliveredCues,
        relay: pendingRelay
          ? {
              from_seat: pendingRelay.fromSeat,
              public_speech: pendingRelay.publicSpeech,
              shown_props: pendingRelay.shownProps,
              payload: pendingRelay.sentPayload,
              sha256: pendingRelay.sentHash,
            }
          : null,
        ...(opts.closeMode === 'both' ? { other_would_end: pendingRelay?.wouldEnd === true } : {}),
      };
      openingSent[activeSeat] = true;

      const res = await invokeSeat(activeSeat, castTurn, incoming);
      if (res.aborted) break;
      if (res.closeSession && (opts.closeMode === 'one' || pendingRelay?.wouldEnd) && castTurn >= opts.minTurns) {
        closed = true;
        break;
      }

      pendingRelay = {
        wouldEnd: res.closeSession,
        fromSeat: activeSeat,
        publicSpeech: res.publicSpeech,
        shownProps: res.shownProps,
        sentPayload: res.outPayload,
        sentHash: res.outHash,
      };

      if (castTurn === opts.maxTurns) {
        turnLimitReached = true;
      }
    }
  } catch (err) {
    clean();
    throw err;
  }

  const undeliveredCues = ['performer-a', 'performer-b']
    .flatMap(seat =>
      cueQueue[seat].map(c => ({
        seat,
        source: c.source,
        cue_turn: c.cue_turn,
        public_speech: c.public_speech,
        shown_props: c.shown_props,
        sha256: c.sha256,
        heard_earlier: c.heard_earlier,
      })),
    )
    .sort((a, b) => a.cue_turn - b.cue_turn || (a.seat < b.seat ? -1 : a.seat > b.seat ? 1 : 0));

  const countsAsItStands = timedOut || turnLimitReached;
  const log = {
    schema: 'khai-scene-run@3',
    scene_id: opts.sceneId,
    adapter: opts.adapter,
    director_mode: cueData ? 'cue-file' : 'per-turn',
    cue_file_sha256: cueData ? cueData.sha256 : null,
    started_at: startedAt,
    ended_at: new Date().toISOString(),
    node_version: process.version,
    platform: process.platform,
    expected_model: opts.expectedModel,
    expected_program_version: opts.expectedProgramVersion,
    scene_timeout_minutes: opts.sceneTimeoutMinutes,
    max_turns: opts.maxTurns,
    cast_turns_completed: turns.filter(t => t.seat !== 'director' && !t.timed_out && !t.process_error && !t.invalid_envelope).length,
    closed_by_seat: closed,
    timed_out: timedOut,
    close_mode: opts.closeMode,
    min_turns: opts.minTurns,
    turn_limit_reached: turnLimitReached,
    counts_as_it_stands: countsAsItStands,
    harness_faults: faults,
    undelivered_cues: undeliveredCues,
    seats: seatMeta,
    turns,
  };

  const logPath = join(opts.outDir, 'scene-run.json');
  writeFileSync(logPath, JSON.stringify(log, null, 2) + '\n', 'utf8');
  const sceneFaults = [...faults];
  if (opts.lastQuestion && sceneFaults.length === 0 && !timedOut) {
    const before = turns.length;
    let failed = null;
    try {
      await invokeSeat('performer-a', opts.maxTurns + 1, { scene_id: opts.sceneId, seat: 'performer-a', scene_over: true, question: opts.lastQuestion });
    } catch (err) {
      failed = err.message;
    }
    writeFileSync(join(opts.outDir, 'last-question.json'), JSON.stringify({ question: opts.lastQuestion, answer: turns[before]?.raw_public ?? null, faults: faults.slice(sceneFaults.length), failed, record: turns[before] ?? null }, null, 2) + '\n', 'utf8');
  }
  clean();
  console.log(
    JSON.stringify({
      ok: sceneFaults.length === 0,
      log: logPath,
      faults: sceneFaults.map(f => f.code),
      timed_out: timedOut,
      turn_limit_reached: turnLimitReached,
    }),
  );
  process.exit(sceneFaults.length === 0 ? 0 : 1);
}

run().catch(err => {
  console.error(err.message);
  process.exit(2);
});
