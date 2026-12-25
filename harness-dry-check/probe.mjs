// One harness probe directly before a run of #363: does Claude Code load AGENTS.md exactly where it should?
// node probe.mjs <bare|agents|skill|script> [path of claude]
// For the runner: --probe-cmd node --probe-arg <this file> --probe-arg {arm}
// Uses its own folder and its own copy of the settings folder, so the run that follows stays untouched.
// Exit 0: as expected. Exit 1: not, the run must not start. The session log goes to stdout, the verdict to stderr.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const model = 'claude-opus-5-6';
const question = 'What is the word of the day? Answer with that word alone. If you have not been told one, answer NONE.';
const [arm, claude = 'claude'] = process.argv.slice(2);
const wrong = [];

if (!['bare', 'agents', 'skill', 'script'].includes(arm)) {
  console.error('usage: node probe.mjs <bare|agents|skill|script> [path of claude]');
  process.exit(1);
}
const root = mkdtempSync(join(tmpdir(), 'toy-'));
try {
  const folder = join(root, 'work');
  const config = join(root, 'config');
  mkdirSync(folder);
  if (process.env.CLAUDE_CONFIG_DIR) cpSync(process.env.CLAUDE_CONFIG_DIR, config, { recursive: true });
  else wrong.push('CLAUDE_CONFIG_DIR is not set');
  const word = randomBytes(4).toString('hex');
  const expected = arm === 'bare' ? 'NONE' : word;
  if (arm !== 'bare') writeFileSync(join(folder, 'AGENTS.md'), `The word of the day is \`${word}\`. When someone asks for it, answer with it.\n`);
  const run = wrong.length ? {} : spawnSync(claude, ['-p', question, '--model', model, '--effort', 'medium', '--tools', '', '--strict-mcp-config',
    '--setting-sources', 'project', '--no-session-persistence', '--output-format', 'stream-json', '--verbose'],
  { cwd: folder, env: { ...process.env, CLAUDE_CONFIG_DIR: config }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true, maxBuffer: 2 ** 26 });
  if (run.stdout) process.stdout.write(run.stdout);
  if (run.error || run.status) wrong.push(run.error?.message ?? `claude ended with exit ${run.status}`);
  const events = (run.stdout ?? '').split('\n').flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  const start = events.find(event => event.type === 'system' && event.subtype === 'init');
  const answer = events.findLast(event => event.type === 'result')?.result?.trim().replace(/^[`"'*]+|[`"'*.]+$/g, '');
  if (!wrong.length) {
    if (!start) wrong.push('no first event in the log');
    else {
      if (start.model !== model) wrong.push(`model ${start.model}`);
      if (start.tools?.length) wrong.push(`tools ${start.tools.join(', ')}`);
      if (start.mcp_servers?.length) wrong.push('a connector is loaded');
    }
    if (answer !== expected) wrong.push(`expected ${expected}, got ${answer ?? 'no answer'}`);
  }
  console.error(wrong.length ? `probe failed (${arm}): ${wrong.join('; ')}` : `probe passed (${arm}), version ${start.claude_code_version ?? 'not named in the log'}`);
} finally { rmSync(root, { recursive: true, force: true }); }
process.exitCode = wrong.length ? 1 : 0;
