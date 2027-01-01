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

test('default scan covers patterns and playhouses while treating plain Repertoire links as non-Uses', t => {
  const patternProc = 'patterns/language/process/speaking.md';
  const houseBook = 'playhouses/grimm/sourcebook.md';
  const housePersona = 'playhouses/grimm/personas/jacob.md';
  const houseIndex = 'playhouses/grimm/playhouse.md';
  const hostPlay = play('meeting');
  const base = fixture(t, {
    [patternProc]: '# Speaking\n\n## Lever\n\nBorrowed speech.\n',
    [houseBook]: lore({
      publications: [{ id: nas, title: 'Fixture Source', year: 2016, authors: [{ name: 'National Academies' }] }],
      claims: [{ id: 'voice-basis', evidence: [nas] }],
      encodings: [{ id: 'jacob-voice', target: housePersona + '#projection', basis: [houseBook + '#voice-basis'] }],
    }, ['voice-basis'], ['jacob-voice']),
    [housePersona]: '# Jacob\n\n## Projection\n\n' + uses('../../../' + patternProc + '#lever'),
    [houseIndex]: '# Grimm Playhouse\n\n[Jacob](personas/jacob.md)\n[Meeting](../../' + hostPlay + ')\n',
  });
  const target = join(base.repo, hostPlay);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(
    target,
    `# Meeting\n\n## Estate\n\n- Lender: grimm-playhouse at ${base.revision}\n\n${uses('../../' + housePersona + '#projection')}`,
  );
  base.git('add', hostPlay);
  base.git('commit', '-qm', 'Add meeting play with lender revision');
  const index = buildIndex([{ ...base, revision: base.git('rev-parse', 'HEAD') }]);
  assert.deepEqual(index.diagnostics, []);
  assert.deepEqual(index.gaps, []);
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

test('#432 part A skips unit-root commissions/ even under parent --scope unless explicitly opted in', t => {
  const playDoc = 'plays/demo/play.md';
  const playBrief = 'plays/demo/commissions/first/brief.md';
  const playAuth = 'plays/demo/commissions/first/authorizations/auth-1.md';
  const houseDoc = 'playhouses/demo/playhouse.md';
  const houseBrief = 'playhouses/demo/commissions/first/author-brief-jacob.md';
  const patDoc = 'patterns/demo/play.md';
  const patBrief = 'patterns/demo/commissions/first/brief.md';
  const prodDoc = 'productions/demo/plan.md';
  const prodBrief = 'productions/demo/commissions/first/brief.md';
  const perfDoc = 'performances/house-a/demo/notes.md';
  const perfBrief = 'performances/house-a/demo/commissions/first/brief.md';
  const pubDoc = 'publications/house-a/demo/notes.md';
  const pubBrief = 'publications/house-a/demo/commissions/first/brief.md';
  const companyDoc = `${root}/company/notes.md`;
  const companyBrief = `${root}/company/commissions/first/brief.md`;
  const skillDoc = `${root}/skills/khai-dramaturg/SKILL.md`;
  const skillBrief = `${root}/skills/khai-dramaturg/commissions/first/brief.md`;
  const sharedDoc = `${root}/shared/sourcebook/notes.md`;
  const sharedBrief = `${root}/shared/sourcebook/commissions/first/brief.md`;
  const evalDoc = `${root}/evaluation/room-tone/play.md`;
  const evalBrief = `${root}/evaluation/room-tone/commissions/first/brief.md`;
  const nestedNonUnit = 'plays/demo/nested/commissions/note.md';
  const allBriefs = [
    playBrief,
    playAuth,
    houseBrief,
    patBrief,
    prodBrief,
    perfBrief,
    pubBrief,
    companyBrief,
    skillBrief,
    sharedBrief,
    evalBrief,
  ];
  const files: Record<string, string> = {
    [playDoc]: '# Demo Play\n',
    [houseDoc]: '# Demo Playhouse\n',
    [patDoc]: '# Demo Pattern\n',
    [prodDoc]: '# Demo Production\n',
    [perfDoc]: '# Demo Performance\n',
    [pubDoc]: '# Demo Publication\n',
    [companyDoc]: '# Company Notes\n',
    [skillDoc]: '# Skill\n',
    [sharedDoc]: '# Shared Notes\n',
    [evalDoc]: '# Room Tone\n',
    [nestedNonUnit]: '# Nested Note\n',
  };
  for (const brief of allBriefs) {
    files[brief] = '# Commission Brief\n\nMentions Grimm and Savigny.\n';
  }
  const base = fixture(t, files);

  const defaultIdx = buildIndex([base]);
  assert.deepEqual(defaultIdx.diagnostics, []);
  assert.ok(defaultIdx.nodes.includes('authored:' + playDoc));
  assert.ok(defaultIdx.nodes.includes('authored:' + houseDoc));
  assert.ok(defaultIdx.nodes.includes('authored:' + patDoc));
  assert.ok(defaultIdx.nodes.includes('authored:' + companyDoc));
  assert.ok(defaultIdx.nodes.includes('authored:' + sharedDoc));
  assert.ok(defaultIdx.nodes.includes('authored:' + nestedNonUnit), 'non-unit nested commissions/ stays indexed');
  for (const brief of allBriefs) {
    assert.ok(!defaultIdx.nodes.includes('authored:' + brief), `default should skip ${brief}`);
  }

  const scopedChecks: Array<[string, string, string]> = [
    ['plays', playDoc, playBrief],
    ['plays/demo', playDoc, playBrief],
    ['playhouses/demo', houseDoc, houseBrief],
    ['patterns/demo', patDoc, patBrief],
    ['productions/demo', prodDoc, prodBrief],
    ['performances/house-a/demo', perfDoc, perfBrief],
    ['publications/house-a/demo', pubDoc, pubBrief],
    [`${root}/company`, companyDoc, companyBrief],
    [`${root}/shared/sourcebook`, sharedDoc, sharedBrief],
    [`${root}/skills/khai-dramaturg`, skillDoc, skillBrief],
    [`${root}/evaluation/room-tone`, evalDoc, evalBrief],
  ];
  for (const [parentScope, keepDoc, skipBrief] of scopedChecks) {
    const idx = buildIndex([{ ...base, scope: [parentScope] }]);
    assert.ok(idx.nodes.includes('authored:' + keepDoc), `${parentScope} should keep ${keepDoc}`);
    assert.ok(!idx.nodes.includes('authored:' + skipBrief), `${parentScope} should skip ${skipBrief}`);
  }

  const optInDir = buildIndex([{ ...base, scope: ['plays/demo/commissions'] }]);
  assert.ok(optInDir.nodes.includes('authored:' + playBrief));
  assert.ok(optInDir.nodes.includes('authored:' + playAuth));

  const optInDouble = buildIndex([{ ...base, scope: [`${root}/skills/khai-dramaturg/commissions`] }]);
  assert.ok(optInDouble.nodes.includes('authored:' + skillBrief), 'double-excluded historical+commissions still opts in');

  const optInFile = buildIndex([{ ...base, scope: [houseBrief] }]);
  assert.ok(optInFile.nodes.includes('authored:' + houseBrief));

  const leak = fixture(t, {
    [playDoc]: '# Demo Play\n\n' + uses('commissions/first/brief.md'),
    [playBrief]: '# Brief\n',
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

function writeCommit(base: ReturnType<typeof fixture>, files: Record<string, string>, message: string) {
  for (const [path, content] of Object.entries(files)) {
    const target = join(base.repo, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  base.git('add', ...Object.keys(files));
  base.git('commit', '-qm', message);
  return base.git('rev-parse', 'HEAD');
}

function buildCli(repo: string, revision: string, extraArgs: string[] = []) {
  const scriptPath = fileURLToPath(new URL('./build-lore-index.ts', import.meta.url));
  const result = spawnSync(
    process.execPath,
    [scriptPath, '--repo', repo, '--revision', revision, ...extraArgs],
    { encoding: 'utf8', windowsHide: true },
  );
  return { status: result.status, stderr: result.stderr, index: JSON.parse(result.stdout) };
}

test('#387 T1–T5: same-repository Uses Playhouse loans enforce missing/invalid revisions strictly and report upstream edits as gaps', t => {
  const jacob = 'playhouses/grimm/personas/jacob.md';
  const wilhelm = 'playhouses/grimm/personas/wilhelm.md';
  const houseIndex = 'playhouses/grimm/playhouse.md';
  const houseRep = 'playhouses/grimm/repertoire.md';
  const hostPlay = play('meeting');

  // Initial commit containing only the Playhouse index (for missing-path check later)
  const base = fixture(t, {
    [houseIndex]: '# Grimm Playhouse\n',
    [houseRep]: '# Grimm Repertoire\n',
  });
  const prePersonaSha = base.revision;

  // Commit adding both Personas
  const lentSha = writeCommit(base, {
    [jacob]: '# Jacob Grimm\n\n## Projection\n\nInitial text.\n',
    [wilhelm]: '# Wilhelm Grimm\n\n## Projection\n\nInitial text.\n',
  }, 'Add Grimm personas');
  const jacobBlobBefore = base.git('rev-parse', `${lentSha}:${jacob}`);

  // T1: valid SHA, unchanged blob, plus links to top-level playhouse.md / repertoire.md (excluded)
  const t1Rev = writeCommit(base, {
    [hostPlay]: `# Meeting\n\n## Estate\n\n- Lender: grimm at ${lentSha}\n\n${uses('../../' + jacob + '#projection')}\n[Playhouse](../../${houseIndex})\n[Rep](../../${houseRep})\n`,
  }, 'T1 borrow');
  const t1 = buildIndex([{ ...base, revision: t1Rev }]);
  assert.deepEqual(t1.diagnostics, []);
  assert.deepEqual(t1.gaps, []);

  // T5: unrelated file in the same Playhouse edited after <sha> -> still clean (exit 0)
  const t5Rev = writeCommit(base, {
    [wilhelm]: '# Wilhelm Grimm\n\n## Projection\n\nUpdated Wilhelm only.\n',
  }, 'T5 edit unrelated file');
  const t5 = buildCli(base.repo, t5Rev);
  assert.equal(t5.status, 0, t5.stderr);
  assert.deepEqual(t5.index.diagnostics, []);
  assert.deepEqual(t5.index.gaps, []);

  // T4: borrowed Persona edited after <sha> -> lender-target-changed in gaps, exit 0
  const t4Rev = writeCommit(base, {
    [jacob]: '# Jacob Grimm\n\n## Projection\n\nRevised Jacob.\n',
  }, 'T4 edit borrowed Jacob');
  const jacobBlobAfter = base.git('rev-parse', `${t4Rev}:${jacob}`);
  const t4 = buildCli(base.repo, t4Rev);
  assert.equal(t4.status, 0, t4.stderr);
  assert.deepEqual(t4.index.diagnostics, []);
  assert.equal(t4.index.gaps.length, 1);
  assert.equal(t4.index.gaps[0].code, 'lender-target-changed');
  assert.equal(t4.index.gaps[0].target, jacob);
  assert.ok(t4.index.gaps[0].message.includes(lentSha));
  assert.ok(t4.index.gaps[0].message.includes(jacobBlobBefore));
  assert.ok(t4.index.gaps[0].message.includes(jacobBlobAfter));

  // T2: nonexistent commit SHA -> invalid-lender-revision (not-commit), exit 1
  const badSha = '0'.repeat(40);
  const t2Rev = writeCommit(base, {
    [hostPlay]: `# Meeting\n\n## Estate\n\n- Lender: grimm-playhouse at ${badSha}\n\n${uses('../../' + jacob + '#projection')}`,
  }, 'T2 nonexistent SHA');
  const t2 = buildCli(base.repo, t2Rev);
  assert.equal(t2.status, 1);
  assert.equal(t2.index.diagnostics.length, 1);
  assert.equal(t2.index.diagnostics[0].code, 'invalid-lender-revision');
  assert.match(t2.index.diagnostics[0].message, /not-commit/);

  // missing-path: valid ancestor commit before borrowed file existed -> invalid-lender-revision (missing-path), exit 1
  const missingPathRev = writeCommit(base, {
    [hostPlay]: `# Meeting\n\n## Estate\n\n- Lender: grimm-playhouse at ${prePersonaSha}\n\n${uses('../../' + jacob + '#projection')}`,
  }, 'missing-path SHA');
  const mp = buildCli(base.repo, missingPathRev);
  assert.equal(mp.status, 1);
  assert.equal(mp.index.diagnostics.length, 1);
  assert.equal(mp.index.diagnostics[0].code, 'invalid-lender-revision');
  assert.match(mp.index.diagnostics[0].message, /missing-path/);

  // T3: missing - Lender: line on Uses borrow -> missing-lender-revision, exit 1
  const t3Rev = writeCommit(base, {
    [hostPlay]: `# Meeting\n\n## Estate\n\n${uses('../../' + jacob + '#projection')}`,
  }, 'T3 missing lender');
  const t3 = buildCli(base.repo, t3Rev);
  assert.equal(t3.status, 1);
  assert.equal(t3.index.diagnostics.length, 1);
  assert.equal(t3.index.diagnostics[0].code, 'missing-lender-revision');
  assert.equal(t3.index.diagnostics[0].target, jacob);
});

test('#387 T6: external --lender snapshot behavior remains unchanged alongside same-repo Playhouse loans', t => {
  const jacob = 'playhouses/grimm/personas/jacob.md';
  const extPlace = 'playmaking/opera/material/commons/place.md';
  const lender = fixture(t, { [extPlace]: '# Place\n\n## Threshold\n\nStone.\n' });
  const otherRevision = '2'.repeat(40);
  const host = fixture(t, { [jacob]: '# Jacob\n\n## Projection\n\nReady.\n' });
  const rev = writeCommit(host, {
    [play('mixed')]: `# Mixed\n\n## Estate\n\n- Lender: grimm-playhouse at ${host.revision}\n- Lender: ext at ${lender.revision}\n\n${uses('../../' + jacob + '#projection')}${uses('lender:ext/' + extPlace + '#threshold')}`,
  }, 'Add mixed play');

  const ok = buildIndex([{ ...host, revision: rev }, { ...lender, name: 'ext' }]);
  assert.deepEqual(ok.diagnostics, []);
  assert.deepEqual(ok.gaps, []);

  const mismatch = buildIndex([{ ...host, revision: rev }, { ...lender, name: 'ext', revision: otherRevision }]);
  assert.ok(mismatch.diagnostics.some(d => d.code === 'lender-revision-mismatch'));
  assert.ok(mismatch.gaps.some(g => g.code === 'unavailable-lender'));
  assert.ok(!mismatch.diagnostics.some(d => d.code === 'invalid-lender-revision' || d.code === 'missing-lender-revision'));
});

// A Play that declares its loans in the front matter. The body can add a link, which borrows nothing by itself.
const borrower = (path: string, files: string[], lenders: string, body = '') =>
  `---\ntitle: Meeting\ntype: play\ndescription: Somebody waits.\nlanguage: en\nowner: ${path}\n${lenders ? `lenders:\n  ${lenders}\n` : ''}`
  + `${files.length ? `uses:\n  required:\n${files.map(file => `    - "${file}"\n`).join('')}` : ''}---\n\n## Estate\n\nThe voices are on loan.\n\n${body}`;

test('#387 T7–T9, 512: a link in Company borrows nothing, and a declared Playhouse loan is checked', t => {
  const jacob = 'playhouses/grimm/personas/jacob.md';
  const hostPlay = play('company-meeting');
  const base = fixture(t, { [jacob]: '# Jacob\n\n## Projection\n\nInitial.\n' });
  const lentSha = base.revision;
  const blobBefore = base.git('rev-parse', `${lentSha}:${jacob}`);
  const table = `## Company\n\n| Role | Persona |\n|---|---|\n| Scholar | [Jacob](../../${jacob}) |\n`;

  // Only linked, in either form of the file: no loan, and no revision is asked for.
  for (const text of [`# Meeting\n\n${table}`, borrower(hostPlay, [], '', table)]) {
    const linked = buildCli(base.repo, writeCommit(base, { [hostPlay]: text }, 'only linked'));
    assert.equal(linked.status, 0, linked.stderr);
    assert.deepEqual([linked.index.diagnostics, linked.index.gaps], [[], []]);
  }
  // A lender without a loan stays an error, however many links lead there.
  const idle = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [], `grimm-playhouse: "${lentSha}"`, table) }, 'lender without a loan'));
  assert.deepEqual(idle.index.diagnostics.map((item: { code: string }) => item.code), ['unused-lender']);

  // T7: declared without a revision
  const t7 = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [jacob], '', table) }, 'T7 missing lender'));
  assert.equal(t7.status, 1);
  assert.equal(t7.index.diagnostics.length, 1);
  assert.equal(t7.index.diagnostics[0].code, 'missing-lender-revision');
  assert.equal(t7.index.diagnostics[0].target, jacob);

  // T8: declared with a revision that doesn't exist
  const t8 = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [jacob], `grimm-playhouse: "${'0'.repeat(40)}"`, table) }, 'T8 nonexistent sha'));
  assert.equal(t8.status, 1);
  assert.equal(t8.index.diagnostics.length, 1);
  assert.equal(t8.index.diagnostics[0].code, 'invalid-lender-revision');
  assert.match(t8.index.diagnostics[0].message, /not-commit/);

  // T9: valid revision, then the Persona is edited -> lender-target-changed in gaps, exit 0
  writeCommit(base, { [hostPlay]: borrower(hostPlay, [jacob], `grimm-playhouse: "${lentSha}"`, table) }, 'T9 pin valid sha');
  const t9Rev = writeCommit(base, { [jacob]: '# Jacob\n\n## Projection\n\nUpdated.\n' }, 'T9 edit Jacob');
  const blobAfter = base.git('rev-parse', `${t9Rev}:${jacob}`);
  const t9 = buildCli(base.repo, t9Rev);
  assert.equal(t9.status, 0, t9.stderr);
  assert.deepEqual(t9.index.diagnostics, []);
  assert.equal(t9.index.gaps.length, 1);
  assert.equal(t9.index.gaps[0].code, 'lender-target-changed');
  assert.ok(t9.index.gaps[0].message.includes(lentSha));
  assert.ok(t9.index.gaps[0].message.includes(blobBefore));
  assert.ok(t9.index.gaps[0].message.includes(blobAfter));
});

