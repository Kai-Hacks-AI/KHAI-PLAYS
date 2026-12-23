import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Adapted from the earlier r1b-diff harness. Both checkers judge real Git
// objects and PR events, with the old and new names for registered R1 cases.
const delivery = dirname(fileURLToPath(import.meta.url));
const root = dirname(delivery);
const cwd = mkdtempSync(join(delivery, '.r1b-diff-'));
const baseline = '38b8980';
const env = { ...process.env, GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'diff@example.invalid',
  GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'diff@example.invalid' };
const git = (args, input, workdir = cwd) =>
  execFileSync('git', args, { cwd: workdir, input, env, encoding: 'utf8' }).trim();
const blobs = new Map();
function commit(files, ...parents) {
  git(['read-tree', '--empty']);
  const entries = [];
  for (const [path, contents] of Object.entries(files)) {
    if (contents === null) continue;
    if (!blobs.has(contents)) blobs.set(contents, git(['hash-object', '-w', '--stdin'], contents));
    entries.push(`100644 ${blobs.get(contents)}\t${path}\0`);
  }
  git(['update-index', '-z', '--index-info'], entries.join(''));
  return git(['commit-tree', git(['write-tree']), ...parents.flatMap(parent => ['-p', parent]), '-m', 'fixture']);
}

