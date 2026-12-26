import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { readContract } from './object-structure.ts';

const checker = fileURLToPath(new URL('./check-object.ts', import.meta.url));

function workspace(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'khai-object-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  return cwd;
}

function run(cwd: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [checker, ...args], { cwd, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

const fixtures = new Map<string, string>();

for (const type of ['persona', 'place', 'piece'] as const) {
  const reference = readFileSync(new URL('../references/' + type + '.md', import.meta.url), 'utf8')
    .replace(/\r\n/gu, '\n');
  const sections = fromMarkdown(reference).children.flatMap(node =>
    node.type === 'heading' && node.depth === 2 ? node.children.flatMap(child =>
      child.type === 'text' ? [child.value] : []) : []);
  assert.equal(sections.length, 6);

  const metadata = '---\ntitle: Sample object\ntype: ' + type + '\n---\n\n';
  const content = sections.map(section => '## ' + section + '\n\n- Sample content.\n\n');
  const body = content.join('');
  const valid = metadata + body;
  const label = type[0].toUpperCase() + type.slice(1);
  fixtures.set(type, valid);

  test('accepts a structurally valid ' + type + ' with optional metadata', t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'object sample.md'), valid.replace('---\n\n', 'revision: 2\n---\n\n'));
    const result = run(cwd, '--type', type, '--', 'object sample.md');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout.trim(), 'object sample.md: ' + label + ' structure check passed.');
  });

  test('selects the ' + type + ' reference from YAML in a neutrally named file', t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'object.md'), valid);
    const result = run(cwd, 'object.md');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), 'object.md: ' + label + ' structure check passed.');
    assert.equal(result.stderr, '');
  });

  test('validates ' + type + ' headings after automatic selection', t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'object.md'), metadata + content.slice(0, -1).join(''));
    const result = run(cwd, 'object.md');
    assert.equal(result.status, 1, result.stderr);
    assert.ok(result.stderr.includes('Add the required "## ' + sections[5] + '"'));
    assert.equal(result.stdout, '');
  });

  const failures = [
    { name: 'missing front matter', input: body, diagnostic: /Start the file/u },
    { name: 'missing title', input: valid.replace('title: Sample object\n', ''), diagnostic: /Add required YAML metadata "title"/u },
    { name: 'blank title', input: valid.replace('Sample object', '" "'), diagnostic: /Set YAML metadata "title" to non-empty/u },
    { name: 'missing type', input: valid.replace('type: ' + type + '\n', ''), diagnostic: /Add required YAML metadata "type"/u },
    { name: 'another elementary type', input: valid.replace('type: ' + type, 'type: ' + (type === 'place' ? 'piece' : 'place')), diagnostic: /Set YAML metadata "type" to/u },
    { name: 'missing heading', input: metadata + content.slice(1).join(''), diagnostic: /Add the required "##/u },
    { name: 'duplicate heading', input: valid + content[5], diagnostic: /Keep only one/u },
    { name: 'out-of-order heading', input: metadata + content.slice().reverse().join(''), diagnostic: /Move .* before/u },
    { name: 'empty heading', input: valid.replace('- Sample content.', '<!-- placeholder -->'), diagnostic: /Add content under/u },
    { name: 'unrecognised heading', input: valid + '## Another heading\n\nContent.\n', diagnostic: /Unexpected level-two heading/u },
  ];

  for (const { name, input, diagnostic } of failures) {
    test('rejects ' + type + ' with ' + name, t => {
      const cwd = workspace(t);
      writeFileSync(join(cwd, 'invalid.md'), input);
      const result = run(cwd, '--type', type, 'invalid.md');
      assert.equal(result.status, 1, result.stderr);
      assert.match(result.stderr, diagnostic);
      assert.equal(result.stdout, '');
    });
  }

  test('derives ' + type + ' heading names from its reference', () => {
    const changed = reference.replace('## ' + sections[0] + '\n', '## Renamed section\n');
    assert.deepEqual(readContract(changed, type).sections, ['Renamed section', ...sections.slice(1)]);
  });

  test('rejects a malformed ' + type + ' reference contract', () => {
    assert.throws(() => readContract(reference.replace('type: ' + type, 'type: incorrect'), type), /reference YAML type/u);
    assert.throws(() => readContract(reference.replace('title:', 'name:'), type), /needs title and type/u);
    assert.throws(() => readContract(reference.replace('## ' + sections[0] + '\n', ''), type), /six distinct/u);
    assert.throws(() => readContract(reference.replace('## ' + sections[0] + '\n', '## ' + sections[1] + '\n'), type), /six distinct/u);
  });
}

function fixture(type: string) {
  const valid = fixtures.get(type);
  assert.ok(valid);
  return valid;
}

test('selects a reference for each file in one mixed batch', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'one.md'), fixture('piece'));
  writeFileSync(join(cwd, 'two.md'), fixture('persona'));
  writeFileSync(join(cwd, 'three.md'), fixture('place'));
  writeFileSync(join(cwd, 'four.md'), fixture('piece'));

  const result = run(cwd, 'one.md', 'two.md', 'three.md', 'four.md');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), [
    'one.md: Piece structure check passed.',
    'two.md: Persona structure check passed.',
    'three.md: Place structure check passed.',
    'four.md: Piece structure check passed.',
  ]);
  assert.equal(result.stderr, '');
});

