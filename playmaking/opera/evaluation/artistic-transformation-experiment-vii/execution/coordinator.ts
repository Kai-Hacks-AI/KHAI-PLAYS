// Experiment VII coordinator. It stages rooms, runs the Publisher and Editor sessions of each pipeline, extracts and
// records their answers, runs the Flyman, prepares the Owner's blind reading and the Reviewer sessions. It writes no
// artistic or editorial text and makes no judgement. Run from anywhere inside the repository:
//   node coordinator.ts freeze                          write digests.json over every frozen input (preparation only)
//   node coordinator.ts check                           verify the freeze and the corpus derivations; launches nothing
//   node coordinator.ts pipeline <source> <P1|P2> --launch
//   node coordinator.ts close <source> <P1|P2>          record an interrupted pipeline as failed; never relaunches it
//   node coordinator.ts reading                         reading copies; nonce-bearing key outside the repo, its SHA-256 inside
//   node coordinator.ts disclose                        once the Owner's notes are committed after the digest: publish the key
//   node coordinator.ts reviewer <source> --launch      after the key is disclosed
//   node coordinator.ts close-review <source>           record an interrupted Reviewer session as failed
// Every launch first checks its inputs against the committed freeze, and runs the Flyman only from a copy of its code at
// #93 verified by digest. With KHAI_VII_CODEX set to a stub script, sessions go to that stub and every output goes under
// KHAI_VII_RUNS and KHAI_VII_SECRETS, which must lie outside the Workshop. That mode exists for the coordinator's test.
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const X = 'playmaking/opera/evaluation/artistic-transformation-experiment-vii';
const VI = 'playmaking/opera/evaluation/publisher-editorial-experiment-vi';
const F = 'playmaking/opera/skills/khai-flyman';
const DEPENDENCY = '@kaihacksai/kaal-shares';
const SKILLS_REV = '8695f8d8879c59ed4f2623c1054504fe1ec62b17';
const SKILL_PATHS = ['playmaking/opera/skills/khai-editor', 'playmaking/opera/skills/khai-publisher', `${F}/references/publication-delivery.md`];
const SOURCES = ['i-g', 'ii-g2', 'iv-d2', 'i-v', 'hz', 'wm'] as const;
const COMPARABLE = ['i-g', 'ii-g2', 'iv-d2'];
const PIPELINES = ['P1', 'P2'] as const;
const RETURNS = 2;
const CODEX_VERSION = '0.179.0';
const MODEL = 'gpt-6.2-sol';
const EFFORT = 'medium';
const APPROVAL = 'on-request';
/** Passed explicitly on every new and resumed session, so no current default decides them. */
const SETTING_ARGS = ['-m', MODEL, '-c', `model_reasoning_effort="${EFFORT}"`, '-c', `approval_policy="${APPROVAL}"`];
const SETTINGS = { cli: `codex-cli ${CODEX_VERSION}`, model: MODEL, reasoning: EFFORT, approval: APPROVAL, args: SETTING_ARGS };

const STUB = process.env.KHAI_VII_CODEX;
const WORKSHOP = join(REPO, X);
const RUNS = STUB ? process.env.KHAI_VII_RUNS! : join(WORKSHOP, 'runs');
const READING = STUB ? join(process.env.KHAI_VII_RUNS!, '..', 'reading') : join(WORKSHOP, 'reading');
const REVIEW = STUB ? join(process.env.KHAI_VII_RUNS!, '..', 'review') : join(WORKSHOP, 'review');
const SECRETS = STUB ? process.env.KHAI_VII_SECRETS! : join(homedir(), '.khai-experiment-vii');
const SESSIONS = STUB ? join(process.env.KHAI_VII_RUNS!, '..', 'codex-sessions') : join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'sessions');
const ROOMS = join(tmpdir(), 'khai-experiment-vii-rooms');
if (STUB) {
  for (const dir of [process.env.KHAI_VII_RUNS, process.env.KHAI_VII_SECRETS]) {
    if (!dir || !relative(WORKSHOP, resolve(dir)).startsWith('..')) throw new Error('stub mode needs KHAI_VII_RUNS and KHAI_VII_SECRETS outside the Workshop');
  }
}

// ---------------------------------------------------------------- utilities

const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const now = () => new Date().toISOString();
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const write = (path: string, data: string | Buffer) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, data); };
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const log = (...parts: unknown[]) => console.log(now(), ...parts);
const git = (...args: string[]) => execFileSync('git', ['-C', REPO, ...args], { maxBuffer: 1 << 28 });
const atSkills = (path: string) => git('cat-file', 'blob', `${SKILLS_REV}:${path}`);
const lsTree = (...paths: string[]) => git('ls-tree', '-r', '--name-only', SKILLS_REV, '--', ...paths).toString().trim().split('\n').filter(Boolean).sort();

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)).map(path => `${name}/${path}`) : [name]).sort();
}

// ---------------------------------------------------------------- the freeze

/** Every Workshop file frozen for the experiment, relative to the Workshop, excluding the digest file itself. */
function workshopFiles(): string[] {
  const listed = git('ls-files', '--cached', '--others', '--exclude-standard', '--', X).toString().trim().split('\n').filter(Boolean)
    .map(path => path.slice(X.length + 1).replace(/\\/g, '/'));
  const frozenRoots = ['brief.md', 'agreements.json', 'human-turns.json', 'messages/', 'forms/', 'corpus/', 'execution/'];
  return listed.filter(path => frozenRoots.some(root => path === root || path.startsWith(root))).sort();
}

const skillFiles = () => lsTree(...SKILL_PATHS);
/** The Flyman's execution code and its manifests at #93: everything but its tests. */
const flymanFiles = () => lsTree(F).filter(path => !path.endsWith('.test.ts'));
const dependencyRoot = () => join(REPO, F, 'node_modules', DEPENDENCY);
const viBaseline = (source: string) => [`${VI}/runs/${source}/E2/revised/edition.md`, `${VI}/runs/${source}/E2/edition.md`].find(path => existsSync(join(REPO, path)))!;

