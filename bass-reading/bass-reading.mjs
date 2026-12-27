#!/usr/bin/env node
// The reading stage of BASS for the Playwright (#363, released on #427): 4 calibration sessions and 8 blind readings.
//   node bass-reading.mjs check <folder with the copies K, L, M and N>   no model: hashes, version, twelve packets, twelve sessions with a stand-in
//   node bass-reading.mjs calibrate   4 sessions on our pilots. The good pilot must score higher than the poor one, twice
//   node bass-reading.mjs read        8 sessions, only after a calibration that passed
//   node bass-reading.mjs show        the table once more, no session
// It prints letters, numbers and hashes, never a word of a text or an answer. Exit 0: go on. Anything else: stop and report.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { telltale } from '../grader-packets/packet.mjs';

const DEFINITION = '7596e722ddfce01035a4bad5818ded6781872acc';
const FOLDER = 'playmaking/opera/skills/khai-playwright/evaluation/bass-1/laundry-booking-danish';
const TASK = 'laundry-booking-danish';
const CODEX_VERSION = '0.179.0';
const LETTERS = ['K', 'L', 'M', 'N'];
const KINDS = ['quality', 'scoring'];

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '..');
const room = resolve(source, '..');
const at = (...parts) => join(source, ...parts);
const results = join(room, 'results');
const stateFile = join(results, 'state.json');
const packets = join(room, 'packets');
const tools = join(room, 'tools');
const codexLogin = join(room, 'codex-login', 'auth.json');
const codex = join(room, 'programs', 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
const HASHES = [
  [at('s2-sessions', 'start-session.mjs'), '6a25be2d88e8599398f8d3588184a39a204c698c633b8af60506835e5e84d02f'],
  [at('bass-run', 'check-host-isolation.mjs'), 'a1a759a210a137e63cc7db2f547d07689d014c7a03055f4df3ad996aa2e8a046'],
];

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}
const sha256 = data => createHash('sha256').update(data).digest('hex');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const inside = (parent, child) => { const way = relative(parent, child); return way === '' || (!way.startsWith('..') && !isAbsolute(way)); };
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();
const now = () => new Date().toISOString();
const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL', 'HOME', 'USERPROFILE'];
const bare = Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]]));
const shuffled = list => {
  const drawn = [...list];
  for (let i = drawn.length - 1; i > 0; i--) { const j = randomInt(i + 1); [drawn[i], drawn[j]] = [drawn[j], drawn[i]]; }
  return drawn;
};

function ready() {
  if (inside(realpathSync(homedir()), room)) stop(`${room} lies inside the user profile`);
  for (const [file, hash] of HASHES) if (!existsSync(file) || sha256(readFileSync(file)) !== hash) stop(`${file} is missing or not the pinned file`);
  if (!existsSync(codex)) stop(`${codex} is missing`);
  const home = join(room, 'version-home');
  mkdirSync(home, { recursive: true });
  const asked = spawnSync(process.execPath, [codex, '--version'], { cwd: home, env: { ...bare, HOME: home, USERPROFILE: home, CODEX_HOME: home, TEMP: home, TMP: home, TMPDIR: home }, encoding: 'utf8', windowsHide: true });
  rmSync(home, { recursive: true, force: true });
  const found = /\d+\.\d+\.\d+/.exec(asked.stdout ?? '')?.[0];
  if (found !== CODEX_VERSION) stop(`Codex is ${found ?? 'not running'}, not ${CODEX_VERSION}`);
}

/** The definition as it was merged on #427, read from its own commit. */
function definition(to) {
  const git = args => spawnSync('git', ['-C', source, ...args], { maxBuffer: 1 << 26, windowsHide: true });
  const list = git(['ls-tree', '-r', '--name-only', DEFINITION, '--', FOLDER]);
  const names = list.stdout?.toString().trim().split('\n').filter(Boolean) ?? [];
  if (list.status !== 0 || !names.length) stop(`the definition ${DEFINITION.slice(0, 7)} isn't in this clone. The source has to be a git clone with all branches`);
  for (const name of names) {
    const file = join(to, 'khai-playwright', TASK, relative(FOLDER, name));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, git(['show', `${DEFINITION}:${name}`]).stdout);
  }
  return join(to, 'khai-playwright', TASK);
}

/** The eight files of one run, compared with the posted hashes. A copy of the whole work folder has them in its one subfolder. */
function delivered(folder, letter, posted) {
  if (!existsSync(folder)) stop(`${folder} is missing`);
  const names = Object.keys(posted);
  const holds = place => names.every(name => existsSync(join(place, name)));
  const below = readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name).filter(name => holds(join(folder, name)));
  const place = holds(folder) ? folder : below.length === 1 ? join(folder, below[0]) : stop(`${letter} doesn't have its eight files in one folder`);
  for (const name of names) if (sha256(readFileSync(join(place, name))) !== posted[name]) stop(`${letter}/${name} is not the file whose hash was posted`);
  return { place, hidden: place === folder ? [] : below };
}

