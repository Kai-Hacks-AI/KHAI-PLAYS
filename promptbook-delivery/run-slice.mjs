#!/usr/bin/env node
// The first slice of Language and Tongues (1235, #553), one command for each step. After Tech Table's draft (1256) and evaluation-2.mjs.
//   node run-slice.mjs check               no model: hashes, versions, and all 8 sessions once with a stand-in server
//   node run-slice.mjs language <link>     the two scenes for Language, 4 sessions. Then stop, and a person reads
//   node run-slice.mjs tongues <link>      the two scenes for Tongues, 4 sessions, after a decision of its own
// <link> leads to the Owner's comment that allows exactly this step. It is kept with the results.
// Never more than 8 sessions. There is no reserve: whatever stops, stays, and the Owner is asked.
// Exit 0: go on as the last line says. Anything else: stop and report.
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { homedir, release } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FROZEN = '3b8d4ff5b07349296d9913e4017373e1eaf29da599a7fc546986b4feb6861320'; // the hash of slice-1/SHA256SUMS
const MODEL = 'claude-opus-5-6';
const VERSION = '2.1.358';
const TOKEN = 'CLAUDE_CODE_OAUTH_TOKEN';
const STEPS = { language: ['k1', 'k2'], tongues: ['k3', 'k4'] };
const YES = /^https:\/\/github\.com\/kai-hacks-ai\/khai-plays\/(issues|pull)\/\d+#issuecomment-\d+$/i;

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '..');
const room = resolve(source, '..');
const slice = join(here, 'slice-1');
const tools = join(room, 'tools');
const results = join(room, 'results');
const stateFile = join(results, 'state.json');
const claude = join(room, 'programs', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
const PINNED = [
  ['bass-run/check-host-isolation.mjs', 'a1a759a210a137e63cc7db2f547d07689d014c7a03055f4df3ad996aa2e8a046'],
  ['s2-sessions/start-session.mjs', '6a25be2d88e8599398f8d3588184a39a204c698c633b8af60506835e5e84d02f'],
  ['tongues-run/builtin-subscription.json', 'db3203e7b36cd5e6008140fc054d0da6873c76e36972ec4ef02936a1180e203a'],
];

class Stop extends Error {}
const stop = message => { throw new Stop(message); };
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const readJson = file => JSON.parse(readFileSync(file, 'utf8'));
const saveJson = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const inside = (parent, child) => { const way = relative(parent, child); return way === '' || (!way.startsWith('..') && !isAbsolute(way)); };
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name)).sort();
const slashes = path => path.replaceAll('\\', '/');
const now = () => new Date().toISOString();
const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL', 'HOME', 'USERPROFILE'];
const bare = Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]]));

function ready() {
  if (inside(realpathSync(homedir()), realpathSync(room))) stop(`${room} lies inside the user profile`);
  for (const [file, hash] of [...PINNED, ['promptbook-delivery/slice-1/SHA256SUMS', FROZEN]]) {
    if (!existsSync(join(source, file))) stop(`${file} is missing`);
    if (sha256(join(source, file)) !== hash) stop(`${file} is not the pinned file: ${sha256(join(source, file))}`);
  }
  const lines = readFileSync(join(slice, 'SHA256SUMS'), 'utf8').trim().split('\n').map(line => line.split('  '));
  for (const [hash, file] of lines) if (!existsSync(join(source, file)) || sha256(join(source, file)) !== hash) stop(`${file} is not the frozen one. Git may have changed its line ends`);
  const listed = new Set(lines.map(([, file]) => file));
  for (const file of filesIn(slice)) if (!file.endsWith('SHA256SUMS') && !listed.has(slashes(relative(source, file)))) stop(`${file} is not on the list`);
  return lines.length;
}
function version() {
  const home = join(room, 'version-home');
  mkdirSync(home, { recursive: true });
  const env = { ...bare, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, TEMP: home, TMP: home, TMPDIR: home };
  const found = /\d+\.\d+\.\d+/.exec(spawnSync(claude, ['--version'], { cwd: home, env, encoding: 'utf8', windowsHide: true }).stdout ?? '')?.[0];
  rmSync(home, { recursive: true, force: true });
  if (found !== VERSION) stop(`Claude Code is ${found ?? 'not running'}, not ${VERSION}`);
}

