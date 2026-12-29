import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { makeLink } from '@kaihacksai/kaal-hosts';
import { Stop } from './authorization.ts';
import { emptyFolder } from './fixture.ts';
import { expectUntouched, makeRoom, refusePlace, roomOf } from './room.ts';

const stops = (action: () => unknown, words: RegExp) => assert.throws(action, (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));
const nowhere = join('/', 'nobody');

test('a room holds the message and empty folders, and nothing else', t => {
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, 'Læs.\n');
  assert.equal(readFileSync(room.message, 'utf8'), 'Læs.\n');
  expectUntouched(room, 'Læs.\n');
  if (process.platform !== 'win32') assert.equal(statSync(room.folder).mode & 0o777, 0o700, 'no other account can look in');
});

test('an opening text lies beside the message, and a room with another one is no longer the same', t => {
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, 'x', 'You read.');
  assert.equal(readFileSync(room.opening, 'utf8'), 'You read.');
  expectUntouched(room, 'x', 'You read.');
  stops(() => expectUntouched(room, 'x', 'You write.'), /opening/);
  stops(() => expectUntouched(room, 'x'), /opening/);
  rmSync(room.opening);
  stops(() => expectUntouched(room, 'x', 'You read.'), /opening/);
});

test('a room that exists is never made again', t => {
  const room = roomOf(emptyFolder(t), 'a');
  makeRoom(room, 'one');
  stops(() => makeRoom(room, 'two'), /exists already/);
  assert.equal(readFileSync(room.message, 'utf8'), 'one');
});

test('a room that wasn\'t finished goes away whole', t => {
  const room = roomOf(emptyFolder(t), 'a');
  assert.throws(() => makeRoom({ ...room, message: join(room.folder, 'no such folder', 'message.txt') }, 'x'));
  assert.equal(existsSync(room.folder), false);
});

test('anything added, taken out or changed since setup is noticed', t => {
  const changes: [string, (room: ReturnType<typeof roomOf>) => void, RegExp][] = [
    ['a file in the work folder', room => writeFileSync(join(room.work, 'CLAUDE.md'), 'x'), /CLAUDE\.md/],
    ['an empty folder', room => mkdirSync(join(room.config, 'skills')), /skills/],
    ['a file beside the message', room => writeFileSync(join(room.folder, 'more.txt'), 'x'), /more\.txt/],
    ['a folder gone', room => rmSync(room.temp, { recursive: true }), /temp/],
    ['another message', room => writeFileSync(room.message, 'Læs!\n'), /message/],
    ['no message', room => rmSync(room.message), /message/],
    ['a file where a folder was', room => { rmSync(room.home, { recursive: true }); writeFileSync(room.home, ''); }, /home/],
  ];
  for (const [name, change, words] of changes) {
    const room = roomOf(emptyFolder(t), 'a');
    makeRoom(room, 'Læs.\n');
    change(room);
    assert.throws(() => expectUntouched(room, 'Læs.\n'), (error: unknown) => error instanceof Stop && words.test(error.message), name);
  }
  stops(() => expectUntouched(roomOf(emptyFolder(t), 'a'), 'x'), /setup/);
});

test('a link in a room is noticed, also one that takes the place of a folder', t => {
  for (const where of ['inside', 'instead']) {
    const room = roomOf(emptyFolder(t), 'a');
    makeRoom(room, 'x');
    if (where === 'instead') renameSync(room.work, join(room.folder, '..', 'moved'));
    const made = makeLink('junction', emptyFolder(t), where === 'inside' ? join(room.work, 'link') : room.work);
    assert.equal(made.outcome, 'PASS');
    stops(() => expectUntouched(room, 'x'), /link/);
  }
});

test('no room lies in a profile or below instructions for a program', t => {
  const base = emptyFolder(t);
  refusePlace(join(base, 'rooms', 'not yet there'), nowhere);
  stops(() => refusePlace(join(base, 'rooms'), base), /profile/);
  stops(() => refusePlace(base, base), /profile/);
  stops(() => refusePlace(join(base, '..odd'), base), /profile/);
  refusePlace(`${base}-beside`, base);
  for (const name of ['.git', '.claude', 'CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md', '.codex', '.mcp.json']) {
    const above = join(emptyFolder(t), 'above');
    mkdirSync(join(above, 'rooms'), { recursive: true });
    writeFileSync(join(above, name), '');
    stops(() => refusePlace(join(above, 'rooms'), nowhere), new RegExp(name.replace('.', '\\.')));
    stops(() => refusePlace(above, nowhere), new RegExp(name.replace('.', '\\.')));
  }
});

test('a link on the way leads neither into a profile nor below instructions', t => {
  const profile = emptyFolder(t);
  const link = join(emptyFolder(t), 'rooms');
  assert.equal(makeLink('junction', profile, link).outcome, 'PASS');
  stops(() => refusePlace(join(link, 'a'), profile), /profile/);
  stops(() => refusePlace(join(profile, 'a'), link), /profile/);
  writeFileSync(join(profile, 'AGENTS.md'), '');
  stops(() => refusePlace(join(link, 'a'), nowhere), /AGENTS\.md/);
});
