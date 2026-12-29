import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { dryRun, NEUTRAL } from './dry-run.ts';
import { emptyFolder, inventedLogin } from './fixture.ts';
import type { Stage } from './session.ts';

const fake = fileURLToPath(new URL('./fake-program.ts', import.meta.url));

async function dry(t: TestContext, mode: string, login = inventedLogin(), more: Record<string, string> = {}) {
  const root = emptyFolder(t);
  const store = join(root, 'home', 'logins', 'claude-code');
  mkdirSync(store, { recursive: true });
  mkdirSync(join(root, 'rooms'));
  writeFileSync(join(store, '.credentials.json'), login);
  const adapter = claudeCode({ managed: [] });
  adapter.find = (_, version) => ({ file: process.execPath, first: [fake, mode], version });
  const lines: string[] = [];
  const on: Stage = {
    home: join(root, 'home'), machine: { clone: root, rooms: join(root, 'rooms'), programs: root }, adapters: { 'Claude Code': adapter },
    environment: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, SYSTEMDRIVE: process.env.SYSTEMDRIVE, ...more }, profile: join('/', 'nobody'), say: line => { lines.push(line); },
  };
  const good = await dryRun(on, adapter, { version: '2.1.351', model: 'claude-sonnet-5-6', effort: 'medium' });
  const [room] = readdirSync(join(root, 'rooms'));
  return { good, said: lines.join('\n'), room: join(root, 'rooms', room), store };
}

test('it says that a reading would count, and what the login adds to the notes', async t => {
  const { good, said, room } = await dry(t, 'notes for itself');
  assert.equal(good, true);
  assert.match(said, /also attachment credential_org/);
  assert.match(said, /the same as without the login, line for line and in the same order/);
  assert.match(said, /would count\.[\s\S]*never counts/);
  assert.equal(readFileSync(join(room, 'message.txt'), 'utf8'), NEUTRAL);
  assert.equal(readFileSync(join(room, 'dry-run.txt'), 'utf8'), `${said}\n`);
  for (const none of ['begun.txt', 'record', 'config/.credentials.json']) assert.equal(existsSync(join(room, none)), false, none);
});

test('what the model got beside the message is shown, and nobody\'s address with it', async t => {
  const one = await dry(t, 'tells whose login it is');
  assert.equal(one.good, false);
  assert.match(one.said, /NOT the same[\s\S]*more: {2}The address is <address>[\s\S]*would NOT count: another message/);
  assert.ok(!one.said.includes('nobody@example.org'));
  const two = await dry(t, 'a word more of its own');
  assert.match(two.said, /1 lines more, 0 fewer[\s\S]*Be kind\.[\s\S]*would NOT count/);
  assert.match((await dry(t, 'no word of what stood before')).said, /don't show everything[\s\S]*would NOT count/);
  assert.match((await dry(t, 'another model')).said, /differs in: model[\s\S]*would NOT count/);
  assert.match((await dry(t, 'keeps the login')).said, /The login stands in .*debug\.log[\s\S]*would NOT count/);
});

test('the same lines in another order are told as that, and would not count', async t => {
  const { good, said } = await dry(t, 'its own words in another order');
  assert.equal(good, false);
  assert.match(said, /NOT the same as without the login: the same lines in another order, from line 2 on\n {2}without the login: You are an agent\.\n {2}with the login: Be brief\.\n[\s\S]*would NOT count: another message/);
  assert.doesNotMatch(said, /more:|fewer:|line for line/);
});

test('a login that has run out is renewed here and comes back', async t => {
  const { store } = await dry(t, 'renews', inventedLogin().replace('4102444800000', '1000'));
  assert.match(readFileSync(join(store, '.credentials.json'), 'utf8'), /RENEWED1/);
});

test('a key that is billed by use stops it', async t => {
  await assert.rejects(dry(t, 'good', inventedLogin(), { ANTHROPIC_API_KEY: 'x' }), (error: unknown) => error instanceof Stop && /ANTHROPIC_API_KEY/.test(error.message));
});
