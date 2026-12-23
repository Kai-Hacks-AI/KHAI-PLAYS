// Case delivery/T1 tests: delivery/CTL2
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check.mjs', import.meta.url));
const installedChecker = checker;
const registryURL = new URL('./units.json', import.meta.url);
const alpha = 'plays/alpha/fixture.txt';
const beta = 'plays/beta/fixture.txt';
const dramaturgy = 'playmaking/dramaturgy/package.json';
const dramaturgyRef = 'repertoire/playmaking.dramaturgy/scoring';
const dramaturgySkill = 'playmaking/skills/dramaturgy/package.json';
const dramaturgyRehearsal = 'rehearsal/playmaking/skills/dramaturgy/scoring';
const alphaRef = 'repertoire/alpha/scene';
const alphaRehearsal = 'rehearsal/plays/alpha/scene';
const alphaWorkshop = 'workshop/plays/alpha/scene';
const retiredCollector = /old collector branch form is retired/;
const retiredHotfix = /unscoped Hotfix branch form is retired/;
const alphaHotfixCorrection = /hotfix\/plays\/alpha\/<topic> or workshop\/plays\/alpha\/<commission>\/<topic> into rehearsal\/plays\/alpha\/<commission>/;
const riggingCorrection = /Move the delivery changes onto a rigging\/\* branch and target main\./;
const frozenOpera = /playmaking\/opera is not a registered unit; it has no delivery route until its registry entry is decided \(#260\)\./;
const alphaCorrection = /workshop\/plays\/alpha\/<commission>\/<topic> into rehearsal\/plays\/alpha\/<commission>/;

function assertAdviceSyncGuidance(result) {
  assert.equal(result.status, 1, result.stdout);
  assert.equal(result.stderr.trim(), 'Delivery guidance: Sync the Rehearsal first, or upgrade git.');
}

function run(t, { from = 'work/scene', to = alphaRehearsal, changes = [alpha],
  baseFiles = {}, headFiles = {}, removed = [], incomingFiles, syncTopic, defaultBranch,
  baseIndexFiles = {}, headIndexFiles = {},
  incomingIndexFiles = {}, commonIndexFiles,
  headModes = {},
  checker = installedChecker,
  existing = [], moved, fork = false, staleEvent = false, missingMerge = false,
  number = 2, advice = false, collectors = [], adviceDivergence = false, advicePreload = [],
  onPassedMerge }) {
  const cwd = mkdtempSync(join(tmpdir(), 'plays-delivery-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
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
  git('config', 'user.name', 'Delivery fixture');
  git('config', 'user.email', 'delivery@example.invalid');
  if (commonIndexFiles) {
    stage(commonIndexFiles);
    git('commit', '-qm', 'common');
    git('read-tree', '--empty');
  }
  for (const path of existing) put(path, 'accepted fixture');
  for (const [path, content] of Object.entries(baseFiles)) put(path, content);
  git('add', '.');
  stage(baseIndexFiles);
  git('commit', '-qm', 'base', '--allow-empty');
  const base = git('rev-parse', 'HEAD');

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
  if (syncTopic) event.pull_request.head.ref = `${from}/${syncTopic === true ? `sync-${incoming.slice(0, 7)}` : syncTopic}`;
  writeFileSync(eventPath, JSON.stringify(event));
  const result = spawnSync(process.execPath, [checker], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: missingMerge ? '' : merge },
  });
  if (result.status === 0 && onPassedMerge) {
    onPassedMerge(path => git('show', `${merge}:${path}`));
  }
  return result;
}

for (const [name, fixture, finding = alphaCorrection] of [
  ['Workshop to matching repertoire', { from: 'a-free-name', to: alphaRef }],
  ['repertoire to main', { from: alphaRef, to: 'main' }],
  ['a second commission of the same Play at Rehearsal', { to: 'repertoire/alpha/staging' }],
  ['a second commission of the same Play at Opening', { from: 'repertoire/alpha/staging', to: 'main' }],
  ['Dramaturgy including its manifest and lockfile at Rehearsal', { to: dramaturgyRef, changes: [dramaturgy, 'playmaking/dramaturgy/package-lock.json'] }, /is not a registered unit/],
  ['Dramaturgy at Opening', { from: dramaturgyRef, to: 'main', changes: [dramaturgy] }, /is not a registered unit/],
  ['hotfix for an existing Play', { from: 'hotfix/repair', to: alphaRef, existing: [alpha] }, alphaHotfixCorrection],
]) {
  test(`R1b retires ${name}`, t => expectRefusal(t, fixture, finding));
}

const allowed = [
  ['Rigging to main', { from: 'rigging/delivery', to: 'main', changes: ['delivery/check.mjs', '.github/workflows/delivery.yml', 'README.md'] }, 'Rigging'],
  ['the KAAL consumer through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['.kaal/package.json', '.kaal/config/setup.txt'] }, 'Rigging'],
  ['root agent instructions through Rigging', { from: 'rigging/kaal-consumer', to: 'main', changes: ['AGENTS.md'] }, 'Rigging'],
  ['root licence through Rigging', { from: 'rigging/licence', to: 'main', changes: ['LICENSE.md'] }, 'Rigging'],
  ['KAAL observations through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/README.md', 'kaal/observations/founding.md'] }, 'Rigging'],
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
  ['delivery and Play at Opening', { from: alphaRehearsal, to: 'main', changes: ['README.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['the KAAL consumer bundled with a Play', { changes: ['.kaal/package.json', alpha] }, /combined with Solution scope.*Split delivery/],
  ['root agent instructions bundled with a Play', { changes: ['AGENTS.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['the KAAL consumer through a Workshop', { from: 'work/scene', to: 'main', changes: ['.kaal/package.json'] }, /rigging\/\* PR into main.*target main/],
  ['KAAL observation bundled with a Play', { changes: ['kaal/observations/founding.md', alpha] }, /combined with Solution scope.*Split delivery/],
  ['unassigned KAAL path through Rigging', { from: 'rigging/kaal-observations', to: 'main', changes: ['kaal/package.json'] }, /No delivery route owns.*kaal\/package\.json/],
  ['two Plays at Rehearsal', { changes: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['two Plays at Opening', { from: alphaRehearsal, to: 'main', changes: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['cross-Play move', { existing: [alpha], changes: [], moved: [alpha, beta] }, /multiple Solution folders.*Split it/],
  ['delivery-to-Play move', { existing: ['delivery/fixture.txt'], changes: [], moved: ['delivery/fixture.txt', alpha] }, /combined with Solution scope.*Split delivery/],
  ['Play and playmaking with the same slug', { changes: ['plays/dramaturgy/play.md', dramaturgySkill] }, /multiple Solution folders.*plays\/dramaturgy.*playmaking\/skills\/dramaturgy|multiple Solution folders.*playmaking\/skills\/dramaturgy.*plays\/dramaturgy/],
  ['two playmaking units at Opening', { from: dramaturgyRehearsal, to: 'main', changes: [dramaturgySkill, 'playmaking/skills/scoring/package.json'] }, /multiple Solution folders.*Split it/],
  ['a move between Solution families', { existing: [alpha], changes: [], moved: [alpha, dramaturgySkill] }, /multiple Solution folders.*Split it/],
  ['delivery bundled with Dramaturgy', { to: dramaturgyRehearsal, changes: [dramaturgySkill, 'delivery/check.mjs'] }, /combined with Solution scope.*Split delivery/],
  ['a root lockfile bundled with Dramaturgy', { to: dramaturgyRehearsal, changes: [dramaturgySkill, 'package-lock.json'] }, /No delivery route owns.*package-lock\.json/],
  ['the root licence bundled with Dramaturgy', { to: dramaturgyRehearsal, changes: [dramaturgySkill, 'LICENSE.md'] }, /combined with Solution scope.*Split delivery/],
  ['Dramaturgy into the Play repertoire with the same slug', { to: 'repertoire/dramaturgy/scoring', changes: [dramaturgy] }, /is not a registered unit/],
  ['Dramaturgy from the Play repertoire with the same slug', { from: 'repertoire/dramaturgy/scoring', to: 'main', changes: [dramaturgy] }, /is not a registered unit/],
  ['Hotfix carrying a playmaking unit', { from: 'hotfix/repair', to: dramaturgyRef, changes: [dramaturgy], existing: [dramaturgy] }, /is not a registered unit/],
  ['shared Solution through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['packages/shared/package.json'] }, /No delivery route owns.*packages\/shared\/package\.json/],
  ['root npm workspace through Rigging', { from: 'rigging/workspace', to: 'main', changes: ['package.json'] }, /No delivery route owns.*package\.json/],
  ['shared Solution bundled with a Play', { changes: [alpha, 'foundations/shared/index.mjs'] }, /No delivery route owns.*foundations\/shared/],
  ['Play moved into a shared Solution', { existing: [alpha], changes: [], moved: [alpha, 'packages/shared/fixture.txt'] }, /No delivery route owns.*packages\/shared/],
  ['unowned Play path', { changes: ['plays/shared.txt'] }, /No delivery route owns.*plays\/shared\.txt/],
  ['unowned playmaking path', { changes: ['playmaking/shared.txt'] }, /No delivery route owns.*playmaking\/shared\.txt/],
  ['wrong rehearsal target', { to: 'repertoire/beta/scene' }, retiredCollector],
  ['a legacy two-segment collector at Rehearsal', { to: 'repertoire/alpha' }, retiredCollector],
  ['a legacy two-segment collector at Opening', { from: 'repertoire/alpha', to: 'main' }, retiredCollector],
  ['a four-segment collector', { to: 'repertoire/alpha/scene/extra' }, retiredCollector],
  ['a collector with an unslugged commission', { to: 'repertoire/alpha/Scene' }, retiredCollector],
  ['repertoire to repertoire', { from: 'repertoire/beta/scene' }, retiredCollector],
  ['Workshop directly to main', { to: 'main' }, /Opening.*requires.*Rehearsal/],
  ['wrong Opening source', { from: 'repertoire/beta/scene', to: 'main' }, retiredCollector],
  ['fork masquerading as repertoire', { from: alphaRef, to: 'main', fork: true }, retiredCollector],
  ['Rigging targeting repertoire', { to: alphaRef, from: 'rigging/guard', changes: ['delivery/check.mjs'] }, riggingCorrection],
  ['Rigging carrying a Play to main', { from: 'rigging/scene', to: 'main' }, /Opening.*requires.*Rehearsal/],
  ['Rigging carrying a Play to repertoire', { to: alphaRef, from: 'rigging/scene' }, retiredCollector],
  ['Rigging from a fork', { from: 'rigging/guard', to: 'main', fork: true, changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['retired setup prefix carrying delivery', { from: 'setup/guard', to: 'main', changes: ['README.md'] }, /same-repository rigging.*target main/],
  ['Founding branch after bootstrap', { from: 'setup/ground-zero', to: 'main', changes: ['README.md'], number: 1 }, /same-repository rigging.*target main/],
  ['hotfix directly to main', { from: 'hotfix/repair', to: 'main', existing: [alpha] }, retiredHotfix],
  ['hotfix for a new Play', { from: 'hotfix/repair' }, retiredHotfix],
  ['old Hotfix carrying delivery', { from: 'hotfix/repair', to: 'main', changes: ['README.md'] }, riggingCorrection],
  ['old collector carrying delivery', { from: alphaRef, to: 'main', changes: ['delivery/README.md'] }, riggingCorrection],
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
  const result = run(t, { changes: [dramaturgy], advice: true, collectors: [dramaturgyRef, alphaRef] });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /is not a registered unit/);
});

test('guides the agent to establish a collector when none exists', t => {
  const result = run(t, { changes: [dramaturgy], advice: true });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /is not a registered unit/);
});

const refusedAdvice = [
  ['Delivery pushed on an old Hotfix', { from: 'hotfix/repair', changes: ['README.md'] }, riggingCorrection],
  ['Delivery pushed on an old collector', { from: alphaRef, changes: ['delivery/README.md'] }, riggingCorrection],
  ['a scoped Hotfix for a new Skill', {
    from: 'hotfix/playmaking/skills/voice/repair', changes: ['playmaking/skills/voice/fixture.md'],
  }, /Hotfix requires playmaking\/skills\/voice to exist on its target/],
  ['a Play pushed on a Rigging branch', { from: 'rigging/scene' }, /Rehearsal requires a Workshop or hotfix/],
  ['a Play pushed on main', { from: 'main' }, /Rehearsal requires a Workshop or hotfix/],
  ['a hotfix carrying a playmaking unit', { from: 'hotfix/repair', changes: [dramaturgy], existing: [dramaturgy] }, /is not a registered unit/],
  ['a hotfix for a new Play', { from: 'hotfix/repair' }, retiredHotfix],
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
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, alphaHotfixCorrection);
});

test('guides the agent to split a mixed change', t => {
  const result = run(t, { changes: [alpha, dramaturgySkill], advice: true });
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
  if (to === alphaRehearsal && from === 'work/sync') {
    from = `${alphaWorkshop}/sync-${(rollback ? root : second).slice(0, 7)}`;
  }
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
  const result = runSync(t, { to: alphaRehearsal });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'Delivery route passed: Sync.');
});

test('allows a Sync that resolves inside its own folder', t => {
  const result = runSync(t, { to: alphaRehearsal, inside: [alpha] });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'Delivery route passed: Sync.');
});

const refusedSyncs = [
  ['a Sync that changes another folder', { to: alphaRehearsal, outside: [beta] }, /This Sync changes "plays\/beta\/fixture\.txt" outside plays\/alpha\/.*Take main's content unchanged/],
  ['a Sync that changes delivery', { to: alphaRehearsal, outside: ['delivery/README.md'] }, /outside plays\/alpha\//],
  ['a Sync pushed from a collector', { from: 'repertoire/alpha/other', to: alphaRehearsal }, retiredCollector],
  ['a merge of a commit not on main', { to: alphaRehearsal, offMain: true }, /Workshop topic requires a valid Sync/],
  ['a Sync without main to judge it', { to: alphaRehearsal, withMain: false }, /main branch is not available/],
  ['a Sync into a legacy collector', { to: 'repertoire/alpha' }, retiredCollector],
  ['a merge of a main commit the collector already contains', { to: alphaRehearsal, rollback: true }, /already contains .*A Sync brings newer main history/],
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
  assert.equal(result.stdout.trim(), `Delivery route passed: ${route}.`);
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

const casting = { from: `${alphaWorkshop}/topic`, to: alphaRehearsal };

for (const [name, fixture, correction] of [
  ['old collector source', { ...casting, from: alphaRef }, alphaCorrection],
  ['old collector target', { ...casting, to: alphaRef }, alphaCorrection],
  ['scoped Hotfix into an old collector', { from: 'hotfix/plays/alpha/repair', to: alphaRef }, alphaCorrection],
  ['unscoped Hotfix into a Rehearsal', { from: 'hotfix/repair', to: alphaRehearsal },
    alphaHotfixCorrection],
]) {
  test(`R1b refuses ${name} with the registered route`, t => expectRefusal(t, fixture, correction));
}

for (const [name, fixture] of [
  ['Casting', casting],
  ['Opening', { from: alphaRehearsal, to: 'main' }],
  ['Hotfix Casting', { from: 'hotfix/plays/alpha/repair', to: alphaRehearsal, existing: [alpha] }],
  ['Rigging', { from: 'rigging/routes', to: 'main' }],
]) {
  test(`R1b freezes OPERA paths through ${name}`, t => expectRefusal(t, {
    changes: ['playmaking/opera/record.md'], ...fixture,
  }, frozenOpera));
}

const operaSync = {
  from: alphaWorkshop, to: alphaRehearsal, syncTopic: true, changes: [],
  incomingFiles: { 'playmaking/opera/record.md': 'incoming change' },
};

test('allows a Sync that takes an OPERA file unchanged from main', t => expectRoute(t, operaSync, 'Sync'));

test('refuses a Sync that edits the incoming OPERA file', t => expectRefusal(t, {
  ...operaSync, headFiles: { 'playmaking/opera/record.md': 'local change' },
}, /This Sync changes "playmaking\/opera\/record\.md" outside plays\/alpha\//));

for (const [route, fixture] of [
  ['Casting', casting],
  ['Opening', { from: alphaRehearsal, to: 'main' }],
  ['Sync', {
    from: alphaWorkshop, to: alphaRehearsal, syncTopic: true,
    incomingFiles: { [beta]: 'incoming Opening', 'README.md': 'incoming Rigging' }, changes: [],
  }],
  ['Hotfix Casting', { from: 'hotfix/plays/alpha/repair', to: alphaRehearsal, existing: [alpha] }],
  ['Rigging', { from: 'rigging/routes', to: 'main', changes: ['delivery/README.md'] }],
]) {
  test(`R1b preserves the ${route} verdict`, t => expectRoute(t, fixture, route));
}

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
  ['a twin at old-form Opening', digestRecord, 'plays/alpha/results.csv', {
    from: alphaRef, to: 'main', baseFiles: digestFiles,
  }],
  ['a directory-prefix twin', 'plays/alpha/raw/x', 'plays/alpha/RAW/y', {}, ['plays/alpha/raw', 'plays/alpha/RAW']],
  ['a historical evidence twin', 'plays/alpha/rehearsals/Log.md', 'plays/alpha/rehearsals/log.md'],
  ['a Unicode twin', 'plays/alpha/\u00c9tage.md', 'plays/alpha/e\u0301tage.md'],
]) {
  const options = { ...casting, ...fixture, existing: [existing], headIndexFiles: { [added]: 'new bytes' } };
  test(`Preservation refuses ${name}`, t => fixture.from === alphaRef
    ? expectRefusal(t, { ...options, changes: [] }, retiredCollector)
    : expectCaseCollision(t, options, ...reported));
}

for (const [form, route] of [
  ['new-form', { from: alphaWorkshop, to: alphaRehearsal, syncTopic: true }],
  ['old-form', { from: 'work/sync', to: alphaRef }],
]) {
  test(`${form} Sync refuses a twin of an incoming in-unit record`, t => {
    const fixture = {
      ...route, incomingFiles: { [digestRecord]: 'incoming record', ...digestFiles },
      headIndexFiles: { 'plays/alpha/results.csv': 'new bytes' },
    };
    if (form === 'old-form') expectRefusal(t, fixture, retiredCollector);
    else expectCaseCollision(t, fixture, digestRecord, 'plays/alpha/results.csv');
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
  ['an incomplete grouped unit', { to: 'rehearsal/playmaking/skills/x' }],
  ['a reserved unit slug', { to: 'rehearsal/plays/foundations/scene' }],
  ['a reserved commission', { to: 'rehearsal/plays/alpha/plays' }],
  ['a reserved topic', { from: `${alphaWorkshop}/architecture` }],
  ['an unknown collection', { to: 'rehearsal/unknown/alpha/scene' }],
  ['a trailing branch segment', { from: `${alphaWorkshop}/topic/extra` }],
  ['a different commission', { from: 'workshop/plays/alpha/other/topic' }],
  ['a different branch unit', { from: 'workshop/plays/beta/scene/topic' }],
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
  ['an unregistered unit on a new branch', {
    from: 'rehearsal/playmaking/opera/scene', to: 'main', changes: ['playmaking/opera/file.md'],
  }],
  ['a Sync topic without a merge', { from: `${alphaWorkshop}/sync-1234567` }],
  ['a Sync topic naming a different commit', {
    from: alphaWorkshop, syncTopic: 'sync-deadbeef', incomingFiles: { 'README.md': 'incoming' },
  }],
]) {
  test(`R1 refuses ${name}`, t => expectRefusal(t, { ...casting, ...fixture }));
}

for (const [unit, file, baseFiles = {}, collector, proposedRecords] of [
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
  ['playmaking/opera', 'evaluation/record.md', {}, 'repertoire/playmaking.opera/scene'],
  ['playmaking/opera', 'rehearsals/record.md', {}, 'repertoire/playmaking.opera/scene'],
]) {
  const path = `${unit}/${file}`;
  const fixture = {
    from: collector ? 'work/topic' : `workshop/${unit}/scene/topic`,
    to: collector ?? `rehearsal/${unit}/scene`,
    baseFiles,
    changes: [path],
  };
  test(`Preservation allows adding ${path}`, t =>
    collector ? expectRefusal(t, fixture, frozenOpera) :
      expectRoute(t, { ...fixture, headIndexFiles: proposedRecords }, 'Casting'));
  test(`Preservation refuses modifying ${path}`, t =>
    expectRefusal(t, { ...fixture, existing: [path], headIndexFiles: proposedRecords }, collector ? frozenOpera : /Preservation rules protect/));
  test(`Preservation refuses deleting ${path}`, t =>
    expectRefusal(t, { ...fixture, existing: [path], changes: [], removed: [path] }, collector ? frozenOpera : /Preservation rules protect/));
}

const rawPath = 'plays/alpha/session-raw.csv';
for (const [name, from, to] of [
  ['Opening', alphaRehearsal, 'main'],
  ['Hotfix Casting', 'hotfix/plays/alpha/repair', alphaRehearsal],
  ['old Opening', alphaRef, 'main'],
  ['old Rehearsal', 'work/topic', alphaRef],
  ['old Hotfix', 'hotfix/repair', alphaRef],
]) {
  test(`Preservation applies at ${name}`, t => expectRefusal(t, {
    from, to, existing: [rawPath], changes: [rawPath],
  }, from === 'hotfix/repair' ? retiredHotfix : name.startsWith('old ') ? retiredCollector : /Preservation rules protect/));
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
  ['old-form', { from: 'work/sync', to: alphaRef }],
]) {
  for (const [path, mode, description] of [
    ['plays/alpha/raw/data.csv', '120000', 'regular file replaced by a symlink'],
    ['plays/alpha/rehearsals/r1/log.md', '100755', 'executable bit added'],
  ]) {
    test(`${form} Sync refuses a protected ${description} with identical bytes`, t => {
      expectRefusal(t, {
        ...route, changes: [], baseFiles: { [path]: 'base-data' },
        incomingFiles: { [path]: 'incoming-data' }, headModes: { [path]: mode },
      }, form === 'old-form' ? retiredCollector : /Preservation rules protect/);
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
  const correction = new RegExp(`Use workshop/${unit}/<commission>/<topic> into rehearsal/${unit}/<commission>\\.`);
  test(`Old-form Rehearsal directs ${unit} to the new form`, t =>
    expectRefusal(t, { to: collector, changes }, correction));
  test(`Old-form Opening directs ${unit} to the new form`, t =>
    expectRefusal(t, { from: collector, to: 'main', changes }, correction));
}

test('A Hotfix with a scoped name uses Hotfix Rehearsal into an old collector', t => expectRefusal(t, {
  from: 'hotfix/plays/alpha/a/b', to: alphaRef, existing: [alpha],
}, alphaCorrection));

test('Opening uses the default branch from the event', t => expectRoute(t, {
  from: alphaRehearsal, to: 'repertoire', defaultBranch: 'repertoire',
}, 'Opening'));
test('Rigging uses the default branch from the event', t => expectRoute(t, {
  from: 'rigging/routes', to: 'repertoire', defaultBranch: 'repertoire', changes: [],
  headFiles: { 'delivery/units.json': readFileSync(registryURL, 'utf8') },
}, 'Rigging'));
test('Advice suggests new branch names and finds new Rehearsals', t => {
  const result = run(t, { ...casting, advice: true, collectors: [
    alphaRehearsal, 'rehearsal/plays/alpha/second', 'rehearsal/plays/beta/scene', 'repertoire/beta/scene',
  ] });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /workshop\/plays\/alpha\/<commission>\/<topic>/);
  assert.match(result.stdout, /Rehearsals: rehearsal\/plays\/alpha\/scene, rehearsal\/plays\/alpha\/second\./);
  assert.doesNotMatch(result.stdout, /repertoire\/|plays\/beta/);
});

test('Advice establishes a Rehearsal when a registered unit has no collectors', t => {
  const result = run(t, { ...casting, advice: true, collectors: ['rehearsal/plays/beta/scene'] });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(),
    "Delivery guidance: workshop/plays/alpha/<commission>/<topic> → rehearsal/plays/alpha/<commission> (Casting). Establish the Rehearsal at main's tip.");
});

test('Advice keeps old-form guidance when both collector forms exist for the unit', t => {
  const result = run(t, { ...casting, advice: true, collectors: [alphaRef, alphaRehearsal, 'repertoire/beta/scene'] });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(),
    'Delivery guidance: workshop/plays/alpha/<commission>/<topic> → rehearsal/plays/alpha/<commission> (Casting). Rehearsals: rehearsal/plays/alpha/scene.');
});

test('Advice suggests a Workshop for an existing Play pushed from a Hotfix without an old collector', t => {
  const result = run(t, {
    advice: true, from: 'hotfix/repair', existing: [alpha], collectors: [alphaRehearsal],
  });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, alphaHotfixCorrection);
});

test('Advice ignores an old Playmaking collector with the same slug as a Patterns unit', t => {
  const result = run(t, {
    advice: true, changes: ['patterns/opera/fixture.txt'],
    collectors: ['repertoire/playmaking.opera/scene', 'rehearsal/patterns/opera/scene'],
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /workshop\/patterns\/opera\/<commission>\/<topic>/);
  assert.match(result.stdout, /Rehearsals: rehearsal\/patterns\/opera\/scene\./);
  assert.doesNotMatch(result.stdout, /repertoire\//);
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

const betaGitlink = { changes: [beta], baseIndexFiles: gitlinkDigest, headIndexFiles: gitlinkDigest };
test('1c Casting ignores a gitlink digest in another unit', t =>
  expectRoute(t, { ...betaCasting, ...betaGitlink }, 'Casting'));
test('1d old Rehearsal ignores a gitlink digest in another unit', t =>
  expectRefusal(t, { ...betaGitlink, to: 'repertoire/beta/scene' }, retiredCollector));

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
test('4a old Rehearsal accepts evidence as the commission', t => expectRefusal(t, {
  to: evidenceCollector, changes: operaChanges,
}, frozenOpera));

test('4b old Opening accepts evidence as the commission', t => expectRefusal(t, {
  from: evidenceCollector, to: 'main', changes: operaChanges,
}, frozenOpera));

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
test('R1b freezes OPERA digest repair through a registered Casting', t =>
  expectRefusal(t, { ...casting, ...operaRepair }, frozenOpera));
test('B5 2a OPERA repairs its digest at Rehearsal', t =>
  expectRefusal(t, { ...operaRepair, to: operaCollector }, frozenOpera));
test('B5 2b OPERA repairs its digest at Opening', t =>
  expectRefusal(t, { ...operaRepair, from: operaCollector, to: 'main' }, frozenOpera));
test('B5 2c OPERA Casting directs repairs to the old-form Rehearsal and Opening', t => expectRefusal(t, {
  ...operaRepair, from: 'workshop/playmaking/opera/scene/repair', to: 'rehearsal/playmaking/opera/scene',
}, frozenOpera));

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
  ['gitlink removal at OPERA Rehearsal', { ...operaRepair, collectors: [operaCollector] }, false],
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
    }, new RegExp(`workshop/${unit}/<commission>/<topic> into rehearsal/${unit}/<commission>`)));
  }
}

test('RV-2 explains when a path belongs to no unit', t => expectRefusal(t, {
  to: 'main', changes: ['publications/essay/record.md'],
}, /belongs to no unit/));

for (const [label, branchUnit, pathUnit, finding] of [
  ['3a', 'playmaking/opera', 'playmaking/opera', frozenOpera],
  ['3b', 'playmaking/skill/voice', 'playmaking/skills/voice', /unknown unit/],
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
  .replace('!hasKeys(tree, collections)', "!hasKeys(tree, collections.filter(name => name !== 'festivals' || Object.hasOwn(tree, name)))")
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
