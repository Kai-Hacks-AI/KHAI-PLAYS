import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { Stop } from './authorization.ts';
import { emptyFolder } from './fixture.ts';
import { homeOf, installed, needNode24, readMachine, writeMachine } from './machine.ts';

const stops = (action: () => unknown, words: RegExp) => assert.throws(action, (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));

test('the settings lie in the profile, and what was written is read again', t => {
  assert.equal(homeOf('win32', { LOCALAPPDATA: 'C:\\Users\\x\\AppData\\Local' }), 'C:\\Users\\x\\AppData\\Local\\khai-plays');
  assert.equal(homeOf('linux', { HOME: '/home/x' }), '/home/x/.config/khai-plays');
  stops(() => homeOf('win32', {}), /LOCALAPPDATA/);
  const home = join(emptyFolder(t), 'new');
  const machine = { clone: join(home, 'clone'), rooms: join(home, 'rooms'), programs: join(home, 'programs') };
  writeMachine(home, machine);
  assert.deepEqual(readMachine(home), machine);
});

test('settings that are missing, unknown, relative or no JSON are refused', t => {
  const home = emptyFolder(t);
  stops(() => readMachine(home), /khai-plays machine/);
  const good = { clone: home, rooms: home, programs: home };
  for (const [text, words] of [['{', /can't be read/], ['[]', /exactly/], [JSON.stringify({ ...good, token: 'x' }), /exactly/], [JSON.stringify({ clone: home, rooms: home }), /exactly/], [JSON.stringify({ ...good, rooms: 'rooms' }), /rooms/], [JSON.stringify({ ...good, clone: 7 }), /clone/]] as const) {
    writeFileSync(join(home, 'machine.json'), text);
    stops(() => readMachine(home), words);
  }
  stops(() => writeMachine(home, { ...good, programs: 'programs' }), /programs/);
});

test('T5: only Node 24 runs a session', () => {
  needNode24('24.1.0');
  for (const version of ['22.12.0', '25.0.0', '2.4.0', '240.0.0']) stops(() => needNode24(version), /Node 24/);
});

test('it finds every installed version of a program, side by side', t => {
  const programs = emptyFolder(t);
  const put = (path: string, version: string) => { mkdirSync(join(programs, path, 'node_modules/@maker/tool'), { recursive: true }); writeFileSync(join(programs, path, 'node_modules/@maker/tool/package.json'), JSON.stringify({ version })); };
  put('.', '1.2.0');
  put('tool-1.3.0', '1.3.0');
  mkdirSync(join(programs, 'something else'));
  assert.deepEqual(installed(programs, '@maker/tool').map(({ version }) => version).sort(), ['1.2.0', '1.3.0']);
  assert.deepEqual(installed(join(programs, 'nowhere'), '@maker/tool'), []);
});
