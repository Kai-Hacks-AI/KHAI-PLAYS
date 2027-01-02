import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const source = fileURLToPath(new URL('./check.mjs', import.meta.url));
const registry = JSON.parse(readFileSync(new URL('./fixtures/units-r1.json', import.meta.url))); // pinned R1 shape
const stepB = {
  collections: { ...registry.collections, playmaking: { opera: { skills: 1, shared: 1, company: 0, evaluation: 1 } } },
  historicalEvidence: [...registry.historicalEvidence,
    ...['material', 'foundations', 'architecture'].map(folder => `playmaking/opera/${folder}/**`)],
};
const a = 'plays/a/work.md';
const b = 'plays/b/work.md';
const p = 'patterns/p/work.md';
const opera = 'playmaking/opera/skills/example/work.md';
const study = 'playmaking/opera/evaluation/new-study';
const r1 = 'rehearsal/x/one';
const r2 = 'rehearsal/y/two';
const w1 = 'workshop/unrelated/slugs/edit';
const close = 'workshop/unrelated/slugs/close';
const hotfix = 'hotfix/free/repair';
const c1 = 'delivery/commissions/c1.json';
const c2 = 'delivery/commissions/c2.json';
const one = { rehearsal: r1, unit: 'plays/a', issue: 1 };
const two = { rehearsal: r2, unit: 'plays/b', issue: 2 };
const json = value => JSON.stringify(value);
const live = json(one);
const spent = json({ ...one, spent: true });
const withdrawn = json({ ...one, withdrawn: true });
const original = { [a]: 'original', [b]: 'original', [c1]: live };

