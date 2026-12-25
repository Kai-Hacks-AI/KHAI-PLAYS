// Independent cases for commission #387, written from its text before reading any implementation.
// Copy into playmaking/opera/skills/khai-dramaturg/scripts/ and run: node --test loan-check.test.ts
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test, { type TestContext } from 'node:test';

const cli = join(dirname(fileURLToPath(import.meta.url)), 'build-lore-index.ts');
const persona = 'houses/andersen/personas/hans-christian-andersen.md';
const host = 'plays/meeting/play.md';
const link = `../../${persona}`;
const loanCodes = ['missing-lender-revision', 'invalid-lender-revision', 'lender-target-changed'];

function repository(t: TestContext) {
  const repo = mkdtempSync(join(tmpdir(), 'loan-'));
  t.after(() => rmSync(repo, { recursive: true, force: true }));
  const git = (...args: string[]) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  git('init', '-q', '-b', 'main');
  for (const [key, value] of [['core.autocrlf', 'false'], ['user.name', 'F'], ['user.email', 'f@example.invalid'], ['commit.gpgsign', 'false'], ['tag.gpgsign', 'false']]) git('config', key, value);
  const commit = (files: Record<string, string>) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(repo, path)), { recursive: true });
      writeFileSync(join(repo, path), text);
    }
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', 'x');
    return git('rev-parse', 'HEAD');
  };
  const lent = commit({
    [persona]: '# Hans Christian Andersen\n\n## Projection\n\nFirst.\n',
    'houses/andersen/house.md': '# Andersen House\n\n[Andersen](personas/hans-christian-andersen.md)\n',
    'houses/grimm/personas/jacob.md': '# Jacob\n\n## Projection\n\nJacob.\n',
  });
  return { repo, git, commit, lent };
}

function scan(repo: string, args: string[] = [], revision = 'HEAD') {
  const sha = execFileSync('git', ['rev-parse', revision], { cwd: repo, encoding: 'utf8' }).trim();
  const result = spawnSync(process.execPath, [cli, '--repo', repo, '--revision', sha, ...args], { encoding: 'utf8' });
  const index = JSON.parse(result.stdout);
  const only = (items: { code: string }[]) => items.filter(item => loanCodes.includes(item.code));
  return { status: result.status, stderr: result.stderr, index, diagnostics: only(index.diagnostics), gaps: only(index.gaps) } as {
    status: number; stderr: string; index: any; diagnostics: any[]; gaps: any[];
  };
}

const borrow = (body: string, lender = '') => `# Meeting\n\n## Estate\n\nOurs.\n${lender ? `\n- Lender: ${lender}\n` : ''}\n## Company\n\n${body}\n`;
const uses = `- Uses (required) [Andersen](${link}#projection)`;
const table = `| Role | Persona |\n|---|---|\n| Guest | [Andersen](${link}) |`;
const codes = (items: { code: string }[]) => items.map(item => item.code);
const clean = (result: ReturnType<typeof scan>) => {
  assert.deepEqual(result.index.diagnostics, []);
  assert.deepEqual(result.gaps, []);
  assert.equal(result.status, 0);
};

test('T1 valid loan, unchanged', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.lent}`) });
  clean(scan(r.repo));
});

test('T2 revision that does not exist', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${'0'.repeat(40)}`) });
  const result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['invalid-lender-revision']);
  assert.match(JSON.stringify(result.diagnostics), /not-commit/);
  assert.equal(result.status, 1);
  assert.equal(result.stderr, '');
});

test('T3 no Lender line', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses) });
  const result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['missing-lender-revision']);
  assert.equal(result.status, 1);
});

test('T4 Persona changed after the loan is a gap that names all three ids', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.lent}`) });
  const before = r.git('rev-parse', `HEAD:${persona}`);
  r.commit({ [persona]: '# Hans Christian Andersen\n\n## Projection\n\nSecond.\n' });
  const after = r.git('rev-parse', `HEAD:${persona}`);
  const result = scan(r.repo);
  assert.deepEqual(result.diagnostics, []);
  assert.deepEqual(codes(result.gaps), ['lender-target-changed']);
  for (const id of [r.lent, before, after]) assert.ok(JSON.stringify(result.gaps).includes(id), `names ${id}`);
  assert.equal(result.status, 0);
});

test('T5 another file of the House changed', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.lent}`) });
  r.commit({ 'houses/andersen/personas/other.md': '# Other\n' });
  clean(scan(r.repo));
});

