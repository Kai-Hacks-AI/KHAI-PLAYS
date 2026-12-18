import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  writeFileSync(join(cwd, 'unsupported.md'), piece.replace('type: piece', 'type: plot'));
  writeFileSync(join(cwd, 'malformed.md'), piece.replace('type: piece', 'type: ['));
  writeFileSync(join(cwd, 'valid.md'), fixture('place'));

  const result = run(cwd, 'missing-type.md', 'non-text.md', 'blank.md', 'unsupported.md', 'malformed.md', 'valid.md');
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /missing-type\.md:1: Add required YAML metadata "type"/u);
  assert.match(result.stderr, /non-text\.md:3: Set YAML metadata "type" to non-empty text/u);
  assert.match(result.stderr, /blank\.md:3: Set YAML metadata "type" to non-empty text/u);
  assert.match(result.stderr, /unsupported\.md:3: Unsupported YAML metadata "type" "plot"/u);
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
  const unsupported = run(cwd, '--type', 'plot', 'object.md');
  assert.equal(unsupported.status, 3, unsupported.stderr);
  assert.match(unsupported.stderr, /Set --type/u);

  const missingFiles = run(cwd);
  assert.equal(missingFiles.status, 3, missingFiles.stderr);
  assert.match(missingFiles.stderr, /Provide at least one object file/u);

  const help = run(cwd, '--help');
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /Without --type/u);
});