/** A copy in which no word shows the level. Returns how many words were taken out. */
function blind(from, to, names, hidden) {
  mkdirSync(to, { recursive: true });
  const words = new RegExp(`[\\w./@\\\\-]*(?:${telltale.source}|[A-Z]:\\\\)[\\w./@\\\\-]*`, 'g');
  let count = 0;
  for (const name of names) {
    let text = readFileSync(join(from, name), 'utf8');
    for (const folder of hidden) text = text.split(`${folder}/`).map((part, i) => (i ? (count += 1, part) : part)).join('');
    writeFileSync(join(to, name), text.replace(words, () => { count += 1; return '[removed]'; }));
  }
  return count;
}

/** One packet as one message. The session has no files, so nothing beside the packet can be read. */
function message(packet) {
  const parts = filesIn(packet).map(file => relative(packet, file).replaceAll('\\', '/')).filter(name => name !== 'packet.json' && name !== 'instructions.md');
  const rank = name => ['situation.md', 'key.md', 'assertions.json', 'criteria.json'].indexOf(name) + 1 || (name.startsWith('supplied/') ? 8 : 9);
  parts.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1));
  const read = name => readFileSync(join(packet, name), 'utf8').trim();
  return `${read('instructions.md')}\n\nAll files of the packet stand below, each between its two marks. You need no tool and no other file. Your answer is the content of \`sheet.json\`: the JSON object alone.\n\n${parts.map(name => `=== File ${name} ===\n\n${read(name)}\n\n=== End of ${name} ===`).join('\n\n')}\n`;
}

function build(copies) {
  const inputs = join(packets, 'definition');
  const pilots = join(definition(inputs), 'pilot');
  const env = { ...bare, BASS_INPUTS: inputs };
  const make = (kind, from, letter) => {
    const to = join(packets, `${letter}-${kind}`);
    const done = spawnSync(process.execPath, [at('grader-packets', 'packet.mjs'), 'make', TASK, kind, from, letter, to], { env, encoding: 'utf8', windowsHide: true });
    if (done.status !== 0) stop(`the packet ${letter} for ${kind} could not be made (${done.status})`);
    if (/Missing/.test(done.stdout)) stop(`the packet ${letter} for ${kind} is not complete`);
    writeFileSync(`${to}.txt`, message(to));
  };
  const posted = readJson(join(here, 'posted-hashes.json'));
  for (const letter of LETTERS) {
    const { place, hidden } = delivered(join(resolve(copies), letter), letter, posted[letter]);
    const removed = blind(place, join(packets, 'blind', letter), Object.keys(posted[letter]), hidden);
    if (removed) console.log(`${letter}: ${removed} words that show the level were replaced in the reader's copy`);
    for (const kind of KINDS) make(kind, join(packets, 'blind', letter), letter);
  }
  // Four neutral letters for the pilots, drawn now. The reader never learns that they are pilots.
  const drawn = shuffled(['P', 'R', 'S', 'T']);
  const pilotKey = {};
  for (const kind of KINDS) for (const which of ['reference', 'poor']) { const letter = drawn.pop(); pilotKey[letter] = { kind, which }; make(kind, join(pilots, which, 'work'), letter); }
  return {
    pilotKey,
    calibrate: shuffled(Object.entries(pilotKey).map(([letter, { kind }]) => `${letter}-${kind}`)),
    read: KINDS.flatMap(kind => shuffled(LETTERS.map(letter => `${letter}-${kind}`))),
  };
}

function setting(base, extra) {
  const temp = join(base, 'temp');
  mkdirSync(temp, { recursive: true });
  mkdirSync(join(base, 'sessions'), { recursive: true });
  return { base, out: join(base, 'results', 'sessions'), env: { ...bare, TEMP: temp, TMP: temp, TMPDIR: temp, SESSIONS: join(base, 'sessions'), REPO: source, CODEX_CMD: codex, ...extra } };
}

