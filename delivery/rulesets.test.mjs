import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { engagementQueue, itemQueue, postQueue } from './check.mjs';
import { approved, canonical, checkedApproved, classify, exclusions, install, knownLegacy, mergeQueue, queueRules, withQueue, live as listLive, normalize, policyErrors, same, targets } from './rulesets.mjs';

const files = approved();
const byName = Object.fromEntries(files.map(file => [file.name, file]));
// The rulesets that let something in by pull request only.
const gated = files.filter(({ name }) => !Object.hasOwn(queueRules, name));
const rule = (ruleset, type) => ruleset.rules.find(entry => entry.type === type);

test('the approved rulesets are opening, positions-queue, queue-names, queues, rehearsal and rehearsal-v2', () => {
  assert.deepEqual(Object.keys(byName).sort(), ['opening', 'positions-queue', 'queue-names', 'queues', 'rehearsal', 'rehearsal-v2']);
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

test('rehearsal-v2 is rehearsal with only its name and target changed, without the Rehearsal that has a queue', () => {
  assert.deepEqual(byName['rehearsal-v2'].conditions.ref_name, { include: ['refs/heads/rehearsal/**/*'], exclude: byName['positions-queue'].conditions.ref_name.include });
  const retarget = { ...byName.rehearsal, name: 'rehearsal-v2',
    conditions: byName['rehearsal-v2'].conditions };
  assert.ok(same(retarget, byName['rehearsal-v2']));
});

test('the three queues are kept from force pushes and from deletion, and no other name under queue/ can be created', () => {
  const branches = names => names.map(name => `refs/heads/${name}`).sort();
  assert.deepEqual(byName.queues.rules, [{ type: 'deletion' }, { type: 'non_fast_forward' }]);
  assert.deepEqual(byName.queues.conditions.ref_name.include, branches([postQueue, itemQueue, engagementQueue]), 'the branches that the checker reads');
  assert.deepEqual(byName['queue-names'].rules, [{ type: 'creation' }]);
  assert.deepEqual(byName['queue-names'].conditions.ref_name.exclude, branches([postQueue, itemQueue, engagementQueue]));
  for (const name of Object.keys(queueRules)) {
    const { ref_name } = byName[name].conditions;
    for (const exclude of [[...ref_name.exclude, 'refs/heads/queue/other'], ref_name.exclude.slice(1).concat('refs/heads/x')]) {
      assert.match(policyErrors({ ...byName[name], conditions: { ref_name: { ...ref_name, exclude } } }).join(), /exclusions differ/);
    }
    for (const rules of [[], [...byName[name].rules, { type: 'update' }]]) assert.match(policyErrors({ ...byName[name], rules }).join(), /rules must be exactly/);
  }
});

test('positions-queue has every protection of the other Rehearsals, and a queue in place of the replay', () => {
  const queue = structuredClone(byName['positions-queue']);
  assert.deepEqual(withQueue, ['positions-queue']);
  assert.deepEqual(queue.conditions.ref_name, { include: ['refs/heads/rehearsal/company/positions'], exclude: [] }, 'GitHub gives a queue only to a branch named exactly');
  assert.ok(queue.conditions.ref_name.include.every(ref => !/[*?[]/.test(ref)));
  assert.deepEqual(rule(queue, 'merge_queue').parameters, mergeQueue);
  assert.equal(mergeQueue.merge_method, 'MERGE', 'a commit that an authorization pins stays in the history');
  assert.equal(mergeQueue.max_entries_to_build, 1);
  queue.rules = queue.rules.filter(({ type }) => type !== 'merge_queue');
  rule(queue, 'required_status_checks').parameters.strict_required_status_checks_policy = true;
  assert.ok(same({ ...queue, name: 'rehearsal-v2', conditions: byName['rehearsal-v2'].conditions }, byName['rehearsal-v2']));
  for (const change of [{ merge_method: 'REBASE' }, { max_entries_to_build: 2 }, { max_entries_to_merge: 2 }, { grouping_strategy: 'HEADGREEN' }]) {
    const other = structuredClone(byName['positions-queue']);
    Object.assign(rule(other, 'merge_queue').parameters, change);
    assert.match(policyErrors(other).join(), /merge queue must land one pull request at a time/);
  }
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
  test(`${name}: exact include target and exact exclusions`, () => {
    assert.deepEqual(byName[name].conditions.ref_name.include, include);
    assert.deepEqual(byName[name].conditions.ref_name.exclude, exclusions[name] ?? []);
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
  test(`policy: ${description} is caught in every ruleset with pull requests`, () => {
    for (const file of gated) {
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

// Review #245: every policy clause has a test that fails if the clause disappears.
const mutations = {
  'force pushes allowed': r => { r.rules = r.rules.filter(x => x.type !== 'non_fast_forward'); },
  'no approvals': r => { rule(r, 'pull_request').parameters.required_approving_review_count = 0; },
  'stale approvals kept': r => { rule(r, 'pull_request').parameters.dismiss_stale_reviews_on_push = false; },
  'no code-owner review': r => { rule(r, 'pull_request').parameters.require_code_owner_review = false; },
  'no last-push approval': r => { rule(r, 'pull_request').parameters.require_last_push_approval = false; },
  'unattributed changes unapproved': r => { rule(r, 'pull_request').parameters.require_extra_approval_for_unattributed_changes = false; },
  'branches up to date or not, the other way': r => { const c = rule(r, 'required_status_checks').parameters; c.strict_required_status_checks_policy = !c.strict_required_status_checks_policy; },
  'enforce-on-create flipped': r => { const c = rule(r, 'required_status_checks').parameters; c.do_not_enforce_on_create = !c.do_not_enforce_on_create; },
  'other required check': r => { rule(r, 'required_status_checks').parameters.required_status_checks = [{ context: 'Delivery route' }]; },
  'no pull request rule': r => { r.rules = r.rules.filter(x => x.type !== 'pull_request'); },
  'target tag': r => { r.target = 'tag'; },
  'evaluate only': r => { r.enforcement = 'evaluate'; },
  'bypass actor': r => { r.bypass_actors = [{ actor_id: 5, actor_type: 'RepositoryRole', bypass_mode: 'always' }]; },
  'extra include': r => { r.conditions.ref_name.include.push('refs/heads/x'); },
  'another exclusion': r => { r.conditions.ref_name.exclude = ['refs/heads/x']; },
  'a queue where none is approved, or none where one is': r => { r.rules = rule(r, 'merge_queue') ? r.rules.filter(x => x.type !== 'merge_queue') : [...r.rules, { type: 'merge_queue', parameters: mergeQueue }]; },
};
for (const ruleset of gated) for (const [what, mutate] of Object.entries(mutations)) {
  test(`policy: ${ruleset.name} with ${what} is refused`, () => {
    const copy = structuredClone(ruleset); mutate(copy);
    assert.ok(policyErrors(copy).length > 0);
    assert.ok(!same(copy, ruleset));
  });
}

test('policy: opening without deletion protection is refused', () => {
  const copy = structuredClone(byName.opening); copy.rules = copy.rules.filter(x => x.type !== 'deletion');
  assert.ok(policyErrors(copy).length > 0);
});

test('compare: order of arrays and keys never decides', () => {
  const copy = structuredClone(byName.opening);
  rule(copy, 'pull_request').parameters.allowed_merge_methods.reverse();
  const reordered = Object.fromEntries(Object.entries(copy).reverse());
  assert.ok(same(reordered, byName.opening));
  assert.deepEqual(canonical({ b: [2, 1], a: 1 }), { a: 1, b: [1, 2] });
});

test('diff: a MISSING approved ruleset is drift', () => {
  const { drift, lines } = classify(live().filter(r => r.name !== 'opening'), files);
  assert.equal(drift, true);
  assert.ok(lines.includes('MISSING opening'));
});

const stub = rulesets => { const calls = []; return { calls, call: (args, input) => {
  calls.push(args);
  const [path, query] = args.find(a => a.startsWith('repos/')).split('?');
  if (args.includes('POST')) return { id: 9000, ...JSON.parse(input) };
  const id = /rulesets\/(\d+)$/.exec(path);
  if (id) return rulesets.find(r => r.id === +id[1]) ?? rulesets.created;
  const q = new URLSearchParams(query), n = +q.get('per_page'), p = +q.get('page');
  return rulesets.slice((p - 1) * n, p * n);
} }; };

for (const count of [3, 100, 101, 250]) {
  test(`live: reads all ${count} rulesets across pages`, () => {
    const all = Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `r${i}`, enforcement: 'disabled' }));
    assert.equal(listLive(stub(all).call).length, count);
  });
}

test('install: refuses an existing name and sends no request', () => {
  const s = stub([]);
  assert.throws(() => install('rehearsal-v2', { files, current: live(), call: s.call }), /already exists/);
  assert.equal(s.calls.length, 0);
});

test('install: refuses a policy-violating approved file and sends no request', () => {
  const weak = structuredClone(files); weak.find(r => r.name === 'rehearsal-v2').bypass_actors = [{ actor_id: 5 }];
  const s = stub([]);
  assert.throws(() => install('rehearsal-v2', { files: weak, current: [], call: s.call }), /violate policy/);
  assert.equal(s.calls.length, 0);
});

test('install: creates once with POST and succeeds on an identical read-back', () => {
  const s = stub([]); s.call.created = null;
  const rulesets = []; const st = stub(rulesets);
  rulesets.created = { id: 9000, ...byName['rehearsal-v2'] };
  assert.equal(install('rehearsal-v2', { files, current: [], call: st.call }), 9000);
  assert.deepEqual(st.calls.map(a => a.includes('POST') ? 'POST' : 'GET'), ['POST', 'GET']);
});

test('install: a differing read-back fails', () => {
  const rulesets = []; const st = stub(rulesets);
  rulesets.created = { ...structuredClone(byName['rehearsal-v2']), id: 9000, enforcement: 'evaluate' };
  assert.throws(() => install('rehearsal-v2', { files, current: [], call: st.call }), /differs/);
});

test('checkedApproved: diff refuses to compare against weakened approved files', () => {
  const weak = structuredClone(files); weak[0].enforcement = 'disabled';
  assert.throws(() => checkedApproved(weak), /violate policy/);
});

test('cli: run through a symlinked path it still runs (usage error, exit 2)', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'rulesets-link-'));
  const repoRoot = fileURLToPath(new URL('..', import.meta.url));
  try { symlinkSync(repoRoot, join(tmp, 'link'), 'junction'); } catch { t.skip('symlinks unavailable'); return; }
  const r = spawnSync(process.execPath, [join(tmp, 'link', 'delivery', 'rulesets.mjs')], { encoding: 'utf8' });
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /Usage/);
});

// Owner follow-up on #239: the declaration set must be complete and unique at runtime.
for (const name of Object.keys(targets)) {
  test(`checkedApproved: a missing ${name} declaration is refused before any comparison`, () => {
    assert.throws(() => checkedApproved(files.filter(file => file.name !== name)), new RegExp(`missing ${name}`));
  });
  test(`checkedApproved: a duplicated ${name} declaration is refused`, () => {
    assert.throws(() => checkedApproved([...files, structuredClone(byName[name])]), new RegExp(`duplicated ${name}`));
  });
}

test('checkedApproved: an unknown extra declaration is refused', () => {
  assert.throws(() => checkedApproved([...files, { ...structuredClone(byName.rehearsal), name: 'extra' }]), /unknown extra/);
});

test('checkedApproved: the complete set passes', () => {
  assert.equal(checkedApproved(files).length, Object.keys(targets).length);
});

test('install: a missing declaration elsewhere in the set refuses and sends no request', () => {
  const s = stub([]);
  assert.throws(() => install('rehearsal-v2', { files: files.filter(f => f.name !== 'opening'), current: [], call: s.call }), /missing opening/);
  assert.equal(s.calls.length, 0);
});
