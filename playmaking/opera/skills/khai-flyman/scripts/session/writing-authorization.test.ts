import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findAccepted, findWriting, roleOf } from './accepted.ts';
import { readAuthorization, readWriting, Stop } from './authorization.ts';
import { authorization, folder, sha256, unit } from './fixture.ts';
import { brief, first, inputs, SKILL_FOLDER, target, writingAuthorization, writingStage } from './writing-fixture.ts';

const pin = 'a'.repeat(40);
const harness = 'b'.repeat(40);
const good = writingAuthorization({ pin, harness });
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const refused = (text: string, words: RegExp) => assert.throws(() => readWriting(text), stops(words));
const swap = (from: string | RegExp, to: string) => { const text = good.replace(from, to); assert.notEqual(text, good, `nothing to change: ${from}`); return text; };
const all = Object.entries(inputs).map(([path, text]) => [path, sha256(text)] as [string, string]);
const sha = 'c'.repeat(64);

test('a complete authorization that writes is read as it stands', () => {
  const { session, harness: runner } = readWriting(good);
  assert.equal(runner, harness);
  assert.deepEqual([session.model, session.effort, session.program, session.version, session.minutes, session.reserve, session.brief], ['claude-opus-5-6', 'medium', 'Claude Code', '2.1.358', 60, 1, brief]);
  assert.deepEqual(session.message, { path: first[0], sha256: sha256(first[1]) });
  assert.deepEqual(session.inputs.map(({ path }) => path), Object.keys(inputs));
});

test('a reading is no writing, and a writing is no reading', () => {
  refused(authorization({ pin, harness }), /is no writing/);
  assert.throws(() => readAuthorization(good), stops(/only.*reading/));
});

test('every field that is missing or unknown stops it, and the runner has a commit', () => {
  for (const field of ['model', 'effort', 'program', 'tools', 'minutes', 'skill']) refused(swap(new RegExp(`^    ${field}: .*\\n`, 'm'), ''), new RegExp(`${field} is missing`));
  refused(swap(/    message:\n.*\n.*\n/, ''), /message is missing/);
  refused(swap('    minutes: 60\n', '    minutes: 60\n    network: true\n'), /network is unknown/);
  refused(swap(`harness_commit: "${harness}"`, 'harness_commit: null'), /harness_commit/);
});

test('an author has these four tools and no other', () => {
  for (const tools of ['[]', '[Read, Write, Edit]', '[Read, Write, Edit, Skill, Bash]', '[Read, Write, Edit, WebFetch]']) refused(swap('[Read, Write, Edit, Skill]', tools), /tools are not Read, Write, Edit, Skill/);
});

test('it says what is made, where it belongs, and with which Skill', () => {
  const { session } = readWriting(good);
  assert.equal(session.skill, 'khai-playwright');
  assert.deepEqual(session.makes, [{ path: target, type: 'position', says: { owner: `${unit}/playhouse.md` }, rewrites: [] }]);
  const makes = (...all: Record<string, string>[]) => writingAuthorization({ pin, harness, makes: all });
  const one = { path: target, type: 'position', owner: 'null' };
  assert.deepEqual(readWriting(makes(one, { ...one, path: `${unit}/more/` })).session.makes.map(({ path, says }) => [path, says.owner]), [[target, null], [`${unit}/more/`, null]]);
  for (const path of ['playhouses/grimm/company/x.md', `${unit}/sourcebook.md`, `${unit}/README.md`, `${unit}/company/README.md`, `${folder}/author-brief-x.md`, `${unit}/commissions/`, `${unit}/rehearsals/x.md`, `${unit}/`, `${unit}/x.txt`, `${unit}/../x.md`, 'x.md', '.claude/x.md']) refused(makes({ ...one, path }), /must not be made here|plain path/);
  refused(makes(one, one), /twice/);
  refused(makes({ ...one, path: brief }), /must not be made/);
  refused(makes({ path: target, owner: 'null' }), /type/);
  refused(makes({ ...one, colour: '[a, b]' }), /colour/);
  refused(swap(/    makes:\n(      .*\n)+(?=    message)/, '    makes: []\n'), /makes nothing/);
  for (const name of ['../khai-playwright', 'Khai', '""']) refused(swap('    skill: khai-playwright', `    skill: ${name}`), /skill is no plain name|must not reach/);
});

