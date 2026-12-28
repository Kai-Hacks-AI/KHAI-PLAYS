import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { onPage, reduce, share, words } from './originals.mjs';

const script = fileURLToPath(new URL('./originals.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('the exact files can be had, and references/ names them without the passages', () => {
  const result = run('check');
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('get writes the nine files and never over other bytes', t => {
  const folder = mkdtempSync(join(tmpdir(), 'reader-suitability-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.equal(run('get', folder).status, 0);
  assert.equal(readdirSync(folder).length, 9);
  writeFileSync(join(folder, 'key-de.json'), 'other');
  rmSync(join(folder, 'items-da.json'));
  assert.equal(run('get', folder).status, 2);
  assert.equal(readFileSync(join(folder, 'key-de.json'), 'utf8'), 'other');
  assert.equal(readdirSync(folder).length, 8, 'nothing is written when one file is in the way');
});

test('only a passage by others is taken out', () => {
  const ids = new Set(['a']);
  const items = reduce('items', { items: [{ id: 'a', text: 'Theirs.' }, { id: 'b', text: 'Ours.' }] }, ids).items;
  assert.equal(items[0].text.characters, 7);
  assert.equal(items[1].text, 'Ours.');
  const { sources } = reduce('origin', { sources: { a: { url: 'x', rights: 'CC BY-SA', baseline: 'Theirs.' }, b: { title: 'Ours' } } }, ids);
  assert.equal(sources.a.rights, 'CC BY-SA');
  assert.equal(sources.a.baseline.characters, 7);
  assert.deepEqual(sources.b, { title: 'Ours' });
});

test('a passage is found through layout', () => {
  assert.ok(onPage('Den, der k&oslash;ber.'.replace('&oslash;', 'ø'), '<p>§ 1. Den, <b>der</b> k&oslash;&shy;ber.</p>'));
  assert.ok(!onPage('Den, der sælger.', '<p>Den, der køber.</p>'));
});

test('the name of a sign leaves no letters behind', () => {
  assert.ok(onPage('The agency’s § 5 à la carte', '<p>The agency&rsquo;s &sect;&nbsp;5 &agrave; la carte</p>'));
});

test('a page is read in the encoding that it names', () => {
  const page = '<meta http-equiv="Content-Type" content="text/html; charset=iso-8859-1"><p>für die Behörde</p>';
  assert.ok(share('für die Behörde', words(Buffer.from(page, 'latin1'))) === 100);
  assert.ok(share('für die Behörde', words(Buffer.from('<p>für die Behörde</p>', 'latin1'), 'text/html; charset=ISO-8859-1')) === 100);
});

test('a passage with something in between is found in part', () => {
  const passage = 'The first half of this sentence is long enough to be found, and so is the second half of the very same sentence.';
  const part = share(passage, passage.replace(', and', ' [page 12 of the bulletin] , and'));
  assert.ok(part > 90 && part < 100, String(part));
  assert.equal(share(passage, 'Something else altogether stands on this page, and nothing of it is in the passage.'), 0);
});
