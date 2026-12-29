import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { emptyFolder, folder, inventedLogin, opening, sha256, stage, texts, unit, withOpening, type Form } from './fixture.ts';
import { layOut } from './message.ts';
import { publish, setUp, start, type Stage } from './session.ts';

const fake = fileURLToPath(new URL('./fake-program.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const words = layOut({ commissionFolder: folder, files: Object.entries(texts).map(([path, text]) => ({ path, sha256: sha256(text), bytes: Buffer.from(text) })) }).text;

function house(t: TestContext, mode = 'good', form: Partial<Form> = {}) {
  const github = stage(t);
  github.authorize(form.change === withOpening ? { ...form, pin: github.put({ [opening[0]]: opening[1] }) } : form);
  const home = join(github.root, 'home');
  const store = join(home, 'logins', 'claude-code');
  mkdirSync(store, { recursive: true });
  writeFileSync(join(store, '.credentials.json'), inventedLogin());
  const lines: string[] = [];
  const adapter = claudeCode({ managed: [] });
  let found = 0;
  adapter.find = (_, version) => { found += 1; return { file: process.execPath, first: [fake, mode], version }; };
  const on: Stage = {
    home, machine: { clone: github.clone, rooms: join(github.root, 'rooms'), programs: join(github.root, 'programs') },
    adapters: { 'Claude Code': adapter }, environment: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, SYSTEMDRIVE: process.env.SYSTEMDRIVE, HTTPS_PROXY: 'http://x' },
    profile: join('/', 'nobody'), say: line => { lines.push(line); }, runner: github.runner,
  };
  const room = join(github.root, 'rooms', 'playhouses-andersen-auth-006');
  const inRoom = (path: string) => readFileSync(join(room, path), 'utf8');
  return { github, on, room, inRoom, store, lines, found: () => found, record: () => inRoom(`record/${folder}/authorizations/auth-006-record.md`) };
}
const go = async (one: ReturnType<typeof house>) => { setUp(one.on, unit, 'auth-006'); await start(one.on, unit, 'auth-006'); };

test('a reading from the yes to the record', async t => {
  const one = house(t);
  setUp(one.on, unit, 'auth-006');
  assert.equal(one.inRoom('message.txt'), words);
  assert.match(one.lines.at(-1)!, /start/);
  one.lines.length = 0;
  await start(one.on, unit, 'auth-006');
  assert.equal(one.inRoom('answer.md'), 'Jeg læste det.\nDet er dansk.');
  assert.match(one.record(), /It answered\./);
  assert.match(one.lines.join('\n'), /claude-sonnet-5-6.*medium.*30 minutes/s);
  for (const path of Object.keys(texts)) assert.ok(one.lines.join('\n').includes(path), path);
  assert.match(one.lines.at(-1)!, /record/);
  assert.ok(!one.lines.join('\n').includes('Jeg læste'), 'the answer is private');

  const seen = JSON.parse(one.inRoom('temp/seen.json'));
  assert.equal(seen.folder, join(one.room, 'work'));
  assert.equal(seen.login, sha256(inventedLogin()));
  assert.ok(!seen.variables.includes('HTTPS_PROXY') && seen.variables.includes('CLAUDE_CONFIG_DIR'));
  assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false);

  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  publish(one.on, unit, 'auth-006', worktree);
  assert.equal(readFileSync(join(worktree, folder, 'authorizations/auth-006-record.md'), 'utf8'), one.record());
  assert.throws(() => publish(one.on, unit, 'auth-006', worktree), stops(/exists already/));
  assert.throws(() => publish(one.on, unit, 'auth-006', emptyFolder(t)), stops(/authorizations/));
});

test('a reading with an opening text of ours', async t => {
  const one = house(t, 'good', { change: withOpening });
  await go(one);
  assert.equal(one.inRoom('opening.txt'), 'You are a reader. Answer in a letter.');
  assert.match(one.lines.join('\n'), /critic-opening\.md/);
  assert.match(one.record(), /It answered\.[\s\S]*critic-opening\.md/);
  const other = house(t, 'another opening', { change: withOpening });
  await assert.rejects(go(other), stops(/another message/));
});

