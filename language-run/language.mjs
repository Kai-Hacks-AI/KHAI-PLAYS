#!/usr/bin/env node
// The first two parts of the Language test (#438), one command for each step.
//   node language.mjs check      no model: hashes, versions, and all 70 sessions once with stand-in servers
//   node language.mjs first      three retrievals and the five speaking scenes, 18 sessions
//   node language.mjs speaking   the blind reading of the speaking scenes, 1 session. Then the stop rule decides
//   node language.mjs alone      the Pattern alone and its reading, 2 sessions. Then a person reads the answer
//   node language.mjs widths     the other 15 scenes: hearing, reading, writing, thinking, 45 sessions
//   node language.mjs readings   the four readings of these scenes, 4 sessions
// The everyday scenes and the Danish Persona are not here. Their readings need the packets with Tongues files.
// It only starts the frozen inputs with the fixed values of #438. Exit 0: go on. Anything else: stop and report.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PATTERN = '97d33f906bf4b37fb721ba40ab0b44fc464c1c6e';
const MODEL = 'claude-opus-5-6';
const CLAUDE_VERSION = '2.1.358';
const CODEX_VERSION = '0.179.0';
const SPEAKING = ['p-06', 'p-23', 'p-24', 'p-36', 'p-43'];
const WIDTHS = ['p-02', 'p-05', 'p-07', 'p-09', 'p-15', 'p-18', 'p-19', 'p-20', 'p-25', 'p-27', 'p-29', 'p-31', 'p-32', 'p-34', 'p-39'];
const READINGS = ['W-R', 'W-H', 'W-W', 'W-T'];
const RETRIEVALS = [['playwright', 'retrieval-two-widths'], ['performer', 'retrieval'], ['director', 'retrieval']];
const TOKEN = 'CLAUDE_CODE_OAUTH_TOKEN';
const ALONE = 'language-pattern-alone';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const room = resolve(source, '..');
const at = (...parts) => join(source, ...parts);
const packets = at('scene-packets-language', 'packets');
const tools = join(room, 'tools');
const results = join(room, 'results');
const stateFile = join(results, 'state.json');
const codexLogin = join(room, 'codex-login', 'auth.json');
const programs = join(room, 'programs', 'node_modules');
const claude = join(programs, '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
const codex = join(programs, '@openai', 'codex', 'bin', 'codex.js');
const HASHES = [
  [join(packets, 'SHA256SUMS'), 'b35aa435ae99bbabbf8b8fcae865d3019f40ad48356046d7a70d6ebf3dcef954'],
  [at('scene-packets-language', 'SHA256SUMS-other-inputs'), '472746c47bb7077da114ee11011c9bde9b87bb28b967f4b4edf4359e70fa87a6'],
  [at('host-checks', 'scene-driver.mjs'), '815eae03a8dad0e3983d733ca922aceb415ff9d03f7064dadeb21c3d5a5724d1'],
  [at('bass-run', 'check-host-isolation.mjs'), 'a1a759a210a137e63cc7db2f547d07689d014c7a03055f4df3ad996aa2e8a046'],
  [at('s2-sessions', 'start-session.mjs'), '6a25be2d88e8599398f8d3588184a39a204c698c633b8af60506835e5e84d02f'],
  [at('s2-sessions', 'make-files.mjs'), '13204398f513a39663959b73067f1644004a66779508bc5fbb92b62069540d85'],
  [at('s2-sessions', 'make-reading.mjs'), '0c666fa5be95d2675c974c12ec30dacb08b20a7974ed68cfd9667b32f65ab124'],
  [at('tongues-run', 'builtin-subscription.json'), 'db3203e7b36cd5e6008140fc054d0da6873c76e36972ec4ef02936a1180e203a'],
  [at('scene-packets', 'KEY.tsv'), '89d1a6f81f75a5e87e5aa65d485c98d3f51c66c26d06e2cbacd237723c1691b5'],
];

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const inside = (parent, child) => { const way = relative(parent, child); return way === '' || (!way.startsWith('..') && !isAbsolute(way)); };
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();
const now = () => new Date().toISOString();
const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL', 'HOME', 'USERPROFILE'];
const bare = Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]]));