test('a text that is there already may be rewritten, in its place or beside it', () => {
  const made = (path: string, rewrites: [string, string] | [string, string][], ...more: Record<string, string>[]) => writingAuthorization({ pin, harness, makes: [{ path, type: 'position', owner: 'null' }, ...more], rewrites });
  const version = `${folder}/text-narrator-two.md`;
  const old = `${folder}/text-narrator.md`;
  assert.deepEqual(readWriting(made(target, [target, sha])).session.makes[0].rewrites, [{ path: target, sha256: sha }]);
  assert.equal(readWriting(made(version, [old, sha], { path: `${folder}/text-lamp.md`, type: 'position', owner: 'null' })).session.makes[0].rewrites[0].path, old, 'a version of a round lies in the commission');
  refused(made(target, [target, 'abc']), /hash/);
  // One new text may be made from several, and then it lies beside them.
  const third = `${folder}/text-narrator-three.md`;
  assert.deepEqual(readWriting(made(version, [[old, sha], [third, sha]])).session.makes[0].rewrites.map(({ path }) => path), [old, third]);
  refused(made(target, [[target, sha], [old, sha]]), /lies beside them/);
  refused(made(version, [[old, sha], [old, sha]]), /stands twice/);
  refused(made(version, []  as [string, string][]), /names nothing|fields|hash/);
  refused(made(version, [[old, sha], [`${folder}/reading-danish.md`, sha]]), /no text that may be rewritten here/);
  for (const path of [`${folder}/author-brief-narrator.md`, `${folder}/reading-danish.md`, `${folder}/authorizations/auth-001.md`, `${unit}/sourcebook.md`, 'playhouses/grimm/company/director.md', 'patterns/language/engine.md']) refused(made(target, [path, sha]), /no text that may be rewritten here/);
  refused(made(`${unit}/more/`, [target, sha]), /a folder rewrites nothing/);
  refused(made(target, [`${unit}/company/first.md`, sha], { path: `${unit}/company/first.md`, type: 'position', owner: 'null' }), /first\.md is there already/);
});

test('one session with at most one in reserve, and no more than three hours', () => {
  refused(swap('ceiling: 2', 'ceiling: 3'), /ceiling/);
  refused(swap('  writing: 1', '  writing: 2').replace('ceiling: 2', 'ceiling: 3'), /reserve/);
  refused(swap('minutes: 60', 'minutes: 181'), /minutes/);
  assert.equal(readWriting(swap('  writing: 1', '  writing: 0').replace('ceiling: 2', 'ceiling: 1')).session.reserve, 0);
});

test('an author gets one brief, the Skill and opened Patterns, and nothing from behind the stage', () => {
  for (const path of [
    `${folder}/operator-brief.md`, `${folder}/acceptance.md`, `${folder}/reading-danish.md`, `${folder}/authorizations/auth-002.md`, `${folder}/writing-narrator.md`, `${folder}/authorizations/author-brief.md`,
    `${unit}/playhouse.md`, `${unit}/sourcebook.md`, `${unit}/company/narrator.md`, 'playhouses/grimm/company/narrator.md', 'playhouses/grimm/commissions/playhouses-grimm/author-brief-x.md',
    'patterns/language/sourcebook.md', 'patterns/andersen/lens.md', 'patterns/grimm/lens.md', 'patterns/language/commissions/x/brief.md', 'patterns/language/rehearsals/x/y.md', 'patterns/README.md',
    'playmaking/opera/skills/khai-playwright-two/SKILL.md', 'playmaking/opera/skills/khai-flyman/SKILL.md', 'company/critic.md', 'tale/more/page-1.jpg', 'tale/page.exe', '.claude/settings.json',
  ]) refused(writingAuthorization({ pin, harness, inputs: [...all, [path, sha]] }), /must not reach this author|plain path/);
  refused(writingAuthorization({ pin, harness, inputs: all.slice(1) }), /exactly one brief/);
  refused(writingAuthorization({ pin, harness, inputs: [...all, [`${folder}/author-brief.md`, sha]] }), /exactly one brief/);
  refused(writingAuthorization({ pin, harness, inputs: [...all, all[1]] }), /twice/);
  refused(writingAuthorization({ pin, harness, inputs: [[brief, 'abc'], ...all.slice(1)] }), /hash/);
  for (const path of [brief, `${folder}/reading-danish.md`, 'writing-narrator.md', `${unit}/writing-narrator.md`]) refused(writingAuthorization({ pin, harness, first: [path, sha] }), /no first message/);
});