type Digests = {
  skillsRevision: string; workshop: Record<string, string>; skills: Record<string, string>; flyman: Record<string, string>;
  dependency: { name: string; version: string; lockIntegrity: string; files: Record<string, string> }; baselines: Record<string, string>;
};
const digestsPath = () => join(WORKSHOP, 'digests.json');
const digests = (): Digests => readJson(digestsPath());

/** A frozen Workshop file, verified against its digest. */
function frozen(rel: string): Buffer {
  const expected = digests().workshop[rel];
  if (!expected) throw new Error(`no frozen digest for ${rel}`);
  const data = readFileSync(join(WORKSHOP, rel));
  if (sha256(data) !== expected) throw new Error(`digest mismatch for ${rel}`);
  return data;
}

/** A Skill file at the revision merged in #93, verified against its digest. */
function skill(path: string): Buffer {
  const expected = digests().skills[path];
  const data = atSkills(path);
  if (!expected || sha256(data) !== expected) throw new Error(`Skill digest mismatch for ${path}`);
  return data;
}

let pinned: string | null = null;
/** A private copy of the Flyman's code at #93 and of its installed dependency, every file verified by digest. */
function pinnedFlyman(): string {
  if (pinned) return pinned;
  const d = digests();
  const dir = join(mkdtempSync(join(tmpdir(), 'khai-vii-flyman-')), 'khai-flyman');
  const listed = flymanFiles();
  if (listed.length !== Object.keys(d.flyman).length) throw new Error('the Flyman file list differs from the freeze');
  for (const path of listed) {
    const data = atSkills(path);
    if (sha256(data) !== d.flyman[path]) throw new Error(`Flyman digest mismatch for ${path}`);
    write(join(dir, relative(F, path)), data);
  }
  const installed = walk(dependencyRoot());
  if (installed.join('\n') !== Object.keys(d.dependency.files).sort().join('\n')) throw new Error(`the installed ${DEPENDENCY} file list differs from the freeze`);
  for (const path of installed) {
    const data = readFileSync(join(dependencyRoot(), path));
    if (sha256(data) !== d.dependency.files[path]) throw new Error(`${DEPENDENCY} digest mismatch for ${path}`);
    write(join(dir, 'node_modules', DEPENDENCY, path), data);
  }
  return (pinned = dir);
}

function flyman(args: string[]) {
  try {
    return execFileSync(process.execPath, [join(pinnedFlyman(), 'scripts', args[0]!), ...args.slice(1)], { cwd: REPO, maxBuffer: 1 << 26 }).toString().trim().split('\n').at(-1)!;
  } catch (error: any) {
    return String(error.stdout ?? '').trim().split('\n').at(-1) || JSON.stringify({ execution: 'ERROR', detail: String(error.message).slice(0, 400) });
  }
}

function freeze() {
  const workshop = Object.fromEntries(workshopFiles().map(rel => [rel, sha256(readFileSync(join(WORKSHOP, rel)))]));
  const skills = Object.fromEntries(skillFiles().map(path => [path, sha256(atSkills(path))]));
  const flymanDigests = Object.fromEntries(flymanFiles().map(path => [path, sha256(atSkills(path))]));
  const lock = JSON.parse(atSkills(`${F}/package-lock.json`).toString()).packages[`node_modules/${DEPENDENCY}`];
  const installed = readJson<{ version: string }>(join(dependencyRoot(), 'package.json'));
  if (installed.version !== lock.version) throw new Error(`installed ${DEPENDENCY} ${installed.version} is not the locked ${lock.version}`);
  const dependency = { name: DEPENDENCY, version: lock.version, lockIntegrity: lock.integrity, files: Object.fromEntries(walk(dependencyRoot()).map(path => [path, sha256(readFileSync(join(dependencyRoot(), path)))])) };
  const baselines = Object.fromEntries(COMPARABLE.map(source => viBaseline(source)).map(path => [path, sha256(readFileSync(join(REPO, path)))]));
  write(digestsPath(), json({ skillsRevision: SKILLS_REV, workshop, skills, flyman: flymanDigests, dependency, baselines }));
  log('froze', Object.keys(workshop).length, 'Workshop files,', Object.keys(skills).length, 'Skill files,', Object.keys(flymanDigests).length, 'Flyman files,',
    Object.keys(dependency.files).length, 'dependency files and', Object.keys(baselines).length, 'baselines');
}

