// check-unit.test.mjs — stub tests for check-unit.mjs v2 (Item 163; covers all 7 Preview Panel 158 fixes).
// Run against the source:  SOURCE_DIR=/path/to/KHAI-PLAYS node --test check-unit.test.mjs
// Run against a package:   PACKAGE_DIR=/path/to/installed/@kaihacksai/khai-plays-opera node --test check-unit.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'check-unit.mjs');
const { PACKAGE_DIR, SOURCE_DIR } = process.env;

if (Boolean(PACKAGE_DIR) === Boolean(SOURCE_DIR)) {
  throw new Error('Set SOURCE_DIR to a clone of KHAI-PLAYS, or PACKAGE_DIR to an installed @kaihacksai/khai-plays-opera directory.');
}
const TOOLS = SOURCE_DIR ? ['--source-dir', SOURCE_DIR] : ['--package-dir', PACKAGE_DIR];

function git(repo, ...args) {
  return execFileSync('git', ['-C', repo, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'core.autocrlf=false', ...args], {
    encoding: 'utf8',
    windowsHide: true,
  }).trim();
}

function put(repo, rel, content) {
  const full = join(repo, ...rel.split('/'));
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

function makeBaseRepo() {
  const repo = mkdtempSync(join(tmpdir(), 'test-check-unit-'));
  git(repo, 'init', '-b', 'repertoire');
  put(
    repo,
    'patterns/tongues/play.md',
    '---\ntitle: Tongues\ntype: play\ndescription: A reusable Pattern for linguistic medium.\nlanguage: en\n---\n\n' +
      '## Estate\n\nKHAI PLAYS owns this stub.\n\n## Name\n\nTongues\n\n## Arc\n\nA speaker chooses a medium.\n\n' +
      '## Company\n\n- Uses (required) [Tongue](position/tongue.md): stub.\n\n## Triggers\n\nSpeaking starts.\n\n## Stakes\n\nUnderstanding matters.\n',
  );
  put(
    repo,
    'patterns/tongues/position/tongue.md',
    '---\ntitle: Tongue\ntype: position\nlanguage: en\n---\n\n## Taxonomy\n\nMedium.\n\n## Owner\n\nKHAI PLAYS.\n\n' +
      '## Has\n\nA variety.\n\n## Obligations\n\nName it.\n\n## Loses\n\nClarity.\n\n## Drives\n\nChoice.\n',
  );
  git(repo, 'add', '.');
  git(repo, 'commit', '-m', 'seed');
  return repo;
}

const VALID_DE_PERSONA = `---
title: Jacob Grimm
type: persona
language: de
---

## Taxonomy

Mensch → Philologe und Sammler → gelehrter Bibliothekar.

## Owner

Grimm House, kanonische Persona.

## Projection

Jacob Grimm arbeitet in Berlin an alten Schriften und Wörterbüchern. Er liest morgens Briefe und prüft Belege mit großer Geduld und Sorgfalt. Er spricht ruhig, klar und überlegt. Wenn ihm eine Frage unklar erscheint, hält er inne und verlangt eine genaue Stelle.

## Action

Er legt den Finger neben eine Zeile im offenen Band, schaut auf und bittet um den genauen Wortlaut der Quelle.

## Shadow

Er verlässt sich nur auf Texte, die ihm wirklich vorliegen, und behauptet nichts über fehlende Quellen oder fremde Urteile.

## Tell

Bevor er eine Behauptung annimmt, schlägt er die Seite noch einmal auf und liest den Satz halblaut gegen.
`;

const VALID_DE_WILHELM = `---
title: Wilhelm Grimm
type: persona
language: de
---

## Taxonomy

Mensch → Philologe und Herausgeber → Gelehrter.

## Owner

Grimm House, kanonische Persona.

## Projection

Wilhelm Grimm arbeitet an Erzählungen und Briefen mit ruhiger Aufmerksamkeit für den Klang einer Stimme. Er liest langsam vor, achtet auf jede Wendung und sucht einen klaren Ausdruck ohne Übertreibung.

## Action

Er legt die Feder neben das Heft und vergleicht zwei Fassungen einer kurzen Passage.

## Shadow

Er übernimmt keine Angabe, die nicht im überlieferten Text oder einem Brief steht.

## Tell

Bei einer unklaren Stelle neigt er den Kopf leicht zur Seite und wartet still auf die Antwort.
`;

const VALID_DA_PERSONA = `---
title: Hans Christian Andersen
type: persona
language: da
---

## Taxonomy

Menneske → forfatter og fortæller → rejsende digter.

## Owner

Andersen House, kanonisk Persona.

## Projection

Hans Christian Andersen arbejder i København med nye fortællinger og breve. Han læser højt i stuen og lytter nøje til hver eneste sætning. Han taler levende og varmt, med blik for små ting på bordet og en stille ironi i stemmen.

## Action

Han retter papiret med begge hænder, ser op mod lyset og lader en kort pause falde før den næste sætning.

## Shadow

Han kender kun det, der allerede er skrevet og oplevet før aftenen, og han gætter ikke på fremtidige begivenheder.

## Tell

Når en sætning rammer rigtigt, smiler han næsten umærkeligt og følger linjen helt ud til punktummet.
`;

const VALID_HOUSE_MD = `---
title: Grimm House
language: en
---

## Ownership and loan terms

This House owns its canonical Personas and approves every change. Loans are read-only at a pinned Git commit revision.

## Repertoire

- [Jacob Grimm](personas/jacob-grimm.md): canonical German Persona.
`;

const VALID_HOUSE_SB = `---
lore: 1
language: en
---

## Line of Work

Historical Persona authoring for testing.

## Origin

- Test Source (2024); Language: en; Edition: test edition, 2024.

## Restrictions

No real historical claims are made in this stub repository.

## Encoding

Stub encodings only for automated checker verification.
`;

const VALID_PLAY_MD = (extraEstate = '', extraCompany = '') => `---
title: Stub Play
type: play
description: A stub German Play used to test the acceptance script.
language: de
---

## Estate

An original test Play.

Source: [Stub Sourcebook](sourcebook.md#origin)
${extraEstate}

## Name

Stub Play

## Arc

Zwei Menschen treffen sich am frühen Morgen im Bahnhof und müssen eine schwere Entscheidung treffen, bevor der letzte Zug abfährt.

## Company

- [Bote](persona/bote.md): bringt den Brief rechtzeitig an die Tür.
- [Wächter](place/bahnsteig.md): ein ruhiger Bahnsteig unter dem Dach.
${extraCompany}

## Triggers

Der Brief liegt noch verschlossen auf der Bank, während die Glocke zum ersten Mal läutet.

## Stakes

Wer den Brief öffnet, übernimmt die Verantwortung für das, was im nächsten Augenblick geschieht.
`;

const VALID_PLAY_PERSONA = `---
title: Bote
type: persona
language: de
---

## Taxonomy

Mensch → Bote → junger Überbringer.

## Owner

Dieses Stück, eigene Persona.

## Projection

Ein junger Bote, der seit drei Jahren Briefe zwischen den Dörfern austrägt und jeden Weg bei Regen kennt. Er spricht knapp und direkt, schaut immer wieder zur Uhr und bleibt höflich aber bestimmt.

## Action

Er hält den Brief mit beiden Händen fest vor der Brust und tritt einen Schritt auf die Bank zu.

## Shadow

Er darf das Siegel nicht brechen und weiß nicht, was im Inneren steht.

## Tell

Wenn die Glocke läutet, wandert sein Blick sofort zur Uhr über dem Ausgang.
`;

const VALID_PLAY_PLACE = `---
title: Bahnsteig
type: place
language: de
---

## Taxonomy

Öffentlicher Raum.

## Owner

Dieses Stück.

## Shown

Ein langer Bahnsteig aus Stein unter einem schlichten Holzdach, mit einer Bank neben dem Ausgang. Kühle Morgenluft, gedämpfte Stimmen und das langsame Rollen eines Wagens am Ende des Gleises.

## Holds

Der unversiegelte Raum bietet Platz für ein kurzes Gespräch abseits der Menge neben der Bank.

## Offers

Offen für Reisende mit Fahrkarte und für Boten mit Auftrag, mit freier Sicht auf das Gleis.

## Withheld

Der Inhalt des verschlossenen Briefs und die Stimmen hinter der geschlossenen Tür des Wartesaals bleiben verborgen.
`;

const VALID_PLAY_SB = `---
lore: 1
language: de
---

## Line of Work

Teststub für das Abnahmeskript.

## Origin

- Testquelle (2024); Language: de; Edition: Testausgabe, 2024.

## Restrictions

Keine echten historischen Aussagen.

## Encoding

Heutige Rechtschreibung für alle erfundenen Figuren und Orte.
`;

function addValidHouse(repo, slug = 'grimm', { houseMd = VALID_HOUSE_MD, personaMd = VALID_DE_PERSONA, sbMd = VALID_HOUSE_SB, extraPersonas = {} } = {}) {
  put(repo, `houses/${slug}/house.md`, houseMd);
  put(repo, `houses/${slug}/personas/jacob-grimm.md`, personaMd);
  for (const [name, content] of Object.entries(extraPersonas)) {
    put(repo, `houses/${slug}/personas/${name}`, content);
  }
  put(repo, `houses/${slug}/sourcebook.md`, sbMd);
  git(repo, 'add', '.');
  git(repo, 'commit', '-m', `add house ${slug}`);
  return git(repo, 'rev-parse', 'HEAD');
}

function addValidPlay(repo, slug = 'stub-play', opts = {}) {
  put(repo, `plays/${slug}/play.md`, opts.playMd ?? VALID_PLAY_MD());
  put(repo, `plays/${slug}/${opts.personaDir ?? 'persona'}/bote.md`, opts.personaMd ?? VALID_PLAY_PERSONA);
  put(repo, `plays/${slug}/place/bahnsteig.md`, opts.placeMd ?? VALID_PLAY_PLACE);
  put(repo, `plays/${slug}/sourcebook.md`, opts.sbMd ?? VALID_PLAY_SB);
  for (const [rel, content] of Object.entries(opts.extraFiles ?? {})) {
    put(repo, `plays/${slug}/${rel}`, content);
  }
  git(repo, 'add', '.');
  git(repo, 'commit', '-m', `add play ${slug}`);
  return git(repo, 'rev-parse', 'HEAD');
}

function runCheck(repo, rev, unitRel, extra = []) {
  return spawnSync(
    process.execPath,
    [SCRIPT, unitRel, '--repo', repo, '--revision', rev, ...TOOLS, '--expect-legacy-gaps', '0', ...extra],
    { encoding: 'utf8', windowsHide: true },
  );
}

test('1. House: valid stub passes every check', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo);
    const res = runCheck(repo, rev, 'houses/grimm', [
      '--expect-file', 'house.md',
      '--expect-file', 'personas/jacob-grimm.md',
      '--expect-file', 'sourcebook.md',
    ]);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS repo-clean'));
    assert.ok(res.stdout.includes('PASS expected-files'));
    assert.ok(res.stdout.includes('PASS house-structure'));
    assert.ok(res.stdout.includes('PASS check-object'));
    assert.ok(res.stdout.includes('PASS check-persona'));
    assert.ok(res.stdout.includes('PASS lang-house'));
    assert.ok(res.stdout.includes('PASS lang-persona:jacob-grimm.md'));
    assert.ok(res.stdout.includes('PASS lang-sourcebook'));
    assert.ok(res.stdout.includes('PASS lore-scoped'));
    assert.ok(res.stdout.includes('PASS lore-unscoped'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('2. House: missing language on Persona caught by LANG_INHERIT_UNRESOLVED', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo, 'grimm', { personaMd: VALID_DE_PERSONA.replace('language: de\n', '') });
    const res = runCheck(repo, rev, 'houses/grimm');
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL lang-persona:jacob-grimm\.md:.*inherit_unresolved=1/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('3. House: house.md with forbidden type: fails house-structure', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo, 'grimm', { houseMd: VALID_HOUSE_MD.replace('language: en\n', 'type: house\nlanguage: en\n') });
    const res = runCheck(repo, rev, 'houses/grimm');
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL house-structure:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('4. House: broken Persona headings fail check-object and check-persona', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo, 'grimm', { personaMd: '---\ntitle: Jacob Grimm\ntype: persona\nlanguage: de\n---\n\n## Broken\n\nText.\n' });
    const res = runCheck(repo, rev, 'houses/grimm');
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL check-object:/);
    assert.match(res.stdout, /FAIL check-persona:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('5. House: DETECT_MISMATCH in sourcebook.md fails lang-sourcebook', () => {
  const repo = makeBaseRepo();
  try {
    const badSb =
      '---\nlore: 1\nlanguage: en\n---\n\n## Line of Work\n\n' +
      'Dies ist ein langer deutscher Absatz in einer englisch deklarierten Datei, der absichtlich eine klare Sprachabweichung auslöst, ' +
      'damit die automatische Erkennung den Fehler sicher findet und meldet.\n\n## Origin\n\nStub.\n\n## Restrictions\n\nStub.\n\n## Encoding\n\nStub.\n';
    const rev = addValidHouse(repo, 'grimm', { sbMd: badSb });
    const res = runCheck(repo, rev, 'houses/grimm');
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL lang-sourcebook:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('6. House: combined --combined-houses catches ambiguous-publication across two Houses', () => {
  const repo = makeBaseRepo();
  try {
    const sb1 = `---\nlore: 1\nlanguage: en\npublications:\n  - title: Shared Tale\n    year: 1843\n    authors:\n      - name: Jacob Grimm\n---\n\n## Line of Work\n\nStub.\n\n## Origin\n\nStub.\n\n## Restrictions\n\nStub.\n\n## Encoding\n\nStub.\n`;
    const sb2 = `---\nlore: 1\nlanguage: en\npublications:\n  - title: Shared Tale\n    year: 1843\n    authors:\n      - name: Jacob Grimm\n---\n\n## Line of Work\n\nStub.\n\n## Origin\n\nStub.\n\n## Restrictions\n\nStub.\n\n## Encoding\n\nStub.\n`;
    addValidHouse(repo, 'grimm', { sbMd: sb1 });
    const rev = addValidHouse(repo, 'andersen', {
      houseMd: '---\ntitle: Andersen House\nlanguage: en\n---\n\n## Ownership and loan terms\n\nOwn.\n\n## Repertoire\n\n- [Andersen](personas/hans-christian-andersen.md): da.\n',
      personaMd: VALID_DA_PERSONA,
      sbMd: sb2,
    });
    const res = runCheck(repo, rev, 'houses/grimm', ['--combined-houses']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL lore-combined-houses:.*ambiguous-publication/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('7. Play: valid standalone stub Play passes every check', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo);
    const res = runCheck(repo, rev, 'plays/stub-play', ['--other-play', 'plays/other-play', '--check-o10']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS repo-clean'));
    assert.ok(res.stdout.includes('PASS play-structure'));
    assert.ok(res.stdout.includes('PASS check-object'));
    assert.ok(res.stdout.includes('PASS check-persona'));
    assert.ok(res.stdout.includes('PASS lang-play'));
    assert.ok(res.stdout.includes('PASS lang-sourcebook'));
    assert.ok(res.stdout.includes('PASS lang-coverage'));
    assert.ok(res.stdout.includes('PASS lore-scoped'));
    assert.ok(res.stdout.includes('PASS link-isolation'));
    assert.ok(res.stdout.includes('PASS o10-check'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('8. Play: valid Play borrowing a House Persona passes WITHOUT needing --lender flag (auto-parsed from Estate)', () => {
  const repo = makeBaseRepo();
  try {
    const lenderSha = addValidHouse(repo, 'grimm');
    const playMd = VALID_PLAY_MD(
      `- Lender: grimm-house at ${lenderSha}`,
      '- [Jacob Grimm](../../houses/grimm/personas/jacob-grimm.md): Gast.',
    );
    const rev = addValidPlay(repo, 'meeting-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-stub', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS loan-diff:grimm/jacob-grimm.md'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('9. Play: missing description on play.md fails play-structure and check-object', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play', { playMd: VALID_PLAY_MD().replace(/description:.*\n/, '') });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL play-structure:/);
    assert.match(res.stdout, /FAIL check-object:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('10. Play: wrong personas/ directory fails play-structure', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play', { personaDir: 'personas' });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL play-structure:.*wrong_personas_dir=true/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('11. Play: forbidden links to rehearsals/, house.md, and --other-play fail link-isolation', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', '- [x](rehearsals/eval/findings.md)\n- [y](../../houses/grimm/house.md)\n- [z](../other-play/play.md)');
    const rev = addValidPlay(repo, 'stub-play', { playMd });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--other-play', 'plays/other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL link-isolation: found 3:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('12. Play: Savigny hit in play.md fails --check-o10', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play', { playMd: VALID_PLAY_MD().replace('am frühen Morgen', 'bei Savigny am Morgen') });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Savigny/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('13. Play: wrong Lender key (houses/grimm instead of grimm-house) fails lore-scoped & loan-diff', () => {
  const repo = makeBaseRepo();
  try {
    const lenderSha = addValidHouse(repo, 'grimm');
    const playMd = VALID_PLAY_MD(`- Lender: houses/grimm at ${lenderSha}`, '- [Jacob Grimm](../../houses/grimm/personas/jacob-grimm.md): Gast.');
    const rev = addValidPlay(repo, 'meeting-bad-lender', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-bad-lender', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL lore-scoped:/);
    assert.match(res.stdout, /FAIL loan-diff:grimm\/jacob-grimm\.md:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('14. Play: modified borrowed House Persona fails loan-diff', () => {
  const repo = makeBaseRepo();
  try {
    const lenderSha = addValidHouse(repo, 'grimm');
    put(repo, 'houses/grimm/personas/jacob-grimm.md', VALID_DE_PERSONA + '\nSpätere Änderung.\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-m', 'modify borrowed persona');
    const playMd = VALID_PLAY_MD(`- Lender: grimm-house at ${lenderSha}`, '- [Jacob Grimm](../../houses/grimm/personas/jacob-grimm.md): Gast.');
    const rev = addValidPlay(repo, 'meeting-drift', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-drift', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL loan-diff:grimm\/jacob-grimm\.md:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

// --- New tests for all 7 Preview Panel 158 fixes ---

test('15. Fix #1: dirty uncommitted working tree (40-zero lender) fails repo-clean immediately', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play');
    put(repo, 'plays/stub-play/play.md', VALID_PLAY_MD(`- Lender: grimm-house at ${'0'.repeat(40)}`, ''));
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL repo-clean:.*dirty=1/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('16. Fix #2a: invented 40-zero Lender SHA committed in Estate fails WITHOUT passing --lender', () => {
  const repo = makeBaseRepo();
  try {
    addValidHouse(repo, 'grimm');
    const playMd = VALID_PLAY_MD(`- Lender: grimm-house at ${'0'.repeat(40)}`, '- [Jacob Grimm](../../houses/grimm/personas/jacob-grimm.md): Gast.');
    const rev = addValidPlay(repo, 'meeting-zero-sha', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-zero-sha', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL loan-diff:grimm\/jacob-grimm\.md:.*not a commit/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('17. Fix #2b: per-file loan diff passes when an unborrowed sibling Persona changes', () => {
  const repo = makeBaseRepo();
  try {
    const lenderSha = addValidHouse(repo, 'grimm', { extraPersonas: { 'wilhelm-grimm.md': VALID_DE_WILHELM } });
    put(repo, 'houses/grimm/personas/wilhelm-grimm.md', VALID_DE_WILHELM + '\nUnrelated edit.\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-m', 'modify sibling wilhelm only');
    const playMd = VALID_PLAY_MD(`- Lender: grimm-house at ${lenderSha}`, '- [Jacob Grimm](../../houses/grimm/personas/jacob-grimm.md): Gast.');
    const rev = addValidPlay(repo, 'meeting-jacob-only', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-jacob-only', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS loan-diff:grimm/jacob-grimm.md'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('18. Fix #3: missing expected Persona (Wilhelm in Grimm House) fails expected-files', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo, 'grimm');
    const res = runCheck(repo, rev, 'houses/grimm', [
      '--expect-file', 'house.md',
      '--expect-file', 'personas/jacob-grimm.md',
      '--expect-file', 'personas/wilhelm-grimm.md',
      '--expect-file', 'sourcebook.md',
    ]);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL expected-files:.*wilhelm-grimm\.md/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('19. Fix #4: omitting --other-play and --check-o10 without explicit opt-out prints SKIPPED and exits 1', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play');
    const res = runCheck(repo, rev, 'plays/stub-play');
    assert.equal(res.status, 1);
    assert.match(res.stdout, /SKIPPED link-isolation-other-play:/);
    assert.match(res.stdout, /SKIPPED o10-check:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('20. Fix #5: O10 catches Savigny inside sourcebook.md and Grimm inside play.md', () => {
  const repo = makeBaseRepo();
  try {
    const sbWithSavigny = VALID_PLAY_SB.replace('Keine echten historischen Aussagen.', 'Ein Hinweis auf Savigny steht hier.');
    const playWithGrimm = VALID_PLAY_MD().replace('am frühen Morgen', 'wie bei Grimm am Morgen');
    const rev = addValidPlay(repo, 'stub-play', { playMd: playWithGrimm, sbMd: sbWithSavigny });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*sourcebook\.md: Savigny/);
    assert.match(res.stdout, /FAIL o10-check:.*play\.md: Grimm/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('21. Fix #6: House with Danish Persona passes --test-loan-da (canonical da preserved inside German Play)', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidHouse(repo, 'andersen', {
      houseMd: '---\ntitle: Andersen House\nlanguage: en\n---\n\n## Ownership and loan terms\n\nThis House owns its canonical Persona and approves every change. Loans are read-only at a pinned Git commit revision.\n\n## Repertoire\n\n- [Hans Christian Andersen](personas/hans-christian-andersen.md): canonical Danish Persona.\n',
      personaMd: VALID_DA_PERSONA,
    });
    // Rename jacob-grimm.md placeholder created by helper? Use explicit put instead:
    git(repo, 'rm', '-q', 'houses/andersen/personas/jacob-grimm.md');
    put(repo, 'houses/andersen/personas/hans-christian-andersen.md', VALID_DA_PERSONA);
    git(repo, 'add', '.');
    git(repo, 'commit', '-qm', 'keep only andersen');
    const rev2 = git(repo, 'rev-parse', 'HEAD');
    const res = runCheck(repo, rev2, 'houses/andersen', ['--test-loan-da']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS v7-test-loan: lang_exit=0 lore_exit=0 diags=0 canonical_da=true'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('22. Fix #7: unlinked orphan.md inside Play fails lang-coverage', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'stub-play', { extraFiles: { 'persona/orphan.md': VALID_PLAY_PERSONA } });
    const res = runCheck(repo, rev, 'plays/stub-play', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL lang-coverage:.*persona\/orphan\.md/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

// --- New tests for Item 177 (Preview Panel 171 findings on check-unit v2) ---

test('23. Item 177 #1: valid literary Play linking patterns/grimm/play.md PASSES --check-o10', () => {
  const repo = makeBaseRepo();
  try {
    put(
      repo,
      'patterns/grimm/play.md',
      '---\ntitle: Authorial Lens\ntype: play\ndescription: A reusable stub lens Pattern.\nlanguage: en\n---\n\n' +
        '## Estate\n\nKHAI PLAYS owns this stub.\n\n## Name\n\nAuthorial Lens\n\n## Arc\n\nA narrator shapes a tale.\n\n' +
        '## Company\n\n- A quiet lens.\n\n## Triggers\n\nA tale begins.\n\n## Stakes\n\nVoice stays steady.\n',
    );
    git(repo, 'add', '.');
    git(repo, 'commit', '-qm', 'add stub lens');
    const playMd = VALID_PLAY_MD('', '- [Erzählweise](../../patterns/grimm/play.md): die Vorlage.');
    const rev = addValidPlay(repo, 'literary-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/literary-stub', ['--other-play', 'plays/other-play', '--check-o10']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.ok(res.stdout.includes('PASS o10-check: 0 O10 hits in unit files'));
    assert.ok(res.stdout.includes('PASS frontmatter-relations:'));
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('24. Item 177 #1b: visible link text containing Grimm still FAILS --check-o10', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', '- [Grimm](place/bahnsteig.md): sichtbarer Name im Linktext.');
    const rev = addValidPlay(repo, 'visible-name-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/visible-name-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*play\.md: Grimm/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('25. Item 177 #2: front-matter uses/lenders with invented SHA FAILS frontmatter-relations visibly', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD().replace(
      'language: de\n---',
      `language: de\nuses:\n  required:\n    - houses/grimm/personas/jacob-grimm.md\nlenders:\n  grimm: ${'0'.repeat(40)}\n---`,
    );
    const rev = addValidPlay(repo, 'fm-loan-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/fm-loan-stub', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL frontmatter-relations:.*uses,lenders/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('26. Item 190 #1: --check-o10 catches names/terms in front-matter title, titles, and description', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD()
      .replace('title: Stub Play', 'title: Grimm am Bahnhof')
      .replace('description: A stub German Play used to test the acceptance script.', 'description: They wait for Savigny in 1845.')
      .replace('language: de\n---', 'language: de\ntitles:\n  en: Andersens Tale\n---');
    const rev = addValidPlay(repo, 'fm-o10-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/fm-o10-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Grimm/);
    assert.match(res.stdout, /FAIL o10-check:.*Savigny/);
    assert.match(res.stdout, /FAIL o10-check:.*Andersens/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('27. Item 190 #2: --check-o10 catches genitive Grimms and Andersens in prose', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', 'Die Kinder warten abends in Grimms Garten und denken an Andersens Briefe.');
    const rev = addValidPlay(repo, 'genitive-o10-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/genitive-o10-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Grimms/);
    assert.match(res.stdout, /FAIL o10-check:.*Andersens/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('28. Item 190 #3: frontmatter-relations guard runs for Houses too and catches all 6 166 v2 keys', () => {
  const repo = makeBaseRepo();
  try {
    const houseDir = 'houses/fm-house';
    put(repo, `${houseDir}/house.md`, '---\ntitle: FM House\nlanguage: en\n---\n\n# FM House\n');
    put(
      repo,
      `${houseDir}/personas/sample.md`,
      '---\ntitle: Sample\ntype: persona\nlanguage: en\nowner: houses/fm-house/house.md\nkind: houses/fm-house/personas/other.md\nuses:\n  required:\n    - houses/fm-house/personas/other.md\nlenders:\n  other: ' +
        '0'.repeat(40) +
        '\nsource: original\nsources:\n  - section: x\n---\n\n# Sample\n\n## Taxonomy\n\nA clear English taxonomy sentence here.\n\n## Owner\n\nOwned by this house alone.\n\n## Projection\n\nPlain English speech and bearing.\n\n## Action\n\nA single deliberate physical move.\n\n## Shadow\n\nSomething unknown to the persona.\n\n## Tell\n\nOne involuntary signal under pressure.\n',
    );
    git(repo, 'add', '.');
    git(repo, 'commit', '-qm', 'add fm-house');
    const rev = git(repo, 'rev-parse', 'HEAD');
    const res = runCheck(repo, rev, houseDir, ['--kind', 'house']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL frontmatter-relations:.*owner,kind,uses,lenders,source,sources/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('29. Item 190 #4: --check-o10 always fails links to plays/meeting-1845/ even without --other-play', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', 'Eine stille Passage verweist auf [das Treffen](../meeting-1845/play.md) im anderen Werk.');
    const rev = addValidPlay(repo, 'meeting-link-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/meeting-link-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL link-isolation:.*meeting-1845/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('30. Item 207: --check-o10 catches adjectival Grimmschen in Play body', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', 'Die Kinder lesen abends die Grimmschen Märchen am Tisch.');
    const rev = addValidPlay(repo, 'adj-o10-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/adj-o10-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Grimmschen/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('31. Item 207: --check-o10 catches multi-line plain description continuation without | or >', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD().replace(
      'description: A stub German Play used to test the acceptance script.',
      'description: A stub German Play\n  quoting Grimm directly.',
    );
    const rev = addValidPlay(repo, 'multiline-desc-o10-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/multiline-desc-o10-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Grimm/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('32. Item 207: --check-o10 catches Markdown link hover title while keeping bare URL stripped', () => {
  const repo = makeBaseRepo();
  try {
    const playMd = VALID_PLAY_MD('', 'Sie warten auf [den Bahnsteig](place/bahnsteig.md "Grimm") im Regen.');
    const rev = addValidPlay(repo, 'link-title-o10-stub', { playMd });
    const res = runCheck(repo, rev, 'plays/link-title-o10-stub', ['--no-other-play', '--check-o10']);
    assert.equal(res.status, 1);
    assert.match(res.stdout, /FAIL o10-check:.*Grimm/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('33. Item 223: new-form Play fails without --allow-new-form and passes with --allow-new-form', () => {
  const repo = makeBaseRepo();
  try {
    const playMd =
      '---\ntitle: New Form Stub\ntype: play\ndescription: A stub German Play using #435 front matter.\nlanguage: de\nsource: original\nuses:\n  required:\n    - plays/new-form-stub/place/bahnsteig.md\n    - plays/new-form-stub/persona/bote.md\n---\n\n' +
      '## Estate\n\nDieses Stück gehört diesem Test.\n\n## Name\n\nNew Form Stub\n\n' +
      '## Arc\n\nZwei Reisende warten am frühen Morgen.\n\n' +
      '## Company\n\nDer [Bote](persona/bote.md) steht auf dem [Bahnsteig](place/bahnsteig.md).\n\n' +
      '## Triggers\n\nEin Zug fährt durch den Bahnhof ohne anzuhalten.\n\n' +
      '## Stakes\n\nBeide verlieren die einzige frühe Verbindung.\n';
    const rev = addValidPlay(repo, 'new-form-stub', { playMd });
    const rFail = runCheck(repo, rev, 'plays/new-form-stub', ['--no-other-play', '--no-o10']);
    assert.equal(rFail.status, 1);
    assert.match(rFail.stdout, /FAIL frontmatter-relations:.*source,uses/);
    const rPass = runCheck(repo, rev, 'plays/new-form-stub', ['--allow-new-form', '--no-other-play', '--no-o10']);
    assert.equal(rPass.status, 0, rPass.stdout + rPass.stderr);
    assert.match(rPass.stdout, /PASS frontmatter-relations: allowed #435 new-form/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('34. Item 259 (#432 part A): Play with commissions/first/brief.md naming Grimm/Andersen/Savigny passes; play.md hit and link into commissions/ still fail', () => {
  const repo = makeBaseRepo();
  try {
    const rev = addValidPlay(repo, 'comm-play-stub');
    const rBase = runCheck(repo, rev, 'plays/comm-play-stub', ['--no-other-play', '--check-o10']);
    assert.equal(rBase.status, 0, rBase.stdout + rBase.stderr);

    const brief = '# Commission Brief\n\nDraft brief referencing Grimm, Andersen, and Savigny.\n';
    put(repo, 'plays/comm-play-stub/commissions/first/brief.md', brief);
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'add commission brief');
    const revWithBrief = git(repo, 'rev-parse', 'HEAD');

    const rPass = runCheck(repo, revWithBrief, 'plays/comm-play-stub', ['--no-other-play', '--check-o10']);
    assert.equal(rPass.status, 0, rPass.stdout + rPass.stderr);
    assert.match(rPass.stdout, /PASS lang-coverage: all 4 unit files checked/);
    assert.match(rPass.stdout, /PASS check-object: exit=0 files=3/);
    assert.match(rPass.stdout, /PASS o10-check: 0 O10 hits in unit files/);
    assert.match(rPass.stdout, /PASS lore-scoped:/);
    const docsMatch = /docs=(\d+)/.exec(rPass.stdout);
    const baseDocsMatch = /docs=(\d+)/.exec(rBase.stdout);
    assert.ok(docsMatch && baseDocsMatch, rPass.stdout + '\n---\n' + rBase.stdout);
    assert.equal(docsMatch[1], baseDocsMatch[1], 'lore-scoped doc count unchanged with brief');

    // "Grimm" in play.md still fails --check-o10.
    const o10PlayMd = VALID_PLAY_MD('', 'Eine Passage erwähnt Grimm im Stücktext.');
    put(repo, 'plays/comm-play-stub/play.md', o10PlayMd);
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'add O10 hit in play.md');
    const revO10 = git(repo, 'rev-parse', 'HEAD');
    const rO10 = runCheck(repo, revO10, 'plays/comm-play-stub', ['--no-other-play', '--check-o10']);
    assert.equal(rO10.status, 1);
    assert.match(rO10.stdout, /FAIL o10-check:.*Grimm/);

    // Link from play.md into commissions/ fails link-isolation.
    const linkPlayMd = VALID_PLAY_MD('', 'Ein Verweis auf [den Auftrag](commissions/first/brief.md).');
    put(repo, 'plays/comm-play-stub/play.md', linkPlayMd);
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'add forbidden link to commissions/');
    const revLink = git(repo, 'rev-parse', 'HEAD');
    const rLink = runCheck(repo, revLink, 'plays/comm-play-stub', ['--no-other-play', '--check-o10']);
    assert.equal(rLink.status, 1);
    assert.match(rLink.stdout, /FAIL link-isolation:.*commissions\/first\/brief\.md/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('35. Item 259 (#432 part A): House with commissions/first/author-brief-jacob.md and authorizations/auth-1.md passes all checks', () => {
  const repo = makeBaseRepo();
  try {
    addValidHouse(repo, 'grimm');
    put(repo, 'houses/grimm/commissions/first/author-brief-jacob.md', '# Author Brief\n\nBrief mentioning Savigny and Grimm.\n');
    put(repo, 'houses/grimm/commissions/first/authorizations/auth-1.md', '# Authorization\n\nAuthorizes drafting.\n');
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'add house commission brief and authorization');
    const rev = git(repo, 'rev-parse', 'HEAD');

    const res = runCheck(repo, rev, 'houses/grimm', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 0, res.stdout + res.stderr);
    assert.match(res.stdout, /PASS check-object: exit=0 files=1/);
    assert.match(res.stdout, /PASS lore-scoped:/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('36. Preview 266 (v4.4): House sourcebook.md linking into commissions/ fails link-isolation', () => {
  const repo = makeBaseRepo();
  try {
    addValidHouse(repo, 'grimm');
    put(repo, 'houses/grimm/commissions/first/author-brief-jacob.md', '# Author Brief\n\nBrief mentioning Savigny and Grimm.\n');
    const sbWithLink = VALID_HOUSE_SB + '\nSee [operator brief](commissions/first/author-brief-jacob.md).\n';
    put(repo, 'houses/grimm/sourcebook.md', sbWithLink);
    git(repo, 'add', '.');
    git(repo, 'commit', '-q', '-m', 'house sourcebook links to commission brief');
    const rev = git(repo, 'rev-parse', 'HEAD');

    const res = runCheck(repo, rev, 'houses/grimm', ['--no-other-play', '--no-o10']);
    assert.equal(res.status, 1, res.stdout + res.stderr);
    assert.match(res.stdout, /FAIL link-isolation:.*commissions\/first\/author-brief-jacob\.md/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

function runBare(repo, ...extra) {
  const rev = git(repo, 'rev-parse', 'HEAD');
  return spawnSync(process.execPath, [SCRIPT, 'houses/grimm', '--repo', repo, '--revision', rev, ...extra], { encoding: 'utf8', windowsHide: true });
}

test('refuses --source-dir together with --package-dir', () => {
  const repo = makeBaseRepo();
  try {
    const res = runBare(repo, '--source-dir', repo, '--package-dir', repo);
    assert.equal(res.status, 2);
    assert.match(res.stderr, /not both/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('takes the tools from --repo when no folder is given, and says so when they are not there', () => {
  const repo = makeBaseRepo();
  try {
    const res = runBare(repo);
    assert.equal(res.status, 1);
    assert.ok(res.stderr.includes(`FAIL source-tools: missing tool ${join(repo, 'playmaking', 'opera')}`), res.stderr);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});

test('says which folder needs its dependencies installed', () => {
  const repo = makeBaseRepo();
  try {
    const opera = 'playmaking/opera/';
    for (const file of ['skills/khai-playwright/scripts/check-object.ts', 'skills/khai-playwright/scripts/check-persona.ts', 'skills/khai-dramaturg/scripts/build-lore-index.ts', 'shared/lang-check/lang-check.mjs']) put(repo, opera + file, '');
    const res = runBare(repo);
    assert.equal(res.status, 1);
    assert.match(res.stderr, /npm ci --ignore-scripts" in .*khai-playwright/);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
