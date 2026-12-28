// Acceptance tests for step 1 of item 166, version 3. C5 and C5b follow the rule of #512 (opened in #536): a Play or House names itself as its owner.
// Usage: OPERA=<patched copy of playmaking/opera> node --test front-matter.test.mjs   (Node 24)
// Or, against the installed package: PACKAGE=<node_modules/@kaihacksai/khai-plays-opera> node --test front-matter.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';

const { OPERA: opera, PACKAGE: installed } = process.env;
if (!opera === !installed) throw new Error('set OPERA to the patched copy of playmaking/opera, or PACKAGE to the installed Opera Package');
const indexTool = opera ? join(opera, 'skills/khai-dramaturg/scripts/build-lore-index.ts') : join(installed, 'skills/khai-dramaturg/scripts/build-lore-index.js');
const langTool = opera ? join(opera, 'shared/lang-check/lang-check.mjs') : join(installed, 'tools/lang-check/lang-check.mjs');
const made = [];
after(() => made.forEach(path => rmSync(path, { recursive: true, force: true })));
const git = (repo, ...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { encoding: 'utf8' }).trim();
function put(repo, files) {
  for (const [path, text] of Object.entries(files)) {
    if (text === null) { rmSync(join(repo, path), { force: true }); continue; }
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
}
function commit(repo, files) {
  put(repo, files); git(repo, 'add', '-A'); git(repo, 'commit', '-qm', 'x'); return git(repo, 'rev-parse', 'HEAD');
}
function newRepo(files) {
  const repo = mkdtempSync(join(tmpdir(), 'fm-')); made.push(repo); git(repo, 'init', '-q');
  return { repo, sha: commit(repo, files) };
}
function index(repo, sha, ...scope) {
  const run = spawnSync(process.execPath, [indexTool, '--repo', repo, '--revision', sha,
    ...scope.flatMap(path => ['--scope', path])], { encoding: 'utf8' });
  assert.notEqual(run.status, 2, run.stderr);
  const result = JSON.parse(run.stdout);
  return { ...result, status: run.status, codes: result.diagnostics.map(item => item.code).sort(), output: run.stdout };
}
function lang(cwd, ...args) {
  const run = spawnSync(process.execPath, [langTool, ...args], { cwd, encoding: 'utf8' });
  const files = run.stdout ? JSON.parse(run.stdout).files : [];
  return { status: run.status, stderr: run.stderr, output: run.stdout, files,
    codes: files.flatMap(file => file.findings.map(item => item.code)) };
}
const md = (front, body) => `---\n${front}\n---\n\n${body}\n`;
const play = (uses = '', body = 'Two people meet in the evening and talk about the rain that has fallen all day.', source = uses ? '\nsource: original' : '') =>
  md(`title: Rain\ntype: play\nlanguage: en${source}${uses}`, `## Estate\n\n${source ? '' : 'Source: original work\n\n'}This Play belongs to the people who made it.\n\n## Company\n\n${body}`);
const anna = (extra = '', body = 'She belongs to the Play and lives nowhere else.') =>
  md(`title: Anna\ntype: persona${extra}`, `## Owner\n\n${body}\n\n## Taxonomy\n\nAnna is a grown woman who keeps the house in order.`);
const useAnna = '\nuses:\n  required:\n    - plays/rain/anna.md';
const good = { 'plays/rain/play.md': play(useAnna), 'plays/rain/anna.md': anna('\nowner: plays/rain/play.md') };
const kindsFile = md('title: Persona\ntype: persona', '# Persona\n\nA Persona is one person in a Play.');

test('A1 whole-file use: required and optional edges, exit 0', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play('\nuses:\n  optional:\n    - plays/rain/anna.md') });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 0);
  assert.ok(result.edges.some(edge => edge.kind === 'uses-optional' && edge.from === 'authored:plays/rain/play.md' && edge.to === 'authored:plays/rain/anna.md'));
});
test('A2 a use of one section keeps its section and its target heading', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play('\nuses:\n  sections:\n    company:\n      required:\n        - plays/rain/anna.md#taxonomy') });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 0);
  assert.deepEqual(result.edges.filter(edge => edge.kind === 'uses-required').map(edge => [edge.from, edge.to]),
    [['authored:plays/rain/play.md#company', 'authored:plays/rain/anna.md#taxonomy']]);
});
test('A3 a section the file does not have, or an unknown key, fails', () => {
  for (const uses of ['\nuses:\n  sections:\n    kompany:\n      required:\n        - plays/rain/anna.md', '\nuses:\n  requird:\n    - plays/rain/anna.md']) {
    const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play(uses) });
    const result = index(repo, sha, 'plays');
    assert.equal(result.status, 1); assert.deepEqual(result.codes, ['invalid-declaration']);
  }
});
test('A4 required for the file and optional for one of its sections fails', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play(`${useAnna}\n  sections:\n    company:\n      optional:\n        - plays/rain/anna.md`) });
  assert.ok(index(repo, sha, 'plays').codes.includes('conflicting-use'));
});

