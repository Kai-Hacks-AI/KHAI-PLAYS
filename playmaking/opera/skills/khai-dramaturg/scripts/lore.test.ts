import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import test, { type TestContext } from 'node:test';
import { stringify } from 'yaml';
import { bibliography, orcid, publicationKey } from './lore-identity.ts';
import { buildIndex } from './lore-index.ts';
import { queryIndex } from './query-lore.ts';

const root = 'playmaking/opera';
const moral = `${root}/foundations/moral-self-licensing.md`;
const commons = `${root}/foundations/common-pool-governance.md`;
const climate = `${root}/foundations/weather-and-climate.md`;
const credit = `${root}/material/moral-credit/process.md`;
const green = `${root}/material/commons/place.md`;
const run = `${root}/material/clime/run.md`;
const weather = `${root}/material/weather/process.md`;
const play = (name: string) => `plays/${name}/play.md`;
const hardin = 'doi:10.1126/science.162.3859.1243';
const monin = 'doi:10.1037/0022-3514.81.1.33';
const nas = 'doi:10.17226/21852';
const absentRevision = '1'.repeat(40);
const ostrom = { title: 'Governing the Commons', year: 1990, authors: [{ name: 'Ostrom, Elinor' }] };
const ostromFallback = bibliography(['Ostrom, Elinor'], ostrom.title, ostrom.year);

function lore(data: object, restrictions: string[] = [], encoding: string[] = []) {
  const headings = (ids: string[]) => ids.map(id => `### ${id}\n\nFixture rationale.\n`).join('\n');
  return `---\n${stringify({ lore: 1, ...data }, { aliasDuplicateObjects: false })}---\n\n# Sourcebook\n\n## Line of Work\n\n## Origin\n\n## Restrictions\n\n${headings(restrictions)}\n## Encoding\n\n${headings(encoding)}`;
}

function uses(relative: string, optional = false) {
  return `- Uses (${optional ? 'optional' : 'required'}) [object](${relative})\n`;
}