test('rejects missing, invalid and unsupported declared types and continues the automatic batch', t => {
  const cwd = workspace(t);
  const piece = fixture('piece');
  writeFileSync(join(cwd, 'missing-type.md'), piece.replace('type: piece\n', ''));
  writeFileSync(join(cwd, 'non-text.md'), piece.replace('type: piece', 'type: [piece]'));
  writeFileSync(join(cwd, 'blank.md'), piece.replace('type: piece', 'type: " "'));
  writeFileSync(join(cwd, 'unsupported.md'), piece.replace('type: piece', 'type: sourcebook'));
  writeFileSync(join(cwd, 'malformed.md'), piece.replace('type: piece', 'type: ['));
  writeFileSync(join(cwd, 'valid.md'), fixture('place'));

  const result = run(cwd, 'missing-type.md', 'non-text.md', 'blank.md', 'unsupported.md', 'malformed.md', 'valid.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /missing-type\.md:1: Add required YAML metadata "type"/u);
  assert.match(result.stderr, /non-text\.md:3: Set YAML metadata "type" to non-empty text/u);
  assert.match(result.stderr, /blank\.md:3: Set YAML metadata "type" to non-empty text/u);
  assert.match(result.stderr, /unsupported\.md:3: Unsupported YAML metadata "type" "sourcebook"/u);
  assert.match(result.stderr, /malformed\.md:\d+: YAML front matter:/u);
  assert.equal(result.stdout.trim(), 'valid.md: Place structure check passed.');
});

test('an explicit type challenges every file rather than dispatching to its declared type', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'rejected.md'), fixture('piece'));
  writeFileSync(join(cwd, 'accepted.md'), fixture('place'));

  const result = run(cwd, '--type', 'place', 'rejected.md', 'accepted.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /rejected\.md:3: Set YAML metadata "type" to "place"/u);
  assert.equal(result.stdout.trim(), 'accepted.md: Place structure check passed.');
});

test('preserves unreadable and validation exit codes in a mixed automatic batch', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'valid.md'), fixture('persona'));
  writeFileSync(join(cwd, 'invalid.md'), fixture('place').replace('title:', 'name:'));
  const unreadable = run(cwd, 'missing.md', 'valid.md');
  assert.equal(unreadable.status, 2, unreadable.stderr);
  assert.match(unreadable.stderr, /missing\.md: Cannot read object/u);
  assert.match(unreadable.stdout, /valid\.md: Persona structure check passed/u);

  const invalid = run(cwd, 'missing.md', 'invalid.md', 'valid.md');
  assert.equal(invalid.status, 1, invalid.stderr);
  assert.match(invalid.stderr, /missing\.md: Cannot read object/u);
  assert.match(invalid.stderr, /invalid\.md:1: Add required YAML metadata "title"/u);
  assert.match(invalid.stdout, /valid\.md: Persona structure check passed/u);
});

test('rejects an unsupported explicit type and reports normal CLI usage', t => {
  const cwd = workspace(t);
  const unsupported = run(cwd, '--type', 'sourcebook', 'object.md');
  assert.equal(unsupported.status, 3, unsupported.stderr);
  assert.match(unsupported.stderr, /Set --type/u);

  const missingFiles = run(cwd);
  assert.equal(missingFiles.status, 3, missingFiles.stderr);
  assert.match(missingFiles.stderr, /Provide at least one object file/u);

  const help = run(cwd, '--help');
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /Without --type/u);
});

const contracts = {
  persona: ['Taxonomy', 'Owner', 'Projection', 'Action', 'Shadow', 'Tell'],
  place: ['Taxonomy', 'Owner', 'Shown', 'Holds', 'Offers', 'Withheld'],
  piece: ['Taxonomy', 'Owner', 'Place', 'Load Bearing', 'Apparent', 'Yearbook'],
  plot: ['Taxonomy', 'Owner', 'Cue', 'Aim', 'Stage', 'Tension'],
  plan: ['Taxonomy', 'Owner', 'Direction', 'Orders', 'Implementation', 'Targets'],
  play: ['Estate', 'Name', 'Arc', 'Company', 'Triggers', 'Stakes'],
  position: ['Taxonomy', 'Owner', 'Has', 'Obligations', 'Loses', 'Drives'],
  process: ['Taxonomy', 'Owner', 'Initiated by', 'Direction', 'Lever', 'Effect'],
  pitch: ['Taxonomy', 'Owner', 'Tenor', 'Undertow', 'Nerve', 'Echo'],
} as const;
const types = Object.keys(contracts) as Array<keyof typeof contracts>;
const adoptedTypes = ['persona', 'place', 'piece', 'plot', 'plan', 'play'] as const;
const addedTypes = ['position', 'process', 'pitch'] as const;

for (const type of types) {
  test('derives the complete ' + type + ' contract', () => {
    const reference = readFileSync(new URL('../references/' + type + '.md', import.meta.url), 'utf8');
    assert.deepEqual(readContract(reference, type).sections, contracts[type]);
  });
}

for (const type of ['plot', 'plan', 'play', ...addedTypes] as const) {
  const metadata = type === 'play' ? 'description: A sample telling.\nlanguage: en\n' : '';
  const sections = contracts[type].map(name =>
    '## ' + name + '\n\n' + (name === 'Targets' ? '- [ ] Show the result.' : 'Sample content.') + '\n\n');
  fixtures.set(type, '---\ntitle: Sample object\ntype: ' + type + '\n' + metadata + '---\n\n' + sections.join(''));

  test('challenges the declared ' + type + ' type', t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'object.md'), fixture(type));
    const accepted = run(cwd, '--type', type, 'object.md');
    assert.equal(accepted.status, 0, accepted.stderr);
    const mismatch = run(cwd, '--type', 'persona', 'object.md');
    assert.equal(mismatch.status, 1, mismatch.stderr);
    assert.match(mismatch.stderr, /Set YAML metadata "type" to "persona"/u);
    assert.equal(mismatch.stdout, '');
    writeFileSync(join(cwd, 'undeclared.md'), fixture(type).replace('type: ' + type + '\n', ''));
    const undeclared = run(cwd, '--type', type, 'undeclared.md');
    assert.equal(undeclared.status, 1, undeclared.stderr);
    assert.match(undeclared.stderr, /Add required YAML metadata "type"/u);
  });
}