test('T6 external lender keeps its behaviour', t => {
  const r = repository(t);
  const lender = repository(t);
  r.commit({ [host]: `# Meeting\n\n## Estate\n\n- Lender: quellen at ${lender.lent}\n\n## Company\n\n- Uses (required) [A](lender:quellen/${persona}#projection)\n` });
  assert.ok(codes(scan(r.repo).index.gaps).includes('unavailable-lender') || codes(scan(r.repo).index.diagnostics).includes('unavailable-lender'));
  const supplied = (revision: string) => scan(r.repo, ['--lender', JSON.stringify({ name: 'quellen', repo: lender.repo, revision })]);
  clean(supplied(lender.lent));
  const other = lender.commit({ 'houses/andersen/x.md': '# X\n' });
  assert.match(JSON.stringify(supplied(other).index), /lender-revision-mismatch/);
});

test('T7 to T9 Company table link', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(table) });
  let result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['missing-lender-revision']);
  assert.equal(result.status, 1);
  r.commit({ [host]: borrow(table, `andersen-house at ${'0'.repeat(40)}`) });
  result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['invalid-lender-revision']);
  assert.equal(result.status, 1);
  r.commit({ [host]: borrow(table, `andersen-house at ${r.lent}`), [persona]: '# Changed\n' });
  result = scan(r.repo);
  assert.deepEqual(codes(result.gaps), ['lender-target-changed']);
  assert.equal(result.status, 0);
});

test('T10 commit on an unmerged branch', t => {
  const r = repository(t);
  r.git('checkout', '-q', '-b', 'side');
  const side = r.commit({ 'houses/andersen/personas/new.md': '# New\n' });
  r.git('checkout', '-q', 'main');
  r.commit({ [host]: borrow(uses, `andersen-house at ${side}`) });
  const result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['invalid-lender-revision']);
  assert.match(JSON.stringify(result.diagnostics), /not-in-history/);
  assert.equal(result.status, 1);
});

for (const [name, body] of Object.entries({
  full: `See [Andersen][a].\n\n[a]: ${link}`,
  collapsed: `See [Andersen][].\n\n[andersen]: ${link}`,
  shortcut: `See [Andersen].\n\n[andersen]: ${link}`,
})) {
  test(`T11 reference link, ${name}`, t => {
    const r = repository(t);
    r.commit({ [host]: borrow(body) });
    assert.deepEqual(codes(scan(r.repo).diagnostics), ['missing-lender-revision']);
    r.commit({ [host]: borrow(body, `andersen-house at ${'0'.repeat(40)}`) });
    assert.deepEqual(codes(scan(r.repo).diagnostics), ['invalid-lender-revision']);
    r.commit({ [host]: borrow(body, `andersen-house at ${r.lent}`), [persona]: '# Changed\n' });
    assert.deepEqual(codes(scan(r.repo).gaps), ['lender-target-changed']);
  });
}

