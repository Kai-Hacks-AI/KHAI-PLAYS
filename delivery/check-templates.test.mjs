// Tests for delivery/check-templates.mjs (#553 decision 1b; hardened per #554 review / dispatch 1195).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { classifyPath, parseFrontMatter, runTemplateCheck } from './check-templates.mjs';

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
  const apply = files => {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(dir, ...rel.split('/'));
      if (content === null) {
        rmSync(full, { force: true });
      } else {
        mkdirSync(dirname(full), { recursive: true });
        writeFileSync(full, content, 'utf8');
      }
    }
  };
  apply(baseFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'base');
  const base = git('rev-parse', 'HEAD');
  apply(headFiles);
  git('add', '-A');
  git('commit', '-q', '--allow-empty', '-m', 'head');
  const revision = git('rev-parse', 'HEAD');
  return { dir, base, revision };
}

const VALID_PLAY = (owner = 'plays/demo/play.md', title = 'Demo Play', extraFm = '') => `---
title: ${title}
type: play
description: A minimal valid demo Play for template compliance testing.
language: en
owner: ${owner}
${extraFm}---

## Estate

Original demo work.

## Name

${title}.

## Arc

Two characters face one choice with a clear cost.

## Company

No external loans.

## Triggers

The bell rings before closing.

## Stakes

Whichever door closes first cannot reopen today.
`;

const VALID_PERSONA = (owner = 'plays/demo/play.md', title = 'Demo Hero') => `---
title: ${title}
type: persona
language: en
owner: ${owner}
---

## Taxonomy

Persona / watchman / ${title}.

## Owner

KHAI PLAYS. Invented.

## Projection

A harbor lantern-keeper who speaks calmly and keeps his eyes on the quay bell.

## Action

Keeps the lantern lit and latches the wicket gate when the closing bell sounds.

## Shadow

Remembers the last winter crossing and fears refusing someone who knows his name.

## Tell

Taps the lantern rim twice before answering any question about the schedule.
`;

const VALID_POSITION = (owner = 'patterns/shared/play.md', title = 'Shared Rule') => `---
title: ${title}
type: position
language: en
owner: ${owner}
---

## Taxonomy

Position / gatekeeper / ${title}.

## Owner

KHAI PLAYS. Invented.

## Has

Holds the wicket gate key and the right to ring the late bell once.

## Obligations

Must latch the gate on time and answer the harbor master's count.

## Loses

Loses standing on the quay if he lets an unlogged boat pass after sundown.

## Drives

Keeps order at the crossing without driving a known neighbor back into the dark.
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

const VALID_SOURCEBOOK = (lore = 1) => `---
lore: ${lore}
language: en
---

## Line of Work

Supports the demo Play.

## Origin

Original fixture created for automated structural checks.

## Restrictions

Fixture only; carries no historical or scholarly claims.

## Encoding

Minimal structure without claims or encodings.
`;

const VALID_PROMPTBOOK = `# Performance Promptbook

## Human

The human watches from outside the world.

## Agent

Each Persona keeps its own choices and stakes.

## Collaboration

Advance on the authored cues.

## Knowledge

Keep withheld facts private until revealed.

## System

