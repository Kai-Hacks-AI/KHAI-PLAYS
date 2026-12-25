import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check.mjs', import.meta.url));
const policy = 'delivery/shared-copies.json';
const skills = 'playmaking/opera/skills';
const director = `${skills}/khai-director`;
const canonical = 'playmaking/opera/shared/sourcebook/sourcebook.md';
const copies = [director, `${skills}/khai-playwright`].map(skill => `${skill}/references/sourcebook.md`);
const declaration = `${director}/shared.json`;
const declaresCopy = '{"shared":{"sourcebook":"references/sourcebook.md"}}';
const rehearsal = 'rehearsal/fixture/sourcebook';
const registration = 'delivery/commissions/sourcebook.json';
const commission = { rehearsal, unit: director, issue: 1 };
const list = (overrides = {}) => JSON.stringify({ sourcebook: { active: true, canonical, copies, ...overrides } });
const active = {
  [policy]: list(), [canonical]: 'text',
  ...Object.fromEntries(copies.flatMap(copy => [[copy, 'text'], [`${copy.split('/references/')[0]}/shared.json`, declaresCopy]])),
};
const unrelated = { 'delivery/README.md': 'fixture update' };

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'delivery-shared-copies-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Delivery fixture', GIT_AUTHOR_EMAIL: 'delivery@example.invalid',
    GIT_COMMITTER_NAME: 'Delivery fixture', GIT_COMMITTER_EMAIL: 'delivery@example.invalid',
  };
  const git = (args, input) => execFileSync('git', args, { cwd, env, input, encoding: 'utf8' }).trim();
  git(['init', '-q']);
  const blobs = new Map();
  function commit(files, ...parents) {
    git(['read-tree', '--empty']);
    const entries = [];
    for (const [path, value] of Object.entries(files)) {
      if (value === null) continue;
      const { mode, text } = typeof value === 'string' ? { mode: '100644', text: value } : value;
      if (!blobs.has(text)) blobs.set(text, git(['hash-object', '-w', '--stdin'], text));
      entries.push(`${mode} ${blobs.get(text)}\t${path}\0`);
    }
    git(['update-index', '-z', '--index-info'], entries.join(''));
    return git(['commit-tree', git(['write-tree']), ...parents.flatMap(parent => ['-p', parent]), '-m', 'fixture']);
  }

  return function judge({
    before = active, patch = unrelated, from = 'rigging/shared-fixture', to = 'main',
    defaultPatch, mergePatch = patch,
  } = {}) {
    const base = commit(before);
    const tip = defaultPatch ? commit({ ...before, ...defaultPatch }, base) : base;
    git(['update-ref', 'refs/remotes/origin/main', tip]);
    const head = commit({ ...before, ...patch }, base);
    const merge = commit({ ...before, ...mergePatch }, base, head);
    const eventPath = join(cwd, '.git', 'event.json');
    writeFileSync(eventPath, JSON.stringify({
      number: 42, pull_request: { base: { ref: to, sha: base, repo: { id: 1 } }, head: { ref: from, sha: head, repo: { id: 1 } } },
    }));
    const result = spawnSync(process.execPath, [checker], {
      cwd, env: { ...env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge }, encoding: 'utf8',
    });
    assert.ifError(result.error);
    return result;
  };
}

function passes(result, route = 'Rigging') {
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes(`Delivery route passed: ${route}.`));
}

function refuses(result, why, copy = copies[0], source = canonical) {
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, why);
  assert.ok(result.stderr.includes(copy), result.stderr);
  assert.ok(result.stderr.includes(source), result.stderr);
}

test('the shipped shared-copy list is accepted on the stage 1 tree', t => {
  const shipped = readFileSync(new URL('./shared-copies.json', import.meta.url), 'utf8');
  const dramaturg = `${skills}/khai-dramaturg`;
  const tree = { ...active, [`${dramaturg}/references/sourcebook.md`]: 'text', [`${dramaturg}/shared.json`]: declaresCopy };
  passes(fixture(t)({ before: tree, patch: { [policy]: shipped } }));
});

test('stage 1 active: identical, declared copies pass', t => {
  passes(fixture(t)());
});

test('stage 1 active: a changed copy or canonical is refused', t => {
  const judge = fixture(t);
  for (const path of [copies[0], canonical]) {
    refuses(judge({ before: { ...active, [path]: 'edited' } }), /differs from/);
  }
});

test('stage 1 active: a deleted declaration, copy or canonical cannot bypass the check', t => {
  const judge = fixture(t);
  for (const [path, value, why] of [
    [declaration, null, /not declared/], [declaration, '{"shared":{}}', /not declared/],
    [copies[0], null, /derived copy .* is missing/], [canonical, null, /canonical .* is missing/],
  ]) {
    refuses(judge({ before: { ...active, [path]: value } }), why);
  }
});