test('B1 old body lines alone work as before', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play('', '- Uses (required) [Anna](anna.md).') });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 0);
  assert.ok(result.edges.some(edge => edge.from === 'authored:plays/rain/play.md#company' && edge.kind === 'uses-required'));
});
test('B2 both forms say the same: exit 0, the graph comes from the front matter', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play(useAnna, '- Uses (required) [Anna](anna.md).') });
  const alone = newRepo(good);
  const both = index(repo, sha, 'plays'), one = index(alone.repo, alone.sha, 'plays');
  assert.equal(both.status, 0); assert.deepEqual(both.edges, one.edges);
});
const differing = {
  'other target': play(useAnna, '- Uses (required) [Bo](bo.md).'),
  'other strength': play(useAnna, '- Uses (optional) [Anna](anna.md).'),
  'one line more in the body': play(useAnna, '- Uses (required) [Anna](anna.md).\n- Uses (required) [Bo](bo.md).'),
  'one entry more in the front matter': play(`${useAnna}\n    - plays/rain/bo.md`, '- Uses (required) [Anna](anna.md).'),
  'other section': play('\nuses:\n  sections:\n    estate:\n      required:\n        - plays/rain/anna.md', '- Uses (required) [Anna](anna.md).'),
  'no uses in the front matter': play('\nsource: original', '- Uses (required) [Anna](anna.md).', ''),
};
for (const [name, text] of Object.entries(differing)) test(`B3 the forms disagree (${name}): exit 1, and only the front matter builds the graph`, () => {
  const files = { ...good, 'plays/rain/bo.md': anna('\nowner: plays/rain/play.md') };
  const { repo, sha } = newRepo({ ...files, 'plays/rain/play.md': text });
  const clean = newRepo({ ...files, 'plays/rain/play.md': text.replace(/^- Uses.*\n/gm, '') });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 1); assert.deepEqual([...new Set(result.codes)], ['conflicting-declaration']);
  assert.deepEqual(result.edges, index(clean.repo, clean.sha, 'plays').edges);
  assert.equal(result.output, index(repo, sha, 'plays').output);
});
test('B4 lenders disagree: exit 1, the front matter counts', () => {
  const { repo, sha: first } = newRepo({ 'houses/oak/house.md': md('title: Oak\nlanguage: en', '# Oak'), 'houses/oak/personas/lotte.md': anna('\nowner: houses/oak/house.md') });
  const other = commit(repo, { 'x.md': 'x' });
  const sha = commit(repo, { 'plays/rain/play.md': play(`\nlenders:\n  oak-house: ${first}\nuses:\n  required:\n    - houses/oak/personas/lotte.md`).replace('made it.', `made it.\n\n- Lender: oak-house at ${other}`) });
  assert.deepEqual(index(repo, sha, 'plays', 'houses').codes, ['conflicting-declaration']);
});