// Beyond the eleven.
test('X1 path did not exist at the revision', t => {
  const r = repository(t);
  r.commit({ 'houses/andersen/personas/late.md': '# Late\n', [host]: borrow('[L](../../houses/andersen/personas/late.md)', `andersen-house at ${r.lent}`) });
  const result = scan(r.repo);
  assert.deepEqual(codes(result.diagnostics), ['invalid-lender-revision']);
  assert.match(JSON.stringify(result.diagnostics), /missing-path/);
});
test('X2 short house name is accepted', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen at ${r.lent}`) });
  clean(scan(r.repo));
});
test('X3 another House does not count as the lender', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `grimm-house at ${r.lent}`) });
  assert.deepEqual(codes(scan(r.repo).diagnostics), ['missing-lender-revision']);
});
test('X4 a Lender line outside Estate, Owner and Origin does not count', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(`- Lender: andersen-house at ${r.lent}\n${uses}`) });
  assert.deepEqual(codes(scan(r.repo).diagnostics), ['missing-lender-revision']);
});
test('X5 an annotated tag is not a commit', t => {
  const r = repository(t);
  r.git('tag', '-a', 'v1', '-m', 'v1');
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.git('rev-parse', 'v1')}`) });
  assert.match(JSON.stringify(scan(r.repo).diagnostics), /not-commit/);
});
test('X6 encoded and dotted paths reach the same Persona', t => {
  const r = repository(t);
  r.commit({ [host]: borrow('[A](../../houses/andersen/personas/hans%2Dchristian%2Dandersen.md)\n\n[B](./../../houses/andersen/../andersen/personas/hans-christian-andersen.md)') });
  const result = scan(r.repo);
  assert.ok(result.diagnostics.length >= 1);
  assert.ok(result.diagnostics.every(item => item.code === 'missing-lender-revision'));
});
test('X7 one House borrowing from another needs a revision, its own files do not', t => {
  const r = repository(t);
  r.commit({ 'houses/grimm/personas/wilhelm.md': `# Wilhelm\n\n## Owner\n\nGrimm House.\n\n[Andersen](../../andersen/personas/hans-christian-andersen.md)\n[Jacob](jacob.md)\n` });
  assert.deepEqual(codes(scan(r.repo).diagnostics), ['missing-lender-revision']);
});
test('X8 House index files are free', t => {
  const r = repository(t);
  r.commit({ [host]: borrow('[House](../../houses/andersen/house.md)') });
  clean(scan(r.repo));
});
test('X9 code, comments and web links are not loans', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(`\`[A](${link})\`\n\n<!-- [A](${link}) -->\n\n\`\`\`md\n[A](${link})\n\`\`\`\n\n[W](https://example.org/${persona})`) });
  clean(scan(r.repo));
});
test('X10 two different revisions for one House', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.lent}\n- Lender: andersen-house at ${'0'.repeat(40)}`) });
  assert.ok(codes(scan(r.repo).diagnostics).includes('invalid-lender-revision'));
});
test('X11 the same Persona linked five times is reported readably', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(Array(5).fill(`[A](${link})`).join('\n\n')) });
  const { diagnostics } = scan(r.repo);
  assert.ok(diagnostics.length === 1 || new Set(diagnostics.map(item => item.location)).size === diagnostics.length);
});
test('X12 Persona removed since the loan', t => {
  const r = repository(t);
  r.git('rm', '-q', persona);
  r.commit({ [host]: borrow(table, `andersen-house at ${r.lent}`) });
  const { index, status } = scan(r.repo);
  assert.ok(index.diagnostics.length + index.gaps.length > 0, `silent, exit ${status}`);
});
test('X13 a shallow clone does not pass silently', t => {
  const r = repository(t);
  r.commit({ [host]: borrow(uses, `andersen-house at ${r.lent}`) });
  const shallow = join(r.repo, '..', `${r.repo.split(/[\\/]/).at(-1)}-shallow`);
  t.after(() => rmSync(shallow, { recursive: true, force: true }));
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(r.repo).href, shallow], { stdio: 'ignore' });
  const result = scan(shallow);
  assert.deepEqual(codes(result.diagnostics), ['invalid-lender-revision']);
  assert.equal(result.stderr, '');
});
test('X14 Production only with --scope productions', t => {
  const r = repository(t);
  r.commit({ 'productions/meeting/production.md': `# P\n\n## Estate\n\nOurs.\n\n[A](${link})\n` });
  clean(scan(r.repo));
  assert.deepEqual(codes(scan(r.repo, ['--scope', 'productions', '--scope', 'houses']).diagnostics), ['missing-lender-revision']);
});
for (const name of ['Jacob.md', 'hans_christian.md', 'h-c-[1].md']) {
  test(`X15 file name ${name} is checked like any other`, t => {
    const r = repository(t);
    r.commit({ [`houses/andersen/personas/${name}`]: '# P\n', [host]: borrow(`[P](<../../houses/andersen/personas/${name}>)`) });
    assert.deepEqual(codes(scan(r.repo).diagnostics), ['missing-lender-revision']);
  });
}
