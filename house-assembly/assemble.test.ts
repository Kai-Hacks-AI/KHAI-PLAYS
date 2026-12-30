import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = join(dirname(fileURLToPath(import.meta.url)), 'assemble.ts');
const houses = {
  andersen: { place: 'Andersens Teater', texts: { 'company/narrator.md': 'Et første navn', 'company/process/eftertryk.md': 'Et andet navn', 'company/pitch/andersen.md': 'Et tredje navn' } },
  grimm: { place: 'Schauspielhaus Grimm', texts: { 'company/teller.md': 'Ein erster Name', 'company/director.md': 'Ein zweiter Name', 'company/process/von-hand-zu-hand.md': 'Ein dritter Name' } },
};
const records = ['company/README.md', 'repertoire.md', 'README.md', 'AGENTS.md', 'sourcebook.md'];
const make = (house: keyof typeof houses, texts: string[], eol = '\n') => {
  const root = mkdtempSync(join(tmpdir(), 'assemble-'));
  const home = join(root, 'playhouses', house);
  const put = (path: string, title: string) => {
    mkdirSync(dirname(join(home, path)), { recursive: true });
    writeFileSync(join(home, path), ['---', `title: "${title}"`, '---', '', 'Words.', ''].join(eol));
  };
  put('playhouse.md', houses[house].place);
  for (const path of texts) put(path, (houses[house].texts as Record<string, string>)[path] ?? 'Unknown');
  const run = (...more: string[]) => spawnSync(process.execPath, ['--no-warnings', script, root, house, ...more], { encoding: 'utf8' });
  const read = (path: string) => readFileSync(join(home, path), 'utf8');
  return { home, put, run, read };
};

