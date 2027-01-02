// Case delivery/T1 tests: delivery/CTL2
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { statedMappings } from './check.mjs';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

// The suite tests behaviour against a pinned R1-shape registry, so a registry change (step B) changes no expectation.
// The live delivery/units.json is checked separately below.
const registryURL = new URL('./fixtures/units-r1.json', import.meta.url);
const pinnedDir = mkdtempSync(join(tmpdir(), 'delivery-pinned-'));
copyFileSync(fileURLToPath(new URL('./check.mjs', import.meta.url)), join(pinnedDir, 'check.mjs'));
copyFileSync(fileURLToPath(registryURL), join(pinnedDir, 'units.json'));
process.on('exit', () => rmSync(pinnedDir, { force: true, recursive: true }));
const checker = join(pinnedDir, 'check.mjs');
const installedChecker = checker;
const { GITHUB_REPOSITORY: _repository, ...withoutRepository } = process.env;
const liveChecker = fileURLToPath(new URL('./check.mjs', import.meta.url));
const retired = /Old-form collectors.*commission\/<commission>.*workshop\/<area>\/<scope>\/<change>.*rehearsal\/<area>\/<scope>/;
const alpha = 'plays/alpha/fixture.txt';
const beta = 'plays/beta/fixture.txt';
const dramaturgy = 'playmaking/dramaturgy/package.json';
const dramaturgyRef = 'repertoire/playmaking.dramaturgy/scoring';
const alphaRef = 'repertoire/alpha/scene';
const fixtureEnv = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Delivery fixture',
  GIT_AUTHOR_EMAIL: 'delivery@example.invalid',
  GIT_COMMITTER_NAME: 'Delivery fixture',
  GIT_COMMITTER_EMAIL: 'delivery@example.invalid',
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: 'core.autocrlf',
  GIT_CONFIG_VALUE_0: 'false',
};

function assertAdviceSyncGuidance(result) {
  assert.equal(result.status, 1, result.stdout);
  assert.equal(result.stderr.trim(), 'Delivery guidance: Sync the Rehearsal first, or upgrade git.');
}

// Migrate the original scoped preservation fixtures to registered branches. The fixture
// labels still identify the unit, while the actual Git names use unrelated slugs.
function registeredFixture(fixture) {
  const { from = 'work/scene', to = alphaRef, collectors = [] } = fixture;
  const opening = from.startsWith('rehearsal/');
  const reference = opening ? from : to;
  if (!reference.startsWith('rehearsal/') || reference.split('/').length < 4) return fixture;
  const [, ...parts] = reference.split('/');
  const label = parts.pop();
  const unit = parts.join('/');
  const target = `rehearsal/fixture/${label}`;
  const records = {};
  const register = (name, id) => {
    records[`delivery/commissions/fixture-${id}.json`] = JSON.stringify({ rehearsal: name, unit, issue: id + 1 });
  };
  if (unit !== 'playmaking/opera' && unit !== 'playmaking/skill/voice') register(target, 0);
  const known = collectors.map(branch => branch === reference ? target : branch);
  for (const [i, branch] of (fixture.extraRehearsals ?? []).entries()) register(branch, i + 1);
  let source = from;
  if (opening) source = target;
  else if (from.startsWith('workshop/')) {
    source = fixture.syncTopic ? 'workshop/independent/scope' : `workshop/independent/scope/${from.split('/').at(-1)}`;
  } else if (from.startsWith('hotfix/') && from.split('/').length > 2) source = 'hotfix/independent/repair';
  const registration = records['delivery/commissions/fixture-0.json'];
  const headFiles = opening && registration ? {
    ...fixture.headFiles, 'delivery/commissions/fixture-0.json': registration.replace(/}$/, ',"spent":true}'),
  } : fixture.headFiles;
  return { ...fixture, from: source, to: opening ? to : target, collectors: known, headFiles, registrations: records };
}

function run(t, fixture) {
  return runFixture(t, registeredFixture(fixture));
}

function runFixture(t, { from = 'work/scene', to = alphaRef, changes = [alpha],
  baseFiles = {}, headFiles = {}, removed = [], incomingFiles, syncTopic, defaultBranch,
  baseIndexFiles = {}, headIndexFiles = {},
  incomingIndexFiles = {}, commonIndexFiles,
  headModes = {},
  checker = installedChecker,
  existing = [], moved, fork = false, staleEvent = false, missingMerge = false,
  number = 2, advice = false, collectors = [], adviceDivergence = false, advicePreload = [],
  onPassedMerge, registrations = {}, queueFiles, repository }) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-delivery-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  // Stage exact spellings directly so case twins work on case-insensitive checkouts.
  const stage = files => {
    for (const [path, content] of Object.entries(files)) {
      if (content.mode === '160000') {
        git('update-index', '--add', '--cacheinfo', content.mode, content.oid, path);
        continue;
      }
      const blob = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd, encoding: 'utf8', input: content }).trim();
      git('update-index', '--add', '--cacheinfo', '100644', blob, path);
    }
  };
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    if (path.endsWith('/raw-sha256.txt') && (text === 'accepted fixture' || text === 'proposed fixture')) {
      text = `${'a'.repeat(64)}  ${text}.txt\n`;
    }
    writeFileSync(file, text);
  };

  git('init', '-q', '--initial-branch=fixture');
  if (commonIndexFiles) {
    stage({ ...registrations, ...commonIndexFiles });
    git('commit', '-qm', 'common');
    git('read-tree', '--empty');
  }
  for (const [path, content] of Object.entries(registrations)) put(path, content);
  for (const path of existing) put(path, 'accepted fixture');
  for (const [path, content] of Object.entries(baseFiles)) put(path, content);
  git('add', '.');
  stage(baseIndexFiles);
  git('commit', '-qm', 'base', '--allow-empty');
  const base = git('rev-parse', 'HEAD');
  // {{base}} is a commit the head contains; {{side}} one it doesn't, as the original of a cherry-pick.
  const side = git('commit-tree', 'HEAD^{tree}', '-p', base, '-m', 'side');
  headFiles = Object.fromEntries(Object.entries(headFiles).map(([path, text]) => [path,
    typeof text === 'string' ? text.replaceAll('{{base}}', base).replaceAll('{{side}}', side) : text]));
  if (!incomingFiles) {
    git('update-ref', `refs/remotes/origin/${defaultBranch ?? 'main'}`, base);
  }
  if (queueFiles) {
    git('switch', '-qc', 'queue-commission', base);
    for (const [path, content] of Object.entries(queueFiles)) put(path, content);
    git('add', '-A');
    git('commit', '-qm', 'queue', '--allow-empty');
    git('update-ref', 'refs/remotes/origin/queue/commission', git('rev-parse', 'HEAD'));
    git('switch', '-q', 'fixture');
  }

  let incoming;
  if (incomingFiles) {
    git('switch', '-qc', 'incoming');
    for (const [path, content] of Object.entries(incomingFiles)) put(path, content);
    git('add', '-A');
    stage(incomingIndexFiles);
    git('commit', '-qm', 'incoming');
    incoming = git('rev-parse', 'HEAD');
    git('update-ref', `refs/remotes/origin/${defaultBranch ?? 'main'}`, incoming);
    if (adviceDivergence) git('switch', 'fixture');
  }
  for (const path of removed) rmSync(join(cwd, path));
  for (const path of changes) put(path, 'proposed fixture');
  for (const [path, content] of Object.entries(headFiles)) put(path, content);
  if (moved) {
    const [oldPath, newPath] = moved.map(path => join(cwd, path));
    mkdirSync(dirname(newPath), { recursive: true });
    renameSync(oldPath, newPath);
  }
  git('add', '-A');
  stage(headIndexFiles);
  for (const [path, mode] of Object.entries(headModes)) {
    git('update-index', '--cacheinfo', mode, git('rev-parse', `:${path}`), path);
  }
  git('commit', '-qm', 'head', '--allow-empty');
  if (incoming && !adviceDivergence) {
    const syncHead = git('commit-tree', git('write-tree'), '-p', base, '-p', incoming, '-m', 'Sync');
    git('reset', '--soft', syncHead);
  }
  const head = git('rev-parse', 'HEAD');
  if (advice) {
    if (!incoming) git('update-ref', 'refs/remotes/origin/main', base);
    for (const collector of collectors) git('update-ref', `refs/remotes/origin/${collector}`, base);
    const branch = syncTopic === true ? `${from}/sync-${incoming.slice(0, 7)}` : from;
    return spawnSync(process.execPath, [...advicePreload, checker, '--advise', 'origin', `refs/heads/${branch}`, head], {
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
  if (defaultBranch) event.repository = { default_branch: defaultBranch };
  if (repository) event.repository = { ...event.repository, full_name: repository };
  if (syncTopic) event.pull_request.head.ref = `${from}/${syncTopic === true ? `sync-${incoming.slice(0, 7)}` : syncTopic}`;
  writeFileSync(eventPath, JSON.stringify(event));
  const result = spawnSync(process.execPath, [checker], {
    cwd,
    encoding: 'utf8',
    // The repository comes from the event alone, never from the runner that runs these tests.
    env: { ...withoutRepository, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: missingMerge ? '' : merge },
  });
  if (result.status === 0 && onPassedMerge) {
    onPassedMerge(path => git('show', `${merge}:${path}`));
  }
  return result;
}

const allowed = [
  ['a free Workshop name', { from: 'workshop/any/scope/change', to: 'rehearsal/plays/alpha/scene' }, 'Casting'],
  ['a registered Rehearsal to main', { from: 'rehearsal/plays/alpha/scene', to: 'main' }, 'Opening'],
  ['a second commission of the same Play at Casting', { from: 'workshop/other/scope/change', to: 'rehearsal/plays/alpha/staging' }, 'Casting'],
  ['a second commission of the same Play at Opening', { from: 'rehearsal/plays/alpha/staging', to: 'main' }, 'Opening'],
  ['Rigging to main', { from: 'rigging/delivery', to: 'main', changes: ['delivery/check.mjs', '.github/workflows/delivery.yml', 'README.md'] }, 'Rigging'],
  ['the KAAL consumer through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['.kaal/package.json', '.kaal/config/setup.txt'] }, 'Rigging'],
  ['root agent instructions through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['AGENTS.md'] }, 'Rigging'],
  ['root licence through Rigging', { from: 'rigging/licence', to: 'main', changes: ['LICENSE.md'] }, 'Rigging'],
  ['KAAL observations through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/README.md', 'kaal/observations/founding.md'] }, 'Rigging'],
  ['Hotfix Casting for an existing Play', { from: 'hotfix/free/repair', to: 'rehearsal/plays/alpha/scene', existing: [alpha] }, 'Hotfix Casting'],
];

for (const [name, fixture, route] of allowed) {
  test(`allows ${name}`, t => {
    const result = run(t, fixture);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim().split('\n').at(-1), `Delivery route passed: ${route}.`);
  });
}

const refused = [
  ['Dramaturgy including its manifest and lockfile at Rehearsal', { to: dramaturgyRef, changes: [dramaturgy, 'playmaking/dramaturgy/package-lock.json'] }, retired],
  ['Dramaturgy at Opening', { from: dramaturgyRef, to: 'main', changes: [dramaturgy] }, retired],
  ['delivery and Play at Rehearsal', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['delivery/check.mjs', alpha] }, /outside the registered unit/],
  ['delivery and Play at Opening', { from: 'rehearsal/plays/alpha/scene', to: 'main', changes: ['README.md', alpha] }, /outside the registered unit/],
  ['the KAAL consumer bundled with a Play', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['.kaal/package.json', alpha] }, /outside the registered unit/],
  ['root agent instructions bundled with a Play', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['AGENTS.md', alpha] }, /outside the registered unit/],
  ['the KAAL consumer through a Workshop', { to: 'main', changes: ['.kaal/package.json'] }, /rigging\/\* PR into main.*target main/],
  ['KAAL observation bundled with a Play', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['kaal/observations/founding.md', alpha] }, /outside the registered unit/],
  ['unassigned KAAL path through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/package.json'] }, /No delivery route owns.*kaal\/package\.json/],
  ['two Plays at Rehearsal', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: [alpha, beta] }, /outside the registered unit/],
  ['two Plays at Opening', { from: 'rehearsal/plays/alpha/scene', to: 'main', changes: [alpha, beta] }, /outside the registered unit/],
  ['cross-Play move', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', existing: [alpha], changes: [], moved: [alpha, beta] }, /outside the registered unit/],
  ['delivery-to-Play move', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', existing: ['delivery/fixture.txt'], changes: [], moved: ['delivery/fixture.txt', alpha] }, /outside the registered unit/],
  ['Play and playmaking with the same slug', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['plays/dramaturgy/play.md', dramaturgy] }, /outside the registered unit/],
  ['two playmaking units at Opening', { from: 'rehearsal/playmaking/skills/voice/scene', to: 'main', changes: ['playmaking/skills/voice/work.md', 'playmaking/skills/chorus/work.md'] }, /outside the registered unit/],
  ['a move between Solution families', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', existing: [alpha], changes: [], moved: [alpha, dramaturgy] }, /outside the registered unit/],
  ['delivery bundled with a Play', { to: 'main', changes: [alpha, 'delivery/check.mjs'] }, /combined with Solution scope.*Split delivery/],
  ['a root lockfile bundled with a Play', { to: 'main', changes: [alpha, 'package-lock.json'] }, /No delivery route owns.*package-lock\.json/],
  ['the root licence bundled with a Play', { to: 'main', changes: [alpha, 'LICENSE.md'] }, /combined with Solution scope.*Split delivery/],
  ['Dramaturgy into the Play repertoire with the same slug', { to: 'repertoire/dramaturgy/scoring', changes: [dramaturgy] }, /Old-form collectors/],
  ['Dramaturgy from the Play repertoire with the same slug', { from: 'repertoire/dramaturgy/scoring', to: 'main', changes: [dramaturgy] }, /Old-form collectors/],
  ['Hotfix carrying a playmaking unit', { from: 'hotfix/repair', to: dramaturgyRef, changes: [dramaturgy], existing: [dramaturgy] }, retired],
  ['shared Solution through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['packages/shared/package.json'] }, /No delivery route owns.*packages\/shared\/package\.json/],
  ['root npm workspace through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['package.json'] }, /No delivery route owns.*package\.json/],
  ['shared Solution bundled with a Play', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: [alpha, 'foundations/shared/index.mjs'] }, /outside the registered unit/],
  ['Play moved into a shared Solution', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', existing: [alpha], changes: [], moved: [alpha, 'packages/shared/fixture.txt'] }, /outside the registered unit/],
  ['unowned Play path', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['plays/shared.txt'] }, /outside the registered unit/],
  ['unowned playmaking path', { from: 'workshop/free/scope/edit', to: 'rehearsal/plays/alpha/scene', changes: ['playmaking/shared.txt'] }, /outside the registered unit/],
  ['wrong rehearsal target', { to: 'repertoire/beta/scene' }, /Old-form collectors/],
  ['a legacy two-segment collector at Rehearsal', { to: 'repertoire/alpha' }, retired],
  ['a legacy two-segment collector at Opening', { from: 'repertoire/alpha', to: 'main' }, retired],
  ['a four-segment collector', { to: 'repertoire/alpha/scene/extra' }, retired],
  ['a collector with an unslugged commission', { to: 'repertoire/alpha/Scene' }, retired],
  ['repertoire to repertoire', { from: 'repertoire/playmaking.opera/other', to: dramaturgyRef, changes: [dramaturgy] }, retired],
  ['Workshop directly to main', { to: 'main' }, /Opening.*requires.*Rehearsal/],
  ['wrong Opening source', { from: 'repertoire/beta/scene', to: 'main' }, /Old-form collectors/],
  ['fork masquerading as repertoire', { from: alphaRef, to: 'main', fork: true }, /Old-form collectors/],
  ['Rigging targeting repertoire', { from: 'rigging/guard', changes: ['delivery/check.mjs'] }, /Old-form collectors/],
  ['Rigging carrying a Play to main', { from: 'rigging/scene', to: 'main' }, /Opening.*requires.*Rehearsal/],
  ['Rigging carrying a Play to repertoire', { from: 'rigging/scene' }, /Old-form collectors/],
  ['Rigging from a fork', { from: 'rigging/guard', to: 'main', fork: true, changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['retired setup prefix carrying delivery', { from: 'setup/guard', to: 'main', changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['Founding branch after bootstrap', { from: 'setup/ground-zero', to: 'main', changes: ['README.md'], number: 1 }, /same-repository rigging.*target main/],
  ['hotfix directly to main', { from: 'hotfix/repair', to: 'main', existing: [alpha] }, /Opening.*requires.*Rehearsal/],
  ['hotfix for a new Play', { from: 'hotfix/repair' }, /Old-form collectors/],
  ['hotfix carrying delivery', { to: 'main', from: 'hotfix/repair', changes: ['README.md'] }, /rigging\/\* PR into main.*target main/],
  ['empty merge', { to: 'main', changes: [] }, /changes no files.*Close the empty PR/],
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

test('guidance refuses a pushed old collector even when it is tracked', t => {
  const result = run(t, { from: dramaturgyRef, changes: [dramaturgy], advice: true, collectors: [dramaturgyRef] });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, retired);
});

test('guidance requires a registry unit for Dramaturgy', t => {
  const result = run(t, { changes: [dramaturgy], advice: true });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /belongs to no unit.*registry change first/);
});

const refusedAdvice = [
  ['a Play pushed on a Rigging branch', { from: 'rigging/scene' }, /Opening.*requires.*Rehearsal/],
  ['a Play pushed on main', { from: 'main' }, /Workshop or Hotfix/],
  ['a hotfix carrying a playmaking unit', { from: 'hotfix/repair', changes: [dramaturgy], existing: [dramaturgy] }, /belongs to no unit/],
  ['a registered Hotfix for a new Play', { from: 'hotfix/free/repair', to: 'rehearsal/plays/alpha/scene' }, /Hotfix Casting requires an existing unit/],
];

for (const [name, fixture, finding] of refusedAdvice) {
  test(`guidance refuses ${name}`, t => {
    const result = run(t, { ...fixture, advice: true });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
  });
}

test('guides an existing Play Hotfix to its registered Rehearsal', t => {
  const result = run(t, { from: 'hotfix/free/repair', to: 'rehearsal/plays/alpha/scene', existing: [alpha], advice: true });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /plays\/alpha → rehearsal\/fixture\/scene \(Hotfix Casting\)/);
});

test('guides the agent to split a mixed change', t => {
  const result = run(t, { changes: [alpha, beta], advice: true });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Delivery guidance:.*multiple Solution folders.*Split it/);
});

// Case delivery/T2 tests: delivery/CTL2 (structural Sync)
function runSync(t, { from, to = 'rehearsal/fixture/sync', outside = [], inside = [], offMain = false, withMain = true, rollback = false }) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-sync-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  git('init', '-q', '--initial-branch=main');
  put('README.md', 'root');
  put('delivery/commissions/sync.json', JSON.stringify({ rehearsal: 'rehearsal/fixture/sync', unit: 'plays/alpha', issue: 1 }));
  git('add', '.');
  git('commit', '-qm', 'root');
  const root = git('rev-parse', 'HEAD');
  // The Rehearsal holds unopened work in its unit.
  git('switch', '-qc', 'collector');
  put(alpha, 'Rehearsal work');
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
  if (withMain) git('update-ref', 'refs/remotes/origin/main', rollback ? root : incoming);
  from ??= `workshop/fixture/scope/sync-${(rollback ? root : second).slice(0, 7)}`;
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
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Sync.');
});

test('allows a Sync that resolves inside its own folder', t => {
  const result = runSync(t, { inside: [alpha] });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Sync.');
});

const refusedSyncs = [
  ['a Sync that changes another folder', { outside: [beta] }, /This Sync changes "plays\/beta\/fixture\.txt" outside plays\/alpha\/.*Take main's content unchanged/],
  ['a Sync that changes delivery', { outside: ['delivery/README.md'] }, /outside plays\/alpha\//],
  ['a Sync pushed from a collector', { from: 'repertoire/playmaking.opera/other' }, retired],
  ['a merge of a commit not on main', { offMain: true }, /requires a valid Sync/],
  ['a Sync without main to judge it', { withMain: false }, /default branch tip is unavailable/],
  ['a Sync into an old collector', { to: 'repertoire/playmaking.opera/scene' }, retired],
  ['a Sync into a legacy collector', { to: 'repertoire/playmaking.opera' }, retired],
  ['a merge of a main commit the collector already contains', { rollback: true }, /already contains .*A Sync brings newer main history/],
];

for (const [name, fixture, finding] of refusedSyncs) {
  test(`refuses ${name} with a correction`, t => {
    const result = runSync(t, fixture);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
  });
}

function expectRoute(t, fixture, route) {
  const result = run(t, fixture);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), `Delivery route passed: ${route}.`);
}

function expectRefusal(t, fixture, message = /Delivery route refused:/) {
  const result = run(t, fixture);
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, message);
}

