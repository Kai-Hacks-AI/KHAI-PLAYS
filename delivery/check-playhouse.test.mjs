// Tests for delivery/check-playhouse.mjs. They need the tools of the Skills, as the tests of check-templates.mjs do.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./check-playhouse.mjs', import.meta.url));
const tools = process.env.TEMPLATE_TOOLS_DIR;
if (!tools && process.env.CI) throw new Error('TEMPLATE_TOOLS_DIR must be set in CI.');
const skip = tools ? false : 'Set TEMPLATE_TOOLS_DIR to run the tests of check-playhouse.mjs.';

const unit = 'playhouses/demo';
const house = `${unit}/playhouse.md`;
const chapters = {
  place: { Taxonomy: 'A building, then a theatre, then a small theatre by the harbour.', Owner: 'The keeper has the only key and sleeps above the stage.', Shown: 'The door stands open and the lamps are lit.', Holds: 'Forty chairs stand here, and none of them matches another.', Offers: 'Whoever comes early may choose a chair near the stove.', Withheld: 'The cellar stays locked until the last guest has gone.' },
  position: { Taxonomy: 'A standing at work, then a standing on the stage, then the one who speaks first.', Owner: 'This reading of the standing belongs to the small theatre by the harbour.', Has: 'I may begin before the others are ready.', Obligations: 'I wait until the door is closed.', Loses: 'I never hear the end from a chair in the house.', Drives: 'I want the room to be quiet before I say a word.' },
  process: { Taxonomy: 'A change, then a change in a room, then the slow cooling of a stove.', Owner: 'This reading of the change belongs to the small theatre by the harbour.', 'Initiated by': 'Nobody puts wood on the fire any more.', Direction: 'The corners grow cold first and the chairs move closer together.', Lever: 'One more log would hold it back for an hour.', Effect: 'The guests keep their coats on and speak less.' },
};
const text = (type, title, more = '', body = chapters[type]) =>
  `---\ntitle: ${title}\ntype: ${type}\nlanguage: en\nowner: ${house}\n${more}---\n\n${Object.entries(body).map(([heading, words]) => `## ${heading}\n\n${words}\n`).join('\n')}`;
const complete = {
  [house]: text('place', 'The theatre by the harbour'),
  [`${unit}/company/README.md`]: '---\ntitle: "The Company"\nlanguage: en\n---\n\n# The Company\n\nHere the people of the small theatre by the harbour have their places, and a place stays theirs when nobody is sitting on it tonight.\n\n- [First voice](first-voice.md): vacant\n',
  [`${unit}/company/first-voice.md`]: text('position', 'First voice'),
  [`${unit}/company/process/cooling.md`]: text('process', 'The stove goes cold'),
  [`${unit}/repertoire.md`]: '---\ntitle: "Demo Playhouse — Repertoire"\nlanguage: en\n---\n\n# Demo Playhouse — Repertoire\n\nThe house lends its [Place](playhouse.md).\n',
  [`${unit}/sourcebook.md`]: '---\nlore: 1\nlanguage: en\n---\n\n## Line of Work\n\nThe house is invented.\n\n## Origin\n\nNo source was used.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNothing was changed.\n',
  [`${unit}/README.md`]: '# Demo\n\nCome in. Begin with [the house itself](playhouse.md).\n',
  [`${unit}/AGENTS.md`]: '# Working in the Demo Playhouse\n\nThe commission lies in [commissions](commissions/first/commission.md).\n',
  [`${unit}/commissions/first/commission.md`]: '# The commission\n',
};

// Runs the check on the complete house with these changes. A null takes a file away.
function check(t, changes = {}, { commit = true, args = [unit], then } = {}) {
  const repo = mkdtempSync(join(tmpdir(), 'house-test-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...rest) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...rest], { cwd: repo });
  const write = files => {
    for (const [path, content] of Object.entries(files)) {
      if (content === null) rmSync(join(repo, path));
      else {
        mkdirSync(dirname(join(repo, path)), { recursive: true });
        writeFileSync(join(repo, path), content);
      }
    }
  };
  git('init', '-q');
  write(complete);
  if (commit) write(changes);
  git('add', '-A');
  git('commit', '-q', '-m', 'house');
  if (!commit) write(changes);
  if (then) {
    write(then(git('rev-parse', 'HEAD').toString().trim()));
    git('add', '-A');
    git('commit', '-qm', 'then');
  }
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args, '--repo', repo, '--tools-dir', tools], { encoding: 'utf8' });
  return { status, stdout, stderr };
}
const passes = ({ status, stdout, stderr }) => assert.equal(status, 0, stdout + stderr);
const voice = `${unit}/company/first-voice.md`;
const overview = `${unit}/company/README.md`;