test('#387 T10: commit on an unmerged branch is rejected as not-in-history', t => {
  const jacob = 'playhouses/grimm/personas/jacob.md';
  const hostPlay = play('branch-meeting');
  const base = fixture(t, { [jacob]: '# Jacob\n\n## Projection\n\nMain.\n' });
  const mainBranch = base.git('rev-parse', '--abbrev-ref', 'HEAD');

  base.git('checkout', '-qb', 'side');
  const sideSha = writeCommit(base, { [jacob]: '# Jacob\n\n## Projection\n\nSide.\n' }, 'Side branch edit');
  base.git('checkout', '-q', mainBranch);

  const rev = writeCommit(base, {
    [hostPlay]: `# Meeting\n\n## Estate\n\n- Lender: grimm at ${sideSha}\n\n${uses('../../' + jacob + '#projection')}`,
  }, 'Pin unmerged commit');
  const res = buildCli(base.repo, rev);
  assert.equal(res.status, 1);
  assert.equal(res.index.diagnostics.length, 1);
  assert.equal(res.index.diagnostics[0].code, 'invalid-lender-revision');
  assert.match(res.index.diagnostics[0].message, /not-in-history/);
});

test('#387 T11, 512: a reference-style link borrows nothing either, and changes nothing about a declared loan', t => {
  const andersen = 'playhouses/andersen/personas/hans-christian-andersen.md';
  const hostPlay = play('ref-meeting');
  const base = fixture(t, { [andersen]: '# Andersen\n\n## Projection\n\nInitial.\n' });
  const lentSha = base.revision;
  const blobBefore = base.git('rev-parse', `${lentSha}:${andersen}`);
  const refBlock = `[Andersen][a] is expected.\n\n[a]: ../../${andersen}\n`;

  const linked = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [], '', refBlock) }, 'only linked'));
  assert.equal(linked.status, 0, linked.stderr);
  assert.deepEqual([linked.index.diagnostics, linked.index.gaps], [[], []]);

  for (const [lenders, code] of [['', 'missing-lender-revision'], [`andersen-playhouse: "${'0'.repeat(40)}"`, 'invalid-lender-revision']]) {
    const res = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [andersen], lenders, refBlock) }, code));
    assert.equal(res.status, 1);
    assert.deepEqual(res.index.diagnostics.map((item: { code: string; target?: string }) => [item.code, item.target]), [[code, andersen]]);
  }

  writeCommit(base, { [hostPlay]: borrower(hostPlay, [andersen], `andersen-playhouse: "${lentSha}"`, refBlock) }, 'T11 valid sha');
  const changedRev = writeCommit(base, { [andersen]: '# Andersen\n\n## Projection\n\nUpdated.\n' }, 'T11 edit Andersen');
  const blobAfter = base.git('rev-parse', `${changedRev}:${andersen}`);
  const changed = buildCli(base.repo, changedRev);
  assert.equal(changed.status, 0, changed.stderr);
  assert.deepEqual(changed.index.diagnostics, []);
  assert.deepEqual(changed.index.gaps.map((item: { code: string; target?: string }) => [item.code, item.target]), [['lender-target-changed', andersen]]);
  for (const part of [lentSha, blobBefore, blobAfter]) assert.ok(changed.index.gaps[0].message.includes(part));
});