for (const unit of [
  'patterns/probe', 'plays/probe', 'houses/probe', 'productions/probe',
  'performances/probe/occasion', 'publications/probe/edition', 'playmaking/skills/probe',
  'playmaking/foundations/probe', 'playmaking/evidence/probe', 'playmaking/architecture',
]) {
  const target = `rehearsal/${unit}/commission`;
  const from = `workshop/${unit}/commission`;
  const changes = [`${unit}/record.md`];
  test(`Casts into ${unit}`, t => expectRoute(t, { from: `${from}/topic`, to: target, changes }, 'Casting'));
  test(`Opens ${unit}`, t => expectRoute(t, { from: target, to: 'main', changes }, 'Opening'));
  test(`Casts a Hotfix into ${unit}`, t => expectRoute(t, {
    from: `hotfix/${unit}/repair`, to: target, changes, existing: [`${unit}/existing.md`],
  }, 'Hotfix Casting'));
  test(`Synchronizes ${unit}`, t => expectRoute(t, {
    from, to: target, changes, syncTopic: true, incomingFiles: { 'README.md': 'incoming' },
  }, 'Sync'));
}

const alphaRehearsal = 'rehearsal/plays/alpha/scene';
const alphaWorkshop = 'workshop/plays/alpha/scene';
const casting = { from: `${alphaWorkshop}/topic`, to: alphaRehearsal };

function expectCaseCollision(t, fixture, first, second) {
  const result = run(t, { changes: [], ...fixture });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Case-insensitive path collision/);
  for (const path of [first, second]) {
    assert.ok(result.stderr.includes(JSON.stringify(path)), result.stderr);
  }
}

const digestRecord = 'plays/alpha/Results.csv';
const digestFiles = { 'plays/alpha/raw-sha256.txt': `${'a'.repeat(64)}  Results.csv\n` };
const publication = 'publications/w/e';
for (const [name, existing, added, fixture = {}, reported = [existing, added]] of [
  ['a digest-listed record twin', digestRecord, 'plays/alpha/results.csv', { baseFiles: digestFiles }],
  ['a raw record twin', 'plays/alpha/raw/Log.csv', 'plays/alpha/raw/log.csv'],
  ['an accepted publication twin at Opening', `${publication}/Text.md`, `${publication}/text.md`, {
    from: `rehearsal/${publication}/scene`, to: 'main', baseFiles: { [`${publication}/ACCEPTANCE.md`]: 'accepted' },
  }],
  ['a digest-listed record twin at Opening', digestRecord, 'plays/alpha/results.csv', {
    from: alphaRehearsal, to: 'main', baseFiles: digestFiles,
  }],
  ['a directory-prefix twin', 'plays/alpha/raw/x', 'plays/alpha/RAW/y', {}, ['plays/alpha/raw', 'plays/alpha/RAW']],
  ['a historical evidence twin', 'plays/alpha/rehearsals/Log.md', 'plays/alpha/rehearsals/log.md'],
  ['a Unicode twin', 'plays/alpha/\u00c9tage.md', 'plays/alpha/e\u0301tage.md'],
]) {
  test(`Preservation refuses ${name}`, t => expectCaseCollision(t, {
    ...casting, ...fixture, existing: [existing], headIndexFiles: { [added]: 'new bytes' },
  }, ...reported));
}

for (const [name, route] of [
  ['new-form', { from: alphaWorkshop, to: alphaRehearsal, syncTopic: true }],
  ['second-unit', { from: 'workshop/plays/beta/scene', to: 'rehearsal/plays/beta/scene', syncTopic: true }],
]) {
  test(`${name} Sync refuses a twin of an incoming in-unit record`, t => {
    const unit = name === 'second-unit' ? 'plays/beta' : 'plays/alpha';
    expectCaseCollision(t, {
      ...route, incomingFiles: { [`${unit}/Results.csv`]: 'incoming record', [`${unit}/raw-sha256.txt`]: digestFiles['plays/alpha/raw-sha256.txt'] },
      headIndexFiles: { [`${unit}/results.csv`]: 'new bytes' },
    }, `${unit}/Results.csv`, `${unit}/results.csv`);
  });
}

test('Casting allows a case-only rename of an unprotected file', t => expectRoute(t, {
  ...casting, changes: [], existing: ['plays/alpha/Foo.md'], removed: ['plays/alpha/Foo.md'],
  headIndexFiles: { 'plays/alpha/foo.md': 'accepted fixture' },
}, 'Casting'));

test('Casting refuses a case-only rename of a protected file as a deletion', t => expectRefusal(t, {
  ...casting, changes: [], baseFiles: digestFiles, existing: [digestRecord], removed: [digestRecord],
  headIndexFiles: { 'plays/alpha/results.csv': 'accepted fixture' },
}, /Preservation rules protect "plays\/alpha\/Results\.csv"/));

const existingTwins = { 'plays/alpha/Foo.md': 'first', 'plays/alpha/foo.md': 'second' };
test('Casting allows an unrelated change alongside unchanged twins', t => expectRoute(t, {
  ...casting, baseIndexFiles: existingTwins, headIndexFiles: existingTwins,
}, 'Casting'));

test('Casting names both twins when a protected twin changes', t => {
  const twin = 'plays/alpha/results.csv';
  const records = { [digestRecord]: 'protected', [twin]: 'twin' };
  expectCaseCollision(t, {
    ...casting, baseFiles: digestFiles, baseIndexFiles: records,
    headIndexFiles: { ...records, [digestRecord]: 'changed' },
  }, digestRecord, twin);
});

for (const [name, fixture] of [
  ['a different path unit', { changes: [beta] }],
  ['more than one path unit', { changes: [alpha, beta] }],
  ['a delivery path outside the unit', { changes: [alpha, 'README.md'] }],
  ['a file named exactly as the unit', { changes: ['plays/alpha'] }],
  ['a Hotfix for a new unit', { from: 'hotfix/plays/alpha/repair' }],
  ['a Workshop targeting an old collector', { to: alphaRef }],
  ['a new Hotfix targeting an old collector', { from: 'hotfix/plays/alpha/repair', to: alphaRef }],
  ['an old collector targeting a Rehearsal', { from: alphaRef }],
  ['a Rehearsal targeting an old collector', { from: alphaRehearsal, to: alphaRef }],
  ['an old Workshop targeting a Rehearsal', { from: 'work/topic' }],
  ['a reserved old collector key', { from: 'work/topic', to: 'repertoire/plays/scene', changes: ['plays/plays/file.md'] }],
  ['a transitional unit on a new branch', {
    from: 'rehearsal/playmaking/opera/scene', to: 'main', changes: ['playmaking/opera/file.md'],
  }],
  ['a Sync topic without a merge', { from: `${alphaWorkshop}/sync-1234567` }],
  ['a Sync topic naming a different commit', {
    from: alphaWorkshop, syncTopic: 'sync-deadbeef', incomingFiles: { 'README.md': 'incoming' },
  }],
]) {
  test(`Step A refuses ${name}`, t => expectRefusal(t, { ...casting, ...fixture }));
}

for (const [unit, file, baseFiles = {}, route, proposedRecords] of [
  ['plays/alpha', 'registered.txt', { 'plays/alpha/raw-sha256.txt': `${'a'.repeat(64)}  ./registered.txt\n` }],
  ['plays/alpha', 'raw-sha256.txt', {}, undefined, { 'plays/alpha/proposed fixture.txt': 'record' }],
  ['plays/alpha', 'nested/input-raw.csv'],
  ['plays/alpha', 'nested/raw/input.csv'],
  ['plays/alpha', 'raw-performance.jsonl'],
  ['performances/alpha/occasion', 'record.md'],
  ['publications/alpha/edition', 'record.md', { 'publications/alpha/edition/ACCEPTANCE.md': 'accepted' }],
  ['playmaking/evidence/alpha', 'record.md'],
  ['plays/alpha', 'rehearsals/record.md'],
  ['plays/the-last-tolt', 'performances/record.md'],
  ['playmaking/opera/evaluation/new-study', 'record.md', {}, {
    checker: liveChecker, from: 'workshop/fixture/scope/edit', to: 'rehearsal/fixture/study',
    registrations: { 'delivery/commissions/study.json': JSON.stringify({
      rehearsal: 'rehearsal/fixture/study', unit: 'playmaking/opera/evaluation/new-study', issue: 1,
    }) },
  }],
  ['patterns/alpha', 'rehearsals/record.md', {}, {
    checker: liveChecker, from: 'workshop/fixture/scope/edit', to: 'rehearsal/fixture/pattern',
    registrations: { 'delivery/commissions/pattern.json': JSON.stringify({
      rehearsal: 'rehearsal/fixture/pattern', unit: 'patterns/alpha', issue: 1,
    }) },
  }],
  ['playmaking/opera/skills/khai-playwright', 'evaluation/bass-1/evals.json', {}, {
    checker: liveChecker, from: 'workshop/fixture/scope/edit', to: 'rehearsal/fixture/skill-eval',
    registrations: { 'delivery/commissions/skill-eval.json': JSON.stringify({
      rehearsal: 'rehearsal/fixture/skill-eval', unit: 'playmaking/opera/skills/khai-playwright', issue: 1,
    }) },
  }],
]) {
  const path = `${unit}/${file}`;
  const fixture = {
    from: `workshop/${unit}/scene/topic`,
    to: `rehearsal/${unit}/scene`,
    ...route,
    baseFiles,
    changes: [path],
  };
  test(`Preservation allows adding ${path}`, t =>
    expectRoute(t, { ...fixture, headIndexFiles: proposedRecords }, 'Casting'));
  test(`Preservation refuses modifying ${path}`, t =>
    expectRefusal(t, { ...fixture, existing: [path], headIndexFiles: proposedRecords }, /Preservation rules protect/));
  test(`Preservation refuses deleting ${path}`, t =>
    expectRefusal(t, { ...fixture, existing: [path], changes: [], removed: [path] }, /Preservation rules protect/));
}

for (const [label, unit, castRecord, siblingRecord, rehearsal, slug] of [
  [
    'Pattern rehearsal (D5)',
    'patterns/alpha',
    'patterns/alpha/rehearsals/r1/record.md',
    'patterns/alpha/rehearsals/r2/record.md',
    'rehearsal/fixture/pattern',
    'pattern-freeze',
  ],
  [
    'Skill evaluation (§12)',
    'playmaking/opera/skills/khai-playwright',
    'playmaking/opera/skills/khai-playwright/evaluation/bass-1/evals.json',
    'playmaking/opera/skills/khai-playwright/evaluation/bass-1/runs/261226-01/run.json',
    'rehearsal/fixture/skill-eval',
    'skill-eval-freeze',
  ],
]) {
  const registration = `delivery/commissions/${slug}.json`;
  const baseRegistration = JSON.stringify({ rehearsal, unit, issue: 1 });
  const spentRegistration = JSON.stringify({ rehearsal, unit, issue: 1, spent: true });
  test(`${label} refuses modifying a cast record at Hotfix Casting`, t => expectRefusal(t, {
    checker: liveChecker, from: 'hotfix/fixture/repair', to: rehearsal,
    registrations: { [registration]: baseRegistration },
    existing: [castRecord], changes: [castRecord],
  }, /Preservation rules protect/));
  test(`${label} refuses modifying a cast record at Opening`, t => expectRefusal(t, {
    checker: liveChecker, from: rehearsal, to: 'main',
    registrations: { [registration]: baseRegistration },
    headFiles: { [registration]: spentRegistration },
    existing: [castRecord], changes: [castRecord],
  }, /Preservation rules protect/));
  test(`${label} allows appending a sibling record while keeping the cast record intact`, t => expectRoute(t, {
    checker: liveChecker, from: 'workshop/fixture/scope/add', to: rehearsal,
    registrations: { [registration]: baseRegistration },
    existing: [castRecord], changes: [siblingRecord],
  }, 'Casting'));
}

