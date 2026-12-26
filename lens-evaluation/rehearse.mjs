#!/usr/bin/env node
// Goes through all test sessions of one lens, 21 for the first and 29 for the second, with the real programs, an invented lens and stand-in servers. No model is reached.
//   node rehearse.mjs <new folder outside any repository> <folder with start-session.mjs and check-host-isolation.mjs> <list of the tales> [second]
// Set CLAUDE_CMD, CODEX_CMD, REPO and BUILTIN_FILE as for start-session.mjs. No other variable is passed on, and the logins are invented here.
// Claude Code gets a subscription token as in the real test, because it then lists one Skill more than with a key.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const standins = join(here, '..', 'isolation-standin');
const [outArg, starterArg, tales, which] = process.argv.slice(2);
const stop = message => { console.error(message); process.exit(2); };
if (!outArg || !starterArg || !tales || ![undefined, 'second'].includes(which)) stop('Usage: node rehearse.mjs <new folder> <folder with start-session.mjs and check-host-isolation.mjs> <list of the tales> [second]');
const expected = which ? 29 : 21;
for (const name of ['CLAUDE_CMD', 'CODEX_CMD', 'REPO', 'BUILTIN_FILE']) if (!process.env[name]) stop(`Set ${name} first`);
const out = resolve(outArg);
if (existsSync(out)) stop(`${out} exists already`);
const put = (name, text) => { mkdirSync(dirname(join(out, name)), { recursive: true }); writeFileSync(join(out, name), text); return join(out, name); };

// An invented lens and invented texts for the reader's checks. The scenes and the second Pitch are the frozen ones.
const file = (type, body) => `---\ntitle: Probe der Brüder Grimm\ntype: ${type}\nlanguage: de\nowner: patterns/grimm/play.md\n---\n\n## Owner\n\nEr gehört zum [Probestück](../play.md).\n\n${body}\n`;
for (const lens of which ? ['lens', 'other-lens'] : ['lens']) {
  put(`${lens}/play.md`, '---\ntitle: Grimm, eine Probe\ntype: play\nlanguage: de\n---\n\n## Estate\n\nEin leeres Zimmer, in dem [jemand erzählt](process/telling.md).\n');
  put(`${lens}/process/telling.md`, file('process', `## Direction\n\nJemand geht hinaus und kommt verändert zurück, ${lens}.`));
  put(`${lens}/position/teller.md`, file('position', '## Has\n\nEinen Stuhl und Zeit.'));
  put(`${lens}/pitch/grimm.md`, file('pitch', '## Tenor\n\nKurz und trocken.'));
  put(`${lens}/sourcebook.md`, 'SOURCEBOOK');
}
put('host.md', readFileSync(join(here, 'hosts', which ? 'host-da.md' : 'host-de.md'), 'utf8'));
if (which) put('other-host.md', readFileSync(join(here, 'hosts', 'host-de.md'), 'utf8'));
for (const check of [1, 2]) for (const name of ['a', 'b', 'c', 'd']) put(`texts-${check}/${name}.txt`, `Probetext ${name} für Prüfung ${check}.\n`);

const freePort = () => new Promise(done => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => done(port)); }); });
const ports = { claude: await freePort(), codex: await freePort() };
const logs = { claude: join(out, 'claude-requests.jsonl'), codex: join(out, 'codex-requests.jsonl') };
const servers = [
  spawn(process.execPath, [join(standins, 'standin-server.mjs'), String(ports.claude), logs.claude], { stdio: 'inherit' }),
  spawn(process.execPath, [join(standins, 'codex-standin.mjs'), String(ports.codex), logs.codex, 'plain'], { stdio: 'inherit' }),
];
process.on('exit', () => servers.forEach(server => server.kill()));
await new Promise(done => setTimeout(done, 1000));