/** Every problem with the freeze. At launch the digest file must also be the committed, reviewed one. */
function verifyFreeze(mode: 'preparation' | 'launch'): string[] {
  const d = digests();
  const problems: string[] = [];
  for (const rel of workshopFiles()) if (!(rel in d.workshop)) problems.push(`not frozen: ${rel}`);
  for (const [rel, expected] of Object.entries(d.workshop)) {
    if (!existsSync(join(WORKSHOP, rel))) problems.push(`missing: ${rel}`);
    else if (sha256(readFileSync(join(WORKSHOP, rel))) !== expected) problems.push(`changed: ${rel}`);
  }
  for (const [path, expected] of Object.entries(d.skills)) {
    if (sha256(atSkills(path)) !== expected) problems.push(`Skill changed at ${SKILLS_REV}: ${path}`);
    const live = join(REPO, path);
    if (!existsSync(live) || sha256(readFileSync(live)) !== expected) problems.push(`Skill in the working tree differs from #93: ${path}`);
  }
  if (Object.keys(d.skills).length !== skillFiles().length) problems.push('Skill file list differs');
  for (const [path, expected] of Object.entries(d.baselines)) {
    if (!existsSync(join(REPO, path)) || sha256(readFileSync(join(REPO, path))) !== expected) problems.push(`Experiment VI baseline changed: ${path}`);
  }
  if (COMPARABLE.some(source => !(viBaseline(source) in d.baselines))) problems.push('baseline list differs');
  try { pinnedFlyman(); } catch (error: any) { problems.push(String(error.message)); }
  if (!problems.length) {
    const regenerated = flyman(['prepare-sources.ts', '--config', join(WORKSHOP, 'corpus', 'sources.json'), '--out', join(WORKSHOP, 'corpus'), '--check']);
    if (!regenerated.includes('"outcome":"PASS"')) problems.push(`corpus regeneration: ${regenerated.slice(0, 300)}`);
    try { execFileSync(process.execPath, [join(WORKSHOP, 'execution', 'extract-window-map.ts'), '--check'], { cwd: REPO, env: { ...process.env, KHAI_VII_FLYMAN: pinnedFlyman() } }); }
    catch (error: any) { problems.push(`wm derivation: ${String(error.stdout ?? error.message).slice(0, 300)}`); }
  }
  if (mode === 'preparation') {
    for (const dir of ['runs', 'reading', 'review']) if (existsSync(join(WORKSHOP, dir))) problems.push(`an experimental record exists: ${dir}/`);
  } else {
    let committed: Buffer | null = null;
    try { committed = git('show', `HEAD:${X}/digests.json`); } catch { /* not committed */ }
    if (!committed || !committed.equals(readFileSync(digestsPath()))) problems.push('digests.json is not the committed freeze');
  }
  return problems;
}

/** Refuse to launch unless every input matches the committed freeze. Returns the freeze identity recorded with the run. */
function launchGate() {
  const problems = verifyFreeze('launch');
  if (problems.length) throw new Error(`the inputs do not match the reviewed freeze: ${problems.join('; ')}`);
  return { digestsSha256: sha256(readFileSync(digestsPath())), skillsRevision: SKILLS_REV, flyman: `${F}@${SKILLS_REV}` };
}

export function check() {
  const problems = verifyFreeze('preparation');
  const d = digests();
  console.log(JSON.stringify({ check: 'experiment-vii-preparation', workshopFiles: Object.keys(d.workshop).length, skillFiles: Object.keys(d.skills).length,
    flymanFiles: Object.keys(d.flyman).length, dependencyFiles: Object.keys(d.dependency.files).length, baselines: Object.keys(d.baselines).length, problems }));
  return problems;
}

// ---------------------------------------------------------------- durable records

/** Whether a process that started a run is still alive. */
function alive(pid: number) {
  try { process.kill(pid, 0); return true; } catch (error: any) { return error.code === 'EPERM'; }
}

/** Claim a run exclusively and durably before its first session. A run that was ever started is never started again. */
function claim(dir: string, done: string, freezeId: object) {
  mkdirSync(dir, { recursive: true });
  if (existsSync(join(dir, done))) return 'concluded' as const;
  try {
    writeFileSync(join(dir, 'started.json'), json({ startedAt: now(), pid: process.pid, freeze: freezeId }), { flag: 'wx' });
    return 'claimed' as const;
  } catch (error: any) {
    if (error.code !== 'EEXIST') throw error;
    return existsSync(join(dir, done)) ? 'concluded' as const : 'unconcluded' as const;
  }
}

function claimOrRefuse(dir: string, done: string, freezeId: object, what: string, closeWith: string) {
  const state = claim(dir, done, freezeId);
  if (state === 'unconcluded') throw new Error(`${what} was started and has not concluded: it may still be running, or it was interrupted. It is never relaunched; record it with \`${closeWith}\`.`);
  return state;
}

/** Before closing an interrupted run, its starter must be gone. */
function startedAndGone(dir: string, what: string) {
  if (!existsSync(join(dir, 'started.json'))) throw new Error(`${what} was never started`);
  const started = readJson<{ pid: number; startedAt: string }>(join(dir, 'started.json'));
  if (alive(started.pid)) throw new Error(`${what} may still be running (process ${started.pid}): not closed`);
  return started;
}

// ---------------------------------------------------------------- sources

type Authored = { play: string; authoredMaterial: { path: string; gitBlob: string }[] };

function authored(source: string): Authored {
  if (source === 'wm') return JSON.parse(frozen('corpus/wm/manifest.json').toString());
  return (JSON.parse(frozen('corpus/manifest.json').toString()) as { sources: Record<string, Authored> }).sources[source]!;
}

function agreement(source: string) {
  const all = JSON.parse(frozen('agreements.json').toString()) as {
    sources: Record<string, { human: 'actual' | 'simulated'; agreement: string }>; wording: Record<string, string>;
  };
  const entry = all.sources[source]!;
  return { permitted: entry.agreement === 'permitted', wording: all.wording[entry.human]! };
}

const promptbookNote = (source: string) => source === 'wm'
  ? ' (released by the Human for this work; the role packets and private views were not released)' : '';