for (const house of ['andersen', 'grimm'] as const) {
  const all = Object.keys(houses[house].texts);
  const subsets = Array.from({ length: 2 ** all.length }, (_, bits) => all.filter((_, index) => bits & 2 ** index));
  test(`${house}: any choice of accepted texts makes a house whose records agree`, () => {
    for (const texts of subsets) {
      const { home, run, read } = make(house, texts);
      const done = run();
      assert.equal(done.status, 0, done.stderr);
      const written = records.map(read);
      for (const [path, title] of Object.entries(houses[house].texts)) {
        const accepted = texts.includes(path);
        const [overview, repertoire, page] = written;
        assert.equal(repertoire.includes(`[${title}](${path})`), accepted);
        const lent = /^## What may be borrowed\n(.*?)^## Terms$/ms.exec(repertoire)![1].split('\n').some(line => line.startsWith('- ') && line.includes(`(${path})`));
        assert.equal(lent, accepted && path !== 'company/director.md', `${path}: is it lent?`);
        assert.equal(page.includes(`[${title}](${path})`), accepted);
        // The Company is an ensemble of everything that was accepted, whatever kind it is.
        assert.equal(overview.includes(`[${title}](${path.slice(8)})`), accepted, `${path}: the overview`);
        if (!accepted) for (const record of written) assert.ok(!record.includes(`](${path}`), `${path} is refused and still linked`);
      }
      assert.equal(written[4].includes("a text that isn't in this house"), texts.length < all.length);
      for (const record of written) assert.doesNotMatch(record, /\{(?:if|unless|title) |LINK-TO/);
      // Each witness of the front matter has its heading under Origin, and nobody is named twice.
      const sections = [...new Set([...written[4].matchAll(/^  - section: "(.+)"$/gm)].map(([, name]) => name))];
      const origin = /^## Origin\n(.*?)^## Restrictions$/ms.exec(written[4])![1];
      const headings = [...origin.matchAll(/^### (.+)$/gm)].map(([, name]) => name.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replaceAll(' ', '-'));
      for (const section of sections) assert.equal(headings.filter(name => name === section).length, 1, section);
      assert.ok(existsSync(home));
    }
  });
}

test("an author's words arrive unchanged", () => {
  for (const [house, files] of [['andersen', ['place.md', 'first-texts.md']], ['grimm', ['place.md', 'first-texts.md', 'director.md']]] as const) {
    const { run, read } = make(house, Object.keys(houses[house].texts));
    assert.equal(run().status, 0);
    const book = read('sourcebook.md');
    for (const file of files) {
      const lines = readFileSync(join(dirname(script), house, 'accounts', file), 'utf8').replace(/^---\n.*?\n---\n/s, '').split('\n').filter(line => line && !line.startsWith('#'));
      for (const line of lines) assert.equal(book.split('\n').filter(one => one === line.replaceAll('](../../company/', '](company/')).length, 1, line.slice(0, 80));
    }
  }
});

test('the front page speaks of the whole Company and not only of its Positions', () => {
  for (const house of ['andersen', 'grimm'] as const) {
    const { run, read } = make(house, Object.keys(houses[house].texts));
    assert.equal(run().status, 0);
    const row = read('README.md').split('\n').find(line => line.includes('](company)'))!;
    assert.doesNotMatch(row, /position/i);
  }
});

test('each house invites into its own conversation, on its front page and in its overview', () => {
  for (const [house, number] of [['andersen', 623], ['grimm', 624]] as const) {
    const { run, read } = make(house, []);
    assert.equal(run().status, 0);
    for (const path of ['README.md', 'company/README.md']) assert.deepEqual([...read(path).matchAll(/discussions\/(\d+)/g)].map(([, found]) => Number(found)), [number]);
  }
});

test('--check writes nothing and notices a text that came in later', () => {
  const house = make('grimm', ['company/teller.md']);
  assert.equal(house.run('--check').status, 1);
  assert.ok(!existsSync(join(house.home, 'repertoire.md')));
  assert.equal(house.run().status, 0);
  assert.equal(house.run('--check').status, 0);
  house.put('company/director.md', 'Regie');
  const late = house.run('--check');
  assert.equal(late.status, 1);
  assert.match(late.stdout, /company\/README\.md, repertoire\.md, README\.md, sourcebook\.md/);
});

test('a text that the plan does not know stops the assembly, and so does a house without its Place', () => {
  const { run, home } = make('andersen', ['company/piece/kettle.md']);
  assert.match(run().stderr, /company\/piece\/kettle\.md is in the house and not in the plan/);
  assert.ok(!existsSync(join(home, 'README.md')));
  const root = mkdtempSync(join(tmpdir(), 'assemble-'));
  assert.match(spawnSync(process.execPath, ['--no-warnings', script, root, 'grimm'], { encoding: 'utf8' }).stderr, /begins with its Place/);
});

test('a text with Windows line ends has its title', () => {
  const { run, read } = make('grimm', ['company/teller.md'], '\r\n');
  assert.equal(run().status, 0);
  assert.match(read('company/README.md'), /\[Ein erster Name\]\(teller\.md\), eine Position, unbesetzt/);
});

test('a Persona comes later, and a seat is taken only by somebody who is there', () => {
  const louis = 'personas/ludwig-emil-grimm.md';
  const tool = join(mkdtempSync(join(tmpdir(), 'assemble-')), 'tool');
  cpSync(dirname(script), tool, { recursive: true });
  const plan = join(tool, 'grimm', 'plan.json');
  const cast = (casting: Record<string, string | { persona: string; until: string }>) => writeFileSync(plan, JSON.stringify({ ...JSON.parse(readFileSync(plan, 'utf8')), casting }));
  const house = make('grimm', Object.keys(houses.grimm.texts));
  const run = (...more: string[]) => spawnSync(process.execPath, ['--no-warnings', join(tool, 'assemble.ts'), join(house.home, '..', '..'), 'grimm', ...more], { encoding: 'utf8' });

  assert.equal(run().status, 0);
  assert.doesNotMatch(records.map(house.read).join(''), /personas\/|a text that isn't in this house/, 'nobody misses a Persona who is not written yet');
  cast({ 'company/director.md': louis });
  assert.match(run().stderr, /that Persona isn't there/);

  house.put(louis, 'Louis');
  cast({});
  assert.equal(run().status, 0);
  assert.match(house.read('company/README.md'), /\(director\.md\), eine Position, unbesetzt/);
  for (const path of ['README.md', 'repertoire.md']) assert.match(house.read(path), /\[Louis\]\(personas\/ludwig-emil-grimm\.md\)/);
  assert.match(house.read('sourcebook.md'), /\]\(personas\/ludwig-emil-grimm\.md\)/, 'the link of the account leads there from the Sourcebook');

  cast({ 'company/director.md': louis });
  assert.match(run('--check').stdout, /Out of date: company\/README\.md\n/, 'a casting changes the overview and nothing else');
  assert.equal(run().status, 0);
  assert.match(house.read('company/README.md'), /\(director\.md\), eine Position, besetzt mit \[Louis\]\(\.\.\/personas\/ludwig-emil-grimm\.md\)/);
  assert.match(house.read('company/README.md'), /\(teller\.md\), eine Position, unbesetzt/);
  cast({ 'company/director.md': { persona: louis, until: 'bis zur ersten Probe' } });
  assert.equal(run().status, 0);
  assert.match(house.read('company/README.md'), /\(director\.md\), eine Position, besetzt mit \[Louis\]\(\.\.\/personas\/ludwig-emil-grimm\.md\) bis zur ersten Probe\n/, 'a casting for a time says so');
  cast({ 'company/keeper.md': louis });
  assert.match(run().stderr, /that Position isn't there/);
  house.put('personas/somebody.md', 'Somebody');
  assert.match(run().stderr, /personas\/somebody\.md is in the house and not in the plan/);
});
