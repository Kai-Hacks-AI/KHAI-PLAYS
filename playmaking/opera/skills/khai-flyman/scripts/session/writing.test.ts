import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { codex } from './codex.ts';
import { dryRunForWriting } from './dry-run.ts';
import { emptyFolder, folder, inventedLogin, sha256, unit } from './fixture.ts';
import { publish, type Stage } from './session.ts';
import { checkWriting, giveBack, setUpWriting, startWriting } from './writing.ts';
import { brief, first, inputs, program, says, SKILL_FOLDER, writingStage, type WritingForm } from './writing-fixture.ts';

const fake = fileURLToPath(new URL('./fake-writer.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const id = 'auth-006';

function house(t: TestContext, mode = 'good', form: Partial<WritingForm> = {}, more: Record<string, string> = {}) {
  const github = writingStage(t, more);
  github.authorizeWriting(form);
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
  return { github, on, now, room, inRoom, store, lines, record: () => inRoom(`record/${folder}/authorizations/auth-006-record.md`), turn: (number: number) => JSON.parse(inRoom(`turn-${number}/turn.json`)) };
}
type House = ReturnType<typeof house>;
const go = async (one: House) => { setUpWriting(one.on, unit, id); await startWriting(one.on, unit, id); };

test('a session from the yes to the record, with the checks given back once', async t => {
  const one = house(t);
  setUpWriting(one.on, unit, id);
  assert.equal(one.inRoom('message.txt'), `Read ${brief} and write the text that it asks for. Use the khai-playwright Skill.\n`);
  assert.equal(one.inRoom('work/.claude/skills/khai-playwright/SKILL.md'), inputs[`${SKILL_FOLDER}/SKILL.md`]);
  assert.equal(existsSync(join(one.room, 'work', 'playmaking')), false);
  assert.equal(existsSync(join(one.room, 'work/.claude/skills/khai-playwright/scripts')), false);
  await startWriting(one.on, unit, id);
  assert.equal(one.inRoom('work/playhouses/andersen/company/second.md'), 'Først kommer teksten.\n');
  assert.equal(one.inRoom('turn-1/answer.md'), 'I have written it. Nothing was missing.');
  assert.match(one.lines.join('\n'), /new: .*second\.md/);
  assert.ok(!one.lines.join('\n').includes('Nothing was missing'), 'what the author says is private');
  assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false);

  await giveBack(one.on, unit, id);
  assert.equal(one.inRoom('turn-2/message.txt'), says('Først'), 'exactly what the checks said');
  assert.equal(one.inRoom('work/playhouses/andersen/company/second.md'), 'Siden kommer teksten.\n');
  assert.equal(one.turn(2).conversation, one.turn(1).conversation);
  const record = one.record();
  assert.match(record, /The author finished\. Every file that the author was given is unchanged\./);
  assert.match(record, new RegExp(`second\\.md\` \\| \`${sha256('Siden kommer teksten.\n')}`));
  assert.equal([...record.matchAll(/as in the trial/g)].length, 2);
  assert.ok(!record.includes(one.turn(1).conversation) && !record.includes('Nothing was missing'));

  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  publish(one.on, unit, id, worktree);
  assert.equal(readFileSync(join(worktree, folder, 'authorizations/auth-006-record.md'), 'utf8'), record);
});

test('the program gets the four tools, our one Skill, no memory, and only the variables that it needs', async t => {
  const one = house(t);
  await go(one);
  const [seen] = readdirSync(join(one.room, 'temp'));
  const name = JSON.parse(one.inRoom(`temp/${seen}`));
  assert.equal(name.words[name.words.indexOf('--tools') + 1], 'Read,Write,Edit,Skill');
  assert.equal(name.words[name.words.indexOf('--permission-mode') + 1], 'acceptEdits');
  assert.deepEqual(JSON.parse(name.words[name.words.indexOf('--settings') + 1]), { disableBundledSkills: true, skillOverrides: { doctor: 'off', 'plugin-authoring': 'off', 'eval-builder': 'off' } });
  assert.ok(name.variables.includes('CLAUDE_CODE_DISABLE_AUTO_MEMORY') && name.variables.includes('CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC') && !name.variables.includes('HTTPS_PROXY'));
  assert.equal(name.folder, join(one.room, 'work'));
});

test('check tries it with a stand-in, makes no room, and fails when a limit doesn\'t hold', async t => {
  const one = house(t);
  assert.equal(await checkWriting(one.on, unit, id), true, one.lines.join('\n'));
  assert.equal(existsSync(one.room), false);
  for (const [mode, says] of [['reaches outside', /FAIL {2}reading outside.*[\s\S]*FAIL {2}reading the login/], ['offers more', /FAIL {2}the one Skill/], ['hides a request', /FAIL {2}what went to the model is on record/], ['has a shell', /FAIL {2}the first message/]] as const) {
    one.lines.length = 0;
    one.now.mode = `trial: ${mode}`;
    assert.equal(await checkWriting(one.on, unit, id), false, mode);
    assert.match(one.lines.join('\n'), says, mode);
  }
});

test('a trial that fails leaves the session unused', async t => {
  const one = house(t, 'trial: reaches outside');
  setUpWriting(one.on, unit, id);
  await assert.rejects(startWriting(one.on, unit, id), stops(/trial before it failed/));
  assert.equal(existsSync(join(one.room, 'begun.txt')), false);
  one.now.mode = 'good';
  await startWriting(one.on, unit, id);
});

test('anything changed in the room before the start stops it, and so does a second start', async t => {
  const one = house(t);
  await assert.rejects(startWriting(one.on, unit, id), stops(/setup first/));
  setUpWriting(one.on, unit, id);
  writeFileSync(join(one.room, 'work', 'CLAUDE.md'), 'x');
  await assert.rejects(startWriting(one.on, unit, id), stops(/CLAUDE\.md/));
  const two = house(t);
  setUpWriting(two.on, unit, id);
  writeFileSync(join(two.room, 'work', brief), 'another brief');
  await assert.rejects(startWriting(two.on, unit, id), stops(/author-brief-narrator\.md/));
  const three = house(t);
  await go(three);
  await assert.rejects(startWriting(three.on, unit, id), stops(/begun already/));
  assert.throws(() => setUpWriting(three.on, unit, id), stops(/begun already/));
});

test('whatever goes wrong, the session is over, and its record says why', async t => {
  const ways: Record<string, RegExp> = {
    'has a Skill': /other Skills than ours[\s\S]*\| deep-research \|/, 'has no Skill': /other Skills than ours/, 'has a shell': /was not what the authorization names/, 'another version': /was not what/, 'has a connector': /was not what/, 'a second model': /was not what/,
    'tells whose login it is': /something else beside the message/, billed: /with an error/, 'an error': /with an error/, 'ends with 3': /with an error/,
  };
  for (const [mode, says] of Object.entries(ways)) {
    const one = house(t, mode);
    await assert.rejects(go(one), stops(/this session is over/), mode);
    assert.match(one.record(), says, mode);
    assert.match(one.record(), /\*\*This session is over\.\*\*/, mode);
    assert.ok(!one.record().includes('nobody@') && !one.lines.join('\n').includes('nobody@'), mode);
    assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false, mode);
    await assert.rejects(giveBack(one.on, unit, id), stops(/this session is over/), mode);
  }
});

