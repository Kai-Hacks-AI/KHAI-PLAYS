import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { emptyFolder } from './fixture.ts';
import { alive, fewVariables, run } from './run.ts';

function starts(t: TestContext, code: string, more: Partial<Parameters<typeof run>[0]> = {}) {
  const folder = emptyFolder(t);
  const said = join(folder, 'said'), errors = join(folder, 'errors');
  return { folder, said, errors, done: run({ program: { file: process.execPath, first: ['-e', code], version: '1' }, words: [], cwd: folder, env: fewVariables(process.env), input: '', milliseconds: 20_000, said, errors, ...more }) };
}

test('T3: only the named variables arrive', () => {
  const given = { Path: 'p', SYSTEMDRIVE: 'C:', SystemRoot: 'r', LANG: 'da', HOME: 'h', USERPROFILE: 'u', USERNAME: 'n', HTTPS_PROXY: 'x', https_proxy: 'x', NO_PROXY: 'x', NODE_EXTRA_CA_CERTS: 'x', NODE_OPTIONS: 'x', ANTHROPIC_API_KEY: 'x', ANTHROPIC_BASE_URL: 'x', CLAUDE_CODE_X: 'x', WINDIR: '' };
  assert.deepEqual(fewVariables(given), { Path: 'p', SYSTEMDRIVE: 'C:', SystemRoot: 'r', LANG: 'da' });
});

test('it gives the message unchanged and keeps all that was said', async t => {
  const one = starts(t, 'process.stdin.on("data", d => process.stdout.write(d)); process.stderr.write("æ"); process.exitCode = 4', { input: 'Læs «dette».\r\n' });
  const { began, milliseconds, exitCode, end } = await one.done;
  assert.deepEqual([exitCode, end], [4, 'ended']);
  assert.ok(began && milliseconds >= 0);
  assert.equal(readFileSync(one.said, 'utf8'), 'Læs «dette».\r\n');
  assert.equal(readFileSync(one.errors, 'utf8'), 'æ');
});

test('a long answer arrives whole', async t => {
  const one = starts(t, 'process.stdout.write("x".repeat(20_000_000))');
  await one.done;
  assert.equal(readFileSync(one.said).length, 20_000_000);
});

test('it passes words as they are, also an empty one, without a shell', async t => {
  const words = ['--tools', '', 'a b', '"', '$HOME', '%PATH%', 'x\\'];
  const one = starts(t, 'process.stdout.write(JSON.stringify([process.argv.slice(1), process.cwd()]))', { words: ['--', ...words] });
  await one.done;
  assert.deepEqual(JSON.parse(readFileSync(one.said, 'utf8'))[0].filter((word: string) => word !== '--'), words);
});

test('a program that isn\'t there was not started', async t => {
  const { began, end, exitCode } = await starts(t, '', { program: { file: join(emptyFolder(t), 'nothing'), first: [], version: '1' } }).done;
  assert.deepEqual([began, end, exitCode], [null, 'not started', null]);
});

const family = 'const c = require("node:child_process").spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "inherit" }); require("node:fs").writeFileSync("pids", process.pid + " " + c.pid);';
const gone = async (folder: string) => {
  const pids = readFileSync(join(folder, 'pids'), 'utf8').split(' ').map(Number);
  assert.equal(pids.length, 2);
  for (let tries = 0; pids.some(alive) && tries < 50; tries++) await new Promise(done => setTimeout(done, 100));
  assert.deepEqual(pids.filter(alive), []);
};

test('after the limit the program and the one that it started are both gone', async t => {
  const one = starts(t, `${family} setInterval(() => {}, 1000)`, { milliseconds: 1500 });
  const { end, milliseconds } = await one.done;
  assert.equal(end, 'time limit');
  assert.ok(milliseconds >= 1500 && milliseconds < 15_000);
  await gone(one.folder);
});

test('somebody stops it: both are gone too', async t => {
  const stop = new AbortController();
  const one = starts(t, `${family} setInterval(() => {}, 1000)`, { stop: stop.signal });
  setTimeout(() => stop.abort(), 1000);
  assert.equal((await one.done).end, 'stopped');
  await gone(one.folder);
});

test('a stop that came before the start starts nothing', async t => {
  const one = starts(t, 'require("node:fs").writeFileSync("ran", "")', { stop: AbortSignal.abort() });
  assert.deepEqual([(await one.done).end, (await one.done).began], ['stopped', null]);
});

test('a child that stays behind holds nothing up', { skip: process.platform === 'win32' ? 'Windows no longer knows whose child it was' : false }, async t => {
  const one = starts(t, `${family} process.exit(0)`);
  const { end, milliseconds } = await one.done;
  assert.equal(end, 'ended');
  assert.ok(milliseconds < 15_000);
  await gone(one.folder);
});

test('what was said earlier is never written over', async t => {
  const one = starts(t, '');
  await one.done;
  writeFileSync(one.said, 'the only reading');
  await assert.rejects(run({ program: { file: process.execPath, first: ['-e', ''], version: '1' }, words: [], cwd: one.folder, env: fewVariables(process.env), input: '', milliseconds: 1000, said: one.said, errors: one.errors }));
  assert.equal(readFileSync(one.said, 'utf8'), 'the only reading');
});

test('it hears each whole line as it is said, and can interrupt the program at once', async t => {
  const heard: string[] = [];
  const one = starts(t, 'process.stdout.write("æ one\\ntw"); setTimeout(() => process.stdout.write("o\\nthree\\n"), 200); setInterval(() => {}, 1000)', { watch: async line => { heard.push(line); return line !== 'two'; } });
  const { end, milliseconds } = await one.done;
  assert.equal(end, 'interrupted');
  assert.deepEqual(heard, ['æ one', 'two']);
  assert.ok(milliseconds < 15_000);
  const two = starts(t, 'console.log("x"); setInterval(() => {}, 1000)', { watch: () => { throw new Error('no'); } });
  assert.equal((await two.done).end, 'interrupted', 'who can\'t hear doesn\'t let it go on');
  const three = starts(t, 'console.log("x")', { watch: () => true });
  assert.equal((await three.done).end, 'ended');
});