test('C1 a missing file or heading fails, for uses, owner and kind', () => {
  for (const [path, text] of [
    ['plays/rain/play.md', play('\nuses:\n  required:\n    - plays/rain/nobody.md')],
    ['plays/rain/play.md', play('\nuses:\n  required:\n    - plays/rain/anna.md#nowhere')],
    ['plays/rain/anna.md', anna('\nowner: plays/rain/play.md\nkind: plays/rain/nothing.md')],
    ['plays/rain/anna.md', anna('\nowner: plays/rain/play.md\nkind: plays/rain/play.md#nowhere')],
  ]) {
    const { repo, sha } = newRepo({ ...good, [path]: text });
    const result = index(repo, sha, 'plays');
    assert.equal(result.status, 1); assert.deepEqual(result.codes, ['missing-target']);
  }
});
test('C2 a kind outside the scope is checked in the same commit and does not join the documents', () => {
  const file = 'playmaking/opera/shared/kinds/persona.md';
  const { repo, sha } = newRepo({ ...good, [file]: kindsFile, 'plays/rain/anna.md': anna(`\nowner: plays/rain/play.md\nkind: ${file}#persona`) });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 0); assert.equal(result.documents.length, 2);
  const broken = commit(repo, { [file]: null });
  assert.deepEqual(index(repo, broken, 'plays').codes, ['missing-target']);
});
test('C3 required uses in a circle fail, optional ones do not', () => {
  for (const [strength, status] of [['required', 1], ['optional', 0]]) {
    const { repo, sha } = newRepo({ ...good, 'plays/rain/anna.md': anna(`\nowner: plays/rain/play.md\nuses:\n  ${strength}:\n    - plays/rain/play.md`) });
    const result = index(repo, sha, 'plays');
    assert.equal(result.status, status); assert.ok(result.codes.every(code => code === 'required-use-cycle'));
  }
});
test('C4 kinds in a circle fail', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/anna.md': anna('\nowner: plays/rain/play.md\nkind: plays/rain/bo.md'),
    'plays/rain/bo.md': anna('\nowner: plays/rain/play.md\nkind: plays/rain/anna.md') });
  assert.deepEqual(index(repo, sha, 'plays').codes, ['kind-cycle', 'kind-cycle']);
});
test('C5 an owner that is not the unit of the file fails', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/sun/play.md': play(), 'plays/rain/anna.md': anna('\nowner: plays/sun/play.md') });
  assert.deepEqual(index(repo, sha, 'plays').codes, ['missing-lender-revision', 'owner-mismatch']);
});
test('C5b a Play names itself as its owner, and no other Play', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play(`\nowner: plays/rain/play.md${useAnna}`) });
  assert.ok(!index(repo, sha, 'plays').codes.includes('owner-mismatch'));
  const other = newRepo({ ...good, 'plays/sun/play.md': play(), 'plays/rain/play.md': play(`\nowner: plays/sun/play.md${useAnna}`) });
  assert.ok(index(other.repo, other.sha, 'plays').codes.includes('owner-mismatch'));
});
test('C6 loans: right revision passes; none, wrong, or unused lender fails', () => {
  const { repo, sha: first } = newRepo({ 'houses/oak/house.md': md('title: Oak\nlanguage: en', '# Oak'), 'houses/oak/personas/lotte.md': anna('\nowner: houses/oak/house.md') });
  const uses = '\nuses:\n  required:\n    - houses/oak/personas/lotte.md';
  const run = front => index(repo, commit(repo, { 'plays/rain/play.md': play(front) }), 'plays', 'houses');
  assert.equal(run(`\nlenders:\n  oak-house: ${first}${uses}`).status, 0);
  assert.deepEqual(run(uses).codes, ['missing-lender-revision']);
  assert.deepEqual(run(`\nlenders:\n  oak-house: ${'a'.repeat(40)}${uses}`).codes, ['invalid-lender-revision']);
  assert.deepEqual(run(`\nlenders:\n  oak-house: ${first}`).codes, ['unused-lender']);
  assert.deepEqual(run(`\nlenders:\n  oak-house: main${uses}`).codes.includes('invalid-declaration'), true);
});

test('D1 a link in the prose creates no edge', () => {
  const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play('\nsource: original', 'In the evening [Anna](anna.md) sits by the window and listens to the rain.', '') });
  const result = index(repo, sha, 'plays');
  assert.equal(result.status, 0); assert.ok(result.edges.every(edge => !edge.kind.startsWith('uses')));
});
test('D2 lang-check follows the front matter and not the prose', () => {
  const { repo } = newRepo({ ...good, 'plays/rain/bo.md': anna('\nowner: plays/rain/play.md'), 'plays/rain/play.md': play(useAnna, 'In the evening [Bo](bo.md) sits by the window and listens to the rain.') });
  const result = lang(repo, 'plays/rain/play.md');
  assert.deepEqual([result.files.length, result.status], [2, 0]);
  assert.ok(result.output.includes('anna.md')); assert.ok(result.codes.includes('LINK_NOT_CHECKED'));
});
test('D3 lang-check still follows links in a file without the new fields', () => {
  const { repo } = newRepo({ ...good, 'plays/rain/play.md': play('', '- Uses (required) [Anna](anna.md).') });
  assert.equal(lang(repo, 'plays/rain/play.md').files.length, 2);
});