Stop at the agreed closing event.
`;

test('1. non-P-file PR (delivery doc + commission brief) passes with 0 P-files checked', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'delivery/README.md': '# Delivery\n',
    'patterns/demo/commissions/c1/author-brief.md': '---\ntitle: Brief\ntype: bogus\n---\n',
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true);
  assert.equal(res.pFiles.length, 0);
  assert.equal(res.touchedUnits.length, 0);
});

test('2. historicalEvidence path is excluded even if malformed', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'patterns/demo/rehearsals/eval-1/personas/bad.md': 'not valid front matter at all\n',
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true);
  assert.equal(res.pFiles.length, 0);
  assert.equal(res.skippedHistoricalCount, 1);
});

test('3. valid P-file (play.md) passes check-object and build-lore-index', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': VALID_PLAY(),
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, ['plays/demo/play.md']);
  assert.equal(res.objectCheck.exitCode, 0);
  assert.equal(res.loreCheck.exitCode, 0);
});

test('4. missing canonical heading fails check-object', { skip: SKIP_REASON }, async t => {
  const broken = VALID_PLAY().replace('## Stakes\n\nWhichever door closes first cannot reopen today.\n', '');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': broken,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
});

test('5. invalid front-matter type fails closed', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': '---\ntitle: Bad\ntype: bogus\n---\n\n## Stuff\n',
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
});

test('6. broken owner/relationship fails build-lore-index while check-object stays green', { skip: SKIP_REASON }, async t => {
  const badOwner = VALID_PLAY('plays/other/play.md');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': badOwner,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 0);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagCount > 0);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'owner-mismatch'));
});

test('7. missing required metadata (description) fails check-object', { skip: SKIP_REASON }, async t => {
  const noDesc = VALID_PLAY().replace('description: A minimal valid demo Play for template compliance testing.\n', '');
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/play.md': noDesc,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.objectCheck.exitCode, 1);
  assert.match(res.objectCheck.stderr, /description/);
});

test('8. playhouse.md (type: place) is selected and checked, by lore-index from step 5 of #550 on', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'playhouses/demo/playhouse.md': VALID_PLAYHOUSE,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.deepEqual(res.pFiles, ['playhouses/demo/playhouse.md']);
  assert.equal(res.objectCheck.ran, true);
  assert.equal(res.objectCheck.exitCode, 0, res.objectCheck.stderr);
  assert.equal(res.loreCheck.ran, true);
  // lore-index.ts knows playhouse.md from step 5 of #550 on. Until then it calls the file nobody's.
  const knowsPlayhouse = readFileSync(join(TOOLS_DIR, 'khai-dramaturg/scripts/lore-index.ts'), 'utf8').includes("'playhouse.md'");
  assert.deepEqual(res.loreCheck.diagnostics.map(d => d.code), knowsPlayhouse ? [] : ['owner-mismatch']);
  assert.equal(res.ok, knowsPlayhouse);
});

test('9. deleting play.md while an owned Persona remains fails build-lore-index', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {
    'plays/demo/play.md': VALID_PLAY(),
    'plays/demo/personas/hero.md': VALID_PERSONA('plays/demo/play.md'),
  }, {
    'plays/demo/play.md': null,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.deepEqual(res.deletedPaths, ['plays/demo/play.md']);
  assert.equal(res.loreCheck.ran, true);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'owner-mismatch' || d.code === 'missing-target'));
});

test('10. deleting a borrowed file breaks dependent consumer Play', { skip: SKIP_REASON }, async t => {
  const setup = makeRepo(t, {
    'plays/provider/play.md': VALID_PLAY('plays/provider/play.md', 'Provider Play'),
    'plays/provider/personas/hero.md': VALID_PERSONA('plays/provider/play.md'),
  }, {});
  const providerSha = setup.revision;
  const git = (...args) => execFileSync('git', args, { cwd: setup.dir, encoding: 'utf8' }).trim();
  const consumerPath = join(setup.dir, 'plays', 'consumer', 'play.md');
  mkdirSync(dirname(consumerPath), { recursive: true });
  writeFileSync(
    consumerPath,
    VALID_PLAY(
      'plays/consumer/play.md',
      'Consumer Play',
      `uses:\n  required:\n    - plays/provider/personas/hero.md\nlenders:\n  provider-play: ${providerSha}\n`,
    ),
    'utf8',
  );
  git('add', '-A');
  git('commit', '-q', '-m', 'add consumer');
  const base = git('rev-parse', 'HEAD');
  rmSync(join(setup.dir, 'plays', 'provider', 'personas', 'hero.md'));
  git('add', '-A');
  git('commit', '-q', '-m', 'delete borrowed hero');
  const revision = git('rev-parse', 'HEAD');

  const res = await runTemplateCheck({ repo: setup.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.deepEqual(res.deletedPaths, ['plays/provider/personas/hero.md']);
  assert.ok(res.dependentUnits.includes('plays/consumer'), JSON.stringify(res));
  assert.equal(res.loreCheck.ran, true);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'missing-target'));
});

test('11. renaming a referenced Pattern file breaks dependent consumer Play', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {
    'patterns/shared/play.md': VALID_PLAY('patterns/shared/play.md', 'Shared Pattern'),
    'patterns/shared/position/rule.md': VALID_POSITION(),
    'plays/consumer/play.md': VALID_PLAY(
      'plays/consumer/play.md',
      'Consumer Play',
      'uses:\n  required:\n    - patterns/shared/position/rule.md\n',
    ),
  }, {
    'patterns/shared/position/rule.md': null,
    'patterns/shared/position/rule-v2.md': VALID_POSITION('patterns/shared/play.md', 'Shared Rule'),
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.deepEqual(res.renamedPaths, [{ from: 'patterns/shared/position/rule.md', to: 'patterns/shared/position/rule-v2.md' }]);
  assert.ok(res.dependentUnits.includes('plays/consumer'), JSON.stringify(res));
  assert.equal(res.loreCheck.ran, true);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'missing-target'));
});

test('12. deleting a referenced Sourcebook fails build-lore-index', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {
    'plays/demo/sourcebook.md': VALID_SOURCEBOOK(),
    'plays/demo/play.md': VALID_PLAY('plays/demo/play.md', 'Demo Play', 'source: plays/demo/sourcebook.md#origin\n'),
  }, {
    'plays/demo/sourcebook.md': null,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.deepEqual(res.deletedPaths, ['plays/demo/sourcebook.md']);
  assert.equal(res.loreCheck.ran, true);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'missing-target'));
});

test('13. dangling lenders entry after dropping uses fails build-lore-index', { skip: SKIP_REASON }, async t => {
  const setup = makeRepo(t, {
    'plays/provider/play.md': VALID_PLAY('plays/provider/play.md', 'Provider Play'),
    'plays/provider/personas/hero.md': VALID_PERSONA('plays/provider/play.md'),
  }, {});
  const providerSha = setup.revision;
  const git = (...args) => execFileSync('git', args, { cwd: setup.dir, encoding: 'utf8' }).trim();
  const consumerPath = join(setup.dir, 'plays', 'consumer', 'play.md');
  mkdirSync(dirname(consumerPath), { recursive: true });
  writeFileSync(
    consumerPath,
    VALID_PLAY(
      'plays/consumer/play.md',
      'Consumer Play',
      `uses:\n  required:\n    - plays/provider/personas/hero.md\nlenders:\n  provider-play: ${providerSha}\n`,
    ),
    'utf8',
  );
  git('add', '-A');
  git('commit', '-q', '-m', 'add consumer with loan');
  const base = git('rev-parse', 'HEAD');
  writeFileSync(
    consumerPath,
    VALID_PLAY('plays/consumer/play.md', 'Consumer Play', `lenders:\n  provider-play: ${providerSha}\n`),
    'utf8',
  );
  git('add', '-A');
  git('commit', '-q', '-m', 'drop uses leave dangling lender');
  const revision = git('rev-parse', 'HEAD');

  const res = await runTemplateCheck({ repo: setup.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.equal(res.loreCheck.ran, true);
  assert.equal(res.loreCheck.exitCode, 1);
  assert.ok(res.loreCheck.diagnostics.some(d => d.code === 'unused-lender'));
});

test('14. deleting a standalone unreferenced Play passes cleanly', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {
    'plays/orphan/play.md': VALID_PLAY('plays/orphan/play.md', 'Orphan Play'),
  }, {
    'plays/orphan/play.md': null,
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.deletedPaths, ['plays/orphan/play.md']);
  assert.equal(res.dependentUnits.length, 0);
});

test('15. valid P-file at an arbitrary non-conventional folder passes', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {
    'plays/demo/play.md': VALID_PLAY(),
  }, {
    'plays/demo/cast/villagers/hero.md': VALID_PERSONA('plays/demo/play.md'),
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, ['plays/demo/cast/villagers/hero.md']);
});

test('16. malformed front matter outside conventional folders fails closed', { skip: SKIP_REASON }, async t => {
  const { dir, base, revision } = makeRepo(t, {}, {
    'plays/demo/cast/hero.md': '---\ntitle: Broken\n',
  });
  const res = await runTemplateCheck({ repo: dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base, revision });
  assert.equal(res.ok, false);
  assert.deepEqual(res.pFiles, ['plays/demo/cast/hero.md']);
  assert.equal(res.objectCheck.exitCode, 1);
});

test('17. untyped files outside conventional folders fail closed', { skip: SKIP_REASON }, async t => {
  const r1 = makeRepo(t, {}, {
    'plays/demo/cast/hero.md': '---\ntitle: No Type\n---\n\n## Identity\n\nA watchman.\n',
  });
  const res1 = await runTemplateCheck({ repo: r1.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r1.base, revision: r1.revision });
  assert.equal(res1.ok, false);
  assert.deepEqual(res1.pFiles, ['plays/demo/cast/hero.md']);
  assert.equal(res1.objectCheck.exitCode, 1);

  const r2 = makeRepo(t, {}, {
    'plays/demo/notes/plain.md': '# Just plain markdown without front matter\n',
  });
  const res2 = await runTemplateCheck({ repo: r2.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r2.base, revision: r2.revision });
  assert.equal(res2.ok, false);
  assert.deepEqual(res2.pFiles, ['plays/demo/notes/plain.md']);
  assert.equal(res2.objectCheck.exitCode, 1);
});

test('18. removing type from an existing arbitrary-path P-file fails closed (M, non-P collection, and R)', { skip: SKIP_REASON }, async t => {
  const noType = VALID_PERSONA('plays/demo/play.md').replace('type: persona\n', '');

  const r1 = makeRepo(t, { 'plays/demo/cast/hero.md': VALID_PERSONA() }, { 'plays/demo/cast/hero.md': noType });
  const res1 = await runTemplateCheck({ repo: r1.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r1.base, revision: r1.revision });
  assert.equal(res1.ok, false);
  assert.deepEqual(res1.pFiles, ['plays/demo/cast/hero.md']);
  assert.equal(res1.objectCheck.exitCode, 1);

  const r2 = makeRepo(t, { 'productions/prod-1/custom/hero.md': VALID_PERSONA() }, { 'productions/prod-1/custom/hero.md': noType });
  const res2 = await runTemplateCheck({ repo: r2.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r2.base, revision: r2.revision });
  assert.equal(res2.ok, false);
  assert.deepEqual(res2.pFiles, ['productions/prod-1/custom/hero.md']);
  assert.equal(res2.objectCheck.exitCode, 1);

  const r3 = makeRepo(t, { 'plays/demo/cast/hero.md': VALID_PERSONA() }, { 'plays/demo/cast/hero.md': null, 'plays/demo/misc/hero.md': noType });
  const res3 = await runTemplateCheck({ repo: r3.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r3.base, revision: r3.revision });
  assert.equal(res3.ok, false);
  assert.deepEqual(res3.pFiles, ['plays/demo/misc/hero.md']);
  assert.deepEqual(res3.renamedPaths, [{ from: 'plays/demo/cast/hero.md', to: 'plays/demo/misc/hero.md' }]);
  assert.equal(res3.objectCheck.exitCode, 1);
});

test('19. filename-exception smuggling (README.md, non-LORE sourcebook.md, Play repertoire.md) fails closed', { skip: SKIP_REASON }, async t => {
  for (const [rel, body] of [
    ['plays/demo/README.md', 'Disguised file\n'],
    ['plays/demo/README.md', '---\nowner: plays/demo/play.md\n---\n\n# Disguised file\n'],
    ['plays/demo/personas/README.md', '# Disguised file\n'],
    ['plays/demo/personas/AGENTS.md', '# Disguised file\n'],
    ['plays/demo/readme.md', '# Disguised file\n'],
    ['plays/demo/sourcebook.md', '# Not a LORE sourcebook\n'],
    ['plays/demo/repertoire.md', '# Demo Repertoire\n'],
  ]) {
    const r = makeRepo(t, {}, { [rel]: body });
    const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
    assert.equal(res.ok, false, `expected ${rel} to fail closed`);
    assert.deepEqual(res.pFiles, [rel]);
    assert.equal(res.objectCheck.exitCode, 1);
  }
});

test('20. legitimate authoritative non-P documents preserved; invalid lore: 2 fails closed', { skip: SKIP_REASON }, async t => {
  const okRepo = makeRepo(t, {}, {
    'plays/demo/sourcebook.md': VALID_SOURCEBOOK(1),
    'playhouses/demo/repertoire.md': '# Demo Repertoire\n\nEmpty.\n',
    'productions/prod-1/performance-promptbook.md': VALID_PROMPTBOOK,
    'plays/README.md': '# Plays\n\nCollection overview.\n',
  });
  const okRes = await runTemplateCheck({ repo: okRepo.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: okRepo.base, revision: okRepo.revision });
  assert.equal(okRes.ok, true, JSON.stringify(okRes, null, 2));
  assert.deepEqual(okRes.pFiles, []);

  const badSb = makeRepo(t, {}, {
    'plays/demo/sourcebook.md': VALID_SOURCEBOOK(2),
  });
  const badRes = await runTemplateCheck({ repo: badSb.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: badSb.base, revision: badSb.revision });
  assert.equal(badRes.ok, false);
  assert.equal(badRes.loreCheck.ran, true);
  assert.equal(badRes.loreCheck.exitCode, 1);
});

const STANDING_POSITION = (title = 'Critic') => `---
title: ${title}
type: position
language: en
---