test('a Play may borrow from one house, without the overview of its Company, and may bring its tale', () => {
  const play = (paths: string[]) => writingAuthorization({ pin, harness, inputs: [...all, ...paths.map(path => [path, sha] as [string, string])], change: text => text.replaceAll(folder, 'plays/andersen-play/commissions/plays-andersen-play').replace(`unit: ${unit}`, 'unit: plays/andersen-play').replace('commission: playhouses-andersen', 'commission: plays-andersen-play').replace(`path: ${target}`, 'path: plays/andersen-play/telling.md') });
  const { session } = readWriting(play(['playhouses/andersen/company/narrator.md', 'tale/page-1.jpg']));
  assert.deepEqual([session.house, session.inputs.at(-1)!.path], ['playhouses/andersen', 'tale/page-1.jpg']);
  refused(play(['playhouses/andersen/company/README.md']), /must not reach/);
  refused(play(['playhouses/andersen/playhouse.md']), /must not reach/);
  refused(play(['playhouses/andersen/company/narrator.md', 'playhouses/grimm/company/narrator.md']), /more than one Playhouse/);
});

test('the accepted authorization is found with its files, and its role is told', t => {
  const one = writingStage(t);
  const commit = one.authorizeWriting();
  const ask = { clone: one.clone, unit, id: 'auth-006', runner: one.runner };
  assert.equal(roleOf(ask), 'writing');
  const found = findWriting(ask);
  assert.equal(found.acceptedIn, commit);
  assert.deepEqual(found.files.map(({ path, bytes }) => [path, bytes.toString('utf8')]), Object.entries(inputs));
  assert.equal(found.message.bytes.toString('utf8'), first[1]);
  assert.throws(() => findAccepted(ask), stops(/only.*reading/));
  one.authorize({ id: 'auth-007' });
  assert.equal(roleOf({ ...ask, id: 'auth-007' }), 'reading');
  assert.throws(() => findWriting({ ...ask, id: 'auth-007' }), stops(/is no writing/));
});

test('the Skill is offered whole, as the commit has it', t => {
  const one = writingStage(t);
  one.authorizeWriting({ inputs: all.filter(([path]) => !path.endsWith('position.md')) });
  assert.throws(() => findWriting({ clone: one.clone, unit, id: 'auth-006', runner: one.runner }), stops(/references\/position\.md/));
});

test('a brief that has changed since the yes, and a first message of another brief, stop it', t => {
  const one = writingStage(t);
  const ask = { clone: one.clone, unit, id: 'auth-006', runner: one.runner };
  one.authorizeWriting();
  one.put({ [brief]: 'other' });
  assert.throws(() => findWriting(ask), stops(/author-brief-narrator\.md has changed/));
  const two = writingStage(t);
  const words = first[1].replace(brief, `${folder}/author-brief-other.md`);
  const other = two.put({ [first[0]]: words });
  two.authorizeWriting({ pin: other, first: [first[0], sha256(words)] });
  assert.throws(() => findWriting({ ...ask, clone: two.clone, runner: two.runner }), stops(/doesn't name the brief/));
  assert.ok(inputs[`${SKILL_FOLDER}/SKILL.md`]);
});