const fill = (text: string, values: Record<string, string>) => Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{${key}}`, value), text);

// ---------------------------------------------------------------- rooms

type Staged = { path: string; from: string; sha256: string; verified: string };

class Room {
  readonly dir: string;
  readonly staged: Staged[] = [];
  constructor(label: string) {
    mkdirSync(ROOMS, { recursive: true });
    this.dir = mkdtempSync(join(ROOMS, `${label}-`));
  }
  workshop(as: string, rel: string) { this.put(as, frozen(rel), `${X}/${rel}`, 'digests.json'); }
  skills(paths: string[]) {
    for (const path of paths) this.put(`skills/${path.replace('playmaking/opera/skills/', '')}`, skill(path), `${path}@${SKILLS_REV}`, 'digests.json');
  }
  play(source: string) {
    const { play, authoredMaterial } = authored(source);
    const root = dirname(play);
    for (const entry of authoredMaterial) {
      const data = git('cat-file', 'blob', entry.gitBlob);
      this.put(`play/${relative(root, entry.path).replace(/\\/g, '/')}`, data, entry.path, `git blob ${entry.gitBlob}`);
    }
  }
  source(source: string, withJson: boolean) {
    this.workshop('source/raw-performance.md', `corpus/${source}/source.md`);
    this.workshop('source/promptbook.md', `corpus/${source}/promptbook.md`);
    if (withJson) this.workshop('source/source.json', `corpus/${source}/source.json`);
  }
  produced(as: string, data: string | Buffer, from: string) { this.put(as, data, from, 'produced in this run'); }
  private put(as: string, data: string | Buffer, from: string, verified: string) {
    write(join(this.dir, as), data);
    this.staged.push({ path: as, from, sha256: sha256(data), verified });
  }
}

// ---------------------------------------------------------------- sessions

type NativeSettings = { model: string | null; effort: string | null; approval: string | null };
type Turn = {
  label: string; command: string; startedAt: string; endedAt: string; exitCode: number | null; thread: string | null;
  inputSha256: string; messages: { phase: string | null; text: string }[]; final: string | null;
  tools: Record<string, number>; commands: { command: string; exitCode: number | null }[]; webSearches: string[];
  usage: unknown; stderrTail: string; native?: NativeSettings[]; deviations?: string[];
};

let cliVersion: string | null = null;
/** The Codex CLI must be the pinned version before any session starts. */
function preflight() {
  if (cliVersion) return cliVersion;
  const version = STUB ? `codex-cli ${CODEX_VERSION} (stub)` : execFileSync('codex', ['--version']).toString().trim();
  if (!version.includes(CODEX_VERSION)) throw new Error(`Codex CLI is ${version}, not the pinned ${CODEX_VERSION}`);
  return (cliVersion = version);
}

function codex(cwd: string, args: string[], input: string, label: string): Promise<Turn> {
  const startedAt = now();
  const [bin, binArgs] = STUB ? [process.execPath, [STUB, 'exec', ...args]] : ['codex', ['exec', ...args]];
  return new Promise(done => {
    const child = spawn(bin, binArgs, { cwd, stdio: ['pipe', 'pipe', 'pipe'], env: STUB ? { ...process.env, KHAI_VII_SESSIONS: SESSIONS } : process.env });
    let out = '';
    let err = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { err += chunk; });
    const timer = setTimeout(() => child.kill(), 90 * 60_000);
    const finish = (exitCode: number | null) => {
      clearTimeout(timer);
      const turn: Turn = {
        label, command: ['codex', 'exec', ...args].join(' '), startedAt, endedAt: now(), exitCode, thread: null,
        inputSha256: sha256(input), messages: [], final: null, tools: {}, commands: [], webSearches: [], usage: null,
        stderrTail: err.split('\n').slice(-12).join('\n'),
      };
      for (const line of out.split('\n')) {
        let event: any;
        try { event = JSON.parse(line); } catch { continue; }
        if (event.type === 'thread.started') turn.thread = event.thread_id;
        if (event.type === 'turn.completed') turn.usage = event.usage;
        if (event.type === 'item.completed') {
          const item = event.item;
          turn.tools[item.type] = (turn.tools[item.type] ?? 0) + 1;
          if (item.type === 'agent_message') turn.messages.push({ phase: item.phase ?? null, text: item.text });
          if (item.type === 'command_execution') turn.commands.push({ command: item.command, exitCode: item.exit_code ?? null });
          if (item.type === 'web_search') turn.webSearches.push(item.query ?? JSON.stringify(item));
        }
      }
      const finals = turn.messages.filter(message => message.phase === 'final_answer');
      turn.final = (finals.at(-1) ?? turn.messages.at(-1))?.text ?? null;
      done(turn);
    };
    child.on('error', error => { err += String(error); finish(null); });
    child.on('close', finish);
    child.stdin.end(input);
  });
}

const ok = (turn: Turn) => turn.exitCode === 0 && !!turn.thread && turn.final !== null;

function findRollout(dir: string, thread: string): string | null {
  if (!existsSync(dir)) return null;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { const found = findRollout(path, thread); if (found) return found; }
    else if (name.includes(thread) && name.endsWith('.jsonl')) return path;
  }
  return null;
}

/** The native session record: what it received and returned, and the effective settings of every turn. */
function nativeRecord(thread: string) {
  const file = findRollout(SESSIONS, thread);
  if (!file) return null;
  const users: string[] = [];
  const assistant: string[] = [];
  const settings: NativeSettings[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let entry: any;
    try { entry = JSON.parse(line); } catch { continue; }
    const payload = entry.payload ?? {};
    const text = () => (payload.content ?? []).map((part: any) => part.text ?? '').join('');
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'user' && !text().startsWith('<environment_context>')) users.push(text());
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'assistant') assistant.push(text());
    if (entry.type === 'turn_context') settings.push({ model: payload.model ?? null, effort: payload.effort ?? payload.reasoning_effort ?? null, approval: payload.approval_policy ?? null });
  }
  return { file: file.replace(homedir(), '~'), users, assistant, settings };
}

function deviationsOf(settings: NativeSettings[]) {
  if (!settings.length) return ['the native record has no turn settings'];
  return settings.flatMap((s, i) => [
    s.model !== MODEL ? `turn ${i + 1}: model ${s.model}, not ${MODEL}` : null,
    s.effort !== EFFORT ? `turn ${i + 1}: reasoning ${s.effort}, not ${EFFORT}` : null,
    s.approval !== APPROVAL ? `turn ${i + 1}: approval ${s.approval}, not ${APPROVAL}` : null,
  ].filter((x): x is string => x !== null));
}

class Session {
  readonly sent: string[] = [];
  readonly turns: Turn[] = [];
  readonly room: Room;
  readonly role: string;
  constructor(room: Room, role: string) {
    this.room = room;
    this.role = role;
  }
  get thread() { return this.turns.find(turn => turn.thread)?.thread ?? null; }
  /** One turn with the pinned settings. Its native settings are read back and any deviation is flagged on the turn. */
  async say(input: string, label: string) {
    preflight();
    const args = this.thread
      ? ['resume', '--json', '--skip-git-repo-check', ...SETTING_ARGS, this.thread, '-']
      : ['--json', '--skip-git-repo-check', ...SETTING_ARGS, '-'];
    const turn = await codex(this.room.dir, args, input, label);
    this.sent.push(input);
    this.turns.push(turn);
    if (turn.thread) {
      const native = nativeRecord(turn.thread);
      turn.native = native?.settings ?? [];
      turn.deviations = native ? deviationsOf(native.settings) : ['no native session record found'];
    }
    return turn;
  }
  record(dir: string) {
    write(join(dir, `${this.role}-room.json`), json({ room: this.room.dir.replace(homedir(), '~'), skillsRevision: SKILLS_REV, staged: this.room.staged, settings: SETTINGS, cli: cliVersion }));
    const native = this.thread ? nativeRecord(this.thread) : null;
    const cli = this.turns.flatMap(turn => turn.messages.map(message => message.text));
    write(join(dir, `${this.role}-session.json`), json({
      inputs: this.sent, turns: this.turns,
      native: native ? {
        thread: this.thread, found: true, file: native.file, settings: native.settings, deviations: deviationsOf(native.settings),
        inputsMatch: native.users.length === this.sent.length && native.users.every((text, i) => text === this.sent[i]),
        assistantMatch: native.assistant.length === cli.length && native.assistant.every((text, i) => text === cli[i]),
      } : { thread: this.thread, found: false },
    }));
  }
}

/** A session that ran under other settings than the pinned ones stops its run. */
const deviated = (turn: Turn) => turn.deviations?.length ? `settings deviation: ${turn.deviations.join('; ')}` : null;

// ---------------------------------------------------------------- answers

/** Split an answer at its exact level-2 headings, in order. */
export function parts(answer: string, headings: string[]) {
  const lines = answer.replace(/\r\n/g, '\n').split('\n');
  const at: number[] = [];
  let from = 0;
  for (const heading of headings) {
    const index = lines.findIndex((line, i) => i >= from && line.trim() === `## ${heading}`);
    if (index < 0) return { ok: false as const, missing: heading };
    at.push(index);
    from = index + 1;
  }
  const out: Record<string, string> = {};
  headings.forEach((heading, i) => {
    out[heading] = lines.slice(at[i]! + 1, i + 1 < at.length ? at[i + 1] : lines.length).join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');
  });
  return { ok: true as const, parts: out };
}