test('a complete house passes, without a Persona and without house.md', { skip }, t => {
  const result = check(t);
  passes(result);
  assert.match(result.stdout, /^PASS shape: 1 place, 1 position, 1 process$/m);
});

const play = owner => `---
title: The last evening
type: play
description: The stove is cold and nobody wants to be the first to leave.
language: en
source: original
owner: ${owner}
---

## Estate

The small theatre by the harbour wrote this Play and looks after it.

## Name

The last evening

## Arc

It begins when the stove goes cold and it ends when somebody opens the door.

## Company

Whoever has stayed until now takes part, and nobody else is expected tonight.

## Triggers

The lamps burn low, and the keeper has not yet come down with the key.

## Stakes

Whoever leaves first gives up the chair near the stove for the whole winter.
`;

test('a house may hold a Play, as its own or as one that stands for itself', { skip }, t => {
  const inside = `${unit}/company/evening.md`;
  const apart = `${unit}/evening/play.md`;
  const beside = `${unit}/evening/process/cooling.md`;
  const cooling = complete[`${unit}/company/process/cooling.md`];
  const good = check(t, { [inside]: play(house), [apart]: play(apart), [beside]: cooling.replace(`owner: ${house}`, `owner: ${apart}`) });
  passes(good);
  assert.match(good.stdout, /^PASS shape: 1 place, 1 position, 2 process, 2 play$/m);
  const { status, stdout } = check(t, { [inside]: play(inside), [apart]: play(house), [beside]: cooling });
  assert.equal(status, 1);
  assert.match(stdout, /company\/evening\.md doesn't name playhouses\/demo\/playhouse\.md as its owner/);
  assert.match(stdout, /evening\/play\.md doesn't name playhouses\/demo\/evening\/play\.md as its owner/);
  assert.match(stdout, /evening\/process\/cooling\.md doesn't name playhouses\/demo\/evening\/play\.md as its owner/);
});

const german = 'Ich darf anfangen, bevor die anderen fertig sind, und niemand im ganzen Haus kann mir dieses Recht nehmen, solange ich auf der Bühne stehe und das Licht noch brennt. Wer nach mir kommt, muss warten, bis ich das letzte Wort gesprochen habe und die Tür wieder offen steht.';

test('a text and a section may speak another language than the house, if they say so', { skip }, t => {
  const guest = `${unit}/company/guest.md`;
  const mixed = `${unit}/company/mixed.md`;
  const inGerman = Object.fromEntries(Object.keys(chapters.position).map(heading => [heading, german]));
  const result = check(t, {
    [guest]: text('position', 'Gast', '', inGerman).replace('language: en', 'language: de'),
    [mixed]: text('position', 'Two voices', 'sections:\n  Loses: de\n', { ...chapters.position, Loses: german }),
    [overview]: `${complete[overview]}- [Gast](guest.md): vacant\n- [Two voices](mixed.md): vacant\n`,
  });
  passes(result);
  assert.match(result.stdout, /^NOTE another language than the house's needs the Owner's word: playhouses\/demo\/company\/guest\.md \(de\)$/m);
  const { status, stdout } = check(t, { [voice]: text('position', 'First voice', '', { ...chapters.position, Loses: german }) });
  assert.equal(status, 1);
  assert.match(stdout, /first-voice\.md: DETECT_MISMATCH/);
});

test('a house may borrow from another one, whatever language is spoken there', { skip }, t => {
  const away = 'playhouses/other/playhouse.md';
  const lent = 'playhouses/other/company/stimme.md';
  const lend = { [away]: text('place', 'Das andere Haus').replace(`owner: ${house}`, `owner: ${away}`).replace('language: en', 'language: de'), [lent]: text('position', 'Stimme').replace(`owner: ${house}`, `owner: ${away}`).replace('language: en', 'language: de') };
  const using = revision => text('position', 'First voice', `uses:\n  optional:\n    - ${lent}\nlenders:\n  other-playhouse: "${revision}"\n`);
  passes(check(t, lend, { then: revision => ({ [voice]: using(revision) }) }));
  const inside = `${unit}/evening/play.md`;
  passes(check(t, lend, { then: revision => ({ [inside]: play(inside).replace('---\n\n', `uses:\n  required:\n    - ${lent}\nlenders:\n  other-playhouse: "${revision}"\n---\n\n`) }) }));
  const { status, stdout } = check(t, lend, { then: () => ({ [voice]: using('0'.repeat(40)) }) });
  assert.equal(status, 1);
  assert.match(stdout, /^FAIL index\n {2}.*first-voice\.md: invalid-lender-revision/m);
});

test('a README and an AGENTS further inside are ways in, and no texts without a type', { skip }, t => {
  passes(check(t, { [`${unit}/company/process/README.md`]: '# What changes\n\nBegin with [the stove](cooling.md).\n', [`${unit}/company/process/AGENTS.md`]: '# Working here\n\nThe commission lies in [commissions](../../commissions/first/commission.md).\n' }));
});

test('of everything but the Place a house may hold none', { skip }, t => {
  passes(check(t, { [voice]: null, [`${unit}/company/process/cooling.md`]: null, [overview]: complete[overview].replace(/^- .*\n/m, '') }));
});

test('front pages may still be missing, and the check says so', { skip }, t => {
  const result = check(t, { [`${unit}/README.md`]: null, [`${unit}/AGENTS.md`]: null });
  passes(result);
  assert.match(result.stdout, /No front page yet/);
});

test('the overview, the Repertoire and the Sourcebook have to be there', { skip }, t => {
  const missing = [overview, `${unit}/repertoire.md`, `${unit}/sourcebook.md`];
  const { status, stdout } = check(t, Object.fromEntries(missing.map(path => [path, null])));
  assert.equal(status, 1);
  for (const path of missing) assert.ok(stdout.includes(`${path} is missing`), stdout);
});

test('without its Place there is no house', { skip }, t => {
  const { status, stdout } = check(t, { [house]: null });
  assert.equal(status, 1);
  assert.match(stdout, /playhouses\/demo\/playhouse\.md is missing/);
});

test('every mistake is found, and each by its own check', { skip }, t => {
  const cooling = `${unit}/company/process/cooling.md`;
  const other = name => `${unit}/company/${name}.md`;
  const { status, stdout } = check(t, {
    [other('note')]: '# A note\n',
    [other('evening')]: text('opera', 'An evening', '', { Estate: 'Ours.' }),
    [`${unit}/company/voice.png`]: 'picture',
    [other('borrowed')]: complete[voice].replace(`owner: ${house}`, 'owner: playhouses/other/playhouse.md'),
    [other('short')]: complete[voice].replace('## Loses\n', ''),
    [other('foreign')]: complete[voice].replace('language: en', 'language: de'),
    [other('mute')]: complete[voice].replace('language: en\n', ''),
    [cooling]: complete[cooling].replace('Nobody puts wood on the fire any more.', german),
    [`${unit}/repertoire.md`]: complete[`${unit}/repertoire.md`].replace('(playhouse.md)', '(company/teller.md)'),
    [`${unit}/README.md`]: complete[`${unit}/README.md`].replace('(playhouse.md)', '(commissions/first/commission.md)'),
  });
  assert.equal(status, 1, stdout);
  const said = Object.fromEntries([...stdout.matchAll(/^FAIL (\w+)\n((?: {2}.*\n)+)/gm)].map(([, name, words]) => [name, words]));
  assert.match(said.shape, /note\.md has no type/);
  assert.match(said.shape, /evening\.md has the type "opera", which KHAI doesn't know/);
  assert.match(said.shape, /voice\.png is no text of a house/);
  assert.match(said.shape, /borrowed\.md doesn't name playhouses\/demo\/playhouse\.md as its owner/);
  assert.match(said.format, /short\.md/);
  assert.match(said.language, /foreign\.md: DETECT_MISMATCH/);
  assert.match(said.language, /mute\.md says no language/);
  assert.match(said.language, /cooling\.md: DETECT_MISMATCH/);
  assert.match(said.links, /company\/README\.md doesn't name playhouses\/demo\/company\/borrowed\.md/);
  assert.match(said.links, /repertoire\.md leads to .*teller\.md, which isn't there/);
  assert.match(said.links, /README\.md leads to playhouses\/demo\/commissions/);
  assert.match(said.index, /borrowed\.md: owner-mismatch/);
  assert.doesNotMatch(stdout, /first-voice\.md/);
});

test("a text that needs one that isn't there is found by the index", { skip }, t => {
  const { status, stdout } = check(t, { [voice]: complete[voice].replace('---\n\n##', `uses:\n  required:\n    - ${unit}/company/absent.md\n---\n\n##`) });
  assert.equal(status, 1, stdout);
  assert.match(stdout, /^FAIL index\n {2}.*first-voice\.md: missing-target/m);
});

// Only the index finds these. If the house's own findings were left out, the house would pass.
const faults = {
  'unused-lender': { [voice]: complete[voice].replace('---\n\n##', `lenders:\n  other-playhouse: "${'0'.repeat(40)}"\n---\n\n##`) },
  'invalid-declaration': { [`${unit}/sourcebook.md`]: complete[`${unit}/sourcebook.md`].replace('lore: 1', 'lore: 9') },
};
for (const [code, changes] of Object.entries(faults)) {
  test(`a fault of the house that only the index sees fails the check: ${code}`, { skip }, t => {
    const { status, stdout } = check(t, changes);
    assert.equal(status, 1, stdout);
    assert.match(stdout, new RegExp(`^FAIL index\\n(?: {2}.*\\n)*? {2}${unit}/.*: ${code}: `, 'm'));
    assert.deepEqual([...stdout.matchAll(/^FAIL (?!index|loans|playhouses)(\w+)/gm)].map(([, name]) => name), []);
    assert.match(stdout, /^FAIL: playhouses\/demo at /m);
  });
}

test('a lender with a fault: what the house borrows fails, the rest is named', { skip }, t => {
  const away = 'playhouses/other/playhouse.md';
  const lent = 'playhouses/other/company/voice.md';
  const foreign = (more = '') => text('position', 'Voice', more).replace(`owner: ${house}`, `owner: ${away}`);
  const home = path => text('place', 'Another theatre').replace(`owner: ${house}`, `owner: ${path}`);
  const broken = 'uses:\n  required:\n    - playhouses/other/company/absent.md\n';
  const using = revision => ({ [voice]: text('position', 'First voice', `uses:\n  optional:\n    - ${lent}\nlenders:\n  other-playhouse: "${revision}"\n`) });
  const beside = check(t, { [away]: home(away), [lent]: foreign(), 'playhouses/other/company/quiet.md': foreign(broken) }, { then: using });
  passes(beside);
  assert.match(beside.stdout, /^NOTE in a house or Play that lends, .*: playhouses\/other\/company\/quiet\.md: missing-target/m);
  const inside = check(t, { [away]: home(away), [lent]: foreign(broken) }, { then: using });
  assert.equal(inside.status, 1, inside.stdout);
  assert.match(inside.stdout, /^FAIL index\n(?: {2}.*\n)*? {2}playhouses\/other\/company\/voice\.md: missing-target/m);
  // A fault of the house isn't hidden by a lender that has none.
  const own = check(t, { [away]: home(away), [lent]: foreign(), ...faults['invalid-declaration'] }, { then: using });
  assert.equal(own.status, 1, own.stdout);
  assert.match(own.stdout, /^FAIL index\n(?: {2}.*\n)*? {2}playhouses\/demo\/sourcebook\.md: invalid-declaration/m);
});

test('it stops on changes that are not committed, and on anything but a Playhouse', { skip }, t => {
  for (const result of [check(t, { [voice]: `${complete[voice]}\nMore.\n` }, { commit: false }), check(t, {}, { args: ['plays/demo'] }), check(t, {}, { args: ['playhouses/absent'] })]) {
    assert.equal(result.status, 2, result.stdout);
    assert.match(result.stderr, /^STOP: /);
  }
});