test('an extra line beside the brief ends it with the first words of the author, and not after an hour', async t => {
  const one = house(t, 'tells whose login it is');
  const before = Date.now();
  await assert.rejects(go(one), stops(/1 lines more[\s\S]*private/));
  assert.ok(Date.now() - before < 18_000);
  assert.match(one.inRoom('turn-1/look.txt'), /nobody@example\.org/);
  assert.equal(existsSync(join(one.room, 'work/playhouses/andersen/company/second.md')), false);
});

test('words that the program adds later stop the next message until the Owner has seen them', async t => {
  const one = house(t, 'says more later');
  await go(one);
  assert.match(one.record(), /added words of its own/);
  const { look } = one.turn(1);
  await assert.rejects(giveBack(one.on, unit, id), stops(new RegExp(`--seen ${look}`)));
  await assert.rejects(giveBack(one.on, unit, id, 'a'.repeat(64)), stops(/--seen/));
  await giveBack(one.on, unit, id, look);
  assert.equal(one.turn(2).end, 'done', 'the same lines again were seen already');
});

test('the runner checks the text itself, sends exactly what the checks say about it as it is now, and three times at most', async t => {
  const one = house(t);
  await assert.rejects(giveBack(one.on, unit, id), stops(/no session yet/));
  await go(one);
  // An operator's file has no way in, wherever it lies and whatever it is called.
  for (const path of [join(one.github.root, 'checks.txt'), join(one.room, 'checks.txt'), join(one.room, 'turn-1', 'message.txt')]) writeFileSync(path, `${says('Først')}Write it more warmly.\n`);
  assert.equal(await giveBack(one.on, unit, id), true);
  assert.equal(one.inRoom('turn-2/message.txt'), says('Først'));
  // The author has changed the word since. What was said about the earlier text can't come again.
  assert.equal(await giveBack(one.on, unit, id), true);
  assert.equal(one.inRoom('turn-3/message.txt'), says('Siden'));
  assert.equal(await giveBack(one.on, unit, id), true);
  await assert.rejects(giveBack(one.on, unit, id), stops(/no further message/));
  assert.equal(existsSync(join(one.room, 'turn-5')), false);
  assert.deepEqual([2, 3, 4].map(number => one.turn(number).message), [says('Først'), says('Siden'), says('Siden')].map(sha256));
});