// Everything a session needs, once for the real slice and once for the rehearsal.
function setting(base, extra) {
  for (const name of ['temp', 'sessions', 'private', 'results']) mkdirSync(join(base, name), { recursive: true });
  const temp = join(base, 'temp');
  return { out: join(base, 'results'), private: join(base, 'private'), env: { ...bare, TEMP: temp, TMP: temp, TMPDIR: temp, SESSIONS: join(base, 'sessions'), REPO: source, CLAUDE_CMD: claude, BUILTIN_FILE: join(source, 'tongues-run', 'builtin-subscription.json'), ...extra } };
}
const node = (env, args) => spawnSync(process.execPath, args, { cwd: env.TEMP, env, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true });
function hostCheck(set, name) {
  const done = node(set.env, [join(tools, 'start-session.mjs'), 'scene-host', name]);
  if (done.status !== 0) stop(`the check of the machine ended with ${done.status}:\n${`${done.stdout}${done.stderr}`.trim().split('\n').slice(-12).join('\n')}`);
}

function scene(set, id, called) {
  const packet = join(slice, id);
  const plan = readJson(join(packet, 'run.json'));
  if (plan.events.length) stop(`${id} has an event, and this driver has no seat for a Director`);
  const opening = join(set.private, `opening-${id}.json`);
  saveJson(opening, { opening: { public_speech: readFileSync(join(packet, 'opening.txt'), 'utf8').trim(), shown_props: [] }, turns: {} });
  const common = ['-p', '--output-format', 'stream-json', '--verbose', '--strict-mcp-config', '--setting-sources', ''];
  const rest = ['--append-system-prompt-file', join(here, 'seat.txt'), '--model', MODEL, '--effort', 'medium', '--tools', 'Read'];
  const args = (when, words) => words.map(word => `--${when}-arg=${word}`);
  const out = join(set.out, 'runs', id);
  const done = node(set.env, [join(here, 'scene-driver-3.mjs'), '--scene-id', 'scene', '--out-dir', out, '--adapter', 'claude-jsonl', '--agent-cmd', claude,
    ...set.env.CLAUDE_LOGIN.split(',').flatMap(key => ['--pass-env', key]),
    ...args('first', [...common, ...rest]), ...args('next', [...common, '--resume', '{session_id}', ...rest]),
    '--model', MODEL, '--program-version', VERSION, '--performer-a-tools', 'Read', '--performer-b-tools', 'Read',
    '--performer-a-dir', join(packet, 'performer-a'), '--performer-b-dir', join(packet, 'performer-b'),
    '--cue-file', opening, '--plain-text', '--close-mode', 'both', '--min-turns', String(plan.endsFrom), '--max-turns', String(plan.turns),
    '--seat-timeout-minutes', '60', '--scene-timeout-minutes', '60']);
  const log = join(out, 'scene-run.json');
  if (!existsSync(log)) stop(`${called} left no record: ${done.stderr}`);
  const run = readJson(log);
  if (done.status !== 0 || run.harness_faults.length) stop(`${called} has a fault of the machinery: ${JSON.stringify(run.harness_faults)}`);
  // Whoever never opened a file of their folder played without it. The screen doesn't say which file, because the reader may be near.
  const unread = ['performer-a', 'performer-b'].flatMap(seat => filesIn(join(packet, seat)).map(file => slashes(relative(join(packet, seat), file))).filter(file => !run.seats[seat].files_read.some(path => slashes(path).endsWith(`/${file}`))).map(file => `${seat}/${file}`));
  saveJson(join(set.private, `not-opened-${id}.json`), unread);
  // What a performer says beside the role is kept for after the reading. Nobody in the scene got it.
  const beside = run.turns.filter(turn => turn.beside_role).length;
  console.log(`${called}: ${run.cast_turns_completed} contributions${beside ? `, ${beside} with words beside the role, kept in "private" for after the reading` : ''}${run.timed_out ? ', time limit reached, it stands as it is' : ''}${unread.length ? `. ${unread.length} file(s) not opened, listed in "private". Report this after the reading. It is no fault of the machinery, and nothing is repeated` : ''}`);
}
// Both scenes on one page, in an order drawn now. The key stays in "private" until the answer is there.
function forTheReader(set, step) {
  const about = readJson(join(slice, 'slice.json'));
  const order = randomInt(2) ? STEPS[step] : [...STEPS[step]].reverse();
  const text = order.map((id, i) => {
    const { names } = about.find(entry => entry.room === id);
    const run = readJson(join(set.out, 'runs', id, 'scene-run.json'));
    const said = run.turns.map(turn => [`${names[turn.seat]}: ${turn.raw_public?.trim() || '[says nothing]'}`, ...(turn.shown_props ?? []).map(prop => `[Everyone can now see: ${prop.label}]\n${String(prop.content ?? '').trim()}`)].join('\n'));
    return `=== ${'PQ'[i]} ===\n\n[${readFileSync(join(slice, id, 'opening.txt'), 'utf8').trim()}]\n\n${said.join('\n\n')}`;
  }).join('\n\n');
  writeFileSync(join(set.out, `for-the-reader-${step}.txt`), readFileSync(join(here, 'reader-page.txt'), 'utf8').replace('{{transcripts}}', () => text));
  // What the performers said beside their roles, for the Owner and the Critic once the reading is done.
  const beside = order.map((id, i) => {
    const { names } = about.find(entry => entry.room === id);
    const run = readJson(join(set.out, 'runs', id, 'scene-run.json'));
    const words = run.turns.flatMap((turn, n) => turn.beside_role ? [`Contribution ${n + 1}, beside the role of ${names[turn.seat]}:\n${[turn.beside_role.before, turn.beside_role.after].filter(Boolean).join('\n[the contribution]\n')}`] : []);
    return `=== ${'PQ'[i]} ===\n\n${words.join('\n\n') || '[nothing]'}`;
  }).join('\n\n');
  writeFileSync(join(set.private, `beside-the-role-${step}.txt`), `${beside}\n`);
  const key = join(set.private, `key-${step}.json`);
  // The random text keeps anyone from finding the key by trying both orders against its hash.
  saveJson(key, { P: order[0], Q: order[1], random: randomBytes(16).toString('hex') });
  writeFileSync(join(set.out, `key-${step}.sha256`), `${sha256(key)}  key-${step}.json\n`);
}
const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });

