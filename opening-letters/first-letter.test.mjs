import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = join(dirname(fileURLToPath(import.meta.url)), 'first-letter.mjs');
const run = (path, ...args) => spawnSync(process.execPath, [path, ...args], { encoding: 'utf8', windowsHide: true });

test('the script runs when its own path is spelled in another way', t => {
  const folder = mkdtempSync(join(tmpdir(), 'letter-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  // On Windows the drive letter in the other case, elsewhere a folder that links to the real one.
  let other;
  if (process.platform === 'win32') other = script.replace(/^[a-z]/i, drive => drive === drive.toLowerCase() ? drive.toUpperCase() : drive.toLowerCase());
  else { symlinkSync(resolve(dirname(script)), join(folder, 'other')); other = join(folder, 'other', 'first-letter.mjs'); }
  assert.notEqual(other, script);
  const done = run(other);
  assert.equal(done.status, 2, 'it did nothing and said nothing');
  assert.match(done.stderr, /^usage: /);
});

test('a missing folder or an unknown name prints the usage', () => {
  for (const args of [[], ['.'], ['.', 'director'], ['.', 'nobody', 'letters']]) assert.match(run(script, ...args).stderr, /^usage: /);
});

for (const path of [script, join(dirname(script), '..', 'lens-opening', 'open-lens.mjs')]) {
  test(`every program that ${path.split(/[\\/]/).at(-1)} starts keeps its window hidden`, () => {
    const calls = readFileSync(path, 'utf8').split('\n').filter(line => /(?:spawnSync|execFileSync)\('/.test(line));
    assert.ok(calls.length);
    for (const line of calls) assert.match(line, /windowsHide: true/);
  });
}
