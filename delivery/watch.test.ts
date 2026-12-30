import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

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
  const child = spawn(process.execPath, [join(here, 'watch.ts'), 'critic', '--every', '0.05', '--once', '--repo', 'kai/plays'],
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

test('a name that is no seat is refused', async () => {
  const child = spawn(process.execPath, [join(here, 'watch.ts'), 'colombina', '--once', '--repo', 'kai/plays'], { env: { ...process.env, MAILBOX_API: 'http://127.0.0.1:9' } });
  let stderr = '';
  child.stderr.on('data', chunk => { stderr += chunk; });
  const code = await new Promise<number | null>(done => child.on('close', done));
  assert.equal(code, 2);
  assert.match(stderr, /no seat "colombina"/);
});