test('automatically checks all six contracts in a mixed LF and CRLF batch', t => {
  const cwd = workspace(t);
  const files = adoptedTypes.map((type, index) => {
    const source = fixture(type);
    const file = 'object-' + index + '.md';
    writeFileSync(join(cwd, file), index % 2 === 0 ? source : source.replaceAll('\n', '\r\n'));
    return file;
  });
  const result = run(cwd, ...files);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), adoptedTypes.map((type, index) =>
    files[index] + ': ' + type[0].toUpperCase() + type.slice(1) + ' structure check passed.'));
});

test('keeps Plot Aim and Persona Action distinct', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'plot.md'), fixture('plot').replace('## Aim', '## Action'));
  writeFileSync(join(cwd, 'persona.md'), fixture('persona').replace('## Action', '## Aim'));
  const result = run(cwd, 'plot.md', 'persona.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /plot\.md:\d+: Unexpected level-two heading "## Action"/u);
  assert.match(result.stderr, /plot\.md:\d+: Add the required "## Aim"/u);
  assert.match(result.stderr, /persona\.md:\d+: Unexpected level-two heading "## Aim"/u);
  assert.match(result.stderr, /persona\.md:\d+: Add the required "## Action"/u);
});

test('accepts entirely open, partially settled and fully settled Plans', t => {
  const cwd = workspace(t);
  const cases = [
    '- [ ] First result.\n- [ ] Second result.',
    '- [x] First result.\n- `[ ]` Second result.',
    '1. [x] First result.\n2. `[F]` Second result.\n3. [W] Third result.\n4. [-] Fourth result.',
  ];
  const files = cases.map((targets, index) => {
    const path = 'plan-' + index + '.md';
    writeFileSync(join(cwd, path), fixture('plan').replace('- [ ] Show the result.', targets));
    return path;
  });
  const result = run(cwd, '--type', 'plan', ...files);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split(/\r?\n/u).length, cases.length);
});

test('rejects malformed or empty Plan target entries and keeps valid results flowing', t => {
  const cwd = workspace(t);
  const badTargets = [
    ['missing', '- Show the result.', /Start each Plan target/u],
    ['unknown', '- [X] Show the result.', /Start each Plan target/u],
    ['repeated', '- [x] `[F]` Show the result.', /Keep only one verdict marker/u],
    ['unknown-second', '- [x] [X] Complete the handover.', /Unknown Plan target verdict marker "\[X\]" after the leading verdict/u],
    ['unknown-code', '- [x] `[?]` Complete the handover.', /Unknown Plan target verdict marker "\[\?\]"/u],
    ['unknown-next-paragraph', '- [x]\n\n  [X] Complete the handover.', /Unknown Plan target verdict marker "\[X\]"/u],
    ['blank', '- [ ]', /Add non-empty result text/u],
    ['empty-comment', '- [x] <!-- no text -->', /Add non-empty result text/u],
    ['not-listed', '[ ] Show the result.', /Put each Plan target in a Markdown list item/u],
    ['nested', '- [x] A result.\n  - Another result.', /without nested target lists/u],
  ] as const;
  const files = badTargets.map(([name, text]) => {
    const file = name + '.md';
    writeFileSync(join(cwd, file), fixture('plan').replace('- [ ] Show the result.', text));
    return file;
  });
  writeFileSync(join(cwd, 'valid.md'), fixture('plan'));
  const result = run(cwd, ...files, 'valid.md');
  assert.equal(result.status, 1, result.stderr);
  for (const [name, , diagnostic] of badTargets) {
    const line = result.stderr.split(/\r?\n/u).find(text => text.startsWith(name + '.md:'));
    assert.ok(line, result.stderr);
    assert.match(line, diagnostic);
  }
  assert.equal(result.stdout.trim(), 'valid.md: Plan structure check passed.');
});

test('allows bracketed prose and Markdown links after a Plan verdict', t => {
  const cwd = workspace(t);
  const targets = [
    '- [x] [the handover note] is available and the ledger quotes [F].',
    '- [x] The handover uses mark [X] on the form.',
    '- [x] [X](handover.md) identifies the filed result.',
    '- [x] [X][handover] identifies the filed result.',
    '- [x] [X][] identifies the filed result.',
    '- [x] [X] identifies the filed result.',
    '',
    '[X]: handover.md',
    '[handover]: handover.md',
  ].join('\n');
  writeFileSync(join(cwd, 'plan.md'), fixture('plan').replace('- [ ] Show the result.', targets));
  const result = run(cwd, 'plan.md');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'plan.md: Plan structure check passed.');
});

test('requires a textual Play description and permits optional voice', t => {
  const cwd = workspace(t);
  const source = fixture('play');
  const cases = {
    missing: source.replace('description: A sample telling.\n', ''),
    blank: source.replace('A sample telling.', '"  "'),
    nontext: source.replace('A sample telling.', '[one, two]'),
    'with-voice': source.replace('description:', 'voice: Quiet\ndescription:'),
    'without-voice': source,
  };
  for (const [name, content] of Object.entries(cases)) writeFileSync(join(cwd, name + '.md'), content);
  const result = run(cwd, ...Object.keys(cases).map(name => name + '.md'));
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /missing\.md:1: Add required YAML metadata "description"/u);
  assert.match(result.stderr, /blank\.md:4: Set YAML metadata "description" to non-empty text/u);
  assert.match(result.stderr, /nontext\.md:4: Set YAML metadata "description" to non-empty text/u);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), [
    'with-voice.md: Play structure check passed.',
    'without-voice.md: Play structure check passed.',
  ]);
});