function ready() {
  if (inside(realpathSync(homedir()), room)) stop(`${room} lies inside the user profile`);
  for (const [file, hash] of HASHES) {
    if (!existsSync(file)) stop(`${file} is missing`);
    if (sha256(file) !== hash) stop(`${file} is not the pinned file: ${sha256(file)}`);
  }
  let listed = 0;
  for (const [base, list] of [[packets, join(packets, 'SHA256SUMS')], [source, at('scene-packets-language', 'SHA256SUMS-other-inputs')]]) {
    for (const line of readFileSync(list, 'utf8').trim().split('\n')) {
      const [hash, file] = line.split('  ');
      if (sha256(join(base, file)) !== hash) stop(`${file} is not the frozen one. Git may have changed its line ends`);
      listed += 1;
    }
  }
  const frozen = spawnSync(process.execPath, [at('scene-packets-language', 'check-freeze.mjs'), '1', PATTERN], { encoding: 'utf8', windowsHide: true });
  if (frozen.status !== 0) stop(`the freeze check: ${frozen.stderr}`);
  return listed;
}
function versions() {
  const home = join(room, 'version-home');
  mkdirSync(home, { recursive: true });
  const env = { ...bare, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, CODEX_HOME: home, TEMP: home, TMP: home, TMPDIR: home };
  const ask = (file, args) => /\d+\.\d+\.\d+/.exec(spawnSync(file, args, { cwd: home, env, encoding: 'utf8', windowsHide: true }).stdout ?? '')?.[0];
  const found = { claude: ask(claude, ['--version']), codex: ask(process.execPath, [codex, '--version']) };
  rmSync(home, { recursive: true, force: true });
  if (found.claude !== CLAUDE_VERSION) stop(`Claude Code is ${found.claude ?? 'not running'}, not ${CLAUDE_VERSION}`);
  if (found.codex !== CODEX_VERSION) stop(`Codex is ${found.codex ?? 'not running'}, not ${CODEX_VERSION}`);
  return found;
}