function recordText(part: string) {
  const fenced = part.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
  const text = (fenced ? fenced[1]! : part).trim();
  let parsed = true;
  try { JSON.parse(text); } catch { parsed = false; }
  return { text: text + '\n', fenced: !!fenced, parsed };
}

function workText(part: string) {
  const fence = part.match(/^```[a-z]*\n([\s\S]*)\n```$/);
  return fence && !fence[1]!.includes('\n```') ? { text: fence[1]! + '\n', unwrapped: true } : { text: part ? part + '\n' : '', unwrapped: false };
}

/** The Editor's delivery: work, record and note, or the heading that is missing. */
function extractDelivery(answer: string | null, dir: string): { ok: boolean; missing?: string } {
  const split = parts(answer ?? '', ['Work', 'Edition record', 'Editorial note']);
  if (!split.ok || !split.parts['Work']!.trim()) {
    const extraction = { ok: false, missing: split.ok ? 'Work (empty)' : split.missing };
    write(join(dir, 'extraction.json'), json(extraction));
    return extraction;
  }
  const work = workText(split.parts['Work']!);
  const record = recordText(split.parts['Edition record']!);
  write(join(dir, 'work.md'), work.text);
  write(join(dir, 'edition-record.json'), record.text);
  write(join(dir, 'editorial-note.md'), split.parts['Editorial note']! + '\n');
  const extraction = { ok: true, workUnwrapped: work.unwrapped, recordFenced: record.fenced, recordParses: record.parsed };
  write(join(dir, 'extraction.json'), json(extraction));
  return extraction;
}

