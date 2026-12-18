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

for (const type of ['persona', 'place', 'piece'] as const) {
  const reference = readFileSync(new URL('../references/' + type + '.md', import.meta.url), 'utf8');
  const sections = fromMarkdown(reference).children.flatMap(node =>
    node.type === 'heading' && node.depth === 2 ? node.children.flatMap(child =>
      child.type === 'text' ? [child.value] : []) : []);
  assert.equal(sections.length, 6);

  const metadata = '---\ntitle: Sample object\ntype: ' + type + '\n---\n\n';
  const content = sections.map(section => '## ' + section + '\n\n- Sample content.\n\n');
  const body = content.join('');
  const valid = metadata + body;
  const label = type[0].toUpperCase() + type.slice(1);

  test('accepts a structurally valid ' + type + ' with optional metadata', t => {
    const cwd = workspace(t);
    writeFileSync(join(cwd, 'object sample.md'), valid.replace('---\n\n', 'revision: 2\n---\n\n'));
    const result = run(cwd, '--type', type, '--', 'object sample.md');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout.trim(), 'object sample.md: ' + label + ' structure check passed.');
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

test('requires an explicit supported type on the generic CLI', t => {
  const cwd = workspace(t);
  for (const args of [['object.md'], ['--type', 'plot', 'object.md']]) {
    const result = run(cwd, ...args);
    assert.equal(result.status, 3, result.stderr);
    assert.match(result.stderr, /Set --type/u);
  }
  assert.equal(run(cwd, '--help').status, 0);
});
