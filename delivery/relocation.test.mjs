import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { from, to, consumer, relocation, reversePath } from './fixtures/relocation.mjs';
import {
  byteIdentity, RelocationFailure, reverseManifest, staleBaseline, syncRule, validateManifest,
} from './relocation.mjs';

// Each fixture supplies the decisions its checker would make. Production
// classification and parsing stay with the checker.
const attestations = {
  owningUnit(path) {
    for (const unit of ['plays/alpha', 'patterns/beta', 'playmaking/evidence/study', 'performances/play/occasion']) {
      if (path.startsWith(`${unit}/`)) return unit;
    }
    return null;
  },
  isSlug: () => true,
  preservationAt: () => () => false,
  checkCaseCollisions() {},
};

test('validates a move and exactly the listed moved and in-place edits', t => {
  const prefixes = { 'plays/alpha/': 'patterns/beta/', 'plays/': 'plays-other/' };
  const context = relocation(t, {
    files: { [from]: 'plays/alpha/note\r\n' },
    changes: { [to]: 'patterns/beta/note\r\n', [consumer]: 'patterns/beta/\n' },
    edits: [{ file: from, prefixes }, { file: consumer, prefixes }],
  });
  validateManifest(context.manifest, { ...context, rules: attestations });
  staleBaseline(context.manifest, context);
  byteIdentity(context.manifest, context);
  const tampered = context.commit({ [to]: 'patterns/beta/note\n' }, context.head);
  assert.throws(() => byteIdentity(context.manifest, { ...context, head: tampered }), /prefix map/);
});

for (const [unit, name] of [
  ['playmaking/evidence/study', 'historical evidence'],
  ['performances/play/occasion', 'append-only performance'],
  ['plays/alpha', 'digest-listed raw record'],
]) {
  test(`${name} may move intact but cannot be edited`, t => {
    const path = `${unit}/record.txt`;
    const target = 'patterns/beta/record.txt';
    const { manifest, ...context } = relocation(t, {
      files: { [path]: 'protected' },
      changes: { [from]: 'original\n', [to]: null, [path]: null, [target]: 'protected' },
      moves: [{ from: path, to: target }],
    });
    const rules = { ...attestations, preservationAt: () => file => file === path };
    validateManifest(manifest, { ...context, rules });
    byteIdentity(manifest, context);
    const changed = context.commit({ [target]: 'rewritten' }, context.head);
    assert.throws(() => byteIdentity(manifest, { ...context, head: changed }), /Moved bytes differ/);
    const edited = { ...manifest, edits: [{ file: path, prefixes: { protected: 'rewritten' } }] };
    assert.throws(() => validateManifest(edited, { ...context, rules }), /Protected file/);
  });
}

for (const [path, label] of [[from, 'source'], [consumer, 'consumer'], ['plays/alpha/edit.md', 'edit']]) {
  test(`refuses a stale baseline at a watched ${label}`, t => {
    const context = relocation(t, {
      files: { 'plays/alpha/edit.md': 'old' },
      edits: [{ file: 'plays/alpha/edit.md', prefixes: { old: 'new' } }],
    });
    const current = context.commit({ [path]: 'changed' }, context.current);
    assert.throws(() => staleBaseline(context.manifest, { ...context, current }), /Stale baseline/);
  });
}

test('refuses replay and separately refuses an already occupied target', t => {
  const context = relocation(t);
  const occupied = context.commit({ [to]: 'existing' }, context.current);
  assert.throws(() => validateManifest(context.manifest, { ...context, current: occupied }), /already exists/);
  assert.throws(() => validateManifest(context.manifest, { ...context, current: context.head }), /source.*missing/);
});