/** The Publisher's decision word, read from the first non-empty line. */
export function decisionOf(answer: string) {
  const first = answer.replace(/\r\n/g, '\n').trimStart().split('\n')[0] ?? '';
  const word = first.replace(/[*_#`\s.:]/g, '').toUpperCase();
  return ['ACCEPT', 'RETURN', 'DECLINE', 'ESCALATE'].includes(word) ? word : null;
}

function verify(source: string, dir: string) {
  const line = flyman(['verify-edition.ts', 'captured', '--source', join(WORKSHOP, 'corpus', source, 'source.json'), '--turns', join(WORKSHOP, 'human-turns.json'),
    '--edition', join(dir, 'work.md'), '--record', join(dir, 'edition-record.json'),
    '--human-rendering', agreement(source).permitted ? 'permitted' : 'not-permitted']);
  write(join(dir, 'verification.json'), line + '\n');
  let outcome = 'ERROR';
  try { const parsed = JSON.parse(line); outcome = parsed.outcome ?? parsed.execution; } catch { /* recorded as delivered */ }
  return outcome;
}

// ---------------------------------------------------------------- pipeline

type Outcome = 'accepted' | 'declined' | 'escalated' | 'failed' | 'interrupted' | 'return-beyond-limit' | 'invalid-decision';
type PipelineRecord = {
  source: string; pipeline: string; stub: boolean; freeze: object; startedAt: string; outcome?: Outcome; reason?: string;
  rounds: { round: number; delivered: boolean; verification?: string; reading?: boolean; decision?: string | null }[];
  returnsUsed: number; lastDelivery: number | null; endedAt?: string; closedAt?: string;
};
const MESSAGE = (name: string) => frozen(`messages/${name}.md`).toString();

export async function pipeline(source: string, p: string) {
  if (!SOURCES.includes(source as any) || !PIPELINES.includes(p as any)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'pipeline.json', freezeId, `pipeline ${source} ${p}`, `close ${source} ${p}`) === 'concluded') return log(source, p, 'already concluded: never relaunched');
  const note = promptbookNote(source);
  const record: PipelineRecord = { source, pipeline: p, stub: !!STUB, freeze: freezeId, startedAt: now(), rounds: [], returnsUsed: 0, lastDelivery: null };

  const publisherRoom = new Room(`${source}-${p}-publisher`);
  publisherRoom.produced('brief.md', fill(frozen('brief.md').toString(), { rendering: agreement(source).wording }), `${X}/brief.md with agreements.json`);
  publisherRoom.skills(SKILL_PATHS.filter(path => !path.endsWith('khai-editor')).flatMap(path => skillFiles().filter(file => file === path || file.startsWith(`${path}/`))));
  publisherRoom.source(source, false);
  publisherRoom.play(source);
  const publisher = new Session(publisherRoom, 'publisher');

  const editorRoom = new Room(`${source}-${p}-editor`);
  editorRoom.skills(SKILL_PATHS.filter(path => !path.endsWith('khai-publisher')).flatMap(path => skillFiles().filter(file => file === path || file.startsWith(`${path}/`))));
  editorRoom.source(source, true);
  editorRoom.play(source);
  const editor = new Session(editorRoom, 'editor');

  /** Progress is durable after every step, so an interrupted pipeline keeps its evidence and its last delivery. */
  const save = () => { write(join(dir, 'progress.json'), json(record)); publisher.record(dir); editor.record(dir); };
  const end = (outcome: Outcome, reason?: string) => {
    record.outcome = outcome;
    if (reason) record.reason = reason;
    record.endedAt = now();
    save();
    write(join(dir, 'pipeline.json'), json(record));
    log(source, p, outcome, reason ?? '');
    return record;
  };
  save();

  log(source, p, 'commission');
  const commissioning = await publisher.say(fill(MESSAGE('publisher-commission'), { 'promptbook-note': note }), `${source}-${p}-publisher-commission`);
  write(join(dir, 'publisher-answers', '0-commission.md'), (commissioning.final ?? '') + '\n');
  save();
  if (deviated(commissioning)) return end('failed', deviated(commissioning)!);
  const commission = parts(commissioning.final ?? '', ['Commission']);
  if (!ok(commissioning) || !commission.ok || !commission.parts['Commission']!.trim()) return end('failed', 'no commission');
  write(join(dir, 'commission.md'), commission.parts['Commission']! + '\n');
  editorRoom.produced('commission.md', commission.parts['Commission']! + '\n', `runs/${source}/${p}/commission.md`);

  let input = fill(MESSAGE('editor-opening'), { 'promptbook-note': note });
  for (let round = 1; ; round++) {
    const roundDir = join(dir, 'rounds', String(round));
    const delivered = await editor.say(input, `${source}-${p}-editor-${round}`);
    write(join(roundDir, 'editor-answer.md'), (delivered.final ?? '') + '\n');
    const extraction = ok(delivered) ? extractDelivery(delivered.final, roundDir) : { ok: false, missing: 'session failed' };
    const entry: PipelineRecord['rounds'][number] = { round, delivered: extraction.ok };
    record.rounds.push(entry);
    if (extraction.ok) record.lastDelivery = round;
    save();
    if (!extraction.ok) return end('failed', `round ${round}: no delivery (${extraction.missing ?? 'unknown'})`);
    entry.verification = verify(source, roundDir);
    save();
    if (deviated(delivered)) return end('failed', `round ${round}: ${deviated(delivered)}`);

    publisherRoom.produced(`delivered/${round}/work.md`, readFileSync(join(roundDir, 'work.md')), `runs/${source}/${p}/rounds/${round}/work.md`);
    const reading = await publisher.say(fill(MESSAGE('publisher-reading'), { round: String(round) }), `${source}-${p}-publisher-reading-${round}`);
    write(join(roundDir, 'publisher-reading.md'), (reading.final ?? '') + '\n');
    entry.reading = ok(reading) && parts(reading.final ?? '', ['Reading']).ok;
    save();
    if (deviated(reading)) return end('failed', `round ${round}: ${deviated(reading)}`);
    if (!ok(reading)) return end('failed', `round ${round}: Publisher reading session failed`);

    for (const name of ['edition-record.json', 'editorial-note.md', 'verification.json']) {
      publisherRoom.produced(`delivered/${round}/${name}`, readFileSync(join(roundDir, name)), `runs/${source}/${p}/rounds/${round}/${name}`);
    }
    const remaining = RETURNS - record.returnsUsed;
    const deciding = await publisher.say(fill(MESSAGE('publisher-decision'), {
      round: String(round), returns: String(remaining),
      'return-rule': remaining > 0 ? 'RETURN is available.' : 'No returns remain: RETURN is not available.',
    }), `${source}-${p}-publisher-decision-${round}`);
    write(join(roundDir, 'publisher-decision.md'), (deciding.final ?? '') + '\n');
    entry.decision = ok(deciding) ? decisionOf(deciding.final!) : null;
    save();
    if (deviated(deciding)) return end('failed', `round ${round}: ${deviated(deciding)}`);
    if (!ok(deciding)) return end('failed', `round ${round}: Publisher decision session failed`);
    const decision = entry.decision;
    if (decision === 'ACCEPT') {
      const colophon = parts(deciding.final!, ['Colophon']);
      if (colophon.ok) write(join(dir, 'colophon.md'), colophon.parts['Colophon']! + '\n');
      return end('accepted', colophon.ok ? undefined : 'accepted without a colophon section');
    }
    if (decision === 'DECLINE') return end('declined');
    if (decision === 'ESCALATE') return end('escalated', 'unresolved until after the Owner\'s blind reading');
    if (decision !== 'RETURN') return end('invalid-decision', 'first line is not ACCEPT, RETURN, DECLINE or ESCALATE');
    if (remaining <= 0) return end('return-beyond-limit');
    record.returnsUsed += 1;
    save();
    const concerns = parts(deciding.final!, ['Concerns']);
    input = fill(MESSAGE('editor-revision'), { concerns: concerns.ok ? concerns.parts['Concerns']! : deciding.final!.trim() });
  }
}

/** Record an interrupted pipeline as failed, with its evidence and last delivery. It is never relaunched. */
export function close(source: string, p: string) {
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: nothing to close');
  const started = startedAndGone(dir, `pipeline ${source} ${p}`);
  const record: PipelineRecord = existsSync(join(dir, 'progress.json')) ? readJson(join(dir, 'progress.json'))
    : { source, pipeline: p, stub: !!STUB, freeze: {}, startedAt: started.startedAt, rounds: [], returnsUsed: 0, lastDelivery: null };
  if (record.lastDelivery !== null) {
    const roundDir = join(dir, 'rounds', String(record.lastDelivery));
    const entry = record.rounds.find(r => r.round === record.lastDelivery);
    if (!existsSync(join(roundDir, 'verification.json')) && entry) entry.verification = `${verify(source, roundDir)} (verified when closing)`;
  }
  Object.assign(record, { outcome: 'interrupted', reason: 'the coordinator stopped before the pipeline concluded; not relaunched', closedAt: now() });
  write(join(dir, 'pipeline.json'), json(record));
  log(source, p, 'interrupted: recorded as failed with last delivery', record.lastDelivery);
}

// ---------------------------------------------------------------- reading

/** The last delivered work of a concluded pipeline, or null when it delivered none. */
function lastWork(source: string, p: string): string | null {
  const record = readJson<{ lastDelivery: number | null }>(join(RUNS, source, p, 'pipeline.json'));
  return record.lastDelivery === null ? null : join(RUNS, source, p, 'rounds', String(record.lastDelivery), 'work.md');
}

/** An Experiment VI baseline, verified against its frozen digest. */
function baseline(source: string) {
  const path = viBaseline(source);
  const data = readFileSync(join(REPO, path));
  if (sha256(data) !== digests().baselines[path]) throw new Error(`Experiment VI baseline changed: ${path}`);
  return data;
}

export function reading() {
  for (const source of SOURCES) for (const p of PIPELINES) {
    if (!existsSync(join(RUNS, source, p, 'pipeline.json'))) throw new Error(`pipeline ${source} ${p} has not concluded`);
  }
  if (existsSync(join(SECRETS, 'reading-key.json'))) throw new Error('a reading key already exists: never regenerated');
  const key: { nonce: string; sources: Record<string, { labels: Record<string, string>; missing: string[] }> } = { nonce: randomBytes(32).toString('hex'), sources: {} };
  const index = ['# Owner reading copies', '', 'For each source, read the works in label order. Each copy is the work alone. Record your reading with the [form](../forms/owner-reading.md) in `owner-notes.md`. The key is disclosed only after your notes are committed; its SHA-256, committed before you read, is in `reading-key.sha256`.', ''];
  for (const source of SOURCES) {
    const items: { arm: string; data: Buffer }[] = [];
    const missing: string[] = [];
    for (const p of PIPELINES) {
      const work = lastWork(source, p);
      if (work) items.push({ arm: p, data: readFileSync(work) }); else missing.push(p);
    }
    if (COMPARABLE.includes(source)) items.push({ arm: 'VI-E2-final', data: baseline(source) });
    for (let i = items.length - 1; i > 0; i--) { const j = randomInt(i + 1); [items[i], items[j]] = [items[j]!, items[i]!]; }
    key.sources[source] = { labels: {}, missing };
    const links = items.map((item, i) => {
      const label = 'ABCD'[i]!;
      key.sources[source]!.labels[label] = item.arm;
      write(join(READING, source, `${label}.md`), item.data);
      return `[${label}](${source}/${label}.md)`;
    });
    const gap = missing.length ? ` · ${missing.length} commissioned pipeline${missing.length > 1 ? 's' : ''} delivered no work` : '';
    index.push(`- \`${source}\`: ${links.join(' · ')}${gap}`);
  }
  const keyText = json(key);
  write(join(SECRETS, 'reading-key.json'), keyText);
  write(join(READING, 'reading-key.sha256'), `${sha256(keyText)}  reading-key.json\n`);
  write(join(READING, 'README.md'), index.join('\n') + '\n');
  log('reading copies written; key held at', join(SECRETS, 'reading-key.json'), 'sha256', sha256(keyText), '— commit reading/ before the Owner reads');
}

/** The first commit that added a file under the reading folder, or null. */
function firstCommit(file: string) {
  try {
    return execFileSync('git', ['-C', READING, 'log', '--diff-filter=A', '--format=%H', '--', file], { encoding: 'utf8' }).trim().split('\n').filter(Boolean).at(-1) ?? null;
  } catch { return null; }
}

export function disclose() {
  const g = (...args: string[]) => execFileSync('git', ['-C', READING, ...args], { encoding: 'utf8' }).trim();
  const digestCommit = firstCommit('reading-key.sha256');
  const notesCommit = firstCommit('owner-notes.md');
  if (!digestCommit) throw new Error('the key digest was never committed: the key stays closed');
  if (!notesCommit) throw new Error('the Owner\'s notes are not lodged (committed): the key stays closed');
  if (g('status', '--porcelain', '--', 'reading-key.sha256', 'owner-notes.md')) throw new Error('the digest or the notes differ from what was committed: the key stays closed');
  if (digestCommit === notesCommit) throw new Error('the notes were committed together with the digest, not after it: the key stays closed');
  try { g('merge-base', '--is-ancestor', digestCommit, notesCommit); } catch { throw new Error('the notes were not committed after the digest: the key stays closed'); }
  // The key answers to the digest as it was first committed, before the reading. A digest committed again later, as a
  // replacement, is refused outright rather than compared.
  const digestCommits = g('log', '--format=%H', '--', 'reading-key.sha256').split('\n').filter(Boolean);
  if (digestCommits.length !== 1) throw new Error('the key digest was committed again after the original: the key stays closed');
  const keyText = readFileSync(join(SECRETS, 'reading-key.json'));
  const committed = g('show', `${digestCommit}:./reading-key.sha256`).split(/\s+/)[0];
  if (sha256(keyText) !== committed) throw new Error('the held key does not match the original committed digest');
  write(join(READING, 'reading-key.json'), keyText);
  log('key disclosed with its nonce; it matches', committed, 'committed in', digestCommit.slice(0, 12), 'before the notes in', notesCommit.slice(0, 12));
}

// ---------------------------------------------------------------- review

export async function reviewer(source: string) {
  if (!existsSync(join(READING, 'reading-key.json'))) throw new Error('the Owner\'s reading is not concluded: the Reviewer waits');
  const dir = join(REVIEW, source);
  if (existsSync(join(dir, 'session.json'))) return log(source, 'review', 'already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'session.json', freezeId, `the Reviewer for ${source}`, `close-review ${source}`) === 'concluded') return log(source, 'review', 'already concluded: never relaunched');
  const works = PIPELINES.filter(p => lastWork(source, p));
  for (let i = works.length - 1; i > 0; i--) { const j = randomInt(i + 1); [works[i], works[j]] = [works[j]!, works[i]!]; }
  const key = Object.fromEntries(works.map((p, i) => [['U', 'V'][i]!, p]));
  write(join(dir, 'blind-key.json'), json({ ...key, missing: PIPELINES.filter(p => !works.includes(p)) }));
  const room = new Room(`${source}-review`);
  room.workshop('forms/fidelity.md', 'forms/fidelity.md');
  room.source(source, true);
  room.play(source);
  room.skills([`${F}/references/publication-delivery.md`]);
  for (const [label, p] of Object.entries(key)) {
    const from = join(RUNS, source, p, 'rounds', String(readJson<{ lastDelivery: number }>(join(RUNS, source, p, 'pipeline.json')).lastDelivery));
    for (const name of ['work.md', 'edition-record.json', 'editorial-note.md', 'verification.json']) {
      if (existsSync(join(from, name))) room.produced(`works/${label}/${name}`, readFileSync(join(from, name)), `${source}/${p} (blind)`);
    }
    room.produced(`works/${label}/commission.md`, readFileSync(join(RUNS, source, p, 'commission.md')), `${source}/${p} (blind)`);
  }
  const session = new Session(room, 'reviewer');
  session.record(dir);
  const turn = await session.say(fill(MESSAGE('reviewer-opening'), { 'promptbook-note': promptbookNote(source) }), `${source}-review`);
  write(join(dir, 'assessment.md'), `# Fidelity assessment · ${source}\n\nThe Reviewer's answer, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${turn.final ?? ''}\n`);
  session.record(dir);
  const outcome = deviated(turn) ? 'failed' : ok(turn) ? 'completed' : 'failed';
  write(join(dir, 'session.json'), json({ outcome, reason: deviated(turn) ?? undefined, thread: session.thread, freeze: freezeId }));
  log(source, 'review', outcome);
}

/** Record an interrupted Reviewer session as failed. It is never relaunched. */
export function closeReview(source: string) {
  const dir = join(REVIEW, source);
  if (existsSync(join(dir, 'session.json'))) return log(source, 'review', 'already concluded: nothing to close');
  startedAndGone(dir, `the Reviewer for ${source}`);
  write(join(dir, 'session.json'), json({ outcome: 'interrupted', reason: 'the coordinator stopped before the review concluded; not relaunched', closedAt: now() }));
  log(source, 'review', 'interrupted: recorded as failed');
}

// ---------------------------------------------------------------- entry

if (import.meta.main) {
  const [command, source, p] = process.argv.slice(2).filter(arg => arg !== '--launch');
  const launch = process.argv.includes('--launch');
  if ((command === 'pipeline' || command === 'reviewer') && !launch && !STUB) {
    console.error('Sessions start only with --launch, after the Owner approves the preparation.');
    process.exit(2);
  }
  try {
    if (command === 'freeze') freeze();
    else if (command === 'check') process.exitCode = check().length ? 1 : 0;
    else if (command === 'pipeline') await pipeline(source!, p!);
    else if (command === 'close') close(source!, p!);
    else if (command === 'reading') reading();
    else if (command === 'disclose') disclose();
    else if (command === 'reviewer') await reviewer(source!);
    else if (command === 'close-review') closeReview(source!);
    else { console.error('usage: coordinator.ts freeze | check | pipeline <source> <P1|P2> --launch | close <source> <P1|P2> | reading | disclose | reviewer <source> --launch | close-review <source>'); process.exitCode = 2; }
  } catch (error: any) {
    console.error(`refused: ${error.message}`);
    process.exitCode = 1;
  }
}