function fixture(t, units = registry, defaultBranch = 'main') {
  const cwd = mkdtempSync(join(tmpdir(), 'delivery-commission-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'test@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'test@example.invalid' };
  const git = (args, input, index) => execFileSync('git', args, {
    cwd, env: index ? { ...env, GIT_INDEX_FILE: index } : env, input, encoding: 'utf8',
  }).trim();
  git(['init', '-q']);
  const checker = join(cwd, '.git', 'check.mjs');
  copyFileSync(source, checker);
  const registryFile = join(cwd, '.git', 'units.json');
  if (units === 'live') copyFileSync(fileURLToPath(new URL('./units.json', import.meta.url)), registryFile);
  else writeFileSync(registryFile, json(units));
  const blobs = new Map();
  const fixtureIndex = join(cwd, '.git', 'fixture-index');
  function tree(files, ...parents) {
    git(['read-tree', '--empty'], undefined, fixtureIndex);
    const entries = Object.entries(files).flatMap(([path, value]) => {
      if (value === null) return [];
      const { mode = '100644', text = value, oid } = typeof value === 'string' ? { text: value } : value;
      if (!oid && !blobs.has(text)) blobs.set(text, git(['hash-object', '-w', '--stdin'], text));
      return [`${mode} ${oid ?? blobs.get(text)}\t${path}\0`];
    });
    git(['update-index', '-z', '--index-info'], entries.join(''), fixtureIndex);
    const sha = git(['write-tree'], undefined, fixtureIndex);
    return git(['commit-tree', sha, ...parents.flatMap(parent => ['-p', parent]), '-m', 'fixture']);
  }
  const ref = (branch, sha) => git(['update-ref', `refs/remotes/origin/${branch}`, sha]);
  const advise = (branch, head) => spawnSync(process.execPath, [checker, '--advise', 'origin', `refs/heads/${branch}`, head],
    { cwd, env, encoding: 'utf8' });
  const start = tree(original);
  ref(defaultBranch, start);
  const eventPath = join(cwd, '.git', 'event.json');
  function verdict(id, expected, { base = start, head, files, from = w1, to = r1, fork = false, merge } = {}) {
    head ??= tree(files, base);
    merge ??= git(['commit-tree', `${head}^{tree}`, '-p', base, '-p', head, '-m', 'test merge']);
    const event = { number: 42, repository: { default_branch: defaultBranch }, pull_request: {
      base: { ref: to, sha: base, repo: { id: 1 } },
      head: { ref: from, sha: head, repo: { id: fork ? 2 : 1 } },
    } };
    writeFileSync(eventPath, json(event));
    const result = spawnSync(process.execPath, [checker], {
      cwd, env: { ...env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge }, encoding: 'utf8',
    });
    assert.ifError(result.error);
    assert.equal(result.status, expected === false ? 1 : 0, `${id}\n${result.stdout}\n${result.stderr}`);
    if (expected !== false) assert.ok(result.stdout.includes(`Delivery route passed: ${expected}.`), id);
    assert.match(result.stdout, /^Delivery commission=/m, id);
    return { ...result, merge, head };
  }
  const cast = (id, expected, patch, options) => verdict(id, expected, { files: { ...original, ...patch }, ...options });
  const register = (id, expected, patch, options) => cast(id, expected, patch, { from: 'commission/c2', to: defaultBranch, ...options });
  const open = (id, expected, patch, options) => cast(id, expected, { [a]: 'approved', [c1]: spent, ...patch },
    { from: r1, to: defaultBranch, ...options });
  return { tree, ref, git, start, verdict, cast, register, open, advise, cwd };
}

test('G1–G8, G11–G13, G15–G18, G20–G23 and N1 validate creation and immutable scope', t => {
  const f = fixture(t);
  const create = (id, patch, expected = false, options) => f.register(id, expected,
    { [c2]: json({ ...two, ...patch }) }, options);
  create('G1', {}, 'Registration');
  create('G2', { unit: 'plays/empty' }, 'Registration');
  for (const extra of ['delivery/check.mjs', a]) f.register('G3', false, { [c2]: json(two), [extra]: 'other' });
  for (const key of ['unit', 'rehearsal', 'issue']) f.register('G4', false,
    { [c1]: json({ ...one, [key]: two[key] }) }, { from: 'commission/c1' });
  f.register('G5 delete', false, { [c1]: null }, { from: 'commission/c1' });
  f.register('G5 rename', false, { [c1]: null, [c2]: live });
  for (const unit of [['plays/a', 'plays/b'], 'plays/a plays/b']) create('G6', { unit });
  for (const unit of ['plays', 'playmaking/opera/skills', 'plays/a/plot']) create('G7', { unit });
  create('G8', { unit: 'playmaking/opera' });
  for (const unit of ['plays/a/', './plays/a', 'plays/../plays/a', 'Plays/a', 'plays/a ']) create('G11', { unit });
  f.register('G12', false, { [c2]: json(two), 'delivery/commissions/c3.json': json(two) });
  create('G13', { rehearsal: r1 });
  for (const rehearsal of ['rehearsal/X/one', 'rehearsal/x/é', 'rehearsal/x/e\u0301']) create('G15', { rehearsal });
  f.register('G16', false, { 'delivery/commissions/C1.json': json(two) }, { from: 'commission/C1' });
  create('G17', { rehearsal: 'rehearsal/x' });
  for (const rehearsal of ['workshop/x', 'main', 'refs/heads/rehearsal/x/two', 'rehearsal/x/*']) create('G18', { rehearsal });
  f.register('G20', false, { [c2]: json(two).replace('{', '{"unit":"plays/a",') });
  f.register('G20 escaped duplicate', false, { [c2]: json(two).replace('{', '{"un\\u0069t":"plays/a",') });
  for (const text of [json({ ...two, issue: undefined }), json({ ...two, extra: true }),
    json({ ...two, issue: '2' }), '\uFEFF' + json(two), json(two) + '\0', '{']) {
    f.register('G21', false, { [c2]: text });
  }
  for (const mode of ['120000', '160000', '100755']) {
    f.register('G22', false, { [c2]: { mode, text: json(two), oid: mode === '160000' ? f.start : undefined } });
  }
  create('G23', {}, false, { fork: true });
  create('N1 both', { manifest: 'delivery/transitions/m.json' });
  create('N1 neither', { unit: undefined });
  const manifest = 'delivery/transitions/m.json';
  const files = { ...original, [manifest]: '{}' };
  const tip = f.tree(files, f.start);
  f.ref('main', tip);
  const refused = f.verdict('N1c manifest exists on the default tip', false, {
    base: tip, from: 'commission/c2', to: 'main', files: { ...files, [c2]: json({ rehearsal: r2, manifest, issue: 2 }) },
  });
  assert.match(refused.stderr, /Invalid manifest identity/);
});

test('G9–G10, G19 and N6–N7 enforce eligible units and Rehearsal creation', t => {
  const f = fixture(t, stepB);
  const create = (id, unit, verdict) => f.register(id, verdict, { [c2]: json({ ...two, unit }) });
  create('G9', 'playmaking/opera/evaluation/world-persona-exchange', false);
  create('G10', study, 'Registration');
  f.ref(r2, f.tree(original, f.start));
  create('G19 ahead', study, false);
  f.ref(r2, f.start);
  create('G19 equal', study, 'Registration');
  for (const unit of ['evaluation/world-persona-exchange', 'rehearsals/old',
    'material/old', 'foundations/old', 'architecture/old']) {
    create('N7', `playmaking/opera/${unit}`, false);
  }
  const first = { ...original, [c2]: json({ ...two, unit: study }), [`${study}/first.md`]: 'first' };
  const tip = f.tree(first, f.start);
  f.ref('main', tip);
  const second = f.verdict('N6 subsequent commission on a new study', 'Registration', {
    base: tip, files: { ...first, 'delivery/commissions/c3.json': json({ ...two, unit: study, rehearsal: 'rehearsal/y/three' }) },
    from: 'commission/c3', to: 'main',
  });
  f.ref('main', second.merge);
  f.verdict('N6 append', 'Casting', { base: second.merge, to: 'rehearsal/y/three', files: {
    ...first, 'delivery/commissions/c3.json': json({ ...two, unit: study, rehearsal: 'rehearsal/y/three' }),
    [`${study}/second.md`]: 'second',
  } });
  f.verdict('N6 edit', false, { base: tip, to: r2, files: { ...first, [`${study}/first.md`]: 'edit' } });
});

test('C1–C25, H1–H6 and N5 enforce Casting against the trusted scope', t => {
  const f = fixture(t);
  const first = f.cast('C1', 'Casting', { [a]: 'cast' });
  assert.match(first.stdout, /commission=c1 unit=plays\/a manifest=- issue=1/);
  f.cast('C2', 'Casting', { [a]: 'cast' }, { from: 'workshop/plays/b/edit' });
  f.cast('C3', false, { [b]: 'wrong' });
  f.cast('C4', false, { [a]: 'cast', [b]: 'wrong' });
  f.cast('C5', 'Casting', { [a]: 'next' }, { base: first.merge });
  const reverted = f.tree(original, first.merge);
  f.cast('C6', false, { [b]: 'wrong' }, { base: reverted });
  f.cast('C7', 'Casting', { [a]: 'cast' }, { base: reverted });
  const advanced = f.tree({ ...original, [a]: 'cast' }, f.start);
  f.ref('main', advanced);
  f.cast('C8', false, { [b]: 'wrong' }, { base: first.merge });
  f.ref('main', f.start);
  f.cast('C9', false, { [a]: 'cast' }, { to: r2 });
  f.cast('C10', false, { [a]: 'cast', [c2]: json(two) }, { to: r2 });
  const contaminated = f.tree({ ...original, [c2]: json(two), [c1]: json({ ...one, unit: 'plays/b' }) }, f.start);
  f.cast('C11', false, { [b]: 'cast', [c2]: json(two) }, { base: contaminated, to: r2 });
  f.cast('C12', false, { [b]: 'cast' }, { base: contaminated });
  for (const value of [null, json({ ...one, issue: 900 })]) f.cast('C13', false, { [a]: 'cast', [c1]: value });
  const delivered = f.tree({ ...original, [c1]: spent }, f.start);
  f.ref('main', delivered);
  for (const [id, from] of [['C14', w1], ['H5', hotfix]]) f.cast(id, false, { [a]: 'cast' }, { from });
  f.ref('main', f.start);
  for (const [id, path] of [['C15', p], ['C17', 'delivery/check.mjs']]) {
    const files = { ...original, [path]: 'prefilled' };
    f.verdict(id, false, { base: f.tree(files, f.start), files: { ...files, [a]: 'cast' } });
  }
  const before = f.tree({ [a]: 'original', [b]: 'original', 'delivery/check.mjs': 'old checker' });
  const withRegistration = f.tree({ ...original, 'delivery/check.mjs': 'new checker' }, before);
  f.ref('main', withRegistration);
  f.verdict('C16', 'Casting', { base: before, files: {
    [a]: 'cast', [b]: 'original', 'delivery/check.mjs': 'old checker',
  } });
  f.ref('main', f.start);
  for (const to of ['Rehearsal/x/one', 'rehearsal/x/One']) f.cast('C18', false, { [a]: 'cast' }, { to });
  f.cast('C19', 'Casting', { [a]: 'cast' }, { fork: true });
  f.ref('fork/main', contaminated);
  f.cast('C20', 'Casting', { [a]: 'cast' }, { fork: true });
  for (const [id, text] of [['C21', live], ['C22 malformed', '{']]) {
    f.ref('main', f.tree({ ...original, [c2]: text }, f.start));
    f.cast(id, false, { [a]: 'cast' });
  }
  f.git(['update-ref', '-d', 'refs/remotes/origin/main']);
  f.cast('C22 unavailable', false, { [a]: 'cast' });
  const withdrawnTip = f.tree({ ...original, [c1]: withdrawn }, f.start);
  f.ref('main', withdrawnTip);
  f.open('C23', false, {}, { base: withdrawnTip });
  const wrongBase = f.tree(original, f.start);
  f.ref('main', wrongBase);
  f.cast('C24', false, { [a]: 'moved', [b]: null });
  const sameUnit = { ...original, [c2]: json({ ...two, unit: one.unit }) };
  const both = f.tree(sameUnit, f.start);
  f.ref('main', both);
  const cross = f.verdict('C25', 'Casting', { base: both, from: 'workshop/y/two/edit', files: { ...sameUnit, [a]: 'cast' } });
  assert.match(cross.stdout, /commission=c1 /);
  f.ref('main', f.start);
  f.cast('H1', 'Hotfix Casting', { [a]: 'repair' }, { from: hotfix });
  f.cast('H2', false, { [b]: 'repair' }, { from: hotfix });
  f.cast('H3', false, { [a]: 'repair' }, { from: hotfix, to: r2 });
  const noUnit = { ...original, [a]: null };
  const empty = f.tree(noUnit, f.start);
  f.ref('main', empty);
  f.verdict('H4', false, { base: empty, files: { ...noUnit, [a]: 'new' }, from: hotfix });
  f.ref('main', f.start);
  f.cast('H6', false, { [a]: 'repair' }, { from: hotfix, to: 'main' });
  for (const [from, to] of [[w1, 'rehearsal/x'], ['workshop/opera/Director/fix', r1],
    ['hotfix/x', r1], ['rigging/x/extra', 'main'], ['commission/c2/extra', 'main']]) {
    f.cast('N5', false, { [a]: 'cast' }, { from, to });
  }
});

test('A-3 only a Sync can bring default branch history into a Rehearsal', t => {
  const f = fixture(t);
  const rehearsal = f.tree({ ...original, [a]: 'rehearsed' }, f.start);
  const files = { ...original, [a]: 'workshop change' };
  for (const [label, path] of [['another unit', b], ['the registered unit', a]]) {
    const tip = f.tree({ ...original, [path]: 'default change' }, f.start);
    f.ref('main', tip);
    f.git(['checkout', '--quiet', '--detach', rehearsal]);
    f.git(['merge', '--quiet', '-s', 'ours', 'origin/main', '-m', 'fixture']);
    const workshop = f.tree(files, f.git(['rev-parse', 'HEAD']));
    const refused = f.verdict(label, false, { base: rehearsal, head: workshop });
    assert.match(refused.stderr, /hidden merge of the default branch; use a Sync/i);
    f.verdict(`honest Casting with changes to ${label} on the default tip`, 'Casting', { base: rehearsal, files });
  }
});

test('S1–S13 and E6, E12–E19 enforce the two Sync rules', t => {
  const f = fixture(t);
  const removed = 'plays/a/removed.md';
  const reviewOnly = 'plays/a/review-only.md';
  const tipOnly = 'plays/a/tip-only.md';
  const identical = 'plays/a/identical.md';
  const unchanged = 'plays/a/unchanged.md';
  const before = { ...original, [removed]: 'remove me', [identical]: 'before', [unchanged]: 'unchanged' };
  const ancestor = f.tree(before, f.start);
  const work = { ...before, [a]: 'approved', [reviewOnly]: 'review-only', [identical]: 'identical' };
  const rehearsal = f.tree(work, ancestor);
  const closedFiles = { ...work, [c1]: spent };
  const closed = f.tree(closedFiles, rehearsal);
  const incoming = { ...before, [removed]: null, [identical]: 'identical', [tipOnly]: 'tip-only',
    [opera]: 'from tip', 'delivery/notes.md': 'from tip', [c2]: json(two) };
  const historical = f.tree(before, ancestor);
  const tip = f.tree(incoming, historical);
  f.ref('main', tip);
  const combined = { ...incoming, [a]: work[a], [reviewOnly]: work[reviewOnly] };
  const pure = { ...combined, [c1]: spent };
  function sync(id, expected, files, { base = rehearsal, take = tip, parents = [base, take], fork, merge } = {}) {
    return f.verdict(id, expected, { base, head: f.tree(files, ...parents), fork, merge,
      from: `workshop/free/scope/sync-${take.slice(0, 7)}` });
  }
  sync('S1', 'Sync', combined);
  sync('S2', 'Sync', combined);
  sync('S3', 'Sync', { ...combined, [a]: 'resolution' });
  for (const path of [b, opera, c1]) sync('S4', false, { ...combined, [path]: 'outside' });
  const side = f.tree({ ...before, [opera]: 'intermediate' }, ancestor);
  const integrated = f.tree(incoming, tip, side);
  f.ref('main', integrated);
  sync('S5', false, { ...work, [opera]: 'intermediate' }, { take: side });
  sync('S6', false, work, { take: historical });
  sync('S7', false, combined, { take: tip });
  f.ref('main', tip);
  assert.match(sync('S8', false, combined, { base: f.tree(combined, rehearsal, tip) }).stderr, /already contains/);
  sync('S9', false, { ...incoming, [b]: 'outside' }, { base: ancestor });
  const unregistered = f.tree({ ...before, [c1]: null });
  const registeredTip = f.tree(incoming, unregistered);
  f.ref('main', registeredTip);
  sync('S10 older than registration', false, { ...work, [c1]: null },
    { base: f.tree(work, unregistered), take: unregistered });
  for (const mark of [null, spent]) {
    const invalidTip = f.tree({ ...incoming, [c1]: mark }, ancestor);
    f.ref('main', invalidTip);
    sync('S11', false, combined, { take: invalidTip });
  }
  f.ref('main', tip);
  for (const parents of [[tip, rehearsal], [rehearsal], [rehearsal, tip, ancestor]]) {
    sync('S12 parents', false, combined, { parents });
  }
  sync('S12 fork', false, combined, { fork: true });
  const extra = 'plays/a/extra.md';
  sync('S13/E16 addition', 'Sync', { ...combined, [extra]: 'new work' });
  sync('E16 deletion', 'Sync', { ...combined, [unchanged]: null });
  for (const from of [w1, hotfix]) f.verdict('E6 closed Casting/Hotfix', false, {
    base: closed, from, files: { ...closedFiles, [a]: 'other' },
  });
  sync('E6/E12/E19', 'Sync', pure, { base: closed });
  for (const patch of [{ [extra]: 'new work' }, { [unchanged]: null }]) {
    sync('E13', false, { ...pure, ...patch }, { base: closed });
  }
  sync('E14', false, { ...pure, [a]: 'neither' }, { base: closed });
  for (const patch of [{ [a]: 'divergent' }, { [a]: null }, { [reviewOnly]: 'different addition' }]) {
    const conflict = f.tree({ ...incoming, ...patch }, ancestor);
    f.ref('main', conflict);
    assert.match(sync('E15', false, pure, { base: closed, take: conflict }).stderr, /Withdraw.*register anew/);
  }
  f.ref('main', tip);
  for (const patch of [{ [a]: before[a] }, { [c1]: live }]) {
    sync('E17', false, { ...pure, ...patch }, { base: closed });
  }
  sync('E18', false, { ...pure, [tipOnly]: null }, { base: closed });
  sync('E18 tip-only deletion', false, { ...pure, [removed]: before[removed] }, { base: closed });
});

test('O1–O13, E1–E5, E7–E11 and N2 enforce Closing, Opening and consumption', t => {
  const f = fixture(t);
  const work = f.cast('cast work', 'Casting', { [a]: 'approved' });
  const closing = (id, expected, patch = {}, options) => f.cast(id, expected,
    { [a]: 'approved', [c1]: spent, ...patch }, { base: work.merge, from: close, ...options });
  const closed = closing('E1', 'Closing Casting');
  assert.match(closed.stdout, /commission=c1 /);
  const advanced = f.tree({ ...original, [a]: 'approved', 'plays/a/second.md': 'second Casting' }, work.merge);
  for (const tip of [work.merge, advanced]) {
    f.ref(r1, tip);
    const advice = f.advise(close, closed.head);
    assert.ifError(advice.error);
    assert.equal(advice.status, 0, advice.stderr);
    assert.equal(advice.stderr, '');
    assert.match(advice.stdout, /\(Closing Casting\)/);
  }
  for (const [path, value] of [[a, 'extra'], [p, 'outside']]) closing('E2', false, { [path]: value });
  closing('E3', false, { [c1]: live, [c2]: json({ ...two, spent: true }) });
  for (const [key, value] of Object.entries({ unit: two.unit, rehearsal: r2, issue: 9, extra: 1 })) {
    closing('E4', false, { [c1]: json({ ...one, spent: true, [key]: value }) });
  }
  f.cast('E5', false, { [c1]: spent }, { from: close });
  const opening = f.open('O1/E7', 'Opening', {}, { head: closed.merge });
  assert.match(opening.stdout, /commission=c1 unit=plays\/a manifest=- issue=1/);
  f.open('O2', false, { [a]: original[a] });
  const badHead = f.tree({ ...original, [a]: 'approved', [b]: 'outside', [c1]: spent }, work.merge, f.start);
  f.verdict('O3 evil merge', false, { head: badHead, from: r1, to: 'main' });
  f.open('O4', false, { [c1]: json({ ...one, issue: 40, spent: true }) });
  for (const [id, path] of [['O5', b], ['O6', opera]]) {
    const current = { ...original, [path]: 'now on tip' };
    const tip = f.tree(current, f.start);
    f.ref('main', tip);
    const head = f.tree({ ...current, [a]: 'approved', [c1]: spent }, closed.merge);
    f.verdict(id, 'Opening', { base: tip, from: r1, to: 'main', head });
  }
  const noRegistration = f.tree({ ...original, [c1]: null }, f.start);
  f.ref('main', noRegistration);
  f.open('O7 only on head', false, {}, { base: noRegistration });
  f.open('O7 absent', false, { [c1]: null }, { base: noRegistration });
  f.ref('main', f.start);
  f.open('O9', false, {}, { fork: true });
  f.open('O10', false, {}, { from: w1 });
  for (const [id, patch] of [['N2/E7 missing mark', { [c1]: live }], ['N2/E7 extra path', { [p]: 'outside' }]]) {
    f.open(id, false, patch);
  }
  f.register('E9', false, { [c1]: spent }, { from: 'commission/c1' });
  closing('E10 fork', false, {}, { fork: true });
  const abandoned = f.tree({ ...original, [c1]: withdrawn }, f.start);
  f.ref('main', abandoned);
  closing('E10 withdrawn', false);
  const releaseBase = f.tree({ ...original, 'delivery/notes.md': 'new default work' }, f.start);
  for (const method of ['squash', 'rebase', 'merge']) {
    f.git(['switch', '--discard-changes', '--detach', method === 'rebase' ? opening.head : releaseBase]);
    if (method === 'squash') {
      f.git(['merge', '--squash', opening.head]);
      f.git(['commit', '-qm', 'opening squash']);
    } else if (method === 'rebase') {
      f.git(['rebase', releaseBase]);
    } else {
      f.git(['merge', '--no-ff', '-m', 'opening merge', opening.head]);
    }
    const tip = f.git(['rev-parse', 'HEAD']);
    f.ref('main', tip);
    assert.equal(f.git(['show', `${tip}:${c1}`]), spent, `O13/E11 ${method}`);
    for (const [from, to] of [[w1, r1], [hotfix, r1], [`workshop/free/slug/sync-${tip.slice(0, 7)}`, r1], [r1, 'main']]) {
      f.cast('O8/E8 replay', false, { [a]: 'replay', [c1]: spent }, { base: tip, from, to });
    }
    f.register('G14/E8', false, { [c1]: spent, [c2]: json({ ...two, rehearsal: r1 }) }, { base: tip });
  }
  const delivered = { ...original, [a]: 'approved', [c1]: spent };
  const next = { ...delivered, [c2]: json({ ...two, unit: one.unit }) };
  const tip = f.tree(next, opening.merge);
  f.ref('main', tip);
  f.verdict('O12', 'Opening', { base: tip, from: r2, to: 'main', files: {
    ...next, [a]: 'next commission', [c2]: json({ ...two, unit: one.unit, spent: true }),
  } });
  const compatible = fixture(t, stepB);
  const gone = { ...original, [c1]: json({ ...one, unit: 'playmaking/architecture' }) };
  const goneTip = compatible.tree(gone);
  compatible.ref('main', goneTip);
  assert.match(compatible.verdict('O11', false, { base: goneTip, from: r1, to: 'main',
    files: { ...gone, [c1]: json({ ...one, unit: 'playmaking/architecture', spent: true }) },
  }).stderr, /Withdraw the commission/);
});

test('a Skill keeps its Rehearsal: its Opening needs no closing and leaves the registration live', t => {
  const f = fixture(t, stepB);
  const skill = 'playmaking/opera/skills/example';
  const c3 = 'delivery/commissions/c3.json';
  const registration = json({ rehearsal: r2, unit: skill, issue: 3 });
  const files = { ...original, [opera]: 'first', [c3]: registration };
  const tip = f.tree(files, f.start);
  f.ref('main', tip);
  const open = (id, expected, patch, options) => f.verdict(id, expected, { base: tip, from: r2, to: 'main', files: { ...files, ...patch }, ...options });
  const landed = open('goes on', 'Opening', { [opera]: 'second' });
  open('nothing to open', false, {});
  open('another unit', false, { [opera]: 'second', [a]: 'outside' });
  open('a changed registration', false, { [opera]: 'second', [c3]: registration.replace('3', '4') });
  open('a withdrawn mark', false, { [opera]: 'second', [c3]: registration.replace('}', ',"withdrawn":true}') });
  open('no registration left', false, { [opera]: 'second', [c3]: null });
  open('a fork', false, { [opera]: 'second' }, { fork: true });
  open('closed for good', 'Opening', { [opera]: 'second', [c3]: registration.replace('}', ',"spent":true}') });

  // The branch is gone with the merge. It is established again at the new tip, and the next step goes the same way.
  f.ref('main', landed.merge);
  f.ref(r2, landed.merge);
  const next = { ...files, [opera]: 'third' };
  const casting = f.verdict('next Casting', 'Casting', { base: landed.merge, from: w1, to: r2, files: next });
  f.verdict('next Opening', 'Opening', { base: landed.merge, head: casting.merge, from: r2, to: 'main' });

  // Whatever is no Skill closes first, as before.
  f.ref('main', f.start);
  f.open('a Play without closing', false, { [c1]: live });
});

test('A-6 Closing Casting advises syncing when the Rehearsal predates registration', t => {
  const f = fixture(t);
  const before = f.tree({ ...original, [c1]: null });
  const tip = f.tree(original, before);
  f.ref('main', tip);
  const work = f.cast('Casting before registration is synced', 'Casting', { [a]: 'approved', [c1]: null }, { base: before });
  const closed = f.cast('Closing before registration is synced', false, { [a]: 'approved', [c1]: spent },
    { base: work.merge, from: close });
  assert.match(closed.stderr, /A Sync must bring the registration in first/);
});

test('W1–W8 and N3–N4 enforce withdrawal and permanent registration history', t => {
  const f = fixture(t);
  const withdraw = (id, expected, patch, options) =>
    f.register(id, expected, { [c1]: withdrawn, ...patch }, { from: 'commission/c1', ...options });
  const first = withdraw('W1', 'Withdrawal');
  for (const [key, value] of Object.entries({ unit: two.unit, rehearsal: r2, issue: 9, extra: 1 })) {
    withdraw('W3/N4', false, { [c1]: json({ ...one, withdrawn: true, [key]: value }) });
  }
  withdraw('W3 remove', false, { [c1]: json({ ...one, issue: undefined, withdrawn: true }) });
  for (const patch of [{ [a]: 'other' }, { [c2]: json(two) }]) withdraw('W4/W8', false, patch);
  withdraw('W7 fork', false, {}, { fork: true });
  withdraw('W7 Rigging', false, {}, { from: 'rigging/withdraw' });
  f.register('W8 creation with modification', false, { [c2]: json(two), [c1]: withdrawn });
  for (const mark of [spent, withdrawn]) {
    const tip = mark === withdrawn ? first.merge : f.tree({ ...original, [c1]: mark }, f.start);
    f.ref('main', tip);
    withdraw('W2', false, {}, { base: tip });
    for (const value of [live, null]) withdraw('W5', false, { [c1]: value }, { base: tip });
  }
  for (const [from, to] of [[w1, r1], [hotfix, r1], [`workshop/free/slug/sync-${first.merge.slice(0, 7)}`, r1], [r1, 'main']]) {
    f.cast('W6/N3', false, { [a]: 'work', [c1]: withdrawn }, { base: first.merge, from, to });
  }
  f.register('W6 new registration', false, { [c1]: withdrawn, [c2]: json({ ...two, rehearsal: r1 }) }, { base: first.merge });
});

test('step B accepts the nested tree and retains every R1 evidence pattern', t => {
  const f = fixture(t);
  const file = 'delivery/units.json';
  const rig = { from: 'rigging/registry', to: 'main' };
  f.cast('exact step B tree', 'Rigging', { [file]: json(stepB) }, rig);
  for (const historicalEvidence of [stepB.historicalEvidence.slice(1), stepB.historicalEvidence.slice(0, -1)]) {
    f.cast('must retain and add evidence', false, { [file]: json({ ...stepB, historicalEvidence }) }, rig);
  }
  const mixed = structuredClone(stepB);
  mixed.collections.playmaking.skills = 1;
  f.cast('mixed tree', false, { [file]: json(mixed) }, rig);
  const installed = fixture(t, stepB);
  const unit = 'playmaking/opera/skills/opera';
  const plan = { ...original, [c2]: json({ ...two, unit }) };
  const tip = installed.tree(plan);
  installed.ref('main', tip);
  installed.verdict('walk the nested tree without reserving opera', 'Casting', {
    base: tip, to: r2, files: { ...plan, [`${unit}/SKILL.md`]: 'new' },
  });
  installed.verdict('disable old collector after B', false, {
    base: tip, to: 'repertoire/playmaking.opera/old', from: 'work/edit', files: { ...plan, [opera]: 'other' },
  });
});

test('Step C refuses old source and target forms with branch guidance', t => {
  const f = fixture(t, 'live');
  const old = 'repertoire/playmaking.opera/old';
  for (const from of [w1, hotfix, 'rigging/edit', 'commission/c2', r1, old, 'topic']) {
    const result = f.cast(from, false, { [opera]: 'work' }, { from, to: old });
    assert.match(result.stderr, /Old-form collectors.*commission\/<commission>.*workshop\/<area>.*rehearsal\/<area>/);
  }
  for (const from of ['topic', 'work/topic', 'recovery/x', 'workshop/plays/a/scene/edit']) {
    const result = f.cast(from, false, { [a]: 'work' }, { from });
    assert.match(result.stderr, /workshop\/<area>\/<scope>\/<change>/);
  }
  for (const route of [{ to: 'rehearsal/plays/a/scene' }, { from: 'rehearsal/plays/a/scene', to: 'main' }]) {
    assert.match(f.cast('old Rehearsal', false, { [a]: 'work' }, route).stderr, /rehearsal\/<area>\/<scope>/);
  }
});

test('X13 Castings, Closing Castings and Hotfixes hold no merge that hides another line or work of its own', t => {
  const f = fixture(t);
  const second = { ...original, [c2]: json({ ...two, unit: one.unit }) };
  const tip = f.tree(second, f.start);
  f.ref('main', tip);
  const work = { ...second, [a]: 'first Rehearsal work' };
  const first = f.tree(work, tip);
  const other = f.tree({ ...second, [a]: 'second Rehearsal work' }, tip);
  f.ref(r1, first);
  f.ref(r2, other);
  const workshop = f.tree({ ...work, [a]: 'Workshop work' }, tip);
  const clean = f.tree({ ...work, [a]: 'Workshop work' }, workshop, first);
  const foreign = f.tree(work, workshop, other);
  const hidden = f.tree({ ...work, [a]: 'final Workshop work' }, foreign, first);
  // The same work rebased onto the Rehearsal tip passes.
  const rebased = f.tree({ ...work, [a]: 'Workshop work' }, first);
  f.verdict('rebased onto own Rehearsal tip', 'Casting', { base: first, head: rebased });
  // Refused: taking in the own Rehearsal with a conflict that somebody resolved, the own Rehearsal as the first parent, and
  // hiding another Rehearsal. What passes is in base-sync.test.ts.
  const reversed = f.tree({ ...work, [a]: 'Workshop work' }, first, workshop);
  for (const [what, head] of [['merge own Rehearsal tip', clean], ['own Rehearsal as first parent', reversed]]) {
    const result = f.verdict(what, false, { base: first, head });
    assert.match(result.stderr, /must not contain merge commits/);
  }
  for (const from of [w1, hotfix, close]) {
    const head = from === close ? f.tree({ ...work, [c1]: spent }, hidden) : hidden;
    const result = f.verdict(from, false, { from, base: first, head });
    assert.match(result.stderr, /must not contain merge commits/);
  }
});

test('Q12 a registry change travels alone through Rigging', t => {
  const f = fixture(t);
  const patch = { 'delivery/units.json': json(stepB) };
  const rig = { from: 'rigging/registry', to: 'main' };
  f.cast('registry only', 'Rigging', patch, rig);
  for (const extra of ['delivery/check.mjs', 'README.md', a, c2]) {
    const result = f.cast(extra, false, { ...patch, [extra]: 'other' }, rig);
    assert.match(result.stderr, /a registry change travels alone/);
  }
});

test('Doors travel through Rigging alone, or with their unit', t => {
  const f = fixture(t, 'live');
  const rig = { from: 'rigging/doors', to: 'main' };
  for (const doors of [['plays/README.md'], ['playhouses/AGENTS.md'], ['plays/a/README.md', 'plays/b/README.md'],
    ['plays/a/AGENTS.md', 'plays/README.md', 'AGENTS.md']]) {
    f.cast(doors.join(', '), 'Rigging', Object.fromEntries(doors.map(path => [path, 'door'])), rig);
  }
  f.cast('a door with its unit', 'Casting', { 'plays/a/README.md': 'door', [a]: 'edited' });
  assert.match(f.cast('the door of another unit', false, { 'plays/b/README.md': 'door', [a]: 'edited' }).stderr, /outside the registered unit/);
  assert.match(f.cast('a door and a text through Rigging', false, { 'plays/a/README.md': 'door', [a]: 'edited' }, rig).stderr,
    /requires a same-repository registered Rehearsal/);
  assert.match(f.cast('a door before anything stands', false, { 'plays/new/README.md': 'door' }, rig).stderr, /opens on an empty unit/);
  assert.match(f.cast('a door before the first text', false,
    { 'plays/new/README.md': 'door', 'plays/new/AGENTS.md': 'door' }, rig).stderr, /opens on an empty unit/);
  for (const path of ['plays/a/personas/README.md', 'plays/a/readme.md', 'company/README.md', 'playmaking/README.md',
    'playmaking/opera/skills/example/README.md', 'unknown/README.md']) {
    f.cast(`no door: ${path}`, false, { [path]: 'door' }, rig);
  }
});

for (const name of ['skills/voice', 'shared/sourcebook', 'company', 'evaluation/new-study']) {
  test(`Live registry registers and casts OPERA ${name}`, t => {
    const f = fixture(t, 'live');
    const unit = `playmaking/opera/${name}`;
    const registration = json({ ...two, unit });
    const { merge } = f.register('register OPERA unit', 'Registration', { [c2]: registration });
    f.ref('main', merge);
    f.verdict('cast OPERA unit', 'Casting', {
      base: merge, to: r2, files: { ...original, [c2]: registration, [`${unit}/record.md`]: 'new' },
    });
  });
}

for (const folder of ['evaluation/new-study', 'rehearsals', 'material', 'foundations', 'architecture']) {
  test(`Live registry refuses editing an existing OPERA ${folder} record`, t => {
    const f = fixture(t, 'live');
    const unit = `playmaking/opera/${folder}`;
    const path = `${unit}/record.md`;
    const evaluation = folder.startsWith('evaluation/');
    const before = { ...original, [path]: 'existing record' };
    if (evaluation) before[c2] = json({ ...two, unit });
    const base = f.tree(before, f.start);
    f.ref('main', base);
    const route = evaluation ? { to: r2 } : { from: 'rigging/edit', to: 'main' };
    const result = f.verdict('edit existing file', false, {
      base, ...route, files: { ...before, [path]: 'edited record' },
    });
    assert.match(result.stderr, evaluation ? /Preservation rules protect/ : /No delivery route owns/);
  });
}

test('Step C requires a registry unit for registration and Rigging', t => {
  const f = fixture(t, 'live');
  const unit = 'playmaking/unregistered';
  assert.match(f.register('unowned unit', false, { [c2]: json({ ...two, unit }) }).stderr,
    /does not name an eligible unit.*registry change first/);
  assert.match(f.cast('unowned path', false, { [`${unit}/record.md`]: 'new' }, {
    from: 'rigging/edit', to: 'main',
  }).stderr, /No delivery route owns.*registry change first/);
});

test('The repertoire default supports registration, withdrawal and Closing Casting', t => {
  const f = fixture(t, 'live', 'repertoire');
  f.register('register on repertoire', 'Registration', { [c2]: json(two) });
  f.register('withdraw on repertoire', 'Withdrawal', { [c1]: withdrawn }, { from: 'commission/c1' });
  f.cast('hotfix on repertoire', 'Hotfix Casting', { [a]: 'repair' }, { from: hotfix });
  const result = f.cast('cast on repertoire', 'Casting', { [a]: 'work' });
  f.verdict('close on repertoire', 'Closing Casting', {
    from: close, base: result.merge, files: { ...original, [a]: 'work', [c1]: spent },
  });
});

test('X13 advice asks for the Rehearsal when it is not fetched and holds a merge', t => {
  const f = fixture(t);
  const landed = f.tree({ ...original, [a]: 'landed' }, f.start);
  const rehearsalTip = f.tree({ ...original, [a]: 'landed' }, f.start, landed);
  const head = f.tree({ ...original, [a]: 'Workshop work' }, rehearsalTip);
  const missing = f.advise(w1, head);
  assert.equal(missing.status, 1, missing.stdout);
  assert.match(missing.stderr, /Fetch the Rehearsal first/);
  f.ref(r1, rehearsalTip);
  const fetched = f.advise(w1, head);
  assert.equal(fetched.status, 0, fetched.stderr);
  assert.match(fetched.stdout, /→ rehearsal\/x\/one \(Casting\)/);
});

function manifestFixture(t) {
  const f = fixture(t, 'live');
  const from = 'plays/a/work.md';
  const evidence = 'plays/a/rehearsals/notes.md';
  const raw = 'plays/a/raw/run.txt';
  const digest = 'plays/a/raw-sha256.txt';
  const consumer = 'plays/b/reference.md';
  const destination = 'playmaking/opera/evaluation/arrived';
  const to = `${destination}/work.md`;
  const targetEvidence = `${destination}/rehearsals/notes.md`;
  const targetRaw = `${destination}/raw/run.txt`;
  const targetDigest = `${destination}/raw-sha256.txt`;
  const path = `delivery/relocations/${destination}/move.json`;
  const reversePath = 'delivery/relocations/plays/a/undo.json';
  const source = {
    [from]: 'link old://doc', [evidence]: 'old://notes', [raw]: 'raw bytes',
    [digest]: `${createHash('sha256').update('raw bytes').digest('hex')}  raw/run.txt\n`,
    [consumer]: 'reference', 'delivery/units.json': readFileSync(new URL('./units.json', import.meta.url), 'utf8'),
  };
  const baseline = f.tree(source);
  const manifest = {
    kind: 'relocation', commission: 'move', baseline,
    moves: [{ from, to }, { from: evidence, to: targetEvidence }, { from: raw, to: targetRaw },
      { from: digest, to: targetDigest }],
    edits: [{ from, prefixes: [['old://', 'middle://'], ['middle://', 'new://']] }],
    consumers: [consumer],
  };
  const authorization = { rehearsal: r1, manifest: path, issue: 1 };
  const landed = { ...source, [path]: json(manifest) };
  const landedTip = f.tree(landed, baseline);
  const registered = { ...landed, [c1]: json(authorization) };
  const registeredTip = f.tree(registered, landedTip);
  const patch = {
    [from]: null, [evidence]: null, [raw]: null, [digest]: null,
    [to]: 'link new://doc', [targetEvidence]: source[evidence], [targetRaw]: source[raw], [targetDigest]: source[digest],
  };
  const work = { ...registered, ...patch };
  const castTip = f.tree(work, registeredTip);
  const closed = { ...work, [c1]: json({ ...authorization, spent: true }) };
  const closedTip = f.tree(closed, castTip);
  const consumed = f.tree(closed, registeredTip);
  const reverse = {
    kind: 'reverse', commission: 'undo', reverses: path, baseline: consumed,
    moves: manifest.moves.map(({ from, to }) => ({ from: to, to: from })),
    edits: [{ from: to, prefixes: [['new://', 'middle://'], ['middle://', 'old://']] }],
    consumers: [],
  };
  const reversedLanded = { ...closed, [reversePath]: json(reverse) };
  const reversedTip = f.tree(reversedLanded, consumed);
  const reverseRegistration = { rehearsal: r2, manifest: reversePath, issue: 2 };
  const reverseReady = { ...reversedLanded, [c2]: json(reverseRegistration) };
  const reverseReadyTip = f.tree(reverseReady, reversedTip);
  const restored = {
    ...reverseReady, ...source, [to]: null, [targetEvidence]: null, [targetRaw]: null, [targetDigest]: null,
  };

  function rig(id, expected, files, base = baseline) {
    f.ref('main', base);
    return f.verdict(id, expected, { base, from: 'rigging/manifests', to: 'main', files });
  }
  function land(id, expected, data, { base = baseline, files = source, target = path } = {}) {
    return rig(id, expected, { ...files, [target]: json(data) }, base);
  }
  function register(id, expected, record = authorization, { base = landedTip, files = landed, slot = 1 } = {}) {
    f.ref('main', base);
    return f.verdict(id, expected, {
      base, from: `commission/c${slot}`, to: 'main', files: { ...files, [slot === 1 ? c1 : c2]: json(record) },
    });
  }
  function gate(id, expected, options = {}) {
    const { tip = registeredTip, base = registeredTip, files = work, ...route } = options;
    f.ref('main', tip);
    return f.verdict(id, expected, { base, files, ...route });
  }
  function sync(id, expected, files, incoming, { base = castTip, before = work, alter = {} } = {}) {
    const tip = f.tree(files, registeredTip);
    const head = f.tree({ ...before, ...Object.fromEntries(incoming.map(path => [path, files[path]])), ...alter }, base, tip);
    return gate(id, expected, { tip, base, head, from: `workshop/x/y/sync-${tip.slice(0, 7)}` });
  }
  return {
    ...f, from, evidence, raw, digest, consumer, destination, to, targetEvidence, targetDigest, path, reversePath,
    source, baseline, manifest, authorization, landed, landedTip, registered, registeredTip, patch, work, castTip, closed,
    closedTip, consumed, reverse, reversedLanded, reversedTip, reverseRegistration, reverseReady, reverseReadyTip, restored,
    rig, land, register, gate, sync,
  };
}

async function cases(t, entries) {
  for (const [id, check] of Object.entries(entries)) {
    await t.test(id, () => check(id));
  }
}

const freshRecord = (f, manifest = f.path) => ({ rehearsal: r2, manifest, issue: 2 });
const stale = result => assert.match(result.stderr, /stale baseline/);
const otherManifest = 'delivery/transitions/extra.json';

test('R2 relocation landing and registration', async t => {
  const f = manifestFixture(t);
  const { source, manifest, path, landed, landedTip } = f;
  const badMove = (id, to, target = path) => f.land(id, false, {
    ...manifest, moves: [{ from: f.from, to }], edits: [],
  }, { target });
  const forward = (id, expected, files, data = manifest) => {
    const tip = f.tree(files, f.baseline);
    return f.land(id, expected, data, { base: tip, files });
  };
  await cases(t, {
    RL1a: id => f.land(id, 'Rigging', manifest),
    RL1b: id => f.rig(id, false, { ...landed, [otherManifest]: '{}' }),
    RL1c: id => f.rig(id, false, { ...landed, 'delivery/extra.md': 'extra' }),
    RL1d: id => f.rig(id, false, { ...landed, ...f.patch }),
    RL2a: id => f.register(id, 'Registration'),
    RL2b: id => f.register(id, false, f.authorization, { base: f.baseline, files: source }),
    RL2c: id => f.register(id, false, { ...f.authorization, manifest: 'delivery/rogue.json' }),
    RL3a: id => f.rig(id, false, { ...landed, [path]: json({ ...manifest, consumers: [] }) }, landedTip),
    RL3b: id => f.rig(id, false, source, landedTip),
    RL10a: id => f.land(id, false, { ...manifest, edits: [{ ...manifest.edits[0], from: f.evidence }] }),
    RL10b: id => f.land(id, false, { ...manifest, edits: [{ ...manifest.edits[0], from: f.raw }] }),
    RL10c: id => badMove(id, 'playmaking/opera/evaluation/pitch-to-tune/work.md',
      'delivery/relocations/playmaking/opera/evaluation/pitch-to-tune/move.json'),
    RL10d: id => badMove(id, 'plays/b/rehearsals/x.md', 'delivery/relocations/plays/b/move.json'),
    // #293 (Intendant): every source in one registered unit, so the exact reverse exists.
    RL24a: id => {
      const other = 'plays/b/other.md';
      const files = { ...source, [other]: 'other' };
      const base = f.tree(files, f.baseline);
      const data = { ...manifest, baseline: base, moves: [...manifest.moves, { from: other, to: `${f.destination}/other.md` }] };
      assert.match(f.land(id, false, data, { base, files }).stderr, /one registered unit/);
    },
    RL24b: id => {
      const unowned = 'playmaking/opera/rehearsals/old/record.md';
      const files = { ...source, [unowned]: 'historical' };
      const base = f.tree(files, f.baseline);
      const data = { ...manifest, baseline: base, moves: [...manifest.moves, { from: unowned, to: `${f.destination}/record.md` }] };
      assert.match(f.land(id, false, data, { base, files }).stderr, /one registered unit/);
    },
    RL24c: id => f.land(id, 'Rigging', manifest),
    RL11a: id => stale(forward(id, false, { ...source, [f.to]: 'already exists' })),
    RL11b: id => stale(forward(id, false, { ...source, [f.from]: null })),
    RL22: id => {
      const missing = 'plays/b/missing.md';
      const result = f.land(id, false, { ...manifest, consumers: [missing] });
      assert.match(result.stderr, /Consumer plays\/b\/missing\.md does not exist at the baseline/);
    },
    RV11: id => {
      const files = { ...source, [f.from]: 'old:// and new://' };
      const baseline = f.tree(files, f.baseline);
      assert.match(f.land(id, false, { ...manifest, baseline }, { files, base: baseline }).stderr, /invertible/);
    },
    N8e: id => f.register(id, false, { ...f.authorization, unit: f.destination, manifest: undefined }),
    'Q7 consumer edits': id => f.land(id, false, { ...manifest, edits: [{ ...manifest.edits[0], from: f.consumer }] }),
    'Q7 baseline history': id => f.land(id, false, { ...manifest, baseline: f.tree(source, f.start) }),
    'Schema duplicate keys': id => f.rig(id, false, { ...source, [path]: json(manifest).replace('"kind":', '"kind":"relocation","kind":') }),
    'Schema duplicate targets': id => f.land(id, false, { ...manifest, moves: [...manifest.moves, manifest.moves[0]] }),
    'Schema unsafe path': id => f.land(id, false, { ...manifest, consumers: ['plays/../README.md'] }),
  });
});

test('R2 relocation Casting, Sync and Opening', async t => {
  const f = manifestFixture(t);
  const { work, registered, registeredTip, closed, closedTip, source, path, authorization } = f;
  const cast = (id, expected, changes = {}) => f.gate(id, expected, { files: { ...work, ...changes } });
  const newer = patch => f.tree({ ...registered, ...patch }, registeredTip);
  const open = (id, expected, options = {}) => f.gate(id, expected, {
    to: 'main', from: r1, files: closed, head: closedTip, ...options,
  });
  const closeCast = (id, expected, base = f.castTip, files = closed) => f.gate(id, expected, { from: close, base, files });
  const added = 'patterns/extra/work.md';
  const extra = { [added]: 'unrelated' };
  const unitRecord = { rehearsal: r1, unit: 'plays/a', issue: 1 };

  await cases(t, {
    RL5: id => cast(id, 'Casting'),
    RL6a: id => cast(id, false, { [f.targetDigest]: 'bad digest' }),
    RL6b: id => cast(id, false, { [f.targetEvidence]: 'modified evidence' }),
    RL6c: id => cast(id, false, { [f.to]: source[f.from] }),
    RL6d: id => cast(id, false, { [f.to]: 'link new://doc plus more' }),
    RL7a: id => cast(id, false, { [`${f.destination}/extra.md`]: 'extra' }),
    RL7b: id => cast(id, false, { [f.consumer]: 'changed' }),
    RL7c: id => cast(id, false, { [f.from]: source[f.from] }),
    RL7d: id => cast(id, false, { [f.to]: null, [`${f.destination}/alternate.md`]: work[f.to] }),
    RL8: id => f.gate(id, false, { files: { ...registered, [f.from]: null, [f.to]: work[f.to] } }),
    RL9: id => cast(id, false, { [f.to]: { mode: '100755', text: work[f.to] } }),
    RL12: id => {
      const bad = `${'0'.repeat(64)}  raw/run.txt\n`;
      const start = { ...source, [f.digest]: bad };
      const baseline = f.tree(start);
      const files = { ...start, [path]: json({ ...f.manifest, baseline }), [c1]: json(authorization) };
      const tip = f.tree(files, baseline);
      const result = f.gate(id, false, { tip, base: tip, files: { ...files, ...f.patch, [f.targetDigest]: bad } });
      assert.match(result.stderr, /Digest mismatch/);
    },
    RL13a: id => stale(f.gate(id, false, { tip: newer({ [f.evidence]: 'changed' }) })),
    RL13b: id => stale(f.gate(id, false, { tip: newer({ [f.from]: 'changed' }) })),
    RL13c: id => stale(f.gate(id, false, { tip: newer({ [f.consumer]: 'changed' }) })),
    RL13d: id => f.gate(id, 'Casting', { tip: newer(extra) }),
    RL14a: id => f.sync(id, 'Sync', { ...registered, ...extra }, [added]),
    RL14b: id => stale(f.sync(id, false, { ...registered, [f.from]: 'changed' }, [f.from])),
    RL14c: id => stale(f.sync(id, false, { ...registered, [f.consumer]: 'changed' }, [f.consumer])),
    RL14d: id => f.sync(id, false, { ...registered, ...extra }, [added], { alter: { [added]: 'different' } }),
    RL15a: id => closeCast(id, 'Closing Casting'),
    RL15b: id => open(id, 'Opening'),
    RL15c: id => open(id, false, { head: f.castTip }),
    RL15d: id => open(id, false, { head: f.tree({ ...closed, ...extra }, closedTip) }),
    RL15e: id => {
      const tip = newer({ [f.consumer]: 'changed' });
      stale(open(id, false, { tip, base: tip }));
    },
    RL16a: id => f.gate(id, false, { tip: f.consumed, base: f.consumed, files: closed }),
    RL16b: id => f.register(id, false, freshRecord(f), { base: f.consumed, files: closed, slot: 2 }),
    RL18a: id => f.gate(id, false, { tip: f.landedTip, base: f.landedTip, files: { ...f.landed, ...f.patch } }),
    RL18b: id => {
      const files = { ...registered, [c1]: json(unitRecord) };
      const tip = f.tree(files, f.landedTip);
      f.gate(id, false, { tip, base: tip, files: { ...files, ...f.patch } });
    },
    RL18c: id => {
      const files = { ...registered, [path]: null };
      const tip = f.tree(files, f.baseline);
      f.gate(id, false, { tip, base: tip, files: work });
    },
    RL18d: id => cast(id, false, { [f.to]: null, 'plays/b/work.md': work[f.to] }),
    RL18e: id => f.rig(id, false, { ...registered, ...f.patch }, registeredTip),
    RL23: id => {
      const left = 'plays/a/new/left.md';
      const files = { ...registered, [left]: 'added after baseline' };
      const tip = f.tree(files, registeredTip);
      stale(f.gate(id, false, { tip }));
      stale(f.sync(id, false, files, [left]));
      stale(open(id, false, { tip, base: tip }));
    },
    'Closed manifest Sync': id => f.sync(id, 'Sync', { ...registered, ...extra }, [added], { base: closedTip, before: closed }),
    'Sync cannot carry the initial Casting': id => f.sync(id, false, { ...registered, ...extra }, [added], { base: registeredTip }),
    'Sync before Casting can bring the tip': id => f.sync(id, 'Sync', { ...registered, ...extra }, [added],
      { base: registeredTip, before: registered }),
  });
});

test('R2 reverse manifests and global consumption', async t => {
  const f = manifestFixture(t);
  const { reverse, reversePath, consumed, closed, reversedLanded, reversedTip, restored, reverseReadyTip } = f;
  const land = (id, expected, data = reverse, options = {}) => f.land(id, expected, data, {
    base: consumed, files: closed, target: reversePath, ...options,
  });
  const registerSecond = (id, expected, base, files, manifest = f.path) =>
    f.register(id, expected, freshRecord(f, manifest), { base, files, slot: 2 });
  const castReverse = (id, expected, files = restored) =>
    f.gate(id, expected, { base: reverseReadyTip, tip: reverseReadyTip, to: r2, files });
  const secondPath = 'delivery/relocations/plays/a/undo-again.json';
  const second = { ...reverse, commission: 'undo-again' };
  const spentReverse = { ...f.reverseRegistration, spent: true };

  await cases(t, {
    RV1: id => {
      land(id, 'Rigging');
      registerSecond(id, 'Registration', reversedTip, reversedLanded, reversePath);
      castReverse(id, 'Casting');
    },
    // #293 (Intendant): an ordinary, byte-identical relocation out of a relocated study is refused for that reason,
    // whether back to its writable original path or to another writable unit. Only the exact reverse passes.
    RV14a: id => {
      const back = { kind: 'relocation', commission: 'back', baseline: consumed, moves: [{ from: f.to, to: f.from }], edits: [], consumers: [] };
      const result = land(id, false, back, { target: 'delivery/relocations/plays/a/back.json' });
      assert.match(result.stderr, /Closed study playmaking\/opera\/evaluation\/arrived moves only by the reverse manifest/);
    },
    RV14b: id => {
      const away = { kind: 'relocation', commission: 'away', baseline: consumed, moves: [{ from: f.to, to: 'plays/c/work.md' }], edits: [], consumers: [] };
      const result = land(id, false, away, { target: 'delivery/relocations/plays/c/away.json' });
      assert.match(result.stderr, /Closed study playmaking\/opera\/evaluation\/arrived moves only by the reverse manifest/);
    },
    RV14c: id => {
      land(id, 'Rigging');
      registerSecond(id, 'Registration', reversedTip, reversedLanded, reversePath);
      castReverse(id, 'Casting');
    },
    RV14d: id => {
      const files = f.source;
      const data = { kind: 'relocation', commission: 'loose', baseline: f.baseline,
        moves: [{ from: f.evidence, to: 'plays/c/notes.md' }], edits: [], consumers: [] };
      const result = f.land(id, false, data, { target: 'delivery/relocations/plays/c/loose.json', files });
      assert.match(result.stderr, /may move only into an evaluation study/);
    },
    RV2: id => land(id, false, { ...reverse, moves: [...reverse.moves, { from: f.consumer, to: 'plays/a/extra.md' }] }),
    RV3: id => land(id, false, { ...reverse, moves: reverse.moves.slice(0, -1) }),
    RV4: id => land(id, false, { ...reverse, edits: [...reverse.edits, { ...reverse.edits[0], from: f.targetDigest }] }),
    RV5: id => land(id, false, { ...reverse, edits: [{ from: f.to, prefixes: [['new://', 'old://']] }] }),
    RV6: id => land(id, false, { ...reverse, edits: [...reverse.edits, { ...reverse.edits[0], from: f.targetEvidence }] }),
    RV7: id => {
      const files = { ...closed, [f.to]: 'changed after move' };
      const tip = f.tree(files, consumed);
      stale(land(id, false, { ...reverse, baseline: tip }, { base: tip, files }));
    },
    RV8: id => castReverse(id, false, { ...restored, [f.from]: { mode: '100755', text: restored[f.from] } }),
    RV9: id => land(id, false, { ...reverse, baseline: f.castTip }, { base: f.castTip, files: f.work }),
    RV10: id => {
      const files = { ...restored, [c2]: json(spentReverse) };
      const base = f.tree(files, reverseReadyTip);
      const result = land(id, false, { ...second, baseline: base }, { base, files, target: secondPath });
      assert.match(result.stderr, /second reverse/);
    },
    RV13: id => {
      const outdated = { ...reverse, consumers: [f.consumer] };
      land(id, 'Rigging', outdated);
      const landed = { ...reversedLanded, [reversePath]: json(outdated) };
      const base = f.tree(landed, consumed);
      const files = { ...landed, [c2]: json(f.reverseRegistration), [f.consumer]: 'updated reference' };
      const tip = f.tree(files, base);
      stale(f.gate(id, false, { tip, base: tip, to: r2, files: { ...restored, [f.consumer]: files[f.consumer] } }));
      const fresh = { ...second, baseline: tip, consumers: [f.consumer] };
      const landedFresh = land(id, 'Rigging', fresh, { base: tip, files, target: secondPath }).merge;
      const rehearsal = 'rehearsal/z/three';
      const ready = { ...files, [secondPath]: json(fresh), 'delivery/commissions/c3.json': json({
        rehearsal, manifest: secondPath, issue: 3,
      }) };
      const current = f.tree(ready, landedFresh);
      const work = { ...ready, ...restored, [reversePath]: json(outdated), [f.consumer]: files[f.consumer] };
      f.gate(id, 'Casting', { base: current, tip: current, to: rehearsal, files: work });
    },
    'Two landed reverses': id => {
      land(id, 'Rigging', second, { base: reversedTip, files: reversedLanded, target: secondPath });
      const landed = { ...reversedLanded, [secondPath]: json(second) };
      const base = f.tree(landed, reversedTip);
      for (const [chosen, other] of [[reversePath, secondPath], [secondPath, reversePath]]) {
        const record = freshRecord(f, chosen);
        registerSecond(id, 'Registration', base, landed, chosen);
        const ready = f.tree({ ...landed, [c2]: json(record) }, base);
        const work = { ...restored, [secondPath]: json(second), [c2]: json(record) };
        f.gate(id, 'Casting', { base: ready, tip: ready, to: r2, files: work });

        const third = 'delivery/commissions/c3.json';
        const rehearsal = 'rehearsal/z/three';
        const used = f.tree({ ...work, [c2]: json({ ...record, spent: true }) }, ready);
        const reapplied = 'delivery/commissions/c4.json';
        const again = `delivery/relocations/${f.destination}/again.json`;
        const remaining = { ...work, ...f.patch, [c2]: json({ ...record, spent: true }),
          [again]: json({ ...f.manifest, commission: 'again', baseline: used }),
          [reapplied]: json({ rehearsal: 'rehearsal/z/four', manifest: again, issue: 4, spent: true }),
          [third]: json({ rehearsal, manifest: other, issue: 3 }) };
        const current = f.tree(remaining, used);
        const result = f.gate(id, false, { base: current, tip: current, to: rehearsal, files: remaining });
        assert.match(result.stderr, /second reverse/);
      }
    },
    RL17a: id => castReverse(id, 'Casting'),
    RL17b: id => castReverse(id, false, { ...restored, [f.evidence]: 'edited historical evidence' }),
    MC1: id => registerSecond(id, false, f.registeredTip, f.registered),
    MC2: id => registerSecond(id, false, consumed, closed),
    MC3: id => {
      const files = { ...restored, [c2]: json({ ...f.reverseRegistration, spent: true }) };
      const tip = f.tree(files, reverseReadyTip);
      f.ref('main', tip);
      f.verdict(id, false, {
        base: tip, from: 'commission/c3', to: 'main', files: {
          ...files, 'delivery/commissions/c3.json': json({ rehearsal: 'rehearsal/x/three', manifest: f.path, issue: 3 }),
        },
      });
    },
    MC4: id => f.gate(id, false, { tip: reversedTip, base: reversedTip, to: r2, files: { ...restored, [c2]: null } }),
    MC5: id => {
      const files = { ...f.registered, [c2]: json(freshRecord(f)) };
      const tip = f.tree(files, f.registeredTip);
      const result = f.gate(id, false, { tip, base: tip, files: { ...files, ...f.patch } });
      assert.match(result.stderr, /one live registration/);
      f.sync(id, false, files, [c2]);
      f.gate(id, false, { tip, base: tip, from: r1, to: 'main', head: f.closedTip });
    },
    MC6: id => {
      const files = { ...f.registered, [c1]: json({ ...f.authorization, withdrawn: true }) };
      registerSecond(id, 'Registration', f.tree(files, f.registeredTip), files);
    },
  });
});

test('R2 evaluation names', async t => {
  const f = manifestFixture(t);
  const { destination, closed, consumed, manifest, landed } = f;
  const record = unit => ({ rehearsal: r2, unit, issue: 2 });
  const register = (id, expected, unit) => f.register(id, expected, record(unit), { base: consumed, files: closed, slot: 2 });
  const addition = (id, expected, unit) => {
    const files = { ...closed, [c2]: json(record(unit)) };
    const tip = f.tree(files, consumed);
    f.gate(id, expected, { tip, base: tip, to: r2, files: { ...files, [`${unit}/addition.md`]: 'addition' } });
  };
  await cases(t, {
    N8a: id => register(id, false, destination),
    N8b: id => addition(id, false, destination),
    N8c: id => register(id, 'Registration', study),
    N8d: id => addition(id, 'Casting', study),
    'N8 new manifest for reserved destination': id => f.land(id, 'Rigging', { ...manifest, commission: 'retry' }, {
      base: f.landedTip, files: landed, target: `delivery/relocations/${destination}/retry.json`,
    }),
    'N8 new manifest after reversal': id => {
      const files = { ...f.restored, [c2]: json({ ...f.reverseRegistration, spent: true }) };
      const baseline = f.tree(files, f.reverseReadyTip);
      f.land(id, 'Rigging', { ...manifest, commission: 'again', baseline }, {
        base: baseline, files, target: `delivery/relocations/${destination}/again.json`,
      });
    },
  });
});

test('R2 transitions', async t => {
  const f = manifestFixture(t);
  const skills = ['one', 'two', 'three'].map(slug => `playmaking/opera/skills/${slug}`);
  const asset = 'playmaking/opera/shared/sourcebook';
  const skillFiles = skills.map(unit => `${unit}/references.md`);
  const index = 'playmaking/opera/skills/README.md';
  const paths = [...skillFiles, index, `${asset}/source.md`];
  const protectedPaths = ['plays/a/rehearsals/notes.md', 'playmaking/opera/material/plan.md',
    'playmaking/opera/evaluation/pitch-to-tune/addition.md'];
  const source = { [protectedPaths[0]]: 'frozen', [protectedPaths[1]]: 'frozen',
    ...Object.fromEntries(paths.slice(0, -1).map(path => [path, 'old'])) };
  const path = 'delivery/transitions/consolidate.json';
  const reversePath = 'delivery/transitions/rollback.json';
  const baseline = f.tree(source);
  const hash = value => value === undefined ? null : f.git(['hash-object', '-w', '--stdin'], value);
  const old = hash('old');
  const next = hash('new');
  const manifest = {
    kind: 'transition', commission: 'consolidate', baseline, units: [...skills, asset],
    changes: paths.map(file => ({ path: file, before: source[file] ? old : null, after: next })),
  };
  const registered = { ...source, [path]: json(manifest), [c1]: json({ rehearsal: r1, manifest: path, issue: 1 }) };
  const tip = f.tree(registered, baseline);
  const work = { ...registered, ...Object.fromEntries(paths.map(path => [path, 'new'])) };
  const castTip = f.tree(work, tip);
  const closed = { ...work, [c1]: json({ rehearsal: r1, manifest: path, issue: 1, spent: true }) };
  const closedTip = f.tree(closed, castTip);
  const consumed = f.tree(closed, tip);
  const reverse = { ...manifest, commission: 'rollback', reverses: path, baseline: consumed,
    changes: manifest.changes.map(({ path, before, after }) => ({ path, before: after, after: before })) };
  const reversedLanded = { ...closed, [reversePath]: json(reverse) };
  const reversedTip = f.tree(reversedLanded, consumed);
  const reverseRecord = { rehearsal: r2, manifest: reversePath, issue: 2 };
  const reverseReady = { ...reversedLanded, [c2]: json(reverseRecord) };
  const reverseReadyTip = f.tree(reverseReady, reversedTip);
  const restored = { ...reverseReady, ...Object.fromEntries(paths.map(file => [file, source[file] ?? null])) };

  const cast = (id, expected, files = work, current = tip) => f.gate(id, expected, { base: tip, tip: current, files });
  const land = (id, expected, data = manifest) => f.land(id, expected, data, { base: baseline, files: source, target: path });
  const open = (id, expected, head = closedTip) => f.gate(id, expected, { base: tip, tip, from: r1, to: 'main', head });
  const protectedTransition = (id, file, unit) => land(id, false, {
    ...manifest, units: unit ? [...manifest.units, unit] : manifest.units,
    changes: [...manifest.changes, { path: file, before: hash(source[file]), after: next }],
  });
  await cases(t, {
    TR1: id => land(id, 'Rigging'),
    TR2: id => cast(id, 'Casting'),
    TR3a: id => cast(id, false, { ...work, [paths[0]]: 'new!' }),
    TR3b: id => cast(id, false, { ...work, [`${asset}/extra.md`]: 'extra' }),
    TR3c: id => cast(id, false, { ...work, [paths[1]]: source[paths[1]] }),
    TR4a: id => stale(cast(id, false, work, f.tree({ ...registered, [paths[0]]: 'changed' }, tip))),
    TR4b: id => cast(id, 'Casting', work, f.tree({ ...registered, [b]: 'unrelated' }, tip)),
    TR5: id => {
      const files = { ...registered, [c1]: json({ rehearsal: r1, unit: skills[0], issue: 1 }) };
      const current = f.tree(files, baseline);
      f.gate(id, false, { tip: current, base: current, files: { ...work, [c1]: files[c1] } });
    },
    TR6a: id => f.gate(id, 'Closing Casting', { tip, base: castTip, from: close, files: closed }),
    TR6b: id => open(id, 'Opening'),
    TR6c: id => open(id, false, castTip),
    TR7a: id => f.gate(id, false, { tip: consumed, base: consumed, files: closed }),
    TR7b: id => f.register(id, false, freshRecord(f, path), { base: consumed, files: closed, slot: 2 }),
    TR7c: id => {
      const files = { ...restored, [c2]: json({ ...reverseRecord, spent: true }) };
      const base = f.tree(files, reverseReadyTip);
      f.ref('main', base);
      f.verdict(id, false, { base, from: 'commission/c3', to: 'main', files: {
        ...files, 'delivery/commissions/c3.json': json({ rehearsal: 'rehearsal/x/three', manifest: path, issue: 3 }),
      } });
    },
    TR8a: id => protectedTransition(id, protectedPaths[0], 'plays/a'),
    TR8b: id => protectedTransition(id, protectedPaths[1]),
    TR8c: id => protectedTransition(id, protectedPaths[2], 'playmaking/opera/evaluation/pitch-to-tune'),
    TR9a: id => land(id, false, { ...manifest, units: [skills[0]], changes: [manifest.changes[0]] }),
    TR9b: id => land(id, false, { ...manifest, changes: [...manifest.changes,
      { path: 'delivery/no.md', before: null, after: next }] }),
    TR10: id => f.gate(id, false, { files: { ...f.work, [f.to]: 'unrelated content change' } }),
    'Transition reversal': id => {
      f.land(id, 'Rigging', reverse, { target: reversePath, base: consumed, files: closed });
      f.register(id, 'Registration', reverseRecord, { base: reversedTip, files: reversedLanded, slot: 2 });
      f.gate(id, 'Casting', { to: r2, tip: reverseReadyTip, base: reverseReadyTip, files: restored });
    },
    TB7b: id => {
      const rolledBack = { ...restored, [c2]: json({ ...reverseRecord, spent: true }) };
      const rolledBackTip = f.tree(rolledBack, reverseReadyTip);
      const again = 'delivery/transitions/again.json';
      const adoption = { ...manifest, commission: 'again', baseline: rolledBackTip };
      f.land(id, 'Rigging', adoption, { target: again, base: rolledBackTip, files: rolledBack });
      const reapplied = { ...rolledBack, ...Object.fromEntries(paths.map(file => [file, work[file]])),
        [again]: json(adoption), 'delivery/commissions/c3.json': json({
          rehearsal: 'rehearsal/z/three', manifest: again, issue: 3, spent: true,
        }) };
      const base = f.tree(reapplied, rolledBackTip);
      const result = f.land(id, false, { ...reverse, commission: 'rollback-again', baseline: base }, {
        target: 'delivery/transitions/rollback-again.json', base, files: reapplied,
      });
      assert.match(result.stderr, /second reverse/);
    },
    TB8: id => {
      const raw = `${skills[0]}/raw/run.txt`;
      const studyFile = `${study}/result.md`;
      const adoption = { ...manifest, units: [skills[0], study], changes: [
        { path: raw, before: null, after: next },
        { path: studyFile, before: null, after: next },
        manifest.changes[0],
      ] };
      f.land(id, 'Rigging', adoption, { target: path, base: baseline, files: source });
      const ready = { ...registered, [path]: json(adoption) };
      const readyTip = f.tree(ready, baseline);
      const adopted = { ...ready, [raw]: 'new', [studyFile]: 'new', [paths[0]]: 'new' };
      f.gate(id, 'Casting', { base: readyTip, tip: readyTip, files: adopted });
      const spent = { ...adopted, [c1]: closed[c1] };
      const spentTip = f.tree(spent, readyTip);
      const rollback = { ...adoption, commission: 'rollback', reverses: path, baseline: spentTip,
        changes: adoption.changes.map(({ path, before, after }) => ({ path, before: after, after: before })) };
      f.land(id, 'Rigging', rollback, { target: reversePath, base: spentTip, files: spent });
      const files = { ...spent, [reversePath]: json(rollback), [c2]: json(reverseRecord) };
      const base = f.tree(files, spentTip);
      const reverted = { ...files, [raw]: null, [studyFile]: null, [paths[0]]: 'old' };
      f.gate(id, 'Casting', { base, tip: base, to: r2, files: reverted });
      f.gate(id, false, { base, tip: base, to: r2, files: { ...reverted, [protectedPaths[0]]: null } });
    },
    'Transition inexact reversal': id => f.land(id, false, { ...reverse, changes: reverse.changes.slice(1) },
      { target: reversePath, base: consumed, files: closed }),
    'Transition changed mode': id => cast(id, false, { ...work, [paths[0]]: { mode: '100755', text: 'new' } }),
  });
});

test('R2 manifest helper generates, reverses and verifies', t => {
  const f = manifestFixture(t);
  const script = fileURLToPath(new URL('./scripts/manifest.mjs', import.meta.url));
  const run = (status, ...args) => {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: f.cwd, encoding: 'utf8' });
    assert.ifError(result.error);
    assert.equal(result.status, status, result.stderr);
    return result;
  };
  writeFileSync(join(f.cwd, 'moves.json'), json(f.manifest.moves));
  writeFileSync(join(f.cwd, 'prefixes.json'), json(f.manifest.edits[0].prefixes));
  const generated = run(0, 'generate', 'move', f.baseline, 'moves.json', 'prefixes.json');
  assert.deepEqual(JSON.parse(generated.stdout), { ...f.manifest, consumers: [] });
  const checkoutPath = join(f.cwd, f.path);
  mkdirSync(dirname(checkoutPath), { recursive: true });
  writeFileSync(checkoutPath, generated.stdout);
  run(0, 'verify', f.path, f.baseline);
  assert.deepEqual(JSON.parse(run(0, 'reverse', f.path, 'undo', f.consumed).stdout), f.reverse);
  run(0, 'verify', f.path, f.registeredTip, f.castTip);
  assert.match(run(1, 'verify', f.path, f.registeredTip, f.closedTip).stderr, /diff must exactly match/);
  const left = 'plays/a/left.md';
  const partial = { ...f.manifest, moves: f.manifest.moves.slice(0, 1) };
  writeFileSync(checkoutPath, json(partial));
  assert.match(run(0, 'verify', f.path, f.baseline).stdout, /Files remaining under source folders:[\s\S]*plays\/a\/raw\/run\.txt/);
  const withExtra = f.tree({ ...f.work, [left]: 'left behind' }, f.registeredTip);
  assert.match(run(1, 'verify', f.path, f.registeredTip, withExtra).stderr,
    /Files remaining under source folders:\s+plays\/a\/left\.md/);
});