test('#387 X12: a borrowed Persona that was deleted reports missing-target', t => {
  const andersen = 'playhouses/andersen/personas/hc.md';
  const hostPlay = play('deleted-persona');
  const base = fixture(t, { [andersen]: '# Andersen\n\n## Projection\n\nInitial.\n' });
  const lentSha = base.revision;
  base.git('rm', '-q', andersen);
  base.git('commit', '-qm', 'Remove borrowed persona');
  const rev = writeCommit(base, { [hostPlay]: borrower(hostPlay, [andersen], `andersen-playhouse: "${lentSha}"`) }, 'X12 borrow deleted persona');
  const res = buildCli(base.repo, rev);
  assert.equal(res.status, 1, `expected exit 1 for deleted persona, got ${res.status}`);
  const hit = res.index.diagnostics.find((item: { code: string; field?: string }) => item.code === 'missing-target' && item.field === 'Lender');
  assert.ok(hit, `expected missing-target diagnostic, got diagnostics=${JSON.stringify(res.index.diagnostics)} gaps=${JSON.stringify(res.index.gaps)}`);
  assert.equal(hit.target, andersen);
});

test('#387 X15: borrowed files with uppercase, underscore, or brackets are checked, and links to such names borrow nothing', t => {
  const hostPlay = play('filename-chars');
  for (const name of ['Jacob.md', 'hans_christian.md', 'h-c-[1].md']) {
    const target = `playhouses/andersen/personas/${name}`;
    const base = fixture(t, { [target]: '# Persona\n' });
    const res = buildCli(base.repo, writeCommit(base, { [hostPlay]: borrower(hostPlay, [target], '') }, `X15 borrow ${name}`));
    assert.equal(res.status, 1, `expected exit 1 for ${name}`);
    assert.deepEqual(res.index.diagnostics.map((item: { code: string }) => item.code), ['missing-lender-revision']);
    assert.equal(res.index.diagnostics[0].target, target);
    const linked = buildCli(base.repo, writeCommit(base, { [hostPlay]: `# Meeting\n\n[P](<../../${target}>)\n` }, `X15 link ${name}`));
    assert.deepEqual(linked.index.diagnostics, []);
  }
  const controlBase = fixture(t, { 'playhouses/andersen/personas/clean.md': '# Clean\n' });
  const controlRev = writeCommit(controlBase, {
    [hostPlay]: '# Meeting\n\n[Bad](<../../playhouses/andersen/personas/bad%00name.md>)\n',
  }, 'X15 control char link');
  const controlRes = buildCli(controlBase.repo, controlRev);
  assert.equal(controlRes.status, 0, controlRes.stderr);
  assert.deepEqual(controlRes.index.diagnostics, []);
});

