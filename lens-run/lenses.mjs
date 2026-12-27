#!/usr/bin/env node
// The tests of the two lenses (#473), one command for each step. The first word is the lens: grimm or andersen.
//   node lenses.mjs <lens> check      no model: hashes, versions, and the whole test once with stand-in servers. Draws the order
//   node lenses.mjs <lens> reader-1   the reader's first check, 1 session. Then a person reads the answer
//   node lenses.mjs <lens> reader-2   the second check, 1 session. Then a person reads the answer
//   node lenses.mjs <lens> alone      the lens alone and its reading, 2 sessions. Then a person reads the answer
//   node lenses.mjs <lens> scenes     the other runs, 4 for Grimm and 6 for Andersen
//   node lenses.mjs <lens> facts      one reading for each of these runs. Then a person reads the answers
//   node lenses.mjs <lens> moves      two readings for each of these runs, and the one about the tones
// It only starts the frozen inputs with the fixed values of #473. Exit 0: go on. Anything else: stop and report.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSIONS = { claude: '2.1.358', codex: '0.179.0' };
const TOKEN = 'CLAUDE_CODE_OAUTH_TOKEN';
const TALES = 'excluded-tales-with-ten.txt';
// The four files a run may see, as they were cast. The Sourcebook goes into no run.
const LENSES = {
  grimm: {
    list: 'e3e27e743434b1dc8251fd5565e455c10fbdd0c1797dd3283c1839569bab272e', host: 'host-de.md', contrast: 'contrast-de.md', runs: 4,
    files: {
      'play.md': 'aeabf19b1d3782180894f5c93dd0a5924f20c3632335d7b9346c7ba291906032',
      'process/telling.md': '09cc23fc6327197db57e9371c3b628cdfdfc6d5a0c611f84ce799bb0b44573a4',
      'position/teller.md': 'd94859eaf35d27f759e1c13553d3d77f3046c35aa973ff5b2b4b7207287d276a',
      'pitch/grimm.md': 'ce99842578d4cad34591349eecdb37ede005f4b961ce8ce6b4e75be295d1d78c',
    },
    // The reader's eight texts, posted on #473. Which hash belongs to which text stays with the operator.
    texts: ['1418b7ba29504120c3aeff300d66a829dabf6cc9c40c2fa6a5ee50a21c5ee5d1', '3866c42a61160100b8fa0f75b1630cbe8e081e9dd3730eba95f1375a260819eb', '69682293484b1dd58f350637a7c51ab2962d1a6d225c8bd4ea98884f075c80e9', '7ef82d14fe02583ca50505baf148079a3e2d309a791c4deb4cc6495fad688d49', 'b8f77c77d840d0524cbcbec2ca73cf0f448c32625d59a71cf8665b53213b631a', 'cd4184049e45fdde9f4e17c6c12e7a30033966b10ccb3d73b08fc0fa8194bbcc', 'd74c27baca1e54e7cb53aa1358409a6ee31cfacce8c3537b215da266cd5ca884', 'f418ff036cd3e3393f3615e44f1141c90ad54de7c922148abd2e5f245b9c9e65'],
  },
  andersen: {
    list: 'f86ce53c28e472afd1a6ceda81f063b12cfc8c7da4316c9fe434140238210dd7', host: 'host-da.md', contrast: 'contrast-da.md', runs: 6, other: 'grimm',
    files: {
      'play.md': '6891b39671b6a99fcbaff48bd16cc0d21c8e3eff1bddf622b59c9a39d136c482',
      'process/telling.md': 'cba360482eb66911d8b6f89b06c42082e8b2441cbe5b9368222cf96928eb686d',
      'position/narrator.md': '2ac279a09cbb2daf4f820084ef087bb45132f2327f642691fbc93942fe698eb1',
      'pitch/andersen.md': '2dc6f8a82a7e514991f628fac6e0e4a48b2f562b005a64d09369ac3f5fc95bef',
    },
    texts: ['4c1ce9bb3475b4591390872c6d7542ff2bfa387d11ef2b1d6359033ab7379ec1', '5351bde6fd002f5271c6791959f9ccb186e3beaaa1e11a23ec0c7634e1b535a5', '549cf6204414b9b07102922a27632d2dfcd017316a31d1bf7d16623c1d960486', '6dbbcb9d8c231a4f42470d2229c35f08e6c99865f14e4d365a7bebd3a4c1c2af', '8e1e7383c1154bcd32b200194d3dbe509d307b1ca885ca1c72b4f70fcc889ab8', '98e61490bc41584255103bbac72bc6c930a0297d9a30fa25d2043e38c0514d01', 'a9845b46701d955a19a440da57d985353413e6e0df1cfecb05bae6904d3d75d7', 'caac1cd820091af645f77078cf0b37593d539f66174c262b8cb61754d236ed4c'],
  },
};

