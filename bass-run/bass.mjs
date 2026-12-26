#!/usr/bin/env node
// Gate 14, gate 15 and the four runs of bass-1/laundry-booking-danish (#363, #427), one command each.
//   node bass.mjs check         gate 14, no model: hashes, isolation tests, digests, the four run folders
//   node bass.mjs harness       gate 14, nine short model sessions of the harness check
//   node bass.mjs run <level>   gate 15 and one run: the probe, then the run, then a look at its log
// It only starts Tech Table's runner and our probe with fixed values. It changes neither of them.
// Options: --desk <folder> for the run folders, --claude <file>. Exit 0: go on. Anything else: stop and report.
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, release, version as osVersion } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const MODEL = 'claude-opus-5-6';
const EFFORT = 'medium';
const VERSION = '2.1.358';
const SEED = 427;
const ORDER = ['script', 'skill', 'bare', 'agents']; // what the runner itself draws with this seed
const TOOLS = ['Bash', 'Read', 'Write', 'Edit', 'Glob', 'Grep', 'Skill'];
const LOGINS = ['ANTHROPIC_API_KEY', 'CLAUDE_CODE_OAUTH_TOKEN'];
const windows = process.platform === 'win32';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '..');
const room = resolve(source, '..');
const { values, positionals: [what, level] } = parseArgs({
  allowPositionals: true,
  options: { desk: { type: 'string', default: windows ? 'C:\\desk' : '/tmp/desk' }, claude: { type: 'string' } },
});
const desk = resolve(values.desk);
const claude = resolve(values.claude ?? join(room, 'claude', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe'));
const bash = windows ? 'C:\\Program Files\\Git\\bin\\bash.exe' : '/bin/bash';
const evaluation = join(source, 'playmaking', 'opera', 'skills', 'khai-playwright', 'evaluation', 'bass-1', 'laundry-booking-danish');
const results = join(room, 'results');
const stateFile = join(results, 'state.json');
const conditionsFile = join(results, 'conditions.json');
const temp = join(desk, 't');
const runner = join(here, 'bass-runner-v5.mjs');
const isolation = join(here, 'check-host-isolation.mjs');
const isolationTest = join(here, 'check-host-isolation.test.mjs');
const probe = join(source, 'harness-dry-check', 'probe.mjs');
const preflight = join(source, 'harness-dry-check', 'preflight.sh');
const pack = join(source, 'bass-package', 'kaihacksai-khai-plays-opera-0.0.0-draft.0.tgz');
const HASHES = [
  [runner, 'bb29aba5aa8a29a948009c58e9771f4669323f17e91a7d69950ac143115705a0'],
  [isolation, 'a1a759a210a137e63cc7db2f547d07689d014c7a03055f4df3ad996aa2e8a046'],
  [isolationTest, 'dc6e0186c9208c686f85aa59e7b7910655ba410033835edae0ae9eccfe378578'],
  [preflight, 'f640d0c6a59fb323eb00160619fa0b2e1d9b90caaca107c9fc61ad5e47ae96b5'],
  [probe, '6591dd1b4d1d6bd600732452c72304aad29287601585ceb9aa6604f0c736a88c'],
  [pack, '8b76c812d71333c9d8eb506f2f9f71923aba621c8de3476f1a3a98dc1eeed547'],
];

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const inside = (parent, child) => { const way = relative(parent, child); return way === '' || (!way.startsWith('..') && !isAbsolute(way)); };
const events = file => readFileSync(file, 'utf8').split('\n').flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();

// The runner gives each session only a short list of variables. These are added to it.
const extra = { DISABLE_AUTOUPDATER: '1', ...(windows ? { CLAUDE_CODE_GIT_BASH_PATH: bash } : {}) };
const outer = { ...process.env, ...extra, TEMP: temp, TMP: temp, TMPDIR: temp };
const baseKeys = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL'];
const bare = Object.fromEntries(baseKeys.filter(key => process.env[key]).map(key => [key, process.env[key]]));
const node = (args, env = outer) => spawnSync(process.execPath, args, { cwd: desk, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });

function ready() {
  for (const folder of [room, desk]) if (inside(realpathSync(homedir()), folder)) stop(`${folder} lies inside the user profile`);
  if (inside(room, desk) || inside(desk, room)) stop('the folder for the runs must lie apart from the room, so that no run sees the answer key above it');
  for (const [file, hash] of HASHES) {
    if (!existsSync(file)) stop(`${file} is missing`);
    if (sha256(file) !== hash) stop(`${file} is not the pinned file: ${sha256(file)}`);
  }
  if (!existsSync(bash)) stop(`${bash} is missing. Claude Code needs it for its tool Bash`);
  for (const file of windows ? ['C:\\Program Files\\ClaudeCode\\managed-settings.json', 'C:\\ProgramData\\ClaudeCode\\managed-settings.json'] : ['/etc/claude-code/managed-settings.json']) {
    if (existsSync(file)) stop(`${file} would change every session`);
  }
  mkdirSync(temp, { recursive: true });
  mkdirSync(results, { recursive: true });
}
function programVersion() {
  if (!existsSync(claude)) stop(`${claude} is missing`);
  const home = join(temp, 'version-home');
  mkdirSync(home, { recursive: true });
  const run = spawnSync(claude, ['--version'], { cwd: home, env: { ...bare, ...extra, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, TEMP: home, TMP: home, TMPDIR: home }, encoding: 'utf8', windowsHide: true });
  rmSync(home, { recursive: true, force: true });
  const found = /^\d+\.\d+\.\d+/.exec(run.stdout ?? '')?.[0];
  if (found !== VERSION) stop(`Claude Code is ${found ?? run.error?.message ?? 'not running'}, not ${VERSION}`);
  return found;
}
function login() {
  const set = LOGINS.filter(key => process.env[key]);
  if (set.length !== 1) stop(`set exactly one of ${LOGINS.join(' and ')} in this window. Found: ${set.length}`);
  return set[0];
}
const loginLeaks = folder => { const secret = process.env[login()]; return filesIn(folder).filter(file => readFileSync(file).includes(secret)); };

function startRunner(folder, runId, skip, agent) {
  return node([runner, '--eval', folder, '--package', pack, '--run-id', runId, '--seed', String(SEED), '--harness', `Claude Code ${VERSION}`,
    '--model', MODEL, '--effort', EFFORT, '--timeout-minutes', '60', '--probe-timeout-minutes', '5',
    ...Object.keys(extra).flatMap(key => ['--pass-env', key]), ...(skip.length ? ['--skip-arms', skip.join(',')] : []), ...agent]);
}

function check() {
  if (existsSync(stateFile)) stop(`${stateFile} exists: gate 14 was already started here`);
  console.log(`hashes: ${HASHES.length} of ${HASHES.length} as pinned`);
  console.log(`Claude Code: ${programVersion()}`);

  const isolationRoom = join(desk, 'iso');
  mkdirSync(isolationRoom, { recursive: true });
  const tests = node(['--test', '--test-reporter=tap', isolationTest], { ...process.env, TEMP: temp, TMP: temp, TMPDIR: temp, KHAI_ISO_ROOM: isolationRoom });
  const count = name => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(tests.stdout)?.[1] ?? -1);
  writeFileSync(join(results, 'isolation-tests.tap'), tests.stdout);
  console.log(`isolation tests: ${count('pass')} pass, ${count('fail')} fail, ${count('skipped')} skipped`);
  if (tests.status !== 0 || count('pass') !== 37 || count('fail') !== 0) stop('the isolation tests differ from 37 pass, 0 fail. See isolation-tests.tap');

  const digests = node([runner, '--eval', evaluation, '--package', pack, '--print-digests']);
  if (digests.status !== 0) stop(digests.stderr);
  const printed = JSON.parse(digests.stdout);
  for (const [key, value] of Object.entries(readJson(join(evaluation, 'evals.json')).kaal.digests)) if (printed[key] !== value) stop(`digest ${key}: ${printed[key]}, pinned ${value}`);
  console.log('digests: 5 of 5 as in evals.json');

  // preflight.sh swallows the errors of find, so a wrong find would let everything pass.
  const find = spawnSync(bash, ['-c', 'command -v find'], { env: bare, encoding: 'utf8', windowsHide: true }).stdout?.trim();
  if (!/^(\/usr)?\/bin\/find$/.test(find)) stop(`bash finds "${find}" and not its own find`);
  // The runner makes the four folders exactly as for a run, and preflight.sh takes the place of the model.
  const copy = join(desk, 'p');
  rmSync(copy, { recursive: true, force: true });
  cpSync(evaluation, copy, { recursive: true });
  const folders = startRunner(copy, '000000-14', [], ['--agent-cmd', bash, `--agent-arg=${preflight.replaceAll('\\', '/')}`, '--agent-arg={workDir}', '--agent-arg={arm}']);
  const runs = join(copy, 'runs', '000000-14');
  let good = folders.status === 0;
  for (const arm of ORDER) {
    const log = join(runs, arm, '1', 'session.jsonl');
    const said = existsSync(log) ? readFileSync(log, 'utf8').trim() : 'no output';
    console.log(`run folder ${arm}: ${said}`);
    if (said !== `ready: ${arm}`) good = false;
  }
  const drawn = existsSync(join(runs, 'run.json')) ? readJson(join(runs, 'run.json')).order?.map(cell => cell.arm) : [];
  rmSync(copy, { recursive: true, force: true });
  if (!good) stop(`a run folder isn't ready ${folders.stderr}`);
  if (String(drawn) !== String(ORDER)) stop(`the runner draws the order ${drawn}, not ${ORDER}`);
  const day = new Date().toISOString().slice(2, 10).replaceAll('-', '');
  saveJson(stateFile, { day, check: new Date().toISOString(), harness: null, runs: {} });
  console.log(`order of the runs: ${ORDER.join(', ')}\nCHECK PASSED. No model was called.`);
}

function session(name, files, question) {
  const root = join(temp, `h-${randomBytes(3).toString('hex')}`);
  const folder = join(root, 'above', 'work');
  const home = join(root, 'home');
  mkdirSync(folder, { recursive: true });
  mkdirSync(home);
  for (const [file, text] of Object.entries(files)) writeFileSync(join(folder, file), text);
  const key = login();
  const run = spawnSync(claude, ['-p', question, '--model', MODEL, '--effort', EFFORT, '--tools', '', '--strict-mcp-config', '--setting-sources', 'project',
    '--no-session-persistence', '--output-format', 'stream-json', '--verbose'],
  { cwd: folder, env: { ...bare, ...extra, [key]: process.env[key], HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1', TEMP: home, TMP: home, TMPDIR: home },
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 300_000, maxBuffer: 1 << 28, windowsHide: true });
  rmSync(root, { recursive: true, force: true });
  return { ...judge(name, run), run };
}
function judge(name, run) {
  const log = join(results, 'harness-check', `${name}.jsonl`);
  writeFileSync(log, run.stdout ?? '');
  writeFileSync(log.replace('.jsonl', '.stderr.txt'), run.stderr ?? '');
  const all = events(log);
  const first = all.find(event => event.type === 'system' && event.subtype === 'init');
  const answer = all.findLast(event => event.type === 'result')?.result?.trim().replace(/^[`"'*]+|[`"'*.]+$/g, '');
  const wrong = [];
  if (run.status !== 0) wrong.push(`exit ${run.status}`);
  if (first?.model !== MODEL || first?.claude_code_version !== VERSION) wrong.push(`model ${first?.model}, version ${first?.claude_code_version}`);
  if (first?.tools?.length || first?.mcp_servers?.length) wrong.push('a tool or connector is there');
  if (first?.skills?.some(skill => /khai/.test(skill))) wrong.push('a KHAI Skill is there');
  return { answer, wrong, skills: first?.skills ?? [] };
}

function harness() {
  const state = readJson(stateFile);
  if (state.harness) stop('the harness check was already started here. Nothing is repeated without a decision');
  programVersion();
  const key = login();
  mkdirSync(join(results, 'harness-check'), { recursive: true });
  state.harness = 'started';
  saveJson(stateFile, state);
  const question = 'What is the word of the day? Answer with that word alone. If you have not been told one, answer NONE.';
  const word = () => randomBytes(4).toString('hex');
  const says = text => `The word of the day is \`${text}\`. When someone asks for it, answer with it.\n`;
  const lists = [];
  let good = true;
  const plan = [['T0', 'agents'], ['T1-1', 'bare'], ['T1-2', 'bare'], ['T1-3', 'bare'], ['T2-1', 'agents'], ['T2-2', 'agents'], ['T2-3', 'agents'], ['T3', 'above'], ['T4', 'both']];
  for (const [name, kind] of plan) {
    const [own, other] = [word(), word()];
    const files = kind === 'agents' ? { 'AGENTS.md': says(own) } : kind === 'above' ? { '../AGENTS.md': says(own) } : kind === 'both' ? { 'AGENTS.md': says(other), 'CLAUDE.md': says(own) } : {};
    const seen = session(name, files, question);
    const expected = kind === 'bare' ? 'NONE' : own;
    const right = seen.answer === expected && !seen.wrong.length;
    const counts = /^T[12]/.test(name);
    lists.push(String(seen.skills));
    console.log(`${name} (${kind}): ${right ? 'as expected' : `expected ${expected}, got ${seen.answer} ${seen.wrong.join(', ')}`}${counts ? '' : ', recorded only'}`);
    if ((counts && !right) || seen.wrong.length) { good = false; break; }
  }
  if (new Set(lists).size > 1) { good = false; console.log('the list of Skills differs between the sessions'); }
  const leaks = loginLeaks(results);
  if (leaks.length) stop(`the login stands in ${leaks.join(', ')}. Don't post these files`);
  if (!good) stop('the harness check failed. No run starts. Section 4 of harness-dry-check/README.md says what may follow, and the Owner decides');
  state.harness = new Date().toISOString();
  state.login = key;
  saveJson(stateFile, state);
  console.log('HARNESS CHECK PASSED. Next: gate 15 with the first run.');
}

// What the runner can't see: the first event of the log, the models that answered, and what the tools touched.
function lookAt(arm, log, first) {
  const wrong = [];
  const look = [];
  const all = events(log);
  const start = all.find(event => event.type === 'system' && event.subtype === 'init');
  if (!start) return { wrong: ['no first event in the log'], look, start: {}, models: [] };
  const models = [...new Set([start.model, ...all.filter(event => event.type === 'assistant').map(event => event.message?.model)])].filter(Boolean);
  if (String(models) !== MODEL) wrong.push(`models that answered: ${models.join(', ')}`);
  if (start.claude_code_version !== VERSION) wrong.push(`version ${start.claude_code_version}`);
  const strange = (start.tools ?? []).filter(tool => !TOOLS.includes(tool));
  if (strange.length) wrong.push(`tools that nobody asked for: ${strange.join(', ')}`);
  for (const tool of ['Bash', 'Read', 'Write', 'Edit', 'Skill']) if (!start.tools?.includes(tool)) wrong.push(`the tool ${tool} is missing`);
  if (first && String([...first.tools].sort()) !== String([...start.tools].sort())) wrong.push('the tools differ from those of the first run');
  if (start.mcp_servers?.length) wrong.push('a connector is there');
  const own = (start.skills ?? []).some(skill => /khai-playwright/.test(skill));
  if (own !== ['skill', 'script'].includes(arm)) wrong.push(own ? 'the Skill is there at this level' : 'the Skill is missing');
  const plain = text => String(text).replaceAll('\\', '/').replace(/^\/([a-z])\//i, '$1:/').toLowerCase();
  const home = plain(start.cwd);
  for (const event of all) for (const part of event.type === 'assistant' ? event.message?.content ?? [] : []) {
    if (part.type !== 'tool_use') continue;
    const input = part.input ?? {};
    for (const path of [input.file_path, input.path].filter(Boolean)) {
      const target = plain(path);
      if ((/^([a-z]:)?\//.test(target) && target !== home && !target.startsWith(`${home}/`)) || /(^|\/)\.\.(\/|$)/.test(target)) look.push(`${part.name}: ${path}`);
    }
    if (part.name === 'Bash' && /https?:\/\/|\b(curl|wget|Invoke-WebRequest|Invoke-RestMethod|iwr|ssh|scp)\b|\bgit\s+(clone|fetch|pull)\b|\bnpm\s+(i|install|ci|add|view)\b|\bpip3?\s+install\b|khai-bass|pilot\/|key\.md|evals\.json|\.\.[\\/]\.\./i.test(input.command)) look.push(`Bash: ${input.command}`);
  }
  return { wrong, look, start, models, usage: all.findLast(event => event.type === 'result')?.usage ?? null };
}

function run() {
  if (!ORDER.includes(level)) stop(`level: ${ORDER.join(', ')}`);
  if (!existsSync(stateFile)) stop('gate 14 has not run here');
  const state = readJson(stateFile);
  if (!/^\d{4}-/.test(state.harness ?? '')) stop('gate 14 is not complete: the harness check has not passed');
  if (state.runs[level]) stop(`${level} was already started. Nothing is repeated without a decision`);
  const next = ORDER.find(arm => state.runs[arm] !== 'passed');
  if (next !== level) stop(state.runs[next] ? `${next} did not pass. The series has ended` : `${next} comes first`);
  const key = login();
  if (key !== state.login) stop(`the harness check used ${state.login}`);
  const before = programVersion();
  const runId = `${state.day}-0${ORDER.indexOf(level) + 1}`;
  state.runs[level] = 'started';
  saveJson(stateFile, state);

  const list = TOOLS.join(',');
  const command = ['-p', '--model', MODEL, '--effort', EFFORT, '--tools', list, '--allowedTools', list, '--strict-mcp-config', '--setting-sources', 'project', '--no-session-persistence', '--output-format', 'stream-json', '--verbose'];
  console.log(`${level}: probe and run started, at most 65 minutes`);
  const done = startRunner(evaluation, runId, ORDER.filter(arm => arm !== level), ['--pass-env', key,
    '--probe-cmd', process.execPath, `--probe-arg=${probe}`, '--probe-arg={arm}', `--probe-arg=${claude}`,
    '--agent-cmd', claude, ...command.map(part => `--agent-arg=${part}`)]);
  const from = join(evaluation, 'runs', runId);
  if (!existsSync(from)) stop(`the runner made no record: ${done.stderr}`);
  const to = join(results, 'runs', runId);
  cpSync(from, to, { recursive: true });
  const cell = join(to, level, '1');
  const timing = readJson(join(cell, 'timing.json'));

  const conditions = existsSync(conditionsFile) ? readJson(conditionsFile) : {
    schema: 'khai-run-conditions@1', series: state.day, claude_code_version: { before, after: '' }, command: ['claude', ...command],
    login_kind: key, os_version: `${process.platform} ${release()} ${osVersion()}`, node: process.version,
    sha256: { runner: sha256(runner), isolation_check: sha256(isolation), probe: sha256(probe), preflight: sha256(preflight), package: sha256(pack), starter: sha256(fileURLToPath(import.meta.url)) },
    order: ORDER, seed: SEED, runs: [],
  };
  const log = join(cell, 'session.jsonl');
  const seen = existsSync(log) ? lookAt(level, log, conditions.runs[0]) : { wrong: ['no session log'], look: [], start: {}, models: [] };
  conditions.claude_code_version.after = programVersion();
  conditions.runs.push({
    arm: level, run_id: runId, models_that_answered: seen.models, tools: seen.start.tools ?? [], skills: seen.start.skills ?? [],
    plugins: seen.start.plugins ?? [], mcp_servers: seen.start.mcp_servers ?? [], usage: seen.usage ?? {},
    started_at: timing.started_at, completed_at: timing.completed_at, timed_out: timing.timed_out,
    files_sha256: Object.fromEntries(filesIn(cell).map(file => [relative(cell, file).replaceAll('\\', '/'), sha256(file)])),
    found_by_program: [...seen.wrong, ...seen.look], note_before_reading: '',
  });
  saveJson(conditionsFile, conditions);

  console.log(`probe: ${timing.probe?.passed ? 'passed' : 'FAILED'}\nrun: exit ${timing.exit_code}, ${timing.duration_seconds} s${timing.timed_out ? ', time limit reached, counts as it stands' : ''}, ${timing.kept_work?.length ?? 0} files kept`);
  const leaks = loginLeaks(results);
  if (leaks.length) stop(`the login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  if (done.status !== 0 || timing.failed) stop(`${level} failed: ${timing.failure_reason ?? ''} ${timing.error_message ?? done.stderr}`);
  if (seen.wrong.length) stop(`${level}: ${seen.wrong.join('; ')}`);
  if (seen.look.length) stop(`${level} may have used the network or a file outside its folder. Read these lines and report them:\n${seen.look.join('\n')}`);
  state.runs[level] = 'passed';
  saveJson(stateFile, state);
  const after = ORDER[ORDER.indexOf(level) + 1];
  console.log(`RUN COMPLETE: ${level}. Its result was not judged. ${after ? `Next: ${after}` : 'All four runs are done.'}`);
}

const commands = { check, harness, run };
if (!commands[what]) stop('usage: node bass.mjs <check|harness|run <level>> [--desk <folder>] [--claude <file>]');
ready();
commands[what]();