test('step 1 v2: sources validation matches lang-check, kind enforces same type, owner-cycle and self-loan caught', t => {
  const sb = (sourcesYaml: string) =>
    `---\nlore: 1\nlanguage: en\n${sourcesYaml}---\n\n## Line of Work\n\nRecord.\n\n## Origin\n\n### Work\n\nCopy.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNote.\n`;
  const base = fixture(t, {
    'plays/bad-sb-empty/sourcebook.md': sb('sources: []\n'),
    'plays/bad-sb-und/sourcebook.md': sb('sources:\n  - section: work\n    language: und\n    edition: "1843"\n'),
    'plays/bad-sb-groundated/sourcebook.md': sb('sources:\n  - section: work\n    language: de\n    edition: groundated\n'),
    'plays/cross-kind/play.md': '---\ntitle: P\ntype: play\nlanguage: en\nsource: original\n---\n\n# P\n',
    'plays/cross-kind/place.md': '---\ntitle: Room\ntype: place\nowner: plays/cross-kind/play.md\n---\n\n# Room\n',
    'plays/cross-kind/anna.md': '---\ntitle: Anna\ntype: persona\nowner: plays/cross-kind/play.md\nkind: plays/cross-kind/place.md\n---\n\n# Anna\n',
    'playhouses/grimm/playhouse.md': '# Grimm\n',
    'playhouses/grimm/personas/self-loan.md': `---\ntitle: SelfLoan\ntype: persona\nowner: playhouses/grimm/playhouse.md\nuses:\n  required:\n    - playhouses/grimm/playhouse.md\nlenders:\n  grimm-playhouse: ${'a'.repeat(40)}\n---\n\n# SelfLoan\n`,
    'plays/owner-cycle/play.md': '# OwnerCycle\n',
    'plays/owner-cycle/a.md': '---\ntitle: A\ntype: persona\nowner: plays/owner-cycle/b.md\n---\n\n# A\n',
    'plays/owner-cycle/b.md': '---\ntitle: B\ntype: persona\nowner: plays/owner-cycle/a.md\n---\n\n# B\n',
  });
  const res = buildCli(base.repo, base.revision);
  assert.equal(res.status, 1);
  const diags: Array<{ code: string; location: string; message: string }> = res.index.diagnostics;
  assert.ok(diags.some(d => d.location === 'plays/bad-sb-empty/sourcebook.md' && d.code === 'invalid-declaration'));
  assert.ok(diags.some(d => d.location === 'plays/bad-sb-und/sourcebook.md' && d.code === 'invalid-declaration'));
  assert.ok(diags.some(d => d.location === 'plays/bad-sb-groundated/sourcebook.md' && d.code === 'invalid-declaration'));
  assert.ok(diags.some(d => d.location === 'plays/cross-kind/anna.md' && d.code === 'invalid-declaration' && /does not match/.test(d.message)));
  assert.ok(diags.some(d => d.location === 'playhouses/grimm/personas/self-loan.md' && d.code === 'unused-lender'));
  assert.ok(diags.some(d => d.code === 'owner-cycle'));
});

