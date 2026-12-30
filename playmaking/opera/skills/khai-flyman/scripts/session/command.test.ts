import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { runArgv, type RunDetail } from '@kaihacksai/kaal-hosts';
import { ROLES } from './authorization.ts';
import { emptyFolder } from './fixture.ts';
import { KINDS, kindFor } from './kinds.ts';

const command = fileURLToPath(new URL('./command.ts', import.meta.url));
function khaiPlays(home: string, ...words: string[]) {
  const { status, stdout, stderr } = runArgv(process.execPath, [command, ...words], { cwd: home, env: { ...process.env, HOME: home, USERPROFILE: home, LOCALAPPDATA: home, XDG_CONFIG_HOME: home } }).detail as RunDetail;
  return { status, out: stdout.toString('utf8'), err: stderr.toString('utf8') };
}

test('without words, or with wrong ones, it says how it is used and does nothing', t => {
  const home = emptyFolder(t);
  for (const words of [[], ['help'], ['sesion'], ['session', 'playhouses/andersen', 'auth-006'], ['session', 'playhouses/andersen', 'auth-006', 'begin'], ['session', 'a', 'auth-006', 'start', 'more'], ['session', 'a', 'auth-006', 'setup', '--tale'], ['session', 'a', 'auth-006', 'start', '--reserve'], ['session', 'a', 'auth-006', 'return', 'checks.txt'], ['session', 'a', 'auth-006', 'return', 'checks.txt', '--seen', 'a'], ['session', 'a', 'auth-006', 'return', '--seen'], ['session', 'a', 'auth-006', 'record'], ['try', 'claude-code', 'writing'], ['try', 'claude-code', 'playing'], ['dry-run', 'claude-code', '2.1.358', 'claude-opus-5-6', 'playing'], ['login'], ['login', 'word'], ['try', 'claude-code'], ['dry-run', 'claude-code', '2.1.351', 'claude-sonnet-5-6'], ['dry-run', 'claude-code', '2.1.351', 'claude-sonnet-5-6', 'much'], ['machine', '--clone'], ['machine', '--token', 'x']]) {
    const { status, out, err } = khaiPlays(home, ...words);
    assert.equal(status, words[0] === 'help' ? 0 : 2, words.join(' '));
    assert.match(out + err, /khai-plays session <unit> <authorization> check/);
  }
  assert.equal(existsSync(join(home, 'khai-plays')), false);
});

test('a stop is one plain message and no trace of the program', t => {
  const { status, err } = khaiPlays(emptyFolder(t), 'session', 'playhouses/andersen', 'auth-006', 'start');
  assert.equal(status, 1);
  assert.match(err, /^STOP {2}.*khai-plays machine/);
  assert.ok(!err.includes('    at '));
});

test('the steps of a writing session are known, and without settings each one stops', t => {
  for (const words of [['setup', '--tale', 'pages', '--reserve'], ['check', '--tale', 'pages'], ['return', '--seen', 'a'], ['return']]) {
    const { status, err } = khaiPlays(emptyFolder(t), 'session', 'playhouses/andersen', 'auth-006', ...words);
    assert.equal(status, 1, words.join(' '));
    assert.match(err, /^STOP {2}.*khai-plays machine/);
  }
});

test('each kind of session has its steps, and takes only its own words', () => {
  assert.deepEqual(Object.keys(KINDS), [...ROLES]);
  const none = { tale: null, reserve: false };
  assert.ok(ROLES.every(role => kindFor(role, none) === KINDS[role]));
  assert.throws(() => kindFor('playing', { ...none, tale: 'pages' }), /a play in turns has no tale/);
  assert.throws(() => kindFor('reading', { ...none, reserve: true }), /put aside yourself/);
  assert.ok(kindFor('writing', { tale: 'pages', reserve: true }).return && kindFor('playing', { ...none, reserve: true }) && !KINDS.playing.return);
});

test('khai-plays machine writes the places and says what is missing', t => {
  const home = emptyFolder(t);
  const { status, out } = khaiPlays(home, 'machine', '--clone', join(home, 'clone'), '--rooms', join(home, 'rooms'), '--programs', join(home, 'programs'));
  assert.equal(status, 1);
  assert.deepEqual(JSON.parse(readFileSync(join(home, 'khai-plays', 'machine.json'), 'utf8')), { clone: join(home, 'clone'), rooms: join(home, 'rooms'), programs: join(home, 'programs') });
  assert.match(out, /MISSING.*clone/);
  assert.match(out, /MISSING.*profile/);
  assert.match(out, /MISSING.*Claude Code/);
});