try {
  const snapshot = join(cwd, 'baseline');
  mkdirSync(snapshot);
  const oldChecker = join(snapshot, 'check.mjs');
  writeFileSync(oldChecker, git(['show', `${baseline}:delivery/check.mjs`], undefined, root));
  writeFileSync(join(snapshot, 'units.json'), git(['show', `${baseline}:delivery/units.json`], undefined, root));
  const installed = join(delivery, 'check.mjs');
  const registry = JSON.parse(readFileSync(join(delivery, 'units.json')));
  git(['init', '-q']);

  const opera = 'playmaking/opera';
  const unit = 'plays/the-last-tolt';
  const rehearsal = 'rehearsal/free/scope';
  const registration = 'delivery/commissions/test.json';
  const historical = [
    `${opera}/evaluation/study/record.md`, `${opera}/rehearsals/record.md`,
    `${unit}/performances/concert.md`, `${unit}/rehearsals/record.md`,
    'playmaking/evidence/study/record.md',
  ];
  const digest = 'a'.repeat(64);
  const initial = {
    [`${opera}/skills/voice/SKILL.md`]: 'skill source',
    [`${opera}/material/notes.md`]: 'notes',
    [`${opera}/architecture/plan.md`]: 'plan',
    [`${opera}/foundations/intent.md`]: 'intent',
    [`${opera}/raw-sha256.txt`]: `${digest}  listed.txt\n`,
    [`${opera}/listed.txt`]: 'listed file',
    [`${opera}/raw/log.csv`]: 'raw',
    ...Object.fromEntries(historical.map(path => [path, 'historical'])),
  };
  const oldCollector = 'repertoire/playmaking.opera/diff';
  const base = commit(initial);
  git(['update-ref', 'refs/remotes/origin/main', base]);
  const eventPath = join(cwd, '.git', 'event.json');
  function verdict(checker, from, to, base, head, merge, fork) {
    writeFileSync(eventPath, JSON.stringify({
      number: 2, repository: { default_branch: 'main' }, pull_request: {
        base: { ref: to, sha: base, repo: { id: 1 } }, head: { ref: from, sha: head, repo: { id: fork ? 2 : 1 } },
      },
    }));
    const result = spawnSync(process.execPath, [checker], {
      cwd, env: { ...env, GITHUB_EVENT_PATH: eventPath, GITHUB_SHA: merge }, encoding: 'utf8',
    });
    if (result.error) throw result.error;
    const pass = /^Delivery route passed: (.+)\.$/m.exec(result.stdout)?.[1];
    if (result.status === 0 && pass) return pass;
    if (result.status === 1 && /^Delivery route refused:/m.test(result.stderr)) return 'refused';
    throw new Error(result.stdout + result.stderr);
  }

  const counts = { cases: 0, bothPass: 0, bothRefuse: 0, differences: 0 };
  function compare({ label, files, parent = base, head, legacy, candidate = legacy, fork = false }) {
    head ??= commit(files, parent);
    const merge = git(['commit-tree', `${head}^{tree}`, '-p', parent, '-p', head, '-m', 'PR']);
    const before = verdict(oldChecker, ...legacy, parent, head, merge, fork);
    const after = verdict(installed, ...candidate, parent, head, merge, fork);
    counts.cases++;
    if (before !== after) {
      counts.differences++;
      console.error(`${label}: ${before} → ${after}`);
    } else if (before === 'refused') counts.bothRefuse++;
    else counts.bothPass++;
  }

  for (const path of Object.keys(initial).filter(path => path.startsWith(`${opera}/`))) {
    for (const [action, contents] of [['edit', 'changed'], ['delete', null]]) {
      const files = { ...initial, [path]: contents };
      for (const legacy of [['work/edit', oldCollector], [oldCollector, 'main'], ['hotfix/edit', oldCollector]]) {
        compare({ label: `${action} ${path} via ${legacy.join(' → ')}`, files, legacy });
      }
    }
  }
  for (const path of [`${opera}/skills/voice/new.md`, `${opera}/evaluation/study/new.md`, `${opera}/rehearsals/new.md`,
    `${opera}/skills/voice/skill.md`, 'plays/a/work.md', 'delivery/notes.md']) {
    const files = { ...initial, [path]: 'added', [`${opera}/combined.md`]: 'added' };
    compare({ label: `add ${path}`, files, legacy: ['work/edit', oldCollector] });
    compare({ label: `fork Opening ${path}`, files, legacy: [oldCollector, 'main'], fork: true });
  }
  const collectorFiles = { ...initial, [`${opera}/local.md`]: 'approved work' };
  const collectorTip = commit(collectorFiles, base);
  const incomingFiles = { ...initial, 'delivery/notes.md': 'from tip' };
  const tip = commit(incomingFiles, base);
  git(['update-ref', 'refs/remotes/origin/main', tip]);
  for (const patch of [{}, { [`${opera}/local.md`]: 'resolution' }, { [`${opera}/listed.txt`]: 'overwritten' },
    { [`${opera}/local.md`]: null }, { 'delivery/notes.md': 'different' }]) {
    const head = commit({ ...collectorFiles, ...incomingFiles, ...patch }, collectorTip, tip);
    compare({ label: 'legacy Sync ' + JSON.stringify(patch), head, parent: collectorTip, legacy: ['work/sync', oldCollector] });
  }
  for (const path of historical.filter(path => !path.startsWith(opera))) {
    const registeredUnit = path.startsWith('plays/') ? unit : 'playmaking/evidence/study';
    const files = { ...initial, [registration]: JSON.stringify({ rehearsal, unit: registeredUnit, issue: 1 }),
      'delivery/units.json': JSON.stringify(registry) };
    const parent = commit(files, base);
    git(['update-ref', 'refs/remotes/origin/main', parent]);
    for (const [target, contents] of [[path, 'replacement'], [path, null], [`${dirname(path).replaceAll('\\', '/')}/new.md`, 'added']]) {
      compare({ label: `R1 protection ${target}`, parent, files: { ...files, [target]: contents },
        legacy: [`workshop/${registeredUnit}/diff/edit`, `rehearsal/${registeredUnit}/diff`],
        candidate: ['workshop/free/scope/edit', rehearsal] });
    }
  }
  console.log(JSON.stringify(counts));
  if (counts.differences) process.exitCode = 1;
} finally {
  if (dirname(resolve(cwd)) !== resolve(delivery)) throw new Error('Unexpected differential fixture directory.');
  rmSync(cwd, { force: true, recursive: true });
}
