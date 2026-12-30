import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { makeLink } from '@kaihacksai/kaal-hosts';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { emptyFolder, inventedLogin } from './fixture.ts';
import { filesWith, lend, refuseBilledKeys } from './login.ts';
import { makeRoom, roomOf } from './room.ts';

const { login: kind } = claudeCode();
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
function stage(t: TestContext, text = inventedLogin()) {
  const root = emptyFolder(t);
  const store = join(root, 'logins');
  mkdirSync(store);
  writeFileSync(join(store, kind.file), text);
  const room = roomOf(join(root, 'rooms'), 'a');
  makeRoom(room, 'x');
  return { store, room, rooms: join(root, 'rooms'), kept: join(store, kind.file), lent: join(room.config, kind.file) };
}

test('the login is lent for the run and is gone afterwards', async t => {
  const one = stage(t);
  const { result } = await lend(kind, one.store, one.room, one.rooms, async secrets => {
    assert.equal(readFileSync(one.lent, 'utf8'), inventedLogin());
    if (process.platform !== 'win32') assert.equal(statSync(one.lent).mode & 0o777, 0o600);
    assert.equal(secrets.length, 2);
    return 7;
  });
  assert.equal(result, 7);
  assert.equal(existsSync(one.lent), false);
  assert.equal(readFileSync(one.kept, 'utf8'), inventedLogin());
});

test('a renewed login goes back, also when the session fails', async t => {
  const one = stage(t);
  const renewed = inventedLogin('B');
  await assert.rejects(lend(kind, one.store, one.room, one.rooms, async () => { writeFileSync(one.lent, renewed); throw new Error('it failed'); }), /it failed/);
  assert.equal(readFileSync(one.kept, 'utf8'), renewed);
  assert.equal(existsSync(one.lent), false);
  if (process.platform !== 'win32') assert.equal(statSync(one.kept).mode & 0o777, 0o600);
  await lend(kind, one.store, one.room, one.rooms, async () => 1);
});

test('the old and the renewed login are both searched for', async t => {
  const one = stage(t);
  const { secrets } = await lend(kind, one.store, one.room, one.rooms, async () => { writeFileSync(one.lent, inventedLogin('B')); });
  assert.equal(new Set(secrets).size, 4);
});

test('a broken, missing or billed login never takes the place of the good one', async t => {
  for (const text of ['{', '{}', JSON.stringify({ claudeAiOauth: { accessToken: 'sk-ant-api03-x' } }), null]) {
    const one = stage(t);
    const { problem } = await lend(kind, one.store, one.room, one.rooms, async () => { if (text !== null) writeFileSync(one.lent, text); else rmSync(one.lent); });
    assert.match(problem!, /khai-plays login/);
    assert.equal(readFileSync(one.kept, 'utf8'), inventedLogin());
    assert.equal(existsSync(one.lent), false);
  }
});

test('two sessions can\'t borrow at once, and a lock left behind is told', async t => {
  const one = stage(t);
  const two = roomOf(one.rooms, 'b');
  makeRoom(two, 'x');
  await lend(kind, one.store, one.room, one.rooms, async () => {
    await assert.rejects(lend(kind, one.store, two, one.rooms, async () => assert.fail('it ran')), stops(/another session.*\.lock/s));
    assert.equal(existsSync(join(two.config, kind.file)), false);
  });
  // The runner was ended: the lock and the lent login stayed.
  writeFileSync(`${one.kept}.lock`, '');
  writeFileSync(one.lent, inventedLogin('B'));
  await assert.rejects(lend(kind, one.store, two, one.rooms, async () => assert.fail('it ran')), stops(/still lies in a/));
  // One of the two rooms of a play lies a step deeper.
  const deep = roomOf(join(one.rooms, 'c'), 'performer-2');
  makeRoom(deep, 'x');
  writeFileSync(join(deep.config, kind.file), inventedLogin('B'));
  await assert.rejects(lend(kind, one.store, two, one.rooms, async () => assert.fail('it ran')), stops(/still lies in c.performer-2/));
  rmSync(join(deep.config, kind.file));
  assert.equal(existsSync(`${one.kept}.lock`), true, 'it gives nothing away by itself');
  assert.equal(existsSync(one.lent), true);
});

