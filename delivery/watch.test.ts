import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

/** A stand-in for GitHub whose critic folder holds what `files()` gives at the moment it is asked. */
async function fakeGitHub(t: { after: (fn: () => void) => void }, files: () => string[]) {
  const server = createServer((request, response) => {
    const now = files();
    const sha = `tree-${now.length}`;
    if (request.url === '/repos/kai/plays/contents/company/post?ref=queue%2Fcommunication') {
      response.end(JSON.stringify([{ name: 'critic', type: 'dir', sha }]));
    } else if (request.url === `/repos/kai/plays/git/trees/${sha}?recursive=1`) {
      response.end(JSON.stringify({ tree: now.map(path => ({ path, type: 'blob' })), truncated: false }));
    } else {
      response.statusCode = 404;
      response.end('{}');
    }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  return `http://127.0.0.1:${(server.address() as { port: number }).port}`;
}

/** Runs the watch on the critic to its end: what it said, and how it ended. */
async function watch(api: string, ...args: string[]) {
  const child = spawn(process.execPath, [join(here, 'watch.ts'), 'critic', '--every', '0.05', '--repo', 'kai/plays', ...args],
    { env: { ...process.env, MAILBOX_API: api, GITHUB_TOKEN: '', GH_TOKEN: '' } });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  const code = await new Promise<number | null>(done => child.on('close', done));
  return { code, stdout, stderr };
}

test('the watch says nothing until a letter arrives, then names it and, with --once, ends', async t => {
  // A stand-in for GitHub: the critic's folder gains a letter after the second look.
  let looks = 0;
  const before = { sha: 'tree-1', files: ['2026-12/30-impresario-1.md'] };
  const after = { sha: 'tree-2', files: ['2026-12/30-impresario-1.md', '2026-12/31-intendant-1.md'] };
  const asked: string[] = [];
  const server = createServer((request, response) => {
    asked.push(request.url!);
    const state = looks >= 2 ? after : before;
    if (request.url === '/repos/kai/plays/contents/company/post?ref=queue%2Fcommunication') {
      looks += 1;
      response.end(JSON.stringify([{ name: 'critic', type: 'dir', sha: state.sha }, { name: 'postmaster', type: 'dir', sha: 'other' }]));
    } else if (request.url === `/repos/kai/plays/git/trees/${state.sha}?recursive=1`) {
      response.end(JSON.stringify({ tree: state.files.map(path => ({ path, type: 'blob' })), truncated: false }));
    } else {
      response.statusCode = 404;
      response.end('{}');
    }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  const { port } = server.address() as { port: number };
  const dir = mkdtempSync(join(tmpdir(), 'mailbox-watch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const child = spawn(process.execPath, [join(here, 'watch.ts'), 'critic', '--every', '0.05', '--once', '--repo', 'kai/plays', '--state', join(dir, 'critic')],
    { env: { ...process.env, MAILBOX_API: `http://127.0.0.1:${port}`, GITHUB_TOKEN: '', GH_TOKEN: '' } });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  const code = await new Promise<number | null>(done => child.on('close', done));
  assert.equal(code, 0, stderr);
  assert.equal(stdout, 'company/post/critic/2026-12/31-intendant-1.md\n');
  assert.ok(!asked.some(url => url.includes('/git/trees/other')), 'it never looks into another seat\'s folder');
});

test('a name that is no seat is refused before it goes into a path, also outside a clone', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'mailbox-watch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const name of ['colombina', '../critic']) {
    const child = spawn(process.execPath, [join(here, 'watch.ts'), name, '--once', '--repo', 'kai/plays'], { cwd: dir, env: { ...process.env, MAILBOX_API: 'http://127.0.0.1:9' } });
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk; });
    const code = await new Promise<number | null>(done => child.on('close', done));
    assert.equal(code, 2);
    assert.match(stderr, new RegExp(`no seat ${JSON.stringify(name).replace(/[.]/g, '\\.')}`));
  }
});

test('a watch stopped while a letter arrives names that letter at once when it is started again', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'mailbox-watch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const state = join(dir, 'critic');
  const files = ['2026-12/30-impresario-1.md'];
  let looks = 0;
  const api = await fakeGitHub(t, () => { looks += 1; if (looks === 3) files.push('2026-12/31-intendant-1.md'); return files; });
  // The first watch: the mailbox it found counts as known, and the letter that comes while it runs is named.
  const first = await watch(api, '--once', '--state', state);
  assert.equal(first.code, 0, first.stderr);
  assert.equal(first.stdout, 'company/post/critic/2026-12/31-intendant-1.md\n');
  assert.match(first.stderr, /No record yet/);
  // Stopped. A letter arrives.
  files.push('2026-12/31-owner-1.md');
  // Started again: it names that letter on its first look, and not the ones it named before.
  const again = await watch(api, '--once', '--state', state);
  assert.equal(again.code, 0, again.stderr);
  assert.equal(again.stdout, 'company/post/critic/2026-12/31-owner-1.md\n');
  assert.equal(again.stderr, '');
  assert.deepEqual(readFileSync(state, 'utf8').split('\n').filter(Boolean), files.map(path => `company/post/critic/${path}`));
});

test('with no record, --since names at once the letters of that day and later', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'mailbox-watch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const api = await fakeGitHub(t, () => ['2026-12/29-a-1.md', '2026-12/31-b-1.md']);
  const run = await watch(api, '--once', '--since', '2026-12-31', '--state', join(dir, 'critic'));
  assert.equal(run.code, 0, run.stderr);
  assert.equal(run.stdout, 'company/post/critic/2026-12/31-b-1.md\n');
});

test('the watch accepts dramaturg as a seat mailbox', async t => {
  const server = createServer((request, response) => {
    if (request.url === '/repos/kai/plays/contents/company/post?ref=queue%2Fcommunication') {
      response.end(JSON.stringify([{ name: 'dramaturg', type: 'dir', sha: 'tree-dramaturg' }]));
    } else if (request.url === '/repos/kai/plays/git/trees/tree-dramaturg?recursive=1') {
      response.end(JSON.stringify({ tree: [{ path: '2026-12/31-impresario-1.md', type: 'blob' }], truncated: false }));
    } else {
      response.statusCode = 404;
      response.end('{}');
    }
  });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  t.after(() => server.close());
  const { port } = server.address() as { port: number };
  const dir = mkdtempSync(join(tmpdir(), 'mailbox-watch-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const child = spawn(process.execPath, [join(here, 'watch.ts'), 'dramaturg', '--every', '0.05', '--once', '--since', '2026-12-31', '--repo', 'kai/plays', '--state', join(dir, 'dramaturg')],
    { env: { ...process.env, MAILBOX_API: `http://127.0.0.1:${port}`, GITHUB_TOKEN: '', GH_TOKEN: '' } });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  const code = await new Promise<number | null>(done => child.on('close', done));
  assert.equal(code, 0, stderr);
  assert.equal(stdout, 'company/post/dramaturg/2026-12/31-impresario-1.md\n');
});
