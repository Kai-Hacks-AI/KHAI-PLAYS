import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkText, parseTag, loadRegistry, main } from '../lang-check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLI = join(ROOT, 'lang-check.mjs');
const FX = (name) => join(ROOT, 'fixtures', name);
const REGISTRY = FX('registry.json');
const testDirectory = (t) => {
  const dir = mkdtempSync(join(ROOT, 'lang-check-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

function run(...args) {
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', cwd: ROOT });
  let json = null;
  if (r.stdout.trim()) json = JSON.parse(r.stdout);
  return { code: r.status, json, stderr: r.stderr };
}
const codes = (file) => file.findings.map((f) => f.code);
const finding = (file, code) => file.findings.find((f) => f.code === code);
const REG = loadRegistry([{ subtag: 'khm1812', meaning: 'Grimm 1812 orthography', base: 'de', owner: 'test' }]);
const doc = (lang, body) => `---\nlanguage: ${lang}\n---\n\n${body}\n`;
const originalEstate = '\n\n## Estate\n\nSource: original work';
const work = (type, lang, body) => doc(lang, body).replace('---\n', '---\ntype: ' + type + '\n');
const textHash = (raw, { start, end }) => createHash('sha256').update(Buffer.from(raw).subarray(start, end)).digest('hex');

const EN = 'The keeper of the sluice house rose before dawn and walked along the canal to read the gauge, as she had done every morning for eleven years. The water had climbed another hand\'s width in the night, and the reeds on the far bank were bent flat by the current.';
const DE = 'Er schrieb die Zahl neben die Angabe vom Vortag in das Buch und runzelte die Stirn. Wenn es in den Bergen weiter regnete, müssten die unteren Tore noch vor Mittag geöffnet werden, und die Kähne unterhalb der Stadt würden wieder einen Tag verlieren.';
const DA = 'Hun skrev tallet ind i protokollen ved siden af gårsdagens og rynkede panden over forskellen. Hvis regnen blev ved med at falde oppe i bakkerne, måtte de nederste porte åbnes før middag, og prammene nedenfor byen ville miste endnu en dag.';

const inlineTags = ['en', 'de', 'da', 'en-GB', 'de-CH', 'de-Latn', 'de-1901', 'de-x-khm1812'];
const ordinaryParentheticals = ['(ab)', '(leise)', '(zu Marta)', '(a)', '(b)', '(an)', '(so)', '(Die) Wartenden'];

test('body paragraphs and list items reject leading supported language markers outside Name', () => {
  const file = checkText(doc('en', [
    '## Name', '', '(en) The Last Light', '', '## Arc', '', '(de) Im Wald', '',
    '### Scene', '', '- (de-CH) Auf der Alp', '  1. (es-419) En el bosque',
    '', '## Another Heading', '', '(fr) Dans la forêt',
  ].join('\n')));
  assert.equal(file.structural, 'FAIL');
  assert.deepEqual(file.findings.filter(({ code }) => code === 'BODY_INLINE_TAG').map(({ line }) => line),
    [11, 15]);
  for (const tag of inlineTags) {
    const body = `(${tag}) Der Topf`;
    for (const text of [body, `- ${body}`]) {
      const result = checkText(doc('de', text));
      assert.equal(result.structural, 'FAIL', text);
      assert.ok(finding(result, 'BODY_INLINE_TAG'), text);
    }
  }
});

test('body accepts ordinary parentheticals and ignores markers within a paragraph or code', () => {
  const file = checkText(doc('de', [
    '## Arc', '', '(siehe unten) Die Szene beginnt im Wald.', '',
    ...ordinaryParentheticals.map((text) => `- ${text}`), '',
    '- (1857) Die Ausgabe erschien in Göttingen.', '- Die Angabe (en) steht mitten im Satz.',
    '', 'Text mit einem Zeilenumbruch', '(de) im selben Absatz.',
    '', '~~~markdown', '(en) Example', '~~~',
  ].join('\n')));
  assert.equal(finding(file, 'BODY_INLINE_TAG'), undefined);
  assert.equal(file.structural, 'PASS');
});

test('body inline tag ignores a tag-like bracket inside a word', () => {
  for (const text of ['(da)mit endet die Szene.', '(de)montiert wird nichts.']) {
    const result = checkText(doc('de', `## Arc\n\n${text}`));
    assert.equal(finding(result, 'BODY_INLINE_TAG'), undefined, text);
  }
});

test('sections cannot override the billed title language', () => {
  const raw = work('play', 'en', '## Name\n\nThe Last Light' + originalEstate)
    .replace('language: en\n', 'language: en\nsections:\n  Name: de\n');
  const file = checkText(raw);
  assert.equal(file.structural, 'FAIL');
  const issue = finding(file, 'SECTIONS_INVALID');
  assert.equal(issue.line, 5);
  assert.match(issue.message, /Name.*file language/);
});

test('Sourcebook prose language comes from its own front matter', () => {
  const raw = doc('en', '## Origin\n\nLanguage: de; Edition: Berlin, 1817.\n\n## Restrictions\n\n' + EN)
    .replace('language: en\n', 'lore: 1\nlanguage: en\n');
  const file = checkText(raw);
  assert.equal(file.language, 'en');
  assert.equal(file.structural, 'PASS');
  assert.equal(file.detection, 'PASS');

  const withoutLanguage = raw.replace('language: en\n', '');
  for (const sourcebook of [withoutLanguage, withoutLanguage.replace('lore: 1\n', 'lore: 1\ntype: piece\n')]) {
    const missing = checkText(sourcebook);
    assert.equal(missing.language, null);
    assert.equal(missing.structural, 'FAIL');
    assert.deepEqual(codes(missing), ['LANG_MISSING']);
  }
});

test('Estate requires exactly one fixed Source line on both work types', () => {
  for (const type of ['play', 'pattern']) {
    for (const body of [
      '## Arc\n\nSource: original work',
      '## Estate\n\nBased on the 1953 flood in Zeeland.',
      '## Estate\n\nSource: original work\nSource: original work',
      '## Estate\n\nSource: original work\n\nSource: maybe',
      '## Estate\n\nSource: [Book](source.md#other)',
      '## Estate\n\nSource: [Book](https://example.org/source.md#origin)',
      '## Estate\n\n' + '~~~markdown\nSource: original work\n~~~',
      '## Estate\n\nExample ' + String.fromCharCode(96) + '\nSource: original work\n' + String.fromCharCode(96),
    ]) {
      const file = checkText(work(type, 'en', body));
      assert.equal(file.structural, 'FAIL', body);
      assert.ok(finding(file, 'ESTATE_SOURCE_UNDECLARED'), body);
    }
    const body = '## Estate\n\nSource: original work\n\nBased on interviews held in 2023 with the crew.';
    assert.equal(checkText(work(type, 'en', body)).structural, 'PASS');
  }
});

const panelShortProse = 'Der Wärter löscht eine Lampe nach der anderen und fragt sie nicht, worauf sie';
const panelSourceCases = [
  ['RD4c', 'de', 'Dr Bahnhof isch scho dunkel, wo d Marta ihre Koffer näbe s Bänkli stellt. Uf dr Tafele staht immer no dr gliich Zug, obwohl er scho vor ere Stund hätt sölle fahre. Si glaubt nümme dra, aber si hocket glich ab, will dr Wäg hei länger isch als s Warte.', 'PASS'],
  ['RD5c', 'de', 'Da Bahnhof is scho finsta, wia d Marta ihran Koffa nebm d Bank hinstoit. Auf da Tafi steht oiwei no da söibe Zug, obwoi a scho vor ana Stund hätt foahrn soin. Sie glaabt nimma dro, owa sie hockt se trotzdem hi, wei da Weg hoam länga is ois wia des Wartn.', 'PASS'],
  ['SH2', 'de', panelShortProse, 'UNKNOWN', 'DETECT_TOO_SHORT'],
  ['SH5', 'en', panelShortProse, 'UNKNOWN', 'DETECT_TOO_SHORT'],
  ['SH9', 'de', 'Winter, Arm, Hand, Finger, Butter, Wind, Name, Land, Sand, Gold, Ring, Bus, Hotel, Radio, Person, Problem, Moment, Start', 'UNKNOWN', 'DETECT_AMBIGUOUS'],
];

for (const [id, language, prose, detection, code] of panelSourceCases) {
  test('Estate Source line leaves Preview Panel case ' + id + ' unchanged', () => {
    const body = '## Arc\n\n' + prose;
    const expected = checkText(doc(language, body), { details: true });
    const linked = '\n\n## Estate\n\nSource: [The Quiet Keeper of the Gate and the Village by the River](book.md#origin)';
    for (const estate of [originalEstate, linked]) {
      const actual = checkText(work('play', language, body + estate), {
        details: true,
        resolveSourcebook: () => '## Origin\n\nLanguage: en; Edition: 1857.',
      });
      assert.equal(actual.structural, 'PASS');
      assert.equal(actual.detection, detection);
      assert.deepEqual(actual.passages.map(({ verdict, detected, margin }) => [verdict, detected, margin]),
        expected.passages.map(({ verdict, detected, margin }) => [verdict, detected, margin]));
      assert.deepEqual(actual.findings.map(({ code, message }) => [code, message]),
        expected.findings.map(({ code, message }) => [code, message]));
      if (code) assert.ok(finding(actual, code));
      if (code === 'DETECT_TOO_SHORT') assert.match(finding(actual, code).message, /14 words/);
    }
  });
}

test('Source masking preserves surrounding prose and only applies in Estate', () => {
  const raw = work('play', 'de', '## Estate\n\n' + panelShortProse +
    '\nSource: original work\nnoch wartet.');
  assert.equal(checkText(raw).detection, 'PASS');
  const arc = doc('de', '## Arc\n\n' + panelShortProse + '\nSource: original work');
  assert.equal(finding(checkText(arc), 'DETECT_TOO_SHORT'), undefined);
});

test('Estate validates the linked Sourcebook Origin and reports the skipped run', (t) => {
  const dir = testDirectory(t);
  const play = join(dir, 'play.md');
  const sourcebook = join(dir, 'source book.md');
  writeFileSync(play, work('play', 'de', '## Estate\n\nSource: [Book](<source book.md#origin>)'));
  const inspect = (body) => {
    writeFileSync(sourcebook, body);
    const { code, json } = run(play);
    assert.equal(json.files.length, 1);
    return { code, file: json.files[0] };
  };
  const front = '---\nlore: 1\n---\n\n';
  const valid = front + '## Origin\n\nBand eins; Ausgabe: Berlin, 1857; Sprache: de.';
  const { code, file } = inspect(valid);
  assert.equal(code, 0);
  assert.match(finding(file, 'SOURCEBOOK_NOT_CHECKED').message, /check it in its own run/);
  assert.equal(finding(file, 'SOURCEBOOK_NOT_CHECKED').target, 'source book.md#origin');
  assert.equal(finding(file, 'LINK_NOT_CHECKED'), undefined);
  for (const body of [
    valid.replace('Origin', 'Restrictions'),
    valid.replace('lore: 1', 'lore: 2'),
    valid.replace('Sprache: de.', 'Sprache: de-DD.'),
    valid.replace('Sprache: de.', 'Sprache:'),
    ...['?', 'unknown.', 'unbekannt', 'ukendt!', 'TBD'].map((value) => valid.replace('Berlin, 1857', value)),
  ]) {
    const rejected = inspect(body);
    assert.equal(rejected.code, 1, body);
    assert.ok(finding(rejected.file, 'ESTATE_SOURCE_UNDECLARED'), body);
  }
});

test('round 19 accepts trailing Source punctuation on original and linked declarations', (t) => {
  const dir = testDirectory(t);
  const play = join(dir, 'play.md');
  writeFileSync(join(dir, 'book.md'), '---\nlore: 1\n---\n\n## Origin\n\nLanguage: de; Edition: 1857.');
  for (const value of ['original work.', '[Book](book.md#origin).', '[Book](book.md#origin)!']) {
    writeFileSync(play, work('play', 'en', '## Estate\n\nSource: ' + value));
    assert.equal(run(play).code, 0, value);
  }
  writeFileSync(play, work('play', 'en', '## Estate\n\nSource: [Book](book.md#origin). More text'));
  assert.equal(run(play).code, 1);
});

test('Origin recognizes three sets of labels and accepts undated as a case-insensitive word', () => {
  const raw = work('play', 'da', '## Estate\n\nSource: [Book](book.md#origin)');
  const issue = (fields) => finding(checkText(raw, {
    resolveSourcebook: () => '## Origin\n\n' + fields,
  }), 'ESTATE_SOURCE_UNDECLARED');
  for (const fields of [
    'Sprog: de; Udgave: Göttingen, 1857.',
    'Sprache: de; Ausgabe: undated!',
    'Language: en; Edition: Undated.',
    'Sprache: de; Ausgabe: undated, Göttingen',
    'Language: en; Edition: edition UNDATED',
    'Language: en; Edition: London, 1812',
  ]) assert.equal(issue(fields), undefined, fields);
  for (const edition of [
    'nicht bekannt', 'unbekannte Ausgabe', 'edition unknown', 'noch offen', 'k. A.',
    'ikke oplyst', 'folgt', 'x', '185', '18570', 'preundated', 'undatedness', 'undated_edition', 'éundated',
  ]) assert.match(issue('Language: en; Edition: ' + edition).message, /four-digit year or undated/, edition);
  for (const lang of ['und', 'zxx', 'mul', 'mis', 'UND-Latn']) {
    assert.match(issue('Language: ' + lang + '; Edition: 1857').message, /specific source language/, lang);
  }
});

test('round 19 Origin accepts several complete pairs under one Source line', () => {
  const raw = work('play', 'de', '## Estate\n\nSource: [Book](book.md#origin)');
  const issue = (fields) => finding(checkText(raw, {
    resolveSourcebook: () => '## Origin\n\n' + fields,
  }), 'ESTATE_SOURCE_UNDECLARED');
  const first = 'Sprache: de; Ausgabe: Berlin, 1857';
  const second = 'Edition: undated; Language: da';
  for (const fields of [
    '- ' + first + '\n- ' + second,
    '### First\n\n' + first + '\n\n### Second\n\n' + second,
    '- Sprache: de\n- Ausgabe: 1857\n- Language: da\n- Edition: undated',
  ]) assert.equal(issue(fields), undefined, fields);
  for (const fields of [
    first + '\n\nLanguage: da',
    first + '\n\nEdition: undated',
    'Language: de; Language: da; Edition: 1857',
    'Edition: 1857; Edition: undated; Language: de',
    '### First\n\nLanguage: de\n\n### Second\n\nEdition: 1857',
  ]) assert.ok(issue(fields), fields);
});

const name = (body) => checkText(work('play', 'de', '## Name\n\n' + body + originalEstate));

const sceneShopTitle = 'The Small Sign by the Door and the Quiet Question of Whether More Decoration Will Help the People Who Arrive Tonight';
test('front matter titles are excluded from detection', (t) => {
  const path = join(testDirectory(t), 'play.md');
  const raw = work('play', 'de', '## Name\n\nDas lesbare Schild\n\n## Arc\n\n' + DE + originalEstate)
    .replace('language: de', 'language: de\ntitles:\n  da: ' + sceneShopTitle);
  writeFileSync(path, raw);
  const { code, json } = run('--json', '--gate-detection', path);
  const [file] = json.files;
  assert.equal(file.structural, 'PASS');
  assert.equal(file.detection, 'PASS');
  assert.ok(file.findings.every(({ declared, line }) => declared === 'de' && line > 6));
  assert.equal(code, 0);
});

test('Name permits one billed-title paragraph on one line and refuses additional content', () => {
  for (const body of ['Hans, der Igel', 'Der Topf (1857)', '(Das) Ende', '(Not) Home', '(ein) Versuch',
    '(fr) Le Pot', '[fr] Le Pot', 'Der Topf (fr: Le Pot)', ...ordinaryParentheticals]) {
    assert.equal(name(body).structural, 'PASS', body);
  }
  for (const body of [
    'Der Topf\n\n- The Pot', 'Der Topf\n\nEin St?ck in drei Bildern', 'Der Topf\n\n### The Pot',
    '**Der Topf**\nEin St?ck in drei Bildern', 'Der Topf\n(en) The Pot', 'Der Topf  \nThe Pot',
  ]) {
    assert.ok(finding(name(body), 'NAME_TITLE_EXTRA'), body);
  }
  for (const body of [
    ...inlineTags.map((tag) => `(${tag}) Der Topf`),
    '**(en) The Pot**', '(en-US) The Pot',
    'Der Topf (en: The Pot)', '[en] The Pot', '[en-GB] The Pot', 'Der Topf (en-GB: The Pot)',
  ]) {
    const file = name(body);
    assert.equal(file.structural, 'FAIL', body);
    assert.ok(finding(file, 'NAME_TITLE_TAGGED'), body);
  }
});

test('titles validate every YAML key and value, including case-insensitive duplicates', () => {
  const document = (map, type = 'pattern') => work(type, 'de', '## Name\n\nDer Topf' + originalEstate)
    .replace('language: de', 'language: de\ntitles: ' + map);
  for (const map of [
    '{}', '[]', 'null', '{DE: Der Topf}', '{en: " "}', '{en: "[TBD]"}', '{en: 1984}',
    '{en: null}', '{12: The Pot}', '{en: The Pot, EN: The Kettle}',
    '{en: The Pot, deu: Der Topf}', '{de-x-khm1812: Der Topf}',
  ]) {
    const r = checkText(document(map));
    assert.equal(r.structural, 'FAIL', map);
    assert.ok(finding(r, 'TITLES_INVALID'), map);
  }
  assert.ok(finding(checkText(document('{en: The Pot}', 'piece')), 'TITLES_INVALID'));
  const r = checkText(document('{en: "The Pot (1857)", da: Gryden}'), { details: true });
  assert.equal(r.structural, 'PASS');
  assert.deepEqual(r.passages.filter(({ section }) => section === 'Name').map(({ declared, code }) => [declared, code]),
    [['de', 'DETECT_TOO_SHORT']]);
});

test('alternative titles must differ from the rendered billed title', () => {
  const raw = work('play', 'de', '## Name\n\n**Der Topf**' + originalEstate);
  const withTitles = (map) => raw.replace('language: de', 'language: de\ntitles: ' + map);
  const copied = checkText(withTitles('{en: Der Topf, da: " Der Topf "}'));
  assert.equal(copied.findings.filter(({ code }) => code === 'TITLES_INVALID').length, 2);
  assert.equal(checkText(raw).structural, 'PASS');
  assert.equal(checkText(withTitles('{en: The Pot, da: Gryden}')).structural, 'PASS');
});

test('titles and sections require specific languages, including for longer tags', () => {
  const raw = work('play', 'de', '## Name\n\nDer Topf\n\n## Arc\n\n' + DE + originalEstate);
  for (const tag of ['und', 'mul', 'zxx', 'mis', 'UND-Latn']) {
    const file = checkText(raw.replace('language: de', 'language: de\ntitles: {' + tag +
      ': The Pot}\nsections: {Arc: ' + tag + '}'), { details: true });
    assert.ok(finding(file, 'TITLES_INVALID'), tag);
    assert.ok(finding(file, 'SECTIONS_INVALID'), tag);
    assert.ok(file.passages.some(({ section, declared }) => section === 'Arc' && declared === 'de'), tag);
  }
});

test('section exceptions require a present architecture heading and a distinct valid tag', () => {
  const raw = doc('de', '## Stage\n\n' + DA + '\n\n## Invented\n\n' + DE);
  for (const map of ['{}', 'null', '[]', '{Stage: DE}', '{Stage: deu}', '{Stage: 12}', '{Cue: da}', '{Invented: da}']) {
    const r = checkText(raw.replace('language: de', 'language: de\nsections: ' + map));
    assert.equal(r.structural, 'FAIL', map);
    assert.ok(finding(r, 'SECTIONS_INVALID'), map);
  }
  const valid = raw.replace('language: de', 'language: de\nsections: {Stage: da}');
  assert.equal(checkText(valid).detection, 'PASS');
  assert.ok(finding(checkText(valid.replace('## Stage', '> ## Stage')), 'SECTIONS_INVALID'));
});

test('section tag validation compares full tags and permits regional and historical varieties', () => {
  for (const tag of ['de-DE', 'de-Latn', 'de-CH', 'de-x-khm1812']) {
    const raw = doc('de', '## Arc\n\n' + DE).replace('language: de', 'language: de\nsections: {Arc: ' + tag + '}');
    const file = checkText(raw, { registry: REG, details: true });
    assert.equal(file.structural, 'PASS', tag);
    assert.ok(file.passages.some(({ section, declared }) => section === 'Arc' && declared === tag), tag);
  }
});

test('a section entry applies to repeated headings and every occurrence splits spans', () => {
  const raw = doc('de', [
    '## Arc\n\n' + EN, '## Stakes\n\n' + DA, '## Cue\n\n' + EN, '## Stakes\n\n' + DA,
    '# Next act\n\n' + EN,
  ].join('\n\n')).replace('language: de', 'language: de\nsections: {Stakes: da}');
  const file = checkText(raw, { details: true });
  const bytes = Buffer.from(raw);
  const stakes = [...raw.matchAll(/^## Stakes$/gm)].map(({ index }) => ({
    start: Buffer.byteLength(raw.slice(0, index)),
    end: Buffer.byteLength(raw.slice(0, raw.indexOf('\n#', index))),
  }));
  const mismatches = file.findings.filter(({ code }) => code === 'DETECT_MISMATCH');
  assert.deepEqual(mismatches.map(({ section }) => section), ['Arc', 'Cue', 'Next act']);
  for (const { start, end } of stakes) {
    assert.ok(file.passages.some(({ span, declared, verdict }) =>
      span.start >= start && span.end <= end && declared === 'da' && verdict === 'match'));
    for (const { span, windows = [] } of mismatches) {
      for (const range of [span, ...windows.map(({ span }) => span)]) {
        assert.ok(range.end <= start || range.start >= end, bytes.subarray(range.start, range.end).toString());
      }
    }
  }
});

test('section language reaches subsections, resets at the next section and never inherits through links', (t) => {
  const dir = testDirectory(t);
  const play = join(dir, 'play.md');
  const plot = join(dir, 'plot.md');
  const piece = join(dir, 'piece.md');
  writeFileSync(play, work('play', 'de', [
    '## Name\n\nDer Topf', '## Stage\n\n' + DA, '### Entrance\n\n' + DA,
    '[Handlung](plot.md)', '## Stakes\n\n' + DE,
  ].join('\n\n') + originalEstate).replace('language: de', 'language: de\nsections: {Stage: da}'));
  writeFileSync(plot, '---\ntype: plot\nsections: {Cue: en}\n---\n\n## Stage\n\n' + DE +
    '\n\n## Cue\n\n' + EN + '\n\n[Stück](piece.md)');
  writeFileSync(piece, '---\ntype: piece\n---\n\n## Cue\n\n' + DE);
  const { code, json } = run('--json', '--gate-detection', play);
  assert.equal(code, 0);
  assert.deepEqual(json.files.map(({ language, detection }) => [language, detection]), Array(3).fill(['de', 'PASS']));
  const playReport = json.files.find(({ path }) => path === play);
  assert.equal(playReport.findings.find(({ section }) => section === 'Entrance').declared, 'da');
  writeFileSync(plot, '---\ntype: plot\nsections: {Stage: DE}\n---\n\n## Stage\n\n' + DE);
  assert.ok(finding(run(play).json.files.find(({ path }) => path === plot), 'SECTIONS_INVALID'));
});

test('raw body HTML fails structurally with its line', () => {
  for (const body of [
    'Text <span lang="de">kurz</span>', '<div lang="da">hej</div>', '</span>', '<br />',
    '## Stage <em>note</em>', '> <custom-element>example</custom-element>',
    '| <b>Heading</b> |\n| --- |\n| sample |', '<!-- note -->',
    '[<b>x</b>](x.png)', '![<b>x</b>](x.png)', '## Stage ![<b>x</b>](x.png)',
    '[<b>x</b>][id]\n\n[id]: x.png', '![<b>x</b>][id]\n\n[id]: x.png',
  ]) {
    const r = checkText(doc('en', body));
    assert.equal(r.structural, 'FAIL', body);
    assert.equal(finding(r, 'BODY_HTML')?.line, 5, body);
  }
  const literals = '<https://example.com> &lt;div&gt; \\<span> `<em>`';
  assert.equal(checkText(doc('en', literals)).structural, 'PASS');
});

test('Name requires a billed-title paragraph', () => {
  for (const body of ['', '- (en) The Pot', '### Der Topf', '---']) {
    const file = name(body);
    assert.equal(file.structural, 'FAIL', body);
    assert.equal(finding(file, 'NAME_TITLE_MISSING')?.line, 6, body);
  }
  const file = checkText(work('pattern', 'de', '## Estate\n\nSource: original work\n\n## Name'));
  assert.equal(file.structural, 'FAIL');
  assert.equal(finding(file, 'NAME_TITLE_MISSING')?.line, 10);
});


test('GFM address regressions emit JSON records for every input in one invocation', (t) => {
  const dir = testDirectory(t);
  const inputs = [
    '[siehe https://example.org/seite]',
    '[Kontakt: post@example.org]',
    'Fahrplan/www.example.org',
    'Der Topf',
  ];
  const paths = inputs.map((body, index) => {
    const path = join(dir, `play-${index}.md`);
    writeFileSync(path, work('play', 'de', '## Name\n\nDer Topf\n\n## Arc\n\n' + body + originalEstate));
    return path;
  });
  const { code, json } = run(...paths);
  assert.equal(code, 0);
  assert.deepEqual(json.files.map(({ path, structural }) => [path, structural]),
    paths.map((path) => [path, 'PASS']));
  for (const file of json.files) assert.equal(finding(file, 'INTERNAL_ERROR'), undefined);
});

test('a standalone element judges section exceptions with no inherited matrix language', (t) => {
  const path = join(testDirectory(t), 'persona.md');
  for (const [tag, expected, exit] of [['de', 'UNKNOWN', 0], ['en', 'FAIL', 1]]) {
    writeFileSync(path, ['---', 'type: persona', 'sections:', '  Shadow: ' + tag, '---', '', EN, '', '## Shadow', '', DE].join('\n'));
    const { code, json } = run('--json', '--gate-detection', path);
    const [file] = json.files;
    assert.equal(code, exit);
    assert.equal(file.language, null);
    assert.equal(file.detection, expected);
    assert.ok(finding(file, 'LANG_INHERIT_UNRESOLVED'));
    assert.deepEqual(file.findings.filter(({ span }) => span).map(({ declared, line }) => [declared, line]), Array(tag === 'de' ? 6 : 1).fill([tag, 11]));
  }
});

test('round 19 standalone Plot keeps a short section advisory under detection gating', (t) => {
  const path = join(testDirectory(t), 'plot.md');
  writeFileSync(path, '---\ntype: plot\nsections:\n  Stage: en\n---\n\n' + DE + '\n\n## Stage\n\nora et labora');
  const { code, json } = run('--gate-detection', path);
  assert.equal(code, 0);
  assert.equal(json.files[0].detection, 'UNKNOWN');
  assert.ok(finding(json.files[0], 'DETECT_TOO_SHORT'));
});

// ---------------------------------------------------------------------------
// Golden fixtures through the CLI
// ---------------------------------------------------------------------------
describe('Name and Estate structure', () => {
  const cases = [
    ['en-pass', []],
    ['de-pass', []],
    ['en-fail', ['NAME_TITLE_EXTRA', 'ESTATE_SOURCE_UNDECLARED']],
    ['de-fail', ['NAME_TITLE_EXTRA', 'ESTATE_SOURCE_UNDECLARED']],
    ['en-subtitle', ['NAME_TITLE_EXTRA']],
    ['de-subtitle', ['NAME_TITLE_EXTRA']],
    ['en-original', []],
    ['de-original', []],
    ['de-element', []],
  ];
  for (const [fixture, expected] of cases) {
    test(fixture, () => {
      const { code, json } = run('--json', FX(join('structure-round-14', fixture + '.md')));
      const [file] = json.files;
      assert.equal(code, expected.length ? 1 : 0);
      assert.deepEqual(codes(file).filter((code) => /^(NAME|ESTATE)_/.test(code)), expected);
    });
  }

  test('Patterns validate title and Sourcebook tags using the same private-use registry', () => {
    const raw = readFileSync(FX(join('structure-round-14', 'en-pass.md')), 'utf8')
      .replace('type: play', 'type: pattern');
    const resolveSourcebook = () => '## Origin\n\nLanguage: de-x-khm1812; Edition: Berlin, 1817.';
    const invalid = checkText(raw.replace('de-CH:', 'deu:'), { resolveSourcebook });
    assert.deepEqual(invalid.findings.filter((f) => /^(TITLES_INVALID|ESTATE_)/.test(f.code)).map(({ line }) => line), [5, 15]);
    assert.equal(checkText(raw, { registry: REG, resolveSourcebook }).structural, 'PASS');
  });
});

const GOLDEN = [
  // [fixture, language, structural, detection, required codes, {code: line}]
  ['en-pass.md', 'en', 'PASS', 'UNKNOWN', ['DETECT_AMBIGUOUS'], { DETECT_AMBIGUOUS: 8 }],
  ['de-pass.md', 'de', 'PASS', 'PASS', [], {}],
  ['da-pass.md', 'da', 'PASS', 'PASS', [], {}],
  ['section-quotes.md', 'en', 'PASS', 'PASS', [], {}],
  ['unmarked-switch.md', 'en', 'PASS', 'FAIL', ['DETECT_AMBIGUOUS', 'DETECT_MISMATCH'], { DETECT_MISMATCH: 8 }],
  ['section-mismatch.md', 'en', 'PASS', 'FAIL', ['DETECT_MISMATCH'], { DETECT_MISMATCH: 12 }],
  ['missing-language.md', null, 'FAIL', 'UNKNOWN', ['LANG_MISSING'], {}],
  ['no-front-matter.md', null, 'FAIL', 'UNKNOWN', ['LANG_MISSING'], {}],
  ['invalid-deu.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['invalid-malformed.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['variant-de-1901.md', 'de-1901', 'PASS', 'PASS', [], {}],
  ['variant-de-1996.md', 'de-1996', 'PASS', 'PASS', [], {}],
  ['variant-wrong-prefix.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], {}],
  ['private-base-mismatch.md', 'en-x-khm1812', 'FAIL', 'UNKNOWN', ['PRIVATE_USE_UNREGISTERED'], { PRIVATE_USE_UNREGISTERED: 3 }],
  ['sections-invalid.md', 'en', 'FAIL', 'PASS', ['SECTIONS_INVALID'], {}],
  ['short-only.md', 'en', 'PASS', 'PASS', [], {}],
  ['no-prose.md', 'da', 'PASS', 'PASS', [], {}],
  ['unsupported-fr.md', 'fr', 'PASS', 'UNKNOWN', ['DETECT_UNSUPPORTED'], { DETECT_UNSUPPORTED: 6 }],
  ['unsupported-section.md', 'en', 'PASS', 'PASS', ['DETECT_UNSUPPORTED'], { DETECT_UNSUPPORTED: 12 }],
  ['ambiguous.md', 'da', 'PASS', 'PASS', [], {}],
  ['ambiguous-old.md', 'da', 'PASS', 'FAIL', ['DETECT_AMBIGUOUS', 'DETECT_MISMATCH'], { DETECT_AMBIGUOUS: 6, DETECT_MISMATCH: 6 }],
  ['floor-14-words.md', 'en', 'PASS', 'UNKNOWN', ['DETECT_TOO_SHORT'], {}],
  ['private-too-long.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['historical-khm1812.md', 'de-x-khm1812', 'PASS', null, [], {}],
  ['historical-de-1812.md', 'de', 'PASS', null, [], {}],
  ['historical-section.md', 'en', 'PASS', null, [], {}],
];

describe('golden fixtures (with registry)', () => {
  for (const [name, language, structural, detection, required, lines] of GOLDEN) {
    test(name, () => {
      const { code, json } = run('--registry', REGISTRY, FX(name));
      const f = json.files[0];
      assert.equal(f.language, language);
      assert.equal(f.structural, structural);
      if (detection) assert.equal(f.detection, detection);
      for (const c of required) assert.ok(codes(f).includes(c), `${name} should report ${c}; got ${codes(f)}`);
      for (const [c, line] of Object.entries(lines)) assert.equal(finding(f, c).line, line, `${c} line`);
      assert.equal(code, structural === 'FAIL' ? 1 : 0, 'exit code without --gate-detection');
    });
  }
});

test('historical German (1812) never FAILs, declared de or de-x-khm1812', () => {
  for (const name of ['historical-de-1812.md', 'historical-khm1812.md', 'historical-section.md']) {
    const f = run('--registry', REGISTRY, '--gate-detection', FX(name)).json.files[0];
    assert.notEqual(f.detection, 'FAIL', name);
    assert.ok(!codes(f).includes('DETECT_MISMATCH'), name);
  }
});

test('floor: 15 words is judged, 14 is too short', () => {
  const f15 = run(FX('floor-15-words.md')).json.files[0];
  assert.ok(!codes(f15).includes('DETECT_TOO_SHORT'));
  const f14 = run(FX('floor-14-words.md')).json.files[0];
  assert.ok(codes(f14).includes('DETECT_TOO_SHORT'));
});

// ---------------------------------------------------------------------------
// Exit codes and interface
// ---------------------------------------------------------------------------
describe('exit codes', () => {
  test('detection FAIL is advisory without --gate-detection', () => {
    assert.equal(run(FX('unmarked-switch.md')).code, 0);
  });
  test('detection FAIL exits 1 with --gate-detection', () => {
    assert.equal(run('--gate-detection', FX('unmarked-switch.md')).code, 1);
  });
  test('--gate-detection gives UNKNOWN its own exit code', () => {
    assert.equal(run('--gate-detection', FX('en-pass.md')).code, 2);
  });
  test('structural FAIL exits 1 even if other files pass', () => {
    const r = run(FX('en-pass.md'), FX('invalid-deu.md'));
    assert.equal(r.code, 1);
    assert.equal(r.json.files.length, 2);
    assert.deepEqual(r.json.files.map((f) => f.path), [FX('en-pass.md'), FX('invalid-deu.md')]);
  });
  test('private-use tag without a registry is unregistered', () => {
    const r = run(FX('historical-khm1812.md'));
    assert.equal(r.code, 1);
    assert.ok(codes(r.json.files[0]).includes('PRIVATE_USE_UNREGISTERED'));
  });
  test('unreadable file exits 2 (and wins over 1)', () => {
    const r = run(FX('invalid-deu.md'), FX('does-not-exist.md'));
    assert.equal(r.code, 2);
    assert.equal(r.json.files.length, 2);
  });
  test('a directory is unreadable', () => {
    assert.equal(run(join(ROOT, 'fixtures')).code, 2);
  });
  test('usage errors exit 2', () => {
    assert.equal(run().code, 2);
    assert.equal(run('--gate-detection').code, 2);
    assert.equal(run('--registry').code, 2);
    assert.equal(run('--bogus', FX('en-pass.md')).code, 2);
    assert.equal(run('--registry', FX('missing.json'), FX('en-pass.md')).code, 2);
    assert.equal(run('--registry', FX('en-pass.md'), FX('en-pass.md')).code, 2, 'registry that is not JSON');
  });
  test('malformed registry entries are a usage error', (t) => {
    const dir = testDirectory(t);
    const bad = join(dir, 'reg.json');
    writeFileSync(bad, JSON.stringify({ subtag: 'khm1812' }));
    assert.equal(run('--registry', bad, FX('en-pass.md')).code, 2);
    writeFileSync(bad, JSON.stringify([{ subtag: 'khm1812', base: 'de' }]));
    assert.equal(run('--registry', bad, FX('en-pass.md')).code, 2);
    writeFileSync(bad, JSON.stringify([{ subtag: 'grimm1812', meaning: 'm', base: 'de', owner: 'o' }]));
    assert.equal(run('--registry', bad, FX('en-pass.md')).code, 2, 'registry subtag over 8 characters');
  });
  test('output shape', () => {
    const r = run('--registry', REGISTRY, FX('section-quotes.md'));
    const f = r.json.files[0];
    assert.deepEqual(Object.keys(r.json), ['files']);
    assert.deepEqual(Object.keys(f).sort(), ['detection', 'findings', 'language', 'path', 'structural']);
    for (const x of f.findings) {
      const schema = ['DETECT_UNSUPPORTED', 'DETECT_TOO_SHORT', 'DETECT_AMBIGUOUS'].includes(x.code)
        ? ['code', 'declared_top', 'line', 'message']
        : ['code', 'line', 'message'];
      assert.deepEqual(Object.keys(x).sort(), schema);
      assert.ok(x.line === null || (Number.isInteger(x.line) && x.line >= 1));
      assert.equal(typeof x.message, 'string');
    }
  });
});

// ---------------------------------------------------------------------------
// S2: tags
// ---------------------------------------------------------------------------
describe('S2 tag well-formedness', () => {
  const ok = ['en', 'de', 'da', 'EN', 'de-DE', 'de-CH-1901', 'de-1901', 'de-1996', 'en-GB', 'zh-Hant-TW', 'es-419', 'i-default', 'de-u-co-phonebk', 'de-t-en', 'fr', 'sv'];
  const bad = ['deu', 'ger', 'eng', 'dan', 'en_GB', 'e', 'en-', '-en', 'en--GB', 'de-1902', 'en-1901', 'da-1996', 'de-1901-1901', 'en-a', 'en-x', 'toolongtag', '', 'de DE', 'ä',
    'de-DD', 'iw', 'ja-Latn-hepburn-heploc', 'en-GB-oed', 'i-klingon', 'de-a-foo', 'de-1901-1996', 'de-1996-1901'];
  for (const t of ok) test(`well-formed: ${t || '(empty)'}`, () => assert.ok(parseTag(t).ok, parseTag(t).error));
  for (const t of bad) test(`invalid: ${t || '(empty)'}`, () => assert.ok(!parseTag(t).ok));
  test('front matter value that is not a string is invalid', () => {
    assert.ok(codes(checkText('---\nlanguage: 1901\n---\n')).includes('LANG_INVALID'));
    assert.ok(codes(checkText('---\nlanguage: [de]\n---\n')).includes('LANG_INVALID'));
  });
  test('empty language: is missing', () => {
    assert.ok(codes(checkText('---\nlanguage:\n---\n')).includes('LANG_MISSING'));
    assert.ok(codes(checkText('---\nlanguage: ""\n---\n')).includes('LANG_MISSING'));
  });
  test('quoted and commented values are read', () => {
    assert.equal(checkText(`---\nlanguage: "de" # German\n---\n\n${DE}`).structural, 'PASS');
  });
  test('unclosed front matter is missing', () => {
    assert.ok(codes(checkText(`---\nlanguage: en\n\n${EN}`)).includes('LANG_MISSING'));
  });
});

// ---------------------------------------------------------------------------
// S3 and S4
// ---------------------------------------------------------------------------
describe('S3 private use and clean Markdown', () => {
  test('registered private use with matching base passes', () => {
    assert.equal(checkText(doc('de-x-khm1812', DE), { registry: REG }).structural, 'PASS');
  });
  test('registry subtag may be written with x- prefix', () => {
    const reg = loadRegistry([{ subtag: 'x-khm1812', meaning: 'm', base: 'de', owner: 'o' }]);
    assert.equal(checkText(doc('de-x-khm1812', DE), { registry: reg }).structural, 'PASS');
  });
  test('private-use subtags are 1–8 alphanumerics (BCP 47)', () => {
    for (const t of ['de-x-a', 'de-x-khm1812', 'de-x-12345678', 'x-abcdefgh']) assert.ok(parseTag(t).ok, t);
    for (const t of ['de-x-grimm1812', 'de-x-123456789', 'x-abcdefghi', 'de-x-ok-toolong99']) assert.ok(!parseTag(t).ok, t);
  });
  test('a 9-character private-use subtag is LANG_INVALID in language and sections', () => {
    const reg9 = [{ subtag: 'khm1812', meaning: 'm', base: 'de', owner: 'o' }];
    assert.ok(codes(checkText(doc('de-x-grimm1812', DE), { registry: loadRegistry(reg9) })).includes('LANG_INVALID'));
    const r = checkText(doc('en', '## Stage\n\n' + DE).replace('language: en', 'language: en\nsections:\n  Stage: de-x-grimm1812'), { registry: REG });
    assert.ok(codes(r).includes('SECTIONS_INVALID'));
  });
  test('registry rejects a subtag over 8 characters', () => {
    assert.throws(() => loadRegistry([{ subtag: 'grimm1812', meaning: 'm', base: 'de', owner: 'o' }]), /1–8/);
  });
  test('every private-use subtag must be registered', () => {
    const r = checkText(doc('de-x-khm1812-stage', DE), { registry: REG });
    assert.ok(codes(r).includes('PRIVATE_USE_UNREGISTERED'));
  });
  test('private use is judged by its base language', () => {
    assert.equal(checkText(doc('de-x-khm1812', DE), { registry: REG }).detection, 'PASS');
    assert.equal(checkText(doc('de-x-khm1812', EN), { registry: REG }).detection, 'FAIL');
  });
  test('HTML examples inside code are allowed', () => {
    const r = checkText(doc('en', `${EN}\n\n\`<span lang="deu">x</span>\`\n\n\`\`\`html\n<div lang="12">\n\`\`\``));
    assert.equal(r.structural, 'PASS');
  });
});

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------
describe('detection segments', () => {
  test('never a silent PASS: headings only', () => {
    const r = checkText(doc('en', '# A heading that is long enough to be judged if it were prose at all, which it is not'));
    assert.equal(r.detection, 'UNKNOWN');
    assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'));
  });
  test('headings are never judged, even in another language', () => {
    const r = checkText(doc('da', `# ${EN}\n\n${DA}\n\nSetext heading in English that is long enough to be judged as prose if it counted\n===`));
    assert.equal(r.detection, 'PASS');
  });
  test('fenced, tilde, indented and inline code are not judged', () => {
    const body = `${DA}\n\n\`\`\`\n${DE}\n\`\`\`\n\n~~~~\n${EN}\n~~~~\n\n    ${DE}\n\n${DA} \`${DE}\``;
    const r = checkText(doc('da', body));
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
  test('unclosed fence swallows the rest', () => {
    const r = checkText(doc('da', `${DA}\n\n\`\`\`\n${DE}`));
    assert.equal(r.detection, 'PASS');
  });
  test('link URLs are excluded and link text is judged', () => {
    const url = 'https://example.org/der-schleusenwaerter-schrieb-die-zahl-neben-die-angabe-vom-vortag-in-das-buch';
    const r = checkText(doc('da', `${DA} [her](${url}) <${url}>`));
    assert.equal(r.detection, 'PASS');
  });
  test('table headers and short cells contribute to a shared window', () => {
    const words = EN.split(' ');
    const rows = [words.slice(0, 5), words.slice(5, 10), words.slice(10, 20)];
    const body = ['| ' + rows[0].join(' ') + ' |', '| --- |',
      '| [' + rows[1].join(' ') + '](role.md) |', '| ' + rows[2].join(' ') + ' |'].join('\n');
    const raw = doc('de', body);
    const r = checkText(raw);
    assert.equal(r.detection, 'FAIL');
    assert.deepEqual(codes(r), ['DETECT_MISMATCH']);
    const { span, line } = r.findings[0];
    assert.equal(line, 5);
    assert.equal(Buffer.from(raw).subarray(span.start, span.end).toString(),
      body.slice(2, body.lastIndexOf(' |')));
  });
  test('an unmarked switch inside a blockquote or list is a mismatch', () => {
    for (const body of [`> ${DE}`, `- ${DE}`, `1. ${DE}`]) {
      const r = checkText(doc('en', `${EN}\n\n${body}`));
      assert.equal(r.detection, 'FAIL', body);
      assert.equal(finding(r, 'DETECT_MISMATCH').line, 5);
    }
  });
  test('short dialogue lines reach the floor together', () => {
    const lines = EN.split(' ').slice(0, 15).reduce((rows, word, index) => {
      if (index % 5 === 0) rows.push([]);
      rows.at(-1).push(word);
      return rows;
    }, []);
    const trace = [];
    const r = checkText(doc('en', lines.map((row) => row.join(' ')).join('\n\n')), { trace });
    assert.equal(r.detection, 'PASS');
    assert.deepEqual(trace.map(({ words }) => words), [15]);
  });
  test('the short-stream floor is measured in words', () => {
    const trace = [];
    checkText(doc('en', 'a I a I a I a I a I a I a I a'), { trace });
    assert.deepEqual(trace.map(({ words }) => words), [15]);
  });
  test('unsupported declared language is not judged', () => {
    const r = checkText(doc('sv', 'God morgon, jag har väntat här sedan midnatt och undrar om ni kan öppna slussen innan solen går upp över kullarna.'));
    assert.ok(codes(r).includes('DETECT_UNSUPPORTED'));
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('detection does not run when the file tag is unusable', () => {
    const r = checkText(doc('deu', DE));
    assert.equal(r.detection, 'UNKNOWN');
    assert.ok(!codes(r).some((c) => c.startsWith('DETECT_')));
  });
  test('CRLF and BOM', () => {
    const r = checkText('\uFEFF' + doc('de', `${EN}\n\n${DE}`).replace(/\n/g, '\r\n'));
    assert.equal(r.language, 'de');
    assert.equal(r.detection, 'FAIL');
    assert.equal(r.findings.find((f) => f.code === 'DETECT_MISMATCH').line, 5);
  });
  test('Danish in a de file with a few 1812 spellings still mismatches', () => {
    const r = checkText(doc('de', `${DA} seyn Thür`));
    assert.equal(r.detection, 'FAIL');
  });
  test('English in a de file with two 1812 spellings is a mismatch (no historical exception)', () => {
    const r = checkText(doc('de', `${EN} seyn Thür`));
    assert.equal(r.detection, 'FAIL');
    assert.ok(codes(r).includes('DETECT_MISMATCH'));
    assert.ok(!codes(r).includes('DETECT_AMBIGUOUS'));
  });
});

// ---------------------------------------------------------------------------
// Breaker round 1 (fixtures/breaker-r1), as reproduced by the referee
// ---------------------------------------------------------------------------
describe('breaker-r1', () => {
  const BR = (n) => FX(join('breaker-r1', n));
  const one = (...args) => { const r = run(...args); return { code: r.code, f: r.json.files[0] }; };

  test('case 2: Grethel and Roth do not exempt an English window', () => {
    const raw = readFileSync(FX(join('breaker-r1', 'case2.md')), 'utf8');
    const english = raw.trim().split(/\r?\n\r?\n/).at(-1);
    const r = checkText(doc('de', english));
    assert.equal(r.detection, 'FAIL');
    assert.equal(finding(r, 'DETECT_MISMATCH').detected, 'en');
  });

  test('case 3: "- text" then "---" at column 0 is a list paragraph and a thematic break, judged', () => {
    const { f } = one(BR('case3.md'));
    assert.ok(!codes(f).includes('NO_JUDGEABLE_PROSE'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 4);
  });
  test('case 3 control: an indented underline inside the list item is still a setext heading', () => {
    const r = checkText(doc('en', `- ${DE}\n  ---`));
    assert.equal(r.detection, 'UNKNOWN');
    assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'));
  });
  test('case 5: link URLs, with parentheses and underscores, are never judged', () => {
    const { f } = one(BR('case5.md'));
    assert.ok(!codes(f).includes('DETECT_MISMATCH'));
    assert.notEqual(f.detection, 'FAIL');
    const r = checkText(doc('de', `${DE} [Quelle](./a/the_full_english_stage_directions_(v1)/with_all_detailed_editorial_notes_and_commentary_for_modern_readers.md "Titel")`));
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
  test('case 6: an indented ~~~ inside a ~~~ fence does not close it', () => {
    const { f } = one(BR('case6.md'));
    assert.ok(!codes(f).includes('DETECT_AMBIGUOUS'));
    assert.ok(!codes(f).includes('DETECT_MISMATCH'));
    assert.equal(f.detection, 'UNKNOWN');
    assert.ok(codes(f).includes('NO_JUDGEABLE_PROSE'));
  });
  test('case 7: "- # Heading" is a heading in a list item and is excluded', () => {
    const { f } = one(BR('case7.md'));
    assert.ok(!codes(f).some((c) => c === 'DETECT_AMBIGUOUS' || c === 'DETECT_MISMATCH'));
    assert.equal(f.detection, 'UNKNOWN');
    assert.ok(codes(f).includes('NO_JUDGEABLE_PROSE'));
  });
  test('case 8: a nested quote contributes to a window across both paragraphs', () => {
    const { f } = one(BR('case8.md'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 4);
  });
  test('case 9: a subtag listed for several bases is valid when one base matches', () => {
    const { code, f } = one('--registry', BR('reg9.json'), BR('case9.md'));
    assert.equal(f.language, 'de-x-verse');
    assert.equal(f.structural, 'PASS');
    assert.ok(!codes(f).includes('PRIVATE_USE_UNREGISTERED'));
    assert.equal(f.detection, 'PASS');
    assert.equal(code, 0);
    const reg = loadRegistry(JSON.parse('[{"subtag":"verse","meaning":"m","base":"en","owner":"o"},{"subtag":"verse","meaning":"m","base":"de","owner":"o"}]'));
    assert.ok(codes(checkText(doc('da-x-verse', DA), { registry: reg })).includes('PRIVATE_USE_UNREGISTERED'));
  });
});

// ---------------------------------------------------------------------------
// Breaker round 2 (fixtures/breaker-r2). Each case is checked as given and with the English
// lead paragraph (line 5) blanked, and asserts whether the German paragraph reached the engine.
// ---------------------------------------------------------------------------
describe('breaker-r2', () => {
  const read = (n) => readFileSync(FX(join('breaker-r2', n)), 'utf8');
  const noLead = (raw) => raw.replace(/\r\n?/g, '\n').split('\n').map((l, i) => (i === 4 ? '' : l)).join('\n');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const germanJudged = (name, line) => {
    const raw = read(name);
    const withoutLead = judge(noLead(raw));
    assert.deepEqual(withoutLead.judged, [line]);
    assert.equal(withoutLead.r.detection, 'FAIL');
    assert.equal(finding(withoutLead.r, 'DETECT_MISMATCH').line, line);
    const { r } = judge(raw);
    const german = Buffer.from(raw).indexOf(Buffer.from(raw.split(/\r?\n/)[line - 1].trim()));
    assert.ok(r.findings.some(({ span }) => span?.start < german && span.end > german));
  };

  test('case 1: "> ```" inside an open fence is code and does not close it', () => germanJudged('case1.md', 11));
  test('case 3: a code span containing "<!--" and a backtick does not open a comment', () => germanJudged('case3.md', 7));
  test('case 4: "x <a + b." is not a tag and does not swallow the next paragraph', () => germanJudged('case4.md', 7));
  test('case 5: an ATX heading ends the list, so the 4-space block after it is indented code', () => {
    for (const [label, raw] of [['as given', read('case5.md')], ['lead removed', noLead(read('case5.md'))]]) {
      const { r, judged } = judge(raw);
      assert.ok(!judged.includes(9), `${label}: line 9 is code and never judged`);
      assert.ok(!codes(r).includes('DETECT_MISMATCH'), label);
      assert.notEqual(r.detection, 'FAIL', label);
    }
    assert.ok(codes(judge(noLead(read('case5.md'))).r).includes('NO_JUDGEABLE_PROSE'));
  });
  test('an unclosed inline comment opener remains literal Markdown', () => {
    const result = checkText(doc('en', EN + ' <!-- note\n\n' + DE));
    assert.equal(result.structural, 'PASS');
    assert.equal(result.detection, 'FAIL');
  });
  test('controls: list content keeps indented text in the item; a lazy line continues a quote paragraph', () => {
    const r = judge(doc('en', `- ${EN}\n\n    ${DE}`));
    assert.equal(r.r.detection, 'FAIL', 'a 4-space paragraph inside a list item is prose');
    const q = judge(doc('en', `> ${EN}\n${EN}`));
    assert.deepEqual([...new Set(q.judged)], [5, 6]);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 3 (fixtures/breaker-r3): block parser edge cases. Each asserts the exact
// window start lines that reached the engine and the line of each finding.
// ---------------------------------------------------------------------------
describe('breaker-r3', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r3', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const lines = (r, code) => r.findings.filter((f) => f.code === code).map((f) => f.line);

  test('case 1: "[Scene 1]: The narrator enters…" is not a link reference definition; it is a judged paragraph', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [4, 4, 4, 4, 6]);
    assert.equal(r.detection, 'FAIL');
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [4]);
  });
  test('case 1 controls: real definitions (with and without title, <dest>) stay excluded', () => {
    for (const def of ['[a]: http://x.org', '[a]: <a b> "Title words here"', "[A b]: /u 'T'", '[a]:/u (t)']) {
      const trace = [];
      checkText(doc('de', `${DE}\n\n${def}`), { trace });
      assert.deepEqual(trace.map((t) => t.line), Array(6).fill(5), def);
    }
  });
  test('case 2: "2. # Heading" after "1. Punkt." is a new list item holding a heading, never judged', () => {
    const { r, judged } = judge('case2.md');
    assert.deepEqual(judged, []);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.deepEqual(lines(r, 'DETECT_TOO_SHORT'), [4]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 2 control: "2." still does not interrupt a top-level paragraph (lazy text stays prose)', () => {
    const trace = [];
    const r = checkText(doc('de', `${DE}\n2. ${EN}`), { trace });
    assert.deepEqual([...new Set(trace.map((t) => t.line))], [5, 6]);
    assert.ok(!codes(r).includes('DETECT_TOO_SHORT'));
  });
  test('case 3: link text wrapped across a soft break is still a link; its URL is never judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, [4, 4]);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.deepEqual(lines(r, 'DETECT_TOO_SHORT'), []);
    assert.equal(r.detection, 'PASS');
  });
});

// ---------------------------------------------------------------------------
// Breaker round 4 (fixtures/breaker-r4): fixed by moving block and inline classification to a
// pinned CommonMark + GFM parser. Each asserts the exact window start lines that reached the engine.
// ---------------------------------------------------------------------------
describe('breaker-r4', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r4', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const lines = (r, code) => r.findings.filter((f) => f.code === code).map((f) => f.line);

  test('case 1: a delimiter row with a different column count is not a table; the paragraph is judged', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [5, 5, 5, 5, 5]);
    assert.deepEqual(lines(r, 'DETECT_AMBIGUOUS'), [5]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [5]);
    assert.equal(r.detection, 'FAIL');
  });
  test('case 2: an empty list item ends at the blank line, so the 4-space block is indented code', () => {
    const { r, judged } = judge('case2.md');
    assert.deepEqual(judged, [5]);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.equal(r.detection, 'PASS');
  });
  test('case 3: neither URL of an image inside a link is judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, [5]);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.equal(r.detection, 'PASS');
  });
  test('case 4: a link reference definition split over two lines is a definition; the paragraph starts at line 7', () => {
    const { r, judged } = judge('case4.md');
    assert.deepEqual(judged, [7]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [7]);
    assert.equal(r.detection, 'FAIL');
  });
});

// ---------------------------------------------------------------------------
// Breaker round 5 (fixtures/breaker-r5): glue code that re-scanned strings instead of using the
// parsers' own values and positions.
// ---------------------------------------------------------------------------
describe('breaker-r5', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r5', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const lines = (r, code) => r.findings.filter((f) => f.code === code).map((f) => f.line);

  test('case 2: image alt text with "[" in inline code is still judged', () => {
    const { r, judged } = judge('case2.md');
    assert.deepEqual(judged, [5, 5, 5, 5]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [5]);
    assert.equal(r.detection, 'FAIL');
  });
  test('case 4: "language:" inside a multi-line quoted string is not a key; key line from YAML positions', () => {
    // As written, the pinned yaml parser rejects the fixture: YAML 1.2 requires a quoted scalar's
    // continuation lines to be indented under a block-mapping key. The finding points at its error.
    const asWritten = checkText(readFileSync(FX(join('breaker-r5', 'case4.md')), 'utf8'));
    assert.deepEqual(asWritten.findings.map((f) => [f.code, f.line]), [['LANG_MISSING', 2]]);
    // Indented, it is valid YAML: the real key at line 4 is the one judged.
    const r = checkText('---\nnotes: "See\n  language: en"\nlanguage: deu\n---\n');
    assert.deepEqual(r.findings.map((f) => [f.code, f.line]), [['LANG_INVALID', 4]]);
    assert.equal(r.language, null);
    // A key with no value keeps its own line.
    assert.deepEqual(checkText('---\ntitle: x\nlanguage:\n---\n').findings.map((f) => [f.code, f.line]), [['LANG_MISSING', 3]]);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 6 (fixtures/breaker-r6), referee round 8.
// ---------------------------------------------------------------------------
describe('breaker-r6', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r6', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 1: astral characters in image alt text do not shift later text (UTF-16 throughout)', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [11, 11, 11, 11, 11]);
    assert.deepEqual(pairs(r), []);
    assert.equal(r.detection, 'PASS');
  });
  test('case 1 controls: astral alt in a reference image', () => {
    for (const img of [`![${'🎭'.repeat(100)}][r]\n\n[r]: a.png`, `![${'🎭'.repeat(100)}]\n\n[${'🎭'.repeat(100)}]: a.png`, `> ![${'🎭'.repeat(50)}\n> ${'🎭'.repeat(50)}](a.png)`]) {
      const r = checkText(doc('en', EN + '\n\n' + img));
      assert.equal(r.detection, 'PASS', img.slice(0, 20));
      assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    }
  });
  test('case 3: inline code inside image alt text is never judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, [5, 5]);
    assert.deepEqual(pairs(r), []);
    assert.equal(r.detection, 'PASS');
  });
  test('case 3 controls: alt prose around code, in reference images and in emphasis is still judged', () => {
    for (const img of [`![\`x\` ${EN}](a.png)`, `![${EN} \`y\`][r]\n\n[r]: a.png`, `![*${EN}*](a.png "Title")`, `[![${EN}](a.png)](https://x.org)`]) {
      const r = checkText(doc('de', `${DE}\n\n${img}`));
      assert.deepEqual(r.findings.filter((f) => f.code === 'DETECT_MISMATCH').map((f) => f.line), [5], img.slice(0, 20));
    }
  });
  test('case 4: modern Danish with "brod" and "Grethel" in a de file is a mismatch (1812 guard removed)', () => {
    const { r, judged } = judge('case4.md');
    assert.deepEqual([...new Set(judged)], [5, 7]);
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 5]]);
    assert.equal(r.detection, 'FAIL');
  });
  test('case 4 regression: every 1812 fixture is PASS or UNKNOWN, never FAIL, with and without the registry', () => {
    for (const name of ['historical-de-1812.md', 'historical-khm1812.md', 'historical-section.md']) {
      for (const registry of [REG, []]) {
        const r = checkText(readFileSync(FX(name), 'utf8'), { registry });
        assert.notEqual(r.detection, 'FAIL', name);
        assert.ok(!codes(r).includes('DETECT_MISMATCH'), name);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Breaker round 7 covers image labels and character references.
// ---------------------------------------------------------------------------
describe('breaker-r7', () => {
  const read = (n) => readFileSync(FX(join('breaker-r7', n)), 'utf8');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 2: inline code in image alt text is excluded even when the alt text holds a link', () => {
    const { r, judged } = judge(read('case2.md'));
    assert.deepEqual(judged, []);
    assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'));
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 2 control: alt prose around a link (and the link text) is still judged', () => {
    const r = checkText(doc('de', `${DE}\n\n![${EN} [x](/y)](a.png)`));
    assert.deepEqual(r.findings.filter((f) => f.code === 'DETECT_MISMATCH').map((f) => f.line), [5]);
  });
  test('case 5: named entities are decoded before words are counted', () => {
    const { r, judged } = judge(read('case5.md'));
    assert.deepEqual(judged, []);
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 5], ['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
});

// ---------------------------------------------------------------------------
// Breaker round 8 (fixtures/breaker-r8), referee round 10.
// ---------------------------------------------------------------------------
describe('breaker-r8', () => {
  const read = (n) => readFileSync(FX(join('breaker-r8', n)), 'utf8');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 2: &NewLine; does not move text onto an earlier line', () => {
    const { r, judged } = judge(read('case2.md'));
    assert.deepEqual(judged, [6]);
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 6]]);
  });
  test('case 2 controls: &#10; and &#x0A; in a paragraph keep the text on its own line', () => {
    assert.deepEqual(pairs(checkText(doc('en', `&#10;\n${DE}`))), [['DETECT_MISMATCH', 6]]);
    assert.deepEqual(pairs(checkText(doc('en', `&#x0A;\n${DE}`))), [['DETECT_MISMATCH', 6]]);
  });
  test('case 3: intraword emphasis does not split a word', () => {
    const { r, judged } = judge(read('case3.md'));
    assert.deepEqual(judged, []);
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 5], ['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 3 controls: emphasis and literal underscores do not split; emphasis between words does', () => {
    const THIRTEEN = 'This short English sentence contains thirteen words and looks completely un%believ%ably simple today.';
    for (const [open, close] of [['_', '_'], ['**', '**']]) {
      const r = checkText(doc('en', THIRTEEN.replace('%', open).replace('%', close)));
      assert.ok(codes(r).includes('DETECT_TOO_SHORT'), open);
    }
    const r = checkText(doc('en', 'This short English sentence contains *fifteen* words and looks completely un *believ* ably simple today.'));
    assert.ok(!codes(r).includes('DETECT_TOO_SHORT'), JSON.stringify(r.findings));
  });
  test('case 5: a variant prefix is met with a region between its subtags', () => {
    const r = checkText(read('case5.md'));
    assert.equal(r.structural, 'PASS', JSON.stringify(r.findings));
    assert.ok(parseTag('sl-Latn-IT-rozaj-1994').ok);
    assert.ok(parseTag('sl-IT-rozaj').ok);
    assert.equal(parseTag('sl-1994').ok, false); // "rozaj" is still required
    assert.equal(parseTag('sl-rozaj-1994-1994').ok, false);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 9 (fixtures/breaker-r9), referee round 11.
// ---------------------------------------------------------------------------
describe('breaker-r9', () => {
  const read = (n) => readFileSync(FX(join('breaker-r9', n)), 'utf8');
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 1: a region never meets a variant prefix\'s language subtag', () => {
    const r = checkText(read('case1.md'));
    assert.equal(r.structural, 'FAIL');
    assert.deepEqual(codes(r), ['LANG_INVALID']);
    const cli = run(FX(join('breaker-r9', 'case1.md')));
    assert.equal(cli.code, 1);
    assert.ok(parseTag('sl-IT-rozaj-1994').ok);
    assert.ok(parseTag('de-DE-1901').ok);
    assert.ok(parseTag('de-Latn-CH-1901').ok);
    assert.equal(parseTag('en-DE-1996').ok, false);
    assert.equal(parseTag('sl-1994-rozaj').ok, false); // the prefix variant must come first
  });
  test('case 3: shortened slots never split a word before intraword markup', () => {
    const r = checkText(read('case3.md'));
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 5], ['NO_JUDGEABLE_PROSE', null]]);
    assert.match(r.findings[0].message, /: 8 words/);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 3 controls: entities, intraword links and escapes stay one word', () => {
    const words = (body) => Number(checkText(doc('de', body)).findings[0].message.match(/(\d+) words/)[1]);
    assert.equal(words('[Stra&szlig;en](https://x.example)verkehr und [F&uuml;r][r]sorge\n\n[r]: https://y.example'), 3);
    assert.equal(words('*Stra\\_ssen*verkehr und \\*Sterne*sicht'), 3);
    assert.equal(words('*Stra&szlig;en* verkehr und [F&uuml;r](https://x.example) sorge'), 5);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 10 covers structured error reporting.
// ---------------------------------------------------------------------------
describe('breaker-r10', () => {
  const BR = (n) => FX(join('breaker-r10', n));
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);
  const sink = () => { let s = ''; return { write: (x) => { s += x; }, get text() { return s; } }; };

  test('case 4: a circular YAML alias in language: is LANG_INVALID with JSON output and exit 1', () => {
    const cli = run(BR('case4.md'));
    assert.equal(cli.code, 1);
    assert.deepEqual(pairs(cli.json.files[0]), [['LANG_INVALID', 2]]);
    assert.equal(cli.json.files[0].structural, 'FAIL');
    assert.equal(cli.stderr, '');
    assert.deepEqual(pairs(checkText('---\nlanguage: &a {k: *a}\n---\n')), [['LANG_INVALID', 2]]);
  });
  test('last-resort guard: an unexpected exception yields that file\'s record with INTERNAL_ERROR and exit 1', () => {
    const out = sink(), err = sink();
    const boom = (raw, opts) => { if (raw.includes('language: de')) throw new TypeError('boom'); return checkText(raw, opts); };
    const code = main([FX('de-pass.md'), FX('en-pass.md')], { stdout: out, stderr: err, check: boom });
    assert.equal(code, 1);
    const files = JSON.parse(out.text).files;
    assert.equal(files.length, 2);
    assert.equal(files[0].structural, 'FAIL');
    assert.equal(files[0].detection, 'UNKNOWN');
    assert.deepEqual(pairs(files[0]), [['INTERNAL_ERROR', null]]);
    assert.match(files[0].findings[0].message, /TypeError: boom/);
    assert.equal(files[1].structural, 'PASS');
    // An unreadable file still wins with exit 2.
    assert.equal(main([FX('de-pass.md'), FX('does-not-exist.md')], { stdout: sink(), stderr: sink(), check: boom }), 2);
  });
});

// ---------------------------------------------------------------------------
// Markdown joins across link destinations and titles, including newlines.
describe('breaker-r12', () => {
  // Word counts of the judged segments, in order: from the trace when the engine ran, else from
  // the DETECT_TOO_SHORT finding.
  const wordCounts = (text) => {
    const trace = [];
    const r = checkText(text, { trace });
    const counts = [
      ...trace.map((t) => [t.line, t.words]),
      ...r.findings.filter((f) => f.code === 'DETECT_TOO_SHORT').map((f) => [f.line, Number(/: (\d+) words/.exec(f.message)[1])]),
    ];
    return counts.sort((a, b) => a[0] - b[0]).map((c) => c[1]);
  };
  const S14 = (mark) => `Through these fourteen clear English words we explain something un${mark}believably important right here today.`;
  test('controls rule 2: every character inside markup is a join, newlines included', () => {
    // Markdown link destination and title, with a newline inside them.
    assert.deepEqual(wordCounts(doc('en', S14('[').replace('believ', 'believ](\nhttps://example.com)'))), [14]);
    assert.deepEqual(wordCounts(doc('en', S14('[').replace('believ', 'believ](https://example.com "a\ntitle")'))), [14]);
  });
  test('controls rule 3: whitespace in the rendered text still separates words', () => {
    // The 15-word floor is met when the rendered text has whitespace around the markup.
    assert.deepEqual(wordCounts(doc('en', S14(' [').replace('believ', 'believ](\nhttps://example.com)'))), [15]);
    // A soft line break in the text itself is whitespace.
    assert.deepEqual(wordCounts(doc('en', S14('\n'))), [15]);
    // The 14-word fixtures at the floor (no markup) are unchanged.
    assert.deepEqual(wordCounts(readFileSync(FX('floor-14-words.md'), 'utf8')), [14]);
    assert.deepEqual(wordCounts(readFileSync(FX('floor-15-words.md'), 'utf8')), [15]);
  });
});

describe('CLI reports, inheritance and exemptions', () => {
  const fixture = (name) => FX(join('german-round-13', name));
  const result = (raw, options = {}) => checkText(raw, { path: 'example.md', details: true, ...options });

  test('overlapping mismatches merge with original UTF-8 byte ranges and scores', () => {
    const raw = ('\uFEFF' + doc('de', '## Gr\u00fc\u00dfe \u{1F3AD}\n\n' + Array(2).fill(EN).join('\n\n'))).replaceAll('\n', '\r\n');
    const r = result(raw);
    assert.equal(r.detection, 'FAIL');
    const [finding] = r.findings;
    assert.equal(r.findings.length, 1);
    assert.equal(finding.verdict, 'mismatch');
    assert.equal(finding.section, 'Gr\u00fc\u00dfe \u{1F3AD}');
    assert.equal(finding.declared, 'de');
    assert.equal(finding.detected, 'en');
    const bytes = Buffer.from(raw);
    assert.equal(finding.span.start, bytes.indexOf(EN));
    assert.equal(finding.span.end, finding.windows.at(-1).span.end);
    for (const [i, window] of finding.windows.entries()) {
      assert.equal(window.detected, 'en');
      assert.ok(window.margin > 0.1);
      const slice = bytes.subarray(window.span.start, window.span.end).toString();
      assert.equal(slice, slice.trim());
      assert.equal(slice.split(/\s+/).length, 20);
      if (i) {
        const previous = finding.windows[i - 1].span;
        assert.ok(previous.end > window.span.start);
        const step = bytes.subarray(previous.start, window.span.start).toString().trim().split(/\s+/).length;
        const wordCount = EN.split(' ').length * 2;
        const tailStep = (wordCount - 20) % 5;
        assert.equal(step, i === finding.windows.length - 1 ? tailStep || 5 : 5);
      }
    }
  });

  test('source byte spans include complete decoded entities and Markdown escapes', () => {
    const body = 'Stra&szlig;en sind sch&ouml;n\\!';
    const raw = doc('de', '## Gr\u00fc\u00dfe \u{1F3AD}\n\n' + body);
    const [passage] = result(raw).passages;
    assert.equal(Buffer.from(raw).subarray(passage.span.start, passage.span.end).toString(), body);
  });

  test('an uncertain section makes a file with matching windows UNKNOWN', () => {
    const ambiguous = readFileSync(FX('ambiguous.md'), 'utf8').trim().split(/\r?\n\r?\n/).at(-1);
    const raw = doc('da', DA + '\n\n## Stage\n\n' + ambiguous).replace('language: da', 'language: da\nsections: {Stage: de}');
    const r = result(raw);
    assert.equal(r.detection, 'UNKNOWN');
    assert.ok(r.passages.some(({ verdict }) => verdict === 'match'));
    assert.equal(finding(r, 'DETECT_AMBIGUOUS').declared, 'de');
  });

  test('a low-margin declared top guess passes and a different top guess is uncertain', () => {
    const mixed = readFileSync(FX('ambiguous.md'), 'utf8').trim().split(/\r?\n\r?\n/).at(-1);
    const accepted = result(doc('da-DK', mixed));
    assert.equal(accepted.detection, 'PASS');
    assert.equal(accepted.passages[0].verdict, 'match');
    assert.ok(accepted.passages[0].margin <= 0.1);
    assert.deepEqual(codes(accepted), []);
    const uncertain = result(doc('de', mixed));
    assert.equal(uncertain.detection, 'UNKNOWN');
    const flagged = finding(uncertain, 'DETECT_AMBIGUOUS');
    assert.equal(flagged.detected, 'da');
    assert.equal(flagged.declared_top, false);
    assert.ok(flagged.margin <= 0.1);
  });

  test('regular steps and the final window cover streams on either side of 30 words', () => {
    const words = EN.split(' ');
    for (const [length, count] of [[19, 1], [24, 2], [29, 3], [30, 3], [35, 4]]) {
      const trace = [];
      checkText(doc('en', words.slice(0, length).join(' ')), { trace });
      assert.deepEqual(trace.map(({ words }) => words), Array(count).fill(Math.min(length, 20)));
    }
  });

  test('a 23-word stream judges all four words starting a foreign sentence', () => {
    const english = 'The children walked through the garden and listened to the birds singing in the trees beside the old house.';
    const foreign = 'Heute gehen wir nach';
    const words = (english + ' ' + foreign).split(' ');
    assert.equal(words.length, 23);
    const raw = doc('en', words.join(' '));
    const trace = [];
    const r = result(raw, { trace });
    assert.deepEqual(trace.map(({ words }) => words), [20, 20]);
    const spans = [...r.passages, ...r.findings.flatMap((f) => f.windows ?? [f])].map(({ span }) => span);
    const bytes = Buffer.from(raw);
    assert.deepEqual(spans.map(({ start, end }) => bytes.subarray(start, end).toString()).sort(),
      [words.slice(0, 20).join(' '), words.slice(-20).join(' ')].sort());
  });

  test('an exactly 20-word stream is judged once', () => {
    const trace = [];
    checkText(doc('en', EN.split(' ').slice(0, 20).join(' ')), { trace });
    assert.deepEqual(trace.map(({ words }) => words), [20]);
  });

  test('link inheritance follows references and cycles, and a declaration overrides the root', () => {
    const play = fixture('play-de.md');
    const persona = fixture('persona.md');
    const piece = fixture('piece.md');
    const alone = run('--gate-detection', persona);
    assert.equal(alone.code, 0);
    assert.ok(codes(alone.json.files[0]).includes('LANG_INHERIT_UNRESOLVED'));
    const linked = run('--json', play);
    const byPath = new Map(linked.json.files.map((file) => [file.path, file]));
    assert.equal(byPath.size, 3);
    assert.equal(byPath.get(persona).language, 'de');
    assert.equal(byPath.get(persona).languageSource, play);
    assert.equal(byPath.get(persona).detection, 'PASS');
    assert.equal(byPath.get(piece).languageSource, piece);
    const pattern = run('--json', fixture('pattern-en.md'));
    assert.equal(pattern.json.files.find((f) => f.path === persona).language, 'en');
    assert.equal(pattern.json.files.find((f) => f.path === piece).language, 'de');
    const shared = run(play, fixture('pattern-en.md'));
    assert.equal(shared.code, 1);
    assert.ok(codes(shared.json.files.find((f) => f.path === persona)).includes('LANG_INHERIT_CONFLICT'));
    assert.equal(shared.json.files.find((f) => f.path === piece).structural, 'PASS');
  });

  for (const [otherTag, conflict] of [['de-CH', true], ['de-x-khm1812', true], ['DE', false]]) {
    test(`shared element inheritance for de and ${otherTag}`, (t) => {
      const dir = testDirectory(t);
      const play = join(dir, 'play.md');
      const pattern = join(dir, 'pattern.md');
      const persona = join(dir, 'persona.md');
      const body = `${DE}\n\n[Persona](persona.md)` + originalEstate;
      writeFileSync(play, doc('de', body).replace('---\n', '---\ntype: play\n'));
      writeFileSync(pattern, doc(otherTag, body).replace('---\n', '---\ntype: pattern\n'));
      writeFileSync(persona, `---\ntype: persona\n---\n\n${DE}\n`);

      const { code, json } = run('--registry', REGISTRY, play, pattern);
      const byPath = new Map(json.files.map((file) => [file.path, file]));
      assert.equal(byPath.get(play).structural, 'PASS');
      assert.equal(byPath.get(pattern).structural, 'PASS');
      const element = byPath.get(persona);
      assert.equal(codes(element).includes('LANG_INHERIT_CONFLICT'), conflict);
      assert.equal(element.structural, conflict ? 'FAIL' : 'PASS');
      assert.equal(code, conflict ? 1 : 0);
    });
  }

  test('skipped local Markdown links are advisory and give a reason at each occurrence', (t) => {
    const dir = testDirectory(t);
    const write = (name, raw) => writeFileSync(join(dir, name), raw);
    const typed = (type, body = DE) => doc('de', body).replace('---\n', `---\ntype: ${type}\n`);
    write('capital.md', typed('Persona'));
    write('broken.md', '---\ntype: persona\nother: [\n---\n');
    write('missing-front.md', DE);
    write('pattern.md', typed('pattern'));
    write('element.md', typed('persona', DE + '\n\n[reference][missing]\n\n[missing]: elsewhere.md'));
    write('play.md', typed('play', [
      DE, '[capital](capital.md) [broken](broken.md) [no front](missing-front.md)',
      '[missing](absent.md#scene) [pattern](pattern.md) [element](element.md)',
      '<div>\n<A HREF="missing&#45;front.md">one</A> <a href=missing-front.md>two</a>\n</div>',
      '`<a href="code.md">` <!-- [comment](comment.md) --> [remote](https://example.com/remote.md)',
    ].join('\n\n') + originalEstate));

    const { code, json } = run('--json', '--gate-detection', join(dir, 'play.md'));
    assert.equal(code, 1);
    assert.deepEqual(json.files.map(({ path }) => path), [join(dir, 'element.md'), join(dir, 'play.md')]);
    const [element, play] = json.files;
    assert.equal(element.structural, 'PASS');
    assert.equal(play.structural, 'FAIL');
    assert.ok(finding(play, 'BODY_HTML'));
    assert.equal(finding(element, 'LINK_NOT_CHECKED').target, 'elsewhere.md');
    const skipped = play.findings.filter(({ code }) => code === 'LINK_NOT_CHECKED');
    assert.equal(skipped.length, 7);
    for (const [target, reason] of [
      ['capital.md', /type.*Persona/], ['broken.md', /broken front matter/],
      ['missing-front.md', /missing front matter/], ['absent.md#scene', /missing target/],
      ['pattern.md', /Pattern linked from a Play/],
    ]) assert.ok(skipped.some((item) => item.target === target && reason.test(item.reason)));
    const anchors = skipped.filter(({ reason }) => reason.includes('<a href>'));
    assert.deepEqual(anchors.map(({ target }) => target), ['missing-front.md', 'missing-front.md']);
    assert.ok(anchors.every(({ line }) => line === 13));
    const basic = run(join(dir, 'play.md'));
    assert.equal(basic.json.files.find(({ path }) => path === join(dir, 'play.md')).findings
      .filter(({ code }) => code === 'LINK_NOT_CHECKED').length, 7);
  });

  test('IANA checks all roles and accepts registered private-use ranges', () => {
    for (const tag of ['xx', 'de-abc', 'de-cmn', 'de-Abcd', 'de-AB', 'en-1901']) assert.equal(parseTag(tag).ok, false, tag);
    for (const tag of ['zh-cmn-Hans-CN', 'de-Latn-CH-1901', 'es-419', 'qaa-Qaaa-QM']) assert.equal(parseTag(tag).ok, true, tag);
  });


  test('exact exemptions retain their reason and report unused ranges', () => {
    const raw = doc('de', EN);
    const [paragraph] = result(raw).passages;
    const target = paragraph.windows[0].span;
    const exempt = result(raw, { exemptions: [{ span: target, text_hash: textHash(raw, target), reason: 'English source excerpt' }] });
    assert.equal(exempt.passages[0].verdict, 'exempt');
    assert.equal(exempt.passages[0].reason, 'English source excerpt');
    assert.equal(exempt.detection, 'FAIL');
    const all = result(raw, { exemptions: [{ span: paragraph.span, text_hash: textHash(raw, paragraph.span), reason: 'English source excerpt' }] });
    assert.equal(all.detection, 'PASS');
    assert.equal(all.passages[0].verdict, 'exempt');
    const shifted = { start: 0, end: 1 };
    assert.match(finding(result(raw, { exemptions: [{ span: shifted, text_hash: textHash(raw, shifted), reason: 'stale' }] }),
      'EXEMPTION_UNMATCHED').message, /does not match/);
  });

  test('the CLI reads exemption files relative to their directory', (t) => {
    const dir = testDirectory(t);
    const path = join(dir, 'passage.md');
    const config = join(dir, 'exemptions.json');
    const raw = doc('de', EN);
    const [paragraph] = result(raw).passages;
    writeFileSync(path, raw);
    writeFileSync(config, JSON.stringify([{ file: 'passage.md', span: paragraph.span, text_hash: textHash(raw, paragraph.span), reason: 'English source excerpt' }]));
    const cli = run('--json', '--gate-detection', '--exemptions', config, path);
    assert.equal(cli.code, 0);
    const [exempt] = cli.json.files[0].findings;
    assert.equal(exempt.verdict, 'exempt');
    assert.equal(exempt.reason, 'English source excerpt');
  });

  test('exemptions become unmatched after same-length edits and report absent files', (t) => {
    const dir = testDirectory(t);
    const raw = ('\uFEFF' + doc('de', '## Grüße\n\n' + EN)).replaceAll('\n', '\r\n');
    const file = join(dir, 'edited.md');
    const config = join(dir, 'exemptions.json');
    const [passage] = result(raw).passages;
    const entry = { span: passage.span, text_hash: textHash(raw, passage.span), reason: 'English source excerpt' };

    writeFileSync(file, raw);
    writeFileSync(config, JSON.stringify([{ file: 'edited.md', ...entry }]));
    assert.equal(run('--json', '--gate-detection', '--exemptions', config, file).code, 0);
    writeFileSync(file, raw.replace('keeper', 'porter'));
    writeFileSync(join(dir, 'outside.md'), raw);
    writeFileSync(config, JSON.stringify(['edited.md', 'outside.md', 'missing.md'].map((file) => ({ file, ...entry }))));
    const { code, json } = run('--json', '--exemptions', config, file);
    assert.equal(code, 1);
    const [edited, missing, outside] = json.files;
    assert.deepEqual(edited.findings[0].span, passage.span);
    assert.equal(edited.detection, 'FAIL');
    assert.match(finding(edited, 'EXEMPTION_UNMATCHED').message, /text has changed/);
    assert.match(finding(missing, 'EXEMPTION_UNMATCHED').message, /file does not exist/);
    assert.match(finding(outside, 'EXEMPTION_UNMATCHED').message, /file is not in this run/);

    const legacy = result(raw, { exemptions: [{ span: passage.span, reason: entry.reason }] });
    assert.equal(legacy.detection, 'FAIL');
    assert.match(finding(legacy, 'EXEMPTION_UNMATCHED').message, /missing text_hash/);
  });

  test('table findings include header rows and JSON is sorted', () => {
    const cli = run('--json', fixture('table-en.md'), fixture('table-de.md'));
    assert.equal(cli.json.schema, 'result@1');
    assert.deepEqual(cli.json.files.map((f) => f.detection), ['FAIL', 'FAIL']);
    assert.deepEqual(cli.json.files.map((f) => f.path), [fixture('table-de.md'), fixture('table-en.md')]);
    for (const file of cli.json.files) {
      const mismatch = finding(file, 'DETECT_MISMATCH');
      assert.equal(mismatch.line, 7);
      assert.equal(mismatch.file, file.path);
      assert.equal(mismatch.section, 'Company');
      assert.equal(mismatch.declared, 'de');
      const body = readFileSync(file.path).subarray(mismatch.span.start, mismatch.span.end).toString();
      assert.match(body, /\n\|[- :|]+\|/);
      const starts = file.findings.map(({ span }) => span?.start ?? Infinity);
      assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
    }
  });

  test('fixed dependency labels are excluded while trailing authored prose is checked', () => {
    const raw = doc('de', '- Uses (required) [Long English label for the borrowed material used by the actors at the station](other.md) ' + DE +
      '\n- Lender: source at ' + 'a'.repeat(40) + ' ' + DE);
    const r = result(raw);
    assert.equal(r.detection, 'PASS');
    for (const passage of r.passages) {
      const body = Buffer.from(raw).subarray(passage.span.start, passage.span.end).toString();
      assert.ok(body.split(/\s+/).length >= 20);
      assert.doesNotMatch(body.split('\n')[0], /Uses|Lender|Long English label/);
    }
  });

  test('CLI executes and prints JSON when invoked through a symlink or Windows shim', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lang-check-link-'));
    try {
      const validFile = join(dir, 'valid.md');
      const faultyFile = join(dir, 'faulty.md');
      writeFileSync(validFile, doc('en', EN));
      writeFileSync(faultyFile, doc('de', EN));

      const isWin = process.platform === 'win32';
      let rValid;
      let rFaulty;
      if (isWin) {
        const shim = join(dir, 'khai-lang-check.cmd');
        writeFileSync(shim, `@echo off\r\n"${process.execPath}" "${CLI}" %*\r\n`);
        const runShim = (args) => spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${shim} ${args.map(a => `"${a}"`).join(' ')}"`], {
          encoding: 'utf8', windowsVerbatimArguments: true, windowsHide: true,
        });
        rValid = runShim(['--gate-detection', validFile]);
        rFaulty = runShim(['--gate-detection', faultyFile]);
      } else {
        const link = join(dir, 'khai-lang-check');
        symlinkSync(CLI, link);
        rValid = spawnSync(process.execPath, [link, '--gate-detection', validFile], { encoding: 'utf8', windowsHide: true });
        rFaulty = spawnSync(process.execPath, [link, '--gate-detection', faultyFile], { encoding: 'utf8', windowsHide: true });
      }

      assert.equal(rValid.status, 0, `valid exit: ${rValid.stderr}`);
      const validJson = JSON.parse(rValid.stdout);
      assert.equal(validJson.files?.length, 1);
      assert.equal(validJson.files[0].structural, 'PASS');
      assert.equal(validJson.files[0].detection, 'PASS');

      assert.equal(rFaulty.status, 1, `faulty exit should be 1, got ${rFaulty.status}: stdout=${rFaulty.stdout}`);
      const faultyJson = JSON.parse(rFaulty.stdout);
      assert.equal(faultyJson.files?.length, 1);
      assert.equal(faultyJson.files[0].detection, 'FAIL');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('step 1 v2 front-matter uses, source, sources, and --root', () => {
  test('flags invalid uses path and Origin body conflict alongside front-matter sources', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lang-check-v2-'));
    try {
      mkdirSync(join(dir, 'plays', 'rain'), { recursive: true });
      const playPath = join(dir, 'plays', 'rain', 'play.md');
      const sbPath = join(dir, 'plays', 'rain', 'sourcebook.md');
      writeFileSync(sbPath, '---\nlore: 1\nlanguage: en\nsources:\n  - section: work\n    language: de\n    edition: "Göttingen, 1843"\n---\n\n## Line of Work\n\nRecord.\n\n## Origin\n\n### Work\n\nLanguage: da; Edition: Copenhagen, 1835.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNote.\n');
      writeFileSync(playPath, `---\ntitle: Rain\ntype: play\ndescription: Fixture play.\nlanguage: en\nsource: plays/rain/sourcebook.md#origin\nuses:\n  required:\n    - plays/rain/note.txt\n---\n\n## Estate\n\n${EN}\n\n## Name\n\nRain\n\n## Arc\n\n${EN}\n\n## Company\n\n${EN}\n\n## Triggers\n\n${EN}\n\n## Stakes\n\n${EN}\n`);

      const r = run('--root', dir, playPath);
      assert.equal(r.code, 1);
      const msgs = r.json.files[0].findings.map((f) => `${f.code}: ${f.message}`);
      assert.ok(msgs.some((m) => /USES_UNRESOLVED.*invalid uses path/.test(m)), msgs.join('\n'));
      assert.ok(msgs.some((m) => /ESTATE_SOURCE_UNDECLARED.*disagree with front-matter sources/.test(m)), msgs.join('\n'));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }  });

  function makePlay(usesLines = '', sourceLine = '\nsource: original', estateBody = EN) {
    return `---\ntitle: Rain\ntype: play\ndescription: Fixture play.\nlanguage: en${sourceLine}${usesLines}\n---\n\n## Estate\n\n${estateBody}\n\n## Name\n\nRain\n\n## Arc\n\n${EN}\n\n## Company\n\n${EN}\n\n## Triggers\n\n${EN}\n\n## Stakes\n\n${EN}\n`;
  }

  function makePersona(owner = 'plays/rain/play.md') {
    return `---\ntitle: Anna\ntype: persona\nowner: ${owner}\n---\n\n## Owner\n\n${EN}\n\n## Taxonomy\n\n${EN}\n`;
  }

  function makeSourcebook() {
    return `---\nlore: 1\nlanguage: en\nsources:\n  - section: work\n    id: "url:https://example.org/work"\n    language: en\n    edition: "London, 1843"\n---\n\n## Line of Work\n\n${EN}\n\n## Origin\n\n### Work\n\n${EN}\n\n## Restrictions\n\n${EN}\n\n## Encoding\n\n${EN}\n`;
  }

  function runCli(args, cwd) {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', windowsHide: true });
    let json = null;
    try { json = r.stdout ? JSON.parse(r.stdout) : null; } catch { json = null; }
    const codes = (json?.files ?? []).flatMap((f) => (f.findings ?? []).map((x) => x.code));
    const messages = (json?.files ?? []).flatMap((f) => (f.findings ?? []).map((x) => `${x.code}: ${x.message}`));
    return { status: r.status, stderr: r.stderr, stdout: r.stdout, json, codes, messages };
  }

  function linkOutsideDir(linkPath, targetDir) {
    symlinkSync(targetDir, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
    return true;
  }

  function linkOutsideFileOrJunction(rootDir, relDir, linkName, targetFile) {
    const fullLink = join(rootDir, relDir, linkName);
    try {
      symlinkSync(targetFile, fullLink, 'file');
      return `${relDir}/${linkName}`;
    } catch (err) {
      if (process.platform === 'win32' && (err.code === 'EPERM' || err.code === 'EACCES')) {
        const juncDir = join(rootDir, relDir, 'ext-junc');
        symlinkSync(dirname(targetFile), juncDir, 'junction');
        return `${relDir}/ext-junc/${basename(targetFile)}`;
      }
      throw err;
    }
  }

  test('414-01 rejects file symlink inside --root whose target lies outside --root (CLI)', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-01-'));
    try {
      const root = join(base, 'repo');
      const outside = join(base, 'outside');
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      mkdirSync(outside, { recursive: true });
      const secretFile = join(outside, 'secret.md');
      writeFileSync(secretFile, makePersona());
      const relUse = linkOutsideFileOrJunction(root, 'plays/rain', 'escape.md', secretFile);
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay(`\nuses:\n  required:\n    - ${relUse}`));
      const r = runCli(['--root', root, playPath], base);
      assert.equal(r.status, 1, `expected exit 1, got ${r.status}: ${r.stdout}`);
      assert.ok(r.messages.some((m) => m.includes('USES_UNRESOLVED') && m.includes('the path leaves the repository')), r.messages.join('\n'));
      assert.equal(r.json.files.length, 1, `outside file must not be loaded: ${JSON.stringify(r.json.files.map(f => f.path))}`);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-02 rejects directory symlink/junction inside --root pointing outside --root (CLI)', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-02-'));
    try {
      const root = join(base, 'repo');
      const outside = join(base, 'outside');
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      mkdirSync(outside, { recursive: true });
      writeFileSync(join(outside, 'anna.md'), makePersona());
      linkOutsideDir(join(root, 'plays', 'rain', 'ext'), outside);
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/ext/anna.md'));
      const r = runCli(['--root', root, playPath], base);
      assert.equal(r.status, 1, `expected exit 1, got ${r.status}: ${r.stdout}`);
      assert.ok(r.messages.some((m) => m.includes('USES_UNRESOLVED') && m.includes('the path leaves the repository')), r.messages.join('\n'));
      assert.equal(r.json.files.length, 1, `outside file must not be loaded: ${JSON.stringify(r.json.files.map(f => f.path))}`);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-03 rejects legacy Estate Source body link with wrong fragment (#other) alongside front-matter source', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-03-'));
    try {
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'sourcebook.md'), makeSourcebook());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('', '\nsource: plays/rain/sourcebook.md#origin', 'Source: [Work](sourcebook.md#other)'));
      const r = runCli(['--root', root, playPath], root);
      assert.equal(r.status, 1, `expected exit 1, got ${r.status}: ${r.stdout}`);
      assert.ok(r.codes.includes('ESTATE_SOURCE_UNDECLARED'), r.messages.join('\n'));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('414-04 rejects legacy Estate Source body link without #origin fragment alongside front-matter source', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-04-'));
    try {
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'sourcebook.md'), makeSourcebook());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('', '\nsource: plays/rain/sourcebook.md#origin', 'Source: [Work](sourcebook.md)'));
      const r = runCli(['--root', root, playPath], root);
      assert.equal(r.status, 1, `expected exit 1, got ${r.status}: ${r.stdout}`);
      assert.ok(r.codes.includes('ESTATE_SOURCE_UNDECLARED'), r.messages.join('\n'));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('414-05 accepts legacy Estate Source body link with exact #origin fragment alongside front-matter source', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-05-'));
    try {
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'sourcebook.md'), makeSourcebook());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('', '\nsource: plays/rain/sourcebook.md#origin', 'Source: [Work](sourcebook.md#origin)'));
      const r = runCli(['--root', root, playPath], root);
      assert.equal(r.status, 0, `expected exit 0, got ${r.status}: ${r.stdout}`);
      assert.equal(r.json.files[0].structural, 'PASS');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('414-06 CLI resolves uses: with explicit --root <dir> and --root=<dir> without .git from outside cwd', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-06-'));
    try {
      const root = join(base, 'tree');
      const otherCwd = join(base, 'elsewhere');
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      mkdirSync(otherCwd, { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'anna.md'), makePersona());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      for (const args of [['--root', root, playPath], [`--root=${root}`, playPath]]) {
        const r = runCli(args, otherCwd);
        assert.equal(r.status, 0, r.stdout || r.stderr);
        assert.equal(r.json.files.length, 2);
        assert.equal(r.json.files[0].structural, 'PASS');
      }
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-07 CLI auto-detects .git directory root without --root', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-07-'));
    try {
      const root = join(base, 'repo');
      mkdirSync(join(root, '.git'), { recursive: true });
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'anna.md'), makePersona());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      const r = runCli([playPath], base);
      assert.equal(r.status, 0, r.stdout || r.stderr);
      assert.equal(r.json.files.length, 2);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-08 CLI auto-detects .git worktree file without --root', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-08-'));
    try {
      const root = join(base, 'wt');
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, '.git'), 'gitdir: ../main/.git/worktrees/wt\n');
      writeFileSync(join(root, 'plays', 'rain', 'anna.md'), makePersona());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      const r = runCli([playPath], base);
      assert.equal(r.status, 0, r.stdout || r.stderr);
      assert.equal(r.json.files.length, 2);
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-09 CLI --root overrides an enclosing .git root', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-09-'));
    try {
      mkdirSync(join(root, '.git'), { recursive: true });
      mkdirSync(join(root, 'export', 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'export', 'plays', 'rain', 'anna.md'), makePersona());
      const playPath = join(root, 'export', 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      const without = runCli([playPath], root);
      assert.equal(without.status, 1);
      const withRoot = runCli(['--root', join(root, 'export'), playPath], root);
      assert.equal(withRoot.status, 0, withRoot.stdout || withRoot.stderr);
      assert.equal(withRoot.json.files.length, 2);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('414-10 CLI exits 2 with USES_UNRESOLVED when no .git and no --root', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-10-'));
    try {
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(root, 'plays', 'rain', 'anna.md'), makePersona());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      const r = runCli([playPath], tmpdir());
      assert.equal(r.status, 2, r.stdout || r.stderr);
      assert.ok(r.codes.includes('USES_UNRESOLVED'), r.messages.join('\n'));
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('414-11a CLI rejects syntactic ../ traversal in uses: with exit 1', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-11a-'));
    try {
      const root = join(base, 'repo');
      mkdirSync(join(root, 'plays', 'rain'), { recursive: true });
      writeFileSync(join(base, 'escape.md'), makePersona());
      const playPath = join(root, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - ../escape.md'));
      const r = runCli(['--root', root, playPath], root);
      assert.equal(r.status, 1, r.stdout || r.stderr);
      assert.ok(r.messages.some((m) => m.includes('USES_UNRESOLVED') && m.includes('the path leaves the repository')), r.messages.join('\n'));
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-11b CLI rejects input file outside --root with exit 2', () => {
    const base = mkdtempSync(join(tmpdir(), 'lc-414-11b-'));
    try {
      const root = join(base, 'repo');
      const other = join(base, 'other');
      mkdirSync(root, { recursive: true });
      mkdirSync(join(other, 'plays', 'rain'), { recursive: true });
      const playPath = join(other, 'plays', 'rain', 'play.md');
      writeFileSync(playPath, makePlay('\nuses:\n  required:\n    - plays/rain/anna.md'));
      const r = runCli(['--root', root, playPath], base);
      assert.equal(r.status, 2, r.stdout || r.stderr);
      assert.ok(r.codes.includes('USES_UNRESOLVED'), r.messages.join('\n'));
    } finally {
      rmSync(base, { recursive: true, force: true });
    }
  });

  test('414-11c CLI rejects missing, nonexistent, file, and duplicate --root with exit 2', () => {
    const root = mkdtempSync(join(tmpdir(), 'lc-414-11c-'));
    try {
      const f = join(root, 'play.md');
      writeFileSync(f, makePlay());
      for (const args of [
        ['--root'],
        ['--root', join(root, 'nowhere'), f],
        ['--root', f, f],
        ['--root', root, '--root', root, f],
      ]) {
        const r = runCli(args, root);
        assert.equal(r.status, 2, `expected exit 2 for ${JSON.stringify(args)}, got ${r.status}`);
        assert.match(r.stderr, /--root/);
      }
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
