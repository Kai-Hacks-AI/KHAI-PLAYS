import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readAuthorization, Stop } from './authorization.ts';
import { claudeCode } from './claude-code.ts';
import { authorization, folder, inventedLogin, page, sha256, stage, unit } from './fixture.ts';
import { recordOfPlaying } from './playing-record.ts';
import { setUp, start, type Stage } from './session.ts';

const fake = fileURLToPath(new URL('./fake-program.ts', import.meta.url));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const question = `${folder}/reading-both.md`;
const asked = page('Spørgsmålet', 'Hvad gør de to?');
const answers = (of = '[auth-006, auth-007]', under = '["Den første", "Den anden"]') => (text: string) => text.replace('    layout: texts\n', `    layout: texts\n    answers:\n      of: ${of}\n      under: ${under}\n`);
const said = { 'auth-006': 'Jeg flyttede stolen.', 'auth-007': 'Jeg gik min vej.' };

function house(t: TestContext, change = answers()) {
  const github = stage(t);
  const pin = github.put({ [question]: asked }, 'question');
  github.authorize({ id: 'auth-008', pin, message: [[question, sha256(asked)]], change });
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
  /** An earlier play as it lies there when it is over. */
  const played = (id: string, scene: string, { ended = 'It was played to the end.', hash = sha256(scene), record = `${id}-record.md`, page = `# Record of the play under ${id}\n\n${ended}\n\n## What stays private\n\nWhile the scene exists, it can be recognized by its SHA-256: \`${hash}\`.\n` }: { ended?: string; hash?: string; record?: string; page?: string } = {}) => {
    const records = join(roomOf(id), 'record', folder, 'authorizations');
    mkdirSync(records, { recursive: true });
    writeFileSync(join(roomOf(id), 'scene.md'), scene);
    writeFileSync(join(records, record), page);
  };
  const inRoom = (path: string) => readFileSync(join(roomOf('auth-008'), path), 'utf8');
  return { on, lines, earlier, played, inRoom };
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

// A scene of a play in turns, for a reader who has to know which one it is.
const scenes = (of = '[auth-007, auth-006]', under = '["Den lange side, spillet", "Den korte side, spillet"]') => (text: string) => text.replace('    layout: texts\n', `    layout: texts\n    scenes:\n      of: ${of}\n      under: ${under}\n`);
const spoken = { 'auth-006': '## 1, Director\n\nDet banker.\n\n## 1, Lygtetænderen\n\nSå bank.\n', 'auth-007': '## 1, Director\n\nDet banker.\n\n## 1, Lygtetænderen\n\nJeg åbner ikke.\n' };

test('scenes of plays reach a reader under the names and in the order of the authorization', async t => {
  const one = house(t, scenes());
  for (const [id, scene] of Object.entries(spoken)) one.played(id, scene);
  setUp(one.on, unit, 'auth-008');
  assert.equal(one.inRoom('message.txt'), `# Den lange side, spillet\n\n${spoken['auth-007'].trim()}\n\n# Den korte side, spillet\n\n${spoken['auth-006'].trim()}\n\nHvad gør de to?\n`);
  await start(one.on, unit, 'auth-008');
  const record = one.inRoom(`record/${folder}/authorizations/auth-008-record.md`);
  assert.match(record, /It answered\./);
  for (const [id, scene] of Object.entries(spoken)) assert.ok(record.includes(`| \`${id}\` | \`${sha256(scene)}\` |`));
  assert.doesNotMatch(record, /in the order of their hashes|Så bank|Jeg åbner/);
  assert.match(record, /scenes of earlier plays, in this order, under the names "Den lange side, spillet", "Den korte side, spillet"/);
  assert.doesNotMatch(one.lines.join('\n'), /Så bank|Jeg åbner/);
  assert.match(one.lines.join('\n'), /the scenes of auth-007, auth-006, in this order/);
});

test('a scene that is missing, that was broken off, that was changed or that is no play reaches nobody, and a reserve counts', t => {
  const one = house(t, scenes('[auth-006]', '["Scenen"]'));
  const refused = (words: RegExp) => assert.throws(() => setUp(one.on, unit, 'auth-008'), stops(words));
  refused(/auth-006 has no scene here/);
  one.earlier('auth-006', said['auth-006']);
  refused(/auth-006 doesn't count, so nobody reads its scene/);
  one.played('auth-006', spoken['auth-006'], { ended: "The time limit stopped it. **This play doesn't count.**" });
  refused(/auth-006 doesn't count/);
  one.played('auth-006', `${spoken['auth-006']}\nOg mere.\n`, { hash: sha256(spoken['auth-006']) });
  refused(/scene of auth-006 has changed/);
  const two = house(t, scenes('[auth-006]', '["Scenen"]'));
  two.played('auth-006', spoken['auth-006'], { ended: 'This is the reserve. The first play failed for a technical reason, and it has a page of its own. It was played to the end.', record: 'auth-006-record-reserve.md' });
  setUp(two.on, unit, 'auth-008');
  assert.match(two.inRoom('message.txt'), /^# Scenen\n\n## 1, Director/);
});

test('texts, answers and scenes may stand together, and the rules for names are the same', t => {
  const form = { pin: 'a'.repeat(40), harness: 'b'.repeat(40), id: 'auth-008', message: [[question, sha256(asked)]] as [string, string][] };
  const read = (change: (text: string) => string) => readAuthorization(authorization({ ...form, change }));
  assert.deepEqual(read(scenes()).session.scenes, { of: ['auth-007', 'auth-006'], under: ['Den lange side, spillet', 'Den korte side, spillet'] });
  assert.equal(read(answers()).session.scenes, null);
  for (const [change, words] of [
    [scenes('[]', '[]'), /scenes: of names no authorization/],
    [scenes('[auth-006, auth-008]'), /scenes: of names this one/],
    [scenes(undefined, '["auth-006", "To"]'), /scenes: under gives away/],
    [(text: string) => scenes()(text).replace('layout: texts', 'layout: passages'), /scenes can't be cut into passages/],
    [(text: string) => answers('[auth-004]', '["Scenen"]')(scenes('[auth-005]', '["Scenen"]')(text)), /answers and scenes share a name/],
  ] as const) assert.throws(() => read(change), stops(words));
  const one = house(t, text => answers('[auth-007]', '["Svaret"]')(scenes('[auth-006]', '["Scenen"]')(text)));
  one.earlier('auth-007', said['auth-007']);
  one.played('auth-006', spoken['auth-006']);
  setUp(one.on, unit, 'auth-008');
  assert.equal(one.inRoom('message.txt'), `# Svaret\n\n${said['auth-007']}\n\n# Scenen\n\n${spoken['auth-006'].trim()}\n\nHvad gør de to?\n`);
});

test('a real play leaves a scene and a record that the reader\'s runner takes', async t => {
  const page = recordOfPlaying({ authorization: { id: 'auth-006', pin: 'a'.repeat(40), harness: 'b'.repeat(40), session: { program: 'Claude Code', version: '2.1.358', model: 'claude-opus-5-6', effort: 'medium', turns: 1, minutes: 5, reserve: 0, id: 'P1', director: { instructions: null, message: [] }, performers: [] } }, acceptedIn: 'c'.repeat(40), rehearsal: 'r', commissionFolder: folder, path: `${folder}/authorizations/auth-006.md`, parts: { director: { files: [], opening: null } } } as never,
    { director: { text: 'x', characters: 1, sha256: sha256('x'), opening: null } } as never, { end: 'played', where: null, order: [], rounds: 1, scene: sha256(spoken['auth-006']) }, false, []);
  const one = house(t, scenes('[auth-006]', '["Scenen"]'));
  one.played('auth-006', spoken['auth-006'], { page: page.text });
  setUp(one.on, unit, 'auth-008');
  assert.match(one.inRoom('message.txt'), /^# Scenen/);
});
