import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approved, classify, knownLegacy, normalize, policyErrors, same, targets } from './rulesets.mjs';

const files = approved();
const byName = Object.fromEntries(files.map(file => [file.name, file]));
const rule = (ruleset, type) => ruleset.rules.find(entry => entry.type === type);

test('the approved rulesets are opening, rehearsal and rehearsal-v2', () => {
  assert.deepEqual(Object.keys(byName).sort(), ['opening', 'rehearsal', 'rehearsal-v2']);
});

for (const ruleset of files) {
  test(`${ruleset.name}: satisfies every protection policy`, () => {
    assert.deepEqual(policyErrors(ruleset), []);
  });
}

test('opening protects the default branch and its deletion', () => {
  assert.deepEqual(byName.opening.conditions.ref_name.include, ['~DEFAULT_BRANCH']);
  assert.ok(rule(byName.opening, 'deletion'));
});

test('rehearsal-v2 is rehearsal with only its name and target changed', () => {
  assert.deepEqual(byName['rehearsal-v2'].conditions.ref_name.include, ['refs/heads/rehearsal/**/*']);
  const retarget = { ...byName.rehearsal, name: 'rehearsal-v2',
    conditions: { ref_name: { ...byName.rehearsal.conditions.ref_name, include: ['refs/heads/rehearsal/**/*'] } } };
  assert.ok(same(retarget, byName['rehearsal-v2']));
});

test('normalize ignores volatile API fields and rule order', () => {
  const api = { ...byName.rehearsal, id: 1, node_id: 'x', created_at: 'now', _links: {},
    rules: [...byName.rehearsal.rules].reverse().map(entry => ({ ...entry, ruleset_id: 1, ruleset_source: 'r' })) };
  assert.deepEqual(normalize(api), normalize(byName.rehearsal));
});

test('a weakened copy is detected', () => {
  const weak = structuredClone(byName['rehearsal-v2']);
  rule(weak, 'pull_request').parameters.require_last_push_approval = false;
  assert.ok(!same(weak, byName['rehearsal-v2']));
});

for (const [name, include] of Object.entries(targets)) {
  test(`${name}: exact include target and no exclusions`, () => {
    assert.deepEqual(byName[name].conditions.ref_name.include, include);
    assert.deepEqual(byName[name].conditions.ref_name.exclude, []);
  });
}

const live = () => files.map((file, index) => ({ ...structuredClone(file), id: 100 + index }));
const legacy = { name: 'repertoire', id: 27847988, enforcement: 'disabled', target: 'branch', bypass_actors: [], conditions: { ref_name: { include: ['refs/heads/repertoire/*'], exclude: [] } }, rules: [] };

test('diff: tracked rulesets matching and the known legacy ruleset disabled is no drift', () => {
  const { drift, lines } = classify([...live(), legacy], files);
  assert.equal(drift, false);
  assert.ok(lines.some(line => line.startsWith('KNOWN-LEGACY repertoire (27847988')));
  assert.ok(knownLegacy.some(known => known.id === 27847988));
});

for (const enforcement of ['active', 'evaluate']) {
  test(`diff: an unexpected ${enforcement} ruleset is drift`, () => {
    const extra = { ...legacy, name: 'surprise', id: 5, enforcement };
    const { drift, lines } = classify([...live(), legacy, extra], files);
    assert.equal(drift, true);
    assert.ok(lines.includes(`UNEXPECTED surprise (5, ${enforcement})`));
  });
  test(`diff: the known legacy ruleset enabled as ${enforcement} is drift`, () => {
    assert.equal(classify([...live(), { ...legacy, enforcement }], files).drift, true);
  });
}

for (const [description, edit] of [
  ['a changed include target', ruleset => { ruleset.conditions.ref_name.include = ['refs/heads/rehearsal/*']; }],
  ['an added exclusion', ruleset => { ruleset.conditions.ref_name.exclude = ['refs/heads/rehearsal/patterns/**/*']; }],
]) {
  test(`diff: ${description} on a live ruleset is drift`, () => {
    const current = live();
    edit(current.find(ruleset => ruleset.name === 'rehearsal-v2'));
    assert.equal(classify(current, files).drift, true);
  });
  test(`policy: ${description} in both rehearsal files is caught`, () => {
    for (const name of ['rehearsal', 'rehearsal-v2']) {
      const changed = structuredClone(byName[name]);
      edit(changed);
      assert.notDeepEqual(policyErrors(changed), [], `${name} with ${description}`);
    }
  });
}

for (const [description, edit] of [
  ['bypass actors', ruleset => { ruleset.bypass_actors = [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }]; }],
  ['no last-push approval', ruleset => { ruleset.rules.find(r => r.type === 'pull_request').parameters.require_last_push_approval = false; }],
  ['a check from another app', ruleset => { ruleset.rules.find(r => r.type === 'required_status_checks').parameters.required_status_checks[0].integration_id = 1; }],
  ['evaluate-only enforcement', ruleset => { ruleset.enforcement = 'evaluate'; }],
]) {
  test(`policy: ${description} is caught in every approved ruleset`, () => {
    for (const file of files) {
      const changed = structuredClone(file);
      edit(changed);
      assert.notDeepEqual(policyErrors(changed), [], `${file.name} with ${description}`);
    }
  });
}

for (const enforcement of ['active', 'evaluate', 'disabled']) {
  test(`diff: a second ${enforcement} ruleset with an approved name fails closed`, () => {
    const twin = { ...structuredClone(byName['rehearsal-v2']), id: 999, enforcement,
      conditions: { ref_name: { include: ['refs/heads/other/**/*'], exclude: [] } } };
    const { drift, lines } = classify([...live(), legacy, twin], files);
    assert.equal(drift, true);
    assert.ok(lines.some(line => line.startsWith('DUPLICATE rehearsal-v2 (') && line.includes('999')));
    assert.ok(!lines.some(line => line.startsWith('MATCH rehearsal-v2')));
  });
}

test('diff: an exact duplicate of an approved ruleset (identical content, second id) fails closed', () => {
  const copy = { ...structuredClone(byName.opening), id: 998 };
  assert.equal(classify([...live(), legacy, copy], files).drift, true);
});

test('diff: a second ruleset named like the known legacy one fails closed', () => {
  const twin = { ...legacy, id: 997 };
  const { drift, lines } = classify([...live(), legacy, twin], files);
  assert.equal(drift, true);
  assert.ok(lines.some(line => line.startsWith('DUPLICATE repertoire')));
});
