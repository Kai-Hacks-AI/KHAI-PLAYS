// PLAN §4, the Sourcebook transition, stage 1: an OPERA Skill keeps a derived copy of a shared asset so that it works
// installed on its own and offline. The copy must equal the canonical asset byte for byte.
//
// Two records must agree, so that deleting one cannot bypass the check:
// - delivery/shared-copies.json (Rigging, Owner-reviewed) lists each asset's canonical file and every required copy;
// - each Skill's shared.json declares the copies it holds: { "shared": { "<asset>": "<path in the Skill>" } }.
// Once an asset is "active", its canonical file and every listed copy must exist, be declared, and be identical.
// The sequence: this check lands inactive; the stage 1 transition adds the canonical file and the declarations;
// a Rigging PR then activates the asset. Removing copies at stage 2 changes the Rigging list again.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const skills = 'playmaking/opera/skills';
const asset = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const safe = value => typeof value === 'string' && value.length > 0 &&
  value.split('/').every(part => part && part !== '.' && part !== '..') && !/[\\\x00-\x1f]/.test(value);
const exactKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));

function disk(root) {
  return {
    exists: path => existsSync(`${root}/${path}`),
    list: dir => readdirSync(`${root}/${dir}`),
    bytes: path => readFileSync(`${root}/${path}`),
  };
}

// Returns the problems found; an empty list means the tree is consistent.
export function checkSharedCopies({ exists, list, bytes }) {
  const problems = [];
  const required = JSON.parse(bytes('delivery/shared-copies.json').toString('utf8'));
  const declared = new Map();
  for (const skill of exists(skills) ? list(skills).sort() : []) {
    const file = `${skills}/${skill}/shared.json`;
    if (!exists(file)) continue;
    const data = JSON.parse(bytes(file).toString('utf8'));
    if (!exactKeys(data, ['shared']) || !exactKeys(data.shared, Object.keys(data.shared ?? {}))) {
      problems.push(`${file} must hold exactly { "shared": { … } }.`);
      continue;
    }
    for (const [name, copy] of Object.entries(data.shared)) {
      if (!asset.test(name) || !safe(copy)) problems.push(`${file}: invalid entry ${JSON.stringify(name)}.`);
      else declared.set(`${skills}/${skill}/${copy}`, name);
    }
  }
  const listed = new Map();
  for (const [name, entry] of Object.entries(required)) {
    if (!asset.test(name) || !exactKeys(entry, ['active', 'canonical', 'copies']) || typeof entry.active !== 'boolean' ||
        !safe(entry.canonical) || !Array.isArray(entry.copies) || !entry.copies.every(safe)) {
      problems.push(`delivery/shared-copies.json: invalid entry ${JSON.stringify(name)}.`);
      continue;
    }
    for (const copy of entry.copies) listed.set(copy, name);
    if (!entry.active) continue;
    if (!exists(entry.canonical)) problems.push(`Active shared asset ${name}: canonical ${entry.canonical} is missing.`);
    for (const copy of entry.copies) {
      if (declared.get(copy) !== name) problems.push(`Active shared asset ${name}: ${copy} is not declared in its Skill's shared.json.`);
      if (!exists(copy)) problems.push(`Active shared asset ${name}: derived copy ${copy} is missing.`);
      else if (exists(entry.canonical) && !bytes(copy).equals(bytes(entry.canonical))) {
        problems.push(`${copy} differs from ${entry.canonical}. Change the shared asset and every copy together.`);
      }
    }
  }
  for (const [copy, name] of declared) {
    if (listed.get(copy) !== name) problems.push(`${copy} is declared for ${name} but not listed in delivery/shared-copies.json.`);
  }
  return problems;
}

test('every derived copy of a shared asset is declared, listed and identical', () => {
  assert.deepEqual(checkSharedCopies(disk(fileURLToPath(new URL('..', import.meta.url)))), []);
});

// Fixture trees for the rule itself.
const canonical = 'playmaking/opera/shared/sourcebook/sourcebook.md';
const copies = ['a', 'b'].map(skill => `${skills}/khai-${skill}/references/sourcebook.md`);
const declaration = skill => [`${skills}/khai-${skill}/shared.json`, '{"shared":{"sourcebook":"references/sourcebook.md"}}'];
function tree(active, patch = {}) {
  const files = {
    'delivery/shared-copies.json': JSON.stringify({ sourcebook: { active, canonical, copies } }),
    [canonical]: 'text', [copies[0]]: 'text', [copies[1]]: 'text',
    ...(active ? Object.fromEntries([declaration('a'), declaration('b')]) : {}), ...patch,
  };
  const paths = Object.keys(files).filter(path => files[path] !== null);
  return {
    exists: path => paths.some(file => file === path || file.startsWith(`${path}/`)),
    list: dir => [...new Set(paths.filter(file => file.startsWith(`${dir}/`)).map(file => file.slice(dir.length + 1).split('/')[0]))],
    bytes: path => Buffer.from(files[path]),
  };
}

test('stage 1 active: identical, declared copies pass', () => {
  assert.deepEqual(checkSharedCopies(tree(true)), []);
});

test('stage 1 active: a changed copy or canonical is refused', () => {
  assert.match(checkSharedCopies(tree(true, { [copies[0]]: 'edited' })).join('\n'), /differs from/);
  assert.match(checkSharedCopies(tree(true, { [canonical]: 'edited' })).join('\n'), /differs from/);
});

test('stage 1 active: a deleted declaration, copy or canonical cannot bypass the check', () => {
  assert.match(checkSharedCopies(tree(true, { [`${skills}/khai-a/shared.json`]: null, [copies[0]]: 'edited' })).join('\n'),
    /not declared/);
  assert.match(checkSharedCopies(tree(true, { [copies[1]]: null })).join('\n'), /derived copy .* is missing/);
  assert.match(checkSharedCopies(tree(true, { [canonical]: null, [copies[0]]: 'edited' })).join('\n'), /canonical .* is missing/);
  const emptied = { [`${skills}/khai-a/shared.json`]: '{"shared":{}}', [copies[0]]: 'edited' };
  assert.match(checkSharedCopies(tree(true, emptied)).join('\n'), /not declared/);
});

test('before activation: identity is not enforced, so the transition can add the declarations', () => {
  assert.deepEqual(checkSharedCopies(tree(false, { [copies[0]]: 'differs today' })), []);
  assert.deepEqual(checkSharedCopies(tree(false, Object.fromEntries([declaration('a'), declaration('b')]))), []);
});

test('a declaration outside the Rigging list, or a malformed one, is refused', () => {
  const stray = { [`${skills}/khai-c/shared.json`]: '{"shared":{"sourcebook":"references/sourcebook.md"}}',
    [`${skills}/khai-c/references/sourcebook.md`]: 'text' };
  assert.match(checkSharedCopies(tree(true, stray)).join('\n'), /not listed/);
  for (const bad of ['{"shared":{"Bad Name":"x.md"}}', '{"shared":{"sourcebook":"../x.md"}}', '{"shared":[]}', '{"shared":{},"x":1}']) {
    assert.notDeepEqual(checkSharedCopies(tree(true, { [`${skills}/khai-a/shared.json`]: bad })), []);
  }
});
