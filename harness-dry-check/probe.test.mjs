// A stand-in for claude. No model is called.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const probe = join(import.meta.dirname, 'probe.mjs');
function run(t, arm, { answer = 'seen', model = 'claude-opus-5-6', tools = [], exit = 0, config = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'probe-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
  const fake = join(dir, 'claude.mjs');
  writeFileSync(fake, `#!${process.execPath}
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
writeFileSync(process.env.CLAUDE_CONFIG_DIR + '/touched', '');
const seen = existsSync('AGENTS.md') ? /\`(\\w+)\`/.exec(readFileSync('AGENTS.md', 'utf8'))[1] : 'NONE';
console.log(JSON.stringify({ type: 'system', subtype: 'init', model: ${JSON.stringify(model)}, tools: ${JSON.stringify(tools)}, mcp_servers: [], claude_code_version: '9.9.9' }));
console.log(JSON.stringify({ type: 'result', result: ${JSON.stringify(answer)} === 'seen' ? seen : ${JSON.stringify(answer)} }));
process.exitCode = ${exit};
`);
  chmodSync(fake, 0o755);
  const settings = mkdtempSync(join(dir, 'settings-'));
  const result = spawnSync(process.execPath, [probe, arm, fake], { cwd: dir, encoding: 'utf8', env: { ...process.env, CLAUDE_CONFIG_DIR: config ? settings : '' } });
  assert.deepEqual(readdirSync(settings), [], 'the settings of the run stay untouched');
  assert.equal(existsSync(join(dir, 'AGENTS.md')), false);
  return result;
}
const options = { skip: process.platform === 'win32' && 'the stand-in needs a shebang' };

test('passes when every level behaves', options, t => {
  for (const arm of ['bare', 'agents', 'skill', 'script']) {
    const result = run(t, arm);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /probe passed .* 9\.9\.9/);
    assert.equal(result.stdout.trim().split('\n').length, 2);
  }
});
test('fails when AGENTS.md is not loaded, or something leaks into bare', options, t => {
  assert.match(run(t, 'agents', { answer: 'NONE' }).stderr, /expected \w{8}, got NONE/);
  assert.equal(run(t, 'agents', { answer: 'NONE' }).status, 1);
  assert.equal(run(t, 'bare', { answer: '7f3a91c2' }).status, 1);
});
test('fails for another model, tools, a failed start or no settings folder', options, t => {
  assert.match(run(t, 'agents', { model: 'other' }).stderr, /model other/);
  assert.match(run(t, 'agents', { tools: ['Bash'] }).stderr, /tools Bash/);
  assert.match(run(t, 'agents', { exit: 3 }).stderr, /exit 3/);
  assert.match(run(t, 'bare', { config: false }).stderr, /CLAUDE_CONFIG_DIR is not set/);
  assert.equal(run(t, 'other').status, 1);
});
