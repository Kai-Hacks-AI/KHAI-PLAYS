import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { compare, pageText } from './sources.mjs';

const script = fileURLToPath(new URL('./sources.mjs', import.meta.url));
const { sources } = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url), 'utf8'));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('every text can be had, and every record of the evaluations names its hash', () => {
  const result = run('check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('get writes every text at its old path and never over other bytes', t => {
  const folder = mkdtempSync(join(tmpdir(), 'literary-sources-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.equal(run('get', 'all', folder).status, 0);
  for (const { paths, bytes } of sources) for (const path of paths) assert.equal(readFileSync(join(folder, path)).length, bytes);
  assert.equal(run('get', 'all', folder).status, 0, 'a second time changes nothing');
  const [path] = sources[1].paths;
  writeFileSync(join(folder, path), 'other');
  assert.equal(run('get', 'all', folder).status, 2);
  assert.equal(readFileSync(join(folder, path), 'utf8'), 'other');
  const second = join(folder, 'second');
  mkdirSync(dirname(join(second, path)), { recursive: true });
  writeFileSync(join(second, path), 'other');
  assert.equal(run('get', 'all', second).status, 2);
  assert.throws(() => readFileSync(join(second, sources[0].paths[0])), 'nothing is written when one file is in the way');
});

test('an unknown name stops', () => assert.equal(run('get', 'nobody', tmpdir()).status, 2));

test('compare reads through layout and finds what a page lacks', () => {
  const page = pageText('<p>Die K&uuml;che<sup>[1]</sup> war <span class="n">[7]</span> kalt,</p><!-- x --><p>und nie&shy;mand&#32;kam.</p>');
  assert.deepEqual(compare('Die Küche war kalt,\n\nund niemand kam.\n', page), []);
  assert.deepEqual(compare('Die Küche war kalt,\nund einer kam.\n', page), [2]);
  assert.deepEqual(compare('und niemand kam.\nDie Küche war kalt,\n', page), [2], 'the order counts');
});
