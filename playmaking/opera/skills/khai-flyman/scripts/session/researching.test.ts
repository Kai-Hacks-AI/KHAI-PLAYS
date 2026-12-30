import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { codex } from './codex.ts';
import { dryRunForResearching } from './dry-run.ts';
import { emptyFolder, folder, inventedLogin, sha256, unit } from './fixture.ts';
import { checkResearching, setUpResearching, startResearching } from './researching.ts';
import { shown } from './researching-record.ts';
import { researchingStage, type ResearchingForm } from './researching-fixture.ts';
import { publish, type Stage } from './session.ts';
import type { Get } from './web.ts';

const fake = fileURLToPath(new URL('./fake-researcher.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const id = 'auth-006';
const LAMP = '<p>Lygten brændte med tran.</p>';
const web: Get = async ({ pathname }) => pathname === '/gone' ? { status: 404, type: 'text/html', to: null, bytes: Buffer.from('<p>Væk.</p>') } : { status: 200, type: 'text/html', to: null, bytes: Buffer.from(LAMP) };

function house(t: TestContext, mode = 'good', form: Partial<ResearchingForm> = {}) {
  const github = researchingStage(t);
  github.authorizeResearching(form);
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
  return { on, now, room, inRoom, lines, record: () => inRoom(`record/${folder}/authorizations/auth-006-record.md`) };
}
type House = ReturnType<typeof house>;
const go = async (one: House) => { setUpResearching(one.on, unit, id); await startResearching(one.on, unit, id, web); };

test('from the yes to the record: every query and every page stands in it, and no word of a page or of the answer', async t => {
  const one = house(t);
  await go(one);
  assert.equal(one.inRoom('answer.md'), 'Jeg fandt en lygte.');
  const record = one.record();
  assert.match(record, /It came to an end\./);
  for (const line of [
    /\| search \| `gadelygter 1846` \| it went out \|/, /\| search \| `lygte ¦ olie` \| it went out \|/,
    /\| search \| not shown, because something private may stand in it\. SHA-256 `[0-9a-f]{64}` \| nothing: something private/,
    /\| page \| `https:\/\/example\.org\/home\/lygte` \| answered with 200/, /\| page \| `https:\/\/example\.org\/gone` \| answered with 404/, /\| page \| `http:\/\/example\.org\/` \| nothing: only addresses with https/,
    /\| Searches \| 2 of 5 \|/, /\| Pages \| 2 of 4 \|/, /\| Position \| `company\/dramaturg\.md` \|/, /\| Tools \| search, open \| search, open \|/, /as in the trial/,
  ]) assert.match(record, line);
  assert.ok(record.includes(sha256(LAMP)), 'the page can be recognized');
  assert.ok(!/tran|fandt|nogen@|1111111-2222|127\.0\.0\.1/.test(record + one.lines.join('\n')));
  assert.equal(one.inRoom('pages/1.txt'), 'Lygten brændte med tran.', 'the words of a page stay in the room');
  assert.equal(existsSync(join(one.room, 'config', '.credentials.json')), false);

  const worktree = emptyFolder(t);
  mkdirSync(join(worktree, folder, 'authorizations'), { recursive: true });
  publish(one.on, unit, id, worktree);
  assert.equal(readFileSync(join(worktree, folder, 'authorizations/auth-006-record.md'), 'utf8'), record);
});

test('it is offered the two ways and nothing else, and the search has to ask', async t => {
  const one = house(t);
  await go(one);
  const { words, variables } = JSON.parse(one.inRoom('temp/seen.json'));
  const after = (flag: string) => words[words.indexOf(flag) + 1];
  assert.equal(after('--tools'), 'WebSearch');
  assert.equal(after('--allowedTools'), 'mcp__web__open', 'the search isn\'t allowed beforehand');
  assert.equal(after('--permission-prompt-tool'), 'mcp__web__may');
  assert.deepEqual(JSON.parse(after('--mcp-config')), { mcpServers: { web: { type: 'http', url: '<door>' } } });
  assert.ok(words.includes('--strict-mcp-config'));
  assert.match(after('--disallowedTools'), /WebFetch/);
  assert.ok(variables.includes('CLAUDE_CODE_DISABLE_AUTO_MEMORY') && !variables.includes('HTTPS_PROXY'));
  assert.deepEqual(readdirSync(join(one.room, 'work')), []);
});

for (const [mode, end] of [['has a shell', /not what the authorization names/], ['has a connector', /not what the authorization names/], ['finds no web', /not what the authorization names/], ['says more later', /words of its own/], ['ends with an error', /ended with an error/], ['says nothing', /answer was empty/], ['never ends', /time limit/]] as const) {
  test(`it doesn't count when the program ${mode}, and a record is there`, async t => {
    const one = house(t, mode, { change: text => text.replace('minutes: 60', 'minutes: 1') });
    await assert.rejects(go(one), stops(end));
    assert.match(one.record(), /This session doesn't count/);
  });
}

test('nothing begins when the trial shows another way out, or a search that carries more than its query', async t => {
  for (const mode of ['trial: asks nobody', 'trial: tells too much']) {
    const one = house(t, mode);
    await assert.rejects(go(one), stops(/the trial before it failed/));
    assert.equal(existsSync(join(one.room, 'begun.txt')), false);
  }
});

test('the check tells line by line what holds, with an invented page', async t => {
  const one = house(t);
  assert.equal(await checkResearching(one.on, unit, id), true, one.lines.join('\n'));
  assert.ok(one.lines.some(line => /^ok {4}every query and every page is noted/.test(line)));
  assert.equal(existsSync(one.room), false);
});

test('a session that looks nowhere is one all the same, and it is begun only once', async t => {
  const one = house(t, 'looks nowhere');
  await go(one);
  assert.match(one.record(), /Nowhere\./);
  await assert.rejects(startResearching(one.on, unit, id, web), stops(/begun already/));
  assert.throws(() => { setUpResearching(one.on, unit, id, { reserve: true }); }, stops(/technical failure only/));
});

test('the reserve is for a technical failure, once', async t => {
  const one = house(t, 'ends with an error');
  await assert.rejects(go(one), stops(/--reserve/));
  one.now.mode = 'good';
  setUpResearching(one.on, unit, id, { reserve: true });
  await startResearching(one.on, unit, id, web);
  assert.match(one.inRoom(`record/${folder}/authorizations/auth-006-record-reserve.md`), /This is the reserve/);
  assert.throws(() => { setUpResearching(one.on, unit, id, { reserve: true }); }, stops(/used up/));
});

test('a dry run opens both ways and asks for neither', async t => {
  const one = house(t, 'looks nowhere');
  assert.equal(await dryRunForResearching(one.on, one.on.adapters['Claude Code']!, { version: '2.1.358', model: 'claude-opus-5-6', effort: 'medium' }), true, one.lines.join('\n'));
});

test('what may be private is never shown, and an ordinary address with a folder called home is', () => {
  assert.match(shown('a word that was lent', ['that was lent']), /^not shown/);
  assert.match(shown('/home/somebody/x', []), /^not shown/);
  assert.equal(shown('https://example.org/home/x', []), '`https://example.org/home/x`');
});