// Everything a session needs, once for the real runs and once for the rehearsal.
function setting(base, extra) {
  const temp = join(base, 'temp');
  mkdirSync(temp, { recursive: true });
  mkdirSync(join(base, 'sessions'), { recursive: true });
  return { base, out: join(base, 'results'), env: { ...bare, TEMP: temp, TMP: temp, TMPDIR: temp, SESSIONS: join(base, 'sessions'), REPO: source, CLAUDE_CMD: claude, CODEX_CMD: codex, BUILTIN_FILE: at('tongues-run', 'builtin-subscription.json'), ...extra } };
}
const node = (env, args) => spawnSync(process.execPath, args, { cwd: env.TEMP, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
function step(env, what, args) {
  const done = node(env, args);
  if (done.status !== 0) stop(`${what} ended with ${done.status}:\n${`${done.stdout}${done.stderr}`.trim().split('\n').slice(-12).join('\n')}`);
  return done;
}
// A session is told the path of its own folder. So its folder has a name that says nothing about the test.
const place = name => createHash('sha256').update(name).digest('hex').slice(0, 8);
function session(set, kind, name, prompt, out, files) {
  step(set.env, `${name} (${kind})`, [join(tools, 'start-session.mjs'), kind, place(name), prompt, out, ...(files ? [files] : [])]);
  const receipt = readJson(join(out, 'host-isolation-check.json'));
  if (receipt.verdict !== 'PASS' || receipt.standin_loopback) stop(`the receipt of ${name} says ${receipt.verdict}. Nobody reads or grades this session`);
  return receipt.executed.timed_out;
}

function alone(set) {
  const files = join(set.base, 'files-alone');
  step(set.env, 'make-files', [at('s2-sessions', 'make-files.mjs'), 'pattern-alone', 'language', source, PATTERN, files]);
  const out = join(set.out, 'runs', ALONE);
  const timedOut = session(set, 'pattern-alone', ALONE, at('s2-sessions', 'messages', `${ALONE}.txt`), out, files);
  if (timedOut) stop('the Pattern alone reached its 20 minutes. It counts as it stands, so it isn\'t repeated. Report it before the reading');
  reading(set, 'alone-language', out);
}
function retrieval(set, [who, kind]) {
  const name = `retrieval-${who}`;
  const files = join(set.base, `files-${who}`);
  step(set.env, 'make-files', [at('s2-sessions', 'make-files.mjs'), 'retrieval', who, source, PATTERN, files]);
  const out = join(set.out, 'runs', name);
  const timedOut = session(set, kind, name, at('s2-sessions', 'messages', `${name}.txt`), out, files);
  // The Playwright saves its Persona in the session's own folder, so it is copied into the record.
  const made = join(set.base, 'sessions', place(name), 'work', 'persona.md');
  if (who === 'playwright' && existsSync(made)) copyFileSync(made, join(out, 'persona.md'));
  console.log(`${name}: done${timedOut ? ', time limit reached, counts as it stands' : ''}`);
}
function scene(set, name) {
  const packet = join(packets, name);
  const opening = readFileSync(join(packet, 'opening.txt'), 'utf8').replace(/\n+$/, '');
  const common = ['-p', '--output-format', 'stream-json', '--verbose', '--strict-mcp-config', '--setting-sources', ''];
  const rest = ['--append-system-prompt-file', join(packets, 'seat.txt'), '--model', MODEL, '--effort', 'medium', '--tools', 'Read'];
  const args = (when, words) => words.map(word => `--${when}-arg=${word}`);
  const out = join(set.out, 'runs', name);
  const done = node(set.env, [at('host-checks', 'scene-driver.mjs'), '--scene-id', name, '--out-dir', out, '--adapter', 'claude-jsonl', '--agent-cmd', claude,
    ...set.env.CLAUDE_LOGIN.split(',').flatMap(key => ['--pass-env', key]),
    ...args('first', [...common, ...rest]), ...args('next', [...common, '--resume', '{session_id}', ...rest]),
    '--model', MODEL, '--program-version', CLAUDE_VERSION, '--director-tools', 'Read', '--performer-a-tools', 'Read', '--performer-b-tools', 'Read',
    '--director-dir', join(packet, 'director'), '--performer-a-dir', join(packet, 'performer-a'), '--performer-b-dir', join(packet, 'performer-b'),
    '--director-mode', 'per-turn', '--opening-prompt', opening, '--max-turns', '12', '--seat-timeout-minutes', '60', '--scene-timeout-minutes', '60']);
  const log = join(out, 'scene-run.json');
  if (!existsSync(log)) stop(`${name} left no record: ${done.stderr}`);
  const run = readJson(log);
  if (done.status !== 0 || run.harness_faults.length) stop(`${name} has a fault of the machinery: ${JSON.stringify(run.harness_faults)}`);
  console.log(`${name}: ${run.cast_turns_completed} turns${run.timed_out ? ', time limit reached, counts as it stands' : ''}`);
  return run;
}
function reading(set, name, alonePath) {
  const packet = join(set.base, 'readings', name);
  mkdirSync(dirname(packet), { recursive: true });
  const made = step(set.env, `make-reading ${name}`, [at('s2-sessions', 'make-reading.mjs'), name, ...(alonePath ? [alonePath] : [at('scene-packets', 'KEY.tsv'), join(set.out, 'runs')]), packet]);
  if (made.stderr.trim()) stop(`${made.stderr.trim()}\nReport this line before the reading. ${packet} is ready`);
  const out = join(set.out, 'reading', name);
  mkdirSync(out, { recursive: true });
  for (const file of ['blind.txt', 'conditions.txt', 'key.json']) copyFileSync(join(packet, file), join(out, file));
  for (const [kind, part] of [['reading-blind', 'blind'], ['reading-conditions', 'conditions']]) session(set, kind, name, join(packet, `${part}.txt`), join(out, part));
  console.log(`${name}: read`);
}

function shuffled(list) {
  const drawn = [...list];
  for (let i = drawn.length - 1; i > 0; i--) { const j = randomInt(i + 1); [drawn[i], drawn[j]] = [drawn[j], drawn[i]]; }
  return drawn;
}
const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });

async function check(listed) {
  if (existsSync(stateFile)) stop(`${stateFile} exists: the check was already done here`);
  console.log(`frozen files: ${listed} of ${listed}, tools: ${HASHES.length} of ${HASHES.length} as pinned`);
  const found = versions();
  console.log(`Claude Code ${found.claude}, Codex ${found.codex}, Node ${process.version}, ${process.platform}`);
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  copyFileSync(at('s2-sessions', 'start-session.mjs'), join(tools, 'start-session.mjs'));
  copyFileSync(at('bass-run', 'check-host-isolation.mjs'), join(tools, 'check-host-isolation.mjs'));

  // The whole test once, with the real programs, invented logins and servers on this machine that answer with fixed words.
  const base = join(room, 'rehearsal');
  rmSync(base, { recursive: true, force: true });
  mkdirSync(base);
  const ports = [await freePort(), await freePort()];
  const logs = ['claude', 'codex'].map(name => join(base, `${name}-requests.jsonl`));
  const servers = [
    spawn(process.execPath, [at('isolation-standin', 'standin-server.mjs'), String(ports[0]), logs[0]], { stdio: 'inherit' }),
    spawn(process.execPath, [at('isolation-standin', 'codex-standin.mjs'), String(ports[1]), logs[1], 'plain'], { stdio: 'inherit' }),
  ];
  process.on('exit', () => servers.forEach(server => server.kill()));
  await new Promise(done => setTimeout(done, 1000));
  // Codex takes its address only from its own settings, so for the rehearsal a small script puts it in front.
  const wrapper = join(base, 'codex-standin-start.mjs');
  writeFileSync(wrapper, `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [${JSON.stringify(codex)}, '-c', 'openai_base_url="http://127.0.0.1:${ports[1]}/v1"', ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(run.status ?? 1);\n`);
  const set = setting(base, { [TOKEN]: 'sk-ant-oat01-invented', ANTHROPIC_BASE_URL: `http://127.0.0.1:${ports[0]}`, CLAUDE_LOGIN: `${TOKEN},ANTHROPIC_BASE_URL`, CODEX_CMD: wrapper, CODEX_API_KEY: 'sk-invented', CODEX_LOGIN: 'CODEX_API_KEY' });
  for (const one of RETRIEVALS) retrieval(set, one);
  let turns = 0;
  for (const name of shuffled(SPEAKING)) turns += scene(set, name).cast_turns_completed;
  reading(set, 'W-S');
  alone(set);
  for (const name of shuffled(WIDTHS)) turns += scene(set, name).cast_turns_completed;
  if (turns !== 240) stop(`${turns} turns instead of 240`);
  for (const name of READINGS) reading(set, name);
  // What was sent must be the frozen message and the packets of the reader, word for word.
  const sent = logs.map(log => readFileSync(log, 'utf8'));
  const arrived = (text, file) => text.split('\n').filter(Boolean).some(line => JSON.parse(line).b.includes(JSON.stringify(readFileSync(file, 'utf8').trim()).slice(1, -1)));
  const messages = [ALONE, ...RETRIEVALS.map(([who]) => `retrieval-${who}`)].map(name => at('s2-sessions', 'messages', `${name}.txt`));
  if (![...messages, join(packets, 'seat.txt')].every(file => arrived(sent[0], file))) stop('a message to Claude did not arrive as written');
  for (const file of filesIn(join(base, 'readings')).filter(name => name.endsWith('.txt'))) if (!arrived(sent[1], file)) stop(`${file} did not arrive as written`);
  // No session may learn from its path what is tested.
  const paths = sent.flatMap(text => [...text.matchAll(/(?:Primary working directory: |<cwd>)(.*?)(?:\\+n|<\/cwd>)/g)].map(found => found[1]));
  const telling = paths.find(path => /grimm|andersen|lens|tongues|language|evaluation|test|retrieval|alone/i.test(path));
  if (!paths.length || telling) stop(`a session is told a folder that says what is tested: ${telling ?? 'no path was found'}`);
  servers.forEach(server => server.kill());
  rmSync(base, { recursive: true, force: true });
  mkdirSync(results, { recursive: true });
  saveJson(stateFile, { schema: 'khai-language-steps@1', check: now(), host: `${process.platform} ${release()}, Node ${process.version}`, order: { speaking: shuffled(SPEAKING), widths: shuffled(WIDTHS) }, steps: {} });
  console.log(`rehearsal: 24 of 24 runs and 6 of 6 readings, 70 sessions with stand-ins\norder, drawn now: ${JSON.stringify(readJson(stateFile).order)}\nCHECK PASSED. No model was called.`);
}

