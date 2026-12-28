import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { checkConversation, frontPage, openHouses, type House } from './front-page.ts';

const licensing = '## Licensing\n\nCopyright (c) 2026 Kai Hacks AI.  \n\nSee the [notice](LICENSE.md).';
const today = `# KHAI PLAYS\n\nOld words about packages.\n\n| Path |\n|---|\n| \`main\` |\n\n${licensing}`;
const talk = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions/700';

function repository(t: TestContext, files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), 'front-page-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', ['-C', root, '-c', 'user.name=x', '-c', 'user.email=x@x', ...args], { encoding: 'utf8' });
  git('init', '-q');
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  git('add', '-A');
  git('commit', '-qm', 'x');
  return root;
}
const andersen = { 'playhouses/andersen/README.md': '# Andersen\n\n## Værkerne\n', 'playhouses/andersen/playhouse.md': 'x', 'playhouses/andersen/company/README.md': 'x' };
const grimm = { 'playhouses/grimm/README.md': '# Grimm\n\n## Die Werke\n', 'playhouses/grimm/playhouse.md': 'x', 'playhouses/grimm/company/README.md': 'x' };

test('only a house that has opened is linked, in either order', t => {
  assert.deepEqual(openHouses(repository(t, andersen), 'HEAD'), ['andersen']);
  assert.deepEqual(openHouses(repository(t, grimm), 'HEAD'), ['grimm']);
  assert.deepEqual(openHouses(repository(t, { ...andersen, ...grimm }), 'HEAD'), ['grimm', 'andersen']);
  for (const [one, other] of [['andersen', 'grimm'], ['grimm', 'andersen']] as [House, House][]) {
    const page = frontPage(today, [one], talk);
    assert.ok(page.includes(`playhouses/${one}/README.md`));
    assert.doesNotMatch(page, new RegExp(other, 'i'), `${other} isn't mentioned before it has opened`);
  }
});

test('no house, or a house without its list of works, gets no page', t => {
  assert.throws(() => openHouses(repository(t, { 'README.md': today }), 'HEAD'), /No house has opened/);
  assert.throws(() => openHouses(repository(t, { ...andersen, 'playhouses/andersen/README.md': '# Andersen\n' }), 'HEAD'), /Værkerne/);
  const { 'playhouses/grimm/company/README.md': _, ...halfway } = grimm;
  assert.throws(() => openHouses(repository(t, halfway), 'HEAD'), /playhouses\/grimm\/company\/README\.md/);
});

test('the licensing section stays byte for byte, and nothing old is left above it', () => {
  for (const houses of [['andersen'], ['grimm'], ['grimm', 'andersen']] as House[][]) {
    const page = frontPage(today, houses, talk);
    assert.equal(page.slice(page.indexOf('## Licensing')), licensing);
    assert.doesNotMatch(page, /Old words|`main`|\| Path/);
  }
  assert.throws(() => frontPage('# KHAI PLAYS\n', ['grimm'], talk), /Licensing/);
  assert.throws(() => frontPage(`${today}\n${licensing}`, ['grimm'], talk), /Licensing/);
});

test('the invitation leads to one conversation of this repository', () => {
  checkConversation(talk);
  assert.equal(frontPage(today, ['andersen'], talk).split(talk).length, 2);
  for (const wrong of ['LINK-TO-THE-CONVERSATION', 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions', 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/700', 'https://github.com/other/KHAI-PLAYS/discussions/7', `${talk}?x`]) {
    assert.throws(() => checkConversation(wrong), /conversation/);
  }
});
