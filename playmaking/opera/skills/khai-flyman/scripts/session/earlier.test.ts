import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readAuthorization, Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { authorization, folder, inventedLogin, page, sha256, stage, unit } from './fixture.ts';
import { setUp, start, type Stage } from './session.ts';

const fake = fileURLToPath(new URL('./fake-program.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const question = `${folder}/reading-both.md`;
const asked = page('Spørgsmålet', 'Hvad gør de to?');
const answers = (of = '[auth-006, auth-007]', under = '["Den første", "Den anden"]') => (text: string) => text.replace('    layout: texts\n', `    layout: texts\n    answers:\n      of: ${of}\n      under: ${under}\n`);
const said = { 'auth-006': 'Jeg flyttede stolen.', 'auth-007': 'Jeg gik min vej.' };

function house(t: TestContext) {
  const github = stage(t);
  const pin = github.put({ [question]: asked }, 'question');
  github.authorize({ id: 'auth-008', pin, message: [[question, sha256(asked)]], change: answers() });
  const home = join(github.root, 'home');
  mkdirSync(join(home, 'logins', 'claude-code'), { recursive: true });
  writeFileSync(join(home, 'logins', 'claude-code', '.credentials.json'), inventedLogin());
  const lines: string[] = [];
  const adapter = claudeCode({ managed: [] });
  adapter.find = (_, version) => ({ file: process.execPath, first: [fake, 'good'], version });
  const on: Stage = {
    home, machine: { clone: github.clone, rooms: join(github.root, 'rooms'), programs: join(github.root, 'programs') },
    adapters: { 'Claude Code': adapter }, environment: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, SYSTEMDRIVE: process.env.SYSTEMDRIVE },
    profile: join('/', 'nobody'), say: line => { lines.push(line); }, runner: github.runner,
  };
  const roomOf = (id: string) => join(github.root, 'rooms', `playhouses-andersen-${id}`);
  /** An earlier session as it lies there when it is over. */
  const earlier = (id: string, answer: string, { ended = 'It answered.', hash = sha256(answer) } = {}) => {
    const records = join(roomOf(id), 'record', folder, 'authorizations');
    mkdirSync(records, { recursive: true });
    writeFileSync(join(roomOf(id), 'answer.md'), answer);
    writeFileSync(join(records, `${id}-record.md`), `---\ntitle: "x"\n---\n\n# Record of the reading under ${id}\n\n${ended}\n\n|  | SHA-256 |\n| --- | --- |\n| The answer | \`${hash}\` |\n`);
  };
  const inRoom = (path: string) => readFileSync(join(roomOf('auth-008'), path), 'utf8');
  return { on, lines, earlier, inRoom };
}

test('two earlier answers reach a reader under neutral names, in the order of their hashes, and nobody is told which is which', async t => {
  const one = house(t);
  for (const [id, answer] of Object.entries(said)) one.earlier(id, answer);
  setUp(one.on, unit, 'auth-008');
  const [first, second] = Object.values(said).sort((a, b) => sha256(a) < sha256(b) ? -1 : 1);
  assert.equal(one.inRoom('message.txt'), `# Den første\n\n${first}\n\n# Den anden\n\n${second}\n\nHvad gør de to?\n`);
  await start(one.on, unit, 'auth-008');
  const record = one.inRoom(`record/${folder}/authorizations/auth-008-record.md`);
  assert.match(record, /It answered\./);
  for (const [id, answer] of Object.entries(said)) {
    assert.match(record, new RegExp(`\\| \`${id}\` \\| \`${sha256(answer)}\` \\|`));
    assert.ok(!record.includes(answer) && !one.lines.join('\n').includes(answer), 'the answers stay private');
  }
  assert.match(record, /in the order of their hashes/);
  assert.match(one.lines.join('\n'), /the answers of auth-006, auth-007/);
  assert.doesNotMatch(one.lines.join('\n'), new RegExp(sha256(first)), 'whoever runs it is not told either');
});

test('an answer that is missing, that failed or that was changed reaches nobody', t => {
  const one = house(t);
  const refused = (words: RegExp) => assert.throws(() => setUp(one.on, unit, 'auth-008'), stops(words));
  one.earlier('auth-006', said['auth-006']);
  refused(/auth-007 has no answer here/);
  one.earlier('auth-007', said['auth-007'], { ended: "The time limit stopped it. **This reading doesn't count.**" });
  refused(/auth-007 doesn't count/);
  one.earlier('auth-007', `${said['auth-007']} Og kom igen.`, { hash: sha256(said['auth-007']) });
  refused(/answer of auth-007 has changed/);
  one.earlier('auth-007', said['auth-006']);
  refused(/the same answer/);
  one.earlier('auth-007', said['auth-007']);
  setUp(one.on, unit, 'auth-008');
  one.earlier('auth-007', 'En anden aften.');
  return assert.rejects(start(one.on, unit, 'auth-008'), stops(/the room has changed since setup/));
});

test('an authorization says which answers, and under which names', () => {
  const form = { pin: 'a'.repeat(40), harness: 'b'.repeat(40), id: 'auth-008', message: [[question, sha256(asked)]] as [string, string][] };
  const read = (change: (text: string) => string) => readAuthorization(authorization({ ...form, change }));
  assert.deepEqual(read(answers()).session.answers, { of: ['auth-006', 'auth-007'], under: ['Den første', 'Den anden'] });
  assert.equal(readAuthorization(authorization({ pin: form.pin, harness: form.harness })).session.answers, null);
  for (const [change, words] of [
    [answers('[]', '[]'), /answers: of names no authorization/],
    [answers('[auth-006, auth-006]'), /answers: of names one twice/],
    [answers('[auth-006, auth-008]'), /answers: of names this one/],
    [answers('[auth-6, auth-007]'), /answers: of names no authorization/],
    [answers(undefined, '["Den første"]'), /answers: under has not one name for each/],
    [answers(undefined, '["Den første", "Den første"]'), /answers: under has not one name for each/],
    [answers(undefined, '["auth-006", "Den anden"]'), /answers: under gives away/],
    [(text: string) => answers()(text).replace('layout: texts', 'layout: passages'), /answers can't be cut into passages/],
    [(text: string) => text, /the message holds no text/],
  ] as const) assert.throws(() => read(change), stops(words));
});
