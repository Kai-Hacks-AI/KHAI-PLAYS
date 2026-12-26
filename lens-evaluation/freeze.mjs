#!/usr/bin/env node
// The frozen inputs of the lens tests (#473), and the check of a machine before the first session. No model is called.
//   node freeze.mjs write                                          writes the four lists in freeze/ again. For Preview Panel only
//   node freeze.mjs check <grimm|andersen> <with-ten|without-ten>  hashes, versions, tests and all test sessions of this lens once with stand-ins
// The Owner's answer on #473 decides between with-ten and without-ten. The two lists of a lens differ in one line, the list of the tales.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, '..');
const FORMS = ['with-ten', 'without-ten'];
const OWN = { grimm: ['contrast-de.md', 'hosts/host-de.md'], andersen: ['contrast-da.md', 'hosts/host-da.md', 'hosts/host-de.md'] };
const VERSIONS = { claude: '2.1.358', codex: '0.179.0' };
const frozen = (lens, form) => [
  ...[...OWN[lens], 'messages/run-0.txt', 'messages/run-scene.txt', 'readings/KEY.tsv', `readings/excluded-tales-${form}.txt`, 'readings/facts-run-0.txt', 'readings/facts.txt',
    'readings/moves.txt', 'readings/reader-check.txt', 'readings/tones.txt', 'freeze.mjs', 'rehearse.mjs', 'sessions.mjs', 'sessions.test.mjs'].map(name => `lens-evaluation/${name}`),
  'bass-run/check-host-isolation.mjs', 'isolation-standin/codex-standin.mjs', 'isolation-standin/standin-server.mjs', 'overlap-check/overlap.mjs', 's2-sessions/start-session.mjs',
  'tongues-run/builtin-subscription.json', 'tongues-run/programs/package-lock.json', 'tongues-run/programs/package.json',
].sort();
const listOf = (lens, form) => join(here, 'freeze', `${lens}-${form}.txt`);
const sha256 = data => createHash('sha256').update(data).digest('hex');
const listed = (lens, form) => frozen(lens, form).map(name => `${sha256(readFileSync(join(source, name)))}  ${name}\n`).join('');

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(1);
}

function write() {
  for (const lens of Object.keys(OWN)) for (const form of FORMS) {
    writeFileSync(listOf(lens, form), listed(lens, form));
    console.log(`${sha256(readFileSync(listOf(lens, form)))}  freeze/${lens}-${form}.txt`);
  }
}

function check(lens, form) {
  const room = resolve(source, '..');
  const way = relative(realpathSync(homedir()), room);
  if (way === '' || (!way.startsWith('..') && !isAbsolute(way))) stop(`${room} lies inside the user profile`);
  const list = readFileSync(listOf(lens, form), 'utf8');
  const wrong = list.trim().split('\n').filter((line, i) => line !== listed(lens, form).split('\n')[i]);
  if (wrong.length || list !== listed(lens, form)) stop(`not the frozen files, or git has changed their line ends:\n${wrong.join('\n')}`);
  console.log(`frozen files: ${list.trim().split('\n').length} as listed in freeze/${lens}-${form}.txt, ${sha256(list)}`);

  const programs = join(room, 'programs', 'node_modules');
  const claude = join(programs, '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
  const codex = join(programs, '@openai', 'codex', 'bin', 'codex.js');
  const home = join(room, 'version-home');
  mkdirSync(home, { recursive: true });
  const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL'];
  const env = { ...Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]])), HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: home, CODEX_HOME: home, TEMP: home, TMP: home, TMPDIR: home };
  const ask = (file, args) => /\d+\.\d+\.\d+/.exec(spawnSync(file, args, { cwd: home, env, encoding: 'utf8', windowsHide: true }).stdout ?? '')?.[0];
  const found = { claude: ask(claude, ['--version']), codex: ask(process.execPath, [codex, '--version']) };
  for (const [name, version] of Object.entries(VERSIONS)) if (found[name] !== version) stop(`${name} is ${found[name] ?? 'not running'}, not ${version}`);
  console.log(`Claude Code ${found.claude}, Codex ${found.codex}, Node ${process.version}, ${process.platform}`);

  const run = (what, args, more = {}) => { if (spawnSync(process.execPath, args, { cwd: home, env: { ...env, ...more }, stdio: 'inherit', windowsHide: true }).status !== 0) stop(`${what} failed`); };
  run('the tests of the preparation', ['--test', '--test-reporter', 'dot', join(here, 'sessions.test.mjs')]);
  const tools = join(room, 'tools');
  rmSync(tools, { recursive: true, force: true });
  mkdirSync(tools);
  copyFileSync(join(source, 's2-sessions', 'start-session.mjs'), join(tools, 'start-session.mjs'));
  copyFileSync(join(source, 'bass-run', 'check-host-isolation.mjs'), join(tools, 'check-host-isolation.mjs'));
  const rehearsal = join(room, `rehearsal-${lens}-${form}`);
  if (existsSync(rehearsal)) stop(`${rehearsal} exists already`);
  run('the rehearsal', [join(here, 'rehearse.mjs'), rehearsal, tools, join(here, 'readings', `excluded-tales-${form}.txt`), ...(lens === 'andersen' ? ['second'] : [])],
    { CLAUDE_CMD: claude, CODEX_CMD: codex, REPO: source, BUILTIN_FILE: join(source, 'tongues-run', 'builtin-subscription.json') });
  rmSync(home, { recursive: true, force: true });
  console.log(`CHECK PASSED for ${lens}, ${form}. No model was called.`);
}

const [command, lens, form] = process.argv.slice(2);
if (command === 'write' && !lens) write();
else if (command === 'check' && Object.hasOwn(OWN, lens ?? '') && FORMS.includes(form)) check(lens, form);
else stop('usage: node freeze.mjs check <grimm|andersen> <with-ten|without-ten>');