/** One session, its receipt, and the sheet if it is valid. */
function session(set, name) {
  const out = join(set.out, name);
  const done = spawnSync(process.execPath, [join(tools, 'start-session.mjs'), 'reading-blind', name, join(packets, `${name}.txt`), out], { cwd: set.env.TEMP, env: set.env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
  // The starter leaves the login there for a second question. Here nobody asks one.
  rmSync(join(set.base, 'sessions', name, 'settings', 'auth.json'), { force: true });
  if (done.status !== 0) {
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, 'starter.txt'), `${done.stdout}${done.stderr}`);
    stop(`the session ${name} ended with ${done.status}. The reason stands in ${join(out, 'starter.txt')}. Nothing is repeated without a decision`);
  }
  const receipt = readJson(join(out, 'host-isolation-check.json'));
  if (receipt.verdict !== 'PASS' || receipt.standin_loopback) stop(`the receipt of ${name} says ${receipt.verdict}. This reading doesn't count`);
  const answer = readFileSync(join(out, 'answer.md'), 'utf8');
  const sheet = join(out, 'sheet.json');
  // Some answers come between fences. Only the object itself counts.
  writeFileSync(sheet, answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1) || '{}');
  const checked = spawnSync(process.execPath, [at('grader-packets', 'packet.mjs'), 'check', join(packets, name), sheet], { env: bare, encoding: 'utf8', windowsHide: true });
  const valid = checked.status === 0;
  if (!valid) writeFileSync(join(out, 'not-valid.txt'), checked.stderr);
  return valid;
}

const valueOf = (kind, entry) => (kind === 'quality' ? (entry.id === 'danish' ? 'UNKNOWN' : entry.score) : entry.met ? 'met' : 'not met');
function sheetOf(name) {
  const [, kind] = name.split('-');
  return Object.fromEntries(readJson(join(results, 'sessions', name, 'sheet.json')).scores.map(entry => [entry.id, valueOf(kind, entry)]));
}
const points = sheet => Object.values(sheet).reduce((sum, value) => sum + (value === 'met' ? 1 : Number(value) || 0), 0);

const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });
async function check(copies) {
  if (!copies) stop('name the folder with the copies K, L, M and N');
  if (existsSync(stateFile)) stop(`${stateFile} exists: the check was already done here`);
  if (inside(room, realpathSync(resolve(copies)))) stop('the copies have to lie outside this room');
  rmSync(packets, { recursive: true, force: true });
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  cpSync(HASHES[0][0], join(tools, 'start-session.mjs'));
  cpSync(HASHES[1][0], join(tools, 'check-host-isolation.mjs'));
  const plan = build(copies);
  console.log('files of K, L, M and N: 32 of 32 as posted\npackets: 12');
  const base = join(room, 'rehearsal');
  rmSync(base, { recursive: true, force: true });
  mkdirSync(base);
  const port = await freePort();
  const log = join(base, 'requests.jsonl');
  const server = spawn(process.execPath, [at('isolation-standin', 'codex-standin.mjs'), String(port), log, 'plain'], { stdio: 'inherit' });
  process.on('exit', () => server.kill());
  await new Promise(done => setTimeout(done, 1000));
  const wrapper = join(base, 'codex-standin-start.mjs');
  writeFileSync(wrapper, `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(process.execPath, [${JSON.stringify(codex)}, '-c', 'openai_base_url="http://127.0.0.1:${port}/v1"', ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(run.status ?? 1);\n`);
  const set = setting(base, { CODEX_CMD: wrapper, CODEX_API_KEY: 'sk-invented', CODEX_LOGIN: 'CODEX_API_KEY' });
  const all = [...plan.calibrate, ...plan.read];
  // The stand-in only says "Hello.", so no sheet may count as valid.
  for (const name of all) if (session(set, name)) stop(`${name}: an answer without a sheet was taken as valid`);
  const sent = readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line).b);
  for (const name of all) if (!sent.some(body => body.includes(JSON.stringify(readFileSync(join(packets, `${name}.txt`), 'utf8').trim()).slice(1, -1)))) stop(`${name} did not arrive as written`);
  server.kill();
  rmSync(base, { recursive: true, force: true });
  mkdirSync(results, { recursive: true });
  const hashes = Object.fromEntries(all.map(name => [name, sha256(readFileSync(join(packets, `${name}.txt`)))]));
  saveJson(stateFile, { schema: 'khai-bass-reading@1', check: now(), host: `${process.platform} ${release()}, Node ${process.version}`, reader: `gpt-6.2-astra, effort medium, Codex ${CODEX_VERSION}`, ...plan, packets: hashes, steps: {} });
  console.log(`Codex ${CODEX_VERSION}, Node ${process.version}, ${process.platform}\nrehearsal: 12 of 12 sessions with a stand-in, every packet arrived as written`);
  for (const [name, hash] of Object.entries(hashes)) console.log(`${hash}  ${name}`);
  console.log('CHECK PASSED. No model was called.');
}

