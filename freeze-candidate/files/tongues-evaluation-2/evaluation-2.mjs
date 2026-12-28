#!/usr/bin/env node
// Tongues evaluation-2 (#438), one command for each step. Nothing starts without the Owner's yes to the start request.
//   node evaluation-2.mjs check      no model: hashes, versions, and all 45 sessions once with stand-in servers
//   node evaluation-2.mjs reader     the reader's own test, 3 sessions. Then the program says whether the reader may go on
//   node evaluation-2.mjs scenes     the 18 runs, 36 sessions, in the order drawn by "check"
//   node evaluation-2.mjs readings   two readings of each scene, 6 sessions, and the count
//   node evaluation-2.mjs again <run or reading>   repeats one that failed technically, from the reserve: two runs and one reading
// After "again" the interrupted step goes on with the same command. Exit 0: go on. Anything else: stop and report.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FROZEN = '8231bda2b2cbae960f7b90e8f9302bd46de0f2011853f70c929800da43e1371b'; // the hash of SHA256SUMS in this folder
const MODEL = 'claude-opus-5-6';
const VERSIONS = { claude: '2.1.358', codex: '0.179.0' };
const TOKEN = 'CLAUDE_CODE_OAUTH_TOKEN';
const LANGUAGES = ['de', 'da', 'en'];
const RUNS = LANGUAGES.flatMap(language => ['0', 'S', 'B'].flatMap(version => ['1', '2'].map(run => `${language}-${version}-${run}`)));
const READINGS = LANGUAGES.flatMap(language => ['1', '2'].map(n => `${language}-reading-${n}`));
const RESERVE = { run: 2, reading: 1 };

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '..');
const room = resolve(source, '..');
const at = (...parts) => join(source, ...parts);
const own = (...parts) => join(here, ...parts);
const packets = own('packets');
const tools = join(room, 'tools');
const results = join(room, 'results');
const stateFile = join(results, 'state.json');
const codexLogin = join(room, 'codex-login', 'auth.json');
const programs = join(room, 'programs', 'node_modules');
const claude = join(programs, '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
const codex = join(programs, '@openai', 'codex', 'bin', 'codex.js');
const PINNED = [
  [at('bass-run', 'check-host-isolation.mjs'), 'a1a759a210a137e63cc7db2f547d07689d014c7a03055f4df3ad996aa2e8a046'],
  [at('s2-sessions', 'start-session.mjs'), '6a25be2d88e8599398f8d3588184a39a204c698c633b8af60506835e5e84d02f'],
  [at('tongues-run', 'builtin-subscription.json'), 'db3203e7b36cd5e6008140fc054d0da6873c76e36972ec4ef02936a1180e203a'],
];

class Stop extends Error {}
const stop = message => { throw new Stop(message); };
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
  for (const [file, hash] of [...PINNED, [own('SHA256SUMS'), FROZEN]]) {
    if (!existsSync(file)) stop(`${file} is missing`);
    if (sha256(file) !== hash) stop(`${file} is not the pinned file: ${sha256(file)}`);
  }
  const lines = readFileSync(own('SHA256SUMS'), 'utf8').trim().split('\n');
  for (const line of lines) {
    const [hash, file] = line.split('  ');
    if (!existsSync(own(file)) || sha256(own(file)) !== hash) stop(`${file} is not the frozen one. Git may have changed its line ends`);
  }
  const listed = new Set(lines.map(line => line.split('  ')[1]));
  for (const file of filesIn(packets)) if (!listed.has(relative(here, file).replaceAll('\\', '/'))) stop(`${file} is not on the list`);
  return lines.length;
}
function versions() {
  const home = join(room, 'version-home');
  mkdirSync(home, { recursive: true });
  const env = { ...bare, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, CODEX_HOME: home, TEMP: home, TMP: home, TMPDIR: home };
  const ask = (file, args) => /\d+\.\d+\.\d+/.exec(spawnSync(file, args, { cwd: home, env, encoding: 'utf8', windowsHide: true }).stdout ?? '')?.[0];
  const found = { claude: ask(claude, ['--version']), codex: ask(process.execPath, [codex, '--version']) };
  rmSync(home, { recursive: true, force: true });
  for (const [name, version] of Object.entries(VERSIONS)) if (found[name] !== version) stop(`${name} is ${found[name] ?? 'not running'}, not ${version}`);
  return found;
}