test('304 (1): kind rejects untyped targets and untyped declaring files, with or without a heading', t => {
  const base = fixture(t, {
    'plays/k/play.md': '---\ntitle: P\ntype: play\nlanguage: en\nsource: original\n---\n\n# P\n',
    'plays/k/untyped-target.md': '# Untyped Target\n',
    'plays/k/typed-target.md': '---\ntitle: T\ntype: persona\nowner: plays/k/play.md\n---\n\n# T\n',
    'plays/k/anchored-ok.md': '---\ntitle: OK\ntype: persona\nowner: plays/k/play.md\nkind: plays/k/typed-target.md#t\n---\n\n# OK\n',
    'plays/k/anchored-untyped.md': '---\ntitle: C\ntype: persona\nowner: plays/k/play.md\nkind: plays/k/untyped-target.md#untyped-target\n---\n\n# C\n',
    'plays/k/typed-uses-untyped.md': '---\ntitle: A\ntype: persona\nowner: plays/k/play.md\nkind: plays/k/untyped-target.md\n---\n\n# A\n',
    'plays/k/untyped-uses-typed.md': '---\ntitle: B\nowner: plays/k/play.md\nkind: plays/k/typed-target.md\n---\n\n# B\n',
  });
  const res = buildCli(base.repo, base.revision);
  assert.equal(res.status, 1);
  const diags: Array<{ code: string; location: string; field?: string; message: string }> = res.index.diagnostics;
  assert.ok(
    !diags.some(d => d.location === 'plays/k/anchored-ok.md'),
    `did not expect diagnostic for a heading in a typed target, got ${JSON.stringify(diags)}`,
  );
  assert.ok(
    diags.some(d => d.location === 'plays/k/typed-uses-untyped.md' && d.code === 'invalid-declaration' && d.field === 'kind' && /no type/.test(d.message)),
    `expected untyped target rejection, got ${JSON.stringify(diags)}`,
  );
  assert.ok(
    diags.some(d => d.location === 'plays/k/anchored-untyped.md' && d.code === 'invalid-declaration' && d.field === 'kind' && /no type/.test(d.message)),
    `expected untyped target rejection behind a heading, got ${JSON.stringify(diags)}`,
  );
  assert.ok(
    diags.some(d => d.location === 'plays/k/untyped-uses-typed.md' && d.code === 'invalid-declaration' && d.field === 'kind' && /no type/.test(d.message)),
    `expected untyped declaring file rejection, got ${JSON.stringify(diags)}`,
  );
});

