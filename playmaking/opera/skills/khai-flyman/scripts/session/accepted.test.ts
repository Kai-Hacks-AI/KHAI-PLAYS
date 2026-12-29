import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { findAccepted, Git } from './accepted.ts';
import { Stop } from './authorization.ts';
import { folder, git, opening, page, sha256, stage, texts, unit, withOpening } from './fixture.ts';
import { layOut } from './message.ts';

type Stage = ReturnType<typeof stage>;
const find = ({ clone, runner }: Stage, id = 'auth-006') => findAccepted({ clone, unit, id, runner });
const refused = (one: Stage, words: RegExp, id?: string) => assert.throws(() => find(one, id), (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error)));

test('T1: a clone that has seen nothing yet fetches first and finds the accepted authorization', t => {
  const one = stage(t);
  const commit = one.authorize();
  const found = find(one);
  assert.equal(found.acceptedIn, commit);
  assert.equal(found.rehearsal, 'rehearsal/playhouses/andersen');
  assert.equal(found.path, `${folder}/authorizations/auth-006.md`);
  assert.deepEqual(found.files.map(({ path, bytes }) => [path, bytes.toString('utf8')]), Object.entries(texts));
});

test('when GitHub can\'t be reached, what the clone knew before is not used', t => {
  const one = stage(t);
  one.authorize();
  find(one);
  git(one.clone, 'config', '--unset', git(one.clone, 'config', '--name-only', '--get-regexp', '^url\\.'));
  git(one.clone, 'config', `url.file://${one.root}/nowhere.insteadOf`, 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git');
  refused(one, /GitHub/);
});

test('a clone of another repository, a folder without one and a cut-off history are refused', t => {
  const one = stage(t);
  one.authorize();
  assert.throws(() => findAccepted({ clone: one.root, unit, id: 'auth-006', runner: one.runner }), Stop);
  git(one.clone, 'remote', 'set-url', 'origin', 'https://github.com/Somebody/ELSE.git');
  refused(one, /KHAI-PLAYS/);
  git(one.clone, 'remote', 'set-url', 'origin', 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS.git');
  git(one.clone, 'fetch', '-q', '--depth=1', 'origin', 'repertoire');
  refused(one, /shallow/);
});

test('an authorization that nobody accepted is none', t => {
  const one = stage(t);
  refused(one, /not on/);
  one.on('workshop/playhouses/andersen/ask', 'rehearsal/playhouses/andersen');
  one.authorize();
  refused(one, /not on/);
  refused(one, /three digits/, '../auth-006');
  for (const other of ['../andersen', 'playhouses/andersen/', '-x']) assert.throws(() => findAccepted({ clone: one.clone, unit: other, id: 'auth-006', runner: one.runner }), /no plain path/);
});

test('a closed commission gives no session', t => {
  const one = stage(t);
  one.authorize();
  one.on('repertoire');
  one.put({ 'delivery/commissions/playhouses-andersen.json': JSON.stringify({ rehearsal: 'rehearsal/playhouses/andersen', unit, issue: 500, spent: true }) });
  refused(one, /open commission/);
});

test('an authorization that was changed after its acceptance no longer counts, even if it was changed back', t => {
  const one = stage(t);
  one.authorize();
  one.authorize({ change: text => text.replace('minutes: 30', 'minutes: 60') });
  refused(one, /changed/);
  one.authorize();
  refused(one, /changed/);
});

test('what was changed inside the pull request before its acceptance does no harm: the merge is the acceptance', t => {
  const one = stage(t);
  one.on('workshop/playhouses/andersen/ask', 'rehearsal/playhouses/andersen');
  one.authorize({ change: text => text.replace('minutes: 30', 'minutes: 60') });
  const last = one.authorize();
  one.on('rehearsal/playhouses/andersen');
  git(one.github, 'merge', '-q', '--no-ff', '-m', 'accepted', 'workshop/playhouses/andersen/ask');
  const merge = git(one.github, 'rev-parse', 'HEAD');
  assert.notEqual(merge, last);
  assert.equal(find(one).acceptedIn, merge);
});

test('the same number in two open commissions of one unit is no answer', t => {
  const one = stage(t);
  one.authorize();
  one.on('rehearsal/playhouses/andersen-personas', 'rehearsal/playhouses/andersen');
  one.put({ [`${unit}/commissions/andersen-personas/authorizations/auth-006.md`]: 'x' });
  one.on('repertoire');
  one.put({ 'delivery/commissions/andersen-personas.json': JSON.stringify({ rehearsal: 'rehearsal/playhouses/andersen-personas', unit, issue: 501 }) });
  refused(one, /more than one/);
});

test('without Git it says so', t => {
  const one = stage(t);
  const path = process.env.PATH;
  t.after(() => { process.env.PATH = path; });
  process.env.PATH = '';
  refused(one, /Git can't be started/);
});

test('a later authorization replaces it', t => {
  const one = stage(t);
  one.authorize();
  one.authorize({ id: 'auth-007', supersedes: 'auth-006' });
  refused(one, /auth-007/);
  assert.equal(find(one, 'auth-007').authorization.id, 'auth-007');
});

test('an authorization that says it is another one is refused', t => {
  const one = stage(t);
  one.put({ [`${folder}/authorizations/auth-006.md`]: readFileSync(join(one.github, (one.authorize({ id: 'auth-008' }), `${folder}/authorizations/auth-008.md`)), 'utf8') });
  refused(one, /auth-008/);
});

test('a file with another hash, a missing one, a link and an executable one are refused', t => {
  const path = `${unit}/company/narrator.md`;
  const rest = Object.entries(texts).filter(([name]) => name !== path).map(([name, text]) => [name, sha256(text)] as [string, string]);
  const wrong = stage(t);
  wrong.authorize({ message: [...rest, [path, 'd'.repeat(64)]] });
  refused(wrong, /narrator\.md.*hash/);
  const missing = stage(t);
  missing.authorize({ message: [...rest, [`${unit}/company/nobody.md`, 'd'.repeat(64)]] });
  refused(missing, /nobody\.md/);
  const link = stage(t);
  const blob = git(link.github, 'hash-object', '-w', `${unit}/playhouse.md`);
  for (const mode of ['120000', '100755']) {
    git(link.github, 'update-index', '--add', '--cacheinfo', `${mode},${blob},${unit}/company/linked.md`);
    git(link.github, 'commit', '-q', '-m', mode);
    const pin = git(link.github, 'rev-parse', 'HEAD');
    git(link.github, 'checkout', '-q', '-B', 'rehearsal/playhouses/andersen', pin, '-f');
    link.authorize({ pin, id: mode === '120000' ? 'auth-006' : 'auth-007', message: [...rest, [`${unit}/company/linked.md`, sha256(texts[`${unit}/playhouse.md`])]] });
    refused(link, /linked\.md.*ordinary/, mode === '120000' ? 'auth-006' : 'auth-007');
  }
});

test('the opening text is read at the pin like every other file, and nothing else is', t => {
  const one = stage(t);
  assert.equal(find((one.authorize(), one)).opening, null);
  const two = stage(t);
  const pin = two.put({ [opening[0]]: opening[1] });
  two.authorize({ pin, change: withOpening });
  const found = find(two);
  assert.equal(found.opening?.bytes.toString('utf8'), opening[1]);
  assert.deepEqual(found.files.map(({ path }) => path), Object.keys(texts));
  two.put({ [opening[0]]: opening[1].replace('letter', 'poem') });
  refused(two, /critic-opening\.md.*changed/);
  const three = stage(t);
  three.authorize({ pin: three.put({ [opening[0]]: opening[1].replace('letter', 'poem') }), change: withOpening });
  refused(three, /critic-opening\.md.*hash/);
});

test('a text that has changed on the Rehearsal since the pin ends the authorization', t => {
  const one = stage(t);
  one.authorize();
  one.put({ [`${unit}/company/narrator.md`]: page('Fortæller', 'En ny tekst.') });
  refused(one, /narrator\.md.*changed/);
});

test('the pin lies in the history of the Rehearsal, before the authorization', t => {
  const one = stage(t);
  one.on('elsewhere', 'rehearsal/playhouses/andersen');
  const pin = one.put({ 'note.md': 'x' });
  one.on('rehearsal/playhouses/andersen');
  one.authorize({ pin });
  refused(one, /definition_pin/);
});

test('the runner that runs is the one that the authorization names', t => {
  const one = stage(t);
  one.authorize();
  const code = join(one.runner, 'scripts', 'session', 'run.ts');
  writeFileSync(code, 'export const run = 1;\r\n');
  find(one); // A checkout with Windows line ends is the same program.
  writeFileSync(code, 'export const run = 2;\n');
  refused(one, /run\.ts/);
  writeFileSync(code, 'export const run = 1;\n');
  mkdirSync(join(one.runner, 'scripts', 'more'));
  writeFileSync(join(one.runner, 'scripts', 'more', 'extra.ts'), '');
  refused(one, /extra\.ts/);
});

test('a runner with another package, or with a link in it, is refused', t => {
  const one = stage(t);
  one.authorize();
  const installed = join(one.runner, 'node_modules', '.package-lock.json');
  const right = readFileSync(installed, 'utf8');
  writeFileSync(installed, right.replace('sha512-right', 'sha512-other'));
  refused(one, /tool/);
  writeFileSync(installed, '{"packages":{}}');
  refused(one, /tool/);
  writeFileSync(installed, right);
  find(one);
  symlinkSync(join(one.root, 'github'), join(one.runner, 'scripts', 'linked'), 'junction');
  refused(one, /link/);
});

test('a runner whose commit nobody accepted is refused', t => {
  const one = stage(t);
  one.on('workshop/opera/session-runner/try', 'rehearsal/opera/session-runner');
  const harness = one.put({ 'note.md': 'x' });
  one.on('rehearsal/playhouses/andersen');
  one.authorize({ harness });
  refused(one, /harness_commit/);
});

test('T3: a Git that turns line ends into those of Windows, and variables that lead it elsewhere, change nothing', t => {
  const one = stage(t);
  one.authorize();
  const before = layOut(find(one));
  git(one.clone, 'config', 'core.autocrlf', 'true');
  git(one.clone, 'config', 'core.eol', 'crlf');
  const kept = { ...process.env };
  t.after(() => { for (const key of ['GIT_DIR', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']) if (kept[key] === undefined) delete process.env[key]; else process.env[key] = kept[key]; });
  Object.assign(process.env, { GIT_DIR: join(one.root, 'nowhere'), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.autocrlf', GIT_CONFIG_VALUE_0: 'true' });
  assert.equal(new Git(one.clone).text('', 'config', '--get', 'core.autocrlf'), 'false');
  const after = layOut(find(one));
  assert.equal(after.text, before.text);
  assert.doesNotMatch(after.text, /\r/);
});

test('an object that somebody swapped inside the clone is not taken', t => {
  const one = stage(t);
  one.authorize();
  find(one);
  const old = git(one.github, 'rev-parse', `HEAD:${unit}/company/narrator.md`);
  writeFileSync(join(one.clone, 'other.md'), page('Fortæller', 'Noget andet.'));
  const other = git(one.clone, 'hash-object', '-w', 'other.md');
  git(one.clone, 'replace', old, other);
  assert.equal(find(one).files.find(({ path }) => path.endsWith('narrator.md'))!.bytes.toString('utf8'), texts[`${unit}/company/narrator.md`]);
});