function begin(step, before) {
  if (!existsSync(stateFile)) stop('the check has not run here');
  const state = readJson(stateFile);
  if (state.steps[step]) stop(`${step} was already started. Nothing is repeated without a decision`);
  if (before && !state.steps[before]?.passed) stop(`${before} comes first, and it has to pass`);
  for (const [name, hash] of Object.entries(state.packets)) if (sha256(readFileSync(join(packets, `${name}.txt`))) !== hash) stop(`the packet ${name} has changed since the check`);
  for (const key of ['OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL']) if (process.env[key]) stop(`${key} is set in this window. Only the subscription may be used`);
  if (!existsSync(codexLogin)) stop(`${codexLogin} is missing. The login comes first`);
  const login = readJson(codexLogin);
  if (login.auth_mode !== 'chatgpt' || login.OPENAI_API_KEY) stop('the login isn\'t the ChatGPT subscription');
  state.steps[step] = { started: now() };
  saveJson(stateFile, state);
  return { state, set: setting(room, { CODEX_AUTH_FILE: codexLogin }) };
}
function end(state, step, more) {
  const secrets = Object.values(readJson(codexLogin).tokens ?? {}).filter(text => typeof text === 'string' && text.length > 20);
  const leaks = filesIn(results).filter(file => { const text = readFileSync(file); return secrets.some(secret => text.includes(secret)); });
  if (leaks.length) stop(`a login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  Object.assign(state.steps[step], more, { done: now() });
  saveJson(stateFile, state);
  writeFileSync(join(results, 'SHA256SUMS'), filesIn(results).filter(file => !file.endsWith('SHA256SUMS')).map(file => `${sha256(readFileSync(file))}  ${relative(results, file).replaceAll('\\', '/')}\n`).join(''));
}
function runAll(state, set, step) {
  const invalid = [];
  for (const name of state[step]) {
    const valid = session(set, name);
    if (!valid) invalid.push(name);
    console.log(`${name}: ${valid ? 'read' : 'read, but the sheet is not valid'}`);
  }
  return invalid;
}

function calibrate() {
  const { state, set } = begin('calibrate');
  const invalid = runAll(state, set, 'calibrate');
  const pairs = KINDS.map(kind => {
    const of = which => Object.entries(state.pilotKey).find(([, pilot]) => pilot.kind === kind && pilot.which === which)[0] + `-${kind}`;
    const [good, poor] = [of('reference'), of('poor')].map(name => (invalid.includes(name) ? null : points(sheetOf(name))));
    return { kind, good, poor, holds: good !== null && poor !== null && good > poor };
  });
  const passed = pairs.every(pair => pair.holds);
  end(state, 'calibrate', { passed, invalid, pairs });
  for (const { kind, good, poor, holds } of pairs) console.log(`${kind}: good pilot ${good ?? 'not valid'}, poor pilot ${poor ?? 'not valid'} of ${kind === 'quality' ? 8 : 2}: ${holds ? 'holds' : 'DOES NOT HOLD'}`);
  if (!passed) stop('the calibration did not pass. No run is read, and the Owner is asked');
  console.log('CALIBRATION PASSED. Next: read');
}

function show() {
  const state = readJson(stateFile);
  if (!state.steps.read?.done) stop('the readings are not complete');
  const cell = (name, id) => (state.steps.read.invalid.includes(name) ? 'no valid sheet' : sheetOf(name)[id]);
  const ids = ['choice', 'danish', 'standalone', 'consistency', 'handover'];
  console.log(`| Letter | 5 | 6 | ${ids.join(' | ')} |\n|---|${'---|'.repeat(ids.length + 2)}`);
  for (const letter of LETTERS) console.log(`| ${letter} | ${[5, 6].map(id => cell(`${letter}-scoring`, id)).join(' | ')} | ${ids.map(id => cell(`${letter}-quality`, id)).join(' | ')} |`);
  console.log(`SHA-256 of results/SHA256SUMS: ${sha256(readFileSync(join(results, 'SHA256SUMS')))}`);
}
function read() {
  const { state, set } = begin('read', 'calibrate');
  const invalid = runAll(state, set, 'read');
  end(state, 'read', { passed: !invalid.length, invalid });
  show();
  if (invalid.length) stop(`${invalid.join(', ')}: no valid sheet. It isn't asked again without the Owner's word`);
  console.log('ALL EIGHT READINGS ARE THERE. The letters stay sealed until this table is posted');
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const commands = { check: () => check(process.argv[3]), calibrate, read, show };
  const what = process.argv[2];
  if (!Object.hasOwn(commands, what)) stop(`usage: node bass-reading.mjs <${Object.keys(commands).join('|')}>`);
  if (what !== 'show') ready();
  await commands[what]();
}