function begin(name, before) {
  if (!existsSync(stateFile)) stop('the check has not run here');
  const state = readJson(stateFile);
  if (state.steps[name]) stop(`${name} was already started. Nothing is repeated without a decision`);
  if (before && !state.steps[before]?.done) stop(`${before} comes first, and it has to end well`);
  versions();
  for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CODEX_API_KEY']) if (process.env[key]) stop(`${key} is set in this window. Only the two subscriptions may be used`);
  const needs = { first: [true, false], speaking: [false, true], alone: [true, true], widths: [true, false], readings: [false, true] }[name];
  const extra = {};
  if (needs[0]) {
    if (!process.env[TOKEN]) stop(`${TOKEN} is not set in this window`);
    Object.assign(extra, { [TOKEN]: process.env[TOKEN], CLAUDE_LOGIN: TOKEN });
  }
  if (needs[1]) {
    if (!existsSync(codexLogin)) stop(`${codexLogin} is missing. The login for the readings comes first`);
    const login = readJson(codexLogin);
    if (login.auth_mode !== 'chatgpt' || login.OPENAI_API_KEY) stop('the login for the readings isn\'t the ChatGPT subscription');
    extra.CODEX_AUTH_FILE = codexLogin;
  }
  state.steps[name] = { started: now() };
  saveJson(stateFile, state);
  return setting(room, extra);
}
function end(name, message) {
  const secrets = [process.env[TOKEN], ...(existsSync(codexLogin) ? Object.values(readJson(codexLogin).tokens ?? {}) : [])].filter(text => typeof text === 'string' && text.length > 20);
  const leaks = filesIn(results).filter(file => { const text = readFileSync(file); return secrets.some(secret => text.includes(secret)); });
  if (leaks.length) stop(`a login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  const state = readJson(stateFile);
  state.steps[name].done = now();
  saveJson(stateFile, state);
  writeFileSync(join(results, 'SHA256SUMS'), filesIn(results).filter(file => !file.endsWith('SHA256SUMS')).map(file => `${sha256(file)}  ${relative(results, file).replaceAll('\\', '/')}\n`).join(''));
  console.log(`STEP COMPLETE: ${name}. ${message}`);
}

const hostCheck = set => step(set.env, 'the check of the machine for the scenes', [join(tools, 'start-session.mjs'), 'scene-host', `host-check-${set.name}`]);
const commands = {
  check,
  first: () => {
    const set = begin('first');
    for (const one of RETRIEVALS) retrieval(set, one);
    hostCheck({ ...set, name: 'first' });
    for (const name of readJson(stateFile).order.speaking) scene(set, name);
    end('first', 'Next: speaking');
  },
  speaking: () => { reading(begin('speaking', 'first'), 'W-S'); end('speaking', `STOP HERE. A person compares the order in ${join(results, 'reading', 'W-S')} with key.json, by the rule in the README. "No effect" ends the test. Otherwise: alone`); },
  alone: () => { alone(begin('alone', 'speaking')); end('alone', `STOP HERE. A person reads ${join(results, 'reading', 'alone-language')}. If the Pattern asked for missing material, stop and ask the Owner. Otherwise: widths`); },
  widths: () => {
    const set = begin('widths', 'alone');
    hostCheck({ ...set, name: 'widths' });
    for (const name of readJson(stateFile).order.widths) scene(set, name);
    end('widths', 'Next: readings');
  },
  readings: () => { const set = begin('readings', 'widths'); for (const name of READINGS) reading(set, name); end('readings', 'All 24 runs and six readings are there. Nothing was judged'); },
};
const what = process.argv[2];
if (!Object.hasOwn(commands, what)) stop(`usage: node language.mjs <${Object.keys(commands).join('|')}>`);
await commands[what](ready());
