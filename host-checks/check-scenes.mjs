#!/usr/bin/env node
// Checks on the test machine that the scenes of #438 can run there. No model is called and nothing is downloaded.
// node check-scenes.mjs <tests|rehearsal|both> <new folder outside the user profile> [folder with the packets]
//   tests      the 20 tests of the scene driver v3.2
//   rehearsal  every packet once through the driver, with a stand-in program in place of the model
// Without the last argument it takes the 44 packets in scene-packets/packets.
// Everything is written into the new folder, and the temporary files of the driver go there too.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const scenes = resolve(here, '..', 'scene-packets');
const HASHES = {
  'scene-driver.mjs': '815eae03a8dad0e3983d733ca922aceb415ff9d03f7064dadeb21c3d5a5724d1',
  'scene-driver.test.mjs': 'be602be20e6ed1c1fdbea8d7f5ad31baecd59048dde291208af4b74351013adb',
  'scene-stub-agent.mjs': '1565a9e7310f7a329e58edfc546bcdbf9f98b7a882b36d062cc988a56f467e19',
};
const TESTS = 20;

function stop(message) {
  console.error(`STOP: ${message}`);
  process.exit(2);
}
const sha256 = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const filesIn = folder => readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => relative(folder, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .sort();

const [what, folder, given] = process.argv.slice(2);
const packets = given ? resolve(given) : join(scenes, 'packets');
if (!['tests', 'rehearsal', 'both'].includes(what) || !folder) stop('Usage: node check-scenes.mjs <tests|rehearsal|both> <new folder> [folder with the packets]');
if (!existsSync(join(packets, 'SHA256SUMS'))) stop(`${packets} has no SHA256SUMS`);
const room = resolve(folder);
if (existsSync(room)) stop(`${room} exists already`);
const fromHome = relative(realpathSync(homedir()), room);
if (!isAbsolute(fromHome) && !fromHome.startsWith('..')) stop(`${room} lies inside the user profile`);
for (const [file, hash] of Object.entries(HASHES)) if (sha256(join(here, file)) !== hash) stop(`${file} is not the file of #438`);

const temp = join(room, 'temp');
mkdirSync(temp, { recursive: true });
// Only what a program needs to start at all. A login on this machine is not passed on.
const keep = ['PATH', 'Path', 'PATHEXT', 'SystemRoot', 'SYSTEMROOT', 'WINDIR', 'windir', 'ComSpec', 'COMSPEC', 'LANG', 'LC_ALL'];
const env = { ...Object.fromEntries(keep.filter(key => process.env[key]).map(key => [key, process.env[key]])), TEMP: temp, TMP: temp, TMPDIR: temp };
const node = (...args) => spawnSync(process.execPath, args, { cwd: room, env, encoding: 'utf8', maxBuffer: 1 << 28 });

function driverTests() {
  const run = node('--test', '--test-reporter=tap', join(here, 'scene-driver.test.mjs'));
  const count = name => Number(new RegExp(`^# ${name} (\\d+)`, 'm').exec(run.stdout)?.[1] ?? -1);
  const good = run.status === 0 && count('pass') === TESTS && count('tests') === TESTS;
  if (!good) console.log(`${run.stdout}\n${run.stderr}`);
  console.log(`driver tests: ${count('pass')} of ${TESTS} pass, ${count('fail')} fail, ${count('skipped')} skipped`);
  return good;
}

function rehearsal() {
  const listed = readFileSync(join(packets, 'SHA256SUMS'), 'utf8').trim().split('\n').map(line => line.split('  '));
  for (const [hash, file] of listed) if (sha256(join(packets, file)) !== hash) stop(`${file} is not the listed one. Git may have changed its line ends`);
  const expected = listed.map(([, file]) => file).concat('SHA256SUMS').sort();
  if (filesIn(packets).join('\n') !== expected.join('\n')) stop('The folder with the packets holds other files than its list');
  const seat = join(packets, 'seat.txt');
  const agent = join(scenes, 'seat-only-agent.mjs');
  const names = readdirSync(packets).filter(name => /^p-\d\d$/.test(name)).sort();
  let failed = 0;
  for (const name of names) {
    const packet = join(packets, name);
    const opening = readFileSync(join(packet, 'opening.txt'), 'utf8').replace(/\n+$/, '');
    const out = join(room, 'runs', name);
    const start = ['first', 'next'].flatMap(when => [agent, '--append-system-prompt-file', seat].map(word => `--${when}-arg=${word}`));
    const run = node(join(here, 'scene-driver.mjs'), '--scene-id', name, '--out-dir', out, '--agent-cmd', process.execPath, ...start,
      '--model', 'stub-model-1', '--program-version', '2.0.0-stub',
      '--director-dir', join(packet, 'director'), '--performer-a-dir', join(packet, 'performer-a'), '--performer-b-dir', join(packet, 'performer-b'),
      '--opening-prompt', opening, '--max-turns', '12');
    const wrong = run.status === 0 ? problems(packet, out, opening) : [`the driver ended with ${run.status}: ${run.stdout}${run.stderr}`];
    if (wrong.length) {
      failed++;
      console.log(`FAIL ${name}: ${wrong.join('; ')}`);
    }
  }
  console.log(`rehearsal: ${names.length - failed} of ${names.length} packets pass`);
  return names.length > 0 && failed === 0;
}

// Each seat must get its packet byte for byte, and the Director the opening.
function problems(packet, out, opening) {
  const wrong = [];
  const log = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
  for (const [seat, meta] of Object.entries(log.seats)) {
    const want = filesIn(join(packet, seat)).map(file => `${file} ${sha256(join(packet, seat, file))}`);
    const got = meta.staged_files.map(file => `${file.path} ${file.sha256}`).sort();
    if (want.sort().join('\n') !== got.join('\n')) wrong.push(`${seat} got other files`);
  }
  const first = readdirSync(join(out, 'raw')).find(file => /director-t0.*stdin/.test(file));
  if (JSON.parse(readFileSync(join(out, 'raw', first), 'utf8')).opening_prompt !== opening) wrong.push('the Director got another opening');
  if (log.cast_turns_completed !== 12) wrong.push(`${log.cast_turns_completed} turns instead of 12`);
  if (log.harness_faults.length) wrong.push(`faults: ${JSON.stringify(log.harness_faults)}`);
  if (log.undelivered_cues.length) wrong.push('somebody missed a line');
  return wrong;
}

console.log(`${process.platform}, Node ${process.version}, driver ${HASHES['scene-driver.mjs'].slice(0, 8)}, packets ${sha256(join(packets, 'SHA256SUMS')).slice(0, 8)}`);
let good = true;
if (what !== 'rehearsal') good = driverTests() && good;
if (what !== 'tests') good = rehearsal() && good;
const left = readdirSync(temp);
console.log(`temporary files left behind: ${left.length}${left.length ? ` (${left.join(', ')})` : ''}`);
console.log(good ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(good ? 0 : 1);
