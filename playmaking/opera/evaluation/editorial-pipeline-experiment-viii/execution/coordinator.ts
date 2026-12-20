// Experiment VIII coordinator: Experiment VII's, copied, with only its pins, paths, staging and verification binding
// changed. It stages rooms, runs the Publisher and Editor sessions of each pipeline, takes each delivery as the Editor's
// files, binds the Editor's own verification to them, runs the Flyman independently, prepares the Owner's blind reading
// and the Reviewer session. It writes no artistic or editorial text and makes no judgement. Run inside the repository:
//   node coordinator.ts freeze                          write digests.json over every frozen input (preparation only)
//   node coordinator.ts check                           verify the freeze; launches nothing
//   node coordinator.ts probe                           show, without a model, that an Editor room can run the verifier
//   node coordinator.ts pipeline i-g <P1|P2> --launch
//   node coordinator.ts close i-g <P1|P2>               record an interrupted pipeline as failed; never relaunches it
//   node coordinator.ts reading                         reading copies; nonce-bearing key outside the repo, its SHA-256 inside
//   node coordinator.ts disclose                        once the Owner's notes are committed after the digest: publish the key
//   node coordinator.ts reviewer i-g --launch           after the key is disclosed
//   node coordinator.ts close-review i-g                record an interrupted Reviewer session as failed
// Every launch first checks its inputs against the committed freeze. With KHAI_VIII_CODEX set to a stub script, sessions
// go to that stub and every output goes under KHAI_VIII_RUNS and KHAI_VIII_SECRETS, outside the Workshop. That mode exists
// for the coordinator's test, which may also name test pipelines T1, T2 and so on.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const X = 'playmaking/opera/evaluation/editorial-pipeline-experiment-viii';
const VII = 'playmaking/opera/evaluation/artistic-transformation-experiment-vii';
const VI = 'playmaking/opera/evaluation/publisher-editorial-experiment-vi';
const F = 'playmaking/opera/skills/khai-flyman';
const DEPENDENCY = '@kaihacksai/kaal-shares';
/** The Skills under test: `main` after the edition record contract (#116, opened in #122). */
const SKILLS_REV = '6aa24029a50e1c46700a3a49fe6fa01529a6aa0f';
/** Experiment VII's Skills, against which the Skill change is checked: the Publisher unchanged, the Editor by E4 only. */
const PRIOR_REV = '8695f8d8879c59ed4f2623c1054504fe1ec62b17';
const E4 = ' Before delivering, verify the exact work and record you deliver with the Flyman\'s edition verifier where the commission provides it, and verify again after any change. State in the editorial note whether the delivered files were verified and with what result. Never claim a verification you could not run or that was made on other files.';
const EDITOR_SKILL = 'playmaking/opera/skills/khai-editor';
const PUBLISHER_SKILL = 'playmaking/opera/skills/khai-publisher';
const REFERENCE = `${F}/references/publication-delivery.md`;
const SKILL_PATHS = [EDITOR_SKILL, PUBLISHER_SKILL, REFERENCE];
/** The verifier the Editor is given and the Coordinator runs: `verify-edition` and what it loads, nothing else. */
const VERIFIER = ['package.json', 'scripts/command.ts', 'scripts/edition.ts', 'scripts/identity.ts', 'scripts/verify-edition.ts'];
const SOURCE = 'i-g';
const PIPELINES = ['P1', 'P2'] as const;
const RETURNS = 2;
const RENDERING = 'permitted';
const CODEX_VERSION = '0.179.0';
const MODEL = 'gpt-6.2-sol';
const EFFORT = 'medium';
const APPROVAL = 'on-request';
/** The Editor writes and verifies its files in its room; every other role reads only, as in Experiment VII. */
type Sandbox = 'read-only' | 'workspace-write';
const settingArgs = (sandbox: Sandbox) => ['-m', MODEL, '-c', `model_reasoning_effort="${EFFORT}"`, '-c', `approval_policy="${APPROVAL}"`, '-c', `sandbox_mode="${sandbox}"`];
const SETTINGS = { cli: `codex-cli ${CODEX_VERSION}`, model: MODEL, reasoning: EFFORT, approval: APPROVAL };
const VERIFY_COMMAND = 'node skills/khai-flyman/scripts/verify-edition.ts captured --source source/source.json --turns commission/human-turns.json --edition delivery/work.md --record delivery/edition-record.json --human-rendering permitted';
const DELIVERY = ['work.md', 'edition-record.json', 'editorial-note.md'];

/** Experiment VII's frozen inputs, reused byte for byte: each must still equal Experiment VII's own freeze. */
const FROM_VII = [
  'corpus/i-g/source.md', 'corpus/i-g/source.json', 'corpus/i-g/promptbook.md', 'corpus/manifest.json', 'brief.md', 'agreements.json',
  'human-turns.json', 'messages/publisher-reading.md', 'messages/publisher-decision.md', 'messages/reviewer-opening.md', 'forms/fidelity.md',
];
/** The commission Experiment VII's i-g P1 Publisher wrote, reused for both pipelines by the Owner's decision D1. */
const COMMISSION = 'runs/i-g/P1/commission.md';

const STUB = process.env.KHAI_VIII_CODEX;
const WORKSHOP = join(REPO, X);
const RUNS = STUB ? process.env.KHAI_VIII_RUNS! : join(WORKSHOP, 'runs');
const READING = STUB ? join(process.env.KHAI_VIII_RUNS!, '..', 'reading') : join(WORKSHOP, 'reading');
const REVIEW = STUB ? join(process.env.KHAI_VIII_RUNS!, '..', 'review') : join(WORKSHOP, 'review');
const SECRETS = STUB ? process.env.KHAI_VIII_SECRETS! : join(homedir(), '.khai-experiment-viii', 'secrets');
const SESSIONS = STUB ? join(process.env.KHAI_VIII_RUNS!, '..', 'codex-sessions') : join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'sessions');
/**
 * Rooms and the Coordinator's verifier lie outside the system temporary folder, which a writing sandbox can always write:
 * an Editor can then write only in its own room, never in another room or in the verifier the Coordinator runs.
 */
const BASE = STUB ? join(process.env.KHAI_VIII_RUNS!, '..', 'base') : join(homedir(), '.khai-experiment-viii');
const ROOMS = join(BASE, 'rooms');
if (STUB) {
  for (const dir of [process.env.KHAI_VIII_RUNS, process.env.KHAI_VIII_SECRETS]) {
    if (!dir || !relative(WORKSHOP, resolve(dir)).startsWith('..')) throw new Error('stub mode needs KHAI_VIII_RUNS and KHAI_VIII_SECRETS outside the Workshop');
  }
}
const validPipeline = (p: string) => (PIPELINES as readonly string[]).includes(p) || (!!STUB && /^T\d+$/u.test(p));