test('304 (2): unused-lender cannot be satisfied by raw YAML text/comment mention, while real depends_on satisfies it', t => {
  const sha = 'a'.repeat(40);
  const base = fixture(t, {
    'plays/ul/play.md': '---\ntitle: P\ntype: play\nlanguage: en\nsource: original\n---\n\n# P\n',
    'plays/ul/comment-mention.md': `---\ntitle: "Mentions lender:grimm-playhouse/personas/jacob.md"\ndescription: "Text mentions lender:grimm-playhouse/personas/jacob.md"\n# lender:grimm-playhouse/personas/jacob.md\ntype: persona\nowner: plays/ul/play.md\nlenders:\n  grimm-playhouse: ${sha}\n---\n\n# CommentMention\n`,
    'playhouses/ext/sourcebook.md': '---\nlore: 1\nlanguage: en\nsources:\n  - section: work\n    language: en\n    edition: "1843"\nclaims:\n  - id: c1\n    evidence: ["doi:10.1000/ext"]\nresearchers:\n  - name: R\n    orcid: 0000-0001-2345-6789\npublications:\n  - id: "doi:10.1000/ext"\n    title: Ext\n    year: 1843\n    authors:\n      - name: A\n---\n\n## Line of Work\n\nRecord.\n\n## Origin\n\n### Work\n\nCopy.\n\n## Restrictions\n\n### c1\n\nClaim.\n\n## Encoding\n\nNote.\n',
    'plays/ul/sourcebook.md': `---\nlore: 1\nlanguage: en\nlenders:\n  ext-playhouse: ${sha}\nsources:\n  - section: work\n    language: en\n    edition: "1844"\nclaims:\n  - id: c2\n    evidence: []\n    depends_on:\n      - "lender:ext-playhouse/sourcebook.md#c1"\n---\n\n## Line of Work\n\nRecord.\n\n## Origin\n\n### Work\n\nCopy.\n\n## Restrictions\n\n### c2\n\nClaim.\n\n## Encoding\n\nNote.\n`,
  });
  const res = buildCli(base.repo, base.revision);
  assert.equal(res.status, 1);
  const diags: Array<{ code: string; location: string; target?: string }> = res.index.diagnostics;
  assert.ok(
    diags.some(d => d.location === 'plays/ul/comment-mention.md' && d.code === 'unused-lender' && d.target === 'grimm-playhouse'),
    `expected unused-lender for text-only mention, got ${JSON.stringify(diags)}`,
  );
  assert.ok(
    !diags.some(d => d.location === 'plays/ul/sourcebook.md' && d.code === 'unused-lender' && d.target === 'ext-playhouse'),
    `did not expect unused-lender for real claims[].depends_on, got ${JSON.stringify(diags)}`,
  );
});