// Everything a session needs, once for the real test and once for the rehearsal.
function setting(base, extra) {
  for (const name of ['temp', 'sessions', 'private', 'results']) mkdirSync(join(base, name), { recursive: true });
  const temp = join(base, 'temp');
  return { out: join(base, 'results'), private: join(base, 'private'), env: { ...bare, TEMP: temp, TMP: temp, TMPDIR: temp, SESSIONS: join(base, 'sessions'), REPO: source, CLAUDE_CMD: claude, CODEX_CMD: codex, BUILTIN_FILE: at('tongues-run', 'builtin-subscription.json'), ...extra } };
}
const node = (env, args) => spawnSync(process.execPath, args, { cwd: env.TEMP, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
function step(env, what, args) {
  const done = node(env, args);
  if (done.status !== 0) stop(`${what} ended with ${done.status}:\n${`${done.stdout}${done.stderr}`.trim().split('\n').slice(-12).join('\n')}`);
  return done;
}
const hostCheck = (set, name) => step(set.env, 'the check of the machine for the scenes', [join(tools, 'start-session.mjs'), 'scene-host', name]);

let sessions = 0;
function scene(set, name) {
  const packet = join(packets, name.replace(/-\d$/, ''));
  const saved = join(set.private, 'openings');
  mkdirSync(saved, { recursive: true });
  // The opening goes to both performers from a file, because there is no Director.
  const opening = join(saved, `${name}.json`);
  saveJson(opening, { opening: { public_speech: readFileSync(join(packet, 'opening.txt'), 'utf8').trim(), shown_props: [] }, turns: {} });
  const common = ['-p', '--output-format', 'stream-json', '--verbose', '--strict-mcp-config', '--setting-sources', ''];
  const rest = ['--append-system-prompt-file', own('seat.txt'), '--model', MODEL, '--effort', 'medium', '--tools', 'Read'];
  const args = (when, words) => words.map(word => `--${when}-arg=${word}`);
  const out = join(set.out, 'runs', name);
  sessions += 2;
  const done = node(set.env, [own('scene-driver-2.mjs'), '--scene-id', 'scene', '--out-dir', out, '--adapter', 'claude-jsonl', '--agent-cmd', claude,
    ...set.env.CLAUDE_LOGIN.split(',').flatMap(key => ['--pass-env', key]),
    ...args('first', [...common, ...rest]), ...args('next', [...common, '--resume', '{session_id}', ...rest]),
    '--model', MODEL, '--program-version', VERSIONS.claude, '--performer-a-tools', 'Read', '--performer-b-tools', 'Read',
    '--performer-a-dir', join(packet, 'performer-a'), '--performer-b-dir', join(packet, 'performer-b'),
    '--cue-file', opening, '--close-mode', 'both', '--min-turns', '6', '--max-turns', '12', '--last-question', own('last-question.txt'),
    '--seat-timeout-minutes', '60', '--scene-timeout-minutes', '60']);
  const log = join(out, 'scene-run.json');
  if (!existsSync(log)) stop(`${name} left no record: ${done.stderr}`);
  const run = readJson(log);
  if (done.status !== 0 || run.harness_faults.length) stop(`${name} has a fault of the machinery: ${JSON.stringify(run.harness_faults)}`);
  // A performer in S or B who never opened the linked file played version 0.
  const linked = existsSync(join(packet, 'performer-a', 'patterns')) ? readdirSync(join(packet, 'performer-a', 'patterns', 'tongues', 'position')) : [];
  const unread = linked.filter(file => !run.seats['performer-a'].files_read.some(path => path.replaceAll('\\', '/').endsWith(`/${file}`)));
  console.log(`${name}: ${run.cast_turns_completed} contributions${run.timed_out ? ', time limit reached, counts as it stands' : ''}${unread.length ? `, NOT OPENED: ${unread.join(', ')}. Report this, it is no fault of the machinery` : ''}`);
}
// A session is told the path of its own folder. So its folder has a name that says nothing about the test.
const place = name => createHash('sha256').update(name).digest('hex').slice(0, 8);
function reading(set, name, args, suffix = '') {
  const out = join(set.out, 'reading', name);
  step(set.env, `make-reading ${name}`, [own('make-reading.mjs'), ...args, out]);
  sessions += 1;
  for (const [kind, part] of [['reading-blind', 'first'], ['reading-conditions', 'second']]) {
    step(set.env, `${name} (${part})`, [join(tools, 'start-session.mjs'), kind, place(`${name}${suffix}`), join(out, `${part}.txt`), join(out, part)]);
    const receipt = readJson(join(out, part, 'host-isolation-check.json'));
    if (receipt.verdict !== 'PASS' || receipt.standin_loopback) stop(`the receipt of ${name} says ${receipt.verdict}. Nobody uses this reading`);
  }
  console.log(`${name}: read`);
}
const readScene = (set, name, suffix) => { const [language, , n] = name.split('-'); reading(set, name, ['scene', language, n, join(set.out, 'runs')], suffix); };
function count(set, ...args) {
  const done = node(set.env, [own('count.mjs'), ...args]);
  if (done.status === 3) stop(`${done.stderr.trim()}\nA person looks at this answer. The reading isn't repeated`);
  if (![0, 1].includes(done.status)) stop(`the count ended with ${done.status}: ${done.stderr}`);
  return JSON.parse(done.stdout);
}
function readerTest(set, language, suffix) {
  const name = `test-${language}`;
  reading(set, name, ['test', language], suffix);
}
// One scene for the Owner to read: the first run of each version, shuffled. The key stays in "private" until the answer is there.
function forTheOwner(set, language) {
  const names = readJson(own('scenes', language, 'scene.json'));
  const opening = readFileSync(own('scenes', language, 'opening.txt'), 'utf8').trim();
  const order = shuffled(['0', 'S', 'B']);
  const text = order.map((version, i) => {
    const run = readJson(join(set.out, 'runs', `${language}-${version}-1`, 'scene-run.json'));
    const said = run.turns.map(turn => [`${turn.seat === 'performer-a' ? names.persona : names.partner}: ${turn.raw_public?.trim() || '[says nothing]'}`, ...(turn.shown_props ?? []).map(prop => `[Everyone can now see: ${prop.label}]\n${prop.content.trim()}`)].join('\n'));
    return `=== ${'PQR'[i]} ===\n\n[${opening}]\n\n${said.join('\n\n')}`;
  }).join('\n\n');
  writeFileSync(join(set.out, 'for-the-owner.txt'), readFileSync(own('owner-reading.txt'), 'utf8').replace('{{transcripts}}', () => text));
  const key = join(set.private, 'owner-key.json');
  // The random text keeps anyone from finding the key by trying the six orders against its hash.
  saveJson(key, { ...Object.fromEntries(order.map((version, i) => ['PQR'[i], `${language}-${version}-1`])), random: randomBytes(16).toString('hex') });
  writeFileSync(join(set.out, 'for-the-owner-key.sha256'), `${sha256(key)}  owner-key.json\n`);
}

function shuffled(list) {
  const drawn = [...list];
  for (let i = drawn.length - 1; i > 0; i--) { const j = randomInt(i + 1); [drawn[i], drawn[j]] = [drawn[j], drawn[i]]; }
  return drawn;
}
const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });

async function check(listed) {
  if (existsSync(stateFile)) stop(`${stateFile} exists: the check was already done here`);
  const found = versions();
  console.log(`frozen files: ${listed} of ${listed}, tools: ${PINNED.length} of ${PINNED.length} as pinned\nClaude Code ${found.claude}, Codex ${found.codex}, Node ${process.version}, ${process.platform}`);
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  copyFileSync(at('s2-sessions', 'start-session.mjs'), join(tools, 'start-session.mjs'));
  copyFileSync(at('bass-run', 'check-host-isolation.mjs'), join(tools, 'check-host-isolation.mjs'));

  // The whole test once, with the real programs, invented logins and servers on this machine that answer with fixed words.
  const trial = join(room, 'rehearsal');
  rmSync(trial, { recursive: true, force: true });
  mkdirSync(trial);
  const ports = [await freePort(), await freePort()];
  const logs = ['claude', 'codex'].map(name => join(trial, `${name}-requests.jsonl`));
  const servers = [
    spawn(process.execPath, [at('isolation-standin', 'standin-server.mjs'), String(ports[0]), logs[0]], { stdio: 'inherit' }),
    spawn(process.execPath, [own('standin-reader.mjs'), String(ports[1]), logs[1]], { stdio: 'inherit' }),
  ];
  process.on('exit', () => servers.forEach(server => server.kill()));
  await new Promise(done => setTimeout(done, 1000));
  // Codex takes its address only from its own settings, so for the rehearsal a small script puts it in front.
  const wrapper = join(trial, 'codex-standin-start.mjs');
  writeFileSync(wrapper, `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [${JSON.stringify(codex)}, '-c', 'openai_base_url="http://127.0.0.1:${ports[1]}/v1"', ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(run.status ?? 1);\n`);
  const set = setting(trial, { [TOKEN]: 'sk-ant-oat01-invented', ANTHROPIC_BASE_URL: `http://127.0.0.1:${ports[0]}`, CLAUDE_LOGIN: `${TOKEN},ANTHROPIC_BASE_URL`, CODEX_CMD: wrapper, CODEX_API_KEY: 'sk-invented', CODEX_LOGIN: 'CODEX_API_KEY' });
  for (const language of LANGUAGES) {
    readerTest(set, language);
    if (count(set, 'test', join(set.out, 'reading', `test-${language}`)).passed) stop('a reader that finds nothing passed its test');
  }
  hostCheck(set, 'host-check');
  for (const name of RUNS) scene(set, name);
  forTheOwner(set, 'de');
  for (const name of READINGS) readScene(set, name);
  const counted = count(set, 'scenes', sceneReadings(set));
  if (!counted.pattern.startsWith('Safe') || counted.runs.length !== 18) stop(`the count of empty readings says "${counted.pattern}" for ${counted.runs.length} runs`);
  if (sessions !== 45) stop(`${sessions} sessions instead of 45`);
  for (const name of RUNS) if (readJson(join(set.out, 'runs', name, 'scene-run.json')).cast_turns_completed !== 12 || !readJson(join(set.out, 'runs', name, 'last-question.json')).answer) stop(`${name} isn't complete`);
  // What was sent must be the frozen texts, word for word.
  const sent = logs.map(log => readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line).b));
  const arrived = (bodies, file) => bodies.some(body => body.includes(JSON.stringify(readFileSync(file, 'utf8').trim()).slice(1, -1)));
  if (!arrived(sent[0], own('seat.txt'))) stop('seat.txt did not arrive as written');
  for (const file of filesIn(join(set.out, 'reading')).filter(name => /[\\/](first|second)\.txt$/.test(name))) if (!arrived(sent[1], file)) stop(`${file} did not arrive as written`);
  // No session may learn from its path what is tested.
  const paths = sent.flat().flatMap(text => [...text.matchAll(/(?:Primary working directory: |<cwd>)(.*?)(?:\\+n|<\/cwd>)/g)].map(found => found[1]));
  const telling = paths.find(path => /grimm|andersen|lens|tongues|language|evaluation|test|retrieval|alone/i.test(path));
  if (!paths.length || telling) stop(`a session is told a folder that says what is tested: ${telling ?? 'no path was found'}`);
  servers.forEach(server => server.kill());
  rmSync(trial, { recursive: true, force: true });

  mkdirSync(results, { recursive: true });
  const state = { schema: 'khai-tongues-evaluation-2@1', check: now(), host: `${process.platform} ${release()}, Node ${process.version}`, order: shuffled(RUNS), owner_reads: LANGUAGES[randomInt(3)], without: [], steps: {}, done: {}, repeated: [] };
  saveJson(stateFile, state);
  console.log(`rehearsal: 45 of 45 sessions with stand-ins\norder of the 18 runs, drawn now: ${state.order.join(', ')}\nthe scene the Owner may read, drawn now: ${state.owner_reads}\nCHECK PASSED. No model was called.`);
}
// The count takes only the readings of the scenes, so they get a folder of links of their own in "private".
function sceneReadings(set) {
  const folder = join(set.private, 'counted');
  rmSync(folder, { recursive: true, force: true });
  for (const name of READINGS) {
    const from = join(set.out, 'reading', name);
    if (!existsSync(from)) continue;
    for (const part of ['', 'first', 'second']) mkdirSync(join(folder, name, part), { recursive: true });
    for (const file of ['transcripts.txt', 'key.json', join('first', 'answer.md'), join('second', 'answer.md')]) copyFileSync(join(from, file), join(folder, name, file));
  }
  return folder;
}