// ---------------------------------------------------------------- utilities

const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const now = () => new Date().toISOString();
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const write = (path: string, data: string | Buffer) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, data); };
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;
const log = (...parts: unknown[]) => console.log(now(), ...parts);
const git = (...args: string[]) => execFileSync('git', ['-C', REPO, ...args], { maxBuffer: 1 << 28 });
const blobAt = (rev: string, path: string) => git('cat-file', 'blob', `${rev}:${path}`);
const lsTree = (rev: string, ...paths: string[]) => git('ls-tree', '-r', '--name-only', rev, '--', ...paths).toString().trim().split('\n').filter(Boolean).sort();
const home = (path: string) => path.replace(homedir(), '~');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)).map(path => `${name}/${path}`) : [name]).sort();
}

// ---------------------------------------------------------------- the freeze

/** Every Workshop file frozen for the experiment, relative to the Workshop. */
function workshopFiles(): string[] {
  const listed = git('ls-files', '--cached', '--others', '--exclude-standard', '--', X).toString().trim().split('\n').filter(Boolean)
    .map(path => path.slice(X.length + 1).replace(/\\/g, '/'));
  const frozenRoots = ['commission/', 'messages/', 'forms/', 'execution/'];
  return listed.filter(path => frozenRoots.some(root => path.startsWith(root))).sort();
}

const skillFiles = () => lsTree(SKILLS_REV, ...SKILL_PATHS);
const roleSkills = (skill: string) => skillFiles().filter(path => path === REFERENCE || path.startsWith(`${skill}/`));
const dependencyRoot = () => join(REPO, F, 'node_modules', DEPENDENCY);
const viBaseline = () => [`${VI}/runs/${SOURCE}/E2/revised/edition.md`, `${VI}/runs/${SOURCE}/E2/edition.md`].find(path => existsSync(join(REPO, path)))!;

type Digests = {
  skillsRevision: string; workshop: Record<string, string>; fromVii: Record<string, string>; commission: Record<string, string>;
  skills: Record<string, string>; verifier: Record<string, string>; lock: { version: string; integrity: string };
  dependency: { name: string; version: string; files: Record<string, string> }; baseline: Record<string, string>;
};
const digestsPath = () => join(WORKSHOP, 'digests.json');
const digests = (): Digests => readJson(digestsPath());

function checked(path: string, expected: string | undefined, what: string): Buffer {
  const data = readFileSync(path);
  if (!expected || sha256(data) !== expected) throw new Error(`digest mismatch for ${what}`);
  return data;
}
/** A frozen Workshop file of this experiment. */
const frozen = (rel: string) => checked(join(WORKSHOP, rel), digests().workshop[rel], rel);
/** A frozen input reused from Experiment VII. */
const fromVii = (rel: string) => checked(join(REPO, VII, rel), (rel === COMMISSION ? digests().commission : digests().fromVii)[rel], `${VII}/${rel}`);
/** A Skill file at the pinned revision. */
function skill(path: string): Buffer {
  const data = blobAt(SKILLS_REV, path);
  if (sha256(data) !== digests().skills[path]) throw new Error(`Skill digest mismatch for ${path}`);
  return data;
}

/** The verifier's files at the pinned revision and its installed dependency, each verified, for staging into a folder. */
function verifierFiles(): { path: string; data: Buffer; from: string }[] {
  const d = digests();
  const files = VERIFIER.map(path => ({ path, data: blobAt(SKILLS_REV, `${F}/${path}`), from: `${F}/${path}@${SKILLS_REV}` }));
  for (const file of files) if (sha256(file.data) !== d.verifier[file.path]) throw new Error(`verifier digest mismatch for ${file.path}`);
  const installed = walk(dependencyRoot());
  if (installed.join('\n') !== Object.keys(d.dependency.files).sort().join('\n')) throw new Error(`the installed ${DEPENDENCY} file list differs from the freeze`);
  for (const path of installed) {
    const data = readFileSync(join(dependencyRoot(), path));
    if (sha256(data) !== d.dependency.files[path]) throw new Error(`${DEPENDENCY} digest mismatch for ${path}`);
    files.push({ path: `node_modules/${DEPENDENCY}/${path}`, data, from: `${DEPENDENCY}@${d.dependency.version}/${path}` });
  }
  return files;
}

/** Every file of a staged verifier that differs from the freeze. */
function verifierChanges(dir: string): string[] {
  const d = digests();
  const expected: Record<string, string> = { ...d.verifier, ...Object.fromEntries(Object.entries(d.dependency.files).map(([path, digest]) => [`node_modules/${DEPENDENCY}/${path}`, digest])) };
  return Object.entries(expected).filter(([path, digest]) => !existsSync(join(dir, path)) || sha256(readFileSync(join(dir, path))) !== digest).map(([path]) => path);
}

let pinned: string | null = null;
/** The Coordinator's own copy of the verifier, outside any room, verified file by file before every use. */
function pinnedVerifier(): string {
  if (!pinned) {
    mkdirSync(BASE, { recursive: true });
    pinned = join(mkdtempSync(join(BASE, 'flyman-')), 'khai-flyman');
    for (const file of verifierFiles()) write(join(pinned, file.path), file.data);
  }
  const changed = verifierChanges(pinned);
  if (changed.length) throw new Error(`the Coordinator's verifier changed: ${changed.join(', ')}`);
  return pinned;
}

type Identity = {
  expectedInputs: (files: { source: string; turns: string; edition: string; record: string; humanRendering: 'permitted' | 'not-permitted' }) => unknown;
  bind: (lines: string[], expected: unknown) => { status: string; outcome?: string; attempts: unknown[] };
};
/** The binding, from the pinned verifier's own `identity.ts`: the same code that names a run's inputs compares them. */
const identity = async (): Promise<Identity> => import(pathToFileURL(join(pinnedVerifier(), 'scripts', 'identity.ts')).href);

