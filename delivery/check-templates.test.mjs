// Draft for delivery/check-templates.test.mjs (Tech Table 1120, #553 decision 1b).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { runTemplateCheck } from './check-templates.mjs';

const TOOLS_DIR = process.env.TEMPLATE_TOOLS_DIR;
const REGISTRY = process.env.TEMPLATE_REGISTRY;
const HAS_TOOLS = Boolean(TOOLS_DIR && REGISTRY);
if (!HAS_TOOLS && process.env.CI) {
  throw new Error('TEMPLATE_TOOLS_DIR and TEMPLATE_REGISTRY must be set in CI.');
}
const SKIP_REASON = HAS_TOOLS
  ? false
  : 'Set TEMPLATE_TOOLS_DIR and TEMPLATE_REGISTRY to run check-templates tests locally (CI sets them in delivery-policy.yml).';

function makeRepo(t, baseFiles, headFiles) {
  const dir = mkdtempSync(join(tmpdir(), 'tpl-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Test');
  const write = files => {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(dir, ...rel.split('/'));
      mkdirSync(dirname(full), { recursive: true });
      writeFileSync(full, content, 'utf8');
    }
  };
  write(baseFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'base');
  const base = git('rev-parse', 'HEAD');
  write(headFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'head');
  const revision = git('rev-parse', 'HEAD');
  return { dir, base, revision };
}

const VALID_PLAY = (owner = 'plays/demo/play.md', title = 'Demo Play') => `---
title: ${title}
type: play
description: A minimal valid demo Play for template compliance testing.
language: en
owner: ${owner}
---

## Estate

Original demo work.

## Name

Demo Play.

## Arc

Two characters face one choice with a clear cost.

## Company

No external loans.

## Triggers

The bell rings before closing.

## Stakes

Whichever door closes first cannot reopen today.
`;

const VALID_PLAYHOUSE = `---
title: Demo Playhouse
type: place
language: en
owner: playhouses/demo/playhouse.md
---

## Taxonomy

Place / playhouse / Demo Playhouse.

## Owner

KHAI PLAYS. Invented.

## Shown

A lamp burning steadily on the wooden table.

## Holds

A small stage with a curtain and a wooden table.

## Offers

Two chairs and a lamp on the table.

## Withheld

What lies behind the locked back door.
`;

test('1. non-P-file PR (delivery doc + commission brief) passes with 0 P-files checked', { skip: SKIP_REASON }, t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'delivery/README.md': '# Delivery\n',
    'patterns/demo/commissions/c1/author-brief.md': '---\ntitle: Brief\ntype: bogus\n---\n',
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true);
  assert.equal(res.pFiles.length, 0);
  assert.equal(res.touchedUnits.length, 0);
});

test('2. historicalEvidence path is excluded even if malformed', { skip: SKIP_REASON }, t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'patterns/demo/rehearsals/eval-1/personas/bad.md': 'not valid front matter at all\n',
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true);
  assert.equal(res.pFiles.length, 0);
  assert.equal(res.skippedHistoricalCount, 1);
});

test('3. valid P-file (play.md) passes check-object and build-lore-index', { skip: SKIP_REASON }, t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': VALID_PLAY(),
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, ['plays/demo/play.md']);
  assert.equal(res.objectCheck.exitCode, 0);
  assert.equal(res.loreCheck.exitCode, 0);
});

test('4. missing canonical heading fails check-object', { skip: SKIP_REASON }, t => {
  const broken = VALID_PLAY().replace('## Stakes\n\nWhichever door closes first cannot reopen today.\n', '');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': broken,
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
});

test('5. invalid front-matter type fails closed', { skip: SKIP_REASON }, t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': '---\ntitle: Bad\ntype: bogus\n---\n\n## Stuff\n',
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
});

test('6. broken owner/relationship fails build-lore-index while check-object stays green', { skip: SKIP_REASON }, t => {
  const badOwner = VALID_PLAY('plays/other/play.md');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': badOwner,
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 0);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagCount > 0);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'owner-mismatch'));
});

test('7. missing required metadata (description) fails check-object', { skip: SKIP_REASON }, t => {
  const noDesc = VALID_PLAY().replace('description: A minimal valid demo Play for template compliance testing.\n', '');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': noDesc,
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
  assert.match(res.objectCheck.stderr, /description/);
});

test('8. playhouse.md (type: place) is selected and checked by check-object (note: lore-index needs #550 update)', { skip: SKIP_REASON }, t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'playhouses/demo/playhouse.md': VALID_PLAYHOUSE,
  });
  const res = runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.deepEqual(res.pFiles, ['playhouses/demo/playhouse.md']);
  assert.equal(res.objectCheck.ran, true);
  assert.equal(res.objectCheck.exitCode, 0, res.objectCheck.stderr);
  assert.equal(res.loreCheck.ran, true);
  // Pre-#550 lore-index.ts still knows only house.md, not playhouse.md (expected owner-mismatch until #550 PR 5 lands)
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'owner-mismatch'));
});
