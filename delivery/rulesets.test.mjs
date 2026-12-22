import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approved, normalize, same } from './rulesets.mjs';

const files = approved();
const byName = Object.fromEntries(files.map(file => [file.name, file]));
const rule = (ruleset, type) => ruleset.rules.find(entry => entry.type === type);

test('the approved rulesets are opening, rehearsal and rehearsal-v2', () => {
  assert.deepEqual(Object.keys(byName).sort(), ['opening', 'rehearsal', 'rehearsal-v2']);
});

for (const ruleset of files) {
  test(`${ruleset.name}: active, no bypass, PR with independent code-owner approval, required Delivery route`, () => {
    assert.equal(ruleset.enforcement, 'active');
    assert.equal(ruleset.target, 'branch');
    assert.deepEqual(ruleset.bypass_actors, []);
    assert.ok(rule(ruleset, 'non_fast_forward'));
    const pr = rule(ruleset, 'pull_request').parameters;
    assert.ok(pr.required_approving_review_count >= 1);
    assert.equal(pr.dismiss_stale_reviews_on_push, true);
    assert.equal(pr.require_code_owner_review, true);
    assert.equal(pr.require_last_push_approval, true);
    const checks = rule(ruleset, 'required_status_checks').parameters;
    assert.equal(checks.strict_required_status_checks_policy, true);
    assert.deepEqual(checks.required_status_checks, [{ context: 'Delivery route', integration_id: 15368 }]);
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