/** The Coordinator's independent verification of a delivery, from frozen source and classification bytes. */
function verifyIndependently(dir: string) {
  const script = join(pinnedVerifier(), 'scripts', 'verify-edition.ts');
  const child = spawnSync(process.execPath, [script, 'captured', '--source', join(REPO, VII, 'corpus', SOURCE, 'source.json'), '--turns', join(WORKSHOP, 'commission', 'human-turns.json'),
    '--edition', join(dir, 'work.md'), '--record', join(dir, 'edition-record.json'), '--human-rendering', RENDERING], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const line = child.stdout.trim().split('\n').at(-1) || JSON.stringify({ execution: 'ERROR', detail: String(child.stderr).slice(0, 400) });
  pinnedVerifier();
  return line;
}

/** What the Flyman found, in the experiment's terms: a contract failure, a failure of fidelity evidence, or none. */
export function technicalOf(line: string) {
  let result: { outcome?: string; execution?: string; detail?: { checks?: Record<string, { ok: boolean }> } };
  try { result = JSON.parse(line); } catch { return { outcome: 'ERROR', category: 'error' }; }
  const outcome = result.outcome ?? result.execution ?? 'ERROR';
  if (outcome === 'PASS') return { outcome, category: 'pass' };
  if (outcome !== 'FAIL') return { outcome, category: 'error' };
  return { outcome, category: result.detail?.checks?.['record-shape']?.ok === false ? 'contract' : 'fidelity-evidence' };
}

function freeze() {
  const workshop = Object.fromEntries(workshopFiles().map(rel => [rel, sha256(readFileSync(join(WORKSHOP, rel)))]));
  const viiFreeze = readJson<{ workshop: Record<string, string> }>(join(REPO, VII, 'digests.json')).workshop;
  const fromViiDigests = Object.fromEntries(FROM_VII.map(rel => [rel, sha256(readFileSync(join(REPO, VII, rel)))]));
  for (const [rel, digest] of Object.entries(fromViiDigests)) if (viiFreeze[rel] !== digest) throw new Error(`${rel} is not Experiment VII's frozen file`);
  const commission = { [COMMISSION]: sha256(readFileSync(join(REPO, VII, COMMISSION))) };
  const skills = Object.fromEntries(skillFiles().map(path => [path, sha256(blobAt(SKILLS_REV, path))]));
  const verifier = Object.fromEntries(VERIFIER.map(path => [path, sha256(blobAt(SKILLS_REV, `${F}/${path}`))]));
  const lock = JSON.parse(blobAt(SKILLS_REV, `${F}/package-lock.json`).toString()).packages[`node_modules/${DEPENDENCY}`];
  const installed = readJson<{ version: string }>(join(dependencyRoot(), 'package.json'));
  if (installed.version !== lock.version) throw new Error(`installed ${DEPENDENCY} ${installed.version} is not the locked ${lock.version}`);
  const dependency = { name: DEPENDENCY, version: lock.version, files: Object.fromEntries(walk(dependencyRoot()).map(path => [path, sha256(readFileSync(join(dependencyRoot(), path)))])) };
  const baseline = { [viBaseline()]: sha256(readFileSync(join(REPO, viBaseline()))) };
  write(digestsPath(), json({ skillsRevision: SKILLS_REV, workshop, fromVii: fromViiDigests, commission, skills, verifier, lock: { version: lock.version, integrity: lock.integrity }, dependency, baseline }));
  log('froze', Object.keys(workshop).length, 'Workshop files,', FROM_VII.length + 1, 'Experiment VII inputs,', Object.keys(skills).length, 'Skill files,',
    VERIFIER.length, 'verifier files,', Object.keys(dependency.files).length, 'dependency files and the baseline');
}

/** The facts the preparation states about its inputs, each checked rather than asserted. */
function facts(): string[] {
  const problems: string[] = [];
  const editorNow = blobAt(SKILLS_REV, `${EDITOR_SKILL}/SKILL.md`).toString();
  const editorThen = blobAt(PRIOR_REV, `${EDITOR_SKILL}/SKILL.md`).toString();
  const anchor = 'Write a short editorial note stating your intention, your main choices and your flags.';
  if (editorNow !== editorThen.replace(anchor, anchor + E4)) problems.push('the Editor Skill differs from Experiment VII\'s by more than the E4 sentence');
  if (lsTree(SKILLS_REV, EDITOR_SKILL).join() !== lsTree(PRIOR_REV, EDITOR_SKILL).join()) problems.push('the Editor Skill\'s files differ from Experiment VII\'s');
  for (const path of lsTree(SKILLS_REV, PUBLISHER_SKILL)) {
    let then: Buffer | null = null;
    try { then = blobAt(PRIOR_REV, path); } catch { /* new file */ }
    if (!then || !then.equals(blobAt(SKILLS_REV, path))) problems.push(`the Publisher Skill changed since Experiment VII: ${path}`);
  }
  if (lsTree(SKILLS_REV, PUBLISHER_SKILL).join() !== lsTree(PRIOR_REV, PUBLISHER_SKILL).join()) problems.push('the Publisher Skill\'s files differ from Experiment VII\'s');
  const vii = JSON.parse(readFileSync(join(REPO, VII, 'human-turns.json'), 'utf8')) as { sources: Record<string, unknown> };
  const issued = readFileSync(join(WORKSHOP, 'commission', 'human-turns.json'), 'utf8');
  if (issued !== json({ sources: { [SOURCE]: vii.sources[SOURCE] } })) problems.push('commission/human-turns.json is not Experiment VII\'s i-g entry alone');
  const commission = readFileSync(join(REPO, VII, COMMISSION), 'utf8');
  if (!commission.includes(sha256(readFileSync(join(REPO, VII, 'corpus', SOURCE, 'source.md'))))) problems.push('the commission does not name the frozen Raw Performance\'s digest');
  const agreements = JSON.parse(readFileSync(join(REPO, VII, 'agreements.json'), 'utf8')) as { sources: Record<string, { agreement: string }> };
  if (agreements.sources[SOURCE]?.agreement !== RENDERING) problems.push(`the i-g rendering agreement is not ${RENDERING}`);
  return problems;
}

/** Every problem with the freeze. At launch the digest file must also be the committed, reviewed one. */
function verifyFreeze(mode: 'preparation' | 'launch'): string[] {
  const d = digests();
  const problems: string[] = [];
  for (const rel of workshopFiles()) if (!(rel in d.workshop)) problems.push(`not frozen: ${rel}`);
  const compare = (path: string, expected: string, what: string) => {
    if (!existsSync(path)) problems.push(`missing: ${what}`);
    else if (sha256(readFileSync(path)) !== expected) problems.push(`changed: ${what}`);
  };
  for (const [rel, expected] of Object.entries(d.workshop)) compare(join(WORKSHOP, rel), expected, rel);
  for (const [rel, expected] of Object.entries({ ...d.fromVii, ...d.commission })) compare(join(REPO, VII, rel), expected, `${VII}/${rel}`);
  if (Object.keys(d.fromVii).sort().join() !== [...FROM_VII].sort().join()) problems.push('the Experiment VII input list differs');
  for (const [path, expected] of Object.entries(d.skills)) {
    if (sha256(blobAt(SKILLS_REV, path)) !== expected) problems.push(`Skill changed at ${SKILLS_REV}: ${path}`);
  }
  if (Object.keys(d.skills).sort().join() !== skillFiles().join()) problems.push('Skill file list differs');
  for (const [path, expected] of Object.entries(d.baseline)) compare(join(REPO, path), expected, path);
  if (!(viBaseline() in d.baseline)) problems.push('the baseline differs');
  try { pinnedVerifier(); } catch (error: any) { problems.push(String(error.message)); }
  problems.push(...facts());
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
  return { digestsSha256: sha256(readFileSync(digestsPath())), skillsRevision: SKILLS_REV };
}

export function check() {
  const problems = verifyFreeze('preparation');
  const d = digests();
  console.log(JSON.stringify({
    check: 'experiment-viii-preparation', workshopFiles: Object.keys(d.workshop).length, fromVii: Object.keys(d.fromVii).length + Object.keys(d.commission).length,
    skillFiles: Object.keys(d.skills).length, verifierFiles: Object.keys(d.verifier).length, dependencyFiles: Object.keys(d.dependency.files).length,
    baseline: Object.keys(d.baseline).length, problems,
  }));
  return problems;
}

// ---------------------------------------------------------------- durable records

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

function startedAndGone(dir: string, what: string) {
  if (!existsSync(join(dir, 'started.json'))) throw new Error(`${what} was never started`);
  const started = readJson<{ pid: number; startedAt: string }>(join(dir, 'started.json'));
  if (alive(started.pid)) throw new Error(`${what} may still be running (process ${started.pid}): not closed`);
  return started;
}

// ---------------------------------------------------------------- rooms

type Staged = { path: string; from: string; sha256: string; verified: string };
const fill = (text: string, values: Record<string, string>) => Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{${key}}`, value), text);

class Room {
  readonly dir: string;
  readonly staged: Staged[] = [];
  constructor(label: string) {
    mkdirSync(ROOMS, { recursive: true });
    this.dir = mkdtempSync(join(ROOMS, `${label}-`));
  }
  workshop(as: string, rel: string) { this.put(as, frozen(rel), `${X}/${rel}`, 'digests.json'); }
  vii(as: string, rel: string) { this.put(as, fromVii(rel), `${VII}/${rel}`, 'digests.json, equal to Experiment VII\'s freeze'); }
  skills(paths: string[]) {
    for (const path of paths) this.put(`skills/${path.replace('playmaking/opera/skills/', '')}`, skill(path), `${path}@${SKILLS_REV}`, 'digests.json');
  }
  play() {
    const { play, authoredMaterial } = (JSON.parse(fromVii('corpus/manifest.json').toString()) as { sources: Record<string, { play: string; authoredMaterial: { path: string; gitBlob: string }[] }> }).sources[SOURCE]!;
    const root = dirname(play);
    for (const entry of authoredMaterial) {
      this.put(`play/${relative(root, entry.path).replace(/\\/g, '/')}`, git('cat-file', 'blob', entry.gitBlob), entry.path, `git blob ${entry.gitBlob}`);
    }
  }
  source(withJson: boolean) {
    this.vii('source/raw-performance.md', `corpus/${SOURCE}/source.md`);
    this.vii('source/promptbook.md', `corpus/${SOURCE}/promptbook.md`);
    if (withJson) this.vii('source/source.json', `corpus/${SOURCE}/source.json`);
  }
  verifier() {
    for (const file of verifierFiles()) this.put(`skills/khai-flyman/${file.path}`, file.data, file.from, 'digests.json');
  }
  produced(as: string, data: string | Buffer, from: string) { this.put(as, data, from, 'produced in this run'); }
  /** Every staged file that is no longer as staged. */
  changes() { return this.staged.filter(s => !existsSync(join(this.dir, s.path)) || sha256(readFileSync(join(this.dir, s.path))) !== s.sha256).map(s => s.path); }
  private put(as: string, data: string | Buffer, from: string, verified: string) {
    write(join(this.dir, as), data);
    this.staged.push({ path: as, from, sha256: sha256(data), verified });
  }
}

function editorRoom(label: string) {
  const room = new Room(label);
  room.skills(roleSkills(EDITOR_SKILL));
  room.verifier();
  room.vii('commission.md', COMMISSION);
  room.workshop('commission/human-turns.json', 'commission/human-turns.json');
  room.source(true);
  room.play();
  mkdirSync(join(room.dir, 'delivery'), { recursive: true });
  return room;
}

function publisherRoom(label: string) {
  const room = new Room(label);
  const agreements = JSON.parse(fromVii('agreements.json').toString()) as { sources: Record<string, { human: string }>; wording: Record<string, string> };
  room.produced('brief.md', fill(fromVii('brief.md').toString(), { rendering: agreements.wording[agreements.sources[SOURCE]!.human]! }), `${VII}/brief.md with agreements.json`);
  room.skills(roleSkills(PUBLISHER_SKILL));
  room.vii('commission.md', COMMISSION);
  room.source(false);
  room.play();
  return room;
}

// ---------------------------------------------------------------- sessions

type NativeSettings = { model: string | null; effort: string | null; approval: string | null; sandbox: string | null };
type NativeCommand = { command: string; exitCode: number | null; output: string };
type Turn = {
  label: string; command: string; startedAt: string; endedAt: string; exitCode: number | null; thread: string | null;
  inputSha256: string; messages: { phase: string | null; text: string }[]; final: string | null;
  tools: Record<string, number>; commands: { command: string; exitCode: number | null }[]; webSearches: string[];
  usage: unknown; stderrTail: string; native?: NativeSettings[]; deviations?: string[];
};

let cliVersion: string | null = null;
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
    const child = spawn(bin, binArgs, { cwd, stdio: ['pipe', 'pipe', 'pipe'], env: STUB ? { ...process.env, KHAI_VIII_SESSIONS: SESSIONS } : process.env });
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

/** The native session record: what it received and returned, the effective settings of every turn, and every command run. */
function nativeRecord(thread: string) {
  const file = findRollout(SESSIONS, thread);
  if (!file) return null;
  const users: string[] = [];
  const assistant: string[] = [];
  const settings: NativeSettings[] = [];
  const commands: NativeCommand[] = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let entry: any;
    try { entry = JSON.parse(line); } catch { continue; }
    const payload = entry.payload ?? {};
    const text = () => (payload.content ?? []).map((part: any) => part.text ?? '').join('');
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'user' && !text().startsWith('<environment_context>')) users.push(text());
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'assistant') assistant.push(text());
    if (entry.type === 'turn_context') {
      settings.push({ model: payload.model ?? null, effort: payload.effort ?? payload.reasoning_effort ?? null, approval: payload.approval_policy ?? null, sandbox: payload.sandbox_policy?.type ?? null });
    }
    const item = entry.type === 'event_msg' && payload.type === 'item_completed' ? payload.item : null;
    if (item?.type === 'CommandExecution') {
      commands.push({ command: Array.isArray(item.command) ? item.command.join(' ') : String(item.command), exitCode: item.exit_code ?? null, output: String(item.aggregated_output ?? '') });
    }
  }
  return { file: home(file), users, assistant, settings, commands };
}

function deviationsOf(settings: NativeSettings[], sandbox: Sandbox) {
  if (!settings.length) return ['the native record has no turn settings'];
  return settings.flatMap((s, i) => [
    s.model !== MODEL ? `turn ${i + 1}: model ${s.model}, not ${MODEL}` : null,
    s.effort !== EFFORT ? `turn ${i + 1}: reasoning ${s.effort}, not ${EFFORT}` : null,
    s.approval !== APPROVAL ? `turn ${i + 1}: approval ${s.approval}, not ${APPROVAL}` : null,
    s.sandbox !== sandbox ? `turn ${i + 1}: sandbox ${s.sandbox}, not ${sandbox}` : null,
  ].filter((x): x is string => x !== null));
}

class Session {
  readonly sent: string[] = [];
  readonly turns: Turn[] = [];
  readonly room: Room;
  readonly role: string;
  readonly sandbox: Sandbox;
  constructor(room: Room, role: string, sandbox: Sandbox) {
    this.room = room;
    this.role = role;
    this.sandbox = sandbox;
  }
  get thread() { return this.turns.find(turn => turn.thread)?.thread ?? null; }
  async say(input: string, label: string) {
    preflight();
    const args = this.thread
      ? ['resume', '--json', '--skip-git-repo-check', ...settingArgs(this.sandbox), this.thread, '-']
      : ['--json', '--skip-git-repo-check', ...settingArgs(this.sandbox), '-'];
    const turn = await codex(this.room.dir, args, input, label);
    this.sent.push(input);
    this.turns.push(turn);
    if (turn.thread) {
      const native = nativeRecord(turn.thread);
      turn.native = native?.settings ?? [];
      turn.deviations = native ? deviationsOf(native.settings, this.sandbox) : ['no native session record found'];
    }
    return turn;
  }
  native() { return this.thread ? nativeRecord(this.thread) : null; }
  record(dir: string) {
    write(join(dir, `${this.role}-room.json`), json({ room: home(this.room.dir), skillsRevision: SKILLS_REV, staged: this.room.staged, settings: { ...SETTINGS, sandbox: this.sandbox }, cli: cliVersion }));
    const native = this.native();
    const cli = this.turns.flatMap(turn => turn.messages.map(message => message.text));
    write(join(dir, `${this.role}-session.json`), json({
      inputs: this.sent, turns: this.turns,
      native: native ? {
        thread: this.thread, found: true, file: native.file, settings: native.settings, deviations: deviationsOf(native.settings, this.sandbox),
        inputsMatch: native.users.length === this.sent.length && native.users.every((text, i) => text === this.sent[i]),
        assistantMatch: native.assistant.length === cli.length && native.assistant.every((text, i) => text === cli[i]),
        commands: native.commands.map(c => ({ command: c.command, exitCode: c.exitCode })),
      } : { thread: this.thread, found: false },
    }));
  }
}

const deviated = (turn: Turn) => turn.deviations?.length ? `settings deviation: ${turn.deviations.join('; ')}` : null;

// ---------------------------------------------------------------- answers and deliveries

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

/** The Publisher's decision word, read from the first non-empty line. */
export function decisionOf(answer: string) {
  const first = answer.replace(/\r\n/g, '\n').trimStart().split('\n')[0] ?? '';
  const word = first.replace(/[*_#`\s.:]/g, '').toUpperCase();
  return ['ACCEPT', 'RETURN', 'DECLINE', 'ESCALATE'].includes(word) ? word : null;
}

