#!/usr/bin/env node
// Starts one single session of #438 through check-host-isolation.mjs, so that nobody copies argument lists by hand.
// node start-session.mjs <kind> <name> <prompt file> <output folder> [<folder with the files for the session>]
// node start-session.mjs scene-host <name>   checks the machine for the scenes and starts nothing
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLAUDE = { command: 'CLAUDE_CMD', model: 'claude-opus-5-6', program_version: '2.1.358', mode: 'claude-single' };
const CODEX = { command: 'CODEX_CMD', model: 'gpt-6.2-astra', program_version: '0.179.0' };
const KINDS = {
  'pattern-alone': { ...CLAUDE, expected_tools: 'Read', files: true },
  retrieval: { ...CLAUDE, expected_tools: 'Read,Glob,Grep', files: true },
  'retrieval-two-widths': { ...CLAUDE, expected_tools: 'Read,Glob,Grep,Write', files: true },
  assessment: { command: 'CLAUDE_ASSESS_CMD', model: 'claude-sonnet-5-6', program_version: '2.1.351', mode: 'claude-dramaturg-assess', expected_tools: 'Read,Skill', timeout_minutes: 30, files: true },
  'scene-host': { ...CLAUDE, mode: 'claude-scene', expected_tools: 'Read', checkOnly: true },
  'reading-blind': { ...CODEX, mode: 'codex-stage1' },
  'reading-conditions': { ...CODEX, mode: 'codex-stage2' },
};

function stop(message) {
  console.error(message);
  process.exit(2);
}

const [kind, name, promptFile, outFolder, filesFolder] = process.argv.slice(2);
const setup = KINDS[kind];
if (!setup || !name || !/^[\w-]+$/.test(name) || (!setup.checkOnly && (!promptFile || !outFolder))) stop(`Usage: node start-session.mjs <${Object.keys(KINDS).join('|')}> <name> <prompt file> <output folder> [<folder with files>]`);
if (Boolean(setup.files) !== Boolean(filesFolder)) stop(setup.files ? `${kind} needs the folder with its files` : `${kind} gets no files`);
for (const key of ['SESSIONS', 'REPO', setup.command]) if (!process.env[key]) stop(`Set ${key} first`);

const { command, files, checkOnly, ...fixed } = setup;
const isCodex = command === 'CODEX_CMD';
const second = kind === 'reading-conditions';
const place = resolve(process.env.SESSIONS, name);
const settings = join(place, 'settings');
const work = join(place, 'work');
const home = join(place, second ? 'home-2' : 'home');
const out = checkOnly ? null : resolve(outFolder);

let sessionId;
if (second) {
  if (!existsSync(join(place, 'blind-answer.md'))) stop('The blind answer must be saved first');
  sessionId = readFileSync(join(place, 'session-id.txt'), 'utf8').trim();
} else {
  if (existsSync(place)) stop(`${place} exists already. Every session gets a new name`);
  mkdirSync(settings, { recursive: true });
  mkdirSync(work);
}
mkdirSync(home);
if (files) cpSync(resolve(filesFolder), work, { recursive: true });

const spec = {
  ...fixed,
  effort: 'medium',
  timeout_minutes: fixed.timeout_minutes ?? 20,
  // A script is started through node, because Windows can't start the .cmd file beside it directly.
  ...(/\.[cm]?js$/.test(process.env[command])
    ? { agent_cmd: process.execPath, agent_prefix_args: [resolve(process.env[command])] }
    : { agent_cmd: process.env[command] }),
  repo: resolve(process.env.REPO),
  seat_home: home,
  work_dir: work,
  [isCodex ? 'codex_home' : 'claude_config_dir']: settings,
  ...(checkOnly ? {} : { prompt_file: resolve(promptFile), out_dir: out }),
};
// In the assessment the starter itself allows the Skill folder and nothing else.
if (files && kind !== 'assessment') spec.allow_work_entries = readdirSync(work).sort();
if (second) spec.session_id = sessionId;
// A subscription login brings a Skill of Claude Code's own that an API key doesn't. The file names what is allowed.
if (!isCodex && process.env.BUILTIN_FILE) spec.builtin_file = resolve(process.env.BUILTIN_FILE);
const passEnv = (process.env[isCodex ? 'CODEX_LOGIN' : 'CLAUDE_LOGIN'] ?? '').split(',').filter(Boolean);
if (passEnv.length) spec.pass_env = passEnv;
else if (isCodex && process.env.CODEX_AUTH_FILE && !second) spec.auth_file = resolve(process.env.CODEX_AUTH_FILE);

const specFile = join(place, `${kind}.json`);
writeFileSync(specFile, `${JSON.stringify(spec, null, 2)}\n`);
const starter = join(dirname(fileURLToPath(import.meta.url)), 'check-host-isolation.mjs');
const run = spawnSync(process.execPath, [starter, '--spec', specFile, ...(checkOnly ? ['--out', join(place, 'host-isolation-check.json')] : ['--exec'])], { stdio: 'inherit' });
if (second) rmSync(join(settings, 'auth.json'), { force: true });
if (run.status !== 0) process.exit(run.status ?? 1);

if (isCodex) {
  // The log of Codex names neither its model nor its version. Its own session file does.
  const own = readdirSync(join(settings, 'sessions'), { recursive: true }).filter(f => f.endsWith('.jsonl'))
    .flatMap(f => readFileSync(join(settings, 'sessions', f), 'utf8').trim().split('\n').map(line => JSON.parse(line)));
  const versions = new Set(own.filter(e => e.type === 'session_meta').map(e => e.payload.cli_version));
  const models = new Set(own.filter(e => e.type === 'turn_context').map(e => e.payload.model));
  if ([...versions].join() !== setup.program_version || [...models].join() !== setup.model) {
    console.error(`FAIL wrong model or version: ${[...models]} on ${[...versions]}`);
    process.exit(1);
  }
  const log = readFileSync(join(out, 'session.jsonl'), 'utf8').trim().split('\n').map(line => JSON.parse(line));
  const answer = log.filter(e => e.type === 'item.completed' && e.item?.type === 'agent_message').at(-1)?.item.text;
  if (!answer) {
    console.error('No answer. If the time limit was reached, the reading counts as it stands');
    process.exit(second ? 0 : 1);
  }
  writeFileSync(join(out, 'answer.md'), `${answer}\n`);
  if (!second) {
    writeFileSync(join(place, 'session-id.txt'), `${log.find(e => e.type === 'thread.started').thread_id}\n`);
    writeFileSync(join(place, 'blind-answer.md'), `${answer}\n`);
  }
}