test('304 (3): whole-file vs section conflicting-use caught in both directions and both declaration orders', t => {
  const mk = (usesYaml: string) =>
    `---\ntitle: Host\ntype: play\nlanguage: en\nsource: original\nuses:\n${usesYaml}---\n\n# Host\n\n## Beat\n\nScene.\n`;
  const base = fixture(t, {
    'plays/cu/target.md': '---\ntitle: T\ntype: persona\n---\n\n# T\n',
    'plays/cu/req-then-sec-opt.md': mk('  required:\n    - plays/cu/target.md\n  sections:\n    beat:\n      optional:\n        - plays/cu/target.md\n'),
    'plays/cu/sec-opt-then-req.md': mk('  sections:\n    beat:\n      optional:\n        - plays/cu/target.md\n  required:\n    - plays/cu/target.md\n'),
    'plays/cu/opt-then-sec-req.md': mk('  optional:\n    - plays/cu/target.md\n  sections:\n    beat:\n      required:\n        - plays/cu/target.md\n'),
    'plays/cu/sec-req-then-opt.md': mk('  sections:\n    beat:\n      required:\n        - plays/cu/target.md\n  optional:\n    - plays/cu/target.md\n'),
  });
  const res = buildCli(base.repo, base.revision);
  assert.equal(res.status, 1);
  const diags: Array<{ code: string; location: string }> = res.index.diagnostics;
  for (const name of ['req-then-sec-opt.md', 'sec-opt-then-req.md', 'opt-then-sec-req.md', 'sec-req-then-opt.md']) {
    assert.ok(
      diags.some(d => d.location.startsWith(`plays/cu/${name}`) && d.code === 'conflicting-use'),
      `expected conflicting-use for ${name}, got ${JSON.stringify(diags.filter(d => d.location.startsWith('plays/cu/' + name)))}`,
    );
  }
});

test('592/614: Sourcebook allows top-level sections mapping and rejects non-mapping sections', t => {
  const valid = fixture(t, {
    'plays/sb-sec/sourcebook.md': [
      '---',
      'lore: 1',
      'language: de',
      'sections:',
      '  Encoding: da',
      '---',
      '',
      '## Line of Work',
      '',
      'Line.',
      '',
      '## Origin',
      '',
      'Ursprung.',
      '',
      '## Restrictions',
      '',
      'Grenzen.',
      '',
      '## Encoding',
      '',
      'Prindsessen stod paa Trappen.',
      '',
    ].join('\n'),
  });
  const ok = buildCli(valid.repo, valid.revision, ['--scope', 'plays/sb-sec']);
  assert.equal(ok.status, 0, JSON.stringify(ok.index.diagnostics));
  assert.equal(ok.index.diagnostics.length, 0);

  const invalid = fixture(t, {
    'plays/sb-bad/sourcebook.md': [
      '---',
      'lore: 1',
      'language: de',
      'sections: da',
      '---',
      '',
      '## Line of Work',
      '',
      'Line.',
      '',
      '## Origin',
      '',
      'Ursprung.',
      '',
      '## Restrictions',
      '',
      'Grenzen.',
      '',
      '## Encoding',
      '',
      'Text.',
      '',
    ].join('\n'),
  });
  const bad = buildCli(invalid.repo, invalid.revision, ['--scope', 'plays/sb-bad']);
  assert.equal(bad.status, 1);
  assert.ok(
    bad.index.diagnostics.some((d: { code: string; field: string }) => d.code === 'invalid-declaration' && d.field === 'sections'),
    `expected invalid-declaration on sections, got ${JSON.stringify(bad.index.diagnostics)}`,
  );
});

