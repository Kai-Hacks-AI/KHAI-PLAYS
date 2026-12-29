// Writes the records of one house's writing sessions from their rooms, and compares each with what was already public about it.
//   node from-rooms.ts <folder with the rooms> <worktree> <andersen | grimm>
// The prepared pages in prepared/ come from the authorizations, the pull requests and the texts. What only the room knows is marked there.
// If a room says anything else, nothing is written. The rooms are only read.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const own = dirname(fileURLToPath(import.meta.url));
const sessions: Record<string, Record<string, string>> = {
  andersen: { 'auth-002': 'room-9', 'auth-003': 'room-16' },
  grimm: { 'auth-003': 'room-6', 'auth-004': 'room-14', 'auth-005': 'room-15' },
};
const stop = (message: string): never => { console.error(`STOP: ${message}`); process.exit(1); };
const [rooms, worktree, house] = process.argv.slice(2);
if (!rooms || !worktree || !Object.hasOwn(sessions, house ?? '')) stop('usage: node from-rooms.ts <folder with the rooms> <worktree> <andersen | grimm>');

const taken = / What was taken from it is the author's file, byte for byte: .+\.$/;
const git = (...words: string[]) => execFileSync('git', ['-C', worktree, ...words], { maxBuffer: 1e8 });
const inHouse = new Set(git('ls-tree', '-r', '--name-only', 'HEAD', `playhouses/${house}/`).toString().split('\n').filter(Boolean));
const pages: [string, string][] = [];
for (const [auth, room] of Object.entries(sessions[house])) {
  const expected = readFileSync(join(own, 'prepared', house, `${auth}-record.md`), 'utf8').replaceAll('\r\n', '\n').split('\n');
  const made = expected.slice(expected.indexOf('## What the author made'), expected.indexOf('## What the author was given'));
  const files = made.map(line => /^\| `(playhouses\/[^`]+)` \|/.exec(line)?.[1] ?? '').filter(path => inHouse.has(path));
  // The accepted file is read from the commit, so a checkout with other line ends does no harm.
  const temp = mkdtempSync(join(tmpdir(), 'record-'));
  const pairs = files.map((path, index) => {
    const copy = join(temp, String(index));
    writeFileSync(copy, git('cat-file', 'blob', `HEAD:${path}`));
    return `${copy}=${path}`;
  });
  const run = spawnSync(process.execPath, ['--no-warnings', join(own, 'session-record.ts'), join(rooms, room), auth, ...pairs], { encoding: 'utf8' });
  rmSync(temp, { recursive: true });
  if (run.status) stop(`${room}: ${run.stderr.replace(/^STOP: /, '').trim()}`);
  const said = run.stdout.split('\n');
  const differs = Array.from({ length: Math.max(said.length, expected.length) }, (_, index) => index).filter(index => {
    // A gap may hold anything but nothing. The pull requests give the time in whole seconds, so one second more or less is the same.
    const pattern = (expected[index] ?? '').replace(taken, '').split('*from the room*').map(part => part.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')).join('.+')
      .replace(/ (\d+) \\\| success /, (_, seconds) => ` (?:${[-1, 0, 1].map(more => Number(seconds) + more).join('|')}) \\| success `);
    return !new RegExp(`^${pattern}$`).test((said[index] ?? '').replace(taken, ''));
  });
  if (differs.length) stop(`${room} says something else than was public. Nothing was written.\n${differs.map(index => `  public: ${expected[index] ?? ''}\n  room:   ${said[index] ?? ''}`).join('\n')}`);
  pages.push([`playhouses/${house}/commissions/playhouses-${house}/authorizations/${auth}-record.md`, run.stdout]);
}
for (const [path, text] of pages) {
  mkdirSync(dirname(join(worktree, path)), { recursive: true });
  writeFileSync(join(worktree, path), text);
  console.log(`Written: ${path}`);
}