## Taxonomy

Theatrical standing → ${title}.

## Owner

The demo Company.

## Has

A standing apart from the applause.

## Obligations

Hold the impression beside the thing that gave rise to it.

## Loses

The shelter of agreement.

## Drives

The wish to be moved meets the wish not to be carried away.
`;

test('21. company/: Positions are checked, the overview and the chart pass', { skip: SKIP_REASON }, async t => {
  const r = makeRepo(t, {}, {
    'company/critic.md': STANDING_POSITION(),
    'company/README.md': '# The Company\n\n[Critic](critic.md)\n',
    'company/company.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>\n',
    'company/commissions/c1/brief.md': '# Brief\n',
  });
  const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, ['company/critic.md']);
  assert.deepEqual(res.touchedUnits, ['company']);
  assert.equal(res.loreCheck.ran, true);
});

test('21b. company/post/: a letter is correspondence and no P-file', { skip: SKIP_REASON }, async t => {
  const r = makeRepo(t, {}, { 'company/post/critic/2026-12/28-impresario-1.md': 'Position: Impresario, wish | a word | for the record\n' });
  const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, []);
});

test('21c. company/meetings/: a meeting is a record of the Company and no P-file', { skip: SKIP_REASON }, async t => {
  const r = makeRepo(t, {}, {
    'company/meetings/whose-turn/question.md': '---\nfrom: intendant\nwith: [tech-table]\nsubject: "whose turn"\ndecides: together\ncloses: "each has spoken"\n---\n\nWhose turn is it?\n',
    'company/meetings/whose-turn/tech-table.md': '---\nfrom: tech-table\n---\n\nMine.\n',
    'company/meetings/whose-turn/conclusion.md': '---\nfrom: intendant\n---\n\nTech Table takes it.\n',
  });
  const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, []);
});

test('21d. company/register/: a line of the register is no P-file', { skip: SKIP_REASON }, async t => {
  const r = makeRepo(t, {}, { 'company/register/ear/1.md': '---\nid: 1\naddress: ear\nstep: opened\n---\n\nSome words.\n' });
  const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  assert.equal(res.ok, true, JSON.stringify(res, null, 2));
  assert.deepEqual(res.pFiles, []);
});

test('22. company/: everything else fails closed, the overview exception included', { skip: SKIP_REASON }, async t => {
  for (const [rel, body] of [
    ['company/critic.md', STANDING_POSITION().replace('## Loses', '## Costs')],
    ['company/critic.md', STANDING_POSITION().replace('type: position\n', '')],
    ['company/notes.md', '# Notes\n'],
    ['company/README.md', 'No heading.\n'],
    ['company/README.md', '---\ntitle: Overview\nowner: company/critic.md\n---\n\n# The Company\n'],
    ['company/README.md', '---\ntitle: Overview\ntype: position\n---\n\n# The Company\n'],
    ['company/README.md', '---\nbroken\n---\n\n# The Company\n'],
    ['company/deeper/README.md', '# The Company\n'],
    ['playhouses/demo/company/deeper/README.md', '# The Company\n'],
    ['plays/demo/company/README.md', '# The Company\n'],
  ]) {
    const r = makeRepo(t, {}, { [rel]: body });
    const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
    assert.equal(res.ok, false, `expected ${rel} to fail closed: ${JSON.stringify(body)}`);
    assert.deepEqual(res.pFiles, [rel]);
  }

  // A Position can't turn into the overview.
  const r = makeRepo(t, { 'company/critic.md': STANDING_POSITION() }, { 'company/critic.md': null, 'company/README.md': `# Critic\n${STANDING_POSITION().split('---\n')[2]}` });
  const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  assert.equal(res.ok, false);
});