const BEFORE = { reader: null, scenes: 'reader', readings: 'scenes' };
function begin(name) {
  if (!existsSync(stateFile)) stop('the check has not run here');
  const state = readJson(stateFile);
  if (state.steps[name]?.done) stop(`${name} is done. Nothing is repeated without a decision`);
  if (BEFORE[name] && !state.steps[BEFORE[name]]?.done) stop(`${BEFORE[name]} comes first, and it has to end well`);
  const open = Object.keys(state.done).filter(id => state.done[id] !== 'done');
  if (open.length) stop(`${open.join(', ')} didn't end well. Report it. If the fault is technical: again ${open[0]}`);
  versions();
  for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CODEX_API_KEY']) if (process.env[key]) stop(`${key} is set in this window. Only the two subscriptions may be used`);
  const extra = {};
  if (name === 'scenes') {
    if (!process.env[TOKEN]) stop(`${TOKEN} is not set in this window`);
    Object.assign(extra, { [TOKEN]: process.env[TOKEN], CLAUDE_LOGIN: TOKEN });
  } else {
    if (!existsSync(codexLogin)) stop(`${codexLogin} is missing. The login for the readings comes first`);
    const login = readJson(codexLogin);
    if (login.auth_mode !== 'chatgpt' || login.OPENAI_API_KEY) stop('the login for the readings isn\'t the ChatGPT subscription');
    extra.CODEX_AUTH_FILE = codexLogin;
  }
  state.steps[name] ??= { started: now() };
  saveJson(stateFile, state);
  return setting(room, extra);
}
// Each run and each reading is noted before it starts, so that nothing can run twice by accident.
function once(id, work) {
  const state = readJson(stateFile);
  if (state.done[id] === 'done') return;
  state.done[id] = 'started';
  saveJson(stateFile, state);
  work();
  saveJson(stateFile, { ...readJson(stateFile), done: { ...readJson(stateFile).done, [id]: 'done' } });
}
function end(name, message, more = {}) {
  const secrets = [process.env[TOKEN], ...(existsSync(codexLogin) ? Object.values(readJson(codexLogin).tokens ?? {}) : [])].filter(text => typeof text === 'string' && text.length > 20);
  const leaks = filesIn(results).filter(file => { const text = readFileSync(file); return secrets.some(secret => text.includes(secret)); });
  if (leaks.length) stop(`a login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  const state = { ...readJson(stateFile), ...more };
  state.steps[name].done = now();
  saveJson(stateFile, state);
  writeFileSync(join(results, 'SHA256SUMS'), filesIn(results).filter(file => !file.endsWith('SHA256SUMS')).map(file => `${sha256(file)}  ${relative(results, file).replaceAll('\\', '/')}\n`).join(''));
  console.log(`STEP COMPLETE: ${name}. ${message}`);
}
const suffix = id => (readJson(stateFile).repeated.includes(id) ? '-again' : '');

const commands = {
  check,
  reader: () => {
    const set = begin('reader');
    for (const language of LANGUAGES) once(`test-${language}`, () => readerTest(set, language, suffix(`test-${language}`)));
    const tests = LANGUAGES.map(language => count(set, 'test', join(set.out, 'reading', `test-${language}`)));
    saveJson(join(results, 'reader-test.json'), tests);
    for (const test of tests) console.log(`${test.language}: ${test.right} of 6 right${test.rows.some(row => row.credit) ? ', but credit for an announcement or a cliché' : ''}: ${test.passed ? 'passed' : 'NOT PASSED'}`);
    const without = tests.filter(test => !test.passed).map(test => test.language);
    end('reader', without.length > 1 ? 'STOP HERE. Only one language is left, so the test ends. Report it to the Owner' : without.length ? `STOP HERE. The reader can't be used in ${without[0]}. The two other scenes have to agree now. Report it before going on` : 'Next: scenes', { without });
  },
  scenes: () => {
    const { without, order, owner_reads: chosen } = existsSync(stateFile) ? readJson(stateFile) : stop('the check has not run here');
    if (without.length > 1) stop('only one language is left. The test has ended');
    const set = begin('scenes');
    if (!existsSync(join(room, 'sessions', 'host-check'))) hostCheck(set, 'host-check');
    // The scene of a language that the reader can't read isn't played, so its sessions are saved.
    for (const name of order.filter(id => !without.includes(id.slice(0, 2)))) once(name, () => scene(set, name));
    forTheOwner(set, without.includes(chosen) ? LANGUAGES.find(language => !without.includes(language)) : chosen);
    end('scenes', `Next: readings. ${join(results, 'for-the-owner.txt')} is for the Owner, and nobody tells which version is which`);
  },
  readings: () => {
    const set = begin('readings');
    const { without } = readJson(stateFile);
    for (const name of READINGS.filter(id => !without.includes(id.slice(0, 2)))) once(name, () => readScene(set, name, suffix(name)));
    const counted = count(set, 'scenes', sceneReadings(set), ...(without.length ? ['--without', without.join()] : []));
    saveJson(join(results, 'count.json'), counted);
    end('readings', `STOP HERE. The count says: ${counted.pattern}\nspoken language: ${counted.roles.S.result}, background: ${counted.roles.B.result}\nTo check by a person: ${counted.toCheck.length} lines in ${join(results, 'count.json')}`);
  },
  again: () => {
    const id = process.argv[3];
    const state = existsSync(stateFile) ? readJson(stateFile) : stop('the check has not run here');
    if (state.done[id] !== 'started') stop(`${id ?? 'nothing'} is not a run or a reading that was interrupted`);
    const kind = RUNS.includes(id) ? 'run' : 'reading';
    if (state.repeated.includes(id)) stop(`${id} was repeated already. Report it to the Owner`);
    if (state.repeated.filter(other => RUNS.includes(other) === (kind === 'run')).length >= RESERVE[kind]) stop(`the reserve for a ${kind} is used up. Report it to the Owner`);
    const from = join(results, kind === 'run' ? 'runs' : 'reading', id);
    const failed = join(results, 'failed', id);
    // A finished transcript or answer is never thrown away for being weak.
    const log = join(from, 'scene-run.json');
    if (kind === 'run' && existsSync(log) && !readJson(log).harness_faults.length) stop(`${id} has a complete transcript. It counts as it stands`);
    const usable = part => existsSync(join(from, part, 'answer.md')) && existsSync(join(from, part, 'host-isolation-check.json')) && readJson(join(from, part, 'host-isolation-check.json')).verdict === 'PASS';
    if (kind === 'reading' && usable('first') && usable('second')) stop(`${id} has both answers. They count as they stand`);
    mkdirSync(dirname(failed), { recursive: true });
    if (existsSync(from)) renameSync(from, failed);
    delete state.done[id];
    state.repeated.push(id);
    saveJson(stateFile, state);
    console.log(`${id} will be repeated, and the failed one is kept in ${failed}. Go on with the interrupted step`);
  },
};
const what = process.argv[2];
try {
  if (!Object.hasOwn(commands, what)) stop(`usage: node evaluation-2.mjs <${Object.keys(commands).join('|')}>`);
  await commands[what](ready());
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(`STOP: ${error.message}`);
  process.exit(1);
}