for (const operation of ['adding', 'modifying', 'deleting']) {
  const path = 'playmaking/opera/rehearsals/record.md';
  test(`OPERA rehearsals have no route for ${operation}`, t => expectRefusal(t, {
    checker: liveChecker, from: 'rigging/probe', to: 'main',
    changes: operation === 'deleting' ? [] : [path],
    existing: operation === 'adding' ? [] : [path],
    removed: operation === 'deleting' ? [path] : [],
  }, /No delivery route owns/));
}

const rawPath = 'plays/alpha/session-raw.csv';
for (const [name, from, to] of [
  ['Opening', alphaRehearsal, 'main'],
  ['Hotfix Casting', 'hotfix/plays/alpha/repair', alphaRehearsal],
  ['Publishing Opening', 'rehearsal/publications/alpha/edition/scene', 'main'],
  ['Publishing Casting', 'workshop/publications/alpha/edition/scene/edit', 'rehearsal/publications/alpha/edition/scene'],
]) {
  const record = name.startsWith('Publishing') ? 'publications/alpha/edition/session-raw.csv' : rawPath;
  test(`Preservation applies at ${name}`, t => expectRefusal(t, {
    from, to, existing: [record], changes: [record],
  }, /Preservation rules protect/));
}

const preservingSync = {
  from: alphaWorkshop, to: alphaRehearsal, syncTopic: true, changes: [],
  baseFiles: { [rawPath]: 'base bytes' },
  incomingFiles: { [rawPath]: 'incoming bytes', 'README.md': 'incoming' },
};
test('Sync can take protected bytes from incoming', t => expectRoute(t, preservingSync, 'Sync'));
test('Sync can keep protected bytes from base and add new records', t => expectRoute(t, {
  ...preservingSync, headFiles: { [rawPath]: 'base bytes', 'plays/alpha/extra-raw.csv': 'new record' },
}, 'Sync'));
test('Sync cannot substitute new bytes for a protected record', t => expectRefusal(t, {
  ...preservingSync, headFiles: { [rawPath]: 'third version' },
}, /Preservation rules protect/));
test('Sync cannot discard a protected record', t => expectRefusal(t, {
  ...preservingSync, removed: [rawPath],
}, /Preservation rules protect/));
test('Sync cannot change paths outside its unit relative to incoming', t => expectRefusal(t, {
  ...preservingSync, headFiles: { [beta]: 'outside change' },
}, /outside plays\/alpha/));
test('Sync uses the default branch from the event', t => expectRoute(t, {
  ...preservingSync, defaultBranch: 'repertoire',
}, 'Sync'));

for (const [form, route] of [
  ['new-form', { from: alphaWorkshop, to: alphaRehearsal, syncTopic: true }],
  ['second-unit', { from: 'workshop/plays/beta/scene', to: 'rehearsal/plays/beta/scene', syncTopic: true }],
]) {
  for (const [path, mode, description] of [
    ['plays/alpha/raw/data.csv', '120000', 'regular file replaced by a symlink'],
    ['plays/alpha/rehearsals/r1/log.md', '100755', 'executable bit added'],
  ]) {
    test(`${form} Sync refuses a protected ${description} with identical bytes`, t => {
      const record = form === 'second-unit'
        ? path.replace('plays/alpha/', 'plays/beta/')
        : path;
      expectRefusal(t, {
        ...route, changes: [], baseFiles: { [record]: 'base-data' },
        incomingFiles: { [record]: 'incoming-data' }, headModes: { [record]: mode },
      }, /Preservation rules protect/);
    });
  }
}

for (const unit of [
  'patterns/probe', 'houses/probe', 'productions/probe', 'performances/probe/occasion',
  'publications/probe/edition', 'playmaking/skills/probe', 'playmaking/foundations/probe',
  'playmaking/evidence/probe', 'playmaking/architecture',
]) {
  const [, key] = unit.split('/');
  const collector = `repertoire/playmaking.${key}/scene`;
  const changes = [`${unit}/record.md`];
  const correction = /registered Rehearsal|Old-form collectors/;
  test(`Old-form Rehearsal directs ${unit} to the new form`, t =>
    expectRefusal(t, { to: collector, changes }, correction));
  test(`Old-form Opening directs ${unit} to the new form`, t =>
    expectRefusal(t, { from: collector, to: 'main', changes }, correction));
}

test('A Hotfix cannot deliver a registered Play through an old collector', t => expectRefusal(t, {
  from: 'hotfix/plays/repair', to: alphaRef, existing: [alpha],
}, /Old-form collectors/));

test('Opening uses the default branch from the event', t => expectRoute(t, {
  from: alphaRehearsal, to: 'repertoire', defaultBranch: 'repertoire',
}, 'Opening'));
test('Rigging uses the default branch from the event', t => expectRoute(t, {
  from: 'rigging/routes', to: 'repertoire', defaultBranch: 'repertoire', changes: [],
  headFiles: { 'delivery/units.json': readFileSync(registryURL, 'utf8') },
}, 'Rigging'));
test('Advice lists the registered Rehearsals for the changed unit', t => {
  const result = run(t, { ...casting, advice: true, extraRehearsals: ['rehearsal/external/second'] });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /workshop\/<area>\/<scope>\/<change>/);
  assert.match(result.stdout, /Rehearsals: rehearsal\/fixture\/scene, rehearsal\/external\/second\./);
});

test('Advice calls for a registration when a unit has no commission', t => {
  const result = runFixture(t, { from: 'workshop/free/scope/edit', advice: true, collectors: ['rehearsal/other/scene', alphaRef] });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Register a commission on the default branch/);
});