test('23. company/README.md may name its casting, and the lore check reads it', { skip: SKIP_REASON }, async t => {
  const overview = target => `---\nlanguage: en\nuses:\n  sections:\n    critic:\n      required:\n        - ${target}\n---\n\n# The Company\n\n## Critic\n\nSomebody sits here.\n`;
  const run = async target => {
    const r = makeRepo(t, { 'company/critic.md': STANDING_POSITION() }, { 'company/README.md': overview(target) });
    return await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  };
  const good = await run('company/critic.md');
  assert.equal(good.ok, true, JSON.stringify(good, null, 2));
  assert.deepEqual(good.pFiles, []);
  assert.equal(good.loreCheck.ran, true);
  assert.equal((await run('company/nobody.md')).ok, false, 'a casting that names a missing file is refused');
});

test('24. the doors of a unit, README.md and AGENTS.md at its root, need no type', { skip: SKIP_REASON }, async t => {
  for (const unit of ['plays/demo', 'patterns/demo', 'playhouses/demo']) {
    const r = makeRepo(t, {}, { [`${unit}/README.md`]: '# Demo\n\nCome in.\n', [`${unit}/AGENTS.md`]: '# Working here\n' });
    const res = await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
    assert.equal(res.ok, true, JSON.stringify(res, null, 2));
    assert.deepEqual(res.pFiles, []);
  }
});