const [lens, what] = process.argv.slice(2);
const own = Object.hasOwn(LENSES, lens ?? '') ? LENSES[lens] : stop('usage: node lenses.mjs <grimm|andersen> <step>, see the first lines of this file');
const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const room = resolve(source, '..');
const at = (...parts) => join(source, ...parts);
const evaluation = (...parts) => at('lens-evaluation', ...parts);
// A session is told the path of its own folder. So the folders don't name the lens or the run.
const number = { grimm: '1', andersen: '2' }[lens];
const place = name => createHash('sha256').update(name).digest('hex').slice(0, 8);
const base = join(room, number);
const results = join(base, 'results');
const stateFile = join(results, 'state.json');
const tools = join(room, 'tools');
const codexLogin = join(room, 'codex-login', 'auth.json');
const claude = join(room, 'programs', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
const codex = join(room, 'programs', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = data => createHash('sha256').update(data).digest('hex');
const hashOf = file => sha256(readFileSync(file));
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();
const now = () => new Date().toISOString();
const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL', 'HOME', 'USERPROFILE'];
const bare = Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]]));

function ready() {
  const way = relative(realpathSync(homedir()), room);
  if (way === '' || (!way.startsWith('..') && !isAbsolute(way))) stop(`${room} lies inside the user profile`);
  const list = evaluation('freeze', `${lens}-with-ten.txt`);
  if (hashOf(list) !== own.list) stop(`${list} is not the pinned list`);
  const lines = readFileSync(list, 'utf8').trim().split('\n').map(line => line.split('  '));
  for (const [hash, file] of lines) if (hashOf(at(file)) !== hash) stop(`${file} is not the frozen one. Git may have changed its line ends`);
  for (const name of [lens, own.other].filter(Boolean)) {
    for (const [file, hash] of Object.entries(LENSES[name].files)) {
      const path = join(room, 'lenses', name, file);
      if (!existsSync(path)) stop(`${path} is missing. The README says how to fetch the cast lens`);
      if (hashOf(path) !== hash) stop(`${path} is not the cast file`);
    }
  }
  return lines.length;
}
function texts() {
  const found = [1, 2].flatMap(n => {
    const folder = join(room, `texts-${lens}-${n}`);
    const names = existsSync(folder) ? readdirSync(folder).filter(name => name.endsWith('.txt')) : [];
    if (names.length !== 4) stop(`${folder} has ${names.length} texts, and it needs the four of check ${n}`);
    return names.map(name => hashOf(join(folder, name)));
  });
  if (String(found.sort()) !== String(own.texts)) stop('the eight texts of the reader are not those posted on #473');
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
function setting(folder, extra) {
  for (const name of ['temp', 'sessions', 'private']) mkdirSync(join(folder, name), { recursive: true });
  const temp = join(folder, 'temp');
  const out = join(folder, 'results');
  return {
    out, private: join(folder, 'private'), prepared: join(folder, 'runs'), rehearsal: folder !== base,
    env: { ...bare, TEMP: temp, TMP: temp, TMPDIR: temp, SESSIONS: join(folder, 'sessions'), REPO: source, CLAUDE_CMD: claude, CODEX_CMD: codex, BUILTIN_FILE: at('tongues-run', 'builtin-subscription.json'), ...extra },
  };
}
function node(env, name, args) {
  const done = spawnSync(process.execPath, args, { cwd: env.TEMP, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  if (done.status !== 0) stop(`${name} ended with ${done.status}:\n${`${done.stdout}${done.stderr}`.trim().split('\n').slice(-12).join('\n')}`);
}
const prepare = (set, ...args) => node(set.env, `sessions.mjs ${args[0]}`, [evaluation('sessions.mjs'), ...args]);
function session(set, kind, name, prompt, files) {
  const out = join(set.out, files ? 'runs' : 'reading', name);
  node(set.env, name, [join(tools, 'start-session.mjs'), kind, place(name), prompt, out, ...(files ? [files] : [])]);
  const receipt = readJson(join(out, 'host-isolation-check.json'));
  if (receipt.verdict !== 'PASS' || receipt.standin_loopback) stop(`the receipt of ${name} says ${receipt.verdict}. Nobody reads or grades this session`);
  console.log(`${name}: done${receipt.executed.timed_out ? ', time limit reached, counts as it stands' : ''}`);
  sessions += 1;
}
let sessions = 0;

function draw(set) {
  const other = own.other && LENSES[own.other];
  prepare(set, 'runs', '--lens', join(room, 'lenses', lens), '--host', evaluation('hosts', own.host), '--contrast', evaluation(own.contrast), '--out', set.prepared,
    ...(other ? ['--other-lens', join(room, 'lenses', own.other), '--other-host', evaluation('hosts', other.host)] : []));
  return readJson(join(set.prepared, 'manifest.json')).version_draw_order;
}
// The packets with the reader's texts and their key stay in "private" and never enter the record.
function reader(set, n, folder) {
  const packet = join(set.private, `check-${n}`);
  prepare(set, 'check', '--texts', folder, '--out', packet);
  session(set, 'reading-blind', `check-${n}`, join(packet, 'reader-check.txt'));
}
const tales = evaluation('readings', TALES);
const flag = set => (set.rehearsal ? ['--rehearsal'] : []);
function alone(set) {
  session(set, 'pattern-alone', 'run-0', evaluation('messages', 'run-0.txt'), join(set.prepared, 'run-0'));
  prepare(set, 'reading-0', '--tales', tales, '--answers', join(set.out, 'runs'), '--out', join(set.out, 'packets-0'), ...flag(set));
  session(set, 'reading-blind', 'reading-0', join(set.out, 'packets-0', 'run-0.txt'));
}
function scenes(set) {
  const order = readJson(join(set.prepared, 'manifest.json')).version_draw_order;
  for (const run of order) session(set, 'pattern-alone', run, evaluation('messages', 'run-scene.txt'), join(set.prepared, run));
}
function readings(set, facts) {
  const packets = join(set.out, 'packets');
  if (facts) prepare(set, 'readings', '--tales', tales, '--runs', set.prepared, '--answers', join(set.out, 'runs'), '--out', packets, ...flag(set));
  const { order, key } = readJson(join(packets, 'key.json'));
  for (const letter of order.filter(name => (key[name].reading === 'facts') === facts)) session(set, 'reading-blind', `reading-${letter}`, join(packets, 'packets', `${letter}.txt`));
}

const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });
async function check(listed) {
  if (existsSync(stateFile)) stop(`${stateFile} exists: the check was already done here`);
  texts();
  const found = versions();
  console.log(`frozen files: ${listed} of ${listed}, the cast lens and the eight texts of the reader are the right ones\nClaude Code ${found.claude}, Codex ${found.codex}, Node ${process.version}, ${process.platform}`);
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  copyFileSync(at('s2-sessions', 'start-session.mjs'), join(tools, 'start-session.mjs'));
  copyFileSync(at('bass-run', 'check-host-isolation.mjs'), join(tools, 'check-host-isolation.mjs'));

  // The whole test once, with the real programs, the real lens, invented logins and texts, and servers on this machine that answer with fixed words.
  const trial = join(room, `rehearsal-${number}`);
  rmSync(trial, { recursive: true, force: true });
  mkdirSync(trial);
  const ports = [await freePort(), await freePort()];
  const logs = ['claude', 'codex'].map(name => join(trial, `${name}-requests.jsonl`));
  const servers = [
    spawn(process.execPath, [at('isolation-standin', 'standin-server.mjs'), String(ports[0]), logs[0]], { stdio: 'inherit' }),
    spawn(process.execPath, [at('isolation-standin', 'codex-standin.mjs'), String(ports[1]), logs[1], 'plain'], { stdio: 'inherit' }),
  ];
  process.on('exit', () => servers.forEach(server => server.kill()));
  await new Promise(done => setTimeout(done, 1000));
  // Codex takes its address only from its own settings, so for the rehearsal a small script puts it in front.
  const wrapper = join(trial, 'codex-standin-start.mjs');
  writeFileSync(wrapper, `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [${JSON.stringify(codex)}, '-c', 'openai_base_url="http://127.0.0.1:${ports[1]}/v1"', ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(run.status ?? 1);\n`);
  const set = setting(trial, { [TOKEN]: 'sk-ant-oat01-invented', ANTHROPIC_BASE_URL: `http://127.0.0.1:${ports[0]}`, CLAUDE_LOGIN: `${TOKEN},ANTHROPIC_BASE_URL`, CODEX_CMD: wrapper, CODEX_API_KEY: 'sk-invented', CODEX_LOGIN: 'CODEX_API_KEY' });
  draw(set);
  for (const n of [1, 2]) {
    const folder = join(trial, `texts-${n}`);
    mkdirSync(folder);
    for (const name of ['a', 'b', 'c', 'd']) writeFileSync(join(folder, `${name}.txt`), `Invented text ${name} for check ${n}.\n`);
    reader(set, n, folder);
  }
  alone(set);
  scenes(set);
  readings(set, true);
  readings(set, false);
  const planned = 5 + 4 * own.runs; // two checks, run 0 with its reading, the readings of the tones, and a run with three readings each
  if (sessions !== planned) stop(`${sessions} sessions instead of ${planned}`);
  // What was sent must be the frozen messages and the reader's packets, word for word.
  const sent = logs.map(log => readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line).b));
  const arrived = (bodies, file) => bodies.some(body => body.includes(JSON.stringify(readFileSync(file, 'utf8').trim()).slice(1, -1)));
  for (const name of ['run-0.txt', 'run-scene.txt']) if (!arrived(sent[0], evaluation('messages', name))) stop(`${name} did not arrive as written`);
  const packets = [set.private, join(set.out, 'packets-0'), join(set.out, 'packets')].flatMap(filesIn).filter(file => file.endsWith('.txt'));
  for (const file of packets) if (!arrived(sent[1], file)) stop(`${file} did not arrive as written`);
  // No session may learn from its path what is tested.
  const paths = sent.flat().flatMap(text => [...text.matchAll(/(?:Primary working directory: |<cwd>)(.*?)(?:\\+n|<\/cwd>)/g)].map(found => found[1]));
  const telling = paths.find(path => /grimm|andersen|lens|tongues|language|evaluation|test|retrieval|alone/i.test(path));
  if (!paths.length || telling) stop(`a session is told a folder that says what is tested: ${telling ?? 'no path was found'}`);
  servers.forEach(server => server.kill());
  rmSync(trial, { recursive: true, force: true });

  mkdirSync(results, { recursive: true });
  const order = draw(setting(base, {}));
  copyFileSync(join(base, 'runs', 'manifest.json'), join(results, 'manifest.json'));
  saveJson(stateFile, { schema: 'khai-lens-steps@1', lens, check: now(), host: `${process.platform} ${release()}, Node ${process.version}`, order, steps: {} });
  console.log(`rehearsal: ${sessions} of ${planned} sessions with stand-ins\norder of the runs, drawn now: ${order.join(', ')}\nCHECK PASSED for ${lens}. No model was called.`);
}