test('requires description and language in the Play reference YAML example and allows optional language on elements', () => {
  const playReference = readFileSync(new URL('../references/play.md', import.meta.url), 'utf8');
  assert.throws(() => readContract(playReference.replace(/^description:.*\r?\n/mu, ''), 'play'),
    /needs title, type, description and language/u);
  assert.throws(() => readContract(playReference.replace(/^language:.*\r?\n/mu, ''), 'play'),
    /needs title, type, description and language/u);

  const personaReference = readFileSync(new URL('../references/persona.md', import.meta.url), 'utf8');
  assert.deepEqual(
    readContract(personaReference.replace('type: persona', 'type: persona\nlanguage: de'), 'persona').sections,
    contracts.persona,
  );
  assert.throws(
    () => readContract(personaReference.replace('type: persona', 'type: persona\nextra: value'), 'persona'),
    /needs title and type/u,
  );
});

test('automatically checks all nine types in both line endings in one batch', t => {
  const cwd = workspace(t);
  const cases = types.flatMap(type => [
    { type, file: type + '-lf.md', source: fixture(type) },
    { type, file: type + '-crlf.md', source: fixture(type).replaceAll('\n', '\r\n') },
  ]);
  for (const { file, source } of cases) writeFileSync(join(cwd, file), source);
  const result = run(cwd, ...cases.map(({ file }) => file));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), cases.map(({ file, type }) =>
    file + ': ' + type[0].toUpperCase() + type.slice(1) + ' structure check passed.'));
});

for (const type of addedTypes) {
  test('requires valid metadata for ' + type + ' in both CLI modes', t => {
    const cwd = workspace(t);
    const valid = fixture(type);
    const cases = [
      ['missing-title.md', valid.replace('title: Sample object\n', ''), '1: Add required YAML metadata "title".'],
      ['blank-title.md', valid.replace('Sample object', '" "'), '2: Set YAML metadata "title" to non-empty text.'],
      ['missing-type.md', valid.replace('type: ' + type + '\n', ''), '1: Add required YAML metadata "type".'],
      ['invalid-type.md', valid.replace('type: ' + type, 'type: [other]'), '3: Set YAML metadata "type" to non-empty text.'],
    ] as const;
    for (const [file, source] of cases) writeFileSync(join(cwd, file), source);
    const automatic = run(cwd, ...cases.map(([file]) => file));
    assert.equal(automatic.status, 1, automatic.stderr);
    assert.equal(automatic.stdout, '');
    assert.deepEqual(automatic.stderr.trim().split(/\r?\n/u), cases.map(([file, , diagnostic]) =>
      file + ':' + diagnostic));

    writeFileSync(join(cwd, 'other.md'), valid.replace('type: ' + type, 'type: persona'));
    const explicit = run(cwd, '--type', type, ...cases.map(([file]) => file), 'other.md');
    assert.equal(explicit.status, 1, explicit.stderr);
    assert.equal(explicit.stdout, '');
    assert.deepEqual(explicit.stderr.trim().split(/\r?\n/u), [
      ...cases.map(([file, , diagnostic]) => file + ':' + diagnostic),
      'other.md:3: Set YAML metadata "type" to "' + type + '".',
    ]);
  });

  test('rejects missing, empty, duplicate and out-of-order ' + type + ' sections', t => {
    const cwd = workspace(t);
    const source = fixture(type);
    const [first, second] = contracts[type];
    const content = (name: string) => '## ' + name + '\n\nSample content.\n\n';
    const cases = [
      ['missing.md', source.replace(content(first), ''), 'Add the required "## ' + first + '" section in template order.'],
      ['empty.md', source.replace(content(first), '## ' + first + '\n\n<!-- placeholder -->\n\n'), 'Add content under "## ' + first + '".'],
      ['duplicate.md', source + content(first), 'Keep only one "## ' + first + '" section.'],
      ['out-of-order.md', source.replace(content(first) + content(second), content(second) + content(first)),
        'Move "## ' + first + '" before "## ' + second + '".'],
    ] as const;
    for (const [file, invalid] of cases) writeFileSync(join(cwd, file), invalid);
    const result = run(cwd, ...cases.map(([file]) => file));
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, '');
    const diagnostics = result.stderr.trim().split(/\r?\n/u);
    assert.equal(diagnostics.length, cases.length);
    for (const [index, [file, , diagnostic]] of cases.entries()) {
      assert.ok(diagnostics[index].startsWith(file + ':'), result.stderr);
      assert.ok(diagnostics[index].endsWith(': ' + diagnostic), result.stderr);
    }
  });
}

test('keeps Process Effect and Pitch Echo distinct', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'historical-process.md'), fixture('process').replace('## Effect', '## Echo'));
  writeFileSync(join(cwd, 'incorrect-pitch.md'), fixture('pitch').replace('## Echo', '## Effect'));
  const result = run(cwd, 'historical-process.md', 'incorrect-pitch.md');
  assert.equal(result.status, 1, result.stderr);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /historical-process\.md:\d+: Unexpected level-two heading "## Echo"/u);
  assert.match(result.stderr, /historical-process\.md:\d+: Add the required "## Effect"/u);
  assert.match(result.stderr, /incorrect-pitch\.md:\d+: Unexpected level-two heading "## Effect"/u);
  assert.match(result.stderr, /incorrect-pitch\.md:\d+: Add the required "## Echo"/u);
});

test('keeps Position Obligations and Plan Orders distinct', t => {
  const cwd = workspace(t);
  const position = fixture('position');
  const plan = fixture('plan');
  writeFileSync(join(cwd, 'position.md'), position);
  writeFileSync(join(cwd, 'plan.md'), plan);
  writeFileSync(join(cwd, 'legacy-position.md'), position.replace('## Obligations', '## Orders'));
  writeFileSync(join(cwd, 'incorrect-plan.md'), plan.replace('## Orders', '## Obligations'));
  const result = run(cwd, 'legacy-position.md', 'incorrect-plan.md', 'position.md', 'plan.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /legacy-position\.md:\d+: Unexpected level-two heading "## Orders"/u);
  assert.match(result.stderr, /legacy-position\.md:\d+: Add the required "## Obligations"/u);
  assert.match(result.stderr, /incorrect-plan\.md:\d+: Unexpected level-two heading "## Obligations"/u);
  assert.match(result.stderr, /incorrect-plan\.md:\d+: Add the required "## Orders"/u);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), [
    'position.md: Position structure check passed.',
    'plan.md: Plan structure check passed.',
  ]);
});

