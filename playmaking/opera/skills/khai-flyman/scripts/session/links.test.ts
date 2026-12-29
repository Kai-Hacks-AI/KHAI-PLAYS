// T6: KAAL's look for links, tried with every kind before the runner relies on it.
// The placeholder of a cloud folder can't be made by a test. On Windows, name one in KHAI_CLOUD_PLACEHOLDER, a file that is only in the cloud.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { inspectPath, makeLink, makeTempDir, removeTree, type PathInfo } from '@kaihacksai/kaal-hosts';
import { skill } from './fixture.ts';

const kind = (path: string) => (inspectPath(path).detail as PathInfo).kind;
const room = (t: TestContext) => { const { path } = makeTempDir('khai-links-').detail as { path: string }; t.after(() => { removeTree(path); }); mkdirSync(join(path, 'folder')); writeFileSync(join(path, 'file'), 'x'); return path; };

test('a file and a folder are what they are', t => {
  const path = room(t);
  assert.deepEqual([kind(join(path, 'file')), kind(join(path, 'folder')), kind(join(path, 'nothing'))], ['file', 'folder', 'absent']);
});

for (const [link, target] of [['symbolic', 'file'], ['symbolic', 'folder'], ['junction', 'folder']] as const) {
  test(`a ${link} link to a ${target} is seen as a link`, t => {
    const path = room(t);
    const made = makeLink(link, join(path, target), join(path, 'link'));
    if (made.outcome === 'FAIL' && made.diagnostics[0].code === 'link-refused') return t.skip('this account may not make one');
    assert.equal(made.outcome, 'PASS');
    assert.equal(kind(join(path, 'link')), 'link');
    removeTree(join(path, target));
    assert.equal(kind(join(path, 'link')), 'link', 'also when it leads nowhere');
  });
}

test('the placeholder of a cloud folder: how it is seen', { skip: process.env.KHAI_CLOUD_PLACEHOLDER ? false : 'KHAI_CLOUD_PLACEHOLDER names none' }, t => {
  // Nothing relies on this yet. The room of part 2 has to know the answer.
  t.diagnostic(`KAAL sees it as: ${kind(process.env.KHAI_CLOUD_PLACEHOLDER!)}`);
});

test('KAAL\'s package is pinned to one version and one hash', () => {
  const lock = JSON.parse(readFileSync(join(skill, 'package-lock.json'), 'utf8'));
  const installed = JSON.parse(readFileSync(join(skill, 'node_modules', '.package-lock.json'), 'utf8'));
  const integrity = 'sha512-I/Z5rc6/9YkPB7VqAPPBk8KoHShUlpyDRhnPLv5l8FyybdSGz759GYtAyMfuQ2KLJddkZStnCkulxjuHo5cSAw==';
  for (const { packages } of [lock, installed]) assert.deepEqual([packages['node_modules/@kaihacksai/kaal-hosts'].version, packages['node_modules/@kaihacksai/kaal-hosts'].integrity], ['0.0.1-rc.1', integrity]);
  assert.equal(lock.packages[''].dependencies['@kaihacksai/kaal-hosts'], '0.0.1-rc.1');
});