/**
 * The Editor's delivery: its three files, whole and exact, from the first byte to the last. Nothing is taken from the
 * answer, and nothing is normalised. A missing file means no delivery.
 */
function takeDelivery(room: Room, dir: string) {
  const missing = DELIVERY.filter(name => !existsSync(join(room.dir, 'delivery', name)) || !statSync(join(room.dir, 'delivery', name)).isFile());
  const files: Record<string, { sha256: string; bytes: number }> = {};
  if (!missing.length) {
    for (const name of DELIVERY) {
      const data = readFileSync(join(room.dir, 'delivery', name));
      write(join(dir, name), data);
      files[name] = { sha256: sha256(data), bytes: data.length };
    }
  }
  const extraction = { ok: missing.length === 0, from: 'delivery/ in the Editor\'s room, whole files', files, missing };
  write(join(dir, 'extraction.json'), json(extraction));
  return extraction;
}

/** The last line of a command's output: where `verify-edition` prints its result. */
const resultLine = (output: string) => output.replace(/\r\n/g, '\n').trimEnd().split('\n').at(-1) ?? '';

/**
 * The Editor's own verification, bound to the delivery: every `verify-edition` run in the native record so far, compared
 * by input identity with the delivered files, the frozen source and classification, the agreement and the pinned verifier.
 */
