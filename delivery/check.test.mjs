// Case delivery/T1 tests: delivery/CTL2
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check.mjs', import.meta.url));
const alpha = 'plays/alpha/fixture.txt';
const beta = 'plays/beta/fixture.txt';
const dramaturgy = 'playmaking/dramaturgy/package.json';
const dramaturgyRef = 'repertoire/playmaking.dramaturgy/scoring';
const alphaRef = 'repertoire/alpha/scene';

function run(t, { from = 'work/scene', to = alphaRef, changes = [alpha],
  existing = [], moved, fork = false, staleEvent = false, missingMerge = false,
  number = 2, advice = false, collectors = [] }) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-delivery-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };

  git('init', '-q', '--initial-branch=fixture');
  git('config', 'user.name', 'Delivery fixture');
  git('config', 'user.email', 'delivery@example.invalid');
  for (const path of existing) put(path, 'accepted fixture');
  git('add', '.');
  git('commit', '-qm', 'base', '--allow-empty');
  const base = git('rev-parse', 'HEAD');

  for (const path of changes) put(path, 'proposed fixture');
  if (moved) {
    const [oldPath, newPath] = moved.map(path => join(cwd, path));
    mkdirSync(dirname(newPath), { recursive: true });
    renameSync(oldPath, newPath);
  }
  git('add', '-A');
  git('commit', '-qm', 'head', '--allow-empty');
  const head = git('rev-parse', 'HEAD');
  if (advice) {
    git('update-ref', 'refs/remotes/origin/main', base);
    for (const collector of collectors) git('update-ref', `refs/remotes/origin/${collector}`, base);
    return spawnSync(process.execPath, [checker, '--advise', 'origin', `refs/heads/${from}`, head], {
      cwd,
      encoding: 'utf8',
    });
  }
  const merge = git('commit-tree', 'HEAD^{tree}', '-p', base, '-p', head, '-m', 'test merge');
  const event = {
    number,
    pull_request: {
      base: { ref: to, sha: base, repo: { id: 1 } },
      head: { ref: from, sha: staleEvent ? base : head, repo: { id: fork ? 2 : 1 } },
    },
  };
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify(event));
  return spawnSync(process.execPath, [checker], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: missingMerge ? '' : merge },
  });
}

const allowed = [
  ['Workshop to matching repertoire', { from: 'a-free-name' }, 'Rehearsal'],
  ['repertoire to main', { from: alphaRef, to: 'main' }, 'Opening'],
  ['a second commission of the same Play at Rehearsal', { to: 'repertoire/alpha/staging' }, 'Rehearsal'],
  ['a second commission of the same Play at Opening', { from: 'repertoire/alpha/staging', to: 'main' }, 'Opening'],
  ['Dramaturgy including its manifest and lockfile at Rehearsal', { to: dramaturgyRef, changes: [dramaturgy, 'playmaking/dramaturgy/package-lock.json'] }, 'Rehearsal'],
  ['Dramaturgy at Opening', { from: dramaturgyRef, to: 'main', changes: [dramaturgy] }, 'Opening'],
  ['Rigging to main', { from: 'rigging/delivery', to: 'main', changes: ['delivery/check.mjs', '.github/workflows/delivery.yml', 'README.md'] }, 'Rigging'],
  ['the KAAL consumer through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['.kaal/package.json', '.kaal/config/setup.txt'] }, 'Rigging'],
  ['root agent instructions through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['AGENTS.md'] }, 'Rigging'],
  ['root licence through Rigging', { from: 'rigging/licence', to: 'main', changes: ['LICENSE.md'] }, 'Rigging'],
  ['KAAL observations through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/README.md', 'kaal/observations/founding.md'] }, 'Rigging'],
  ['hotfix for an existing Play', { from: 'hotfix/repair', existing: [alpha] }, 'Hotfix Rehearsal'],
];

for (const [name, fixture, route] of allowed) {
  test(`allows ${name}`, t => {
    const result = run(t, fixture);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim(), `Delivery route passed: ${route}.`);
  });
}