async function check(listed) {
  if (existsSync(stateFile)) stop(`${stateFile} exists: the check was already done here`);
  version();
  console.log(`frozen files: ${listed} of ${listed}, tools: ${PINNED.length} of ${PINNED.length} as pinned\nClaude Code ${VERSION}, Node ${process.version}, ${process.platform}`);
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  copyFileSync(join(source, 's2-sessions', 'start-session.mjs'), join(tools, 'start-session.mjs'));
  copyFileSync(join(source, 'bass-run', 'check-host-isolation.mjs'), join(tools, 'check-host-isolation.mjs'));

  // The whole slice once, with the real program, an invented login and a server on this machine that answers with fixed words.
  const trial = join(room, 'rehearsal');
  rmSync(trial, { recursive: true, force: true });
  mkdirSync(trial);
  const port = await freePort();
  const log = join(trial, 'requests.jsonl');
  const server = spawn(process.execPath, [join(here, 'standin-server.mjs'), String(port), log], { stdio: 'inherit' });
  process.on('exit', () => server.kill());
  await new Promise(done => setTimeout(done, 1000));
  const set = setting(trial, { [TOKEN]: 'sk-ant-oat01-invented', ANTHROPIC_BASE_URL: `http://127.0.0.1:${port}`, CLAUDE_LOGIN: `${TOKEN},ANTHROPIC_BASE_URL` });
  hostCheck(set, 'host-check');
  let calls = 0;
  for (const [step, ids] of Object.entries(STEPS)) {
    for (const id of ids) {
      scene(set, id, `rehearsal of ${id}`);
      const run = readJson(join(set.out, 'runs', id, 'scene-run.json'));
      const { turns } = readJson(join(slice, id, 'run.json'));
      if (run.cast_turns_completed !== turns) stop(`${id} isn't complete`);
      calls += run.cast_turns_completed;
      // The stand-in answers in every form that the driver reads. The scene must be the same words each time, and all else must stay out of it.
      if (run.turns.some((turn, n) => turn.raw_public !== `[nods] Line ${n + 1}` || turn.close_session !== (n === 7) || (turn.beside_role?.before === 'A LINE BESIDE THE ROLE.') !== (n < 3))) stop(`${id}: a contribution was not read as it was given`);
      // Each performer's folder must have arrived as it lies here, with its subfolders and nothing else.
      for (const seat of ['performer-a', 'performer-b']) {
        const there = filesIn(join(slice, id, seat)).map(file => slashes(relative(join(slice, id, seat), file)));
        const staged = run.seats[seat].staged_files.map(entry => slashes(entry.path ?? entry.file ?? entry)).sort();
        if (String(staged) !== String(there.sort())) stop(`${id}, ${seat}: the folder holds ${staged.join(', ')} instead of ${there.join(', ')}`);
      }
    }
    forTheReader(set, step);
    const page = readFileSync(join(set.out, `for-the-reader-${step}.txt`), 'utf8');
    if (readFileSync(join(set.private, `beside-the-role-${step}.txt`), 'utf8').split('A LINE BESIDE').length !== 7) stop(`the words beside the roles of ${step} are not all there`);
    if (page.includes('{{') || /\bk[1-4]\b|performer-|undefined|borrowed|mother-tongue|patterns\/|A LINE BESIDE|\[END\]|public_speech/.test(page)) stop(`the page for the reader of ${step} gives something away`);
  }
  // What was sent must be the frozen instruction, word for word, and no path may say what is tested.
  const sent = readFileSync(log, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line).b);
  if (!sent.some(body => body.includes(JSON.stringify(readFileSync(join(here, 'seat.txt'), 'utf8').trim()).slice(1, -1)))) stop('seat.txt did not arrive as written');
  // The other performer never gets words beside a role, but learns that the scene may end.
  const messages = sent.flatMap(body => { try { return (JSON.parse(body).messages ?? []).filter(m => m.role === 'user').flatMap(m => typeof m.content === 'string' ? [m.content] : m.content.map(part => part.text ?? '')).filter(text => /^Contribution \d+ is yours\./.test(text)); } catch { return []; } });
  if (!messages.length || messages.some(text => /A LINE BESIDE|\[END\]|public_speech/.test(text)) || !messages.some(text => /^Contribution 9 .*\n\nThe other performer:\n\n\[nods\] Line 8\n\nThe other performer is ready to end the scene here\.\s*$/s.test(text))) stop('a message to a performer is not as it should be');
  const paths = sent.flatMap(text => [...text.matchAll(/Primary working directory: (.*?)\\+n/g)].map(found => found[1]));
  const telling = paths.find(path => /tongues|language|evaluation|test|slice|promptbook|[\\/]k[1-4]\b/i.test(path));
  if (!paths.length || telling) stop(`a session is told a folder that says what is tested: ${telling ?? 'no path was found'}`);
  server.kill();
  rmSync(trial, { recursive: true, force: true });

  mkdirSync(results, { recursive: true });
  // The order of play within each step is drawn here, and nobody has to be told.
  const order = Object.fromEntries(Object.entries(STEPS).map(([step, ids]) => [step, randomInt(2) ? ids : [...ids].reverse()]));
  saveJson(stateFile, { schema: 'khai-first-slice@1', check: now(), host: `${process.platform} ${release()}, Node ${process.version}`, order, steps: {}, done: {} });
  console.log(`rehearsal: 8 of 8 sessions with a stand-in, ${calls} program calls, the most there can be\nCHECK PASSED. No model was called.`);
}