test('E1 without .git: --root works from any folder, no root ends with 2', () => {
  const { repo } = newRepo(good);
  const copy = mkdtempSync(join(tmpdir(), 'fm-')); made.push(copy);
  cpSync(join(repo, 'plays'), join(copy, 'plays'), { recursive: true });
  const file = join(copy, 'plays/rain/play.md');
  const without = lang(tmpdir(), file);
  assert.equal(without.status, 2); assert.ok(without.codes.includes('USES_UNRESOLVED'));
  for (const args of [['--root', copy], [`--root=${copy}`]]) {
    const result = lang(tmpdir(), ...args, file); assert.equal(result.status, 0); assert.equal(result.files.length, 2);
  }
  assert.equal(lang(copy, '--root', '.', 'plays/rain/play.md').files.length, 2);
});
test('E2 --root wins over .git, and .git also counts as a file (worktree)', () => {
  const { repo } = newRepo({ 'export/plays/rain/play.md': good['plays/rain/play.md'], 'export/plays/rain/anna.md': good['plays/rain/anna.md'] });
  assert.equal(lang(repo, 'export/plays/rain/play.md').status, 1);
  assert.equal(lang(repo, '--root', 'export', 'export/plays/rain/play.md').status, 0);
  const tree = join(mkdtempSync(join(tmpdir(), 'fm-')), 'tree'); made.push(dirname(tree));
  const main = newRepo(good); git(main.repo, 'worktree', 'add', '-q', '--detach', tree);
  assert.equal(lang(tmpdir(), join(tree, 'plays/rain/play.md')).files.length, 2);
});
test('E3 a wrong --root is refused, a file outside it and a path that leaves it fail', () => {
  const { repo } = newRepo({ ...good, 'plays/out/play.md': play('\nuses:\n  required:\n    - ../elsewhere.md') });
  for (const args of [['--root'], ['--root', 'nowhere'], ['--root', 'plays/rain/play.md'], ['--root', '.', '--root', '.', 'plays/rain/play.md']]) {
    const run = lang(repo, ...args); assert.equal(run.status, 2); assert.match(run.stderr, /--root/);
  }
  assert.equal(lang(repo, '--root', 'plays/out', 'plays/rain/play.md').status, 2);
  const leaving = lang(repo, 'plays/out/play.md'); assert.equal(leaving.status, 1); assert.ok(leaving.codes.includes('USES_UNRESOLVED'));
});
test('E4 a missing uses file fails in lang-check, without --gate-detection too', () => {
  const { repo } = newRepo({ ...good, 'plays/rain/anna.md': null });
  const result = lang(repo, 'plays/rain/play.md');
  assert.equal(result.status, 1); assert.ok(result.codes.includes('USES_UNRESOLVED'));
});
test('E5 the same input gives the same output, byte for byte', () => {
  const { repo, sha } = newRepo(good);
  assert.equal(index(repo, sha, 'plays').output, index(repo, sha, 'plays').output);
  assert.equal(lang(repo, 'plays/rain/play.md').output, lang(repo, 'plays/rain/play.md').output);
});

test('F1 a file without the new fields never gets a new finding, whatever its front matter holds', () => {
  for (const front of ['title: &a Rain\ntype: play\nlanguage: en\nother: *a', 'title: [Rain\ntype: play', 'title: Rain\ntitle: Rain']) {
    const { repo, sha } = newRepo({ 'plays/rain/play.md': md(front, '## Estate\n\nSource: original work') });
    assert.equal(index(repo, sha, 'plays').status, 0);
  }
});
test('F2 a file with the new fields and broken YAML, or an empty field, fails', () => {
  for (const uses of ['\nuses:\n  required:\n    - [plays/rain/anna.md', '\nuses:', '\nowner:']) {
    const { repo, sha } = newRepo({ ...good, 'plays/rain/play.md': play(uses) });
    assert.equal(index(repo, sha, 'plays').status, 1);
  }
});