const refused = [
  ['delivery and Play at Rehearsal', { changes: ['delivery/check.mjs', alpha] }, /combined with Solution scope.*Split delivery/],
  ['delivery and Play at Opening', { from: alphaRef, to: 'main', changes: ['README.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['the KAAL consumer bundled with a Play', { changes: ['.kaal/package.json', alpha] }, /combined with Solution scope.*Split delivery/],
  ['root agent instructions bundled with a Play', { changes: ['AGENTS.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['the KAAL consumer through a Workshop', { changes: ['.kaal/package.json'] }, /rigging\/\* PR into main.*target main/],
  ['KAAL observation bundled with a Play', { changes: ['kaal/observations/founding.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['unassigned KAAL path through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/package.json'] }, /No delivery route owns.*kaal\/package\.json/],
  ['two Plays at Rehearsal', { changes: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['two Plays at Opening', { from: alphaRef, to: 'main', changes: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['cross-Play move', { existing: [alpha], changes: [], moved: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['delivery-to-Play move', { existing: ['delivery/fixture.txt'], changes: [], moved: ['delivery/fixture.txt', alpha] }, /combined with Solution scope.*Split delivery/],
  ['Play and playmaking with the same slug', { changes: ['plays/dramaturgy/play.md', dramaturgy] }, /multiple Solution folders.*plays\/dramaturgy.*playmaking\/dramaturgy|multiple Solution folders.*playmaking\/dramaturgy.*plays\/dramaturgy/],
  ['two playmaking units at Opening', { from: dramaturgyRef, to: 'main', changes: [dramaturgy, 'playmaking/scoring/package.json'] }, /multiple Solution folders.*Split it/],
  ['a move between Solution families', { existing: [alpha], changes: [], moved: [alpha, dramaturgy] }, /multiple Solution folders.*Split it/],
  ['delivery bundled with Dramaturgy', { to: dramaturgyRef, changes: [dramaturgy, 'delivery/check.mjs'] }, /combined with Solution scope.*Split delivery/],
  ['a root lockfile bundled with Dramaturgy', { to: dramaturgyRef, changes: [dramaturgy, 'package-lock.json'] }, /No delivery route owns.*package-lock\.json/],
  ['the root licence bundled with Dramaturgy', { to: dramaturgyRef, changes: [dramaturgy, 'LICENSE.md'] }, /combined with Solution scope.*Split delivery/],
  ['Dramaturgy into the Play repertoire with the same slug', { to: 'repertoire/dramaturgy/scoring', changes: [dramaturgy] }, /Retarget the PR to a repertoire\/playmaking\.dramaturgy\/<commission> collector/],
  ['Dramaturgy from the Play repertoire with the same slug', { from: 'repertoire/dramaturgy/scoring', to: 'main', changes: [dramaturgy] }, /requires a same-repository repertoire\/playmaking\.dramaturgy\/<commission> collector/],
  ['Hotfix carrying a playmaking unit', { from: 'hotfix/repair', to: dramaturgyRef, changes: [dramaturgy], existing: [dramaturgy] }, /Hotfix is reserved for existing Plays/],
  ['shared Solution through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['packages/shared/package.json'] }, /No delivery route owns.*packages\/shared\/package\.json/],
  ['root npm workspace through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['package.json'] }, /No delivery route owns.*package\.json/],
  ['shared Solution bundled with a Play', { changes: [alpha, 'foundations/shared/index.mjs'] }, /No delivery route owns.*foundations\/shared/],
  ['Play moved into a shared Solution', { existing: [alpha], changes: [], moved: [alpha, 'packages/shared/fixture.txt'] }, /No delivery route owns.*packages\/shared/],
  ['unowned Play path', { changes: ['plays/shared.txt'] }, /No delivery route owns.*plays\/shared\.txt/],
  ['unowned playmaking path', { changes: ['playmaking/shared.txt'] }, /No delivery route owns.*playmaking\/shared\.txt/],
  ['wrong rehearsal target', { to: 'repertoire/beta/scene' }, /Retarget the PR to a repertoire\/alpha\/<commission> collector/],
  ['a legacy two-segment collector at Rehearsal', { to: 'repertoire/alpha' }, /not a collector name.*repertoire\/<folder-key>\/<commission>/],
  ['a legacy two-segment collector at Opening', { from: 'repertoire/alpha', to: 'main' }, /not a collector name.*repertoire\/<folder-key>\/<commission>/],
  ['a four-segment collector', { to: 'repertoire/alpha/scene/extra' }, /not a collector name/],
  ['a collector with an unslugged commission', { to: 'repertoire/alpha/Scene' }, /not a collector name/],
  ['repertoire to repertoire', { from: 'repertoire/beta/scene' }, /requires a Workshop or hotfix.*working branch/],
  ['Workshop directly to main', { to: 'main' }, /Opening.*requires.*Rehearse/],
  ['wrong Opening source', { from: 'repertoire/beta/scene', to: 'main' }, /Opening.*requires.*Rehearse/],
  ['fork masquerading as repertoire', { from: alphaRef, to: 'main', fork: true }, /requires a same-repository.*Rehearse/],
  ['Rigging targeting repertoire', { from: 'rigging/guard', changes: ['delivery/check.mjs'] }, /rigging\/\* PR into main.*target main/],
  ['Rigging carrying a Play to main', { from: 'rigging/scene', to: 'main' }, /Opening.*requires.*Rehearse/],
  ['Rigging carrying a Play to repertoire', { from: 'rigging/scene' }, /requires a Workshop or hotfix/],
  ['Rigging from a fork', { from: 'rigging/guard', to: 'main', fork: true, changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['retired setup prefix carrying delivery', { from: 'setup/guard', to: 'main', changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['Founding branch after bootstrap', { from: 'setup/ground-zero', to: 'main', changes: ['README.md'], number: 1 }, /same-repository rigging.*target main/],
  ['hotfix directly to main', { from: 'hotfix/repair', to: 'main', existing: [alpha] }, /Opening.*requires.*Rehearse/],
  ['hotfix for a new Play', { from: 'hotfix/repair' }, /Hotfix requires.*Use a Workshop branch/],
  ['hotfix carrying delivery', { from: 'hotfix/repair', changes: ['README.md'] }, /rigging\/\* PR into main.*target main/],
  ['empty merge', { changes: [] }, /changes no files.*Close the empty PR/],
  ['stale event', { staleEvent: true }, /does not match.*rerun CI/],
  ['missing merge evidence', { missingMerge: true }, /test merge commit could not be identified/],
];

for (const [name, fixture, finding] of refused) {
  test(`refuses ${name} with a correction`, t => {
    const result = run(t, fixture);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
  });
}

test('guides Dramaturgy to its collectors from the pushed commit', t => {
  const result = run(t, { changes: [dramaturgy], advice: true, collectors: [dramaturgyRef, 'repertoire/alpha/scene'] });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /playmaking\/dramaturgy → repertoire\/playmaking\.dramaturgy\/<commission> \(Rehearsal\)\. Collectors: repertoire\/playmaking\.dramaturgy\/scoring\.$/m);
});

test('guides the agent to establish a collector when none exists', t => {
  const result = run(t, { changes: [dramaturgy], advice: true });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /No collector exists yet: establish one at main's tip\./);
});

const refusedAdvice = [
  ['a Play pushed on a Rigging branch', { from: 'rigging/scene' }, /Rehearsal requires a Workshop or hotfix/],
  ['a Play pushed on main', { from: 'main' }, /Rehearsal requires a Workshop or hotfix/],
  ['a hotfix carrying a playmaking unit', { from: 'hotfix/repair', changes: [dramaturgy], existing: [dramaturgy] }, /Hotfix is reserved for existing Plays/],
  ['a hotfix for a new Play', { from: 'hotfix/repair' }, /Hotfix requires alpha to exist.*Use a Workshop branch/],
];

for (const [name, fixture, finding] of refusedAdvice) {
  test(`guidance refuses ${name}`, t => {
    const result = run(t, { ...fixture, advice: true });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
  });
}

test('guides an existing Play hotfix to its collector', t => {
  const result = run(t, { from: 'hotfix/repair', existing: [alpha], advice: true, collectors: [alphaRef] });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /plays\/alpha → repertoire\/alpha\/<commission> \(Rehearsal\)\. Collectors: repertoire\/alpha\/scene\./);
});

test('guides the agent to split a mixed change', t => {
  const result = run(t, { changes: [alpha, dramaturgy], advice: true });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Delivery guidance:.*multiple Solution folders.*Split it/);
});

// Case delivery/T2 tests: delivery/CTL2 (structural Sync)
function runSync(t, { from = 'work/sync', to = alphaRef, outside = [], inside = [], offMain = false, withMain = true, rollback = false }) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-sync-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  git('init', '-q', '--initial-branch=main');
  git('config', 'user.name', 'Delivery fixture');
  git('config', 'user.email', 'delivery@example.invalid');
  put('README.md', 'root');
  git('add', '.');
  git('commit', '-qm', 'root');
  const root = git('rev-parse', 'HEAD');
  // The collector holds unopened work in its own folder.
  git('switch', '-qc', 'collector');
  put(alpha, 'collector work');
  git('add', '.');
  git('commit', '-qm', 'collector');
  const base = git('rev-parse', 'HEAD');
  // main moves with another folder's Opening and a Rigging change.
  git('switch', '-q', 'main');
  put(beta, 'beta opening');
  put('delivery/README.md', 'rigging');
  git('add', '.');
  git('commit', '-qm', 'main moves');
  const incoming = git('rev-parse', 'HEAD');
  if (offMain) {
    git('switch', '-qc', 'elsewhere', root);
    put(beta, 'not on main');
    git('add', '.');
    git('commit', '-qm', 'elsewhere');
  }
  const second = git('rev-parse', 'HEAD');
  git('switch', '-qc', 'work', base);
  git('merge', '-q', '--no-ff', '--no-commit', second);
  for (const path of [...outside, ...inside]) put(path, 'resolution');
  git('add', '-A');
  git('commit', '-qm', 'sync');
  let prBase = base;
  let head = git('rev-parse', 'HEAD');
  if (rollback) {
    // The collector has already synchronized with main. A constructed merge of an older main commit
    // restores that commit's content outside the folder.
    prBase = head;
    git('rm', '-q', '-r', '--', beta, 'delivery');
    head = git('commit-tree', git('write-tree'), '-p', prBase, '-p', root, '-m', 'rollback');
  }
  if (withMain) git('update-ref', 'refs/remotes/origin/main', incoming);
  const merge = git('commit-tree', `${head}^{tree}`, '-p', prBase, '-p', head, '-m', 'test merge');
  const event = {
    number: 3,
    pull_request: { base: { ref: to, sha: prBase, repo: { id: 1 } }, head: { ref: from, sha: head, repo: { id: 1 } } },
  };
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify(event));
  return spawnSync(process.execPath, [checker], {
    cwd, encoding: 'utf8', env: { ...process.env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge },
  });
}

test('allows a Sync that brings other folders from main unchanged', t => {
  const result = runSync(t, {});
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'Delivery route passed: Sync.');
});

test('allows a Sync that resolves inside its own folder', t => {
  const result = runSync(t, { inside: [alpha] });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'Delivery route passed: Sync.');
});

const refusedSyncs = [
  ['a Sync that changes another folder', { outside: [beta] }, /This Sync changes "plays\/beta\/fixture\.txt" outside plays\/alpha\/.*Take main's content unchanged/],
  ['a Sync that changes delivery', { outside: ['delivery/README.md'] }, /outside plays\/alpha\//],
  ['a Sync pushed from a collector', { from: 'repertoire/alpha/other' }, /Sync requires a Workshop branch/],
  ['a merge of a commit not on main', { offMain: true }, /plays\/beta cannot rehearse into/],
  ['a Sync without main to judge it', { withMain: false }, /main branch is not available/],
  ['a Sync into a legacy collector', { to: 'repertoire/alpha' }, /not a collector name/],
  ['a merge of a main commit the collector already contains', { rollback: true }, /already contains .*A Sync brings newer main history/],
];

for (const [name, fixture, finding] of refusedSyncs) {
  test(`refuses ${name} with a correction`, t => {
    const result = runSync(t, fixture);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
  });
}