function play(step, yes) {
  if (!existsSync(stateFile)) stop('the check has not run here');
  if (!YES.test(yes ?? '')) stop(`${step} needs the link to the Owner's comment that allows it`);
  const state = readJson(stateFile);
  if (state.steps[step]) stop(`${step} ${state.steps[step].done ? 'is done' : 'was started and did not end'}. Nothing is repeated without a decision`);
  if (step === 'tongues') {
    if (!state.steps.language?.done) stop('language comes first, and it has to end well');
    if (state.steps.language.yes.toLowerCase() === yes.toLowerCase()) stop('tongues needs a decision of its own, made after the reading of language');
  }
  version();
  for (const key of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL', 'OPENAI_API_KEY', 'CODEX_API_KEY']) if (process.env[key]) stop(`${key} is set in this window. Only the subscription may be used`);
  if (!process.env[TOKEN]) stop(`${TOKEN} is not set in this window`);
  const set = setting(room, { [TOKEN]: process.env[TOKEN], CLAUDE_LOGIN: TOKEN });
  hostCheck(set, `host-check-${Object.keys(STEPS).indexOf(step) + 1}`);
  state.steps[step] = { started: now(), yes };
  saveJson(stateFile, state);
  state.order[step].forEach((id, i) => {
    // Noted before it starts, so that nothing can run twice by accident.
    state.done[id] = 'started';
    saveJson(stateFile, state);
    scene(set, id, `scene ${i + 1} of 2`);
    state.done[id] = 'done';
    saveJson(stateFile, state);
  });
  forTheReader(set, step);
  const leaks = filesIn(results).filter(file => readFileSync(file).includes(process.env[TOKEN]));
  if (leaks.length) stop(`the login stands in ${leaks.join(', ')}. Don't post or cast these files`);
  state.steps[step].done = now();
  saveJson(stateFile, state);
  writeFileSync(join(results, 'SHA256SUMS'), filesIn(results).filter(file => !file.endsWith('SHA256SUMS')).map(file => `${sha256(file)}  ${slashes(relative(results, file))}\n`).join(''));
  console.log(`STEP COMPLETE: ${step}. STOP HERE. Give ${join(results, `for-the-reader-${step}.txt`)} to the reader, and nothing else. Keep "private" and "results/runs" closed until the answer is there.`);
}

const what = process.argv[2];
try {
  if (what === 'check') await check(ready());
  else if (Object.hasOwn(STEPS, what ?? '')) { ready(); play(what, process.argv[3]); } else stop('usage: node run-slice.mjs <check | language <link> | tongues <link>>');
} catch (error) {
  if (!(error instanceof Stop)) throw error;
  console.error(`STOP: ${error.message}`);
  process.exit(1);
}
