import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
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
for (const [label, entry, declared, verdict] of [
  ['parenthesized English tag', `(en) ${sceneShopTitle}`, 'en', 'match'],
  ['English language span', `<span lang="en">${sceneShopTitle}</span>`, 'en', 'match'],
  ['parenthesized German tag', `(de) ${sceneShopTitle}`, 'de', 'mismatch'],
]) {
  test(`Scene Shop Name probe with ${label}`, (t) => {
    const raw = work('play', 'de', `## Name\n\nDas lesbare Schild\n\n- ${entry}${originalEstate}`);
    const path = join(testDirectory(t), 'play.md');
    writeFileSync(path, raw);
    const { code, json } = run('--json', '--gate-detection', path);
    const [file] = json.files;
    assert.equal(file.structural, 'PASS');
    const title = file.findings.find((finding) => finding.line === 10 && finding.span);
    assert.ok(title);
    assert.deepEqual([title.declared, title.detected, title.verdict], [declared, 'en', verdict]);
    assert.equal(Buffer.from(raw).subarray(title.span.start, title.span.end).toString(), sceneShopTitle);
    assert.equal(file.detection, verdict === 'match' ? 'PASS' : 'FAIL');
    assert.equal(code, verdict === 'match' ? 0 : 1);
  });
}

test('Name accepts tagged alternatives containing commas, connecting words and years', () => {
  for (const entry of [
    '- (en) The Good, the Bad',
    '- <span lang="en">The Pot</span> <span lang="de">und</span> <span lang="da">Gryden</span>',
    '- <span lang="en">The Pot (1857)</span>',
    '- (en) The Pot; Gryden',
    '- (en) Title: The Pot',
    '- (en) The Pot\n- <span lang="da">Gryden</span>',
    '- **<span lang="en">The Pot</span>**',
    '- *<span lang="en">The **Pot**</span>*',
    '- **(en) The Pot**',
  ]) {
    const file = name('Der Topf\n\n' + entry);
    assert.equal(file.structural, 'PASS', entry);
    assert.deepEqual(codes(file).filter((code) => code.startsWith('NAME_')), [], entry);
  }
});

test('Name treats the first paragraph as the billed title and leaves prose alone', () => {
  for (const body of [
    'St\u00fcck ohne Titel: Drei Bilder',
    'Hans, der Igel',
    'Der Topf / The Pot',
    'Der Topf\n\nZum Titel: Er meint das Gef\u00e4\u00df.',
    'Der Topf\n\nEin St\u00fcck in drei Bildern',
    'Der Topf\n\nAlternativer englischer Titel: <span lang="en">The Pot</span>.',
    'Der Topf\n\nTitel: (deu) Der Topf',
    'Der Topf, (deu) The Pot',
  ]) {
    const file = name(body);
    assert.equal(file.structural, 'PASS', body);
    assert.deepEqual(codes(file).filter((code) => code.startsWith('NAME_')), [], body);
  }
  assert.ok(finding(name('(deu) Der Topf'), 'LANG_ATTR_INVALID'));
  assert.ok(finding(name('Der Topf\n\n- (deu) The Pot'), 'LANG_ATTR_INVALID'));
  assert.ok(finding(name('Der Topf\n\n- <span lang="deu">The Pot</span>'), 'LANG_ATTR_INVALID'));
});

test('Name requires a billed-title paragraph', () => {
  for (const body of ['', '- (en) The Pot', '### Der Topf', '<span lang="de"> </span>']) {
    const file = name(body);
    assert.equal(file.structural, 'FAIL', body);
    assert.equal(finding(file, 'NAME_TITLE_MISSING')?.line, 6, body);
  }
  const file = checkText(work('pattern', 'de', '## Estate\n\nSource: original work\n\n## Name'));
  assert.equal(file.structural, 'FAIL');
  assert.equal(finding(file, 'NAME_TITLE_MISSING')?.line, 10);
});

test('Name requires a parenthesized tag or full span coverage for every alternative title', () => {
  for (const body of [
    '- Der Topf\n\nDer Topf',
    'Der Topf\n\n- Ein St\u00fcck in drei Bildern',
    'Der Topf\n\n- Fassung (1857) der Br\u00fcder Grimm',
    'Der Topf\n\n- Ein St\u00fcck (neu) f\u00fcr zwei Personen',
    'Der Topf\n\nAlternativtitel:\n\n- The Pot',
    'Der Topf\n\n- Alternativtitel: (en) The Pot',
    'Der Topf\n\n- Alternativtitel: <span lang="en">The Pot</span>',
    'Der Topf\n\n- <span>The Pot</span>',
    'Der Topf\n\n- <span lang="en">The</span> Pot',
    'Der Topf\n\n- <span lang="en"></span> The Pot',
    'Der Topf\n\n- <span lang="en"> </span>',
    'Der Topf\n\n- **<span lang="en">The</span> Pot**',
    'Der Topf\n\n- <span lang="en">The Pot</span> und <span lang="da">Gryden</span>',
    'Der Topf\n\n- <span lang="en">The Pot</span> (1857)',
    'Der Topf\n\n- <span lang="en">The Pot</span>\n\n  Untagged continuation',
    'Der Topf\n\n- (en) The Pot\n- Gryden',
    'Der Topf\n\n- (en) The Pot\n  - Gryden',
  ]) {
    const file = name(body);
    assert.equal(file.structural, 'FAIL', body);
    const itemLine = 8 + body.split('\n').findLastIndex((line) => /^\s*-/.test(line));
    const findings = file.findings.filter(({ code }) => code.startsWith('NAME_'));
    assert.deepEqual(findings.map(({ code, line }) => [code, line]), [['NAME_TITLE_UNTAGGED', itemLine]], body);
  }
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
    writeFileSync(path, work('play', 'de', '## Name\n\nDer Topf\n\n' + body + originalEstate));
    return path;
  });
  const { code, json } = run(...paths);
  assert.equal(code, 0);
  assert.deepEqual(json.files.map(({ path, structural }) => [path, structural]),
    paths.map((path) => [path, 'PASS']));
  for (const file of json.files) assert.equal(finding(file, 'INTERNAL_ERROR'), undefined);
});

test('a standalone element judges marks with no inherited matrix language', (t) => {
  const path = join(testDirectory(t), 'persona.md');
  for (const [tag, expected, exit] of [['de', 'UNKNOWN', 0], ['en', 'FAIL', 1]]) {
    writeFileSync(path, ['---', 'type: persona', '---', '', EN, '', '<div lang="' + tag + '">', DE, '</div>'].join('\n'));
    const { code, json } = run('--json', '--gate-detection', path);
    const [file] = json.files;
    assert.equal(code, exit);
    assert.equal(file.language, null);
    assert.equal(file.detection, expected);
    assert.ok(finding(file, 'LANG_INHERIT_UNRESOLVED'));
    assert.deepEqual(file.findings.filter(({ span }) => span).map(({ declared, line }) => [declared, line]), [[tag, 7]]);
  }
});