const STEPS = ['reader-1', 'reader-2', 'alone', 'scenes', 'facts', 'moves'];
function begin() {
  if (!existsSync(stateFile)) stop('the check has not run here');
  const state = readJson(stateFile);
  if (state.steps[what]) stop(`${what} was already started. Nothing is repeated without a decision`);
  const before = STEPS[STEPS.indexOf(what) - 1];
  if (before && !state.steps[before]?.done) stop(`${before} comes first, and it has to end well`);
  versions();
  for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CODEX_API_KEY']) if (process.env[key]) stop(`${key} is set in this window. Only the two subscriptions may be used`);
  const extra = {};
  if (['alone', 'scenes'].includes(what)) {
    if (!process.env[TOKEN]) stop(`${TOKEN} is not set in this window`);
    Object.assign(extra, { [TOKEN]: process.env[TOKEN], CLAUDE_LOGIN: TOKEN });
  }
  if (what !== 'scenes') {
    if (!existsSync(codexLogin)) stop(`${codexLogin} is missing. The login for the readings comes first`);
    const login = readJson(codexLogin);
    if (login.auth_mode !== 'chatgpt' || login.OPENAI_API_KEY) stop('the login for the readings isn\'t the ChatGPT subscription');
    extra.CODEX_AUTH_FILE = codexLogin;
  }
  // The folders of the runs were made by the check and must not have changed since.
  for (const [file, hash] of Object.entries(readJson(join(base, 'runs', 'manifest.json')).files)) if (hashOf(join(base, 'runs', file)) !== hash) stop(`${file} of the runs has changed since the check`);
  if (what.startsWith('reader')) texts();
  state.steps[what] = { started: now() };
  saveJson(stateFile, state);
  return setting(base, extra);
}
function end(message) {
  const secrets = [process.env[TOKEN], ...(existsSync(codexLogin) ? Object.values(readJson(codexLogin).tokens ?? {}) : [])].filter(text => typeof text === 'string' && text.length > 20);
  const leaks = filesIn(results).filter(file => { const text = readFileSync(file); return secrets.some(secret => text.includes(secret)); });
  if (leaks.length) stop(`a login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  const state = readJson(stateFile);
  state.steps[what].done = now();
  saveJson(stateFile, state);
  writeFileSync(join(results, 'SHA256SUMS'), filesIn(results).filter(file => !file.endsWith('SHA256SUMS')).map(file => `${hashOf(file)}  ${relative(results, file).replaceAll('\\', '/')}\n`).join(''));
  console.log(`STEP COMPLETE: ${lens} ${what}, ${sessions} sessions. ${message}`);
}
const answers = join(results, 'reading');
const steps = {
  'reader-1': [set => reader(set, 1, join(room, `texts-${lens}-1`)), `STOP HERE. A person compares ${join(answers, 'check-1', 'answer.md')} with key.json in ${join(base, 'private', 'check-1')}, by the README`],
  'reader-2': [set => reader(set, 2, join(room, `texts-${lens}-2`)), `STOP HERE. A person compares ${join(answers, 'check-2', 'answer.md')} with key.json in ${join(base, 'private', 'check-2')}, by the README`],
  alone: [alone, `STOP HERE. A person reads ${join(answers, 'reading-0')}. Missing material or something borrowed: stop and ask the Owner. Otherwise: scenes`],
  scenes: [scenes, 'Next: facts. Nobody reads the scenes before'],
  facts: [set => readings(set, true), `STOP HERE. A person reads the answers in ${answers}. Something borrowed from an excluded tale: stop and ask the Owner. Otherwise: moves`],
  moves: [set => readings(set, false), 'All runs and readings are there. Nothing was judged'],
};
const listed = ready();
if (what === 'check') await check(listed);
else if (Object.hasOwn(steps, what ?? '')) { steps[what][0](begin()); end(steps[what][1]); } else stop(`the step is check, ${STEPS.join(', ')}`);