test('512: a Playhouse or a Play owns itself, and every file of it can be borrowed with a pinned revision', t => {
  const place = 'playhouses/grimm/playhouse.md';
  const persona = 'playhouses/grimm/personas/jacob.md';
  const play = 'plays/visit/play.md';
  const room = (owner: string, light: string) => `---\ntitle: Grimm Playhouse\ntype: place\nlanguage: en\nowner: ${owner}\n---\n\n## Shown\n\n${light}\n`;
  const visit = (lenders: string) => `---\ntitle: Visit\ntype: play\ndescription: Somebody waits.\nlanguage: en\nowner: ${play}\n${lenders}uses:\n  required:\n    - ${place}\n---\n\n## Estate\n\nThe room is on loan.\n`;
  const codes = (index: { diagnostics: { code: string }[]; gaps: { code: string }[] }) =>
    [index.diagnostics.map(d => d.code).sort(), index.gaps.map(g => g.code)];

  const base = fixture(t, {
    [place]: room(place, 'A lamp.'),
    [persona]: `---\ntitle: Jacob\ntype: persona\nlanguage: en\nowner: ${place}\n---\n\n## Tell\n\nA pause.\n`,
  });
  assert.deepEqual(codes(buildCli(base.repo, base.revision).index), [[], []]);

  const unpinned = writeCommit(base, { [play]: visit('') }, 'borrow without a revision');
  assert.deepEqual(codes(buildCli(base.repo, unpinned).index), [['missing-lender-revision'], []]);
  const pinned = writeCommit(base, { [play]: visit(`lenders:\n  grimm-playhouse: "${base.revision}"\n`) }, 'borrow the Place');
  assert.deepEqual(codes(buildCli(base.repo, pinned).index), [[], []]);
  const changed = writeCommit(base, { [place]: room(place, 'Two lamps.') }, 'change the Place');
  assert.deepEqual(codes(buildCli(base.repo, changed).index), [[], ['lender-target-changed']]);

  // The records of the Playhouse follow the same rule: a link borrows nothing, and what the front matter names needs its revision.
  for (const name of ['sourcebook', 'repertoire']) {
    const record = `playhouses/grimm/${name}.md`;
    const reader = 'plays/reader/play.md';
    const held = writeCommit(base, { [record]: name === 'sourcebook' ? lore({ language: 'en' }) : '# Repertoire\n' }, name);
    const read = (files: string[], lenders: string, body = '') => codes(buildCli(base.repo, writeCommit(base, { [reader]: borrower(reader, files, lenders, body) }, `read ${name}`)).index);
    assert.deepEqual(read([], '', `[The record](../../${record}) says more.\n`), [[], ['lender-target-changed']]);
    assert.deepEqual(read([record], ''), [['missing-lender-revision'], ['lender-target-changed']]);
    assert.deepEqual(read([record], `grimm-playhouse: "${held}"`), [[], ['lender-target-changed']]);
    base.git('rm', '-q', reader);
    base.git('commit', '-qm', 'without the reader');
  }

  // Another Play borrows the first one. Its Playhouse is not borrowed with it, and a plain link borrows nothing.
  const after = 'plays/after/play.md';
  const next = (front: string, prose = 'It follows a visit.') => `---\ntitle: After\ntype: play\ndescription: The next day.\nlanguage: en\n${front}---\n\n## Estate\n\n${prose}\n`;
  const own = `owner: ${after}\n`;
  const uses = `uses:\n  required:\n    - ${play}\n`;
  writeCommit(base, { [place]: room(place, 'A lamp.') }, 'the lamp again');
  const lent = writeCommit(base, { [after]: next(own, 'It follows [a visit](../visit/play.md).') }, 'only a link');
  assert.deepEqual(codes(buildCli(base.repo, lent).index), [[], []]);
  assert.deepEqual(codes(buildCli(base.repo, writeCommit(base, { [after]: next(own + uses) }, 'no revision')).index), [['missing-lender-revision'], []]);
  assert.deepEqual(codes(buildCli(base.repo, writeCommit(base, { [after]: next(`${own}lenders:\n  visit-play: "${lent}"\n${uses}`) }, 'borrow a Play')).index), [[], []]);

  const foreign = writeCommit(base, { [place]: room(persona, 'A lamp.') }, 'a Playhouse cannot belong to its Persona');
  assert.deepEqual(codes(buildCli(base.repo, foreign).index)[0], ['owner-cycle', 'owner-mismatch']);
});