function fixture(t: TestContext, files: Record<string, string>) {
  const repo = mkdtempSync(join(tmpdir(), 'khai-lore-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  for (const [path, content] of Object.entries(files)) {
    const target = join(repo, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  git('add', '.');
  git('commit', '--allow-empty', '-qm', 'Fixture snapshot');
  return { repo, git, revision: git('rev-parse', 'HEAD'), name: '', scope: [] as string[] };
}

const creditTitle = 'Moral Credentials and the Expression of Prejudice';
const creditAuthors = [{ name: 'Monin, Benoît' }, { name: 'Miller, Dale T.' }];

test('Moral Licensing: DOI variants, separate claims, shared ancestry and change impact', t => {
  const claim = moral + '#credits';
  const second = `${root}/foundations/credentials.md#credentials`;
  const book = `${root}/material/moral-credit/sourcebook.md`;
  const index = buildIndex([fixture(t, {
    [moral]: lore({
      publications: [{ id: monin, year: 2001, title: creditTitle, authors: creditAuthors }],
      claims: [{ id: 'credits', evidence: [monin] }],
    }, ['credits']),
    [second.split('#')[0]]: lore({
      publications: [{ id: 'https://doi.org/10.1037/0022-3514.81.1.33', year: 2001, title: creditTitle, authors: creditAuthors }],
      claims: [{ id: 'credentials', evidence: [monin] }],
    }, ['credentials']),
    [book]: lore({ encodings: [{ id: 'cash-the-credit', target: credit + '#lever', basis: [claim] }] }, [], ['cash-the-credit']),
    [credit]: '# Spending\n\n## Lever\n\n## Echo\n',
    [play('a')]: '# Play\n\n' + uses('../../' + credit),
    [play('b')]: '# Play\n\n' + uses('../../' + credit + '#lever'),
    [play('unrelated')]: '# Play\n\n' + uses('../../' + credit + '#echo') + '\n[Background](../../' + credit + ')\n',
  })]);
  assert.deepEqual(index.diagnostics, []);
  const source = queryIndex(index, { kind: 'publication', key: monin });
  assert.equal(source.exactPublications.length, 2);
  assert.ok(source.reverse.definite.includes('claim:' + claim));
  assert.ok(source.reverse.definite.includes('claim:' + second));
  const impact = queryIndex(index, { kind: 'claim', key: claim });
  assert.ok(impact.reverse.definite.includes('authored:' + play('a')));
  assert.ok(impact.reverse.definite.includes('authored:' + play('b')));
  assert.ok(!impact.reverse.definite.includes('authored:' + play('unrelated')));
  assert.ok(impact.sharedAncestry.definite.includes('claim:' + second));
  const fromPlay = queryIndex(index, { kind: 'authored', key: play('a') });
  assert.ok(fromPlay.forward.definite.includes('publication:' + monin));
});

test('The Commons: bibliography leads while separately scoped warrant stays separate', t => {
  const version = 'url:https://example.invalid/ostrom-1990';
  const index = buildIndex([fixture(t, {
    [commons]: lore({
      publications: [ostrom, { ...ostrom, id: version },
        { id: hardin, title: 'The Tragedy of the Commons', year: 1968, authors: [{ name: 'Hardin, Garrett' }] }],
      claims: [
        { id: 'self-governance', evidence: [ostromFallback] },
        { id: 'open-access', evidence: [hardin] },
      ],
    }, ['self-governance', 'open-access']),
    [`${root}/material/commons/sourcebook.md`]: lore({
      encodings: [
        { id: 'governed-place', target: green + '#holds', basis: [commons + '#self-governance'] },
        { id: 'overshoot', target: green + '#offers', basis: [commons + '#open-access'] },
      ],
    }, [], ['governed-place', 'overshoot']),
    [green]: '# The Green\n\n## Holds\n\n## Offers\n',
    [play('fishery')]: '# Fishery\n\n' + uses('../../' + green + '#holds'),
    [play('overshoot')]: '# Overshoot\n\n' + uses('../../' + green + '#offers'),
  })]);
  assert.deepEqual(index.diagnostics, []);
  const lead = queryIndex(index, { bibliography: { authors: ['  OSTROM,   Elinor '], title: ' governing the Commons ', year: 1990 } });
  assert.equal(lead.query.key, ostromFallback);
  assert.deepEqual(lead.bibliographyLeads.map(entry => entry.key), [version]);
  const impact = queryIndex(index, { kind: 'claim', key: commons + '#open-access' });
  assert.ok(impact.reverse.definite.includes('authored:' + play('overshoot')));
  assert.ok(!impact.reverse.definite.includes('authored:' + play('fishery')));
});

test('Clime: composed paths, optional use, missing claim and unavailable lender', t => {
  const event = climate + '#event-attribution';
  const repo = fixture(t, {
    [climate]: lore({
      publications: [{ id: nas, title: 'Attribution of Extreme Weather Events', year: 2016, authors: [{ name: 'National Academies' }] }],
      claims: [{ id: 'event-attribution', evidence: [nas] }],
    }, ['event-attribution']),
    [`${root}/material/clime/sourcebook.md`]: lore({
      encodings: [
        { id: 'the-run', target: run + '#lever', basis: [event] },
        { id: 'typo', target: run + '#echo', basis: [climate + '#event-atribution', 'lender:remote/foundation.md#sample'] },
      ],
    }, [], ['the-run', 'typo']).replace('## Origin', `## Origin\n\n- Lender: \u0060remote\u0060 at \u0060${absentRevision}\u0060`),
    [run]: '# The Run\n\n## Lever\n\n' + uses('../weather/process.md') + '\n## Echo\n',
    [weather]: '# Weather\n',
    [play('wind')]: '# Wind\n\n' + uses('../../' + weather),
    [play('clime')]: '# Clime\n\n' + uses('../../' + run, true) + uses('../../' + run + '#lever'),
  });
  const index = buildIndex([repo]);
  assert.deepEqual(index.diagnostics.map(item => item.code), ['missing-target']);
  assert.deepEqual(index.gaps.map(item => item.code), ['unavailable-lender']);
  const impact = queryIndex(index, { kind: 'claim', key: event });
  assert.ok(impact.reverse.definite.includes('authored:' + play('clime')));
  assert.ok(impact.reverse.optional.includes('authored:' + play('clime')));
  assert.ok(!impact.reverse.definite.includes('authored:' + play('wind')));
  const trace = queryIndex(index, { kind: 'authored', key: play('clime') });
  assert.ok(trace.unresolvedAddresses.includes('claim:lender:remote/foundation.md#sample'));
  assert.ok(trace.forward.definite.includes('authored:' + weather));
  const secondLocation = mkdtempSync(join(tmpdir(), 'khai-lore-copy-'));
  t.after(() => rmSync(secondLocation, { recursive: true, force: true }));
  cpSync(repo.repo, secondLocation, { recursive: true });
  assert.deepEqual(buildIndex([{ ...repo, repo: secondLocation }]), index);
});

test('identifier normalization and distinction between verified person and name leads', t => {
  assert.equal(orcid(' https://orcid.org/0000-0002-1825-0097 '), 'orcid:0000-0002-1825-0097');
  assert.throws(() => orcid('0000-0002-1825-0099'), /checksum/);
  assert.equal(publicationKey('https://doi.org/10.1000%2FAB%C3%89/'), 'doi:10.1000/abÉ/');
  assert.equal(publicationKey('ISBN:978-0-521-40599-7'), 'isbn:9780521405997');
  const key = 'orcid:0000-0002-1825-0097';
  const index = buildIndex([fixture(t, {
    [moral]: lore({
      researchers: [{ orcid: key, name: 'J. Carberry' }],
      publications: [{ id: 'doi:10.1000/A', title: 'Example A', year: 2020, authors: [{ researcher: key }] }],
    }),
    [commons]: lore({
      researchers: [{ orcid: key, name: 'Josiah Carberry' }],
      publications: [{ id: 'doi:10.1000/B', title: 'Example B', year: 2021, authors: [{ researcher: key }] },
        { id: 'doi:10.1000/C', title: 'Example C', year: 2021, authors: [{ name: 'Josiah Carberry' }] }],
    }),
  })]);
  const result = queryIndex(index, { kind: 'researcher', key });
  assert.equal(result.exactResearchers.length, 2);
  assert.equal(result.researcherLeads.length, 1);
  assert.ok(result.reverse.definite.includes('publication:doi:10.1000/b'));
  assert.ok(!result.reverse.definite.includes('publication:doi:10.1000/c'));
});

test('validate cycles, ambiguous fallback, duplicate keys and broken heading anchors', t => {
  const index = buildIndex([fixture(t, {
    [moral]: lore({
      publications: [ostrom],
      claims: [
        { id: 'one', evidence: [ostromFallback], depends_on: [moral + '#two'] },
        { id: 'two', evidence: [], depends_on: [moral + '#one'] },
      ],
    }, ['one', 'two']),
    [commons]: lore({ publications: [ostrom] }),
    [climate]: lore({ claims: [{ id: 'absent', evidence: [nas] }] }),
    [play('cycle-a')]: '# A\n' + uses('../cycle-b/play.md'),
    [play('cycle-b')]: '# B\n' + uses('../cycle-a/play.md') + uses('../cycle-a/play.md', true),
    [play('yaml')]: lore({}).replace('lore: 1', 'lore: 1\nlore: 2'),
  })]);
  for (const code of ['ambiguous-publication', 'ambiguous-reference', 'claim-cycle',
    'required-use-cycle', 'conflicting-use', 'invalid-declaration']) {
    assert.ok(index.diagnostics.some(item => item.code === code), code);
  }
  assert.equal(index.diagnostics.filter(item => item.code === 'invalid-declaration').length, 2);
});

test('trace an explicit lender using pinned Git bytes even when its working copy changes', t => {
  const lender = fixture(t, {
    [`${root}/material/loan.md`]: '# Loan\n\n## Lever\n',
    [`${root}/material/sourcebook.md`]: lore({
      publications: [{ id: nas, title: 'Attribution', year: 2016, authors: [{ name: 'National Academies' }] }],
      claims: [{ id: 'loan-finding', evidence: [nas] }],
      encodings: [{ id: 'loan-use', target: `${root}/material/loan.md#lever`,
        basis: [`${root}/material/sourcebook.md#loan-finding`] }],
    }, ['loan-finding'], ['loan-use']),
  });
  const host = fixture(t, {
    [play('borrower')]: `# Borrower\n\n## Estate\n\n- Lender: \u0060loan\u0060 at \u0060${lender.revision}\u0060\n\n## Company\n\n`
      + uses(`lender:loan/${root}/material/loan.md#lever`),
  });
  writeFileSync(join(lender.repo, root, 'material/loan.md'), '# Uncommitted revision\n');
  const index = buildIndex([host, { ...lender, name: 'loan' }]);
  assert.deepEqual(index.gaps, []);
  assert.deepEqual(index.diagnostics, []);
  const trace = queryIndex(index, { kind: 'authored', key: play('borrower') });
  assert.ok(trace.forward.definite.includes('publication:' + nas));

  lender.git('commit', '--allow-empty', '-qm', 'A different immutable revision of the same files');
  const wrongRevision = lender.git('rev-parse', 'HEAD');
  const mismatched = buildIndex([host, { ...lender, name: 'loan', revision: wrongRevision }]);
  const diagnostic = mismatched.diagnostics.find(item => item.code === 'lender-revision-mismatch');
  assert.equal(diagnostic?.expectedRevision, lender.revision);
  assert.equal(diagnostic?.suppliedRevision, wrongRevision);
  const blockedTrace = queryIndex(mismatched, { kind: 'authored', key: play('borrower') });
  assert.ok(blockedTrace.unresolvedAddresses.includes(`unresolved:authored:lender:loan/${root}/material/loan.md#lever`));
  assert.ok(!blockedTrace.forward.definite.includes('publication:' + nas));
});

test('trace German LORE with optional language, native labels, clean Markdown quotations and lender pin', t => {
  const sourceUrl = 'url:https://example.invalid/khm-1812';
  const foundation = `${root}/foundations/khm-1812.md`;
  const place = `${root}/material/waldrand/place.md`;
  const book = `${root}/material/waldrand/sourcebook.md`;
  const hostPlay = play('waldrand');
  const lender = fixture(t, {
    [foundation]: lore({
      language: 'de',
      publications: [{ id: sourceUrl, title: 'Kinder- und Hausmärchen', year: 1812, authors: [{ name: 'Grimm, Jacob' }, { name: 'Grimm, Wilhelm' }] }],
      claims: [{ id: 'ursprungsfassung', evidence: [sourceUrl] }],
    }, ['ursprungsfassung'])
      .replace('## Origin\n', '## Origin\n\nAusgabe 1812: Vor einem großen Walde wohnte ein armer Holzhacker.\n'),
    [place]: '# Der Waldrand\n\n## Holds\n\n### Schwelle (Threshold)\n\nGrenzlinie vor dem Wald.\n',
    [book]: lore({
      language: 'de',
      encodings: [{ id: 'waldrand-bindung', target: place + '#schwelle-threshold', basis: [foundation + '#ursprungsfassung'] }],
    }, [], ['waldrand-bindung'])
      .replace('Fixture rationale.', 'Deutsche Begründung mit Zitat threshold pressure.'),
  });
  const host = fixture(t, {
    [hostPlay]: `# Waldrand\n\n## Estate\n\n- Lender: \`quellen\` at \`${lender.revision}\`\n\n## Company\n\n`
      + `- Uses (required) [Der Waldrand](lender:quellen/${place}#schwelle-threshold) — deutsche Erklärung mit kurzem Zitat threshold pressure im Anschluss.\n`
      + `- Uses (optional) [Die Schwelle (Threshold)](lender:quellen/${place}#holds) — optionale Bindung.\n`,
  });

  const index = buildIndex([host, { ...lender, name: 'quellen' }]);
  assert.deepEqual(index.diagnostics, []);
  assert.deepEqual(index.gaps, []);
  assert.ok(index.nodes.includes(`authored:lender:quellen/${place}#schwelle-threshold`));

  const fromHost = queryIndex(index, { kind: 'authored', key: hostPlay });
  assert.ok(fromHost.forward.definite.includes(`authored:lender:quellen/${place}#schwelle-threshold`));
  assert.ok(fromHost.forward.definite.includes(`claim:lender:quellen/${foundation}#ursprungsfassung`));
  assert.ok(fromHost.forward.definite.includes(`publication:${sourceUrl}`));
  assert.ok(fromHost.forward.optional.includes(`authored:lender:quellen/${place}#holds`));

  const fromClaim = queryIndex(index, { kind: 'claim', key: `lender:quellen/${foundation}#ursprungsfassung` });
  assert.ok(fromClaim.reverse.definite.includes(`authored:${hostPlay}`));
  const fromPublication = queryIndex(index, { kind: 'publication', key: sourceUrl });
  assert.ok(fromPublication.reverse.definite.includes(`authored:${hostPlay}`));
});

test('allow only valid optional top-level language in LORE metadata and flag wrapped Uses markers', t => {
  const index = buildIndex([fixture(t, {
    [`${root}/foundations/valid-lang.md`]: lore({ language: 'de' }),
    [`${root}/foundations/blank-lang.md`]: lore({ language: '   ' }),
    [`${root}/foundations/nontext-lang.md`]: lore({ language: ['de'] }),
    [`${root}/foundations/unexpected-key.md`]: lore({ lang: 'de' }),
    [play('wrapped-use')]: '# Play\n\n- **Uses (required)** [Objekt](../../' + green + ')\n',
  })]);
  const byLocation = (suffix: string) => index.diagnostics.filter(item => item.location.startsWith(suffix));
  assert.deepEqual(byLocation(`${root}/foundations/valid-lang.md`), []);
  assert.equal(byLocation(`${root}/foundations/blank-lang.md`).length, 1);
  assert.equal(byLocation(`${root}/foundations/blank-lang.md`)[0].code, 'invalid-declaration');
  assert.equal(byLocation(`${root}/foundations/nontext-lang.md`).length, 1);
  assert.equal(byLocation(`${root}/foundations/nontext-lang.md`)[0].code, 'invalid-declaration');
  assert.equal(byLocation(`${root}/foundations/unexpected-key.md`).length, 1);
  assert.match(byLocation(`${root}/foundations/unexpected-key.md`)[0].message, /unexpected field lang/);
  assert.equal(byLocation(play('wrapped-use')).length, 1);
  assert.equal(byLocation(play('wrapped-use'))[0].code, 'invalid-declaration');
});

test('default scan covers patterns and houses while treating plain Repertoire links as non-Uses', t => {
  const patternProc = 'patterns/language/process/speaking.md';
  const houseBook = 'houses/grimm/sourcebook.md';
  const housePersona = 'houses/grimm/personas/jacob.md';
  const houseIndex = 'houses/grimm/house.md';
  const hostPlay = play('meeting');
  const index = buildIndex([fixture(t, {
    [patternProc]: '# Speaking\n\n## Lever\n\nBorrowed speech.\n',
    [houseBook]: lore({
      publications: [{ id: nas, title: 'Fixture Source', year: 2016, authors: [{ name: 'National Academies' }] }],
      claims: [{ id: 'voice-basis', evidence: [nas] }],
      encodings: [{ id: 'jacob-voice', target: housePersona + '#projection', basis: [houseBook + '#voice-basis'] }],
    }, ['voice-basis'], ['jacob-voice']),
    [housePersona]: '# Jacob\n\n## Projection\n\n' + uses('../../../' + patternProc + '#lever'),
    [houseIndex]: '# Grimm House\n\n[Jacob](personas/jacob.md)\n[Meeting](../../' + hostPlay + ')\n',
    [hostPlay]: '# Meeting\n\n' + uses('../../' + housePersona + '#projection'),
  })]);
  assert.deepEqual(index.diagnostics, []);
  assert.ok(index.nodes.includes('authored:' + patternProc));
  assert.ok(index.nodes.includes('authored:' + housePersona));
  assert.ok(index.nodes.includes('authored:' + houseIndex));
  const fromHouse = queryIndex(index, { kind: 'authored', key: houseIndex });
  const externalEdges = [...fromHouse.forward.definite, ...fromHouse.forward.optional]
    .filter(node => node !== "authored:" + houseIndex && !node.startsWith("authored:" + houseIndex + "#"));
  assert.deepEqual(externalEdges, []);
  const impact = queryIndex(index, { kind: 'claim', key: houseBook + '#voice-basis' });
  assert.ok(impact.reverse.definite.includes('authored:' + hostPlay));
});

test('D5 exclusions skip rehearsals, evaluations and skills even under parent --scope unless explicitly opted in', t => {
  const patPlay = 'patterns/language/play.md';
  const patBook = 'patterns/language/sourcebook.md';
  const patScene = 'patterns/language/rehearsals/evaluation-1/scene.md';
  const patVendor = 'patterns/language/rehearsals/evaluation-1/vendor/copied.md';
  const playScene = 'plays/demo/rehearsals/r1/notes.md';
  const evalDoc = `${root}/evaluation/room-tone/play.md`;
  const skillDoc = `${root}/skills/khai-dramaturg/SKILL.md`;
  const base = fixture(t, {
    [patPlay]: '# Language Pattern\n',
    [patBook]: lore({}).replace('## Encoding\n', '## Encoding\n\n[Findings](rehearsals/evaluation-1/findings.md)\n'),
    [patScene]: '# Evaluation Scene\n',
    [patVendor]: '# Vendored Copy\n',
    [playScene]: '# Play Rehearsal\n',
    [evalDoc]: '# Room Tone\n',
    [skillDoc]: '# Skill\n',
  });

  const defaultIdx = buildIndex([base]);
  assert.deepEqual(defaultIdx.diagnostics, []);
  assert.ok(defaultIdx.nodes.includes('authored:' + patPlay));
  assert.ok(defaultIdx.nodes.includes('authored:' + patBook));
  for (const excluded of [patScene, patVendor, playScene, evalDoc, skillDoc]) {
    assert.ok(!defaultIdx.nodes.includes('authored:' + excluded), `default should skip ${excluded}`);
  }

  for (const parentScope of [['patterns'], ['patterns/language']]) {
    const idx = buildIndex([{ ...base, scope: parentScope }]);
    assert.ok(idx.nodes.includes('authored:' + patPlay));
    assert.ok(!idx.nodes.includes('authored:' + patScene), `${parentScope[0]} should skip ${patScene}`);
    assert.ok(!idx.nodes.includes('authored:' + patVendor), `${parentScope[0]} should skip ${patVendor}`);
  }

  const operaIdx = buildIndex([{ ...base, scope: [root] }]);
  assert.ok(!operaIdx.nodes.includes('authored:' + evalDoc));
  assert.ok(!operaIdx.nodes.includes('authored:' + skillDoc));

  const optInDir = buildIndex([{ ...base, scope: ['patterns/language/rehearsals'] }]);
  assert.ok(optInDir.nodes.includes('authored:' + patScene));
  assert.ok(!optInDir.nodes.includes('authored:' + patVendor), 'nested vendor stays excluded on rehearsals opt-in');

  const optInFile = buildIndex([{ ...base, scope: [patScene] }]);
  assert.ok(optInFile.nodes.includes('authored:' + patScene));

  const leak = fixture(t, {
    [patPlay]: '# Language Pattern\n\n' + uses('rehearsals/evaluation-1/scene.md'),
    [patScene]: '# Evaluation Scene\n',
  });
  const leakIdx = buildIndex([leak]);
  assert.ok(leakIdx.diagnostics.some(item => item.code === 'missing-target'));
});

test('query-lore executes and prints JSON when invoked through a symlink or Windows shim', t => {
  const play = 'plays/alpha/play.md';
  const note = 'plays/alpha/note.md';
  const snap = fixture(t, {
    [play]: '# Alpha\n\n' + uses('note.md'),
    [note]: '# Note\n',
  });
  const index = buildIndex([snap]);
  const dir = mkdtempSync(join(tmpdir(), 'query-lore-link-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const indexFile = join(dir, 'index.json');
  writeFileSync(indexFile, JSON.stringify(index));
  const scriptPath = fileURLToPath(new URL('./query-lore.ts', import.meta.url));
  const args = ['--index', indexFile, '--kind', 'authored', '--key', note];

  const isWin = process.platform === 'win32';
  let result;
  if (isWin) {
    const shim = join(dir, 'khai-query-lore.cmd');
    writeFileSync(shim, `@echo off\r\n"${process.execPath}" "${scriptPath}" %*\r\n`);
    result = spawnSync(
      process.env.ComSpec || 'cmd.exe',
      ['/d', '/s', '/c', `"${shim} ${args.map(a => `"${a}"`).join(' ')}"`],
      { encoding: 'utf8', windowsVerbatimArguments: true, windowsHide: true },
    );
  } else {
    const link = join(dir, 'khai-query-lore.ts');
    symlinkSync(scriptPath, link);
    result = spawnSync(process.execPath, [link, ...args], { encoding: 'utf8', windowsHide: true });
  }

  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.query?.exact, true);
  assert.ok(parsed.reverse?.definite?.includes(`authored:${play}`));
});

test('readSnapshot scope error states forward slashes are required for backslash paths', t => {
  const snap = fixture(t, { 'plays/alpha/play.md': '# Alpha\n' });
  assert.throws(
    () => buildIndex([{ ...snap, scope: ['plays\\alpha'] }]),
    /using forward slashes \(\/\)/,
  );
});