test('no login, or one that is billed by use, starts nothing', async t => {
  const never = async () => assert.fail('it ran');
  const none = stage(t);
  await assert.rejects(lend(kind, emptyFolder(t), none.room, none.rooms, never), stops(/khai-plays login/));
  for (const [text, words] of [
    ['x', /can't be read/], ['null', /can't be read/], ['{"claudeAiOauth":{"accessToken":""}}', /can't be read/],
    [JSON.stringify({ claudeAiOauth: { ...JSON.parse(inventedLogin()).claudeAiOauth, accessToken: `sk-ant-api03-${'x'.repeat(40)}` } }), /billed/],
    [JSON.stringify({ ...JSON.parse(inventedLogin()), primaryApiKey: 'x' }), /billed/],
    [JSON.stringify({ claudeAiOauth: { ...JSON.parse(inventedLogin()).claudeAiOauth, scopes: ['org:read_only'] } }), /subscription/],
  ] as const) {
    const one = stage(t, text);
    await assert.rejects(lend(kind, one.store, one.room, one.rooms, never), stops(words));
    assert.equal(existsSync(one.lent), false);
  }
});

test('a billed key in the environment stops it, in any spelling', () => {
  refuseBilledKeys({ PATH: 'x', ANTHROPIC_API_KEY: '' }, kind.refused);
  for (const name of ['ANTHROPIC_API_KEY', 'anthropic_api_key', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY']) {
    assert.throws(() => refuseBilledKeys({ [name]: 'x-secret' }, kind.refused), (error: unknown) => stops(new RegExp(name))(error) && !(error as Error).message.includes('x-secret'));
  }
});

test('the login is found wherever it is kept, also in pieces and in JSON', t => {
  const secret = JSON.parse(inventedLogin()).claudeAiOauth.accessToken as string;
  const escaped = [...secret].map(sign => `\\u${sign.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
  for (const [name, data, found] of [
    ['whole', secret, true], ['in a line', `x${JSON.stringify({ a: JSON.stringify({ secret }) })}y`, true], ['a piece', `…${secret.slice(50, 70)}…`, true], ['escaped', escaped, true],
    ['two bytes a sign', Buffer.from(secret, 'utf16le'), true], ['in the web form', [...secret].map(sign => `%${sign.charCodeAt(0).toString(16)}`).join(''), true],
    ['its beginning, which every login has', 'sk-ant-oat01-', false], ['a few signs of it', secret.slice(40, 46), false], ['nothing', '', false],
  ] as const) {
    const folder = emptyFolder(t);
    mkdirSync(join(folder, 'deep', 'er'), { recursive: true });
    writeFileSync(join(folder, 'deep', 'er', 'kept'), data);
    assert.deepEqual(filesWith([secret], folder).map(path => path.replaceAll('\\', '/')), found ? ['deep/er/kept'] : [], name);
  }
});

test('the search passes over what a program that was ended leaves behind, and follows no link', { skip: process.platform === 'win32' ? 'there is no such file on Windows' : false }, async t => {
  const folder = emptyFolder(t);
  const outside = emptyFolder(t);
  const { accessToken } = JSON.parse(inventedLogin()).claudeAiOauth;
  writeFileSync(join(outside, 'a'), accessToken);
  makeLink('symbolic', join(outside, 'a'), join(folder, 'link'));
  const line = createServer();
  await new Promise<void>(done => { line.listen(join(folder, 'line.sock'), done); });
  assert.deepEqual(filesWith([accessToken], folder), []);
  await new Promise(done => { line.close(done); });
});