test('start before setup, twice, or after a failure: nothing runs', async t => {
  const one = house(t);
  await assert.rejects(start(one.on, unit, 'auth-006'), stops(/setup/));
  await go(one);
  const answer = one.inRoom('answer.md');
  await assert.rejects(start(one.on, unit, 'auth-006'), stops(/begun already/));
  assert.throws(() => setUp(one.on, unit, 'auth-006'), stops(/exists already/));
  assert.equal(one.inRoom('answer.md'), answer);
  const two = house(t, 'an error');
  await assert.rejects(go(two), stops(/doesn't count/));
  await assert.rejects(start(two.on, unit, 'auth-006'), stops(/begun already/));
});

test('whatever goes wrong, the reading doesn\'t count, and its record says why', async t => {
  const ways: Record<string, RegExp> = {
    'another version': /was not what the authorization names/, 'another model': /was not what/, 'a second model': /was not what/, 'another effort': /was not what/, 'has a tool': /was not what/, 'has a connector': /was not what/, billed: /was not what/,
    'has a Skill': /a Skill that nobody allowed[\s\S]*\| deep-research \|/, 'says no Skills': /didn't say which[\s\S]*\| unknown \|/, 'says Skills unreadably': /didn't say which/, 'says one Skill unreadably': /didn't say which/,
    'uses a tool': /used a tool/, 'another message': /other than the message/, 'a file came along': /other than the message/, 'tells whose login it is': /other than the message/, 'a word more of its own': /something beside it/, 'its own words in another order': /something beside it/, 'empty answer': /empty/, 'cut off': /cut off/, 'an error': /with an error/, 'ends with 3': /with an error/, 'says nothing': /with an error/,
  };
  for (const [mode, says] of Object.entries(ways)) {
    const one = house(t, mode);
    await assert.rejects(go(one), stops(/doesn't count/), mode);
    assert.match(one.record(), says, mode);
    assert.match(one.record(), /\*\*This reading doesn't count\.\*\*/, mode);
    assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false, mode);
  }
});

test('a note that the program makes for itself doesn\'t spoil a reading', async t => {
  const one = house(t, 'notes for itself');
  await go(one);
  assert.match(one.record(), /It answered\./);
});

test('a login that would be renewed during the reading stops it before it is used up', async t => {
  const one = house(t);
  const login = join(one.store, '.credentials.json');
  const until = (minutes: number) => { writeFileSync(login, inventedLogin().replace('4102444800000', String(Date.now() + minutes * 60_000))); };
  setUp(one.on, unit, 'auth-006');
  for (const minutes of [-5, 20, 44]) {
    until(minutes);
    await assert.rejects(start(one.on, unit, 'auth-006'), stops(/dry-run/));
    assert.equal(existsSync(join(one.room, 'begun.txt')), false);
    assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false);
  }
  until(46);
  await start(one.on, unit, 'auth-006');
});

test('a trial that fails before the reading leaves the reading unused', async t => {
  const one = house(t);
  setUp(one.on, unit, 'auth-006');
  const { find } = one.on.adapters['Claude Code']!;
  let asked = 0;
  one.on.adapters['Claude Code']!.find = (machine, version) => (asked += 1) === 2 ? { file: join(one.room, 'nothing'), first: [], version } : find(machine, version);
  await assert.rejects(start(one.on, unit, 'auth-006'), stops(/trial before it failed/));
  assert.equal(existsSync(join(one.room, 'begun.txt')), false);
  await start(one.on, unit, 'auth-006');
});

test('the time limit of the authorization ends it', async t => {
  const one = house(t, 'with a child that stays', { change: text => text.replace('minutes: 30', 'minutes: 1') });
  one.on.minute = 1500;
  await assert.rejects(go(one), stops(/doesn't count/));
  assert.match(one.record(), /time limit/);
});

test('somebody stops it: the login comes back and the record says so', async t => {
  const one = house(t, 'with a child that stays');
  const stop = new AbortController();
  one.on.stop = stop.signal;
  setUp(one.on, unit, 'auth-006');
  const going = start(one.on, unit, 'auth-006');
  setTimeout(() => stop.abort(), 1500);
  await assert.rejects(going, stops(/doesn't count/));
  assert.match(one.record(), /Somebody stopped it/);
  assert.equal(existsSync(join(one.store, '.credentials.json.lock')), false);
});

test('a program that can\'t be started leaves a record too', async t => {
  const one = house(t);
  setUp(one.on, unit, 'auth-006');
  const { find } = one.on.adapters['Claude Code']!;
  let asked = 0;
  one.on.adapters['Claude Code']!.find = (machine, version) => (asked += 1) === 1 ? { file: join(one.room, 'nothing'), first: [], version } : find(machine, version);
  await assert.rejects(start(one.on, unit, 'auth-006'), stops(/doesn't count/));
  assert.match(one.record(), /not started/);
});

test('while it runs, the room already holds a record for the case that the runner itself is ended', async t => {
  const one = house(t, 'with a child that stays');
  const stop = new AbortController();
  one.on.stop = stop.signal;
  setUp(one.on, unit, 'auth-006');
  const going = start(one.on, unit, 'auth-006').catch(() => {});
  while (!existsSync(join(one.room, 'temp', 'pids'))) await new Promise(done => setTimeout(done, 50));
  assert.match(one.record(), /The runner was ended before the reading was/);
  stop.abort();
  await going;
});

test('a room that was changed after setup, or a message that no longer fits, starts nothing', async t => {
  const one = house(t);
  setUp(one.on, unit, 'auth-006');
  writeFileSync(join(one.room, 'work', 'CLAUDE.md'), 'x');
  await assert.rejects(start(one.on, unit, 'auth-006'), stops(/CLAUDE\.md/));
  assert.equal(existsSync(join(one.room, 'temp', 'seen.json')), false);
  const two = house(t);
  setUp(two.on, unit, 'auth-006');
  two.github.put({ [`${unit}/playhouse.md`]: 'changed' });
  await assert.rejects(start(two.on, unit, 'auth-006'), stops(/has changed/));
});

test('what must be clear before the room is made', async t => {
  const refused = async (one: ReturnType<typeof house>, says: RegExp) => {
    assert.throws(() => setUp(one.on, unit, 'auth-006'), stops(says));
    assert.equal(existsSync(one.room), false);
  };
  const codex = house(t, 'good', { change: text => text.replace('Claude Code 2.1.351', 'Codex 0.179.0').replace('claude-sonnet-5-6', 'gpt-6.2-astra') });
  await refused(codex, /Codex/);
  const place = house(t);
  place.on.profile = place.github.root;
  await refused(place, /profile/);
  const gone = house(t);
  gone.on.adapters['Claude Code']!.find = () => { throw new Stop('it is not there'); };
  await refused(gone, /not there/);
  const at = house(t);
  at.on.adapters['Claude Code']!.refuses = () => 'an @ stands in it';
  await refused(at, /an @ stands in it/);
});

test('a billed key or a missing login stops it before the reading is used up', async t => {
  const key = house(t);
  setUp(key.on, unit, 'auth-006');
  key.on.environment.ANTHROPIC_API_KEY = 'x';
  await assert.rejects(start(key.on, unit, 'auth-006'), stops(/ANTHROPIC_API_KEY/));
  delete key.on.environment.ANTHROPIC_API_KEY;
  const login = join(key.store, '.credentials.json');
  const good = readFileSync(login);
  writeFileSync(login, '{}');
  await assert.rejects(start(key.on, unit, 'auth-006'), stops(/khai-plays login/));
  writeFileSync(`${login}.lock`, '');
  writeFileSync(login, good);
  await assert.rejects(start(key.on, unit, 'auth-006'), stops(/another session/));
  rmSync(`${login}.lock`);
  await start(key.on, unit, 'auth-006');
});

test('a login that renews itself comes back, also when the reading fails', async t => {
  for (const mode of ['renews', 'renews and fails']) {
    const one = house(t, mode);
    if (mode === 'renews') await go(one); else await assert.rejects(go(one));
    assert.match(readFileSync(join(one.store, '.credentials.json'), 'utf8'), /RENEWED1/);
  }
  const broken = house(t, 'breaks the login');
  await go(broken);
  assert.match(broken.lines.join('\n'), /khai-plays login/);
});

test('a login that stands in what is kept: stop, revoke, publish nothing', async t => {
  const one = house(t, 'keeps the login');
  await assert.rejects(go(one), stops(/config.debug\.log.*[Rr]evoke/s));
  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  assert.throws(() => publish(one.on, unit, 'auth-006', worktree), stops(/debug\.log/));
  assert.deepEqual(readdirSync(join(worktree, folder, 'authorizations')), []);
});