test('Advice ignores old Playmaking collectors with the same slug as a Patterns unit', t => {
  const result = runFixture(t, {
    from: 'workshop/free/scope/edit', advice: true, changes: ['patterns/opera/fixture.txt'],
    collectors: ['repertoire/playmaking.opera/scene'],
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /patterns\/opera.*Register a commission/);
});
for (const [name, registryContents] of [
  ['missing', undefined],
  ['malformed JSON', '{'],
  ['invalid tree', JSON.stringify({ collections: { plays: 0 }, historicalEvidence: ['plays/*/rehearsals/**'] })],
]) {
  test(`A ${name} registry refuses even Rigging`, t => {
    const cwd = mkdtempSync(join(tmpdir(), 'plays-registry-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const checkerCopy = join(cwd, 'check.mjs');
    copyFileSync(checker, checkerCopy);
    if (registryContents !== undefined) writeFileSync(join(cwd, 'units.json'), registryContents);
    expectRefusal(t, {
      checker: checkerCopy, from: 'rigging/routes', to: 'main', changes: ['delivery/units.json'],
    }, /Delivery route refused:/);
  });
}

const alphaDigest = 'plays/alpha/raw-sha256.txt';
const betaCasting = { from: 'workshop/plays/beta/scene/topic', to: 'rehearsal/plays/beta/scene' };
const digestOnly = { ...casting, changes: [] };
const gitlinkDigest = { [alphaDigest]: { mode: '160000', oid: 'b'.repeat(40) } };
const oversizedDigest = { [alphaDigest]: '#'.repeat(17 * 1024 * 1024) };
const crossUnitDigest = { [alphaDigest]: `${'a'.repeat(64)}  ../beta/fixture.txt\n` };
const digestUnreadable = /Digest "plays\/alpha\/raw-sha256\.txt" is unreadable/i;
const baseDigestUnreadable = /digest "plays\/alpha\/raw-sha256\.txt" is unreadable/;

test('1a Casting refuses an added gitlink digest', t => expectRefusal(t, {
  ...digestOnly, headIndexFiles: gitlinkDigest,
}, digestUnreadable));

test('1b Opening refuses an added gitlink digest', t => expectRefusal(t, {
  ...digestOnly, from: alphaRehearsal, to: 'main', headIndexFiles: gitlinkDigest,
}, digestUnreadable));

for (const [name, route, branch, expected] of [
  ['1c', betaCasting, 'Casting', 'Casting'],
  ['1d', { from: 'rehearsal/plays/beta/scene', to: 'main' }, 'Opening', 'Opening'],
]) {
  test(`${name} ${branch} ignores a gitlink digest in another unit`, t => expectRoute(t, {
    ...route, changes: [beta], baseIndexFiles: gitlinkDigest, headIndexFiles: gitlinkDigest,
  }, expected));
}

test('1e Casting can remove an unreadable gitlink digest on its own', t => expectRoute(t, {
  ...digestOnly, baseIndexFiles: gitlinkDigest,
}, 'Casting'));

test('1f Casting refuses an added 17 MiB digest', t => expectRefusal(t, {
  ...digestOnly, headFiles: oversizedDigest,
}, /digest.*exceeds 1 MiB/i));

test('1g Casting ignores an oversized digest in another unit', t => expectRoute(t, {
  ...betaCasting, changes: [beta], baseFiles: oversizedDigest,
}, 'Casting'));

test('2a Casting refuses a digest listing another unit’s file', t => expectRefusal(t, {
  ...digestOnly, headFiles: crossUnitDigest,
}, /lists "\.\.\/beta\/fixture\.txt" outside plays\/alpha\//));

test('2b a base digest cannot protect another unit’s file', t => expectRoute(t, {
  ...betaCasting, changes: [beta], existing: [beta], baseFiles: crossUnitDigest,
}, 'Casting'));

const digestTarget = 'plays/alpha/take1.txt';
const digestLine = `${'a'.repeat(64)}  take1.txt\r\n`;
for (const [name, contents, finding] of [
  ['3a UTF-8 CRLF', digestLine, /Preservation rules protect "plays\/alpha\/take1\.txt"/],
  ['3b UTF-8 BOM', `\ufeff${digestLine}`, baseDigestUnreadable],
  ['3c UTF-16LE', Buffer.from(`\ufeff${digestLine}`, 'utf16le'), baseDigestUnreadable],
]) {
  test(`${name} base digest refuses an edit in its unit`, t => expectRefusal(t, {
    ...casting, changes: [digestTarget], existing: [digestTarget],
    baseIndexFiles: { [alphaDigest]: contents }, headIndexFiles: { [alphaDigest]: contents },
  }, finding));
}

for (const [name, contents] of [
  ['a leading BOM', `\ufeff${digestLine}`],
  ['a NUL in a record', digestLine.replace('take1', 'take\0')],
  ['a malformed record after a valid record', `${digestLine}malformed\n`],
  ['invalid UTF-8', Buffer.concat([Buffer.from(digestLine), Buffer.from([0xff])])],
]) {
  test(`Casting refuses adding a digest with ${name}`, t => expectRefusal(t, {
    ...digestOnly, headIndexFiles: { [alphaDigest]: contents },
  }, digestUnreadable));
}

test('Casting refuses changing a digest to list a path outside its unit', t => expectRefusal(t, {
  ...digestOnly, baseFiles: { [alphaDigest]: digestLine }, headFiles: crossUnitDigest,
}, /outside plays\/alpha\//));

test('Casting accepts a valid record at the 1 MiB digest limit', t => expectRoute(t, {
  ...digestOnly, existing: [digestTarget],
  headIndexFiles: { [alphaDigest]: digestLine.padEnd(1024 * 1024, '\n') },
}, 'Casting'));

const evidenceCollector = 'repertoire/playmaking.opera/evidence';
const operaChanges = ['playmaking/opera/a.md'];
test('4a old Rehearsal refuses evidence as the commission', t => expectRefusal(t, {
  to: evidenceCollector, changes: operaChanges,
}, retired));

test('4b old Opening refuses evidence as the commission', t => expectRefusal(t, {
  from: evidenceCollector, to: 'main', changes: operaChanges,
}, retired));

for (const [name, firstName, secondName] of [
  ['5a final and medial sigma', '\u03b1\u03c3.md', '\u03b1\u03c2.md'],
  ['5b h with macron below', '\u1e96.md', 'H\u0331.md'],
]) {
  test(`${name} collide in Casting`, t => {
    const first = `plays/alpha/${firstName}`;
    const second = `plays/alpha/${secondName}`;
    expectCaseCollision(t, {
      ...casting, baseIndexFiles: { [first]: 'first' }, headIndexFiles: { [first]: 'first', [second]: 'second' },
    }, first, second);
  });
}

const digestRecords = { [digestTarget]: 'record' };
const validDigest = { [alphaDigest]: digestLine };
const openingRepair = { from: alphaRehearsal, to: 'main' };

for (const [name, route] of [['Casting', casting], ['Opening', openingRepair]]) {
  for (const [action, replacement] of [['removes', {}], ['replaces', validDigest]]) {
    if (name === 'Opening' || action === 'replaces') {
      test(`${name} ${action} an unreadable digest in a standalone repair`, t => expectRoute(t, {
        ...route, changes: [], baseFiles: digestRecords, baseIndexFiles: gitlinkDigest,
        headIndexFiles: replacement,
      }, name));
    }
    test(`${name} refuses a repair bundled with another change (${action})`, t => expectRefusal(t, {
      ...route, baseFiles: digestRecords, baseIndexFiles: gitlinkDigest, headIndexFiles: replacement,
    }, baseDigestUnreadable));
  }
}

for (const [id, replacement] of [['1a', {}], ['1b', validDigest]]) {
  test(`B4 ${id} Rigging cannot repair a unit digest`, t => expectRefusal(t, {
    ...digestOnly, from: 'rigging/repair', to: 'main', baseFiles: digestRecords,
    baseIndexFiles: gitlinkDigest, headIndexFiles: replacement,
  }, /Opening for plays\/alpha requires/));
}

const betaSync = { ...betaCasting, from: 'workshop/plays/beta/scene', changes: [], syncTopic: true };
for (const [id, fixture] of [
  ['2a', { incomingFiles: { 'delivery/control.txt': 'incoming' } }],
  ['2b', { baseIndexFiles: gitlinkDigest, incomingFiles: validDigest }],
  ['2c', { baseIndexFiles: gitlinkDigest, incomingFiles: { [alpha]: 'incoming' },
    incomingIndexFiles: gitlinkDigest, headIndexFiles: gitlinkDigest }],
  ['2d', { incomingFiles: {}, incomingIndexFiles: gitlinkDigest, headIndexFiles: gitlinkDigest }],
]) {
  test(`B4 ${id} beta Sync accepts the incoming tree outside beta`, t => expectRoute(t, {
    ...betaSync, baseFiles: digestRecords, ...fixture,
  }, 'Sync'));
}

const alphaSync = {
  ...digestOnly, from: alphaWorkshop, syncTopic: true, baseFiles: digestRecords,
};
const missingRecordDigest = { [alphaDigest]: digestLine.replace('take1.txt', 'missing.txt') };
test('Sync accepts an inherited digest that lists a missing record in its own unit', t => expectRoute(t, {
  ...alphaSync, incomingFiles: missingRecordDigest,
}, 'Sync'));
test('Sync refuses a newly introduced digest that lists a missing record in its own unit', t => expectRefusal(t, {
  ...alphaSync, incomingFiles: { 'delivery/control.txt': 'incoming' }, headIndexFiles: missingRecordDigest,
}, /invalid entry "missing.txt"/));
test('Sync refuses to touch its unit while its base digest is unreadable', t => expectRefusal(t, {
  ...alphaSync, baseIndexFiles: gitlinkDigest, incomingFiles: { [alpha]: 'incoming' },
  headIndexFiles: gitlinkDigest,
}, baseDigestUnreadable));

test('B4 3a Casting can add a digest with its regular file', t => expectRoute(t, {
  ...digestOnly, headIndexFiles: { ...digestRecords, ...validDigest },
}, 'Casting'));
test('B4 3a Casting cannot edit a digest-listed record', t => expectRefusal(t, {
  ...casting, baseFiles: { ...digestRecords, ...validDigest }, changes: [digestTarget],
}, /Preservation rules protect "plays\/alpha\/take1\.txt"/));

for (const [name, path] of [
  ['3b a trailing space', 'take1.txt '],
  ['3c the wrong case', 'Take1.txt'],
  ['3d a Windows separator', '.\\take1.txt'],
  ['3e a missing file', 'nope.txt'],
  ['a directory', 'directory'],
  ['a symlink', 'symlink.txt'],
  ['a trailing slash', 'take1.txt/'],
]) {
  test(`Casting refuses adding a digest entry with ${name}`, t => expectRefusal(t, {
    ...digestOnly, baseFiles: { ...digestRecords, 'plays/alpha/directory/file': 'child' },
    headIndexFiles: {
      [alphaDigest]: digestLine.replace('take1.txt', path),
      'plays/alpha/symlink.txt': 'take1.txt',
    },
    headModes: { 'plays/alpha/symlink.txt': '120000' },
  }, /invalid entry/));
}

for (const [id, path] of [
  ['3b', 'take1.txt '],
  ['3c', 'Take1.txt'],
  ['3d', '.\\take1.txt'],
  ['3e', 'nope.txt'],
]) {
  test(`B4 ${id} an existing digest with an inexact entry does not protect take1.txt`, t => expectRoute(t, {
    ...casting, baseFiles: { ...digestRecords, [alphaDigest]: digestLine.replace('take1.txt', path) },
    changes: [digestTarget],
  }, 'Casting'));
}

test('B4 4 lower- and uppercase eszett collide in Casting', t => {
  const first = 'plays/alpha/ma\u00dfe.md';
  const second = 'plays/alpha/MA\u1e9eE.md';
  expectCaseCollision(t, {
    ...casting, baseIndexFiles: { [first]: 'first' }, headIndexFiles: { [first]: 'first', [second]: 'second' },
  }, first, second);
});

test('B4 5 Rigging can add a raw-sha256.txt outside the units', t => expectRoute(t, {
  from: 'rigging/fixtures', to: 'main', changes: [],
  headIndexFiles: { 'delivery/fixtures/raw-sha256.txt': digestLine },
}, 'Rigging'));

const secondRecord = 'plays/alpha/take2.txt';
const secondLine = digestLine.replace('take1.txt', 'take2.txt');
const twoRecords = { ...digestRecords, [secondRecord]: 'second record' };
const bomRepair = {
  ...digestOnly, baseFiles: twoRecords, baseIndexFiles: { [alphaDigest]: `\ufeff${digestLine}${secondLine}` },
};

test('B5 Casting replaces a BOM digest and keeps its records while adding another', t => expectRoute(t, {
  ...bomRepair,
  baseFiles: { ...twoRecords, [alpha]: 'third record' },
  headIndexFiles: { [alphaDigest]: digestLine + secondLine + digestLine.replace('take1.txt', 'fixture.txt') },
}, 'Casting'));

test('B5 Opening normalizes a BOM digest to strict UTF-8 and keeps every entry', t => expectRoute(t, {
  ...bomRepair, ...openingRepair,
  headIndexFiles: { [alphaDigest]: (digestLine + secondLine).replaceAll('\r\n', '\n') },
}, 'Opening'));

for (const [label, route, contents] of [
  ['1a Casting', casting, digestLine],
  ['1b Opening', openingRepair, digestLine],
  ['1d an empty replacement', casting, ''],
  ['removal', casting, undefined],
]) {
  test(`B5 ${label} cannot drop entries recovered from a BOM digest`, t => expectRefusal(t, {
    ...bomRepair, ...route, changes: [],
    headIndexFiles: contents === undefined ? {} : { [alphaDigest]: contents },
  }, /Preservation rules protect|Repair .* drops/));
}

for (const encoding of ['utf16le', 'utf16be']) {
  const contents = Buffer.from(`\ufeff${digestLine}${secondLine}`, 'utf16le');
  if (encoding === 'utf16be') contents.swap16();
  test(`B5 Casting retains records recovered from ${encoding}`, t => expectRefusal(t, {
    ...bomRepair, baseIndexFiles: { [alphaDigest]: contents }, headIndexFiles: validDigest,
  }, /drops "plays\/alpha\/take2.txt"/));
}

test('B5 1c Casting can still edit an unlisted record under a readable digest', t => expectRoute(t, {
  ...casting, baseFiles: { ...twoRecords, ...validDigest }, changes: [secondRecord],
}, 'Casting'));

const gitlinkRepair = { ...digestOnly, baseFiles: digestRecords, baseIndexFiles: gitlinkDigest };
test('B5 Casting can remove a gitlink digest outside a preservation class', t => expectRoute(t, gitlinkRepair, 'Casting'));

for (const [unit, subdir, sources, accepted] of [
  ['plays/alpha', 'rehearsals/reading/', casting, {}],
  ['performances/alpha/night', '', {
    from: 'workshop/performances/alpha/night/scene/repair', to: 'rehearsal/performances/alpha/night/scene',
  }, {}],
  ['publications/alpha/edition', '', {
    from: 'workshop/publications/alpha/edition/scene/repair', to: 'rehearsal/publications/alpha/edition/scene',
  }, { 'publications/alpha/edition/ACCEPTANCE.md': 'accepted' }],
  ['playmaking/evidence/alpha', '', {
    from: 'workshop/playmaking/evidence/alpha/scene/repair', to: 'rehearsal/playmaking/evidence/alpha/scene',
  }, {}],
]) {
  const digest = `${unit}/${subdir}raw-sha256.txt`;
  const fixture = {
    ...digestOnly, ...sources, baseFiles: { ...accepted, [`${unit}/${subdir}take1.txt`]: 'record' },
    baseIndexFiles: { [digest]: gitlinkDigest[alphaDigest] },
  };
  test(`B5 cannot remove a gitlink digest from ${unit}/${subdir}`, t =>
    expectRefusal(t, fixture, /Preservation rules protect ".*raw-sha256\.txt"/));
  test(`B5 cannot remove a BOM digest from ${unit}/${subdir}`, t => expectRefusal(t, {
    ...fixture, baseIndexFiles: { [digest]: `\ufeff${digestLine}` },
  }, /Preservation rules protect ".*raw-sha256\.txt"/));
  test(`B5 can replace a gitlink digest in ${unit}/${subdir}`, t =>
    expectRoute(t, { ...fixture, headIndexFiles: { [digest]: digestLine } }, 'Casting'));
}

const operaCollector = 'repertoire/playmaking.opera/scene';
const operaRepair = {
  changes: [], baseIndexFiles: { 'playmaking/opera/raw-sha256.txt': gitlinkDigest[alphaDigest] },
};
test('B5 2a OPERA refuses old Rehearsal digest repair', t =>
  expectRefusal(t, { ...operaRepair, to: operaCollector }, retired));
test('B5 2b OPERA refuses old Opening digest repair', t =>
  expectRefusal(t, { ...operaRepair, from: operaCollector, to: 'main' }, retired));
test('B5 2c OPERA Casting directs repairs to registration', t => expectRefusal(t, {
  ...operaRepair, from: 'workshop/opera/scene/repair', to: 'rehearsal/opera/scene',
}, /no live registration.*commission\/<commission>/));

const incomingRepair = { ...alphaSync, baseFiles: twoRecords, incomingFiles: { [beta]: 'incoming' },
  headFiles: { [beta]: 'incoming' } };
for (const [description, incomingIndexFiles, headIndexFiles, passes] of [
  ['removes an incoming gitlink digest', gitlinkDigest, {}, true],
  ['cannot remove an incoming BOM digest', bomRepair.baseIndexFiles, {}, false],
  ['cannot shrink an incoming BOM digest', bomRepair.baseIndexFiles, validDigest, false],
  ['keeps a valid repair of an incoming BOM digest', bomRepair.baseIndexFiles,
    { [alphaDigest]: digestLine + secondLine }, true],
]) {
  // The chosen digest must already be on the Rehearsal.
  const fixture = { ...incomingRepair, baseIndexFiles: headIndexFiles, incomingIndexFiles, headIndexFiles };
  test(`B5 Sync ${description}`, t => passes ? expectRoute(t, fixture, 'Sync') :
    expectRefusal(t, fixture, /Preservation rules protect|Repair .* drops/));
}

for (const [description, commonIndexFiles] of [
  ['restoring a digest absent from both sides', validDigest],
  ['introducing a digest absent from both sides', undefined],
]) {
  test(`B5 Sync refuses ${description}`, t => expectRefusal(t, {
    ...incomingRepair, commonIndexFiles, headIndexFiles: validDigest,
  }, /Preservation rules protect "plays\/alpha\/raw-sha256\.txt"/));
}

const directoryChild = `${alphaDigest}/child.txt`;
const directoryRepair = { ...digestOnly, baseFiles: { [directoryChild]: 'child' }, removed: [directoryChild] };
test('B5 5 Casting can remove a directory named raw-sha256.txt', t =>
  expectRoute(t, directoryRepair, 'Casting'));

const nestedDigest = 'plays/alpha/sub/raw-sha256.txt';
const nestedRecord = digestLine.replace('take1.txt', '../take1.txt');
const shrunkRepair = { ...bomRepair, headIndexFiles: validDigest };
for (const [description, fixture] of [
  ['repair plus edit', { ...shrunkRepair, changes: [digestTarget] }],
  ['repair plus new file', { ...shrunkRepair, changes: [alpha] }],
  ['repair plus mode change', { ...shrunkRepair, headModes: { [digestTarget]: '100755' } }],
  ['repair by rename', { ...bomRepair, headIndexFiles: { [nestedDigest]: nestedRecord } }],
  ['replacement by symlink', { ...bomRepair, headIndexFiles: { [alphaDigest]: 'take1.txt' },
    headModes: { [alphaDigest]: '120000' } }],
  ['replacement by directory', { ...bomRepair, headFiles: { [directoryChild]: 'child' } }],
  ['repair plus case twin', { ...shrunkRepair, headIndexFiles: {
    ...validDigest, 'plays/alpha/RAW-SHA256.txt': digestLine,
  } }],
  ['mode change of unreadable digest', { ...bomRepair, headIndexFiles: bomRepair.baseIndexFiles,
    headModes: { [alphaDigest]: '100755' } }],
  ['repair plus new valid digest', { ...shrunkRepair, headIndexFiles: { ...validDigest, [nestedDigest]: nestedRecord } }],
  ['repair plus edit of valid digest', { ...shrunkRepair,
    baseIndexFiles: { ...bomRepair.baseIndexFiles, [nestedDigest]: nestedRecord },
    headIndexFiles: { ...validDigest, [nestedDigest]: nestedRecord.replace('take1.txt', 'take2.txt') } }],
  ['replacement of a valid digest', { ...digestOnly, baseFiles: twoRecords, baseIndexFiles: validDigest,
    headIndexFiles: { [alphaDigest]: secondLine } }],
  ['removal of a valid digest', { ...digestOnly, baseFiles: twoRecords, baseIndexFiles: validDigest }],
  ['repair at Hotfix Casting', { ...shrunkRepair, from: 'hotfix/plays/alpha/repair' }],
  ['repair at a Play’s old Rehearsal', { ...shrunkRepair, from: 'work', to: alphaRef }],
  ['repair at old Hotfix Rehearsal', { ...shrunkRepair, from: 'hotfix/repair', to: alphaRef }],
  ['repair at a Play’s old Opening', { ...shrunkRepair, from: alphaRef, to: 'main' }],
  ['repair from a free-name branch into a new Rehearsal', { ...shrunkRepair, from: 'work' }],
  ['replacement with an out-of-unit entry', { ...bomRepair, changes: [beta],
    headIndexFiles: { [alphaDigest]: digestLine.replace('take1.txt', '../beta/fixture.txt') } }],
]) {
  test(`B5 refuses smuggling through ${description}`, t => expectRefusal(t, fixture, /Delivery route refused:/));
}

for (const [description, fixture, passes] of [
  ['gitlink removal at Opening', { ...gitlinkRepair, ...openingRepair }, true],
  ['directory removal at Casting', directoryRepair, true],
  ['BOM shrink at Casting', { ...bomRepair, headIndexFiles: validDigest }, false],
  ['gitlink removal at OPERA Rehearsal', { ...operaRepair, from: 'workshop/opera/scene/repair', collectors: [operaCollector] }, false],
  ['gitlink removal at OPERA Opening', { ...operaRepair, from: operaCollector }, false],
  ['BOM removal at Sync', { ...incomingRepair, incomingIndexFiles: bomRepair.baseIndexFiles }, false],
  ['BOM replacement at Sync', { ...incomingRepair, incomingIndexFiles: bomRepair.baseIndexFiles,
    baseIndexFiles: { [alphaDigest]: digestLine + secondLine },
    headIndexFiles: { [alphaDigest]: digestLine + secondLine } }, true],
]) {
  test(`B5 advice agrees on ${description}`, t => {
    const result = run(t, { ...fixture, advice: true });
    assert.equal(result.status, passes ? 0 : 1, result.stdout + result.stderr);
  });
}

const oversizedRepair = {
  ...digestOnly, baseFiles: twoRecords,
  baseIndexFiles: { [alphaDigest]: (digestLine + secondLine).padEnd(1024 * 1024 + 1, '\n') },
};

for (const [label, change, finding] of [
  ['1a edits a record', { changes: [secondRecord] }, /exceeds 1 MiB/],
  ['1b drops an entry', { headIndexFiles: validDigest }, /drops.*take2\.txt/],
  ['1c supplies an empty digest', { headIndexFiles: { [alphaDigest]: '' } }, /Preservation rules protect/],
  ['1d removes the digest', {}, /Preservation rules protect/],
]) {
  test(`RV-1 ${label} under an oversized digest`, t => expectRefusal(t, {
    ...oversizedRepair, ...change,
  }, finding));
}

test('RV-1 repairs an oversized digest while retaining every entry', t => expectRoute(t, {
  ...oversizedRepair, headIndexFiles: { [alphaDigest]: digestLine + secondLine },
}, 'Casting'));

const latinRecord = digestLine.replace('take1.txt', 'é.txt');
const latinRepair = {
  ...digestOnly, baseFiles: { ...digestRecords, 'plays/alpha/é.txt': 'second record' },
  baseIndexFiles: { [alphaDigest]: Buffer.from(digestLine + latinRecord, 'latin1') },
};
for (const [label, record, missing] of [
  ['1e', digestLine, 'é'], ['1f', latinRecord, 'take1'],
]) {
  test(`RV-1 ${label} cannot drop a Latin-1 digest entry`, t => expectRefusal(t, {
    ...latinRepair, headIndexFiles: { [alphaDigest]: record },
  }, new RegExp(`drops.*${missing}\\.txt`)));
}

test('RV-1 converts a Latin-1 digest to UTF-8 while retaining every entry', t => expectRoute(t, {
  ...latinRepair, headIndexFiles: { [alphaDigest]: digestLine + latinRecord },
}, 'Casting'));

test('RV-1 refuses a replacement that drops a recovered path missing from the base', t => expectRefusal(t, {
  ...digestOnly, baseFiles: digestRecords,
  baseIndexFiles: { [alphaDigest]: `\ufeff${digestLine}${secondLine}` }, headIndexFiles: validDigest,
}, /lists a missing or non-regular file.*take2\.txt/));

test('RV-1 refuses removal when the digest exceeds the recovery cap', t => expectRefusal(t, {
  ...digestOnly, baseIndexFiles: { [alphaDigest]: digestLine.padEnd(16 * 1024 * 1024 + 1, '\n') },
}, /Cannot recover.*exceeds 16 MiB/));

test('RC-3 refuses an empty replacement for an unrecognized line', t => expectRefusal(t, {
  ...digestOnly, baseIndexFiles: { [alphaDigest]: 'malformed' }, headIndexFiles: { [alphaDigest]: '' },
}, /unrecognized digest line/));

for (const [label, unit, key] of [
  ['2a', 'houses/globe', 'globe'],
  ['2b', 'playmaking/skills/voice', 'skills'],
  ['2c', 'publications/essay/first', 'essay'],
]) {
  for (const to of ['main', `repertoire/playmaking.${key}/scene`]) {
    test(`RV-2 ${label} directs ${unit} from ${to} to the registered route`, t => expectRefusal(t, {
      to, changes: [`${unit}/record.md`],
    }, /registered Rehearsal/));
  }
}

test('RV-2 explains when a path belongs to no unit', t => expectRefusal(t, {
  to: 'main', changes: ['publications/essay/record.md'],
}, /belongs to no unit/));

for (const [label, branchUnit, pathUnit, finding] of [
  ['3a', 'playmaking/opera', 'playmaking/opera', /no live registration/],
  ['3b', 'playmaking/skill/voice', 'playmaking/skills/voice', /no live registration/],
]) {
  test(`RV-3 ${label} guides ordinary Casting without repair advice`, t => {
    const result = run(t, {
      from: `workshop/${branchUnit}/scene/topic`, to: `rehearsal/${branchUnit}/scene`,
      changes: [`${pathUnit}/record.md`],
    });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, finding);
    assert.doesNotMatch(result.stderr, /digest repair/);
  });
}

const divergedAdvice = {
  ...casting, advice: true, adviceDivergence: true,
  commonIndexFiles: { [alpha]: 'common' },
  baseFiles: { [alpha]: 'base', ...digestFiles },
  incomingFiles: { [alpha]: 'incoming' },
};
test('RV-6 4 gives plain advice when the proposed merge conflicts', t => {
  assertAdviceSyncGuidance(run(t, divergedAdvice));
});

test('RV-6 gives plain advice when Git lacks merge-tree --write-tree', t => {
  const preload = `
    import { syncBuiltinESMExports } from 'node:module';
    import childProcess from 'node:child_process';
    const execFileSync = childProcess.execFileSync;
    childProcess.execFileSync = (file, args, options) => {
      if (file === 'git' && args[0] === 'merge-tree' && args[1] === '--write-tree') {
        throw Object.assign(new Error('Command failed: git merge-tree --write-tree'), { status: 129 });
      }
      return execFileSync(file, args, options);
    };
    syncBuiltinESMExports();
  `;
  assertAdviceSyncGuidance(run(t, {
    ...divergedAdvice, advicePreload: ['--import', `data:text/javascript,${encodeURIComponent(preload)}`],
  }));
});

const riggingRegistry = {
  changes: [], from: 'rigging/routes', to: 'main',
  baseFiles: { 'delivery/units.json': readFileSync(registryURL, 'utf8') },
};

test('RV-5 5a refuses a proposed collection unknown to the base checker', t => {
  const next = JSON.parse(riggingRegistry.baseFiles['delivery/units.json']);
  next.collections.festivals = 1;
  expectRefusal(t, { ...riggingRegistry, headFiles: {
    'delivery/units.json': JSON.stringify(next),
  } }, /Invalid proposed delivery\/units\.json.*Invalid units registry collection tree/);
});

test('RV-5 accepts a valid proposed registry on a Rigging PR', t => {
  const next = JSON.parse(riggingRegistry.baseFiles['delivery/units.json']);
  next.historicalEvidence.push('houses/globe/evidence/**');
  expectRoute(t, { ...riggingRegistry, headFiles: {
    'delivery/units.json': JSON.stringify(next),
  } }, 'Rigging');
});

test('the live delivery/units.json is the pinned registry or one the checker accepts from it', t => {
  const live = readFileSync(new URL('./units.json', import.meta.url), 'utf8');
  if (JSON.stringify(JSON.parse(live)) === JSON.stringify(JSON.parse(riggingRegistry.baseFiles['delivery/units.json']))) return;
  expectRoute(t, { ...riggingRegistry, headFiles: { 'delivery/units.json': live } }, 'Rigging');
});

const registryPath = 'delivery/units.json';
const checkerPath = 'delivery/check.mjs';
const currentRegistry = riggingRegistry.baseFiles[registryPath];
const currentChecker = readFileSync(installedChecker, 'utf8');
const withRegistry = edit => {
  const next = JSON.parse(currentRegistry);
  edit(next);
  return JSON.stringify(next);
};
const expandedRegistry = withRegistry(next => { next.collections.festivals = 1; });
const compatibleChecker = currentChecker
  .replace("'publications', 'playmaking']", "'publications', 'festivals', 'playmaking']")
  .replace('hasKeys(tree, list)', "hasKeys(tree, list.filter(name => name !== 'festivals' || Object.hasOwn(tree, name)))")
  .replace('some(name => tree[name] !==', 'some(name => Object.hasOwn(tree, name) && tree[name] !==');

test('RC-1 1a directs a combined structural change to two Rigging PRs', t => expectRefusal(t, {
  ...riggingRegistry, baseFiles: { ...riggingRegistry.baseFiles, [checkerPath]: currentChecker },
  headFiles: { [registryPath]: expandedRegistry, [checkerPath]: compatibleChecker },
}, /two steps: land a compatible checker.*then land the registry/));

for (const [label, registryChange] of [['1b', { [registryPath]: expandedRegistry }], ['1c', {}]]) {
  test(`RC-1 ${label} Sync inherits default-branch Delivery unchanged`, t => expectRoute(t, {
    from: alphaWorkshop, to: alphaRehearsal, syncTopic: true, changes: [],
    baseFiles: { ...riggingRegistry.baseFiles, [checkerPath]: currentChecker, [alpha]: 'collector' },
    incomingFiles: { ...registryChange, [checkerPath]: compatibleChecker },
  }, 'Sync'));
}

test('RC-1 lands a compatible checker, then the structural registry change', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-registry-upgrade-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const installed = join(cwd, 'check.mjs');
  let landed;
  const installMerge = read => {
    landed = { [checkerPath]: read(checkerPath), [registryPath]: read(registryPath) };
    writeFileSync(installed, landed[checkerPath]);
    writeFileSync(join(cwd, 'units.json'), landed[registryPath]);
  };
  expectRoute(t, {
    ...riggingRegistry, baseFiles: { ...riggingRegistry.baseFiles, [checkerPath]: currentChecker },
    headFiles: { [checkerPath]: compatibleChecker }, onPassedMerge: installMerge,
  }, 'Rigging');
  expectRoute(t, {
    ...riggingRegistry, checker: installed, baseFiles: landed,
    headFiles: { [registryPath]: expandedRegistry }, onPassedMerge: installMerge,
  }, 'Rigging');
  expectRoute(t, {
    checker: installed, baseFiles: landed, changes: ['festivals/summer/programme.md'],
    from: 'workshop/festivals/summer/scene/topic', to: 'rehearsal/festivals/summer/scene',
  }, 'Casting');
});

const renamedRegistry = withRegistry(next => {
  next.historicalEvidence.push('houses/*/commissions/*/authorizations/**', 'playhouses/*/commissions/*/authorizations/**');
  next.collections = Object.fromEntries(Object.entries(next.collections)
    .map(([name, depth]) => [name === 'houses' ? 'playhouses' : name, depth]));
});
const editRenamed = edit => {
  const next = JSON.parse(renamedRegistry);
  edit(next);
  return JSON.stringify(next);
};

const sha256 = content => createHash('sha256').update(content).digest('hex');
const previewRecord = (path, content, {
  item = 'company/188',
  asked = 'Preview Panel',
  sender = 'Preview Panel',
  step = 'delivered',
  line = `Preview: clear ${path} ${sha256(content)}`,
  recordPath,
  extraRecords = {},
} = {}) => {
  if (recordPath) {
    return {
      [recordPath]: `Position: ${sender}, ${step} | preview | for the record\n\n${line}\n`,
      ...extraRecords,
    };
  }
  return {
    [`delivery/items/${item}/1.md`]: `Position: Impresario, commissioned | preview | for ${asked}: play the text\n\nPlease preview.\n`,
    [`delivery/items/${item}/2.md`]: 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    [`delivery/items/${item}/3.md`]: `Position: ${sender}, ${step} | preview | for Impresario: review\n\n${line}\n`,
    ...extraRecords,
  };
};

test('RC-5 accepts the rename of houses to playhouses, and the units move with it', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-registry-rename-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const installed = join(cwd, 'check.mjs');
  copyFileSync(installedChecker, installed);
  expectRoute(t, {
    ...riggingRegistry, headFiles: { [registryPath]: renamedRegistry },
    onPassedMerge: read => writeFileSync(join(cwd, 'units.json'), read(registryPath)),
  }, 'Rigging');
  const renamed = { checker: installed, baseFiles: { [registryPath]: renamedRegistry } };
  const into = unit => ({
    ...renamed, changes: [`${unit}/record.md`], from: `workshop/${unit}/scene/topic`, to: `rehearsal/${unit}/scene`,
  });
  expectRoute(t, {
    ...into('playhouses/probe'),
    queueFiles: previewRecord('playhouses/probe/record.md', 'proposed fixture'),
  }, 'Casting');
  expectRefusal(t, into('houses/probe'));
  expectRefusal(t, into('patterns/houses'));
  // A registry can't go back, because the pattern of the new name would be dropped.
  expectRefusal(t, { ...renamed, from: 'rigging/routes', to: 'main', changes: [], headFiles: { [registryPath]: currentRegistry } },
    /drops historical evidence pattern/);
});

for (const [label, proposed] of [
  ['both names', editRenamed(next => { next.collections.houses = 1; })],
  ['neither name', editRenamed(next => { delete next.collections.playhouses; })],
  ['a deeper Playhouse', editRenamed(next => { next.collections.playhouses = 2; })],
  ['the new pattern before the new name', withRegistry(next => { next.historicalEvidence.push('playhouses/*/rehearsals/**'); })],
  ['the new name without the pattern of its authorizations', editRenamed(next => {
    next.historicalEvidence = next.historicalEvidence.filter(pattern => !pattern.startsWith('playhouses/'));
  })],
  ['a pattern of an unknown collection', editRenamed(next => { next.historicalEvidence.push('festivals/*/rehearsals/**'); })],
]) {
  test(`RC-5 refuses a registry with ${label}`, t => expectRefusal(t, {
    ...riggingRegistry, headFiles: { [registryPath]: proposed },
  }, /Invalid proposed delivery\/units\.json/));
}

const companyRegistry = editRenamed(next => {
  next.collections.company = 0;
  next.historicalEvidence.push('company/commissions/*/authorizations/**');
});
const editCompany = edit => {
  const next = JSON.parse(companyRegistry);
  edit(next);
  return JSON.stringify(next);
};

test('RC-5 accepts the standing Company as one unit, once the rename has landed', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-registry-company-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const installed = join(cwd, 'check.mjs');
  copyFileSync(installedChecker, installed);
  writeFileSync(join(cwd, 'units.json'), renamedRegistry);
  const cast = {
    from: 'workshop/company/standing/initial', to: 'rehearsal/company/standing',
    changes: ['company/critic.md', 'company/company.svg'],
    registrations: {
      'delivery/commissions/company-standing.json': '{"rehearsal":"rehearsal/company/standing","unit":"company","issue":217}',
    },
  };
  expectRefusal(t, { ...cast, checker: installed, baseFiles: { [registryPath]: renamedRegistry } }, /eligible unit|No delivery route owns/);
  expectRoute(t, {
    ...riggingRegistry, checker: installed, baseFiles: { [registryPath]: renamedRegistry },
    headFiles: { [registryPath]: companyRegistry },
    onPassedMerge: read => writeFileSync(join(cwd, 'units.json'), read(registryPath)),
  }, 'Rigging');
  const landed = { checker: installed, baseFiles: { [registryPath]: companyRegistry } };
  expectRoute(t, {
    ...landed, ...cast,
    queueFiles: previewRecord('company/critic.md', 'proposed fixture'),
  }, 'Casting');
  expectRefusal(t, { ...landed, ...cast, changes: ['company/critic.md', 'plays/probe/play.md'] }, /outside the registered unit company/);
  expectRefusal(t, { ...landed, ...cast, changes: ['plays/company/play.md'] }, /outside the registered unit|No delivery route owns/);
  expectRefusal(t, { ...landed, ...riggingRegistry, baseFiles: landed.baseFiles, headFiles: { [registryPath]: renamedRegistry } },
    /drops historical evidence pattern/);
});

for (const [label, proposed] of [
  ['a deeper Company', editCompany(next => { next.collections.company = 1; })],
  ['the Company without the pattern of its authorizations', editCompany(next => { next.historicalEvidence.pop(); })],
  ['the pattern of the Company without the Company', editCompany(next => { delete next.collections.company; })],
  ['the Company before the rename', withRegistry(next => {
    next.collections.company = 0;
    next.historicalEvidence.push('company/commissions/*/authorizations/**');
  })],
]) {
  test(`RC-5 refuses a registry with ${label}`, t => expectRefusal(t, {
    ...riggingRegistry, headFiles: { [registryPath]: proposed },
  }, /Invalid proposed delivery\/units\.json/));
}

const studyFile = 'playmaking/evidence/study/x';
const studyEdit = {
  from: 'workshop/playmaking/evidence/study/scene/topic', to: 'rehearsal/playmaking/evidence/study/scene',
  existing: [studyFile], changes: [studyFile],
};
test('RC-2 2a refuses an edit covered by current historical evidence', t =>
  expectRefusal(t, studyEdit, /Preservation rules protect/));

for (const [label, narrower] of [['drops', []], ['narrows', ['playmaking/evidence/study/**']]]) {
  test(`RC-2 2b refuses a registry that ${label} a base pattern`, t => expectRefusal(t, {
    ...riggingRegistry,
    headFiles: { [registryPath]: withRegistry(next => { next.historicalEvidence.splice(0, 1, ...narrower); }) },
  }, /drops historical evidence pattern "playmaking\/evidence\/\*\*"/));
}

test('RC-2 2c a landed addition keeps protecting files under the retained base pattern', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-registry-protections-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const installed = join(cwd, 'check.mjs');
  copyFileSync(installedChecker, installed);
  expectRoute(t, {
    ...riggingRegistry,
    headFiles: { [registryPath]: withRegistry(next => next.historicalEvidence.push('houses/globe/evidence/**')) },
    onPassedMerge: read => writeFileSync(join(cwd, 'units.json'), read(registryPath)),
  }, 'Rigging');
  expectRefusal(t, {
    ...studyEdit, checker: installed, baseFiles: { [registryPath]: readFileSync(join(cwd, 'units.json'), 'utf8') },
  }, /Preservation rules protect/);
});

const firstDigestLine = digestLine.trimEnd();
const secondDigestLine = secondLine.trimEnd();
for (const [label, malformed, replacement] of [
  ['3a one separator space', `${digestLine}${secondDigestLine.replace('  ', ' ')}\n`, validDigest],
  ['3b a leading space', `${digestLine} ${secondLine}`, validDigest],
  ['3c BSD format', `${digestLine}SHA256 (take2.txt) = ${'a'.repeat(64)}\n`, validDigest],
  ['3d CR-only line endings', `${firstDigestLine}\r${secondDigestLine}\r`, {}],
  ['mixed text and binary', `${digestLine}\0binary`, {}],
  ['UTF-16 with leading malformed text', Buffer.from(`invalid\n${digestLine}`, 'utf16le'), {}],
]) {
  test(`RC-3 refuses repair with ${label}`, t => expectRefusal(t, {
    ...bomRepair, baseIndexFiles: { [alphaDigest]: malformed }, headIndexFiles: replacement,
  }, /unrecognized digest line/));
}

test('RC-3 permits standalone removal of a wholly binary digest', t => expectRoute(t, {
  ...digestOnly, baseIndexFiles: { [alphaDigest]: Buffer.from([0, 255, 0, 128, 0]) },
}, 'Casting'));

test('RC-3 3e permits edits to files never listed in the digest', t => expectRoute(t, {
  ...casting, baseFiles: twoRecords, baseIndexFiles: validDigest, headIndexFiles: validDigest,
  changes: [secondRecord],
}, 'Casting'));

const damagedCrossUnit = {
  ...digestOnly, baseFiles: { ...twoRecords, [beta]: 'other unit' },
  baseIndexFiles: { [alphaDigest]: `\ufeff${digestLine}${crossUnitDigest[alphaDigest]}` },
};
test('RC-4 4a repairs a damaged digest by retaining only its in-unit entry', t => expectRoute(t, {
  ...damagedCrossUnit, headIndexFiles: validDigest,
}, 'Casting'));
test('RC-4 4b refuses a repair that retains an out-of-unit entry', t => expectRefusal(t, {
  ...damagedCrossUnit, headIndexFiles: { [alphaDigest]: digestLine + crossUnitDigest[alphaDigest] },
}, /outside plays\/alpha\//));
test('RC-4 4c refuses an unrelated edit in a unit with a damaged digest', t => expectRefusal(t, {
  ...damagedCrossUnit, changes: [secondRecord], headIndexFiles: damagedCrossUnit.baseIndexFiles,
}, baseDigestUnreadable));

for (const [label, edit] of [
  ['deeper plays', next => { next.collections.plays = 2; }],
  ['shallower performances', next => { next.collections.performances = 1; }],
  ['an extra Playmaking group', next => { next.collections.playmaking.opera = 0; }],
  ['an extra top-level key', next => { next.owners = {}; }],
  ['no evidence patterns', next => { next.historicalEvidence = []; }],
]) {
  test(`RC registry refuses ${label}`, t => expectRefusal(t, {
    ...riggingRegistry, headFiles: { [registryPath]: withRegistry(edit) },
  }, /Invalid proposed delivery\/units\.json/));
}

for (const [label, fixture] of [
  ['deletion', { removed: [registryPath] }],
  ['a symlink', { headModes: { [registryPath]: '120000' } }],
  ['a directory', { removed: [registryPath], headFiles: { [`${registryPath}/x`]: 'x' } }],
]) {
  test(`RC registry refuses replacement with ${label}`, t => expectRefusal(t, {
    ...riggingRegistry, ...fixture,
  }, /Invalid proposed delivery\/units\.json.*regular file/));
}

for (const [label, content, replacement] of [
  ['Latin-1 with a BOM', Buffer.from(`\xef\xbb\xbf${digestLine}${secondLine}`, 'latin1'), validDigest],
  ['mixed UTF-8 and Latin-1', Buffer.concat([
    Buffer.from(digestLine.replace('take1.txt', '\u00e9')), Buffer.from(secondLine.replace('take2.txt', '\u00e8'), 'latin1'),
  ]), validDigest],
  ['16 MiB', (digestLine + secondLine).padEnd(16 * 1024 * 1024, '\n'), validDigest],
  ['16 MiB plus one byte', (digestLine + secondLine).padEnd(16 * 1024 * 1024 + 1, '\n'), {}],
  ['UTF-16 with no BOM', Buffer.from(digestLine + secondLine, 'utf16le'), validDigest],
]) {
  test(`RC recovery refuses to discard protected entries from ${label}`, t => expectRefusal(t, {
    ...bomRepair, baseIndexFiles: { [alphaDigest]: content }, headIndexFiles: replacement,
  }, /drops|missing or non-regular file|exceeds 16 MiB/));
}

// company/152: what only Tech Table still caught. The two cases as they stood: an authorization's definition pin that
// named the commit from before a cherry-pick (#710), and a brief that stated a hash for its source (#649).
const repository = 'Kai-Hacks-AI/KHAI-PLAYS';
const authorization = pin => `---
title: Authorization of the Director's first session, Bare
type: run-authorization
id: auth-001
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "${pin}"
evidence_pins:
  promptbook_sha256: null
  harness_commit: "9932639fafa53c3f3cf050087d5fe85a30b7f27d"
sessions:
  - id: B1
    role: reading
    message:
      - path: plays/alpha/fixture.txt
        sha256: "${createHash('sha256').update('proposed fixture').digest('hex')}"
---

# Authorization of the Director's first session, Bare
`;
const authorizationPath = 'plays/alpha/commissions/try/authorizations/auth-001.md';
const statedCase = (headFiles, extra = {}) => ({ from: 'workshop/any/scope/change', to: 'rehearsal/plays/alpha/scene', headFiles, repository, ...extra });

test('a definition pin from before a cherry-pick is refused: the runner would refuse it too (#710)', t => {
  const result = run(t, statedCase({ [authorizationPath]: authorization('{{side}}') }));
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /auth-001\.md pins [0-9a-f]{40}, which isn't in what this pull request lands\..*cherry-pick/s);
});

test('a pin of a commit this repository never had is refused, and one the head contains passes', t => {
  const missing = run(t, statedCase({ [authorizationPath]: authorization('4279b03ba3136f0f02755a20dcfa523557007acc') }));
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /pins 4279b03ba3136f0f02755a20dcfa523557007acc, which isn't in what this pull request lands/);
  const pinned = authorization('{{base}}').replace(/sha256: "[0-9a-f]{64}"/, `sha256: "${createHash('sha256').update('accepted fixture').digest('hex')}"`);
  const contained = run(t, statedCase({ [authorizationPath]: pinned }, { existing: [alpha] }));
  assert.equal(contained.status, 0, contained.stderr);
  assert.equal(contained.stdout.trim().split('\n').at(-1), 'Delivery route passed: Casting.');
});

test('a hash stated beside a path must match that file as it lands; a path that is no file there is named, not judged', t => {
  const wrong = authorization('{{base}}').replace(/definition_pin:\n  repo: .*\n  commit: .*\n/, '').replace(/sha256: "[0-9a-f]{64}"/, `sha256: "${'3e8792e2'.padEnd(64, '0')}"`);
  const result = run(t, statedCase({ [authorizationPath]: wrong }));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /auth-001\.md states 3e8792e20+ for plays\/alpha\/fixture\.txt, and the file that lands has [0-9a-f]{64}\./);
  const gone = authorization('{{base}}').replace(/definition_pin:\n  repo: .*\n  commit: .*\n/, '').replace('path: plays/alpha/fixture.txt', 'path: plays/alpha/not-there.txt');
  const elsewhere = run(t, statedCase({ [authorizationPath]: gone }));
  assert.equal(elsewhere.status, 0, elsewhere.stderr);
  assert.match(elsewhere.stdout, /couldn't look: .*states the hash of plays\/alpha\/not-there\.txt, which is no file of this repository in what this pull request lands/);
});

test('in a file with a pin, a hash is of the file as pinned, not as it lands: an older authorization stays true', t => {
  // The pinned version of the fixture was 'accepted fixture'; the head changes it to 'proposed fixture'.
  const old = createHash('sha256').update('accepted fixture').digest('hex');
  const atPin = authorization('{{base}}').replace(/sha256: "[0-9a-f]{64}"/, `sha256: "${old}"`);
  const result = run(t, statedCase({ [authorizationPath]: atPin }, { existing: [alpha] }));
  assert.equal(result.status, 0, result.stderr);
  const asLanded = run(t, statedCase({ [authorizationPath]: authorization('{{base}}') }, { existing: [alpha] }));
  assert.equal(asLanded.status, 1);
  assert.match(asLanded.stderr, /states [0-9a-f]{64} for plays\/alpha\/fixture\.txt, and the file at [0-9a-f]{40} has/);
});

test('a hash of a scan on the web can\'t be looked at here, and the check says so instead of passing it in silence (#649)', t => {
  const brief = `---
title: Operator brief
tale_source:
  scan: "https://www.kb.dk/e-mat/dod/130014824392.pdf"
  sha256: "3e8792e22eb72ebb4c6ab08dbbadc708040d8938049443ab3fbf63df8458dbad"
  pages: "42–44, PDF pages 59 to 61, page 42 cut above the title"
---

# Operator brief
`;
  const result = run(t, statedCase({ 'plays/alpha/commissions/brief/operator-brief.md': brief }));
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Delivery check couldn't look: plays\/alpha\/commissions\/brief\/operator-brief\.md states sha256 3e8792e22eb7… for "https:\/\/www\.kb\.dk\/e-mat\/dod\/130014824392\.pdf" that is no file of this repository\./);
});

test('a pin of another repository, or where the repository isn\'t known, is named as not looked at', t => {
  const other = run(t, statedCase({ [authorizationPath]: authorization('{{side}}').replace('repo: Kai-Hacks-AI/KHAI-PLAYS', 'repo: someone/else') }));
  assert.equal(other.status, 0, other.stderr);
  assert.match(other.stdout, /couldn't look: .*pins [0-9a-f]{40} of another repository, someone\/else/);
  const unknown = run(t, statedCase({ [authorizationPath]: authorization('{{side}}') }, { repository: undefined }));
  assert.equal(unknown.status, 0, unknown.stderr);
  assert.match(unknown.stdout, /couldn't look: .*the repository isn't known here/);
});

test('the mappings of a front matter are read with their neighbours, list items each on their own', () => {
  const found = statedMappings('a: 1\nb:\n  repo: x\n  commit: "y"\nlist:\n  - path: p1\n    sha256: h1\n  - path: p2\n    sha256: \'h2\'\nc: z # note\n');
  assert.deepEqual(found.map(({ keys }) => keys), [{ a: '1', b: '', list: '', c: 'z' }, { repo: 'x', commit: 'y' }, { path: 'p1', sha256: 'h1' }, { path: 'p2', sha256: 'h2' }]);
});

// company/188 Request 1: Casting preview gate for Company and Playhouse texts.
const liveCheckerDir = mkdtempSync(join(tmpdir(), 'delivery-live-preview-'));
copyFileSync(liveChecker, join(liveCheckerDir, 'check.mjs'));
copyFileSync(fileURLToPath(new URL('./units.json', import.meta.url)), join(liveCheckerDir, 'units.json'));
process.on('exit', () => rmSync(liveCheckerDir, { force: true, recursive: true }));
const livePinnedChecker = join(liveCheckerDir, 'check.mjs');

const previewCase = (unit, path, content, extra = {}) => {
  const area = unit.replaceAll('/', '-');
  const rehearsal = `rehearsal/${area}/preview`;
  return {
    checker: livePinnedChecker,
    from: `workshop/${area}/preview/change`,
    to: rehearsal,
    registrations: {
      'delivery/commissions/preview-test.json': JSON.stringify({ rehearsal, unit, issue: 188 }),
    },
    headFiles: { [path]: content },
    changes: [],
    ...extra,
  };
};

for (const [label, unit, path] of [
  ['Company text', 'company', 'company/critic.md'],
  ['Playhouse text', 'playhouses/probe', 'playhouses/probe/playhouse.md'],
]) {
  const text = '# Position\n\nPlayed words.\n';

  test(`company/188 allows a ${label} cleared on origin/queue/commission`, t => {
    expectRoute(t, previewCase(unit, path, text, { queueFiles: previewRecord(path, text) }), 'Casting');
  });

  test(`company/188 allows a ${label} cleared by an arrived record on the default tip`, t => {
    expectRoute(t, previewCase(unit, path, text, { baseFiles: previewRecord(path, text) }), 'Casting');
  });

  test(`company/188 refuses a ${label} never played`, t => {
    const result = runFixture(t, previewCase(unit, path, text));
    assert.equal(result.status, 1, result.stdout);
    const hash = sha256(text);
    assert.match(result.stderr, new RegExp(`Missing valid delivered Preview Panel clearance for ${path.replaceAll('/', '\\/')} \\(SHA-256 ${hash}\\)`));
    assert.match(result.stderr, /Preview Panel/);
    assert.match(result.stderr, /Re-run failed jobs/);
    assert.match(result.stderr, /gh run rerun --failed/);
    assert.match(result.stderr, /gh run rerun <run-id>/);
  });

  test(`company/188 refuses a ${label} changed after playing`, t => {
    const changed = '# Position\n\nPlayed word.\n';
    const result = runFixture(t, previewCase(unit, path, changed, { queueFiles: previewRecord(path, text) }));
    assert.equal(result.status, 1, result.stdout);
    const newHash = sha256(changed);
    assert.match(result.stderr, new RegExp(`Missing valid delivered Preview Panel clearance for ${path.replaceAll('/', '\\/')} \\(SHA-256 ${newHash}\\)`));
    assert.match(result.stderr, new RegExp(`Preview: clear ${path.replaceAll('/', '\\/')} ${newHash}`));
    assert.match(result.stderr, /gh run rerun --failed/);
  });
}

test('company/188 keeps passing when a Workshop branch merges its Rehearsal (Update branch) without changing the text', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-preview-update-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  const path = 'company/critic.md';
  const text = '# Critic\n\nCleared words.\n';
  const rehearsal = 'rehearsal/company/preview';
  git('init', '-q', '--initial-branch=main');
  put('delivery/commissions/preview-test.json', JSON.stringify({ rehearsal, unit: 'company', issue: 188 }));
  git('add', '.');
  git('commit', '-qm', 'base');
  const mainTip = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', mainTip);

  git('switch', '-qc', 'queue-commission', mainTip);
  for (const [k, v] of Object.entries(previewRecord(path, text))) put(k, v);
  git('add', '.');
  git('commit', '-qm', 'preview record');
  git('update-ref', 'refs/remotes/origin/queue/commission', git('rev-parse', 'HEAD'));

  git('switch', '-qc', 'workshop/company/preview/change', mainTip);
  put(path, text);
  git('add', '.');
  git('commit', '-qm', 'cast text');

  git('switch', '-qc', rehearsal, mainTip);
  put('company/other.svg', '<svg/>');
  git('add', '.');
  git('commit', '-qm', 'rehearsal advance');
  const base = git('rev-parse', 'HEAD');

  git('switch', '-q', 'workshop/company/preview/change');
  git('merge', '--no-edit', rehearsal);
  const head = git('rev-parse', 'HEAD');
  const merge = git('commit-tree', 'HEAD^{tree}', '-p', base, '-p', head, '-m', 'test merge');
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify({
    number: 188,
    repository: { default_branch: 'main' },
    pull_request: {
      base: { ref: rehearsal, sha: base, repo: { id: 1 } },
      head: { ref: 'workshop/company/preview/change', sha: head, repo: { id: 1 } },
    },
  }));
  const result = spawnSync(process.execPath, [livePinnedChecker], {
    cwd,
    encoding: 'utf8',
    env: { ...withoutRepository, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Casting.');
});

for (const [label, queueFiles, baseFiles] of [
  ['Impresario commission record', previewRecord('company/critic.md', 'played', { sender: 'Impresario' }), {}],
  ['Writing Wing commission record', previewRecord('company/critic.md', 'played', { sender: 'Writing Wing' }), {}],
  ['letter in company/post', previewRecord('company/critic.md', 'played', { recordPath: 'company/post/impresario/2027-01/01-preview-panel-1.md' }), {}],
  ['invalid step in Preview Panel header', previewRecord('company/critic.md', 'played', { step: 'noted' }), {}],
  ['backticked non-standalone line', previewRecord('company/critic.md', 'played', { line: `\`Preview: clear company/critic.md ${sha256('played')}\`` }), {}],
  ['arrived letter on default tip', undefined, previewRecord('company/critic.md', 'played', { recordPath: 'company/post/impresario/2027-01/01-preview-panel-1.md' })],
  ['incomplete history (3.md alone, missing 1.md and 2.md)', {
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
  }, {}],
  ['incomplete history (1.md and 3.md, missing 2.md claim)', {
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\n\nPlease preview.\n',
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
  }, {}],
  ['invalid history (commissioned for Tech Table)', previewRecord('company/critic.md', 'played', { asked: 'Tech Table' }), {}],
  ['invalid history (forbidden PR reference #123)', previewRecord('company/critic.md', 'played', {
    line: `See #123.\n\nPreview: clear company/critic.md ${sha256('played')}`,
  }), {}],
  ['invalid history (Part of cycle)', {
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\nPart of: company/189\n\nPlease preview.\n',
    'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
    'delivery/items/company/189/1.md': 'Position: Impresario, commissioned | parent | for Preview Panel: hold\nPart of: company/188\n\nParent.\n',
  }, {}],
  ['invalid history (Part of invalid parent)', {
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\nPart of: company/189\n\nPlease preview.\n',
    'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
    'delivery/items/company/189/2.md': 'Position: Preview Panel, claimed | broken | for the record\n\nMissing 1.md.\n',
  }, {}],
  ['invalid history (Part of missing parent)', {
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\nPart of: company/999\n\nPlease preview.\n',
    'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
  }, {}],
  ['non-delivered Preview Panel step (claimed 2.md)', {
    'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\n\nPlease preview.\n',
    'delivery/items/company/188/2.md': `Position: Preview Panel, claimed | preview | for the record\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
    'delivery/items/company/188/3.md': 'Position: Preview Panel, delivered | preview | for Impresario: review\n\nDone without line.\n',
  }, {}],
  ['non-delivered Preview Panel step (commissioned 1.md)', {
    'delivery/items/company/188/1.md': `Position: Preview Panel, commissioned | preview | for Preview Panel: play the text\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
    'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
    'delivery/items/company/188/3.md': 'Position: Preview Panel, delivered | preview | for Impresario: review\n\nDone without line.\n',
  }, {}],
  ['withdrawn commission', previewRecord('company/critic.md', 'played', {
    extraRecords: {
      'delivery/items/company/188/4.md': 'Position: Impresario, withdrawn | preview | for the record\n\nWithdrawn.\n',
    },
  }), {}],
]) {
  test(`company/188 ignores ${label}`, t => {
    const result = runFixture(t, previewCase('company', 'company/critic.md', 'played', { queueFiles, baseFiles }));
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
  });
}

test('company/188 allows a valid closed Preview Panel commission', t => {
  expectRoute(t, previewCase('company', 'company/critic.md', 'played', {
    queueFiles: previewRecord('company/critic.md', 'played', {
      extraRecords: {
        'delivery/items/company/188/4.md': 'Position: Impresario, closed | preview | for the record\n\nClosed.\n',
      },
    }),
  }), 'Casting');
});

test('company/188 ignores an unrelated invalid item elsewhere on queue/commission', t => {
  expectRoute(t, previewCase('company', 'company/critic.md', 'played', {
    queueFiles: previewRecord('company/critic.md', 'played', {
      extraRecords: {
        'delivery/items/company/900/2.md': 'Position: Impresario, claimed | broken #999 | for the record\n\nInvalid elsewhere.\n',
      },
    }),
  }), 'Casting');
});

for (const [label, unit, headFiles, extra] of [
  ['Company commission record', 'company', { 'company/commissions/r1/record.md': 'round\n' }],
  ['Playhouse commission record', 'playhouses/probe', { 'playhouses/probe/commissions/r1/record.md': 'round\n' }],
  ['Company evaluation record', 'company', { 'company/evaluation/r1.md': 'eval\n' }],
  ['Playhouse raw record', 'playhouses/probe', { 'playhouses/probe/raw/r1.md': 'raw\n' }],
  ['Company overview README.md', 'company', { 'company/README.md': '# Company\n' }],
  ['Playhouse door README.md', 'playhouses/probe', { 'playhouses/probe/README.md': '# Probe\n' }],
  ['Playhouse door AGENTS.md', 'playhouses/probe', { 'playhouses/probe/AGENTS.md': '# Probe\n' }],
  ['Playhouse Company overview README.md', 'playhouses/probe', { 'playhouses/probe/company/README.md': '# House Company\n' }],
  ['Playhouse repertoire.md register', 'playhouses/probe', { 'playhouses/probe/repertoire.md': '# Repertoire\n' }],
  ['Playhouse sourcebook.md register', 'playhouses/probe', { 'playhouses/probe/sourcebook.md': '# Sourcebook\n' }],
  ['Company non-markdown asset', 'company', { 'company/chart.svg': '<svg/>\n' }],
  ['deletion of a Company text', 'company', {}, { baseFiles: { 'company/old.md': 'old\n' }, removed: ['company/old.md'] }],
  ['Skill Casting', 'playmaking/opera/skills/voice', { 'playmaking/opera/skills/voice/SKILL.md': '# Voice\n' }],
]) {
  test(`company/188 does not require Preview Panel clearance for ${label}`, t => {
    expectRoute(t, previewCase(unit, 'unused', 'unused', { headFiles, ...extra }), 'Casting');
  });
}

for (const [label, unit, path] of [
  ['Playhouse Persona', 'playhouses/probe', 'playhouses/probe/personas/role.md'],
  ['Playhouse Company object', 'playhouses/probe', 'playhouses/probe/company/process/object.md'],
  ['company/repertoire.md', 'company', 'company/repertoire.md'],
]) {
  test(`company/188 still requires Preview Panel clearance for ${label}`, t => {
    const text = '# Played\n\nNeeds preview.\n';
    const result = runFixture(t, previewCase(unit, path, text));
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, new RegExp(`Missing valid delivered Preview Panel clearance for ${path.replaceAll('/', '\\/')} \\(SHA-256 ${sha256(text)}\\)`));
  });
}

test('company/188 does not require Preview Panel clearance for Sync or Closing Casting', t => {
  const rehearsal = 'rehearsal/company/preview';
  const regPath = 'delivery/commissions/preview-test.json';
  const reg = JSON.stringify({ rehearsal, unit: 'company', issue: 188 });
  expectRoute(t, {
    checker: livePinnedChecker,
    from: 'workshop/company/preview',
    to: rehearsal,
    syncTopic: true,
    incomingFiles: { 'README.md': 'updated default\n' },
    registrations: { [regPath]: reg },
    baseFiles: { 'company/critic.md': 'unpreviewed\n' },
    changes: [],
  }, 'Sync');

  const cwd = mkdtempSync(join(tmpdir(), 'plays-preview-close-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  const put = (path, text) => {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  };
  git('init', '-q', '--initial-branch=main');
  put(regPath, reg);
  git('add', '.');
  git('commit', '-qm', 'main');
  const mainTip = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', mainTip);

  git('switch', '-qc', rehearsal, mainTip);
  put('company/critic.md', 'unpreviewed\n');
  git('add', '.');
  git('commit', '-qm', 'rehearsal work');
  const base = git('rev-parse', 'HEAD');

  git('switch', '-qc', 'workshop/company/preview/close', base);
  put(regPath, reg.replace(/}$/, ',"spent":true}'));
  git('add', '.');
  git('commit', '-qm', 'close');
  const head = git('rev-parse', 'HEAD');
  const merge = git('commit-tree', 'HEAD^{tree}', '-p', base, '-p', head, '-m', 'test merge');
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify({
    number: 188,
    repository: { default_branch: 'main' },
    pull_request: {
      base: { ref: rehearsal, sha: base, repo: { id: 1 } },
      head: { ref: 'workshop/company/preview/close', sha: head, repo: { id: 1 } },
    },
  }));
  const result = spawnSync(process.execPath, [livePinnedChecker], {
    cwd,
    encoding: 'utf8',
    env: { ...withoutRepository, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Closing Casting.');
});

test('company/188 enforces Preview Panel clearance on Hotfix Casting of a Company text', t => {
  const result = runFixture(t, previewCase('company', 'company/critic.md', 'hotfix text', {
    from: 'hotfix/company/repair',
    baseFiles: { 'company/critic.md': 'old text' },
  }));
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
});

function runQueueModeCase(t, queueEntries, { path = 'company/critic.md', text = 'played' } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-preview-mode-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  const put = (filePath, content) => {
    const file = join(cwd, filePath);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  };
  const rehearsal = 'rehearsal/company/preview';
  git('init', '-q', '--initial-branch=main');
  put('delivery/commissions/preview-test.json', JSON.stringify({ rehearsal, unit: 'company', issue: 188 }));
  git('add', '.');
  git('commit', '-qm', 'main');
  const mainTip = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', mainTip);

  git('switch', '-qc', 'queue-commission', mainTip);
  for (const [entryPath, value] of Object.entries(queueEntries)) {
    const mode = typeof value === 'string' ? '100644' : value.mode;
    const oid = typeof value === 'string' || !value.oid
      ? execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd, encoding: 'utf8', input: typeof value === 'string' ? value : value.text }).trim()
      : value.oid;
    git('update-index', '--add', '--cacheinfo', mode, oid, entryPath);
  }
  git('commit', '-qm', 'queue records');
  git('update-ref', 'refs/remotes/origin/queue/commission', git('rev-parse', 'HEAD'));

  git('switch', '-qc', 'workshop/company/preview/change', mainTip);
  put(path, text);
  git('add', '.');
  git('commit', '-qm', 'cast text');
  const head = git('rev-parse', 'HEAD');
  const merge = git('commit-tree', 'HEAD^{tree}', '-p', mainTip, '-p', head, '-m', 'test merge');
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify({
    number: 188,
    repository: { default_branch: 'main' },
    pull_request: {
      base: { ref: rehearsal, sha: mainTip, repo: { id: 1 } },
      head: { ref: 'workshop/company/preview/change', sha: head, repo: { id: 1 } },
    },
  }));
  return spawnSync(process.execPath, [livePinnedChecker], {
    cwd,
    encoding: 'utf8',
    env: { ...withoutRepository, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge },
  });
}

test('company/188 refuses an executable (100755) delivered Preview Panel record', t => {
  const records = previewRecord('company/critic.md', 'played');
  const result = runQueueModeCase(t, {
    ...records,
    'delivery/items/company/188/3.md': { mode: '100755', text: records['delivery/items/company/188/3.md'] },
  });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
});

test('company/188 refuses a history with a trailing symlink (120000) record', t => {
  const result = runQueueModeCase(t, {
    ...previewRecord('company/critic.md', 'played'),
    'delivery/items/company/188/4.md': { mode: '120000', text: '3.md' },
  });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
});

for (const [label, parentEntries] of [
  ['executable (100755) 1.md', {
    'delivery/items/company/189/1.md': { mode: '100755', text: 'Position: Impresario, commissioned | parent | for Preview Panel: hold\n\nParent.\n' },
  }],
  ['symlink (120000) 2.md', {
    'delivery/items/company/189/1.md': 'Position: Impresario, commissioned | parent | for Preview Panel: hold\n\nParent.\n',
    'delivery/items/company/189/2.md': { mode: '120000', text: '1.md' },
  }],
]) {
  test(`company/188 refuses a Part of child whose parent has a ${label}`, t => {
    const result = runQueueModeCase(t, {
      'delivery/items/company/188/1.md': 'Position: Impresario, commissioned | preview | for Preview Panel: play the text\nPart of: company/189\n\nPlease preview.\n',
      'delivery/items/company/188/2.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed.\n',
      'delivery/items/company/188/3.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256('played')}\n`,
      ...parentEntries,
    });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
  });
}

for (const [label, unrelatedEntry] of [
  ['executable (100755)', { mode: '100755', text: 'Position: Impresario, commissioned | unrelated | for the record\n\nOther.\n' }],
  ['symlink (120000)', { mode: '120000', text: 'target.md' }],
  ['gitlink (160000)', { mode: '160000', oid: '0123456789abcdef0123456789abcdef01234567' }],
]) {
  test(`company/188 isolates an unrelated item with a ${label} record on queue/commission`, t => {
    const result = runQueueModeCase(t, {
      ...previewRecord('company/critic.md', 'played'),
      'delivery/items/company/900/1.md': unrelatedEntry,
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Casting.');
  });
}

// company/188 + 01-impresario-5: latest standing decides; returned clears nothing; only the last delivery counts; closed keeps it.
for (const [label, extraRecords] of [
  ['returned item', {
    'delivery/items/company/188/4.md': 'Position: Impresario, returned | preview | for Preview Panel: look again\n\nReturned.\n',
  }],
  ['returned then released item', {
    'delivery/items/company/188/4.md': 'Position: Impresario, returned | preview | for Preview Panel: look again\n\nReturned.\n',
    'delivery/items/company/188/5.md': 'Position: Preview Panel, released | preview | for the record\n\nReleased.\n',
  }],
  ['returned then released then re-claimed item', {
    'delivery/items/company/188/4.md': 'Position: Impresario, returned | preview | for Preview Panel: look again\n\nReturned.\n',
    'delivery/items/company/188/5.md': 'Position: Preview Panel, released | preview | for the record\n\nReleased.\n',
    'delivery/items/company/188/6.md': 'Position: Preview Panel, claimed | preview | for the record\n\nClaimed again.\n',
  }],
  ['second delivery without clearance line', {
    'delivery/items/company/188/4.md': 'Position: Impresario, returned | preview | for Preview Panel: look again\n\nReturned.\n',
    'delivery/items/company/188/5.md': 'Position: Preview Panel, delivered | preview | for Impresario: review\n\nDelivered again without line.\n',
  }],
]) {
  test(`company/188 refuses clearance from a ${label}`, t => {
    const result = runFixture(t, previewCase('company', 'company/critic.md', 'played', {
      queueFiles: previewRecord('company/critic.md', 'played', { extraRecords }),
    }));
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /Missing valid delivered Preview Panel clearance for company\/critic\.md/);
  });
}

test('company/188 uses only the last delivery after a return (delivered and closed)', t => {
  const oldText = 'played first';
  const newText = 'played second';
  const redelivered = previewRecord('company/critic.md', oldText, {
    extraRecords: {
      'delivery/items/company/188/4.md': 'Position: Impresario, returned | preview | for Preview Panel: look again\n\nReturned.\n',
      'delivery/items/company/188/5.md': `Position: Preview Panel, delivered | preview | for Impresario: review\n\nPreview: clear company/critic.md ${sha256(newText)}\n`,
    },
  });
  expectRoute(t, previewCase('company', 'company/critic.md', newText, { queueFiles: redelivered }), 'Casting');
  const stale = runFixture(t, previewCase('company', 'company/critic.md', oldText, { queueFiles: redelivered }));
  assert.equal(stale.status, 1, stale.stdout);
  assert.match(stale.stderr, new RegExp(`Missing valid delivered Preview Panel clearance for company\\/critic\\.md \\(SHA-256 ${sha256(oldText)}\\)`));

  const closedAfterRedelivery = {
    ...redelivered,
    'delivery/items/company/188/6.md': 'Position: Impresario, closed | preview | for the record\n\nClosed.\n',
  };
  expectRoute(t, previewCase('company', 'company/critic.md', newText, { queueFiles: closedAfterRedelivery }), 'Casting');
  const staleClosed = runFixture(t, previewCase('company', 'company/critic.md', oldText, { queueFiles: closedAfterRedelivery }));
  assert.equal(staleClosed.status, 1, staleClosed.stdout);
  assert.match(staleClosed.stderr, new RegExp(`Missing valid delivered Preview Panel clearance for company\\/critic\\.md \\(SHA-256 ${sha256(oldText)}\\)`));
});

// company/188 Request 2: Opening Generalprobe and Critic final-review check.
function runOpeningCase(t, { unit = 'company', files = {}, number = 188, draft = false, standingSkill = false } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-opening-gate-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, env: fixtureEnv, encoding: 'utf8' }).trim();
  const put = (filePath, content) => {
    const file = join(cwd, filePath);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  };
  const area = unit.replaceAll('/', '-');
  const rehearsal = `rehearsal/${area}/open`;
  const regPath = 'delivery/commissions/open-test.json';
  const reg = JSON.stringify({ rehearsal, unit, issue: 188 });
  git('init', '-q', '--initial-branch=main');
  put(regPath, reg);
  git('add', '.');
  git('commit', '-qm', 'main');
  const mainTip = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', mainTip);

  git('switch', '-qc', rehearsal, mainTip);
  if (!standingSkill) {
    const regOid = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd, encoding: 'utf8', input: reg.replace(/}$/, ',"spent":true}') }).trim();
    git('update-index', '--add', '--cacheinfo', '100644', regOid, regPath);
  }
  for (const [entryPath, value] of Object.entries(files)) {
    const mode = typeof value === 'string' ? '100644' : value.mode;
    const text = typeof value === 'string' ? value : value.text;
    const oid = execFileSync('git', ['hash-object', '-w', '--stdin'], { cwd, encoding: 'utf8', input: text }).trim();
    git('update-index', '--add', '--cacheinfo', mode, oid, entryPath);
  }
  git('commit', '-qm', 'rehearsal opening');
  const head = git('rev-parse', 'HEAD');
  const merge = git('commit-tree', 'HEAD^{tree}', '-p', mainTip, '-p', head, '-m', 'test merge');
  const eventPath = join(cwd, 'event.json');
  writeFileSync(eventPath, JSON.stringify({
    number,
    repository: { default_branch: 'main' },
    pull_request: {
      draft,
      base: { ref: 'main', sha: mainTip, repo: { id: 1 } },
      head: { ref: rehearsal, sha: head, repo: { id: 1 } },
    },
  }));
  return spawnSync(process.execPath, [livePinnedChecker], {
    cwd,
    encoding: 'utf8',
    env: { ...withoutRepository, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge },
  });
}

const gpRecord = (entries, { ending = 'It answered.', extra = '' } = {}) => [
  '# Record of the reading under auth-001',
  '',
  ending,
  extra,
  '| File | SHA-256 |',
  '| --- | --- |',
  ...entries.map(([path, text]) => `| \`${path}\` | \`${sha256(text)}\` |`),
  '',
].join('\n');

const reviewRecord = (entries, { pull = 188, textComment = 201, stageComment = 202, kinds = ['text', 'stage'] } = {}) => [
  '# Final review',
  '',
  ...entries.flatMap(([path, text]) =>
    kinds.map(kind => `Final review: ${kind} ${path} ${sha256(text)} pull ${pull} comment ${kind === 'text' ? textComment : stageComment}`)),
  '',
].join('\n');

test('company/188 Request 2 allows a Company Position Opening with valid Generalprobe and final-review records', t => {
  const path = 'company/director.md';
  const text = '# Director\n\nPlayed words.\n';
  const result = runOpeningCase(t, {
    unit: 'company',
    files: {
      [path]: text,
      'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([[path, text]]),
      'company/commissions/r1/final-review-record.md': reviewRecord([[path, text]]),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

test('company/188 Request 2 allows a multi-text Playhouse Opening without Preview Panel records using one Generalprobe and one judgement pair', t => {
  const unit = 'playhouses/probe';
  const texts = [
    [`${unit}/playhouse.md`, '# Probe Playhouse\n'],
    [`${unit}/company/author.md`, '# Author\n'],
    [`${unit}/personas/role.md`, '# Persona\n'],
  ];
  const result = runOpeningCase(t, {
    unit,
    files: {
      ...Object.fromEntries(texts),
      [`${unit}/company/README.md`]: '# House Company\n',
      [`${unit}/commissions/r1/authorizations/auth-010-record.md`]: gpRecord(texts),
      [`${unit}/commissions/r1/final-review-record.md`]: reviewRecord(texts, { textComment: 501, stageComment: 502 }),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

test('company/188 Request 2 accepts a reserve playing record and our opening text binding', t => {
  const path = 'company/director.md';
  const text = '# Director\n\nReserve play.\n';
  const reserve = [
    '# Record of the reserve play under auth-002',
    '',
    'This is the reserve. The first attempt timed out. It was played to the end.',
    '',
    `The program read our opening text \`${path}\`, SHA-256 \`${sha256(text)}\`.`,
    '',
  ].join('\n');
  const result = runOpeningCase(t, {
    unit: 'company',
    files: {
      [path]: text,
      'company/commissions/r1/authorizations/auth-002-record-reserve.md': reserve,
      'company/commissions/r1/final-review-record-house.md': reviewRecord([[path, text]]),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

for (const [label, files, pattern, opts] of [
  ['text changed after Generalprobe and final review', {
    'company/director.md': '# Director\n\nChanged word.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nOriginal word.\n']]),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nOriginal word.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['missing Generalprobe record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['failed reading (**This reading doesn\'t count.**)', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']], { extra: "\n**This reading doesn't count.**\n" }),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['failed play (**This play doesn\'t count.**)', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']], { ending: 'It was played to the end.', extra: "\n**This play doesn't count.**\n" }),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['missing final-review record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing valid Critic final-review record/],
  ['missing stage judgement line', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']], { kinds: ['text'] }),
  }, /Missing valid Critic final-review record/],
  ['missing text judgement line', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']], { kinds: ['stage'] }),
  }, /Missing valid Critic final-review record/],
  ['same comment ID for text and stage', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']], { textComment: 201, stageComment: 201 }),
  }, /Missing valid Critic final-review record/],
  ['wrong Opening PR number (pull 999 on PR 188)', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']], { pull: 999 }),
  }, /Missing valid Critic final-review record/],
  ['executable (100755) Generalprobe record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': { mode: '100755', text: gpRecord([['company/director.md', '# Director\n\nText.\n']]) },
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['symlink (120000) Generalprobe record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': { mode: '120000', text: 'target.md' },
    'company/commissions/r1/final-review-record.md': reviewRecord([['company/director.md', '# Director\n\nText.\n']]),
  }, /Missing counting Generalprobe session record/],
  ['executable (100755) final-review record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': { mode: '100755', text: reviewRecord([['company/director.md', '# Director\n\nText.\n']]) },
  }, /Missing valid Critic final-review record/],
  ['symlink (120000) final-review record', {
    'company/director.md': '# Director\n\nText.\n',
    'company/commissions/r1/authorizations/auth-001-record.md': gpRecord([['company/director.md', '# Director\n\nText.\n']]),
    'company/commissions/r1/final-review-record.md': { mode: '120000', text: 'other.md' },
  }, /Missing valid Critic final-review record/],
  ['draft Opening missing Generalprobe and final review', {
    'company/director.md': '# Director\n\nDraft text.\n',
  }, /Missing counting Generalprobe session record/, { draft: true }],
]) {
  test(`company/188 Request 2 refuses ${label}`, t => {
    const result = runOpeningCase(t, { unit: 'company', files, ...opts });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, pattern);
  });
}

for (const [label, opts] of [
  ['Skill Opening', { unit: 'playmaking/opera/skills/voice', standingSkill: true, files: { 'playmaking/opera/skills/voice/SKILL.md': '# Voice\n' } }],
  ['Playhouse repertoire.md Opening', { unit: 'playhouses/probe', files: { 'playhouses/probe/repertoire.md': '# Repertoire\n' } }],
  ['Playhouse sourcebook.md Opening', { unit: 'playhouses/probe', files: { 'playhouses/probe/sourcebook.md': '# Sourcebook\n' } }],
  ['Playhouse README.md Opening', { unit: 'playhouses/probe', files: { 'playhouses/probe/README.md': '# Probe\n' } }],
  ['Playhouse commissions record Opening', { unit: 'playhouses/probe', files: { 'playhouses/probe/commissions/r1/note.md': '# Note\n' } }],
]) {
  test(`company/188 Request 2 does not block unaffected ${label}`, t => {
    const result = runOpeningCase(t, opts);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
  });
}

const roundPage = sessions => [
  '# Generalprobe round',
  '',
  ...sessions.map(line => line.startsWith('Session:') ? line : `Session: ${line}`),
  '',
].join('\n');

const reviewWithRound = (entries, roundPath, opts = {}) => [
  reviewRecord(entries, opts).trimEnd(),
  ...(roundPath === null ? [] : [`Round: ${roundPath}`]),
  '',
].join('\n');

const houseFixture = (unit = 'playhouses/probe', commission = 'probe-house') => {
  const textPath = `${unit}/playhouse.md`;
  const text = '# Probe Playhouse\n';
  const base = `${unit}/commissions/${commission}`;
  const extra = unit.startsWith('playhouses/') ? { [`${unit}/company/README.md`]: '# House Company\n' } : {};
  return { unit, textPath, text, base, entries: [[textPath, text]], extra };
};

test('company/216 allows a complete round with Round and 3 Session lines', t => {
  const { unit, textPath, text, base, entries, extra } = houseFixture();
  const roundPath = `${base}/round-house-generalprobe.md`;
  const result = runOpeningCase(t, {
    unit,
    files: {
      ...extra,
      [textPath]: text,
      [roundPath]: roundPage([
        'auth-013 two-visitors',
        'auth-014 house-first-visitor',
        'auth-015 house-second-visitor',
      ]),
      [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
      [`${base}/authorizations/auth-014-record.md`]: gpRecord(entries),
      [`${base}/authorizations/auth-015-record.md`]: gpRecord(entries),
      [`${base}/final-review-record.md`]: reviewWithRound(entries, roundPath),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

for (const [label, sessions] of [
  ['2 sessions', ['auth-001 first', 'auth-002 second']],
  ['4 sessions', ['auth-001 one', 'auth-002 two', 'auth-003 three', 'auth-004 four']],
]) {
  test(`company/216 accepts arbitrary session counts (${label})`, t => {
    const { unit, textPath, text, base, entries, extra } = houseFixture();
    const roundPath = `${base}/round-custom.md`;
    const authFiles = Object.fromEntries(sessions.map(s => {
      const id = s.split(' ')[0];
      return [`${base}/authorizations/${id}-record.md`, gpRecord(entries)];
    }));
    const result = runOpeningCase(t, {
      unit,
      files: {
        ...extra,
        [textPath]: text,
        [roundPath]: roundPage(sessions),
        ...authFiles,
        [`${base}/final-review-record.md`]: reviewWithRound(entries, roundPath),
      },
    });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
  });
}

test('company/216 accepts a reserve record for a session when the primary record is invalidated or absent', t => {
  const { unit, textPath, text, base, entries, extra } = houseFixture();
  const roundPath = `${base}/round-house-generalprobe.md`;
  const reserve = [
    '# Record of the reserve play under auth-014',
    '',
    'This is the reserve. First attempt timed out. It was played to the end.',
    '',
  ].join('\n');
  const result = runOpeningCase(t, {
    unit,
    files: {
      ...extra,
      [textPath]: text,
      [roundPath]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor', 'auth-015 house-second-visitor']),
      [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
      [`${base}/authorizations/auth-014-record.md`]: gpRecord(entries, { extra: "\n**This play doesn't count.**\n" }),
      [`${base}/authorizations/auth-014-record-reserve.md`]: reserve,
      [`${base}/authorizations/auth-015-record-reserve.md`]: reserve.replace('auth-014', 'auth-015'),
      [`${base}/final-review-record.md`]: reviewWithRound(entries, roundPath),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

test('company/216 Grimm-shaped two-round folder passes when Round names the second round page', t => {
  const { unit, textPath, text, base, entries, extra } = houseFixture('playhouses/grimm', 'playhouses-grimm');
  const stoppedRound = `${base}/round-house-generalprobe.md`;
  const liveRound = `${base}/round-house-2-generalprobe.md`;
  const result = runOpeningCase(t, {
    unit,
    files: {
      ...extra,
      [textPath]: text,
      [stoppedRound]: roundPage(['auth-010 two-visitors', 'auth-011 house-first-visitor', 'auth-012 house-second-visitor'])
        + '\n## Stopped after the first session, by the Owner\'s word\n',
      [`${base}/authorizations/auth-010-record.md`]: gpRecord(entries),
      [liveRound]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor', 'auth-015 house-second-visitor']),
      [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
      [`${base}/authorizations/auth-014-record.md`]: gpRecord(entries),
      [`${base}/authorizations/auth-015-record.md`]: gpRecord(entries),
      [`${base}/final-review-record.md`]: reviewWithRound(entries, liveRound),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

test('company/216 keeps older round pages without Session lines and without Round line passing as today', t => {
  const { unit, textPath, text, base, entries } = houseFixture('company', 'company-director');
  const result = runOpeningCase(t, {
    unit,
    files: {
      [textPath]: text,
      [`${base}/round-director-standing.md`]: '# Legacy round\n\nApproved without Session lines.\n',
      [`${base}/authorizations/auth-077-record.md`]: gpRecord(entries),
      [`${base}/final-review-record.md`]: reviewRecord(entries),
    },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim().split('\n').at(-1), 'Delivery route passed: Opening.');
});

for (const [label, buildFiles, pattern] of [
  ['missing session and names it', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Missing counting Generalprobe session record for auth-014 house-first-visitor/],
  ['non-counting session record (invalidated)', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/authorizations/auth-014-record.md`]: gpRecord(entries, { extra: "\n**This play doesn't count.**\n" }),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Missing counting Generalprobe session record for auth-014 house-first-visitor/],
  ['non-counting session record (missing done line)', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/authorizations/auth-014-record.md`]: '# Record\n\nNo done marker.\n',
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Missing counting Generalprobe session record for auth-014 house-first-visitor/],
  ['non-plain (100755) session record', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/authorizations/auth-014-record.md`]: { mode: '100755', text: gpRecord(entries) },
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Missing counting Generalprobe session record for auth-014 house-first-visitor/],
  ['missing Round line when folder contains a page with Session lines', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewRecord(entries),
  }), /Missing Round line in .*final-review-record\.md/],
  ['multiple Round lines', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-a.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/round-b.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: [
      reviewRecord(entries).trimEnd(),
      `Round: ${base}/round-a.md`,
      `Round: ${base}/round-b.md`,
      '',
    ].join('\n'),
  }), /Multiple Round lines/],
  ['malformed Round line', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: [
      reviewRecord(entries).trimEnd(),
      `Round: ${base}/round-house-generalprobe.md extra`,
      '',
    ].join('\n'),
  }), /Malformed Round line/],
  ['Round pointing to another commission folder', ({ unit, textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${unit}/commissions/other/round-house.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${unit}/commissions/other/round-house.md`),
  }), /must name a markdown round page directly inside/],
  ['Round using parent traversal', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/../other/round.md`),
  }), /must name a markdown round page directly inside/],
  ['Round using commission-relative filename', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, 'round-house-generalprobe.md'),
  }), /must name a markdown round page directly inside/],
  ['Round pointing to missing file', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-missing.md`),
  }), /missing or not a plain file/],
  ['Round pointing to executable (100755) file', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: { mode: '100755', text: roundPage(['auth-013 two-visitors']) },
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /missing or not a plain file/],
  ['Round pointing to symlink (120000) file', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: { mode: '120000', text: 'other.md' },
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /missing or not a plain file/],
  ['malformed Session line (missing name)', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['Session: auth-013']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Malformed Session line/],
  ['malformed Session line (spaces in name)', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['Session: auth-013 two visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Malformed Session line/],
  ['malformed Session line (bad auth id)', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['Session: bad-1 two-visitors']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Malformed Session line/],
  ['non-plain round-*.md without Round line', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: { mode: '100755', text: '# Round\n' },
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewRecord(entries),
  }), /is not a plain file \(100644 blob\)/],
  ['record in another commission authorizations folder does not count', ({ unit, textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-013 two-visitors', 'auth-014 house-first-visitor']),
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${unit}/commissions/other/authorizations/auth-014-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Missing counting Generalprobe session record for auth-014 house-first-visitor/],
  ['named round page with no Session lines', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-empty.md`]: '# Generalprobe round\n\nNo sessions listed.\n',
    [`${base}/authorizations/auth-013-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-empty.md`),
  }), /Named round page .*round-empty\.md in .*final-review-record\.md has no Session lines/],
  ['duplicate Session authorization on a named round page', ({ textPath, text, base, entries }) => ({
    [textPath]: text,
    [`${base}/round-house-generalprobe.md`]: roundPage(['auth-001 first', 'auth-001 second']),
    [`${base}/authorizations/auth-001-record.md`]: gpRecord(entries),
    [`${base}/final-review-record.md`]: reviewWithRound(entries, `${base}/round-house-generalprobe.md`),
  }), /Duplicate Session authorization auth-001 in .*round-house-generalprobe\.md/],
]) {
  test(`company/216 refuses ${label}`, t => {
    const fixture = houseFixture();
    const result = runOpeningCase(t, { unit: fixture.unit, files: { ...fixture.extra, ...buildFiles(fixture) } });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, pattern);
  });
}