const germanProse: Record<keyof typeof contracts, Record<string, string>> = {
  persona: {
    Taxonomy: 'Mensch',
    Owner: 'Nachtwache am Nordtor.',
    Projection: 'Sie steht ruhig am Eingang.',
    Action: 'Sie hebt die Laterne an.',
    Shadow: 'Sie verwechselt Stille mit Sicherheit.',
    Tell: 'Ihr Daumen reibt über die Naht.',
  },
  place: {
    Taxonomy: 'Hof',
    Owner: 'Die Vorführung am Torhaus.',
    Shown: 'Kopfsteinpflaster im Regen.',
    Holds: 'Ein eisernes Tor und eine Bank.',
    Offers: 'Schutz unter dem Vordach.',
    Withheld: 'Der Blick hinter die Mauer.',
  },
  piece: {
    Taxonomy: 'Werkzeug',
    Owner: 'Die Nachtwache.',
    Place: 'Hängt am Torpfosten.',
    'Load Bearing': 'Öffnet das innere Schloss.',
    Apparent: 'Schwerer Schlüssel aus Messing.',
    Yearbook: 'Im Herbst geschmiedet.',
  },
  plot: {
    Taxonomy: 'Begegnung',
    Owner: 'Die Aufführung.',
    Cue: 'Ein Klopfen nach Einbruch der Dunkelheit.',
    Aim: 'Einlass erbitten.',
    Stage: 'Das Tor steht nur einen Spalt offen.',
    Tension: 'Vertrauen gegen Vorschrift.',
  },
  plan: {
    Taxonomy: 'Vorhaben',
    Owner: 'Die Torwache.',
    Direction: 'Die Schwelle bis zum Morgen sichern.',
    Orders: 'Die Wache prüft jeden Namen.',
    Implementation: 'Schlüsselbuch und Laterne liegen bereit.',
    Targets: '- [ ] Die Wache prüft den Brief.\n- [x] Das Tor bleibt verschlossen.',
  },
  play: {
    Estate: 'Originalarbeit der Kompanie.\n\nSource: original work',
    Name: 'Die Nacht am Nordtor',
    Arc: 'Der Einlassdruck steigt bis zum Morgengrauen.',
    Company: 'Wache, Bote, Torhaus und Schlüssel.',
    Triggers: 'Die Lampe brennt bei Beginn.',
    Stakes: 'Wer eintreten darf und wer warten muss.',
  },
  position: {
    Taxonomy: 'Amt',
    Owner: 'Die Stadtordnung.',
    Has: 'Den Schlüssel zum Nordtor.',
    Obligations: 'Jeden Einlass aufzeichnen.',
    Loses: 'Das Amt bei ungesichertem Tor.',
    Drives: 'Pflichtgefühl und Vorsicht.',
  },
  process: {
    Taxonomy: 'Witterung',
    Owner: 'Die Umgebung.',
    'Initiated by': 'Ein Wetterumschwung im Tal.',
    Direction: 'Die Luft kühlt über Nacht ab.',
    Lever: 'Windstärke und Torstellung.',
    Effect: 'Nebel legt sich auf das Pflaster.',
  },
  pitch: {
    Taxonomy: 'Tonlage',
    Owner: 'Die Inszenierung.',
    Tenor: 'Verhalten und gespannt.',
    Undertow: 'Alte Vorsicht vor Fremden.',
    Nerve: 'Unbehagen in der Stille.',
    Echo: 'Der Nachhall des Klopfens.',
  },
};

function germanFixture(type: keyof typeof contracts, extraMetadata = '') {
  const playFields = type === 'play' ? 'description: A watchman guards the north gate after dark.\nlanguage: de\n' : '';
  const body = contracts[type].map(name => '## ' + name + '\n\n' + germanProse[type][name] + '\n\n').join('');
  return '---\ntitle: Beispielobjekt\ntype: ' + type + '\n' + playFields + extraMetadata + '---\n\n' + body;
}

test('accepts all nine object types with native German bodies under the English headings', t => {
  const cwd = workspace(t);
  const files = types.map(type => {
    const file = type + '-de.md';
    writeFileSync(join(cwd, file), germanFixture(type));
    return file;
  });
  const result = run(cwd, ...files);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, '');
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), types.map(type =>
    type + '-de.md: ' + type[0].toUpperCase() + type.slice(1) + ' structure check passed.'));
});