const book = (sources, origin = 'The House read the printed book of 1843 from cover to cover.') => md(`lore: 1\nlanguage: en${sources}`,
  `## Line of Work\n\nThis book says what the Play rests on.\n\n## Origin\n\n### Kinder- und Hausmärchen, Band II\n\n${origin}\n\n## Restrictions\n\nNothing here shows how the tale was told aloud.\n\n## Encoding\n\nThe rain is made up.`);
const oneSource = (language = 'de', edition = '"Göttingen, 1843, fifth edition"', section = 'kinder--und-hausmärchen-band-ii') =>
  `\nsources:\n  - section: ${section}\n    id: "url:https://example.org/khm"\n    language: ${language}\n    edition: ${edition}`;
const adapted = (sources, extra = {}) => ({ ...good, 'plays/rain/play.md': play(useAnna, undefined, '\nsource: plays/rain/sourcebook.md#origin'), 'plays/rain/sourcebook.md': book(sources), ...extra });

test('G1 source: original, or a Sourcebook with sources, passes both tools without a fixed line in either body', () => {
  for (const files of [good, adapted(oneSource())]) {
    const { repo, sha } = newRepo(files);
    const result = index(repo, sha, 'plays');
    assert.deepEqual([result.status, lang(repo, 'plays/rain/play.md').status], [0, 0]);
    if (files !== good) assert.ok(result.relations.some(item => item.kind === 'source' && item.to === 'authored:plays/rain/sourcebook.md#origin'));
  }
});
test('G2 a Play in the new form without source, or with a wrong one, fails in lang-check', () => {
  for (const source of ['\nuses:\n  required:\n    - plays/rain/anna.md', '\nsource: original work', '\nsource: plays/rain/sourcebook.md', '\nsource: plays/rain/anna.md#origin', '\nsource: plays/rain/nobody.md#origin']) {
    const { repo } = newRepo(adapted(oneSource(), { 'plays/rain/play.md': play('', undefined, source) }));
    assert.equal(lang(repo, 'plays/rain/play.md').status, 1, source);
  }
});
test('G3 a source without language, edition or a year, with a wrong tag, or no source at all fails', () => {
  for (const sources of ['', '\nsources: []', oneSource('und'), oneSource('Deutsch123456'), oneSource('de', '"fifth edition"'), '\nsources:\n  - section: kinder--und-hausmärchen-band-ii\n    language: de']) {
    const { repo } = newRepo(adapted(sources));
    assert.equal(lang(repo, 'plays/rain/play.md').status, 1, sources);
  }
  const { repo } = newRepo(adapted(oneSource('de', 'undated')));
  assert.equal(lang(repo, 'plays/rain/play.md').status, 0);
});
test('G4 the index checks sources in every Sourcebook, also one that no Play names', () => {
  for (const sources of [oneSource('de', '"fifth edition"'), oneSource('de', undefined, 'another-book'), oneSource('de').replace('url:', 'link:'), oneSource('de').replace('edition:', 'editon:')]) {
    const { repo, sha } = newRepo({ ...good, 'plays/rain/sourcebook.md': book(sources) });
    assert.deepEqual(index(repo, sha, 'plays').codes, ['invalid-declaration'], sources);
  }
});
test('G5 both forms: the same source passes, another one fails, the old form alone passes', () => {
  const run = (source, line, sources, origin) => lang(newRepo({ ...good, 'plays/rain/sourcebook.md': book(sources, origin),
    'plays/rain/play.md': play(source && useAnna, undefined, source).replace(/## Estate\n\n(?:Source: original work\n\n)?/, `## Estate\n\n${line}\n\n`) }).repo, 'plays/rain/play.md').status;
  const link = 'Source: [The tale](sourcebook.md#origin)', path = '\nsource: plays/rain/sourcebook.md#origin';
  assert.equal(run(path, link, oneSource()), 0);
  assert.equal(run(path, 'Source: original work', oneSource()), 1);
  assert.equal(run('\nsource: original', link, oneSource()), 1);
  assert.equal(run('', link, '', 'Language: de; Edition: Göttingen, 1843.'), 0);
  assert.equal(run('', link, oneSource()), 0);
});