test('round 19 standalone Plot keeps a short mark advisory under detection gating', (t) => {
  const path = join(testDirectory(t), 'plot.md');
  writeFileSync(path, '---\ntype: plot\n---\n\n' + DE + '\n\n<span lang="en">ora et labora</span>');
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
    ['en-fail', ['NAME_TITLE_UNTAGGED', 'ESTATE_SOURCE_UNDECLARED']],
    ['de-fail', ['NAME_TITLE_UNTAGGED', 'ESTATE_SOURCE_UNDECLARED']],
    ['en-subtitle', []],
    ['de-subtitle', []],
    ['en-original', []],
    ['de-original', []],
    ['de-element', []],
  ];
  for (const [fixture, expected] of cases) {
    test(fixture, () => {
      const { code, json } = run('--json', FX(join('structure-round-14', fixture + '.md')));
      const [file] = json.files;
      assert.equal(code, fixture.endsWith('-fail') ? 1 : 0);
      assert.deepEqual(codes(file).filter((code) => /^(NAME|ESTATE)_/.test(code)), expected);
    });
  }

  test('Patterns validate title and Sourcebook tags using the same registry as spans', () => {
    const raw = readFileSync(FX(join('structure-round-14', 'en-pass.md')), 'utf8')
      .replace('type: play', 'type: pattern');
    const resolveSourcebook = () => '## Origin\n\nLanguage: de-x-khm1812; Edition: Berlin, 1817.';
    const invalid = checkText(raw.replace('(de-CH)', '(deu)'), { resolveSourcebook });
    assert.deepEqual(invalid.findings.filter((f) => /^(LANG_ATTR_INVALID|ESTATE_)/.test(f.code)).map(({ line }) => line), [10, 15]);
    assert.equal(checkText(raw, { registry: REG, resolveSourcebook }).structural, 'PASS');
  });
});