test('requires non-empty textual language on Play', t => {
  const cwd = workspace(t);
  const play = germanFixture('play');
  writeFileSync(join(cwd, 'missing-lang.md'), play.replace('language: de\n', ''));
  writeFileSync(join(cwd, 'blank-lang.md'), play.replace('language: de', 'language: "  "'));
  writeFileSync(join(cwd, 'nontext-lang.md'), play.replace('language: de', 'language: [de]'));
  writeFileSync(join(cwd, 'valid-lang.md'), play);

  const result = run(cwd, 'missing-lang.md', 'blank-lang.md', 'nontext-lang.md', 'valid-lang.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /missing-lang\.md:1: Add required YAML metadata "language"\./u);
  assert.match(result.stderr, /blank-lang\.md:5: Set YAML metadata "language" to non-empty text\./u);
  assert.match(result.stderr, /nontext-lang\.md:5: Set YAML metadata "language" to non-empty text\./u);
  assert.equal(result.stdout.trim(), 'valid-lang.md: Play structure check passed.');
});

test('accepts inherited and overridden language on elements and rejects blank or non-text values', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'inherited.md'), germanFixture('place'));
  writeFileSync(join(cwd, 'override-de.md'), germanFixture('piece', 'language: de\n'));
  writeFileSync(join(cwd, 'override-ch.md'), germanFixture('plot', 'language: de-CH\n'));
  writeFileSync(join(cwd, 'override-khm.md'), germanFixture('process', 'language: de-x-khm1812\n'));
  writeFileSync(join(cwd, 'blank.md'), germanFixture('pitch', 'language: " "\n'));
  writeFileSync(join(cwd, 'nontext.md'), germanFixture('position', 'language: [de]\n'));

  const result = run(cwd, 'inherited.md', 'override-de.md', 'override-ch.md', 'override-khm.md', 'blank.md', 'nontext.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /blank\.md:4: Set YAML metadata "language" to non-empty text\./u);
  assert.match(result.stderr, /nontext\.md:4: Set YAML metadata "language" to non-empty text\./u);
  assert.deepEqual(result.stdout.trim().split(/\r?\n/u), [
    'inherited.md: Place structure check passed.',
    'override-de.md: Piece structure check passed.',
    'override-ch.md: Plot structure check passed.',
    'override-khm.md: Process structure check passed.',
  ]);
});

test('still refuses translated headings on German Play and Persona files', t => {
  const cwd = workspace(t);
  writeFileSync(join(cwd, 'play.md'), germanFixture('play').replace('## Estate', '## Nachlass'));
  writeFileSync(join(cwd, 'persona.md'), germanFixture('persona').replace('## Projection', '## Projektion'));
  const result = run(cwd, 'play.md', 'persona.md');
  assert.equal(result.status, 1, result.stderr);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /play\.md:\d+: Unexpected level-two heading "## Nachlass"/u);
  assert.match(result.stderr, /play\.md:\d+: Add the required "## Estate"/u);
  assert.match(result.stderr, /persona\.md:\d+: Unexpected level-two heading "## Projektion"/u);
  assert.match(result.stderr, /persona\.md:\d+: Add the required "## Projection"/u);
});

test('accepts optional titles and sections in Play and sections in non-Play reference contracts', () => {
  const playReference = readFileSync(new URL('../references/play.md', import.meta.url), 'utf8');
  assert.deepEqual(readContract(playReference, 'play').sections, contracts.play);
  assert.deepEqual(
    readContract(
      playReference.replace('language: de', 'language: de\nsections:\n  Arc: da'),
      'play',
    ).sections,
    contracts.play,
  );
  assert.throws(
    () => readContract(playReference.replace('en: The Pot on the Table', 'en: " "'), 'play'),
    /non-empty text mappings/u,
  );
  assert.throws(
    () => readContract(playReference.replace('language: de', 'language: de\nsections:\n  Name: en'), 'play'),
    /Do not list "Name" in "sections"/u,
  );

  const plotReference = readFileSync(new URL('../references/plot.md', import.meta.url), 'utf8');
  assert.deepEqual(
    readContract(
      plotReference.replace('type: plot', 'type: plot\nlanguage: de\nsections:\n  Stage: da'),
      'plot',
    ).sections,
    contracts.plot,
  );
  assert.throws(
    () => readContract(plotReference.replace('type: plot', 'type: plot\ntitles:\n  en: Example'), 'plot'),
    /needs title and type/u,
  );
  assert.throws(
    () => readContract(plotReference.replace('type: plot', 'type: plot\nsections: {}'), 'plot'),
    /non-empty text mappings/u,
  );
});

test('validates optional front-matter titles (Play only) and sections (template headings only)', t => {
  const cwd = workspace(t);
  writeFileSync(
    join(cwd, 'play-titles-sections.md'),
    germanFixture('play').replace('language: de\n', 'language: de\ntitles:\n  en: The Pot on the Table\nsections:\n  Arc: da\n'),
  );
  writeFileSync(
    join(cwd, 'plot-sections.md'),
    germanFixture('plot', 'language: de\nsections:\n  Stage: da\n'),
  );
  const accepted = run(cwd, 'play-titles-sections.md', 'plot-sections.md');
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.equal(accepted.stderr, '');
  assert.deepEqual(accepted.stdout.trim().split(/\r?\n/u), [
    'play-titles-sections.md: Play structure check passed.',
    'plot-sections.md: Plot structure check passed.',
  ]);

  const invalidCases = [
    ['non-play-titles.md', germanFixture('plot', 'titles:\n  en: Wrong\n'), /non-play-titles\.md:4: Use YAML metadata "titles" only on a Play\./u],
    ['empty-titles.md', germanFixture('play').replace('language: de\n', 'language: de\ntitles: {}\n'), /empty-titles\.md:6: Set YAML metadata "titles" to a non-empty mapping of text values\./u],
    ['blank-title-val.md', germanFixture('play').replace('language: de\n', 'language: de\ntitles:\n  en: " "\n'), /blank-title-val\.md:7: Set each "titles" entry to non-empty text\./u],
    ['nontext-sections.md', germanFixture('plot', 'sections: [da]\n'), /nontext-sections\.md:4: Set YAML metadata "sections" to a non-empty mapping of text values\./u],
    ['empty-sections.md', germanFixture('plot', 'sections: {}\n'), /empty-sections\.md:4: Set YAML metadata "sections" to a non-empty mapping of text values\./u],
    ['blank-section-val.md', germanFixture('plot', 'sections:\n  Stage: ""\n'), /blank-section-val\.md:5: Set each "sections" entry to non-empty text\./u],
    ['unknown-section.md', germanFixture('plot', 'sections:\n  Bühne: da\n'), /unknown-section\.md:5: Unknown section "Bühne" in YAML metadata "sections"\./u],
    ['play-section-name.md', germanFixture('play').replace('language: de\n', 'language: de\nsections:\n  Name: en\n'), /play-section-name\.md:7: Do not list "Name" in YAML metadata "sections"\./u],
  ] as const;
  for (const [file, content] of invalidCases) writeFileSync(join(cwd, file), content);
  const rejected = run(cwd, ...invalidCases.map(([file]) => file));
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.equal(rejected.stdout, '');
  for (const [, , pattern] of invalidCases) assert.match(rejected.stderr, pattern);
});