test('a Playhouse closes and opens only with a Company of its own', t => {
  const units = { collections: Object.fromEntries(Object.entries(stepB.collections)
    .map(([name, depth]) => [name === 'houses' ? 'playhouses' : name, depth])),
  historicalEvidence: [...stepB.historicalEvidence, 'playhouses/*/commissions/*/authorizations/**'] };
  const f = fixture(t, units);
  const house = 'playhouses/grimm';
  const record = { rehearsal: r1, unit: house, issue: 1 };
  const base = f.tree({ [b]: 'original', [c1]: json(record) }, f.start);
  f.ref('main', base);
  const files = (extra, mark) => ({ [b]: 'original', [c1]: json({ ...record, ...mark }), ...extra });
  const place = { [`${house}/playhouse.md`]: 'place' };
  const company = { [`${house}/company/README.md`]: 'overview' };
  const sha = text => createHash('sha256').update(text).digest('hex');
  const cleared = [
    `Preview: clear ${house}/playhouse.md ${sha('place')}`,
    `Preview: clear ${house}/company/host.md ${sha('position')}`,
  ].join('\n');
  f.ref('queue/commission', f.tree({
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the texts\n\nPlease preview.\n',
    'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\n${cleared}\n`,
  }, f.start));
  const openingRecords = {
    [`${house}/commissions/c1/authorizations/auth-001-record.md`]: [
      '# Record of the reading under auth-001',
      '',
      'It answered.',
      '',
      '| File | SHA-256 |',
      '| --- | --- |',
      `| \`${house}/playhouse.md\` | \`${sha('place')}\` |`,
      `| \`${house}/company/host.md\` | \`${sha('position')}\` |`,
      '',
    ].join('\n'),
    [`${house}/commissions/c1/final-review-record.md`]: [
      '# Final review',
      '',
      `Final review: text ${house}/playhouse.md ${sha('place')} pull 42 comment 101`,
      `Final review: stage ${house}/playhouse.md ${sha('place')} pull 42 comment 102`,
      `Final review: text ${house}/company/host.md ${sha('position')} pull 42 comment 101`,
      `Final review: stage ${house}/company/host.md ${sha('position')} pull 42 comment 102`,
      '',
    ].join('\n'),
  };
  for (const [id, work, passes] of [
    ['without a Company', place, false],
    ['with Positions and no overview', { ...place, [`${house}/company/host.md`]: 'position' }, false],
    ['with the Company of the root', { ...place, [`${house}/README.md`]: 'company/README.md' }, false],
    ['with a linked overview', { ...place, [`${house}/company/README.md`]: { mode: '120000', text: '../README.md' } }, false],
    ['with its Company', { ...place, ...company }, true],
    ['before its Place is written', { [`${house}/commissions/c1/commission.md`]: 'brief' }, true],
  ]) {
    const withRecords = id === 'before its Place is written' ? work : { ...work, ...openingRecords };
    const cast = f.verdict(`Casting ${id}`, 'Casting', { base, files: files(withRecords) });
    const closing = f.verdict(`Closing ${id}`, passes && 'Closing Casting', { base: cast.merge, from: close, files: files(withRecords, { spent: true }) });
    const opening = f.verdict(`Opening ${id}`, passes && 'Opening', { base, head: closing.head, from: r1, to: 'main' });
    if (!passes) for (const { stderr } of [closing, opening]) assert.match(stderr, /has no Company/);
  }
});