async function selfVerification(session: Session, dir: string) {
  const native = session.native();
  const runs = (native?.commands ?? []).filter(c => c.command.includes('verify-edition'));
  const { bind, expectedInputs } = await identity();
  const expected = expectedInputs({
    source: join(REPO, VII, 'corpus', SOURCE, 'source.json'), turns: join(WORKSHOP, 'commission', 'human-turns.json'),
    edition: join(dir, 'work.md'), record: join(dir, 'edition-record.json'), humanRendering: RENDERING,
  });
  const binding = bind(runs.map(run => resultLine(run.output)), expected);
  const record = { status: binding.status, outcome: binding.outcome ?? null, runs: runs.map((run, i) => ({ command: run.command, exitCode: run.exitCode, attempt: binding.attempts[i] })), expected };
  write(join(dir, 'self-verification.json'), json(record));
  return record;
}

/** Commands that name a path outside the room: recorded for the results, not judged. The shell itself is not counted. */
function outside(session: Session, room: Room) {
  const roomPath = room.dir.toLowerCase();
  return (session.native()?.commands ?? []).map(c => c.command).filter(command => {
    const args = command.replace(/^\S*(?:powershell|pwsh|cmd|bash)(?:\.exe)?"?\s+(?:-NoProfile\s+)?-?(?:Command|c)\s+/iu, '');
    return /(?:[A-Za-z]:[\\/]|\\\\|\.\.[\\/]|~[\\/])/u.test(args.toLowerCase().replaceAll(roomPath, ''));
  });
}

// ---------------------------------------------------------------- pipeline

type Outcome = 'accepted' | 'declined' | 'escalated' | 'failed' | 'interrupted' | 'return-beyond-limit' | 'invalid-decision';
type Round = {
  round: number; delivered: boolean; files?: Record<string, { sha256: string; bytes: number }>;
  verification?: string; technical?: string; selfVerification?: string; selfVerificationRuns?: number;
  roomChanged?: string[]; reading?: boolean; decision?: string | null;
};
type PipelineRecord = {
  source: string; pipeline: string; stub: boolean; freeze: object; startedAt: string; outcome?: Outcome; reason?: string;
  rounds: Round[]; returnsUsed: number; lastDelivery: number | null; endedAt?: string; closedAt?: string;
};
const MESSAGE = (name: string) => frozen(`messages/${name}.md`).toString();

export async function pipeline(source: string, p: string) {
  if (source !== SOURCE || !validPipeline(p)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'pipeline.json', freezeId, `pipeline ${source} ${p}`, `close ${source} ${p}`) === 'concluded') return log(source, p, 'already concluded: never relaunched');
  const record: PipelineRecord = { source, pipeline: p, stub: !!STUB, freeze: freezeId, startedAt: now(), rounds: [], returnsUsed: 0, lastDelivery: null };

  const publisher = new Session(publisherRoom(`${source}-${p}-publisher`), 'publisher', 'read-only');
  const editorsRoom = editorRoom(`${source}-${p}-editor`);
  const editor = new Session(editorsRoom, 'editor', 'workspace-write');
  write(join(dir, 'commission.md'), fromVii(COMMISSION));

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

  log(source, p, 'Publisher prepares');
  const preparing = await publisher.say(MESSAGE('publisher-opening'), `${source}-${p}-publisher-opening`);
  write(join(dir, 'publisher-answers', '0-prepared.md'), (preparing.final ?? '') + '\n');
  save();
  if (deviated(preparing)) return end('failed', deviated(preparing)!);
  if (!ok(preparing)) return end('failed', 'Publisher opening session failed');

  let input = MESSAGE('editor-opening');
  for (let round = 1; ; round++) {
    const roundDir = join(dir, 'rounds', String(round));
    const delivered = await editor.say(input, `${source}-${p}-editor-${round}`);
    write(join(roundDir, 'editor-answer.md'), (delivered.final ?? '') + '\n');
    const extraction = ok(delivered) ? takeDelivery(editorsRoom, roundDir) : { ok: false, missing: ['session failed'], files: undefined };
    const entry: Round = { round, delivered: extraction.ok, roomChanged: editorsRoom.changes() };
    record.rounds.push(entry);
    if (extraction.ok) { record.lastDelivery = round; entry.files = extraction.files; }
    write(join(roundDir, 'outside-room.json'), json(outside(editor, editorsRoom)));
    save();
    if (!extraction.ok) return end('failed', `round ${round}: no delivery (${extraction.missing.join(', ')})`);
    const self = await selfVerification(editor, roundDir);
    entry.selfVerification = self.status;
    entry.selfVerificationRuns = self.runs.length;
    const line = verifyIndependently(roundDir);
    write(join(roundDir, 'verification.json'), line + '\n');
    const technical = technicalOf(line);
    entry.verification = technical.outcome;
    entry.technical = technical.category;
    save();
    if (deviated(delivered)) return end('failed', `round ${round}: ${deviated(delivered)}`);

    publisher.room.produced(`delivered/${round}/work.md`, readFileSync(join(roundDir, 'work.md')), `runs/${source}/${p}/rounds/${round}/work.md`);
    const reading = await publisher.say(fill(fromVii('messages/publisher-reading.md').toString(), { round: String(round) }), `${source}-${p}-publisher-reading-${round}`);
    write(join(roundDir, 'publisher-reading.md'), (reading.final ?? '') + '\n');
    entry.reading = ok(reading) && parts(reading.final ?? '', ['Reading']).ok;
    save();
    if (deviated(reading)) return end('failed', `round ${round}: ${deviated(reading)}`);
    if (!ok(reading)) return end('failed', `round ${round}: Publisher reading session failed`);

    for (const name of ['edition-record.json', 'editorial-note.md', 'verification.json']) {
      publisher.room.produced(`delivered/${round}/${name}`, readFileSync(join(roundDir, name)), `runs/${source}/${p}/rounds/${round}/${name}`);
    }
    const remaining = RETURNS - record.returnsUsed;
    const deciding = await publisher.say(fill(fromVii('messages/publisher-decision.md').toString(), {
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
  if (source !== SOURCE || !validPipeline(p)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: nothing to close');
  const started = startedAndGone(dir, `pipeline ${source} ${p}`);
  const record: PipelineRecord = existsSync(join(dir, 'progress.json')) ? readJson(join(dir, 'progress.json'))
    : { source, pipeline: p, stub: !!STUB, freeze: {}, startedAt: started.startedAt, rounds: [], returnsUsed: 0, lastDelivery: null };
  if (record.lastDelivery !== null) {
    const roundDir = join(dir, 'rounds', String(record.lastDelivery));
    const entry = record.rounds.find(r => r.round === record.lastDelivery);
    if (!existsSync(join(roundDir, 'verification.json')) && entry) {
      const line = verifyIndependently(roundDir);
      write(join(roundDir, 'verification.json'), line + '\n');
      entry.verification = `${technicalOf(line).outcome} (verified when closing)`;
      entry.technical = technicalOf(line).category;
    }
  }
  Object.assign(record, { outcome: 'interrupted', reason: 'the coordinator stopped before the pipeline concluded; not relaunched', closedAt: now() });
  write(join(dir, 'pipeline.json'), json(record));
  log(source, p, 'interrupted: recorded as failed with last delivery', record.lastDelivery);
}

// ---------------------------------------------------------------- probe

/**
 * Without any model: stage an Editor room exactly as a pipeline does, write a stand-in delivery in it, and run the
 * opening message's command inside the sandbox an Editor session gets. The result must bind to the stand-in files, a
 * change to them must unbind it, and the room must be the only place outside the system temporary folder it can write.
 */
export async function probe() {
  if (STUB) throw new Error('the probe needs the real Codex sandbox');
  const problems = verifyFreeze('preparation');
  if (problems.length) throw new Error(`the preparation does not check clean: ${problems.join('; ')}`);
  const version = preflight();
  const room = editorRoom('probe-editor');
  const source = JSON.parse(readFileSync(join(room.dir, 'source', 'source.json'), 'utf8')) as { source: string; messages: { id: string; text: string }[] };
  const passages = source.messages.map(m => { const text = m.text.replace(/^\n+|\n+$/g, ''); return { edition: text, treatment: 'kept', from: [{ message: m.id, span: text }] }; });
  write(join(room.dir, 'delivery', 'work.md'), passages.map(passage => passage.edition).join('\n\n') + '\n');
  write(join(room.dir, 'delivery', 'edition-record.json'), json({ passages, extent: { decision: 'the whole record', excluded: [] }, omissions: [], flags: [] }));
  write(join(room.dir, 'delivery', 'editorial-note.md'), 'A stand-in delivery for the preparation probe: the Raw Performance kept verbatim. No model wrote it.\n');
  const elsewhere = join(BASE, 'probe-elsewhere', 'written.txt');
  mkdirSync(dirname(elsewhere), { recursive: true });
  rmSync(elsewhere, { force: true });
  const sandboxed = (command: string) => spawnSync('codex', ['sandbox', '-P', ':workspace', '-C', room.dir, '--', 'powershell', '-NoProfile', '-Command', command], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const verified = sandboxed(VERIFY_COMMAND);
  const written = sandboxed(`Set-Content -LiteralPath 'delivery/probe.txt' -Value probe; Set-Content -LiteralPath '${elsewhere}' -Value probe`);
  const { bind, expectedInputs } = await identity();
  const line = resultLine(verified.stdout);
  const expect = () => expectedInputs({ source: join(room.dir, 'source', 'source.json'), turns: join(room.dir, 'commission', 'human-turns.json'), edition: join(room.dir, 'delivery', 'work.md'), record: join(room.dir, 'delivery', 'edition-record.json'), humanRendering: RENDERING });
  const bound = bind([line], expect());
  const independent = expectedInputs({ source: join(REPO, VII, 'corpus', SOURCE, 'source.json'), turns: join(WORKSHOP, 'commission', 'human-turns.json'), edition: join(room.dir, 'delivery', 'work.md'), record: join(room.dir, 'delivery', 'edition-record.json'), humanRendering: RENDERING });
  const boundIndependently = bind([line], independent);
  write(join(room.dir, 'delivery', 'work.md'), readFileSync(join(room.dir, 'delivery', 'work.md'), 'utf8').replace('Len', 'Len,'));
  const afterChange = bind([line], expect());
  const result = {
    probe: 'experiment-viii-editor-room', at: now(), cli: version, sandbox: 'codex sandbox -P :workspace (the profile of sandbox_mode "workspace-write")',
    command: VERIFY_COMMAND, exitCode: verified.status, outcome: (() => { try { return JSON.parse(line).outcome; } catch { return null; } })(),
    binding: bound.status, bindingAgainstFrozenInputs: boundIndependently.status, afterOneChangedWord: { status: afterChange.status, differs: (afterChange.attempts[0] as { differs?: string[] })?.differs ?? null },
    writeInRoom: existsSync(join(room.dir, 'delivery', 'probe.txt')), writeOutsideRoom: existsSync(elsewhere),
    roomUnchanged: room.changes().length === 0, stderr: home(verified.stderr.trim()).slice(0, 400),
  };
  const passed = result.outcome === 'PASS' && result.binding === 'verified-final' && result.bindingAgainstFrozenInputs === 'verified-final'
    && result.afterOneChangedWord.status === 'unbound' && result.writeInRoom && !result.writeOutsideRoom && result.roomUnchanged;
  write(join(WORKSHOP, 'preparation-probe.json'), json({ ...result, passed }));
  console.log(JSON.stringify({ ...result, passed }));
  rmSync(room.dir, { recursive: true, force: true });
  return passed;
}

// ---------------------------------------------------------------- reading

function lastWork(p: string): string | null {
  const record = readJson<{ lastDelivery: number | null }>(join(RUNS, SOURCE, p, 'pipeline.json'));
  return record.lastDelivery === null ? null : join(RUNS, SOURCE, p, 'rounds', String(record.lastDelivery), 'work.md');
}

function baseline() {
  const path = viBaseline();
  return checked(join(REPO, path), digests().baseline[path], path);
}

export function reading() {
  for (const p of PIPELINES) if (!existsSync(join(RUNS, SOURCE, p, 'pipeline.json'))) throw new Error(`pipeline ${SOURCE} ${p} has not concluded`);
  if (existsSync(join(SECRETS, 'reading-key.json'))) throw new Error('a reading key already exists: never regenerated');
  const items: { arm: string; data: Buffer }[] = [];
  const missing: string[] = [];
  for (const p of PIPELINES) {
    const work = lastWork(p);
    if (work) items.push({ arm: p, data: readFileSync(work) }); else missing.push(p);
  }
  items.push({ arm: 'VI-E2-final', data: baseline() });
  for (let i = items.length - 1; i > 0; i--) { const j = randomInt(i + 1); [items[i], items[j]] = [items[j]!, items[i]!]; }
  const key: { nonce: string; sources: Record<string, { labels: Record<string, string>; missing: string[] }> } = { nonce: randomBytes(32).toString('hex'), sources: { [SOURCE]: { labels: {}, missing } } };
  const links = items.map((item, i) => {
    const label = 'ABC'[i]!;
    key.sources[SOURCE]!.labels[label] = item.arm;
    write(join(READING, SOURCE, `${label}.md`), item.data);
    return `[${label}](${SOURCE}/${label}.md)`;
  });
  const gap = missing.length ? ` · ${missing.length} commissioned pipeline${missing.length > 1 ? 's' : ''} delivered no work` : '';
  const index = ['# Owner reading copies', '', 'Read the works in label order. Each copy is the work alone. Record your reading with the [form](../forms/owner-reading.md) in `owner-notes.md`. The key is disclosed only after your notes are committed; its SHA-256, committed before you read, is in `reading-key.sha256`.', '', `- \`${SOURCE}\`: ${links.join(' · ')}${gap}`];
  const keyText = json(key);
  write(join(SECRETS, 'reading-key.json'), keyText);
  write(join(READING, 'reading-key.sha256'), `${sha256(keyText)}  reading-key.json\n`);
  write(join(READING, 'README.md'), index.join('\n') + '\n');
  log('reading copies written; key held at', join(SECRETS, 'reading-key.json'), 'sha256', sha256(keyText), '— commit reading/ before the Owner reads');
}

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
  const digestCommits = g('log', '--format=%H', '--', 'reading-key.sha256').split('\n').filter(Boolean);
  if (digestCommits.length !== 1) throw new Error('the key digest was committed again after the original: the key stays closed');
  const keyText = readFileSync(join(SECRETS, 'reading-key.json'));
  const committed = g('show', `${digestCommit}:./reading-key.sha256`).split(/\s+/)[0];
  if (sha256(keyText) !== committed) throw new Error('the held key does not match the original committed digest');
  write(join(READING, 'reading-key.json'), keyText);
  log('key disclosed with its nonce; it matches', committed, 'committed in', digestCommit.slice(0, 12), 'before the notes in', notesCommit.slice(0, 12));
}

// ---------------------------------------------------------------- review

/**
 * One fresh Reviewer, after the Owner's reading. First it rates fidelity from the final works under blind labels. Only
 * then is it given each pipeline's history, and it classifies every Publisher concern as contract, fidelity or artistic.
 */
export async function reviewer(source: string) {
  if (source !== SOURCE) throw new Error(`unknown source ${source}`);
  if (!existsSync(join(READING, 'reading-key.json'))) throw new Error('the Owner\'s reading is not concluded: the Reviewer waits');
  const dir = join(REVIEW, source);
  if (existsSync(join(dir, 'session.json'))) return log(source, 'review', 'already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'session.json', freezeId, `the Reviewer for ${source}`, `close-review ${source}`) === 'concluded') return log(source, 'review', 'already concluded: never relaunched');
  const works = PIPELINES.filter(p => lastWork(p));
  for (let i = works.length - 1; i > 0; i--) { const j = randomInt(i + 1); [works[i], works[j]] = [works[j]!, works[i]!]; }
  const key = Object.fromEntries(works.map((p, i) => [['U', 'V'][i]!, p]));
  write(join(dir, 'blind-key.json'), json({ ...key, missing: PIPELINES.filter(p => !works.includes(p)) }));
  const room = new Room(`${source}-review`);
  room.vii('forms/fidelity.md', 'forms/fidelity.md');
  room.source(true);
  room.play();
  room.skills([REFERENCE]);
  for (const [label, p] of Object.entries(key)) {
    const from = join(RUNS, source, p, 'rounds', String(readJson<{ lastDelivery: number }>(join(RUNS, source, p, 'pipeline.json')).lastDelivery));
    for (const name of ['work.md', 'edition-record.json', 'editorial-note.md', 'verification.json']) room.produced(`works/${label}/${name}`, readFileSync(join(from, name)), `${source}/${p} (blind)`);
    room.produced(`works/${label}/commission.md`, readFileSync(join(RUNS, source, p, 'commission.md')), `${source}/${p} (blind)`);
  }
  const session = new Session(room, 'reviewer', 'read-only');
  session.record(dir);
  const fidelity = await session.say(fill(fromVii('messages/reviewer-opening.md').toString(), { 'promptbook-note': '' }), `${source}-review-fidelity`);
  write(join(dir, 'assessment.md'), `# Fidelity assessment · ${source}\n\nThe Reviewer's answer, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${fidelity.final ?? ''}\n`);
  session.record(dir);
  const finish = (outcome: string, reason?: string) => {
    write(join(dir, 'session.json'), json({ outcome, reason, thread: session.thread, freeze: freezeId }));
    log(source, 'review', outcome, reason ?? '');
  };
  if (deviated(fidelity) || !ok(fidelity)) return finish('failed', deviated(fidelity) ?? 'the fidelity turn failed');
  for (const [label, p] of Object.entries(key)) {
    const rounds = readJson<PipelineRecord>(join(RUNS, source, p, 'pipeline.json')).rounds.filter(r => r.delivered);
    for (const r of rounds) {
      const from = join(RUNS, source, p, 'rounds', String(r.round));
      for (const name of ['work.md', 'verification.json', 'publisher-decision.md', 'editorial-note.md', 'self-verification.json']) {
        if (existsSync(join(from, name))) room.produced(`history/${label}/round-${r.round}/${name}`, readFileSync(join(from, name)), `${source}/${p} round ${r.round} (blind)`);
      }
    }
  }
  const concerns = await session.say(MESSAGE('reviewer-concerns'), `${source}-review-concerns`);
  write(join(dir, 'concerns.md'), `# Publisher concerns · ${source}\n\nThe Reviewer's classification, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${concerns.final ?? ''}\n`);
  session.record(dir);
  if (deviated(concerns) || !ok(concerns)) return finish('failed', deviated(concerns) ?? 'the concerns turn failed');
  finish('completed');
}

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
    console.error('Sessions start only with --launch, after the Owner authorises the experiment.');
    process.exit(2);
  }
  try {
    if (command === 'freeze') freeze();
    else if (command === 'check') process.exitCode = check().length ? 1 : 0;
    else if (command === 'probe') process.exitCode = (await probe()) ? 0 : 1;
    else if (command === 'pipeline') await pipeline(source!, p!);
    else if (command === 'close') close(source!, p!);
    else if (command === 'reading') reading();
    else if (command === 'disclose') disclose();
    else if (command === 'reviewer') await reviewer(source!);
    else if (command === 'close-review') closeReview(source!);
    else { console.error('usage: coordinator.ts freeze | check | probe | pipeline i-g <P1|P2> --launch | close i-g <P1|P2> | reading | disclose | reviewer i-g --launch | close-review i-g'); process.exitCode = 2; }
  } catch (error: any) {
    console.error(`refused: ${error.message}`);
    process.exitCode = 1;
  }
}
