import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check-persona.ts', import.meta.url));
const persona = `---
title: "Mara Lin: Night Watch"
type: persona
---

# Mara Lin

## Taxonomy

Human

## Owner

Night Watch.

## Projection

She greets visitors from the doorway.

## Action

She sets the lantern down, inviting the visitor to approach.

## Shadow

She mistakes a quiet voice for a trustworthy one.

## Tell

Her thumb rubs the lantern's seam.
`;

function workspace(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'khai-persona-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  return cwd;
}

function run(cwd: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [checker, ...args], { cwd, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

test('accepts a compliant Persona from a different working directory', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'night watch.md'), persona);
  const result = run(cwd, 'night watch.md');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Persona structure check passed/u);
  assert.equal(result.stderr, '');
});

test('reminds the author to review TO PAST once after a successful batch', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'first.md'), persona);
  writeFileSync(join(cwd, 'second.md'), persona);

  const result = run(cwd, 'first.md', 'second.md');

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /first\.md: Persona structure check passed/u);
  assert.match(result.stdout, /second\.md: Persona structure check passed/u);
  const review = result.stdout.match(/Before handoff, .*references\/persona\.md.*TO PAST.*played alone\./gu);
  assert.equal(review?.length, 1);
});

test('accepts a BOM, CRLF, block-scalar title, extra metadata and Markdown lists', t => {
  const cwd = workspace(t);
  const document = persona
    .replace('title: "Mara Lin: Night Watch"', 'title: >-\n  Mara Lin: Night Watch\nrevision: 2')
    .replace('Human', '- Human')
    .replaceAll('\n', '\r\n');
  writeFileSync(join(cwd, 'persona.md'), '\uFEFF' + document);
  const result = run(cwd, 'persona.md');
  assert.equal(result.status, 0, result.stderr);
});

const failures: Array<{ name: string; document: string; diagnostic: RegExp }> = [
  { name: 'missing front matter', document: persona.split('---\n')[2], diagnostic: /persona\.md:1: Start the file/u },
  { name: 'unclosed front matter', document: persona.replace('\n---\n', '\n'), diagnostic: /Close the YAML/u },
  { name: 'malformed YAML', document: persona.replace('title:', 'title: ['), diagnostic: /^persona\.md:[1-9]\d*: YAML front matter:/u },
  { name: 'duplicate YAML key', document: persona.replace('title:', 'title: Mara\ntitle:'), diagnostic: /Map keys must be unique/u },
  { name: 'undefined YAML alias', document: persona.replace('title:', 'revision: *missing\ntitle:'), diagnostic: /Define the anchor "&missing"/u },
  { name: 'non-mapping YAML', document: persona.replace('title: "Mara Lin: Night Watch"\ntype: persona', '- Mara'), diagnostic: /Use a YAML mapping/u },
  { name: 'missing title', document: persona.replace('title:', 'name:'), diagnostic: /Add required YAML metadata "title"/u },
  { name: 'blank title', document: persona.replace('"Mara Lin: Night Watch"', '"  "'), diagnostic: /Set YAML metadata "title"/u },
  { name: 'wrong title type', document: persona.replace('"Mara Lin: Night Watch"', '42'), diagnostic: /Set YAML metadata "title"/u },
  { name: 'null title', document: persona.replace(' "Mara Lin: Night Watch"', ''), diagnostic: /persona\.md:2: Set YAML metadata/u },
  { name: 'missing object type', document: persona.replace('type: persona\n', ''), diagnostic: /Add required YAML metadata "type"/u },
  { name: 'wrong object type', document: persona.replace('type: persona', 'type: position'), diagnostic: /Set YAML metadata "type" to "persona"/u },
  { name: 'missing section', document: persona.replace('## Owner\n\nNight Watch.\n\n', ''), diagnostic: /Add the required "## Owner"/u },
  { name: 'reordered sections', document: persona.replace('## Taxonomy', '## Owner').replace('## Owner\n\nNight Watch', '## Taxonomy\n\nNight Watch'), diagnostic: /Move "## Taxonomy" before "## Owner"/u },
  { name: 'duplicate section', document: persona + '\n## Tell\n\nShe blinks.\n', diagnostic: /Keep only one "## Tell"/u },
  { name: 'unexpected section', document: persona + '\n## Extra\n\nNotes.\n', diagnostic: /Unexpected level-two heading "## Extra"/u },
  { name: 'wrong heading depth', document: persona.replace('## Owner', '### Owner'), diagnostic: /Add the required "## Owner"/u },
  { name: 'wrong heading spelling', document: persona.replace('## Owner', '## owner'), diagnostic: /Unexpected level-two heading "## owner"/u },
  { name: 'section inside fenced code', document: persona.replace('## Owner\n\nNight Watch.', '```md\n## Owner\n\nNight Watch.\n```'), diagnostic: /Add the required "## Owner"/u },
  { name: 'section inside a quotation', document: persona.replace('## Owner\n\nNight Watch.', '> ## Owner\n> Night Watch.'), diagnostic: /Add the required "## Owner"/u },
  { name: 'empty section', document: persona.replace('Night Watch.\n', ''), diagnostic: /Add content under "## Owner"/u },
  { name: 'comment-only section', document: persona.replace('Night Watch.\n', '<!-- TODO -->\n'), diagnostic: /Add content under "## Owner"/u },
  { name: 'heading-only section', document: persona.replace('Night Watch.\n', '### Night Watch\n'), diagnostic: /Add content under "## Owner"/u },
];

for (const { name, document, diagnostic } of failures) {
  test(`rejects ${name}`, t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'persona.md'), document);
    const result = run(cwd, 'persona.md');
    assert.equal(result.status, 1, result.stderr);
    assert.match(result.stderr, diagnostic);
    assert.equal(result.stdout, '');
  });
}