test('refuses any HTML element in Markdown bodies while allowing code, autolinks, comparisons and comments', t => {
  const cwd = workspace(t);
  const htmlCases = [
    ['span-lang.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', 'Vor dem Tor <span lang="en">keep out</span>.')],
    ['div-lang.md', germanFixture('plot').replace(germanProse.plot.Stage, '<div lang="da">\nPå bordet står en gryde.\n</div>')],
    ['p-tag.md', germanFixture('piece').replace('Die Nachtwache.', '<p>Die Nachtwache.</p>')],
    ['br-tag.md', germanFixture('piece').replace('Die Nachtwache.', 'Die<br>Nachtwache.')],
    ['script-tag.md', germanFixture('plot').replace(germanProse.plot.Stage, '<script>const x = 1;</script>')],
    ['comment-plus-span.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', '<!-- note --><span>hi</span>')],
    ['plan-target-html.md', germanFixture('plan').replace('- [x] Das Tor bleibt verschlossen.', '- [x] <span lang="de">Das Tor</span> bleibt verschlossen.')],
  ] as const;
  for (const [file, content] of htmlCases) writeFileSync(join(cwd, file), content);
  const rejected = run(cwd, ...htmlCases.map(([file]) => file));
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.equal(rejected.stdout, '');
  for (const [file] of htmlCases) {
    assert.match(rejected.stderr, new RegExp(file.replace('.', '\\.') + ':\\d+: Do not use HTML elements in the Markdown body\\.', 'u'));
  }

  const allowedCases = [
    ['inline-code.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', 'Verwende kein `<span lang="en">` im Text.')],
    ['fenced-code.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', '```html\n<div lang="da">Beispiel</div>\n```')],
    ['autolink.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', 'Siehe <https://example.com> für Details.')],
    ['comparison.md', germanFixture('place').replace('Kopfsteinpflaster im Regen.', 'Es gilt 1 < 2 und 3 > 2.')],
  ] as const;
  for (const [file, content] of allowedCases) writeFileSync(join(cwd, file), content);
  const accepted = run(cwd, ...allowedCases.map(([file]) => file));
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.equal(accepted.stderr, '');
  assert.equal(accepted.stdout.trim().split(/\r?\n/u).length, allowedCases.length);
});