// Codex takes its address only from its own settings, so for the rehearsal a small script puts it in front.
const codex = resolve(process.env.CODEX_CMD);
const [program, first] = /\.[cm]?js$/.test(codex) ? [process.execPath, [codex]] : [codex, []];
const wrapper = put('codex-standin-start.mjs', `import { spawnSync } from 'node:child_process';\nconst run = spawnSync(${JSON.stringify(program)}, [...${JSON.stringify(first)}, '-c', 'openai_base_url="http://127.0.0.1:${ports.codex}/v1"', ...process.argv.slice(2)], { stdio: 'inherit' });\nprocess.exit(run.status ?? 1);\n`);
const keep = ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'ComSpec', 'PATHEXT', 'TEMP', 'TMP', 'LANG', 'HOME', 'USERPROFILE'];
const env = {
  ...Object.fromEntries(keep.filter(name => process.env[name]).map(name => [name, process.env[name]])),
  SESSIONS: join(out, 'sessions'), REPO: resolve(process.env.REPO), CLAUDE_CMD: resolve(process.env.CLAUDE_CMD), CODEX_CMD: wrapper,
  BUILTIN_FILE: resolve(process.env.BUILTIN_FILE), CLAUDE_CODE_OAUTH_TOKEN: 'sk-ant-oat01-invented', ANTHROPIC_BASE_URL: `http://127.0.0.1:${ports.claude}`, CODEX_API_KEY: 'sk-invented',
  CLAUDE_LOGIN: 'CLAUDE_CODE_OAUTH_TOKEN,ANTHROPIC_BASE_URL', CODEX_LOGIN: 'CODEX_API_KEY',
};
mkdirSync(env.SESSIONS);

const wrong = [];
const counts = { check: 0, run: 0, reading: 0 };
function prepare(...args) {
  const done = spawnSync(process.execPath, [join(here, 'sessions.mjs'), ...args], { encoding: 'utf8' });
  if (done.status !== 0) stop(`sessions.mjs ${args[0]}: ${done.stderr}`);
}
function session(kind, part, name, prompt, files) {
  const target = join(out, 'answers', name);
  const done = spawnSync(process.execPath, [join(resolve(starterArg), 'start-session.mjs'), kind, name, prompt, target, ...(files ? [files] : [])], { env, encoding: 'utf8' });
  counts[part] += 1;
  const faults = [];
  if (done.status !== 0) faults.push(`ended with ${done.status}: ${(done.stdout + done.stderr).trim().split('\n').slice(-3).join(' | ')}`);
  else {
    const receipt = JSON.parse(readFileSync(join(target, 'host-isolation-check.json'), 'utf8'));
    if (receipt.verdict !== 'PASS') faults.push(`receipt says ${receipt.verdict}`);
    // The stand-in must have received the message exactly as it stands in the file.
    const wanted = JSON.stringify(readFileSync(prompt, 'utf8').trim()).slice(1, -1);
    if (!readFileSync(files ? logs.claude : logs.codex, 'utf8').split('\n').filter(Boolean).some(line => JSON.parse(line).b.includes(wanted))) faults.push('its message did not arrive as written');
  }
  console.log(`${faults.length ? 'FAIL' : 'ok  '} ${name}${faults.length ? `: ${faults.join('; ')}` : ''}`);
  if (faults.length) wrong.push(name);
}

prepare('runs', '--lens', join(out, 'lens'), '--host', join(out, 'host.md'), '--contrast', join(here, which ? 'contrast-da.md' : 'contrast-de.md'), '--out', join(out, 'runs'), ...(which ? ['--other-lens', join(out, 'other-lens'), '--other-host', join(out, 'other-host.md')] : []));
const order = JSON.parse(readFileSync(join(out, 'runs', 'manifest.json'), 'utf8')).version_draw_order;
for (const n of [1, 2]) {
  prepare('check', '--texts', join(out, `texts-${n}`), '--out', join(out, `check-${n}`));
  session('reading-blind', 'check', `check-${n}`, join(out, `check-${n}`, 'reader-check.txt'));
}
session('pattern-alone', 'run', 'run-0', join(here, 'messages', 'run-0.txt'), join(out, 'runs', 'run-0'));
if (!wrong.length) {
  prepare('reading-0', '--tales', resolve(tales), '--answers', join(out, 'answers'), '--out', join(out, 'reading-0'), '--rehearsal');
  session('reading-blind', 'reading', 'reading-0', join(out, 'reading-0', 'run-0.txt'));
}
for (const run of order) session('pattern-alone', 'run', run, join(here, 'messages', 'run-scene.txt'), join(out, 'runs', run));
if (!wrong.length) {
  prepare('readings', '--tales', resolve(tales), '--runs', join(out, 'runs'), '--answers', join(out, 'answers'), '--out', join(out, 'readings'), '--rehearsal');
  for (const letter of JSON.parse(readFileSync(join(out, 'readings', 'key.json'), 'utf8')).order) session('reading-blind', 'reading', `reading-${letter}`, join(out, 'readings', 'packets', `${letter}.txt`));
}
const total = counts.check + counts.run + counts.reading;
const pass = !wrong.length && total === expected;
console.log(`${counts.check} checks of the reader, ${counts.run} runs, ${counts.reading} readings, ${total} of ${expected} sessions`);
console.log(`RESULT: ${pass ? 'PASS' : 'FAIL'}`);
process.exit(pass ? 0 : 1);