const GOLDEN = [
  // [fixture, language, structural, detection, required codes, {code: line}]
  ['en-pass.md', 'en', 'PASS', 'PASS', [], {}],
  ['de-pass.md', 'de', 'PASS', 'PASS', [], {}],
  ['da-pass.md', 'da', 'PASS', 'PASS', [], {}],
  ['quotes-marked.md', 'en', 'PASS', 'PASS', ['DETECT_TOO_SHORT'], { DETECT_TOO_SHORT: 10 }],
  ['unmarked-switch.md', 'en', 'PASS', 'FAIL', ['DETECT_MISMATCH'], { DETECT_MISMATCH: 10 }],
  ['marked-wrong.md', 'en', 'PASS', 'FAIL', ['DETECT_MISMATCH'], { DETECT_MISMATCH: 8 }],
  ['missing-language.md', null, 'FAIL', 'UNKNOWN', ['LANG_MISSING'], {}],
  ['no-front-matter.md', null, 'FAIL', 'UNKNOWN', ['LANG_MISSING'], {}],
  ['invalid-deu.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['invalid-malformed.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['variant-de-1901.md', 'de-1901', 'PASS', 'PASS', [], {}],
  ['variant-de-1996.md', 'de-1996', 'PASS', 'PASS', [], {}],
  ['variant-wrong-prefix.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], {}],
  ['private-base-mismatch.md', 'en-x-khm1812', 'FAIL', 'UNKNOWN', ['PRIVATE_USE_UNREGISTERED'], { PRIVATE_USE_UNREGISTERED: 3 }],
  ['attr-invalid.md', 'en', 'FAIL', 'PASS', ['LANG_ATTR_INVALID'], {}],
  ['short-only.md', 'en', 'PASS', 'UNKNOWN', ['DETECT_TOO_SHORT', 'NO_JUDGEABLE_PROSE'], {}],
  ['no-prose.md', 'da', 'PASS', 'UNKNOWN', ['NO_JUDGEABLE_PROSE'], {}],
  ['unsupported-fr.md', 'fr', 'PASS', 'UNKNOWN', ['DETECT_UNSUPPORTED'], { DETECT_UNSUPPORTED: 6 }],
  ['unsupported-span.md', 'en', 'PASS', 'UNKNOWN', ['DETECT_UNSUPPORTED'], { DETECT_UNSUPPORTED: 8 }],
  ['ambiguous.md', 'da', 'PASS', 'UNKNOWN', ['DETECT_AMBIGUOUS'], { DETECT_AMBIGUOUS: 6 }],
  ['ambiguous-old.md', 'da', 'PASS', 'FAIL', ['DETECT_MISMATCH'], { DETECT_MISMATCH: 6 }],
  ['floor-14-words.md', 'en', 'PASS', 'UNKNOWN', ['DETECT_TOO_SHORT'], {}],
  ['private-too-long.md', null, 'FAIL', 'UNKNOWN', ['LANG_INVALID'], { LANG_INVALID: 3 }],
  ['historical-khm1812.md', 'de-x-khm1812', 'PASS', null, [], {}],
  ['historical-de-1812.md', 'de', 'PASS', null, [], {}],
  ['historical-span.md', 'en', 'PASS', null, [], {}],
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
  for (const name of ['historical-de-1812.md', 'historical-khm1812.md', 'historical-span.md']) {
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
    assert.equal(run('--gate-detection', FX('ambiguous.md'), FX('no-prose.md')).code, 2);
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
    const r = run('--registry', REGISTRY, FX('quotes-marked.md'));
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
describe('S3 private use and S4 inline lang', () => {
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
  test('a 9-character private-use subtag is LANG_INVALID, inline too', () => {
    const reg9 = [{ subtag: 'khm1812', meaning: 'm', base: 'de', owner: 'o' }];
    assert.ok(codes(checkText(doc('de-x-grimm1812', DE), { registry: loadRegistry(reg9) })).includes('LANG_INVALID'));
    const r = checkText(doc('en', `${EN} <span lang="de-x-grimm1812">${DE}</span>`), { registry: REG });
    assert.ok(codes(r).includes('LANG_ATTR_INVALID'));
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
  test('inline lang is checked with its line, on span and div', () => {
    const r = checkText(doc('en', `${EN}\n\n<span lang="deu">${DE}</span>\n\n<div lang="en-x-khm1812">\n${EN}\n</div>`), { registry: REG });
    const bad = r.findings.filter((f) => f.code === 'LANG_ATTR_INVALID');
    assert.deepEqual(bad.map((f) => f.line), [7, 9]);
    assert.equal(r.structural, 'FAIL');
  });
  test('lang attribute in single quotes, unquoted, upper case', () => {
    for (const a of [`lang='de'`, 'lang=de', 'LANG="de"']) {
      const r = checkText(doc('en', `${EN}\n\n<span ${a}>${DE}</span>`));
      assert.equal(r.structural, 'PASS', a);
      assert.equal(r.detection, 'PASS', a);
    }
  });
  test('lang inside code is not markup', () => {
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
  test('link URLs and HTML tags are not judged; link text is', () => {
    const url = 'https://example.org/der-schleusenwaerter-schrieb-die-zahl-neben-die-angabe-vom-vortag-in-das-buch';
    const r = checkText(doc('da', `${DA} [her](${url}) <a href="${url}" title="${DE}">link</a> <${url}>`));
    assert.equal(r.detection, 'PASS');
  });
  test('table prose in any column is judged from the floor', () => {
    for (const column of ['ID', 'Role', 'Status', 'Type', 'Key']) {
      const short = EN.split(' ').slice(0, 14).join(' ');
      const atFloor = EN.split(' ').slice(0, 15).join(' ');
      const r = checkText(doc('de', [DE, '', '| ' + column + ' |', '| --- |', '| ' + short + ' |', '| ' + atFloor + ' |'].join('\n')));
      assert.equal(r.detection, 'FAIL', column);
      assert.equal(finding(r, 'DETECT_TOO_SHORT').line, 9);
      assert.equal(finding(r, 'DETECT_MISMATCH').line, 10);
    }
    const labels = doc('de', '| Role |\n| --- |\n| [Marta](marta.md) |\n| [' + EN + '](role.md) |');
    const file = checkText(labels);
    assert.equal(file.detection, 'FAIL');
    assert.deepEqual(codes(file), ['DETECT_MISMATCH']);
  });
  test('HTML comments are not judged', () => {
    const r = checkText(doc('da', `${DA}\n\n<!--\n${DE}\n-->`));
    assert.equal(r.detection, 'PASS');
  });
  test('a marked span is removed from its paragraph and judged on its own', () => {
    const r = checkText(doc('en', `${EN} <span lang="de">${DE}</span> ${EN}`));
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
  test('a div spanning several paragraphs is one marked segment', () => {
    const r = checkText(doc('en', `${EN}\n\n<div lang="da">\n\n${DA}\n\n${DA}\n\n</div>\n\n${EN}`));
    assert.equal(r.detection, 'PASS');
  });
  test('nested spans: the innermost lang wins', () => {
    const r = checkText(doc('en', `<div lang="de">\n${DE} <span lang="da">${DA}</span> <span class="x">${DE}</span>\n</div>`));
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
  test('an unmarked switch inside a blockquote or list is a mismatch', () => {
    for (const body of [`> ${DE}`, `- ${DE}`, `1. ${DE}`]) {
      const r = checkText(doc('en', `${EN}\n\n${body}`));
      assert.equal(r.detection, 'FAIL', body);
      assert.equal(r.findings.find((f) => f.code === 'DETECT_MISMATCH').line, 7);
    }
  });
  test('short marked quotation is info, not a mismatch', () => {
    const r = checkText(doc('en', `${EN} <span lang="da">Godmorgen, sagde hun.</span>`));
    assert.equal(r.detection, 'PASS');
    assert.ok(codes(r).includes('DETECT_TOO_SHORT'));
  });
  test('letter floor: 15 words but under 24 letters is too short', () => {
    const r = checkText(doc('en', 'a b c d e f g h i j k l m n o p'));
    assert.ok(codes(r).includes('DETECT_TOO_SHORT'));
    assert.equal(r.detection, 'UNKNOWN');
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

  test('case 1: an unclosed <span> does not swallow later paragraphs', () => {
    const { code, f } = one('--gate-detection', BR('case1.md'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(f.structural, 'FAIL');
    assert.equal(finding(f, 'LANG_TAG_UNBALANCED').line, 6);
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 8);
    assert.equal(finding(f, 'DETECT_UNSUPPORTED').line, 6);
    assert.equal(code, 1);
  });
  test('case 2: an English paragraph in a de file is a mismatch even with Grethel and Roth', () => {
    const { code, f } = one('--gate-detection', BR('case2.md'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 6);
    assert.ok(!codes(f).includes('DETECT_AMBIGUOUS'));
    assert.equal(code, 1);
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
  test('case 4: a fence marker inside an HTML comment does not open a fence', () => {
    const { f } = one(BR('case4.md'));
    assert.ok(!codes(f).includes('NO_JUDGEABLE_PROSE'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 7);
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
  test('case 8: a nested quote starts its own paragraph', () => {
    const { f } = one(BR('case8.md'));
    assert.equal(f.detection, 'FAIL');
    assert.equal(finding(f, 'DETECT_MISMATCH').line, 5);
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
    for (const [label, raw] of [['as given', read(name)], ['lead removed', noLead(read(name))]]) {
      const { r, judged } = judge(raw);
      assert.ok(judged.includes(line), `${label}: German paragraph at line ${line} is judged; judged ${judged}`);
      assert.equal(r.detection, 'FAIL', label);
      assert.equal(finding(r, 'DETECT_MISMATCH').line, line, label);
      assert.ok(!codes(r).includes('NO_JUDGEABLE_PROSE'), label);
    }
  };

  test('case 1: "> ```" inside an open fence is code and does not close it', () => germanJudged('case1.md', 11));
  test('case 2: a one-line HTML comment interrupts the paragraph, so "---" is a thematic break', () => germanJudged('case2.md', 7));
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
  test('controls: an unclosed inline "<!--" is literal text; a tag spans lines only within its paragraph', () => {
    const a = judge(doc('en', `${EN} <!-- note\n\n${DE}`));
    assert.ok(a.judged.includes(7), 'paragraph after an unclosed inline comment is judged');
    assert.equal(a.r.detection, 'FAIL');
    const b = judge(doc('en', `${EN} <span\nlang="de">${DE}</span>`));
    assert.equal(b.r.detection, 'PASS', JSON.stringify(b.r.findings));
  });
  test('controls: list content keeps indented text in the item; a lazy line continues a quote paragraph', () => {
    const r = judge(doc('en', `- ${EN}\n\n    ${DE}`));
    assert.equal(r.r.detection, 'FAIL', 'a 4-space paragraph inside a list item is prose');
    const q = judge(doc('en', `> ${EN}\n${EN}`));
    assert.deepEqual(q.judged, [5]);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 3 (fixtures/breaker-r3): block parser edge cases. Each asserts the exact
// segment lines that reached the engine and the line of each finding.
// ---------------------------------------------------------------------------
describe('breaker-r3', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r3', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const lines = (r, code) => r.findings.filter((f) => f.code === code).map((f) => f.line);

  test('case 1: "[Scene 1]: The narrator enters…" is not a link reference definition; it is a judged paragraph', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [4, 6]);
    assert.equal(r.detection, 'FAIL');
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [6]);
  });
  test('case 1 controls: real definitions (with and without title, <dest>) stay excluded', () => {
    for (const def of ['[a]: http://x.org', '[a]: <a b> "Title words here"', "[A b]: /u 'T'", '[a]:/u (t)']) {
      const trace = [];
      checkText(doc('de', `${DE}\n\n${def}`), { trace });
      assert.deepEqual(trace.map((t) => t.line), [5], def);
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
    assert.deepEqual(trace.map((t) => t.line), [5]);
    assert.ok(!codes(r).includes('DETECT_TOO_SHORT'));
  });
  test('case 3: link text wrapped across a soft break is still a link; its URL is never judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, [4]);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.deepEqual(lines(r, 'DETECT_TOO_SHORT'), [6]);
    assert.equal(r.detection, 'PASS');
  });
  test('case 4: consecutive <p> lines are separate segments with their own lines', () => {
    const { r, judged } = judge('case4.md');
    assert.deepEqual(judged, [5]);
    assert.deepEqual(lines(r, 'DETECT_TOO_SHORT'), [4]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [5]);
    assert.equal(r.detection, 'FAIL');
  });
});

// ---------------------------------------------------------------------------
// Breaker round 4 (fixtures/breaker-r4): fixed by moving block and inline classification to a
// pinned CommonMark + GFM parser. Each asserts the exact segment lines that reached the engine.
// ---------------------------------------------------------------------------
describe('breaker-r4', () => {
  const judge = (n) => { const trace = []; const r = checkText(readFileSync(FX(join('breaker-r4', n)), 'utf8'), { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const lines = (r, code) => r.findings.filter((f) => f.code === code).map((f) => f.line);

  test('case 1: a delimiter row with a different column count is not a table; the paragraph is judged', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [5, 7]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [7]);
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

  test('case 1: a span tag split across blockquote lines is a lang span; the German text is de', () => {
    const { r, judged } = judge('case1.md');
    assert.deepEqual(judged, [5]);
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    assert.equal(r.detection, 'PASS');
  });
  test('case 2: image alt text with "[" in inline code is still judged', () => {
    const { r, judged } = judge('case2.md');
    assert.deepEqual(judged, [5, 7]);
    assert.deepEqual(lines(r, 'DETECT_MISMATCH'), [7]);
    assert.equal(r.detection, 'FAIL');
  });
  test('case 3: a bare URL in an HTML block is never judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, []);
    assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'));
    assert.equal(r.detection, 'UNKNOWN');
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
    assert.deepEqual(judged, [7]);
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 7]]);
    assert.equal(r.detection, 'PASS');
  });
  test('case 1 controls: astral alt in a reference image, and astral text inside the span itself', () => {
    const span = `<span lang="de">${DE}</span> [ok](https://example.com/${'a/'.repeat(60)}index.html)`;
    for (const img of [`![${'🎭'.repeat(100)}][r]\n\n[r]: a.png`, `![${'🎭'.repeat(100)}]\n\n[${'🎭'.repeat(100)}]: a.png`, `> ![${'🎭'.repeat(50)}\n> ${'🎭'.repeat(50)}](a.png)`]) {
      const r = checkText(doc('en', `${img}\n\n${span}`));
      assert.equal(r.detection, 'PASS', img.slice(0, 20));
      assert.ok(!codes(r).includes('DETECT_MISMATCH'));
    }
    const r = checkText(doc('en', `${'🎭'.repeat(40)} ${span}`));
    assert.ok(!codes(r).includes('DETECT_MISMATCH'));
  });
  test('case 2: a <pre> nested in a <div> HTML block is never judged', () => {
    const { r, judged } = judge('case2.md');
    assert.deepEqual(judged, []);
    assert.deepEqual(pairs(r), [['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 2 controls: nested script, style, textarea, attributes, unclosed; text around them is still prose', () => {
    for (const [open, close] of [['<script>', '</script>'], ['<style type="text/css">', '</style>'], ['<textarea rows=3>', '</textarea>'], ['<PRE class="x">', '</PRE>'], ['<pre>', '']]) {
      const r = checkText(doc('de', `<div>\n${open}\n${EN}\n${close}\n</div>`));
      assert.equal(r.detection, 'UNKNOWN', open);
      assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'), open);
    }
    const trace = [];
    const r = checkText(doc('de', `<div>\n${DE}\n<pre>\n${EN}\n</pre>\n${EN}\n</div>`), { trace });
    assert.deepEqual(trace.map((t) => t.line), [6, 10]); // <div> is line 5; the <pre> content (line 8) is skipped
    assert.deepEqual(r.findings.filter((f) => f.code === 'DETECT_MISMATCH').map((f) => f.line), [10]);
  });
  test('case 3: inline code inside image alt text is never judged', () => {
    const { r, judged } = judge('case3.md');
    assert.deepEqual(judged, [5]);
    assert.deepEqual(pairs(r), []);
    assert.equal(r.detection, 'PASS');
  });
  test('case 3 controls: alt prose around code, in reference images and in emphasis is still judged', () => {
    for (const img of [`![\`x\` ${EN}](a.png)`, `![${EN} \`y\`][r]\n\n[r]: a.png`, `![*${EN}*](a.png "Title")`, `[![${EN}](a.png)](https://x.org)`]) {
      const r = checkText(doc('de', `${DE}\n\n${img}`));
      assert.deepEqual(r.findings.filter((f) => f.code === 'DETECT_MISMATCH').map((f) => f.line), [7], img.slice(0, 20));
    }
    // HTML inside alt text is not rendered, so a span there is not lang markup.
    const r = checkText(doc('de', `${DE}\n\n![<span lang="en">${EN}</span>](a.png)`));
    assert.equal(r.detection, 'FAIL');
  });
  test('case 4: modern Danish with "brod" and "Grethel" in a de file is a mismatch (1812 guard removed)', () => {
    const { r, judged } = judge('case4.md');
    assert.deepEqual(judged, [5, 7]);
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 7]]);
    assert.equal(r.detection, 'FAIL');
  });
  test('case 4 regression: every 1812 fixture is PASS or UNKNOWN, never FAIL, with and without the registry', () => {
    for (const name of ['historical-de-1812.md', 'historical-khm1812.md', 'historical-span.md']) {
      for (const registry of [REG, []]) {
        const r = checkText(readFileSync(FX(name), 'utf8'), { registry });
        assert.notEqual(r.detection, 'FAIL', name);
        assert.ok(!codes(r).includes('DETECT_MISMATCH'), name);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Breaker round 7 (fixtures/breaker-r7), referee round 9: HTML is tokenized by the pinned HTML5
// tokenizer (parse5-sax-parser), and text comes from the parsers' decoded values.
// ---------------------------------------------------------------------------
describe('breaker-r7', () => {
  const read = (n) => readFileSync(FX(join('breaker-r7', n)), 'utf8');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);
  const FOURTEEN = 'This short English sentence actually contains fourteen words and therefore stays below the floor';

  test('case 1: a multi-line <div> tag in a blockquote keeps its ">"; its lang is read', () => {
    const { r, judged } = judge(read('case1.md'));
    assert.deepEqual(judged, [5]);
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 5]]);
    assert.equal(r.detection, 'FAIL');
    const bad = checkText(read('case1.md').replace('lang="de"', 'lang="deu"'));
    assert.deepEqual(bad.findings.filter((f) => f.code === 'LANG_ATTR_INVALID').map((f) => f.line), [5]);
    assert.equal(bad.structural, 'FAIL');
  });
  test('case 1 control: the same div nested two quotes deep, with German inside, passes', () => {
    const r = checkText(doc('en', `${EN}\n\n> > <div\n> >   lang="de"\n> >     >\n> >   ${DE}\n> > </div>`));
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
  test('case 2: inline code in image alt text is excluded even when the alt text holds a link', () => {
    const { r, judged } = judge(read('case2.md'));
    assert.deepEqual(judged, []);
    assert.ok(codes(r).includes('NO_JUDGEABLE_PROSE'));
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 2 control: alt prose around a link (and the link text) is still judged', () => {
    const r = checkText(doc('de', `${DE}\n\n![${EN} [x](/y)](a.png)`));
    assert.deepEqual(r.findings.filter((f) => f.code === 'DETECT_MISMATCH').map((f) => f.line), [7]);
  });
  test('case 3: markup and prose after </pre> on the same line are processed', () => {
    const { r, judged } = judge(read('case3.md'));
    assert.deepEqual(judged, [5]);
    assert.deepEqual(pairs(r), [['LANG_ATTR_INVALID', 5], ['DETECT_MISMATCH', 5]]);
    assert.equal(r.structural, 'FAIL');
    assert.equal(r.detection, 'FAIL');
  });
  test('case 3 controls: after </script> text is prose; inside <pre> it is not', () => {
    assert.equal(checkText(doc('de', `<script>x = 1</script> ${EN}`)).detection, 'FAIL');
    assert.equal(checkText(doc('de', `<pre>${EN}</pre>`)).detection, 'UNKNOWN');
  });
  test('case 4: "<!--" inside <textarea> (RCDATA) does not start a comment', () => {
    const { r, judged } = judge(read('case4.md'));
    assert.deepEqual(judged, [8]);
    assert.deepEqual(pairs(r), [['LANG_ATTR_INVALID', 7], ['DETECT_MISMATCH', 8]]);
  });
  test('case 4 controls: "<!--" in <style> (RAWTEXT) is not a comment; a real comment is still excluded', () => {
    assert.deepEqual(pairs(checkText(doc('de', `<div>\n<style>a <!-- b</style>\n${EN}\n</div>`))), [['DETECT_MISMATCH', 7]]);
    assert.equal(checkText(doc('de', `<div>\n<!-- ${EN} -->\n</div>`)).detection, 'UNKNOWN');
  });
  test('case 5: named entities are decoded before words are counted', () => {
    const { r, judged } = judge(read('case5.md'));
    assert.deepEqual(judged, []);
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 5], ['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 5 controls: entities in an HTML block and in a lang attribute are decoded too', () => {
    assert.ok(codes(checkText(doc('en', `<div>\n${FOURTEEN} &copy; &sect; 2026.\n</div>`))).includes('DETECT_TOO_SHORT'));
    const r = checkText(doc('en', `${EN}\n\n<span lang="d&#101;">${DE}</span>`));
    assert.equal(r.structural, 'PASS');
    assert.equal(r.detection, 'PASS', JSON.stringify(r.findings));
  });
});

// ---------------------------------------------------------------------------
// Breaker round 8 (fixtures/breaker-r8), referee round 10.
// ---------------------------------------------------------------------------
describe('breaker-r8', () => {
  const read = (n) => readFileSync(FX(join('breaker-r8', n)), 'utf8');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, judged: trace.map((t) => t.line) }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 1: HTML <code> is code and is never judged', () => {
    const { r, judged } = judge(read('case1.md'));
    assert.deepEqual(judged, []);
    assert.deepEqual(pairs(r), [['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 1 controls: <kbd>, <samp>, <var> and inline <code> are excluded; prose around them is judged', () => {
    for (const el of ['kbd', 'samp', 'var', 'code']) {
      assert.equal(checkText(doc('en', `<div><${el}>${DE}</${el}></div>`)).detection, 'UNKNOWN', el);
      assert.equal(checkText(doc('en', `Run <${el}>${DE}</${el}> now.`)).detection, 'UNKNOWN', el);
    }
    assert.equal(checkText(doc('de', `Run <code>x</code> ${EN}`)).detection, 'FAIL');
  });
  test('case 2: &NewLine; does not move text onto an earlier line', () => {
    const { r, judged } = judge(read('case2.md'));
    assert.deepEqual(judged, [8]);
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 8]]);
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
  test('case 3 controls: intraword <em> and literal underscores do not split; emphasis between words does', () => {
    const THIRTEEN = 'This short English sentence contains thirteen words and looks completely un%believ%ably simple today.';
    for (const [open, close] of [['<em>', '</em>'], ['_', '_'], ['**', '**']]) {
      const r = checkText(doc('en', THIRTEEN.replace('%', open).replace('%', close)));
      assert.ok(codes(r).includes('DETECT_TOO_SHORT'), open);
    }
    const r = checkText(doc('en', 'This short English sentence contains *fifteen* words and looks completely un *believ* ably simple today.'));
    assert.ok(!codes(r).includes('DETECT_TOO_SHORT'), JSON.stringify(r.findings));
  });
  test('case 4: a span split over HTML blocks of one element still marks its text', () => {
    const { r } = judge(read('case4.md'));
    assert.deepEqual(pairs(r), []);
    assert.equal(r.detection, 'PASS');
  });
  test('case 4 controls: a span ends with its containing element, and with its Markdown paragraph', () => {
    // Closed by </div>: the English after it is the file's language again.
    assert.equal(checkText(doc('en', `<div><span lang="de">\n${DE}\n</div>\n\n${EN}`)).detection, 'PASS');
    // Unclosed in a Markdown paragraph: the next paragraph is not swallowed.
    assert.equal(checkText(doc('en', `Hallo <span lang="de">da.\n\n${EN}`)).detection, 'PASS');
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
  test('case 2: an unjudged element stays open across a blank line', () => {
    const r = checkText(read('case2.md'));
    assert.deepEqual(pairs(r), [['NO_JUDGEABLE_PROSE', null]]);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 2 controls: skip persists from a paragraph into an HTML block, and prose after the close is judged', () => {
    for (const el of ['kbd', 'samp', 'var', 'pre']) {
      assert.equal(checkText(doc('en', `<${el}>\nx\n\n${DE}\n</${el}>`)).detection, 'UNKNOWN', el);
    }
    assert.equal(checkText(doc('en', `Run <code>x\n\n<div>\n${DE}\n</div>\n\n</code> done.`)).detection, 'UNKNOWN');
    assert.equal(checkText(doc('de', `<code>\nx\n\ny\n</code>\n\n${EN}`)).detection, 'FAIL');
  });
  test('case 3: shortened slots never split a word before intraword markup', () => {
    const r = checkText(read('case3.md'));
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 5], ['NO_JUDGEABLE_PROSE', null]]);
    assert.match(r.findings[0].message, /: 8 words/);
    assert.equal(r.detection, 'UNKNOWN');
  });
  test('case 3 controls: entities before joining tags, intraword links and escapes stay one word', () => {
    const words = (body) => Number(checkText(doc('de', body)).findings[0].message.match(/(\d+) words/)[1]);
    assert.equal(words('<em>Stra&szlig;en</em>verkehr und <b>F&uuml;r</b>sorge'), 3);
    assert.equal(words('[Stra&szlig;en](https://x.example)verkehr und [F&uuml;r][r]sorge\n\n[r]: https://y.example'), 3);
    assert.equal(words('*Stra\\_ssen*verkehr und \\*Sterne*sicht'), 3);
    assert.equal(words('*Stra&szlig;en* verkehr und [F&uuml;r](https://x.example) sorge'), 5);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 10 (fixtures/breaker-r10), referee round 12: HTML state is document-wide (one
// context holds the tokenizer mode, skip state, element stack and paragraph identity), joins are
// explicit, and an unexpected exception still yields JSON.
// ---------------------------------------------------------------------------
describe('breaker-r10', () => {
  const BR = (n) => FX(join('breaker-r10', n));
  const read = (n) => readFileSync(BR(n), 'utf8');
  const judge = (raw) => { const trace = []; const r = checkText(raw, { trace }); return { r, trace }; };
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);
  const sink = () => { let s = ''; return { write: (x) => { s += x; }, get text() { return s; } }; };

  test('case 1: a raw-text element resumes its tokenizer mode across blank-line HTML blocks and never nests', () => {
    const { r } = judge(read('case1.md'));
    assert.deepEqual(pairs(r), [['LANG_ATTR_INVALID', 15], ['DETECT_MISMATCH', 15]]);
    assert.equal(r.structural, 'FAIL');
    assert.equal(r.detection, 'FAIL');
    assert.equal(run(BR('case1.md')).code, 1);
  });
  test('case 1 controls: script, style, title and xmp do not nest; inline <textarea> in a paragraph does not either', () => {
    for (const el of ['script', 'style', 'title', 'xmp', 'textarea']) {
      const r = checkText(doc('de', `<div>\n<${el}>\nx\n\n<div>a <${el}> b</div>\n</${el}>\n</div>\n\n${EN}`));
      assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 13]], el);
    }
    // Inside the raw-text element, a lang span is text, not markup.
    assert.equal(checkText(doc('de', `<form>\n<textarea>\n\n<span lang="999">x</span>\n</textarea>\n</form>\n\n${DE}`)).structural, 'PASS');
    assert.deepEqual(pairs(checkText(doc('de', `Type <textarea>a <textarea> b</textarea> then ${EN}`))), [['DETECT_MISMATCH', 5]]);
    // pre still nests (it is not raw text).
    assert.equal(checkText(doc('de', `<pre>\n<pre>x</pre>\n${EN}\n</pre>`)).detection, 'UNKNOWN');
  });
  test('case 2: whitespace after a joining tag breaks the join', () => {
    const { r, trace } = judge(read('case2.md'));
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 7]]);
    assert.deepEqual(trace.map((t) => [t.line, t.words]), [[5, 17], [7, 15]]);
  });
  test('case 2 controls: a join holds only across the tag; any whitespace on either side breaks it', () => {
    const words = (body) => Number(checkText(doc('de', body)).findings[0].message.match(/(\d+) words/)[1]);
    assert.equal(words('un<em>believ</em>ably und so'), 3);
    assert.equal(words('eins <em>zwei</em>\ndrei'), 3);
    assert.equal(words('eins<em>\nzwei</em>drei'), 2);
    assert.equal(words('<div>\neins <b>zwei</b>\ndrei\n</div>'), 3);
    assert.equal(words('<div>\neins<b>zwei</b>drei\n</div>'), 1);
  });
  test('case 3: one <p> split across blank-line HTML blocks is one segment', () => {
    const { r, trace } = judge(read('case3.md'));
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 8]]);
    assert.deepEqual(trace.map((t) => [t.line, t.words]), [[5, 17], [8, 23]]);
  });
  test('case 3 controls: block-level tags and Markdown blocks still end the paragraph', () => {
    const half = 'This English half has exactly ten words in it, see.';
    // Two <p> elements in separate HTML blocks: two short segments.
    assert.deepEqual(pairs(checkText(doc('de', `<p>${half}</p>\n\n<p>${half}</p>`))), [['DETECT_TOO_SHORT', 5], ['DETECT_TOO_SHORT', 7], ['NO_JUDGEABLE_PROSE', null]]);
    // A Markdown paragraph between two pieces of HTML ends the first paragraph.
    const r = checkText(doc('de', `<p>\n${half}\n\n${DE}\n\n<em>${half}</em>\n</p>`));
    assert.deepEqual(pairs(r), [['DETECT_TOO_SHORT', 6], ['DETECT_TOO_SHORT', 10]]);
  });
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
    const boom = (raw, opts) => { if (raw.includes('Dieser')) throw new TypeError('boom'); return checkText(raw, opts); };
    const code = main([BR('case2.md'), FX('en-pass.md')], { stdout: out, stderr: err, check: boom });
    assert.equal(code, 1);
    const files = JSON.parse(out.text).files;
    assert.equal(files.length, 2);
    assert.equal(files[0].structural, 'FAIL');
    assert.equal(files[0].detection, 'UNKNOWN');
    assert.deepEqual(pairs(files[0]), [['INTERNAL_ERROR', null]]);
    assert.match(files[0].findings[0].message, /TypeError: boom/);
    assert.equal(files[1].structural, 'PASS');
    // An unreadable file still wins with exit 2.
    assert.equal(main([BR('case2.md'), FX('does-not-exist.md')], { stdout: sink(), stderr: sink(), check: boom }), 2);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 11 (fixtures/breaker-r11), referee round 13: one document-wide element stack.
// Every start and end tag updates it the same way, in an HTML block or inline; an end tag pops
// only up to its own matching open element; a stray end tag is ignored (HTML5).
// ---------------------------------------------------------------------------
describe('breaker-r11', () => {
  const BR = (n) => FX(join('breaker-r11', n));
  const pairs = (r) => r.findings.map((f) => [f.code, f.line]);

  test('case 1: an inline <ins><blockquote> is on the stack, so its HTML-block </blockquote> does not unwind <div lang>', () => {
    const r = checkText(readFileSync(BR('case1.md'), 'utf8'));
    assert.deepEqual(pairs(r), []);
    assert.equal(r.structural, 'PASS');
    assert.equal(r.detection, 'PASS');
    const cli = run('--gate-detection', BR('case1.md'));
    assert.equal(cli.code, 0);
    assert.deepEqual(cli.json.files[0].findings, []);
  });
  test('case 2: unmarked English after the inner </blockquote></ins> is still inside <div lang="de">', () => {
    const r = checkText(readFileSync(BR('case2.md'), 'utf8'));
    assert.deepEqual(pairs(r), [['DETECT_MISMATCH', 6]]);
    assert.equal(r.detection, 'FAIL');
    const cli = run('--gate-detection', BR('case2.md'));
    assert.equal(cli.code, 1);
    assert.deepEqual(pairs(cli.json.files[0]), [['DETECT_MISMATCH', 6]]);
  });
  test('controls: inline and HTML-block tags update the stack the same way', () => {
    // The same open tags as an HTML block and inline in a paragraph give the same result.
    // (A second, distinct German text: franc's margin drops on one text repeated twice.)
    const DE2 = 'Dies ist ein zweiter deutscher Absatz mit weit mehr als fünfzehn Wörtern, der ebenfalls vollständig auf Deutsch im selben Abschnitt steht.';
    const asBlock = `<blockquote>\n<div lang="de">\n\n<blockquote>\n\n${DE}\n\n</blockquote>\n\n${DE2}\n\n</div>\n</blockquote>\n\n${EN}`;
    const inline = `<blockquote>\n<div lang="de">\n\n<ins><blockquote>\n${DE}\n\n</blockquote></ins>\n\n${DE2}\n\n</div>\n</blockquote>\n\n${EN}`;
    assert.deepEqual(pairs(checkText(doc('en', asBlock))), []);
    assert.deepEqual(pairs(checkText(doc('en', inline))), []);
    // A matched end tag pops its own element only: text after </div> is the file's language again.
    assert.deepEqual(pairs(checkText(doc('en', `<div lang="de">\n\n<ins><blockquote>\n${DE}\n\n</blockquote></ins>\n\n</div>\n\n${EN}`))), []);
    // An end tag closes the elements still open inside its element.
    assert.deepEqual(pairs(checkText(doc('en', `<div lang="de">\n<blockquote>\n\n${DE}\n\n</div>\n\n${EN}`))), []);
  });
  test('controls: a stray end tag is ignored and never unwinds past other elements', () => {
    // Stray </blockquote> as an HTML block inside <div lang="de">.
    assert.deepEqual(pairs(checkText(doc('en', `<div lang="de">\n\n</blockquote>\n\n${DE}\n\n</div>`))), []);
    assert.deepEqual(pairs(checkText(doc('en', `<div lang="de">\n\n</blockquote>\n\n${EN}\n\n</div>`))), [['DETECT_MISMATCH', 5]]);
    // Stray inline </section> and </ins> in a paragraph inside <div lang="de"> (no such element is open).
    assert.deepEqual(pairs(checkText(doc('en', `<blockquote>\n<div lang="de">\n\nkurz </ins></section> hier\n\n${EN}\n\n</div>\n</blockquote>`))), [['DETECT_MISMATCH', 6]]);
    // But an inline end tag whose element is open does close it, and the elements inside it (HTML5):
    // the English after it is outside <div lang="de">.
    const closed = checkText(doc('en', `<blockquote>\n<div lang="de">\n\nkurz </blockquote> hier\n\n${EN}\n\n</div>`));
    assert.equal(closed.detection, 'PASS');
    assert.ok(!codes(closed).includes('DETECT_MISMATCH'));
    // A stray end tag of a different name never closes an open <span lang>.
    assert.deepEqual(pairs(checkText(doc('en', `<span lang="de">${DE.slice(0, 60)} </em></div> ${DE.slice(60)}</span>`))), [['LANG_TAG_UNBALANCED', 5]]);
  });
});

// ---------------------------------------------------------------------------
// Breaker round 12 (fixtures/breaker-r12), referee round 14: three rules.
//   1. Every block-level tag starts a new paragraph segment wherever it appears.
//   2. Every character inside markup (tags, comments, link destinations, newlines in them) is a join.
//   3. Only whitespace in the rendered text separates words.
// ---------------------------------------------------------------------------
describe('breaker-r12', () => {
  const BR = (n) => FX(join('breaker-r12', n));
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
  const EIGHT_A = 'Through these eight words we explain the question.';
  const EIGHT_B = 'Without those eight words they would finish nothing.';
  const expectUnknown = (file, lines) => {
    const r = checkText(readFileSync(BR(file), 'utf8'));
    assert.equal(r.detection, 'UNKNOWN');
    assert.deepEqual(r.findings.map((f) => [f.code, f.line]), [...lines.map((l) => ['DETECT_TOO_SHORT', l]), ['NO_JUDGEABLE_PROSE', null]]);
    const cli = run('--gate-detection', BR(file));
    assert.equal(cli.code, 2);
    assert.equal(cli.json.files[0].detection, 'UNKNOWN');
  };

  test('case 1: a mid-line </p><p> splits the Markdown paragraph into two 8-word segments', () => {
    expectUnknown('case1.md', [5, 6]);
    assert.deepEqual(wordCounts(readFileSync(BR('case1.md'), 'utf8')), [8, 8]);
  });
  test('case 2: a newline inside an intraword <a …> is a join, so 14 words', () => {
    expectUnknown('case2.md', [5]);
    assert.deepEqual(wordCounts(readFileSync(BR('case2.md'), 'utf8')), [14]);
  });
  test('case 3: an intraword comment is a join, so 14 words', () => {
    expectUnknown('case3.md', [5]);
    assert.deepEqual(wordCounts(readFileSync(BR('case3.md'), 'utf8')), [14]);
  });

  test('controls rule 1: every block-level tag splits, inline or in a block; a joining tag does not', () => {
    for (const tag of ['</p><p>', '<hr>', '<div>', '</div>', '<br><li>', '<h2>', '<blockquote>', '<table>']) {
      assert.deepEqual(wordCounts(doc('en', `${EIGHT_A} ${tag} ${EIGHT_B}`)), [8, 8], tag);
      assert.deepEqual(wordCounts(doc('en', `${EIGHT_A}${tag}\n${EIGHT_B}`)), [8, 8], tag);
    }
    // The same inside an HTML block.
    assert.deepEqual(wordCounts(doc('en', `<p>${EIGHT_A}</p><p>${EIGHT_B}</p>`)), [8, 8]);
    assert.deepEqual(wordCounts(doc('en', `<div>${EIGHT_A}<hr>${EIGHT_B}</div>`)), [8, 8]);
    // Inline formatting and other phrasing tags never split the paragraph: one 16-word segment.
    for (const tag of ['<em>', '</em>', '<span>', '<a href="x">', '<br>', '<img src="x">']) {
      assert.deepEqual(wordCounts(doc('en', `${EIGHT_A} ${tag} ${EIGHT_B}`)), [16], tag);
    }
    // Two long halves split by a block tag are each judged.
    const r = checkText(doc('en', `${EN}</p><p>${EN.replace('keeper', 'warden')}`));
    assert.equal(r.detection, 'PASS');
    assert.deepEqual(r.findings, []);
  });
  test('controls rule 2: every character inside markup is a join, newlines included', () => {
    // Tags, newline anywhere inside, in a paragraph and in an HTML block.
    // (Never a line that starts with ">": that opens a blockquote, which interrupts the paragraph.)
    assert.deepEqual(wordCounts(doc('en', S14('<a\nhref="https://example.com"\ntitle="t">').replace('believ', 'believ</a>'))), [14]);
    assert.deepEqual(wordCounts(doc('en', S14('<em\nclass="x">').replace('believ', 'believ</em>'))), [14]);
    assert.deepEqual(wordCounts(doc('en', `<p>${S14('<a\nhref="x"\n>').replace('believ', 'believ</a>')}</p>`)), [14]);
    assert.deepEqual(wordCounts(doc('en', `> ${S14('<a\n> href="x">').replace('believ', 'believ</a>')}`)), [14]);
    // Markdown link destination and title, with a newline inside them.
    assert.deepEqual(wordCounts(doc('en', S14('[').replace('believ', 'believ](\nhttps://example.com)'))), [14]);
    assert.deepEqual(wordCounts(doc('en', S14('[').replace('believ', 'believ](https://example.com "a\ntitle")'))), [14]);
    // Comments, inline (one line or several), in an HTML block, and processing instructions.
    assert.deepEqual(wordCounts(doc('en', S14('<!--\nnote\n-->'))), [14]);
    assert.deepEqual(wordCounts(doc('en', `<p>${S14('<!-- note -->')}</p>`)), [14]);
    assert.deepEqual(wordCounts(doc('en', `<div>\n${S14('<!--\nnote\n-->')}\n</div>`)), [14]);
    assert.deepEqual(wordCounts(doc('en', S14('<?pi x?>'))), [14]);
  });
  test('controls rule 3: whitespace in the rendered text still separates words', () => {
    // The 15-word floor is met when the rendered text has whitespace around the markup.
    // (Never a line that starts with "<!--": that opens an HTML block, which interrupts the paragraph.)
    for (const j of [' <!-- note --> ', ' <a\nhref="x">', '<!-- note -->\n', '<!-- note --> ', ' <em>']) {
      assert.deepEqual(wordCounts(doc('en', S14(j))), [15], JSON.stringify(j));
    }
    assert.deepEqual(wordCounts(doc('en', S14(' [').replace('believ', 'believ](\nhttps://example.com)'))), [15]);
    // A soft line break in the text itself is whitespace.
    assert.deepEqual(wordCounts(doc('en', S14('\n'))), [15]);
    // A non-joining tag (a line break, an image) is a word break, even with a newline inside it.
    assert.deepEqual(wordCounts(doc('en', S14('<br\nclass="x">'))), [15]);
    assert.deepEqual(wordCounts(doc('en', S14('<img\nsrc="x">'))), [15]);
    // The 14-word fixtures at the floor (no markup) are unchanged.
    assert.deepEqual(wordCounts(readFileSync(FX('floor-14-words.md'), 'utf8')), [14]);
    assert.deepEqual(wordCounts(readFileSync(FX('floor-15-words.md'), 'utf8')), [15]);
  });
});

describe('German acceptance round 13', () => {
  const fixture = (name) => FX(join('german-round-13', name));
  const result = (raw, options = {}) => checkText(raw, { path: 'example.md', details: true, ...options });

  test('long paragraphs report the aggregate and every part, with original UTF-8 byte ranges', () => {
    const raw = ('\uFEFF' + doc('de', '## Gr\u00fc\u00dfe \u{1F3AD}\n\n' + DE + ' ' + DE + ' ' + EN + ' ' + EN)).replaceAll('\n', '\r\n');
    const r = result(raw);
    assert.equal(r.detection, 'FAIL');
    const [paragraph] = r.passages;
    assert.equal(paragraph.verdict, 'mismatch');
    assert.equal(paragraph.section, 'Grüße 🎭');
    const bytes = Buffer.from(raw);
    assert.equal(paragraph.span.start, bytes.indexOf(DE));
    assert.equal(paragraph.span.end, Buffer.byteLength(raw.trimEnd()));
    assert.ok(paragraph.parts.length >= 8);
    assert.ok(paragraph.parts.some((p) => p.verdict === 'match'));
    assert.ok(paragraph.parts.some((p) => p.verdict === 'mismatch'));
    for (const [i, part] of paragraph.parts.entries()) {
      assert.equal(part.file, 'example.md');
      assert.equal(part.declared, 'de');
      assert.equal(typeof part.margin, 'number');
      assert.ok(part.detected);
      const slice = bytes.subarray(part.span.start, part.span.end).toString();
      assert.equal(slice, slice.trim());
      assert.ok(slice.split(/\s+/).length >= 15);
      if (i) assert.ok(paragraph.parts[i - 1].span.end < part.span.start);
    }
  });

  test('source byte spans include complete decoded entities and Markdown escapes', () => {
    const body = 'Stra&szlig;en sind sch&ouml;n\\!';
    const raw = doc('de', '## Gr\u00fc\u00dfe \u{1F3AD}\n\n' + body);
    const [passage] = result(raw).passages;
    assert.equal(Buffer.from(raw).subarray(passage.span.start, passage.span.end).toString(), body);
  });

  test('above-floor uncertainty survives a matching paragraph, and short prose remains advisory', () => {
    const ambiguous = readFileSync(FX('ambiguous.md'), 'utf8').trim().split(/\r?\n\r?\n/).at(-1);
    const r = result(doc('de', DE + '\n\n' + ambiguous));
    assert.equal(r.detection, 'UNKNOWN');
    assert.equal(r.passages[0].verdict, 'match');
    assert.equal(r.passages[1].verdict, 'undetermined');
    assert.equal(result(doc('de', DE + '\n\nKurz.')).detection, 'PASS');
  });

  test('undetermined parts say whether the declared base language ranked first', () => {
    const mixed = readFileSync(FX('ambiguous.md'), 'utf8').trim().split(/\r?\n\r?\n/).at(-1);
    for (const [language, declaredTop] of [['da-DK', true], ['de', false]]) {
      const { detection, passages } = result(doc(language, `${mixed} ${mixed}`));
      assert.equal(detection, 'UNKNOWN');
      assert.equal(passages[0].verdict, 'undetermined');
      assert.equal(passages[0].declared_top, declaredTop);
      assert.deepEqual(passages[0].parts.map(({ verdict, declared_top }) => [verdict, declared_top]),
        [['undetermined', declaredTop], ['undetermined', declaredTop]]);
    }
    assert.equal(result(doc('de', 'Kurz.')).passages[0].declared_top, false);
    assert.equal(finding(run(FX('ambiguous.md')).json.files[0], 'DETECT_AMBIGUOUS').declared_top, true);
  });

  test('paragraphs split at 30 words into two judgeable parts', () => {
    const german = DE.split(' ').slice(0, 15);
    const english = EN.split(' ').slice(0, 15);
    const [below] = result(doc('de', [...german.slice(0, 14), ...english].join(' '))).passages;
    assert.equal(below.parts, undefined);
    const [atFloor] = result(doc('de', [...german, ...english].join(' '))).passages;
    assert.equal(atFloor.parts.length, 2);
    assert.equal(atFloor.parts[1].verdict, 'mismatch');
    assert.equal(atFloor.verdict, 'mismatch');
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
    assert.equal(code, 0);
    assert.deepEqual(json.files.map(({ path }) => path), [join(dir, 'element.md'), join(dir, 'play.md')]);
    const [element, play] = json.files;
    assert.equal(element.structural, 'PASS');
    assert.equal(play.structural, 'PASS');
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

  test('unclosed, stray and misnested span or div tags fail structurally', () => {
    for (const body of ['<div lang="de">kurz', '</span>', '<div><span lang="de">kurz</div></span>']) {
      const r = result(doc('de', body));
      assert.equal(r.structural, 'FAIL');
      assert.ok(codes(r).includes('LANG_TAG_UNBALANCED'));
    }
    assert.equal(result(doc('de', '<div lang="de"><span lang="en">' + EN + '</span></div>')).structural, 'PASS');
  });

  test('exact exemptions retain their reason and report unused ranges', () => {
    const raw = doc('de', EN);
    const [paragraph] = result(raw).passages;
    const target = paragraph.parts[0].span;
    const exempt = result(raw, { exemptions: [{ span: target, text_hash: textHash(raw, target), reason: 'English source excerpt' }] });
    assert.equal(exempt.passages[0].parts[0].verdict, 'exempt');
    assert.equal(exempt.passages[0].parts[0].reason, 'English source excerpt');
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

  test('table prose is checked, header rows are skipped, and JSON is sorted', () => {
    const cli = run('--json', fixture('table-en.md'), fixture('table-de.md'));
    assert.equal(cli.json.schema, 'result@1');
    assert.deepEqual(cli.json.files.map((f) => f.detection), ['FAIL', 'FAIL']);
    for (const file of cli.json.files) {
      assert.equal(file.findings.length, 2);
      const [first, cell] = file.findings;
      assert.equal(first.line, 9);
      assert.equal(first.verdict, 'mismatch');
      assert.equal(cell.line, 9);
      assert.equal(cell.file, file.path);
      assert.equal(cell.section, 'Company');
      assert.equal(cell.declared, 'de');
      const body = readFileSync(file.path).subarray(cell.span.start, cell.span.end).toString();
      assert.match(body, /^(Die Reisenden|The porter)/);
    }
  });

  test('fixed dependency labels are excluded while trailing authored prose is checked', () => {
    const raw = doc('de', '- Uses (required) [Long English label for the borrowed material used by the actors at the station](other.md) ' + DE +
      '\n- Lender: source at ' + 'a'.repeat(40) + ' ' + DE);
    const r = result(raw);
    assert.equal(r.detection, 'PASS');
    for (const passage of r.passages) {
      const body = Buffer.from(raw).subarray(passage.span.start, passage.span.end).toString();
      assert.equal(body, DE);
    }
  });
});