test('25. a Playhouse has a Company of its own, checked like the one at the root', { skip: SKIP_REASON }, async t => {
  const at = 'playhouses/demo/company';
  const run = async position => {
    const r = makeRepo(t, {}, { [`${at}/README.md`]: '# Das Ensemble\n\n[Gastgeber](gastgeber.md)\n', [`${at}/gastgeber.md`]: position });
    return await runTemplateCheck({ repo: r.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: r.base, revision: r.revision });
  };
  const good = await run(STANDING_POSITION('Host'));
  assert.equal(good.ok, true, JSON.stringify(good, null, 2));
  assert.deepEqual(good.pFiles, [`${at}/gastgeber.md`]);
  assert.equal((await run(STANDING_POSITION('Host').replace('## Loses', '## Costs'))).ok, false);
});

test('26. front-matter parsing uses yaml 2.9.1 for flow style, escapes, comments, aliases, duplicate keys, and tabs', { skip: SKIP_REASON }, async t => {
  // Direct parseFrontMatter assertions for quoted colon, escapes, Unicode escapes, inline # comment, flow style, aliases, duplicate keys
  const quotedColon = parseFrontMatter('---\ntitle: "Act I: The Pea"\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(quotedColon.errors, []);
  assert.equal(quotedColon.data.title, 'Act I: The Pea');

  const escapedQuotes = parseFrontMatter('---\ntitle: "Act I: \\"The Pea\\""\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(escapedQuotes.errors, []);
  assert.equal(escapedQuotes.data.title, 'Act I: "The Pea"');

  const commentedTitle = parseFrontMatter('---\ntitle: "Act I: The Pea" # opening\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(commentedTitle.errors, []);
  assert.equal(commentedTitle.data.title, 'Act I: The Pea');

  const unquotedComment = parseFrontMatter('---\ntitle: Act I # opening\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(unquotedComment.errors, []);
  assert.equal(unquotedComment.data.title, 'Act I');

  const unicodeTitle = parseFrontMatter('---\ntitle: "\\u0041ct I"\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(unicodeTitle.errors, []);
  assert.equal(unicodeTitle.data.title, 'Act I');

  const emptyFm = parseFrontMatter('---\n---\n', { toolsDir: TOOLS_DIR });
  assert.deepEqual(emptyFm.errors, []);
  assert.deepEqual(emptyFm.data, {});

  // Flow-style sourcebook recognized cleanly
  const flowSb = makeRepo(t, {}, {
    'plays/demo/sourcebook.md': '---\n{ lore: 1, language: en }\n---\n\n## Line of Work\n\nDemo.\n\n## Origin\n\nOriginal.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNone.\n',
  });
  const sbRes = await runTemplateCheck({ repo: flowSb.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: flowSb.base, revision: flowSb.revision });
  assert.equal(sbRes.ok, true, JSON.stringify(sbRes, null, 2));
  assert.deepEqual(sbRes.pFiles, []);

  // Flow-style P-file with quoted colon and escaped quotes in title passes check-object and build-lore-index
  const flowPlay = VALID_PLAY().replace(
    /^---[\s\S]*?---/,
    '---\n{ title: "Act I: \\"The Pea\\"", type: play, description: "A minimal valid demo Play for template compliance testing.", language: en, owner: plays/demo/play.md }\n---',
  );
  const fpRepo = makeRepo(t, {}, { 'plays/demo/play.md': flowPlay });
  const fpRes = await runTemplateCheck({ repo: fpRepo.dir, toolsDir: TOOLS_DIR, registry: REGISTRY, base: fpRepo.base, revision: fpRepo.revision });
  assert.equal(fpRes.ok, true, JSON.stringify(fpRes, null, 2));
  assert.deepEqual(fpRes.pFiles, ['plays/demo/play.md']);

  // classifyPath edge cases the hand-written parser got wrong
  const loreBody = '\n## Line of Work\n\nDemo.\n\n## Origin\n\nOriginal.\n\n## Restrictions\n\nNone.\n\n## Encoding\n\nNone.\n';
  assert.deepEqual(
    classifyPath('plays/demo/cast/hero.md', '---\n{ type: persona, title: "Act I: The Pea" }\n---\n', []),
    { check: true, reason: 'front-matter-type:persona', type: 'persona', hasRelations: false },
  );
  assert.deepEqual(
    classifyPath('plays/demo/cast/hero.md', '---\ntype: "\\u0070lay"\n---\n', []),
    { check: true, reason: 'front-matter-type:play', type: 'play', hasRelations: false },
  );
  assert.deepEqual(
    classifyPath('plays/demo/cast/hero.md', '---\ntype: play # active play\n---\n', []),
    { check: true, reason: 'front-matter-type:play', type: 'play', hasRelations: false },
  );

  // YAML aliases, duplicate keys, and leading tabs must fail closed as malformed-front-matter
  assert.equal(
    classifyPath('plays/demo/sourcebook.md', `---\na: &x foo\nb: *x\n---\n${loreBody}`, []).reason,
    'malformed-front-matter',
  );
  const dupType = classifyPath('plays/demo/cast/hero.md', '---\ntype: play\ntype: persona\n---\n', []);
  assert.equal(dupType.reason, 'malformed-front-matter');
  assert.equal(dupType.type, undefined);
  assert.equal(
    classifyPath('plays/demo/sourcebook.md', `---\nlanguage: en\nlanguage: de\n---\n${loreBody}`, []).reason,
    'malformed-front-matter',
  );
  assert.equal(
    classifyPath('plays/demo/sourcebook.md', `---\n\tlore: 1\n---\n${loreBody}`, []).reason,
    'malformed-front-matter',
  );

  // Flow-style owner in company/README.md must not bypass the overview exception
  const flowOverview = classifyPath('company/README.md', '---\n{ owner: company/critic.md }\n---\n\n# The Company\n', []);
  assert.equal(flowOverview.check, true);
  assert.notEqual(flowOverview.reason, 'authoritative-company-overview');
});

