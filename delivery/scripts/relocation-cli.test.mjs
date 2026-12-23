import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { consumer, relocation, to } from '../fixtures/relocation.mjs';

function expect(tool, { cwd, manifestPath, current, head }, status, diagnostic, extra = []) {
  const script = fileURLToPath(new URL(`./${tool}.mjs`, import.meta.url));
  const result = spawnSync(process.execPath, [script, manifestPath, current, head, ...extra], {
    cwd, encoding: 'utf8',
  });
  assert.ifError(result.error);
  assert.equal(result.stderr, '');
  assert.equal(result.status, status, result.stdout);
  const record = JSON.parse(result.stdout);
  assert.equal(record.schema, 'kaal-shares/result@1');
  assert.equal(record.tool, tool);
  assert.equal(record.kind, 'deterministic');
  assert.equal(record.outcome, ['PASS', 'FAIL', 'UNKNOWN'][status]);
  if (diagnostic) assert.match(record.diagnostics[0].message, diagnostic);
  else assert.deepEqual(record.diagnostics, []);
  return record;
}

test('verify-bytes passes an exact move and refuses a blob change', t => {
  const context = relocation(t);
  expect('verify-bytes', context, 0);
  const head = context.commit({ [to]: 'changed' }, context.head);
  expect('verify-bytes', { ...context, head }, 1, /Moved bytes differ/);
});

test('verify-scope refuses an out-of-unit manifest', t => {
  const context = relocation(t, { moves: [{ from: 'plays/alpha/file.txt', to: 'patterns/gamma/file.txt' }] });
  expect('verify-scope', context, 1, /outside destination unit/);
});

test('verify-scope cannot pass before checker integration', t => {
  expect('verify-scope', relocation(t), 2, /owningUnit is unavailable/);
});

test('verify-sync checks the explicitly supplied incoming commit', t => {
  const context = relocation(t);
  expect('verify-sync', context, 0, undefined, [context.current]);
  const incoming = context.commit({ [consumer]: 'changed' }, context.current);
  expect('verify-sync', context, 1, /Stale baseline/, [incoming]);
});

test('verify-relocation refuses stale baselines before it reaches checker integration', t => {
  const context = relocation(t);
  const current = context.commit({ [consumer]: 'changed' }, context.current);
  expect('verify-relocation', { ...context, current }, 1, /Stale baseline/);
  expect('verify-relocation', context, 2, /owningUnit is unavailable/);
});

test('verify-relocation applies the Sync rule when given an incoming commit', t => {
  const context = relocation(t);
  const incoming = context.commit({ [to]: 'occupied' }, context.current);
  expect('verify-relocation', context, 1, /Stale baseline/, [incoming]);
});

test('missing Git history produces one cannot-judge result', t => {
  const context = relocation(t);
  const result = expect('verify-bytes', { ...context, head: 'missing' }, 2, /revision/);
  assert.equal(result.execution, 'ERROR');
});
