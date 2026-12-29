import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const own = dirname(fileURLToPath(import.meta.url));
const houses = { andersen: { 'auth-002': 'room-9', 'auth-003': 'room-16' }, grimm: { 'auth-003': 'room-6', 'auth-004': 'room-14', 'auth-005': 'room-15' } };
type House = keyof typeof houses;
const folder = (house: House) => `playhouses/${house}/commissions/playhouses-${house}/authorizations`;

// Rooms with Windows line ends that say what the prepared pages say, and a house in which nothing was accepted yet.
const setUp = (house: House) => {
  const rooms = mkdtempSync(join(tmpdir(), 'rooms-'));
  const tree = mkdtempSync(join(tmpdir(), 'tree-'));
  const git = (...words: string[]) => execFileSync('git', ['-C', tree, '-c', 'user.name=x', '-c', 'user.email=x@x', ...words], { stdio: 'pipe' });
  git('init', '-q');
  git('commit', '-q', '--allow-empty', '-m', 'start');
  for (const [auth, room] of Object.entries(houses[house])) {
    const page = readFileSync(join(own, 'prepared', house, `${auth}-record.md`), 'utf8').replaceAll('\r\n', '\n');
    const files = (from: string, to: string) => [...page.slice(page.indexOf(from), page.indexOf(to)).matchAll(/^\| `(.+)` \| `([0-9a-f]{64})` \|$/gm)].map(([, path, hash]) => `${hash}  ${path}\r\n`);
    const cell = (name: string) => new RegExp(`^\\| ${name} \\| (.+) \\|$`, 'm').exec(page)![1].replaceAll('`', '');
    const [, seconds, message] = /^\| 1 \| .+ \| (\d+) \| success \| `(.+)` \|$/m.exec(page)!;
    const inputs = files('## What the author was given', '## What stays');
    mkdirSync(join(rooms, room));
    const put = (name: string, text: string) => writeFileSync(join(rooms, room, name), text);
    put('room.json', JSON.stringify({ authorization_commit: cell('Authorization, cast in'), definition_commit: cell('Briefs as of') }));
    put('turn-1-inputs.sha256', inputs.join(''));
    put('turn-1-outputs.sha256', [...inputs, ...files('## What the author made', '## What the author was given')].join(''));
    put('turn-1-session.jsonl', `invented words of ${room}`);
    put('turn-1-meta.json', JSON.stringify({ turn: 1, started_at: '2026-12-28T22:30:00Z', elapsed_ms: Number(seconds) * 1000, message_sha256: message, exit_code: 0, model: cell('Model'), claude_code_version: cell('Program').replace('Claude Code ', ''), tools: cell('Tools').replaceAll(', ', ','), mcp_servers: 0, skills: ['khai-playwright'], time_limit_reached: false, result: 'success', is_error: false }));
  }
  const change = (room: string, name: string, from: string | RegExp, to: string) => {
    const path = join(rooms, room, name);
    const before = readFileSync(path, 'utf8');
    assert.notEqual(before.replace(from, to), before);
    writeFileSync(path, before.replace(from, to));
  };
  const run = () => spawnSync(process.execPath, ['--no-warnings', join(own, 'from-rooms.ts'), rooms, tree, house], { encoding: 'utf8' });
  return { tree, run, change };
};

for (const house of ['andersen', 'grimm'] as const) {
  test(`${house}: rooms that agree give one complete record each`, () => {
    const { tree, run } = setUp(house);
    const done = run();
    assert.equal(done.status, 0, done.stderr);
    for (const auth of Object.keys(houses[house])) {
      const record = readFileSync(join(tree, folder(house), `${auth}-record.md`), 'utf8');
      assert.doesNotMatch(record, /from the room|\r|What was taken from it/);
      assert.match(record, /\| 1 \| 2026-12-28 22:30:00 \|/);
    }
  });
}

test('a room that says something else writes nothing for the whole house, and the line is shown', () => {
  for (const [name, from, to, shown] of [
    ['turn-1-meta.json', /"elapsed_ms":\d+/, '"elapsed_ms":7000', '| 7 |'],
    ['turn-1-meta.json', 'claude-opus-5-6', 'claude-other', 'claude-other'],
    ['turn-1-outputs.sha256', /[0-9a-f]{64}(?=  \S*sourcebook-text)/, 'a'.repeat(64), 'a'.repeat(64)],
  ] as const) {
    const { tree, run, change } = setUp('andersen');
    change('room-16', name, from, to);
    const done = run();
    assert.equal(done.status, 1);
    assert.match(done.stderr, /room-16 says something else/);
    assert.ok(done.stderr.includes(shown), done.stderr);
    assert.ok(!existsSync(join(tree, folder('andersen'))));
  }
});

test('one second more or less is the same time', () => {
  const { run, change } = setUp('grimm');
  change('room-14', 'turn-1-meta.json', /"elapsed_ms":(\d+)/, '"elapsed_ms":85900');
  assert.equal(run().status, 0);
});
