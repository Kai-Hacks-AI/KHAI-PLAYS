import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { codex } from './codex.ts';
import { dryRunForPlaying } from './dry-run.ts';
import { emptyFolder, folder, inventedLogin, sha256, unit } from './fixture.ts';
import { checkPlaying, setUpPlaying, startPlaying } from './playing.ts';
import { many, others, persona, playingStage, type PlayingForm } from './playing-fixture.ts';
import { publish, type Stage } from './session.ts';

const fake = fileURLToPath(new URL('./fake-player.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const id = 'auth-006';
const DIRECTOR = 'Du finder på, hvad der sker. Skriv kun det, som den anden hører.';
const PERFORMER = 'Vær den, som siden fortæller om. Svar kun som den.';
const PERSONA = '# Lygtetænderen\n\nKort og sent.\n\n## Action\n\nHan tænder lygterne, også når det er lyst.';

function house(t: TestContext, mode = 'good', form: Partial<PlayingForm> = {}, more: Record<string, string> = {}) {
  const github = playingStage(t, more);
  github.authorizePlaying(form);
  const home = join(github.root, 'home');
  const store = join(home, 'logins', 'claude-code');
  mkdirSync(store, { recursive: true });
  writeFileSync(join(store, '.credentials.json'), inventedLogin());
  const lines: string[] = [];
  const now = { mode };
  const adapter = claudeCode({ managed: [] });
  adapter.find = (_, version) => ({ file: process.execPath, first: [fake, now.mode], version });
  const on: Stage = {
    home, machine: { clone: github.clone, rooms: join(github.root, 'rooms'), programs: join(github.root, 'programs') },
    adapters: { 'Claude Code': adapter, Codex: codex() }, environment: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, SYSTEMDRIVE: process.env.SYSTEMDRIVE, HTTPS_PROXY: 'http://x' },
    profile: join('/', 'nobody'), say: line => { lines.push(line); }, runner: github.runner, minute: 12_000,
  };
  const room = join(github.root, 'rooms', 'playhouses-andersen-auth-006');
  const inRoom = (path: string) => readFileSync(join(room, path), 'utf8');
  return { github, on, now, room, inRoom, lines, record: () => inRoom(`record/${folder}/authorizations/auth-006-record.md`) };
}
type House = ReturnType<typeof house>;
const go = async (one: House) => { setUpPlaying(one.on, unit, id); await startPlaying(one.on, unit, id); };

test('a play from the yes to the record: each hears exactly what the other said', async t => {
  const one = house(t);
  setUpPlaying(one.on, unit, id);
  assert.equal(one.inRoom('director/message.txt'), `${DIRECTOR}\n\n${PERSONA}\n`);
  assert.equal(one.inRoom('performer-1/message.txt'), `${PERSONA}\n\n${PERFORMER}\n`, 'the scene is still missing');
  await startPlaying(one.on, unit, id);

  assert.equal(one.inRoom('performer-1/message.txt'), `${PERSONA}\n\n${PERFORMER}\n\nScene 1.\n`, 'the scene comes last');
  assert.deepEqual([2, 3].map(number => one.inRoom(`director/turn-${number}/message.txt`)), ['Svar 1.\n', 'Svar 2.\n']);
  assert.deepEqual([2, 3].map(number => one.inRoom(`performer-1/turn-${number}/message.txt`)), ['Scene 2.\n', 'Scene 3.\n']);
  for (const part of ['director', 'performer-1']) assert.equal(existsSync(join(one.room, part, 'turn-4')), false, 'three times, as the authorization says');
  assert.equal(one.inRoom('scene.md'), '## 1, Director\n\nScene 1.\n\n## 1, Lygtetænderen\n\nSvar 1.\n\n## 2, Director\n\nScene 2.\n\n## 2, Lygtetænderen\n\nSvar 2.\n\n## 3, Director\n\nScene 3.\n\n## 3, Lygtetænderen\n\nSvar 3.\n');

  const record = one.record();
  assert.match(record, /It was played to the end\./);
  assert.match(record, /\| Turns \| 3 of 3 \|/);
  assert.equal([...record.matchAll(/as in the trial/g)].length, 6);
  assert.ok(record.includes(sha256(one.inRoom('scene.md'))));
  assert.ok(!/Scene 1|Svar 1|1111111-2222/.test(record + one.lines.join('\n')), 'what they say is private');
  for (const part of ['director', 'performer-1']) assert.equal(existsSync(join(one.room, part, 'config', '.credentials.json')), false);

  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  publish(one.on, unit, id, worktree);
  assert.equal(readFileSync(join(worktree, folder, 'authorizations/auth-006-record.md'), 'utf8'), record);
});

test('the two are shut off from each other, without tools, Skills or a memory', async t => {
  const one = house(t);
  await go(one);
  for (const part of ['director', 'performer-1']) {
    const { words, variables, folder: work } = JSON.parse(one.inRoom(`${part}/temp/seen-2.json`));
    assert.equal(words[words.indexOf('--tools') + 1], '');
    assert.match(words[words.indexOf('--resume') + 1], part === 'director' ? /^d1/ : /^e1/);
    assert.ok(variables.includes('CLAUDE_CODE_DISABLE_AUTO_MEMORY') && !variables.includes('HTTPS_PROXY'));
    assert.equal(work, join(one.room, part, 'work'));
    assert.deepEqual(readdirSync(work), []);
  }
  assert.ok(!one.inRoom('performer-1/message.txt').includes(DIRECTOR) && !one.inRoom('director/message.txt').includes(PERFORMER));
});

test('an opening text stands before one of them, in every turn', async t => {
  const path = `${folder}/performer-opening.md`;
  const text = '---\ntitle: The opening text\nlanguage: en\n---\n\nYou are on a stage.\n';
  const one = house(t, 'good', { change: all => all.replace(/(- name: Lygtetænderen\n        )instructions: null/, `$1instructions:\n          path: ${path}\n          sha256: "${sha256(text)}"`) }, { [path]: text });
  await go(one);
  assert.equal(one.inRoom('performer-1/opening.txt'), 'You are on a stage.');
  assert.equal(existsSync(join(one.room, 'director', 'opening.txt')), false);
  const { words } = JSON.parse(one.inRoom('performer-1/temp/seen-3.json'));
  assert.equal(words[words.indexOf('--system-prompt-file') + 1], join(one.room, 'performer-1', 'opening.txt'));
  assert.match(one.record(), /performer-opening\.md/);
});

test('check tries the whole play with a stand-in, makes no room, and fails when something doesn\'t hold', async t => {
  const one = house(t);
  assert.equal(await checkPlaying(one.on, unit, id), true, one.lines.join('\n'));
  assert.deepEqual(readdirSync(one.on.machine.rooms), []);
  for (const [mode, says] of [['hides a request', /FAIL {2}what went to the director is on record/], ['has a shell', /FAIL {2}the director is played/], ['forgets', /FAIL {2}/], ['keeps the login', /FAIL {2}the login stands in nothing/]] as const) {
    one.lines.length = 0;
    one.now.mode = `trial: ${mode}`;
    assert.equal(await checkPlaying(one.on, unit, id), false, mode);
    assert.match(one.lines.join('\n'), says, mode);
  }
});

test('a trial that fails leaves the play unused, and nothing begins twice', async t => {
  const one = house(t, 'trial: has a shell');
  await assert.rejects(startPlaying(one.on, unit, id), stops(/setup first/));
  setUpPlaying(one.on, unit, id);
  await assert.rejects(startPlaying(one.on, unit, id), stops(/trial before it failed/));
  assert.equal(existsSync(join(one.room, 'begun.txt')), false);
  one.now.mode = 'good';
  await startPlaying(one.on, unit, id);
  await assert.rejects(startPlaying(one.on, unit, id), stops(/begun already/));
  assert.throws(() => setUpPlaying(one.on, unit, id), stops(/begun already/));
});

test('anything changed in one of the rooms, or put beside them, stops it', async t => {
  for (const path of ['director/work/CLAUDE.md', 'performer-1/message.txt', 'beside.txt']) {
    const one = house(t);
    setUpPlaying(one.on, unit, id);
    writeFileSync(join(one.room, path), 'x');
    await assert.rejects(startPlaying(one.on, unit, id), stops(/has changed since setup/), path);
  }
});

test('whatever goes wrong with one of them, the play is over, and the record says where and why', async t => {
  const ways: Record<string, RegExp> = {
    'director: has a Skill': /offered Skills/, 'performer-1: has a shell': /was not what the authorization names/, 'performer 2: another version': /was not what/, 'performer: a second model': /was not what/,
    'performer: tells whose login it is': /something else beside/, 'performer 3: says more later': /words of its own/, 'director 2: another conversation': /with an error/, 'performer 3: forgets': /something else beside/,
    'performer 2: leaves a line out': /something else beside/, 'director 3: turns two lines round': /something else beside/,
    'director: billed': /with an error/, 'performer 2: an error': /with an error/, 'performer 1: ends with 3': /with an error/, 'performer 2: uses a tool': /with an error/, 'director: is cut off': /with an error/,
    'performer 2: says nothing': /said nothing/, 'director 2: names a file': /not handed on/, 'performer 1: calls itself a command': /not handed on/,
  };
  for (const [mode, says] of Object.entries(ways)) {
    const one = house(t, mode);
    await assert.rejects(go(one), stops(/this play is over/), mode);
    assert.match(one.record(), says, mode);
    assert.match(one.record(), /\*\*This play doesn't count\.\*\*/, mode);
    assert.ok(!/nobody@|Se @|\/help/.test(one.record() + one.lines.join('\n')), mode);
    for (const part of ['director', 'performer-1']) assert.equal(existsSync(join(one.room, part, 'config', '.credentials.json')), false, mode);
  }
});

test('the last words of all go to nobody, so nothing in them can hold them back', async t => {
  const one = house(t, 'performer 3: names a file');
  await go(one);
  assert.match(one.record(), /It was played to the end\./);
});

test('one time limit holds for all turns together', async t => {
  const one = house(t, 'performer 2: never ends', { change: text => text.replace('minutes: 60', 'minutes: 1') });
  const before = Date.now();
  await assert.rejects(go(one), stops(/time limit/));
  assert.ok(Date.now() - before < 40_000);
  assert.match(one.record(), /\| Turns \| 1 of 3 \|/);
});

test('a login that is left behind is told at once', async t => {
  const one = house(t, 'performer: keeps the login');
  await assert.rejects(go(one), stops(/the login stands in .*debug\.log/));
});

test('the reserve is for a technical failure, once, and the play that failed is kept whole', async t => {
  const one = house(t, 'performer 2: an error');
  assert.throws(() => setUpPlaying(one.on, unit, id, { reserve: true }), stops(/no session has begun/));
  await assert.rejects(go(one), stops(/--reserve/));
  setUpPlaying(one.on, unit, id, { reserve: true });
  assert.match(readFileSync(join(`${one.room}-failed`, 'scene.md'), 'utf8'), /Scene 2\./);
  one.now.mode = 'good';
  await startPlaying(one.on, unit, id);
  assert.match(one.inRoom(`record/${folder}/authorizations/auth-006-record-reserve.md`), /This is the reserve[\s\S]*played to the end/);
  assert.throws(() => setUpPlaying(one.on, unit, id, { reserve: true }), stops(/reserve of auth-006 is used up/));

  const played = house(t);
  await go(played);
  assert.throws(() => setUpPlaying(played.on, unit, id, { reserve: true }), stops(/technical failure only/));
  const none = house(t, 'performer: an error', { change: text => text.replace('playing: 1', 'playing: 0').replace('ceiling: 2', 'ceiling: 1') });
  await assert.rejects(go(none), stops(/this play is over/));
  assert.throws(() => setUpPlaying(none.on, unit, id, { reserve: true }), stops(/has no reserve/));
});

test('a program that can\'t go on with a talk holds no play', async t => {
  const one = house(t, 'good', { change: text => text.replace('Claude Code 2.1.358', 'Codex 0.150.0').replace('claude-opus-5-6', 'gpt-5.6-sol') });
  assert.throws(() => setUpPlaying(one.on, unit, id), stops(/Codex can't play in turns/));
});

test('a dry run asks twice in one talk, and says whether a play would count', async t => {
  const one = house(t);
  const asked = { version: '2.1.358', model: 'claude-opus-5-6', effort: 'medium' };
  assert.equal(await dryRunForPlaying(one.on, one.on.adapters['Claude Code']!, asked), true, one.lines.join('\n'));
  assert.match(one.lines.join('\n'), /A play like this would count/);
  one.now.mode = 'tells whose login it is';
  one.lines.length = 0;
  assert.equal(await dryRunForPlaying(one.on, one.on.adapters['Claude Code']!, asked), false);
  assert.match(one.lines.join('\n'), /would NOT count/);
  assert.ok(!one.lines.join('\n').includes('nobody@'));
  assert.ok(persona);
});

test('with several performers the Director says for whom something is, and nobody hears what was meant for another', async t => {
  const one = house(t, 'calls them', { cast: many }, others);
  setUpPlaying(one.on, unit, id);
  const own = one.inRoom('performer-3/message.txt');
  assert.match(own, /^# Kajen[\s\S]*# Nettet[\s\S]*Svar kun som den\.\n$/);
  await startPlaying(one.on, unit, id);
  const heard = (part: string, number: number) => one.inRoom(number === 1 ? `${part}/message.txt` : `${part}/turn-${number}/message.txt`);
  assert.equal(heard('performer-1', 1), `${PERSONA}\n\n${PERFORMER}\n\nDet blæser.\n`);
  assert.equal(existsSync(join(one.room, 'performer-1', 'turn-2')), false, 'nobody spoke to him again');
  assert.match(heard('performer-2', 1), /Et barn mangler\.\n$/);
  assert.equal(heard('performer-2', 2), 'Vandet stiger.\n');
  assert.equal(heard('performer-2', 3), 'Vil du blive?\n\nTo be honest: det er koldt.\n');
  assert.equal(heard('performer-3', 1), `${own}\nVandet stiger.\n`, 'their first message, in the second turn');
  assert.equal(heard('director', 2), 'From Lygtetænderen:\n\nSvar 1.\n\nFrom Fiskerkonen:\n\nSvar 1.\n');
  assert.equal(heard('director', 3), 'From Fiskerkonen:\n\nSvar 2.\n\nFrom Alt andet:\n\nSvar 1.\n');
  assert.match(one.inRoom('scene.md'), /^## 1, Director\n\nJeg begynder med to\.[\s\S]*## 1, Lygtetænderen[\s\S]*## 1, Fiskerkonen[\s\S]*## 2, Director[\s\S]*## 3, Fiskerkonen\n\nSvar 3\.\n$/);
  const record = one.record();
  assert.match(record, /\| Turns \| 3 of 3 \|/);
  assert.match(record, /\*\*Alt andet\*\*[\s\S]*places\/quay\.md[\s\S]*pieces\/net\.md/);
  assert.match(record, /\| 2 \| Alt andet \| /);
  assert.ok(!/Vandet|begynder|barn/.test(record + one.lines.join('\n')), 'what they say is private');
});

test('whoever is never spoken to is named in the record', async t => {
  const one = house(t, 'calls them', { cast: many, change: text => text.replace('turns: 3', 'turns: 1') }, others);
  await go(one);
  assert.match(one.record(), /Nobody spoke to Alt andet\./);
});

test('words for nobody, or for somebody who isn\'t there, reach no one', async t => {
  for (const mode of ['calls nobody', 'calls a stranger']) {
    const one = house(t, mode, { cast: many }, others);
    await assert.rejects(go(one), stops(/this play is over at the director, turn 1/), mode);
    assert.match(one.record(), /for nobody here/, mode);
    for (const part of ['performer-1', 'performer-2']) assert.equal(existsSync(join(one.room, part, 'turn-1')), false, mode);
    assert.throws(() => setUpPlaying(one.on, unit, id, { reserve: true }), stops(/technical failure only/));
  }
});