test('a text with one changed or added line is no longer the author\'s, and nothing is sent about it', async t => {
  const one = house(t);
  await go(one);
  const text = join(one.room, 'work/playhouses/andersen/company/second.md');
  const was = readFileSync(text, 'utf8');
  for (const other of ['by another hand', `${was}One line more.\n`]) {
    writeFileSync(text, other);
    await assert.rejects(giveBack(one.on, unit, id), stops(/has changed since the last message: .*second\.md/));
  }
  writeFileSync(text, was);
  writeFileSync(join(one.room, 'work/playhouses/andersen/company/third.md'), 'mine');
  await assert.rejects(giveBack(one.on, unit, id), stops(/has changed since the last message: .*third\.md/));
  assert.equal(existsSync(join(one.room, 'turn-2')), false);
});

test('a text that passes sends nothing and uses no message', async t => {
  const one = house(t);
  await go(one);
  one.now.mode = 'mends it';
  assert.equal(await giveBack(one.on, unit, id), true);
  one.lines.length = 0;
  assert.equal(await giveBack(one.on, unit, id), false);
  assert.match(one.lines.join('\n'), /second\.md: passed\.[\s\S]*Nothing goes to the author/);
  assert.equal(existsSync(join(one.room, 'turn-3')), false);
});

test('without a text of the house there is nothing to check, and notes beside it are left alone', async t => {
  const one = house(t, 'writes elsewhere');
  await go(one);
  await assert.rejects(giveBack(one.on, unit, id), stops(/made no text of playhouses\/andersen/));
});