test('check-object executes through a symlink or Windows shim and prints valid/invalid outcomes', t => {
  const cwd = workspace(t);
  const validPath = join(cwd, 'valid.md');
  const invalidPath = join(cwd, 'invalid.md');
  writeFileSync(validPath, germanFixture('place'));
  writeFileSync(invalidPath, germanFixture('place').replace(/^## .+$/mu, '## Broken'));

  const isWin = process.platform === 'win32';
  let rValid;
  let rInvalid;
  if (isWin) {
    const shim = join(cwd, 'khai-check-object.cmd');
    writeFileSync(shim, `@echo off\r\n"${process.execPath}" "${checker}" %*\r\n`);
    const invoke = (args: string[]) => spawnSync(
      process.env.ComSpec || 'cmd.exe',
      ['/d', '/s', '/c', `"${shim} ${args.map(a => `"${a}"`).join(' ')}"`],
      { cwd, encoding: 'utf8', windowsVerbatimArguments: true, windowsHide: true },
    );
    rValid = invoke([validPath]);
    rInvalid = invoke([invalidPath]);
  } else {
    const link = join(cwd, 'khai-check-object.ts');
    symlinkSync(checker, link);
    rValid = spawnSync(process.execPath, [link, validPath], { cwd, encoding: 'utf8', windowsHide: true });
    rInvalid = spawnSync(process.execPath, [link, invalidPath], { cwd, encoding: 'utf8', windowsHide: true });
  }

  assert.equal(rValid.status, 0, rValid.stderr);
  assert.match(rValid.stdout, /Place structure check passed\./);
  assert.equal(rInvalid.status, 1, rInvalid.stdout);
  assert.match(rInvalid.stderr, /Unexpected level-two heading/);
});

test('missing template diagnostic uses a native filesystem path without URL encoding', t => {
  const cwd = workspace(t);
  const scriptsDir = join(cwd, 'khai template test', 'scripts');
  mkdirSync(scriptsDir, { recursive: true });
  const copiedChecker = join(scriptsDir, 'check-object.ts');
  const copiedStruct = join(scriptsDir, 'object-structure.ts');
  copyFileSync(checker, copiedChecker);
  copyFileSync(fileURLToPath(new URL('./object-structure.ts', import.meta.url)), copiedStruct);
  symlinkSync(fileURLToPath(new URL('../node_modules', import.meta.url)), join(cwd, 'khai template test', 'node_modules'), 'junction');
  const personaFile = join(cwd, 'persona.md');
  writeFileSync(personaFile, germanFixture('persona'));

  const result = spawnSync(process.execPath, [copiedChecker, personaFile], {
    cwd, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(result.status, 3, `expected exit 3, got ${result.status}: ${result.stderr}`);
  assert.ok(result.stderr.includes('khai template test'), `expected native space path in stderr: ${result.stderr}`);
  assert.ok(!result.stderr.includes('%20'), `unexpected URL-encoded space in stderr: ${result.stderr}`);
  assert.doesNotMatch(result.stderr, /\/[A-Za-z]:\//, `unexpected leading slash before drive letter: ${result.stderr}`);
});

test('readContract accepts source, owner, kind, uses (including sections), and lenders and rejects invalid shapes', () => {
  const mkRef = (type: string, yamlExtra: string) => [
    `# ${type}`,
    '',
    '```yaml',
    '---',
    `title: Sample ${type}`,
    `type: ${type}`,
    yamlExtra,
    '---',
    '```',
    '',
    '## A\n\n## B\n\n## C\n\n## D\n\n## E\n\n## F',
  ].join('\n');

  const personaRef = mkRef('persona', [
    'language: de',
    'owner: houses/probe/house.md',
    'kind: patterns/language/persona/speaker.md',
    'uses:',
    '  required:',
    '    - patterns/tongues/position/de.md',
    '  optional:',
    '    - patterns/language/process/reading/deciphered.md',
    '  sections:',
    '    projection:',
    '      required:',
    '        - patterns/language/process/speaking/mother-tongue.md',
    'lenders:',
    '  andersen-house: ' + 'a'.repeat(40),
  ].join('\n'));
  assert.equal(readContract(personaRef, 'persona').sections.length, 6);

  const playRef = mkRef('play', [
    'description: One sentence describing the Play.',
    'language: de',
    'source: plays/example/sourcebook.md#origin',
    'uses:',
    '  required:',
    '    - plays/example/persona/a.md',
    'lenders:',
    '  grimm: ' + 'b'.repeat(40),
  ].join('\n'));
  assert.equal(readContract(playRef, 'play').sections.length, 6);

  assert.throws(() => readContract(mkRef('play', 'description: One.\nlanguage: de\nowner: houses/grimm/house.md'), 'play'));
  assert.throws(() => readContract(mkRef('persona', 'source: original'), 'persona'));
  assert.throws(() => readContract(mkRef('persona', 'uses:\n  requird:\n    - patterns/tongues/position/de.md'), 'persona'));
});

test('check-object CLI accepts valid new-form Play and Persona (including non-SHA lender text) and rejects malformed shapes', t => {
  const cwd = workspace(t);
  const mkPlay = (extra: string) => [
    '---', 'title: Example Play', 'type: play', 'description: One sentence describing the Play.', 'language: en',
    extra, '---', '', '# Example Play', '', '## Estate', '', 'Source.', '', '## Name', '', 'Example Play',
    '', '## Arc', '', 'Arc.', '', '## Company', '', '- [Anna](anna.md)', '', '## Triggers', '', 'Triggers.', '', '## Stakes', '', 'Stakes.', '',
  ].join('\n');
  const mkPersona = (extra: string) => [
    '---', 'title: Anna', 'type: persona', 'language: en',
    extra, '---', '', '# Anna', '', '## Taxonomy', '', 'Tax.', '', '## Owner', '', 'Owner.',
    '', '## Projection', '', 'Proj.', '', '## Action', '', 'Act.', '', '## Shadow', '', 'Shad.', '', '## Tell', '', 'Tell.', '',
  ].join('\n');

  writeFileSync(join(cwd, 'valid-play.md'), mkPlay([
    'source: plays/example/sourcebook.md#origin',
    'uses:',
    '  required:',
    '    - plays/example/anna.md',
    '  sections:',
    '    company:',
    '      optional:',
    '        - patterns/tongues/position/en.md',
    'lenders:',
    '  grimm-house: ' + 'a'.repeat(40),
  ].join('\n')));
  const rPlay = run(cwd, 'valid-play.md');
  assert.equal(rPlay.status, 0, rPlay.stderr);

  writeFileSync(join(cwd, 'valid-persona.md'), mkPersona([
    'owner: plays/example/play.md',
    'kind: playmaking/opera/shared/kinds/persona.md#persona',
    'uses:',
    '  required:',
    '    - patterns/tongues/position/en.md',
    '  sections:',
    '    projection:',
    '      optional:',
    '        - patterns/language/process/speaking/mother-tongue.md',
    'lenders:',
    '  andersen-house: not-a-sha-checked-here',
  ].join('\n')));
  const rPersona = run(cwd, 'valid-persona.md');
  assert.equal(rPersona.status, 0, rPersona.stderr);

  writeFileSync(join(cwd, 'bad-uses-sections.md'), mkPersona([
    'owner: plays/example/play.md',
    'uses:',
    '  sections:',
    '    nonexistent-heading:',
    '      bogus_key:',
    '        - patterns/tongues/position/en.md',
  ].join('\n')));
  const rBadUses = run(cwd, 'bad-uses-sections.md');
  assert.equal(rBadUses.status, 1);
  assert.match(rBadUses.stderr, /uses\.sections\.nonexistent-heading/);

  writeFileSync(join(cwd, 'bad-lenders-nonmap.md'), mkPersona([
    'owner: plays/example/play.md',
    'lenders:',
    '  - not-a-mapping',
  ].join('\n')));
  const rBadLenders = run(cwd, 'bad-lenders-nonmap.md');
  assert.equal(rBadLenders.status, 1);
  assert.match(rBadLenders.stderr, /"lenders".*non-empty mapping/);

  writeFileSync(join(cwd, 'bad-play-owner.md'), mkPlay('owner: houses/grimm/house.md'));
  const rPlayOwner = run(cwd, 'bad-play-owner.md');
  assert.equal(rPlayOwner.status, 1);
  assert.match(rPlayOwner.stderr, /"owner"/);

  writeFileSync(join(cwd, 'bad-persona-source.md'), mkPersona('source: original'));
  const rPersonaSource = run(cwd, 'bad-persona-source.md');
  assert.equal(rPersonaSource.status, 1);
  assert.match(rPersonaSource.stderr, /"source"/);

  writeFileSync(join(cwd, 'bad-uses-key.md'), mkPersona('uses:\n  requird:\n    - patterns/tongues/position/en.md'));
  const rUsesKey = run(cwd, 'bad-uses-key.md');
  assert.equal(rUsesKey.status, 1);
  assert.match(rUsesKey.stderr, /"uses"/);
});