test('checks every supplied file and fails the invocation if any Persona fails', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'bad.md'), persona.replace('title:', 'name:'));
  writeFileSync(join(cwd, 'good.md'), persona);
  const result = run(cwd, 'bad.md', 'good.md');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /bad\.md:1: Add required YAML metadata/u);
  assert.match(result.stdout, /good\.md: Persona structure check passed/u);
  assert.doesNotMatch(result.stdout, /Before handoff/u);
});

test('reports an unreadable input and usage errors separately', t => {
  const cwd = workspace(t);
  const missing = run(cwd, 'missing.md');
  assert.equal(missing.status, 2);
  assert.match(missing.stderr, /missing\.md: Cannot read Persona/u);
  const noArgs = run(cwd);
  assert.equal(noArgs.status, 3);
  assert.match(noArgs.stderr, /Provide at least one Persona file/u);
  const help = run(cwd, '--help');
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage:/u);
});

const germanPersona = `---
title: "Mara Lin: Nachtwache"
type: persona
---

# Mara Lin

## Taxonomy

Mensch

## Owner

Nachtwache am Nordtor.

## Projection

Sie begrüßt Besucher in der Türöffnung.

## Action

Sie stellt die Laterne ab und lädt den Besucher ein näherzukommen.

## Shadow

Sie hält eine leise Stimme für eine vertrauenswürdige.

## Tell

Ihr Daumen reibt über die Naht der Laterne.
`;

test('accepts a German Persona under English headings without or with language override', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'inherited.md'), germanPersona);
  writeFileSync(join(cwd, 'override-de.md'), germanPersona.replace('type: persona\n', 'type: persona\nlanguage: de\n'));
  writeFileSync(join(cwd, 'override-khm.md'), germanPersona.replace('type: persona\n', 'type: persona\nlanguage: de-x-khm1812\n'));
  const result = run(cwd, 'inherited.md', 'override-de.md', 'override-khm.md');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.match(result.stdout, /inherited\.md: Persona structure check passed\./u);
  assert.match(result.stdout, /override-de\.md: Persona structure check passed\./u);
  assert.match(result.stdout, /override-khm\.md: Persona structure check passed\./u);

  writeFileSync(join(cwd, 'blank-lang.md'), germanPersona.replace('type: persona\n', 'type: persona\nlanguage: "  "\n'));
  const blank = run(cwd, 'blank-lang.md');
  assert.equal(blank.status, 1, blank.stderr);
  assert.match(blank.stderr, /blank-lang\.md:4: Set YAML metadata "language" to non-empty text\./u);
});

test('rejects a German Persona with translated headings', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'translated.md'), germanPersona.replace('## Projection', '## Projektion'));
  const result = run(cwd, 'translated.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /translated\.md:\d+: Unexpected level-two heading "## Projektion"/u);
  assert.match(result.stderr, /translated\.md:\d+: Add the required "## Projection"/u);
  assert.equal(result.stdout, '');
});

test('accepts front-matter sections on Persona and refuses HTML elements in the body', t => {
  const cwd = workspace(t);
  writeFileSync(
    join(cwd, 'sections.md'),
    germanPersona.replace('type: persona\n', 'type: persona\nsections:\n  Owner: da\n'),
  );
  const accepted = run(cwd, 'sections.md');
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.match(accepted.stdout, /sections\.md: Persona structure check passed\./u);

  const htmlCases = [
    ['div-lang.md', '<div lang="de">\nNachtwache am Nordtor.\n</div>'],
    ['span-lang.md', 'Nachtwache am <span lang="en">North Gate</span>.'],
    ['bare-p.md', '<p>Nachtwache am Nordtor.</p>'],
  ] as const;
  for (const [file, markup] of htmlCases) {
    writeFileSync(join(cwd, file), germanPersona.replace('Nachtwache am Nordtor.', markup));
  }
  const rejected = run(cwd, ...htmlCases.map(([file]) => file));
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.equal(rejected.stdout, '');
  for (const [file] of htmlCases) {
    assert.match(rejected.stderr, new RegExp(file.replace('.', '\\.') + ':\\d+: Do not use HTML elements in the Markdown body\\.', 'u'));
  }
});

test('accepts a Playhouse-owned Persona with explicit language and ### Language subsection inside Projection', t => {
  const cwd = workspace(t);
  const objectChecker = fileURLToPath(new URL('./check-object.ts', import.meta.url));
  const housePersona = germanPersona
    .replace('type: persona\n', 'type: persona\nlanguage: de\n')
    .replace(
      'Sie begrüßt Besucher in der Türöffnung.\n',
      [
        'Sie begrüßt Besucher in der Türöffnung mit klarem norddeutschen Ton.',
        '',
        '### Language',
        '',
        'Sie spricht Deutsch im Alltag und liest kurze dänische Notizen langsam.',
        '',
        '- Uses (required) [Speaking: mother tongue](../../../patterns/language/process/speaking/mother-tongue.md)',
        '- Uses (optional) [Danish Tongue](../../../patterns/tongues/position/da.md)',
        '',
      ].join('\n'),
    );
  writeFileSync(join(cwd, 'house-persona.md'), housePersona);

  const personaResult = run(cwd, 'house-persona.md');
  assert.equal(personaResult.status, 0, personaResult.stderr);
  assert.match(personaResult.stdout, /house-persona\.md: Persona structure check passed\./u);

  const objectResult = spawnSync(process.execPath, [objectChecker, 'house-persona.md'], { cwd, encoding: 'utf8' });
  assert.ifError(objectResult.error);
  assert.equal(objectResult.status, 0, objectResult.stderr);
  assert.match(objectResult.stdout, /house-persona\.md: Persona structure check passed\./u);
});