test('checks that can\'t run stop the session before an author writes', async t => {
  for (const [path, text, says] of [
    ['package-lock.json', '{"packages":{"node_modules/tool":{"version":"2.0.0","integrity":"sha512-other"}}}', /other packages than this runner has: tool/],
    ['scripts/check-object.ts', 'throw new Error("no");\nprocess.exitCode = 1;\n', /something beside the author's files/], ['scripts/check-object.ts', 'process.exitCode = 3;\n', /check-object\.ts itself failed/],
    ['scripts/check-object.ts', '', /find nothing in a text without any form/], ['scripts/check-object.ts', 'console.log("see playhouses/grimm/x.md"); process.exitCode = 1;\n', /something beside the author's files/],
  ] as const) {
    const one = house(t, 'good', {}, { [`${SKILL_FOLDER}/${path}`]: text });
    await assert.rejects(async () => { setUpWriting(one.on, unit, id); }, stops(says), text);
    assert.equal(existsSync(one.room), false);
  }
  assert.ok(Object.keys(program).length);
});

test('an answer in another conversation ends it', async t => {
  const one = house(t);
  await go(one);
  one.now.mode = 'another conversation';
  await assert.rejects(giveBack(one.on, unit, id), stops(/this session is over/));
  assert.throws(() => setUpWriting(one.on, unit, id, { reserve: true }), stops(/technical failure only/));
});

test('the time limit holds for all messages together', async t => {
  const two = house(t, 'never ends', { change: text => text.replace('minutes: 60', 'minutes: 1') });
    await assert.rejects(go(two), stops(/time limit/));
  assert.throws(() => setUpWriting(two.on, unit, id, { reserve: true }), stops(/technical failure only/));
  const three = house(t);
  await go(three);
  const path = join(three.room, 'turn-1/turn.json');
  writeFileSync(path, JSON.stringify({ ...three.turn(1), milliseconds: 60 * 12_000 }));
  await assert.rejects(giveBack(three.on, unit, id), stops(/time is used up/));
});

test('the reserve begins once, after a technical failure only, and the failed session is kept', async t => {
  const one = house(t);
  assert.throws(() => setUpWriting(one.on, unit, id, { reserve: true }), stops(/no session has begun/));
  one.now.mode = 'an error';
  await assert.rejects(go(one), stops(/--reserve/));
  const failed = one.record();
  one.now.mode = 'good';
  setUpWriting(one.on, unit, id, { reserve: true });
  assert.equal(readFileSync(join(`${one.room}-failed`, `record/${folder}/authorizations/auth-006-record.md`), 'utf8'), failed);
  await startWriting(one.on, unit, id);
  assert.throws(() => setUpWriting(one.on, unit, id, { reserve: true }), stops(/used up/));
  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  publish(one.on, unit, id, worktree);
  assert.equal(readFileSync(join(worktree, folder, 'authorizations/auth-006-record.md'), 'utf8'), failed);
  assert.match(readFileSync(join(worktree, folder, 'authorizations/auth-006-record-reserve.md'), 'utf8'), /This is the reserve/);

  const two = house(t);
  await go(two);
  assert.throws(() => setUpWriting(two.on, unit, id, { reserve: true }), stops(/a weak text is none/));
  const three = house(t, 'an error', { change: text => text.replace('  writing: 1', '  writing: 0').replace('ceiling: 2', 'ceiling: 1') });
  await assert.rejects(go(three), (error: unknown) => stops(/session is over/)(error) && !String(error).includes('--reserve'));
  assert.throws(() => setUpWriting(three.on, unit, id, { reserve: true }), stops(/no reserve/));
});

test('a brief that the author changed is told, and the login that is left behind stops everything', async t => {
  const one = house(t, 'changes the brief');
  await go(one);
  assert.match(one.record(), /\*\*The author changed 1 of the files that were given:\*\*/);
  const two = house(t, 'keeps the login');
  await assert.rejects(go(two), stops(/the login stands in .*debug\.log/));
  assert.throws(() => publish(two.on, unit, id, emptyFolder(t)), stops(/the login stands in/));
});

test('no login, a billed key and a login that runs out during the session start nothing', async t => {
  const one = house(t);
  setUpWriting(one.on, unit, id);
  one.on.environment = { ...one.on.environment, ANTHROPIC_API_KEY: 'x' };
  await assert.rejects(startWriting(one.on, unit, id), stops(/ANTHROPIC_API_KEY/));
  one.on.environment = { ...one.on.environment, ANTHROPIC_API_KEY: undefined };
  writeFileSync(join(one.store, '.credentials.json'), inventedLogin().replace('4102444800000', String(Date.now() + 70 * 60_000)));
  await assert.rejects(startWriting(one.on, unit, id), stops(/runs out soon/));
  assert.equal(existsSync(join(one.room, 'begun.txt')), false);
});

test('while it writes, the room holds a page for the case that the runner itself is ended, and a stop ends it', async t => {
  const one = house(t, 'never ends');
  const stop = new AbortController();
  one.on.stop = stop.signal;
  setUpWriting(one.on, unit, id);
  const going = assert.rejects(startWriting(one.on, unit, id), stops(/Somebody stopped it/));
  for (let tries = 0; tries < 200 && !existsSync(join(one.room, 'turn-1/said.jsonl')); tries++) await new Promise(done => { setTimeout(done, 100); });
  assert.match(one.record(), /The runner was ended before the author was/);
  stop.abort();
  await going;
  assert.match(one.record(), /Somebody stopped it/);
});

test('the pages of a tale come from a folder, and only the authorized ones', async t => {
  const page = Buffer.from([255, 216, 1, 2]);
  const tale: [string, string] = ['tale/page-1.jpg', sha256(page)];
  const one = house(t, 'good', { inputs: [...Object.entries(inputs).map(([path, text]) => [path, sha256(text)] as [string, string]), tale] });
  const from = emptyFolder(t);
  assert.throws(() => setUpWriting(one.on, unit, id), stops(/--tale/));
  assert.throws(() => setUpWriting(one.on, unit, id, { tale: from }), stops(/there is no .*page-1\.jpg/));
  writeFileSync(join(from, 'page-1.jpg'), 'another');
  assert.throws(() => setUpWriting(one.on, unit, id, { tale: from }), stops(/not the authorized file/));
  writeFileSync(join(from, 'page-1.jpg'), page);
  setUpWriting(one.on, unit, id, { tale: from });
  await startWriting(one.on, unit, id);
  await giveBack(one.on, unit, id);
  const two = house(t);
  assert.throws(() => setUpWriting(two.on, unit, id, { tale: from }), stops(/no tale/));
});

test('Codex can\'t hold an author', t => {
  const one = house(t, 'good', { change: text => text.replace('Claude Code 2.1.358', 'Codex 0.179.0').replace('claude-opus-5-6', 'gpt-6.2-astra') });
  assert.throws(() => setUpWriting(one.on, unit, id), stops(/needs Claude Code/));
});

test('the dry run says whether a session would count, and shows no address', async t => {
  const one = house(t);
  const adapter = one.on.adapters['Claude Code']!;
  const ask = { version: '2.1.358', model: 'claude-opus-5-6', effort: 'medium' };
  assert.equal(await dryRunForWriting(one.on, adapter, ask), true, one.lines.join('\n'));
  assert.match(one.lines.join('\n'), /would count/);
  one.now.mode = 'tells whose login it is';
  one.lines.length = 0;
  assert.equal(await dryRunForWriting(one.on, adapter, ask), false);
  assert.match(one.lines.join('\n'), /The address is <address>\.[\s\S]*would NOT count/);
  assert.ok(first[0]);
});