test('before activation: identity is not enforced, so the transition can add the declarations', t => {
  const judge = fixture(t);
  const inactive = { ...active, [policy]: list({ active: false }), [copies[0]]: 'differs today' };
  passes(judge({ before: { ...inactive, [declaration]: null } }));
  passes(judge({ before: inactive }));
  refuses(judge({ before: inactive, patch: { [policy]: list() } }), /differs from/);
  passes(judge({ before: { ...active, [policy]: inactive[policy] }, patch: { [policy]: list() } }));
});

test('a declaration outside the Rigging list, or a malformed one, is refused', t => {
  const judge = fixture(t);
  const stray = `${skills}/khai-extra`;
  refuses(judge({ before: { ...active, [`${stray}/shared.json`]: declaresCopy } }),
    /not listed/, `${stray}/references/sourcebook.md`);
  for (const bad of ['{"shared":{"Bad Name":"x.md"}}', '{"shared":{"sourcebook":"../x.md"}}',
    '{"shared":[]}', '{"shared":{},"x":1}', '{"shared":{"sourcebook":"bad","sourcebook":"references/sourcebook.md"}}']) {
    const result = judge({ before: { ...active, [declaration]: bad } });
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(declaration), result.stderr);
    if (bad.includes('"bad"')) assert.match(result.stderr, /Duplicate JSON key/);
  }
});

test('ordinary khai-director Casting and Opening refuse a change to its Sourcebook copy', t => {
  const judge = fixture(t);
  const before = { ...active, [registration]: JSON.stringify(commission) };
  const casting = { from: 'workshop/fixture/sourcebook/edit', to: rehearsal };
  const opening = { from: rehearsal, to: 'main' };
  for (const route of [casting, opening]) {
    const mark = route === opening ? { [registration]: JSON.stringify({ ...commission, spent: true }) } : {};
    const clean = { ...mark, [`${director}/work.md`]: 'ordinary work' };
    passes(judge({ before, ...route, patch: clean }), route === opening ? 'Opening' : 'Casting');
    refuses(judge({ before, ...route, patch: { ...mark, [copies[0]]: 'text\nadded line' } }), /differs from/);
  }
  // The Rehearsal predates activation. Only the default tip has the active policy.
  refuses(judge({
    ...casting, before: { ...before, [policy]: list({ active: false }) },
    defaultPatch: { [policy]: list() }, patch: { [copies[0]]: 'edited' },
  }), /differs from/);
  // Only the proposed merge contains the changed copy.
  refuses(judge({
    ...casting, before, patch: { [`${director}/work.md`]: 'ordinary work' }, mergePatch: { [copies[0]]: 'edited' },
  }), /differs from/);
});

test('an active canonical and its copies require mode 100644 in the Git tree', t => {
  const judge = fixture(t);
  for (const path of [canonical, copies[0]]) {
    for (const mode of ['120000', '100755']) {
      refuses(judge({ before: { ...active, [path]: { mode, text: 'text' } } }), /mode 100644/);
    }
  }
  refuses(judge({ before: {
    ...active, [copies[0]]: null, [`${director}/references`]: { mode: '120000', text: '../../shared/sourcebook' },
  } }), /derived copy .* is missing/);
});

test('Rigging refuses an invalid canonical location, canonical used as a copy, or empty active list', t => {
  const judge = fixture(t);
  for (const patch of [{ canonical: copies[0] }, { canonical: 'playmaking/opera/shared/another/file.md' },
    { copies: [canonical, ...copies] }, { copies: [] }]) {
    const result = judge({ patch: { [policy]: list(patch) } });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /shared-copies\.json: invalid entry "sourcebook"/);
  }
});

test('Rigging can retire active copies only with their declarations', t => {
  const judge = fixture(t);
  for (const next of [list({ active: false }), list({ copies: copies.slice(1) }), null]) {
    refuses(judge({ patch: { [policy]: next } }), /an active shared asset is retired only with its copies/);
  }
  passes(judge({ patch: { [policy]: list({ copies: copies.slice(1) }), [declaration]: null } }));
  passes(judge({ patch: { [policy]: list({ copies: copies.slice(1) }), [declaration]: null, [copies[0]]: null } }));
  const otherDeclaration = `${skills}/khai-playwright/shared.json`;
  passes(judge({ patch: { [policy]: list({ active: false }), [declaration]: null, [otherDeclaration]: null } }));
  const result = judge({ patch: { [policy]: list({ active: false }), [declaration]: null, [otherDeclaration]: null,
    [`${director}/work.md`]: 'unrelated work' } });
  assert.equal(result.status, 1, result.stdout);
  assert.match(result.stderr, /combined with Solution scope/);
});