test('recomputes digests for a moved record and its byte-identical digest', t => {
  const hash = createHash('sha256').update('original\n').digest('hex');
  const sourceDigest = 'plays/alpha/raw-sha256.txt';
  const targetDigest = 'patterns/beta/raw-sha256.txt';
  const digest = `${hash}  file.txt\n`;
  const context = relocation(t, {
    files: { [sourceDigest]: digest },
    changes: { [sourceDigest]: null, [targetDigest]: digest },
    moves: [{ from, to }, { from: sourceDigest, to: targetDigest }],
  });
  const rules = {
    ...attestations,
    validateDigest: () => [{ resolved: to, sha256: hash }],
  };
  byteIdentity(context.manifest, { ...context, rules });
  const badDigest = `${'a'.repeat(64)}  file.txt\n`;
  const current = context.commit({ [sourceDigest]: badDigest }, context.current);
  const head = context.commit({ [targetDigest]: badDigest }, context.head);
  const invalid = { ...rules, validateDigest: () => [{ resolved: to, sha256: 'a'.repeat(64) }] };
  assert.throws(() => byteIdentity(context.manifest, { ...context, current, head, rules: invalid }), /Digest mismatch/);
});

test('creates a reverse manifest that restores the prior tree', t => {
  const context = relocation(t, {
    edits: [{ file: from, prefixes: { original: 'updated' } }],
    changes: { [to]: 'updated\n' },
  });
  const reverse = reverseManifest(context.manifest, { ...context, reversePath, rules: attestations });
  assert.equal(reverse.baseline, context.head);
  assert.deepEqual(reverse.moves, [{ from: to, to: from }]);
  const rollback = {
    ...context, manifestPath: reversePath, current: context.head, head: context.current, rules: attestations,
  };
  validateManifest(reverse, rollback);
  staleBaseline(reverse, rollback);
  byteIdentity(reverse, rollback);
});

test('refuses an inverse prefix map that also rewrites unrelated bytes', t => {
  const context = relocation(t, {
    files: { [from]: 'original and updated' },
    changes: { [to]: 'updated and updated' },
    edits: [{ file: from, prefixes: { original: 'updated' } }],
  });
  assert.throws(() => reverseManifest(context.manifest, { ...context, reversePath, rules: attestations }),
    /cannot be reversed/);
});

for (const mode of ['120000', '100755']) {
  test(`refuses a move changing the file mode to ${mode}`, t => {
    const context = relocation(t, { changes: { [to]: { mode, bytes: 'original\n' } } });
    assert.throws(() => byteIdentity(context.manifest, context), /Blob type or mode changed/);
  });
}

test('passes exact target and full candidate tree to the checker collision rule', t => {
  const twin = 'patterns/beta/FILE.txt';
  const context = relocation(t, { files: { [twin]: 'twin' } });
  const rules = {
    ...attestations,
    checkCaseCollisions(paths, tree) {
      assert.deepEqual(paths, [to]);
      assert.ok(tree.has(twin) && tree.has(to));
      throw new RelocationFailure('Case-insensitive path collision.');
    },
  };
  assert.throws(() => validateManifest(context.manifest, { ...context, rules }), /Case-insensitive path collision/);
});

test('refuses an out-of-unit target', t => {
  const context = relocation(t, { moves: [{ from, to: 'patterns/betag/file.txt' }] });
  assert.throws(() => validateManifest(context.manifest, context), /outside destination unit/);
});

test('refuses an extra path in a no-rename diff', t => {
  const context = relocation(t, { changes: { [consumer]: 'unexpected' } });
  assert.throws(() => byteIdentity(context.manifest, context), /no-rename diff/);
});

test('Sync allows only manifest paths and unit changes relative to incoming', t => {
  const context = relocation(t);
  syncRule(context.manifest, { ...context, incoming: context.current });
  const head = context.commit({ 'plays/alpha/unlisted.txt': 'extra' }, context.head);
  assert.throws(() => syncRule(context.manifest, { ...context, incoming: context.current, head }),
    /Sync differs from incoming Repertoire/);
});

test('Sync refuses incoming drift at a destination even if current is fresh', t => {
  const context = relocation(t);
  const incoming = context.commit({ [to]: 'occupied' }, context.current);
  assert.throws(() => syncRule(context.manifest, { ...context, incoming }), /Stale baseline/);
});
