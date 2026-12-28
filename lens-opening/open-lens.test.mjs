import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = join(dirname(fileURLToPath(import.meta.url)), 'open-lens.mjs');

// A small clone with one lens, tested and not closed yet. change(files) may alter it before the commit.
function lens(t, name, change = () => {}) {
  const folder = mkdtempSync(join(tmpdir(), 'open-lens-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const git = (...args) => {
    const done = spawnSync('git', ['-C', folder, '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8', windowsHide: true });
    assert.equal(done.status, 0, done.stderr);
    return done.stdout.trim();
  };
  const commit = files => {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(folder, path)), { recursive: true }); writeFileSync(join(folder, path), text); }
    git('add', '-A'); git('commit', '-qm', 'x');
    return git('rev-parse', 'HEAD');
  };
  const unit = `patterns/${name}`;
  const registration = `delivery/commissions/patterns-${name}.json`;
  git('init', '-q'); git('config', 'user.name', 'Test'); git('config', 'user.email', 'test@example.invalid');
  git('update-ref', 'refs/remotes/origin/repertoire', commit({ [registration]: `{"rehearsal":"rehearsal/${unit}","unit":"${unit}","issue":1}\n` }));
  const files = {
    [`${unit}/play.md`]: `---\nowner: ${unit}/play.md\n---\n`,
    [`${unit}/sourcebook.md`]: `${name === 'grimm' ? 'S. 441–443\n' : ''}[findings](rehearsals/evaluation-1/findings.md)\n`,
    [`${unit}/rehearsals/evaluation-1/findings.md`]: '# Findings\n\n**Result under the plan of #473: Value shown in this test.** More.\n',
    [`${unit}/rehearsals/evaluation-1/protocol.md`]: 'x\n',
    [`${unit}/rehearsals/evaluation-1/SHA256SUMS-results`]: 'x\n',
  };
  change(files, unit);
  git('update-ref', `refs/remotes/origin/rehearsal/${unit}`, commit(files));
  return { git, registration, run: () => spawnSync(process.execPath, [script, name, folder, folder], { encoding: 'utf8', windowsHide: true }) };
}

for (const name of ['grimm', 'andersen']) {
  test(`the Closing of ${name} is prepared, and adds only the mark`, t => {
    const it = lens(t, name);
    const done = it.run();
    assert.equal(done.status, 0, done.stderr);
    assert.match(done.stdout, new RegExp(`^NEXT: CLOSE: the ${name === 'grimm' ? 'Grimm' : 'Andersen'} lens`, 'm'));
    assert.match(it.git('show', `workshop/patterns/${name}/close:${it.registration}`), /,"spent":true\}$/);
  });
  test(`${name} is read alike when its files end their lines with CRLF`, t => {
    const done = lens(t, name, files => { for (const path in files) files[path] = files[path].replaceAll('\n', '\r\n'); }).run();
    assert.equal(done.status, 0, done.stderr);
  });
}

test('each lens is asked only for its own corrections', t => {
  const pages = (files, unit) => { files[`${unit}/sourcebook.md`] = files[`${unit}/sourcebook.md`].replace('441–443', '433–435'); };
  const house = (files, unit) => { files[`${unit}/play.md`] += 'Andersen House\n'; };
  assert.match(lens(t, 'grimm', pages).run().stderr, /right pages of Die Erbsenprobe/);
  assert.match(lens(t, 'andersen', house).run().stderr, /Andersen Playhouse/);
  assert.equal(lens(t, 'grimm', house).run().status, 0);
});

test('a lens that repertoire does not know is a plain stop', t => {
  const it = lens(t, 'grimm');
  it.git('update-ref', 'refs/remotes/origin/repertoire', it.git('commit-tree', '-m', 'x', it.git('mktree')));
  assert.match(it.run().stderr, /^STOP: delivery\/commissions\/patterns-grimm\.json isn't on repertoire/);
});
