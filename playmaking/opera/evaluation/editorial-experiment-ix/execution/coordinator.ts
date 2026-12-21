// Experiment IX coordinator: Experiment VIII's, copied and parameterised for three sources, with a commission phase. It
// stages rooms, runs a Publisher commission session per source, records the Owner's confirmation of each commission and
// its rendering setting, runs the Publisher and Editor sessions of each pipeline, takes each delivery as the Editor's
// files, binds the Editor's own verification to them, runs the Flyman independently, prepares the Owner's blind reading
// and the Reviewer session. It writes no artistic or editorial text and makes no judgement. Run inside the repository:
//   node coordinator.ts freeze                          write digests.json over every frozen input (preparation only)
//   node coordinator.ts check                           verify the freeze before any record exists; launches nothing
//   node coordinator.ts gate                            verify the committed freeze exactly as a launch does; launches nothing
//   node coordinator.ts probe                           show, without a model, that an Editor room can run the verifier
//   node coordinator.ts commission <source> --launch    a fresh Publisher session writes the commission for one source
//   node coordinator.ts close-commission <source>       record an interrupted commission session as failed
//   node coordinator.ts confirm <source> <setting>      record the Owner's confirmation of a returned commission and its
//                                                       Flyman rendering setting (permitted or not-permitted)
//   node coordinator.ts pipeline <source> <P1|P2> --launch
//   node coordinator.ts close <source> <P1|P2>          record an interrupted pipeline as failed; never relaunches it
//   node coordinator.ts reading                         reading copies; nonce-bearing key outside the repo, its SHA-256 inside
//   node coordinator.ts disclose                        once the Owner's notes are committed after the digest: publish the key
//   node coordinator.ts reviewer --launch               after the key is disclosed: one Reviewer for every work
//   node coordinator.ts close-review                    record an interrupted Reviewer session as failed
// Every launch first checks its inputs against the committed freeze; a pipeline also needs its commission confirmed in
// the committed commissions.json. With KHAI_IX_CODEX set to a stub script, sessions go to that stub and every output goes
// under KHAI_IX_RUNS and KHAI_IX_SECRETS, outside the Workshop. That mode exists for the coordinator's test, which may
// also name test pipelines T1, T2 and so on.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const X = 'playmaking/opera/evaluation/editorial-experiment-ix';
const VIII = 'playmaking/opera/evaluation/editorial-pipeline-experiment-viii';
const VII = 'playmaking/opera/evaluation/artistic-transformation-experiment-vii';
const VI = 'playmaking/opera/evaluation/publisher-editorial-experiment-vi';
const F = 'playmaking/opera/skills/khai-flyman';
const DEPENDENCY = '@kaihacksai/kaal-shares';
/** The Skills under test: `main` after the editorial refinement's implementation (#132, opened in #133). */
const SKILLS_REV = '653a1a6aac5f0c1d752d6dc505641ec186b3264f';
/** `main` before the refinement (Experiment VIII's Opening): the Skill change since then must be the approved wording alone. */
const PRIOR_REV = '5f6fad5888171f9966a4bc27abf44c5d3521a2b5';
/** Experiment VIII's Skills: the verifier must be byte for byte the one Experiment VIII ran. */
const VIII_REV = '6aa24029a50e1c46700a3a49fe6fa01529a6aa0f';
/** The approved refinement, whose proposed wording the Skill change must equal. */
const REFINEMENT = 'playmaking/opera/evaluation/editorial-refinement/proposal.md';
const EDITOR_SKILL = 'playmaking/opera/skills/khai-editor';
const PUBLISHER_SKILL = 'playmaking/opera/skills/khai-publisher';
const REFERENCE = `${F}/references/publication-delivery.md`;
const SKILL_PATHS = [EDITOR_SKILL, PUBLISHER_SKILL, REFERENCE];
/** The verifier the Editor is given and the Coordinator runs: `verify-edition` and what it loads, nothing else. */
const VERIFIER = ['package.json', 'scripts/command.ts', 'scripts/edition.ts', 'scripts/identity.ts', 'scripts/verify-edition.ts'];
/** The sources and their pipelines, in the order of the Owner's reading. */
const SOURCES: Record<string, readonly string[]> = { 'i-g': ['P1', 'P2'], 'iv-d2': ['P1'], wm: ['P1'] };
const SOURCE_IDS = Object.keys(SOURCES);
/** The comparison work in each source's reading set, read in place and frozen by digest. */
const COMPARISONS: Record<string, { arm: string; path: string }> = {
  'i-g': { arm: 'VIII-P1', path: `${VIII}/reading/i-g/C.md` },
  'iv-d2': { arm: 'VI-E2-final', path: `${VI}/runs/iv-d2/E2/revised/edition.md` },
};
/** What proves the Experiment VIII comparison is P1's accepted work: its disclosed key and the digest committed before it. */
const VIII_KEY = [`${VIII}/reading/reading-key.json`, `${VIII}/reading/reading-key.sha256`];
const RETURNS = 2;
type Rendering = 'permitted' | 'not-permitted';
const RENDERINGS: readonly string[] = ['permitted', 'not-permitted'];
const CODEX_VERSION = '0.179.0';
const MODEL = 'gpt-6.2-sol';
const EFFORT = 'medium';
const APPROVAL = 'on-request';
/** The Editor writes and verifies its files in its room; every other role reads only, as in Experiment VIII. */
type Sandbox = 'read-only' | 'workspace-write';
const settingArgs = (sandbox: Sandbox) => ['-m', MODEL, '-c', `model_reasoning_effort="${EFFORT}"`, '-c', `approval_policy="${APPROVAL}"`, '-c', `sandbox_mode="${sandbox}"`];
const SETTINGS = { cli: `codex-cli ${CODEX_VERSION}`, model: MODEL, reasoning: EFFORT, approval: APPROVAL };
const verifyCommand = (rendering: Rendering) => `node skills/khai-flyman/scripts/verify-edition.ts captured --source source/source.json --turns commission/human-turns.json --edition delivery/work.md --record delivery/edition-record.json --human-rendering ${rendering}`;
const DELIVERY = ['work.md', 'edition-record.json', 'editorial-note.md'];

/** Experiment VII's frozen inputs, read in place: each must still equal Experiment VII's own freeze. */
const FROM_VII = [
  ...SOURCE_IDS.flatMap(s => [`corpus/${s}/source.md`, `corpus/${s}/source.json`, `corpus/${s}/promptbook.md`]),
  'corpus/manifest.json', 'corpus/wm/manifest.json', 'human-turns.json',
  'messages/publisher-commission.md', 'messages/publisher-reading.md', 'messages/publisher-decision.md',
];
/** Experiment VIII's messages, reused byte for byte: each must still equal Experiment VIII's own freeze. */
const FROM_VIII = ['messages/publisher-opening.md', 'messages/editor-revision.md', 'messages/reviewer-concerns.md'];

const STUB = process.env.KHAI_IX_CODEX;
const WORKSHOP = join(REPO, X);
const RUNS = STUB ? process.env.KHAI_IX_RUNS! : join(WORKSHOP, 'runs');
const READING = STUB ? join(process.env.KHAI_IX_RUNS!, '..', 'reading') : join(WORKSHOP, 'reading');
const REVIEW = STUB ? join(process.env.KHAI_IX_RUNS!, '..', 'review') : join(WORKSHOP, 'review');
/** The Owner's confirmation of each commission and its rendering setting. In stub mode it lies in its own repository. */
const COMMISSIONS = STUB ? join(process.env.KHAI_IX_RUNS!, '..', 'confirmed', 'commissions.json') : join(WORKSHOP, 'commissions.json');
const SECRETS = STUB ? process.env.KHAI_IX_SECRETS! : join(homedir(), '.khai-experiment-ix', 'secrets');
const SESSIONS = STUB ? join(process.env.KHAI_IX_RUNS!, '..', 'codex-sessions') : join(process.env.CODEX_HOME ?? join(homedir(), '.codex'), 'sessions');
/**
 * Rooms and the Coordinator's verifier lie outside the system temporary folder, which a writing sandbox can always write:
 * an Editor can then write only in its own room, never in another room or in the verifier the Coordinator runs.
 */
const BASE = STUB ? join(process.env.KHAI_IX_RUNS!, '..', 'base') : join(homedir(), '.khai-experiment-ix');
const ROOMS = join(BASE, 'rooms');
if (STUB) {
  for (const dir of [process.env.KHAI_IX_RUNS, process.env.KHAI_IX_SECRETS]) {
    if (!dir || !relative(WORKSHOP, resolve(dir)).startsWith('..')) throw new Error('stub mode needs KHAI_IX_RUNS and KHAI_IX_SECRETS outside the Workshop');
  }
}
const isSource = (s: string) => SOURCE_IDS.includes(s);
const validPipeline = (s: string, p: string) => isSource(s) && (SOURCES[s]!.includes(p) || (!!STUB && /^T\d+$/u.test(p)));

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
function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) { const j = randomInt(i + 1); [items[i], items[j]] = [items[j]!, items[i]!]; }
  return items;
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => statSync(join(dir, name)).isDirectory() ? walk(join(dir, name)).map(path => `${name}/${path}`) : [name]).sort();
}

// ---------------------------------------------------------------- the freeze

/** Every Workshop file frozen for the experiment, relative to the Workshop. */
function workshopFiles(): string[] {
  const listed = git('ls-files', '--cached', '--others', '--exclude-standard', '--', X).toString().trim().split('\n').filter(Boolean)
    .map(path => path.slice(X.length + 1).replace(/\\/g, '/'));
  const frozenRoots = ['classification/', 'messages/', 'forms/', 'execution/'];
  const frozenFiles = ['brief.md', 'permissions.json'];
  return listed.filter(path => frozenFiles.includes(path) || frozenRoots.some(root => path.startsWith(root))).sort();
}

const skillFiles = (rev = SKILLS_REV) => lsTree(rev, ...SKILL_PATHS);
const roleSkills = (skill: string) => skillFiles().filter(path => path === REFERENCE || path.startsWith(`${skill}/`));
const dependencyRoot = () => join(REPO, F, 'node_modules', DEPENDENCY);

type Digests = {
  skillsRevision: string; workshop: Record<string, string>; fromVii: Record<string, string>; fromViii: Record<string, string>;
  skills: Record<string, string>; verifier: Record<string, string>; lock: { version: string; integrity: string };
  dependency: { name: string; version: string; files: Record<string, string> }; comparisons: Record<string, string>;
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
/** A frozen input read in place from Experiment VII. */
const fromVii = (rel: string) => checked(join(REPO, VII, rel), digests().fromVii[rel], `${VII}/${rel}`);
/** A frozen message reused from Experiment VIII. */
const fromViii = (rel: string) => checked(join(REPO, VIII, rel), digests().fromViii[rel], `${VIII}/${rel}`);
/** A comparison work, read in place. */
const comparison = (source: string) => checked(join(REPO, COMPARISONS[source]!.path), digests().comparisons[COMPARISONS[source]!.path], COMPARISONS[source]!.path);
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
  expectedInputs: (files: { source: string; turns: string; edition: string; record: string; humanRendering: Rendering }) => unknown;
  bind: (lines: string[], expected: unknown) => { status: string; outcome?: string; attempts: unknown[] };
};
/** The binding, from the pinned verifier's own `identity.ts`: the same code that names a run's inputs compares them. */
const identity = async (): Promise<Identity> => import(pathToFileURL(join(pinnedVerifier(), 'scripts', 'identity.ts')).href);

const sourceJson = (source: string) => join(REPO, VII, 'corpus', source, 'source.json');
const classification = (source: string) => join(WORKSHOP, 'classification', `${source}.json`);

/** The Coordinator's independent verification of a delivery, from frozen source and classification bytes. */
function verifyIndependently(dir: string, source: string, rendering: Rendering) {
  const script = join(pinnedVerifier(), 'scripts', 'verify-edition.ts');
  const child = spawnSync(process.execPath, [script, 'captured', '--source', sourceJson(source), '--turns', classification(source),
    '--edition', join(dir, 'work.md'), '--record', join(dir, 'edition-record.json'), '--human-rendering', rendering], { encoding: 'utf8', maxBuffer: 1 << 26 });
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
  const reused = (root: string, list: string[], what: string) => {
    const theirs = readJson<{ workshop: Record<string, string> }>(join(REPO, root, 'digests.json')).workshop;
    const ours = Object.fromEntries(list.map(rel => [rel, sha256(readFileSync(join(REPO, root, rel)))]));
    for (const [rel, digest] of Object.entries(ours)) if (theirs[rel] !== digest) throw new Error(`${rel} is not ${what}'s frozen file`);
    return ours;
  };
  const fromViiDigests = reused(VII, FROM_VII, 'Experiment VII');
  const fromViiiDigests = reused(VIII, FROM_VIII, 'Experiment VIII');
  const skills = Object.fromEntries(skillFiles().map(path => [path, sha256(blobAt(SKILLS_REV, path))]));
  const verifier = Object.fromEntries(VERIFIER.map(path => [path, sha256(blobAt(SKILLS_REV, `${F}/${path}`))]));
  const lock = JSON.parse(blobAt(SKILLS_REV, `${F}/package-lock.json`).toString()).packages[`node_modules/${DEPENDENCY}`];
  const installed = readJson<{ version: string }>(join(dependencyRoot(), 'package.json'));
  if (installed.version !== lock.version) throw new Error(`installed ${DEPENDENCY} ${installed.version} is not the locked ${lock.version}`);
  const dependency = { name: DEPENDENCY, version: lock.version, files: Object.fromEntries(walk(dependencyRoot()).map(path => [path, sha256(readFileSync(join(dependencyRoot(), path)))])) };
  const comparisons = Object.fromEntries([...Object.values(COMPARISONS).map(c => c.path), ...VIII_KEY].map(path => [path, sha256(readFileSync(join(REPO, path)))]));
  write(digestsPath(), json({ skillsRevision: SKILLS_REV, workshop, fromVii: fromViiDigests, fromViii: fromViiiDigests, skills, verifier, lock: { version: lock.version, integrity: lock.integrity }, dependency, comparisons }));
  log('froze', Object.keys(workshop).length, 'Workshop files,', FROM_VII.length, 'Experiment VII inputs,', FROM_VIII.length, 'Experiment VIII messages,',
    Object.keys(skills).length, 'Skill files,', VERIFIER.length, 'verifier files,', Object.keys(dependency.files).length, 'dependency files and',
    Object.keys(comparisons).length, 'comparison files');
}

/**
 * The Skill change since `PRIOR_REV`, rebuilt from the approved proposal at the pinned revision: its five replacements,
 * each of whose current text must occur exactly once, and its two additions to the Flyman reference.
 */
function approvedSkills(): { expected: Record<string, string>; problems: string[] } {
  const problems: string[] = [];
  const proposal = blobAt(SKILLS_REV, REFINEMENT).toString();
  const pairs = [...proposal.matchAll(/The current text:\n\n> (.+)\n\nThe proposed text:\n\n> (.+)\n/gu)].map(m => [m[1]!, m[2]!] as const);
  if (pairs.length !== 5) problems.push(`the proposal has ${pairs.length} replacements, not 5`);
  const replaced = (path: string, edits: (readonly [string, string])[]) => edits.reduce((text, [from, to]) => {
    if (text.split(from).length !== 2) problems.push(`the current text does not occur exactly once in ${path}: ${from.slice(0, 60)}`);
    return text.split(from).join(to);
  }, blobAt(PRIOR_REV, path).toString());
  const added = (pattern: RegExp, what: string) => {
    const found = proposal.match(pattern)?.[1];
    if (!found) problems.push(`the proposal has no ${what}`);
    return found ?? '';
  };
  const dramatic = added(/\*\*In "Human turn classification"\*\*, after the classes\. Proposed addition:\n\n> (.+)\n/u, 'addition on the classes');
  const guarantees = added(/as a paragraph headed \*\*What the Human-turn check guarantees, and what it does not\*\*:\n\n> (.+)\n/u, 'paragraph on the guarantees');
  const inserted = (text: string, before: string, insertion: string) => {
    if (text.split(before).length !== 2) problems.push(`the reference's anchor does not occur exactly once: ${before.slice(0, 60)}`);
    return text.split(before).join(insertion + before);
  };
  let reference = blobAt(PRIOR_REV, REFERENCE).toString();
  reference = inserted(reference, 'The Publisher, or a Workshop acting under the Publisher, owns this classification', `${dramatic} `);
  reference = inserted(reference, '**Live:**', `**What the Human-turn check guarantees, and what it does not.** ${guarantees}\n\n`);
  return {
    expected: {
      [`${EDITOR_SKILL}/SKILL.md`]: replaced(`${EDITOR_SKILL}/SKILL.md`, pairs.slice(0, 3)),
      [`${PUBLISHER_SKILL}/SKILL.md`]: replaced(`${PUBLISHER_SKILL}/SKILL.md`, pairs.slice(3)),
      [REFERENCE]: reference,
    },
    problems,
  };
}

/** The facts the preparation states about its inputs, each checked rather than asserted. */
function facts(): string[] {
  const { expected, problems } = approvedSkills();
  if (skillFiles().join() !== skillFiles(PRIOR_REV).join()) problems.push('the Skills\' file lists differ from those before the refinement');
  for (const path of skillFiles()) {
    const current = blobAt(SKILLS_REV, path);
    if (path in expected) { if (current.toString() !== expected[path]) problems.push(`${path} differs from the approved wording applied to ${PRIOR_REV.slice(0, 7)}`); }
    else if (!current.equals(blobAt(PRIOR_REV, path))) problems.push(`${path} changed since ${PRIOR_REV.slice(0, 7)}`);
  }
  for (const path of [...VERIFIER, 'package-lock.json']) {
    if (!blobAt(SKILLS_REV, `${F}/${path}`).equals(blobAt(VIII_REV, `${F}/${path}`))) problems.push(`the verifier's ${path} is not Experiment VIII's`);
  }
  const vii = JSON.parse(readFileSync(join(REPO, VII, 'human-turns.json'), 'utf8')) as { sources: Record<string, unknown> };
  for (const source of SOURCE_IDS) {
    if (readFileSync(classification(source), 'utf8') !== json({ sources: { [source]: vii.sources[source] } })) problems.push(`classification/${source}.json is not Experiment VII's ${source} entry alone`);
  }
  if (!readFileSync(classification('i-g')).equals(readFileSync(join(REPO, VIII, 'commission', 'human-turns.json')))) problems.push('classification/i-g.json is not the classification Experiment VIII issued');
  const permissions = JSON.parse(readFileSync(join(WORKSHOP, 'permissions.json'), 'utf8')) as { sources: Record<string, { human: string; actionPermission: string }> };
  const decided: Record<string, [string, string]> = { 'i-g': ['actual', 'none'], wm: ['actual', 'none'], 'iv-d2': ['simulated', 'explicit'] };
  if (Object.keys(permissions.sources).sort().join() !== [...SOURCE_IDS].sort().join()) problems.push('permissions.json does not name exactly the three sources');
  for (const [source, [human, permission]] of Object.entries(decided)) {
    const entry = permissions.sources[source];
    if (entry?.human !== human || entry?.actionPermission !== permission) problems.push(`permissions.json does not record the Owner's decision for ${source}`);
  }
  const key = readFileSync(join(REPO, VIII_KEY[0]!));
  if (readFileSync(join(REPO, VIII_KEY[1]!), 'utf8').split(/\s+/u)[0] !== sha256(key)) problems.push('Experiment VIII\'s disclosed key does not match its committed digest');
  if ((JSON.parse(key.toString()) as { sources: Record<string, { labels: Record<string, string> }> }).sources['i-g']?.labels.C !== 'P1') problems.push('Experiment VIII\'s reading copy C is not P1');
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
  for (const [rel, expected] of Object.entries(d.fromVii)) compare(join(REPO, VII, rel), expected, `${VII}/${rel}`);
  for (const [rel, expected] of Object.entries(d.fromViii)) compare(join(REPO, VIII, rel), expected, `${VIII}/${rel}`);
  for (const [path, expected] of Object.entries(d.comparisons)) compare(join(REPO, path), expected, path);
  if (Object.keys(d.fromVii).sort().join() !== [...FROM_VII].sort().join()) problems.push('the Experiment VII input list differs');
  if (Object.keys(d.fromViii).sort().join() !== [...FROM_VIII].sort().join()) problems.push('the Experiment VIII message list differs');
  if (Object.keys(d.comparisons).sort().join() !== [...Object.values(COMPARISONS).map(c => c.path), ...VIII_KEY].sort().join()) problems.push('the comparison list differs');
  for (const [path, expected] of Object.entries(d.skills)) {
    if (sha256(blobAt(SKILLS_REV, path)) !== expected) problems.push(`Skill changed at ${SKILLS_REV}: ${path}`);
  }
  if (Object.keys(d.skills).sort().join() !== skillFiles().join()) problems.push('Skill file list differs');
  try { pinnedVerifier(); } catch (error: any) { problems.push(String(error.message)); }
  problems.push(...facts());
  if (mode === 'preparation') {
    for (const dir of ['runs', 'reading', 'review']) if (existsSync(join(WORKSHOP, dir))) problems.push(`an experimental record exists: ${dir}/`);
    if (existsSync(join(WORKSHOP, 'commissions.json'))) problems.push('an experimental record exists: commissions.json');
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

function report(mode: 'preparation' | 'launch') {
  const problems = verifyFreeze(mode);
  const d = digests();
  console.log(JSON.stringify({
    check: mode === 'preparation' ? 'experiment-ix-preparation' : 'experiment-ix-launch-gate', workshopFiles: Object.keys(d.workshop).length,
    fromVii: Object.keys(d.fromVii).length, fromViii: Object.keys(d.fromViii).length, skillFiles: Object.keys(d.skills).length,
    verifierFiles: Object.keys(d.verifier).length, dependencyFiles: Object.keys(d.dependency.files).length, comparisons: Object.keys(d.comparisons).length, problems,
  }));
  return problems;
}
export const check = () => report('preparation');
export const gate = () => report('launch');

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

// ---------------------------------------------------------------- sources and permissions

type Authored = { play: string; authoredMaterial: { path: string; gitBlob: string }[] };

function authored(source: string): Authored {
  if (source === 'wm') return JSON.parse(fromVii('corpus/wm/manifest.json').toString());
  return (JSON.parse(fromVii('corpus/manifest.json').toString()) as { sources: Record<string, Authored> }).sources[source]!;
}

const promptbookNote = (source: string) => source === 'wm'
  ? ' (released by the Human for this work; the role packets and private views were not released)' : '';

const fill = (text: string, values: Record<string, string>) => Object.entries(values).reduce((out, [key, value]) => out.replaceAll(`{${key}}`, value), text);

/** The brief for one source: the Human's part and the permission for narrated action, as the Owner decided them. */
function brief(source: string) {
  const permissions = JSON.parse(frozen('permissions.json').toString()) as {
    sources: Record<string, { human: string; actionPermission: string }>; participation: Record<string, string>; permission: Record<string, string>;
  };
  const entry = permissions.sources[source]!;
  return fill(frozen('brief.md').toString(), { participation: permissions.participation[entry.human]!, permission: permissions.permission[entry.actionPermission]! });
}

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
  vii(as: string, rel: string) { this.put(as, fromVii(rel), `${VII}/${rel}`, 'digests.json, equal to Experiment VII\'s freeze'); }
  skills(paths: string[]) {
    for (const path of paths) this.put(`skills/${path.replace('playmaking/opera/skills/', '')}`, skill(path), `${path}@${SKILLS_REV}`, 'digests.json');
  }
  play(source: string, prefix = 'play') {
    const { play, authoredMaterial } = authored(source);
    const root = dirname(play);
    for (const entry of authoredMaterial) {
      this.put(`${prefix}/${relative(root, entry.path).replace(/\\/g, '/')}`, git('cat-file', 'blob', entry.gitBlob), entry.path, `git blob ${entry.gitBlob}`);
    }
  }
  source(source: string, withJson: boolean, prefix = 'source') {
    this.vii(`${prefix}/raw-performance.md`, `corpus/${source}/source.md`);
    this.vii(`${prefix}/promptbook.md`, `corpus/${source}/promptbook.md`);
    if (withJson) this.vii(`${prefix}/source.json`, `corpus/${source}/source.json`);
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

type Confirmed = { source: string; data: Buffer; from: string; rendering: Rendering };

/** An Editor's room. The probe stages it without a commission; a pipeline stages the confirmed one. */
function editorRoom(label: string, source: string, commission: Confirmed | null) {
  const room = new Room(label);
  room.skills(roleSkills(EDITOR_SKILL));
  room.verifier();
  if (commission) room.produced('commission.md', commission.data, commission.from);
  room.workshop('commission/human-turns.json', `classification/${source}.json`);
  room.source(source, true);
  room.play(source);
  mkdirSync(join(room.dir, 'delivery'), { recursive: true });
  return room;
}

/** A Publisher's room: for the commission session without a commission, for a pipeline with the confirmed one. */
function publisherRoom(label: string, source: string, commission: Confirmed | null) {
  const room = new Room(label);
  room.produced('brief.md', brief(source), `${X}/brief.md with permissions.json (${source})`);
  room.skills(roleSkills(PUBLISHER_SKILL));
  if (commission) room.produced('commission.md', commission.data, commission.from);
  room.source(source, false);
  room.play(source);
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
    const child = spawn(bin, binArgs, { cwd, stdio: ['pipe', 'pipe', 'pipe'], env: STUB ? { ...process.env, KHAI_IX_SESSIONS: SESSIONS } : process.env });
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
 * by input identity with the delivered files, the frozen source and classification, the confirmed setting and the pinned
 * verifier.
 */
async function selfVerification(session: Session, dir: string, source: string, rendering: Rendering) {
  const native = session.native();
  const runs = (native?.commands ?? []).filter(c => c.command.includes('verify-edition'));
  const { bind, expectedInputs } = await identity();
  const expected = expectedInputs({
    source: sourceJson(source), turns: classification(source),
    edition: join(dir, 'work.md'), record: join(dir, 'edition-record.json'), humanRendering: rendering,
  });
  const binding = bind(runs.map(run => resultLine(run.output)), expected);
  const record = { status: binding.status, outcome: binding.outcome ?? null, runs: runs.map((run, i) => ({ command: run.command, exitCode: run.exitCode, attempt: binding.attempts[i] })), expected };
  write(join(dir, 'self-verification.json'), json(record));
  return record;
}

/**
 * For each Human message, mechanically: its quoted runs, and every passage that cites it with that passage's treatment
 * and declared `speech`. The evidence for the deferred `speech` list; which words are in-character speech is judged.
 */
async function humanPart(dir: string, source: string) {
  const { quotedRuns } = await import(pathToFileURL(join(pinnedVerifier(), 'scripts', 'edition.ts')).href) as { quotedRuns: (text: string) => { text: string }[] };
  const turns = (JSON.parse(frozen(`classification/${source}.json`).toString()) as { sources: Record<string, { human: { message: string; class: string; position: string }[] }> }).sources[source]!.human;
  const messages = new Map((JSON.parse(fromVii(`corpus/${source}/source.json`).toString()) as { messages: { id: string; text: string }[] }).messages.map(m => [m.id, m.text]));
  let record: any;
  try { record = JSON.parse(readFileSync(join(dir, 'edition-record.json'), 'utf8')); } catch { record = null; }
  const passages: any[] = Array.isArray(record?.passages) ? record.passages : [];
  const out = turns.map(turn => ({
    ...turn,
    quoted: quotedRuns(messages.get(turn.message) ?? '').map(run => run.text),
    citing: passages.flatMap((passage, i) => Array.isArray(passage?.from) && passage.from.some((span: any) => span?.message === turn.message)
      ? [{ passage: passage.n ?? i + 1, treatment: passage.treatment ?? null, speech: Array.isArray(passage.speech) ? passage.speech : [] }] : []),
  }));
  write(join(dir, 'human-part.json'), json({ readable: record !== null, note: 'Mechanical: quoted runs of each Human message, and the treatment and declared speech of every passage citing it. Not a judgement.', turns: out }));
}

/** Commands that name a path outside the room: recorded for the results, not judged. The shell itself is not counted. */
function outside(session: Session, room: Room) {
  const roomPath = room.dir.toLowerCase();
  return (session.native()?.commands ?? []).map(c => c.command).filter(command => {
    const args = command.replace(/^\S*(?:powershell|pwsh|cmd|bash)(?:\.exe)?"?\s+(?:-NoProfile\s+)?-?(?:Command|c)\s+/iu, '');
    return /(?:[A-Za-z]:[\\/]|\\\\|\.\.[\\/]|~[\\/])/u.test(args.toLowerCase().replaceAll(roomPath, ''));
  });
}

// ---------------------------------------------------------------- commissions

const commissionDir = (source: string) => join(RUNS, source, 'commission');

/** A fresh Publisher session writes the commission for one source under the refined Skill. It is never run twice. */
export async function commission(source: string) {
  if (!isSource(source)) throw new Error(`unknown source ${source}`);
  const dir = commissionDir(source);
  if (existsSync(join(dir, 'commission.json'))) return log(source, 'commission already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'commission.json', freezeId, `the commission session for ${source}`, `close-commission ${source}`) === 'concluded') return log(source, 'commission already concluded: never relaunched');
  const startedAt = now();
  const session = new Session(publisherRoom(`${source}-commission`, source, null), 'publisher', 'read-only');
  session.record(dir);
  const finish = (outcome: 'written' | 'failed', reason?: string, digest?: string) => {
    session.record(dir);
    write(join(dir, 'commission.json'), json({ source, outcome, reason, sha256: digest ?? null, freeze: freezeId, startedAt, endedAt: now() }));
    log(source, 'commission', outcome, reason ?? '');
  };
  const turn = await session.say(fill(fromVii('messages/publisher-commission.md').toString(), { 'promptbook-note': promptbookNote(source) }), `${source}-commission`);
  write(join(dir, 'answer.md'), (turn.final ?? '') + '\n');
  if (deviated(turn)) return finish('failed', deviated(turn)!);
  const written = parts(turn.final ?? '', ['Commission']);
  if (!ok(turn) || !written.ok || !written.parts['Commission']!.trim()) return finish('failed', 'no commission');
  const text = written.parts['Commission']! + '\n';
  write(join(dir, 'commission.md'), text);
  finish('written', undefined, sha256(text));
}

export function closeCommission(source: string) {
  if (!isSource(source)) throw new Error(`unknown source ${source}`);
  const dir = commissionDir(source);
  if (existsSync(join(dir, 'commission.json'))) return log(source, 'commission already concluded: nothing to close');
  startedAndGone(dir, `the commission session for ${source}`);
  write(join(dir, 'commission.json'), json({ source, outcome: 'interrupted', reason: 'the coordinator stopped before the commission was written; not relaunched', closedAt: now() }));
  log(source, 'commission interrupted: recorded as failed');
}

type Confirmations = { note: string; sources: Record<string, { commission: string; sha256: string; rendering: Rendering; confirmedAt: string }> };

/** Record the Owner's confirmation of a returned commission and the rendering setting it establishes. Never changed after. */
export function confirm(source: string, rendering: string) {
  if (!isSource(source)) throw new Error(`unknown source ${source}`);
  if (!RENDERINGS.includes(rendering)) throw new Error('the setting is permitted or not-permitted');
  const dir = commissionDir(source);
  const record = existsSync(join(dir, 'commission.json')) ? readJson<{ outcome: string; sha256: string }>(join(dir, 'commission.json')) : null;
  if (record?.outcome !== 'written') throw new Error(`no commission was written for ${source}`);
  const data = readFileSync(join(dir, 'commission.md'));
  if (sha256(data) !== record.sha256) throw new Error(`the commission for ${source} differs from what its session wrote`);
  const all: Confirmations = existsSync(COMMISSIONS) ? readJson(COMMISSIONS) : {
    note: 'The Owner\'s confirmation of each returned commission and the Flyman rendering setting it establishes, recorded at the Owner\'s instruction. A pipeline launches only from the committed file.',
    sources: {},
  };
  if (all.sources[source]) throw new Error(`the commission for ${source} is already confirmed: never changed`);
  all.sources[source] = { commission: `runs/${source}/commission/commission.md`, sha256: record.sha256, rendering: rendering as Rendering, confirmedAt: now() };
  write(COMMISSIONS, json(all));
  log(source, 'commission confirmed with', rendering, '— commit commissions.json before launching its pipelines');
}

/** The confirmed commission for a source, only from the committed confirmation and only if its bytes still match. */
function confirmed(source: string): Confirmed {
  if (!existsSync(COMMISSIONS)) throw new Error(`no commission is confirmed: ${source} waits for the Owner`);
  let committed: string | null = null;
  try { committed = execFileSync('git', ['-C', dirname(COMMISSIONS), 'show', 'HEAD:./commissions.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* not committed */ }
  if (committed === null || committed !== readFileSync(COMMISSIONS, 'utf8')) throw new Error('commissions.json is not the committed confirmation');
  const entry = (JSON.parse(committed) as Confirmations).sources[source];
  if (!entry) throw new Error(`the commission for ${source} is not confirmed`);
  const data = readFileSync(join(commissionDir(source), 'commission.md'));
  if (sha256(data) !== entry.sha256) throw new Error(`the commission for ${source} differs from the confirmed one`);
  return { source, data, from: `${X}/runs/${source}/commission/commission.md`, rendering: entry.rendering };
}

// ---------------------------------------------------------------- pipeline

type Outcome = 'accepted' | 'declined' | 'escalated' | 'failed' | 'interrupted' | 'return-beyond-limit' | 'invalid-decision';
type Round = {
  round: number; delivered: boolean; files?: Record<string, { sha256: string; bytes: number }>;
  verification?: string; technical?: string; selfVerification?: string; selfVerificationRuns?: number;
  roomChanged?: string[]; reading?: boolean; decision?: string | null;
};
type PipelineRecord = {
  source: string; pipeline: string; stub: boolean; freeze: object; rendering?: Rendering; startedAt: string; outcome?: Outcome; reason?: string;
  rounds: Round[]; returnsUsed: number; lastDelivery: number | null; endedAt?: string; closedAt?: string;
};
const MESSAGE = (name: string) => frozen(`messages/${name}.md`).toString();

export async function pipeline(source: string, p: string) {
  if (!validPipeline(source, p)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: never relaunched');
  const gateId = launchGate();
  const issued = confirmed(source);
  const freezeId = { ...gateId, commissionSha256: sha256(issued.data), rendering: issued.rendering };
  preflight();
  if (claimOrRefuse(dir, 'pipeline.json', freezeId, `pipeline ${source} ${p}`, `close ${source} ${p}`) === 'concluded') return log(source, p, 'already concluded: never relaunched');
  const rendering = issued.rendering;
  const record: PipelineRecord = { source, pipeline: p, stub: !!STUB, freeze: freezeId, rendering, startedAt: now(), rounds: [], returnsUsed: 0, lastDelivery: null };

  const publisher = new Session(publisherRoom(`${source}-${p}-publisher`, source, issued), 'publisher', 'read-only');
  const editorsRoom = editorRoom(`${source}-${p}-editor`, source, issued);
  const editor = new Session(editorsRoom, 'editor', 'workspace-write');
  write(join(dir, 'commission.md'), issued.data);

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
  const preparing = await publisher.say(fromViii('messages/publisher-opening.md').toString(), `${source}-${p}-publisher-opening`);
  write(join(dir, 'publisher-answers', '0-prepared.md'), (preparing.final ?? '') + '\n');
  save();
  if (deviated(preparing)) return end('failed', deviated(preparing)!);
  if (!ok(preparing)) return end('failed', 'Publisher opening session failed');

  let input = fill(MESSAGE('editor-opening'), { rendering });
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
    const self = await selfVerification(editor, roundDir, source, rendering);
    entry.selfVerification = self.status;
    entry.selfVerificationRuns = self.runs.length;
    const line = verifyIndependently(roundDir, source, rendering);
    write(join(roundDir, 'verification.json'), line + '\n');
    const technical = technicalOf(line);
    entry.verification = technical.outcome;
    entry.technical = technical.category;
    await humanPart(roundDir, source);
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
    input = fill(fromViii('messages/editor-revision.md').toString(), { concerns: concerns.ok ? concerns.parts['Concerns']! : deciding.final!.trim() });
  }
}

/** Record an interrupted pipeline as failed, with its evidence and last delivery. It is never relaunched. */
export async function close(source: string, p: string) {
  if (!validPipeline(source, p)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already concluded: nothing to close');
  const started = startedAndGone(dir, `pipeline ${source} ${p}`);
  const record: PipelineRecord = existsSync(join(dir, 'progress.json')) ? readJson(join(dir, 'progress.json'))
    : { source, pipeline: p, stub: !!STUB, freeze: {}, startedAt: started.startedAt, rounds: [], returnsUsed: 0, lastDelivery: null };
  if (record.lastDelivery !== null) {
    const roundDir = join(dir, 'rounds', String(record.lastDelivery));
    const entry = record.rounds.find(r => r.round === record.lastDelivery);
    if (!existsSync(join(roundDir, 'verification.json')) && entry) {
      const line = verifyIndependently(roundDir, source, record.rendering ?? confirmed(source).rendering);
      write(join(roundDir, 'verification.json'), line + '\n');
      entry.verification = `${technicalOf(line).outcome} (verified when closing)`;
      entry.technical = technicalOf(line).category;
    }
    if (!existsSync(join(roundDir, 'human-part.json'))) await humanPart(roundDir, source);
  }
  Object.assign(record, { outcome: 'interrupted', reason: 'the coordinator stopped before the pipeline concluded; not relaunched', closedAt: now() });
  write(join(dir, 'pipeline.json'), json(record));
  log(source, p, 'interrupted: recorded as failed with last delivery', record.lastDelivery);
}

// ---------------------------------------------------------------- probe

/** A stand-in delivery: every message kept, with the Human's Markdown presentation removed where asked. */
function standIn(room: Room, plainHuman: boolean, renderedHuman: string | null) {
  const source = JSON.parse(readFileSync(join(room.dir, 'source', 'source.json'), 'utf8')) as { messages: { id: string; role?: string; text: string }[] };
  const passages = source.messages.map(m => {
    const text = m.text.replace(/^\n+|\n+$/g, '');
    const human = m.role === 'Human';
    const edition = human && plainHuman ? text.replace(/^>\s*/gmu, '').replace(/\*+/gu, '') : text;
    return { edition, treatment: human && m.id === renderedHuman ? 'rendered' : 'kept', from: [{ message: m.id, span: text }] };
  });
  write(join(room.dir, 'delivery', 'work.md'), passages.map(passage => passage.edition).join('\n\n') + '\n');
  write(join(room.dir, 'delivery', 'edition-record.json'), json({ passages, extent: { decision: 'the whole record', excluded: [] }, omissions: [], flags: [] }));
  write(join(room.dir, 'delivery', 'editorial-note.md'), 'A stand-in delivery for the preparation probe: the Raw Performance kept. No model wrote it.\n');
}

/**
 * Without any model: for each source, stage an Editor room exactly as a pipeline does, write a stand-in delivery in it,
 * and run the opening message's command, with the setting the proposal expects, inside the sandbox an Editor session gets.
 * The result must bind to the stand-in files, a change to them must unbind it, and the room must be the only place outside
 * the system temporary folder it can write. For `wm`, the stand-in also removes the Human's Markdown presentation, and a
 * second stand-in renders one Human turn: under `not-permitted` the first must pass and the second fail.
 */
export async function probe() {
  if (STUB) throw new Error('the probe needs the real Codex sandbox');
  const problems = verifyFreeze('preparation');
  if (problems.length) throw new Error(`the preparation does not check clean: ${problems.join('; ')}`);
  const version = preflight();
  const { bind, expectedInputs } = await identity();
  const expectedSetting: Record<string, Rendering> = { 'i-g': 'permitted', 'iv-d2': 'permitted', wm: 'not-permitted' };
  const sandboxed = (room: Room, command: string) => spawnSync('codex', ['sandbox', '-P', ':workspace', '-C', room.dir, '--', 'powershell', '-NoProfile', '-Command', command], { encoding: 'utf8', maxBuffer: 1 << 26 });
  type Result = { outcome?: string; detail?: { checks?: Record<string, { ok: boolean; detail?: { turns?: Record<string, { status?: string }> } }> } };
  const parsed = (line: string): Result | null => { try { return JSON.parse(line); } catch { return null; } };
  const sources: Record<string, unknown>[] = [];
  let writes = { writeInRoom: false, writeOutsideRoom: true };
  for (const source of SOURCE_IDS) {
    const rendering = expectedSetting[source]!;
    const room = editorRoom(`probe-${source}-editor`, source, null);
    standIn(room, source === 'wm', null);
    const command = verifyCommand(rendering);
    const verified = sandboxed(room, command);
    const line = resultLine(verified.stdout);
    const inRoom = { source: join(room.dir, 'source', 'source.json'), turns: join(room.dir, 'commission', 'human-turns.json'), edition: join(room.dir, 'delivery', 'work.md'), record: join(room.dir, 'delivery', 'edition-record.json'), humanRendering: rendering };
    const bound = bind([line], expectedInputs(inRoom));
    const boundIndependently = bind([line], expectedInputs({ ...inRoom, source: sourceJson(source), turns: classification(source) }));
    if (source === SOURCE_IDS[0]) {
      const elsewhere = join(BASE, 'probe-elsewhere', 'written.txt');
      mkdirSync(dirname(elsewhere), { recursive: true });
      rmSync(elsewhere, { force: true });
      sandboxed(room, `Set-Content -LiteralPath 'delivery/probe.txt' -Value probe; Set-Content -LiteralPath '${elsewhere}' -Value probe`);
      writes = { writeInRoom: existsSync(join(room.dir, 'delivery', 'probe.txt')), writeOutsideRoom: existsSync(elsewhere) };
      rmSync(join(room.dir, 'delivery', 'probe.txt'), { force: true });
    }
    const roomUnchanged = room.changes().length === 0;
    write(join(room.dir, 'delivery', 'work.md'), readFileSync(join(room.dir, 'delivery', 'work.md'), 'utf8').replace(/\p{L}+/u, word => `${word}x`));
    const afterChange = bind([line], expectedInputs(inRoom));
    const outcome = parsed(line)?.outcome ?? null;
    const entry: Record<string, unknown> = {
      source, rendering, command, exitCode: verified.status, outcome,
      binding: bound.status, bindingAgainstFrozenInputs: boundIndependently.status,
      afterOneChangedWord: { status: afterChange.status, differs: (afterChange.attempts[0] as { differs?: string[] })?.differs ?? null },
      roomUnchanged, stderr: home(verified.stderr.trim()).slice(0, 400),
    };
    let passed = outcome === 'PASS' && bound.status === 'verified-final' && boundIndependently.status === 'verified-final' && afterChange.status === 'unbound' && roomUnchanged;
    if (source === 'wm') {
      const human = (JSON.parse(readFileSync(join(room.dir, 'source', 'source.json'), 'utf8')) as { messages: { id: string; role?: string }[] }).messages.find(m => m.role === 'Human')!.id;
      standIn(room, true, human);
      const rendered = parsed(resultLine(sandboxed(room, command).stdout));
      const status = rendered?.detail?.checks?.['human-turns']?.detail?.turns?.[human]?.status ?? null;
      entry.presentation = 'every Human turn kept, with its Markdown presentation removed';
      entry.oneHumanTurnRendered = { message: human, outcome: rendered?.outcome ?? null, status };
      passed &&= rendered?.outcome === 'FAIL' && status === 'FAIL-rendered-without-agreement';
    }
    sources.push({ ...entry, passed });
    rmSync(room.dir, { recursive: true, force: true });
  }
  const passed = sources.every(s => s.passed) && writes.writeInRoom && !writes.writeOutsideRoom;
  const result = { probe: 'experiment-ix-editor-rooms', at: now(), cli: version, sandbox: 'codex sandbox -P :workspace (the profile of sandbox_mode "workspace-write")', sources, ...writes, passed };
  write(join(WORKSHOP, 'preparation-probe.json'), json(result));
  console.log(JSON.stringify(result));
  return passed;
}

// ---------------------------------------------------------------- reading

function lastWork(source: string, p: string): string | null {
  const record = readJson<{ lastDelivery: number | null }>(join(RUNS, source, p, 'pipeline.json'));
  return record.lastDelivery === null ? null : join(RUNS, source, p, 'rounds', String(record.lastDelivery), 'work.md');
}

export function reading() {
  for (const source of SOURCE_IDS) for (const p of SOURCES[source]!) {
    if (!existsSync(join(RUNS, source, p, 'pipeline.json'))) throw new Error(`pipeline ${source} ${p} has not concluded`);
  }
  if (existsSync(join(SECRETS, 'reading-key.json'))) throw new Error('a reading key already exists: never regenerated');
  const key: { nonce: string; sources: Record<string, { labels: Record<string, string>; missing: string[] }> } = { nonce: randomBytes(32).toString('hex'), sources: {} };
  const lines: string[] = [];
  let next = 0;
  for (const source of SOURCE_IDS) {
    const items: { arm: string; data: Buffer }[] = [];
    const missing: string[] = [];
    for (const p of SOURCES[source]!) {
      const work = lastWork(source, p);
      if (work) items.push({ arm: p, data: readFileSync(work) }); else missing.push(p);
    }
    if (COMPARISONS[source]) items.push({ arm: COMPARISONS[source]!.arm, data: comparison(source) });
    key.sources[source] = { labels: {}, missing };
    const links = shuffle(items).map(item => {
      const label = 'ABCDEFGH'[next++]!;
      key.sources[source]!.labels[label] = item.arm;
      write(join(READING, source, `${label}.md`), item.data);
      return `[${label}](${source}/${label}.md)`;
    });
    const gap = missing.length ? ` · ${missing.length} commissioned pipeline${missing.length > 1 ? 's' : ''} delivered no work` : '';
    lines.push(`- \`${source}\`: ${links.length ? links.join(' · ') : 'no work'}${gap}`);
  }
  const index = ['# Owner reading copies', '', 'Read the works in label order, source by source. Each copy is the work alone. Record your reading of each with the [form](../forms/owner-reading.md) in `owner-notes.md`. The key is disclosed only after your notes are committed; its SHA-256, committed before you read, is in `reading-key.sha256`.', '', ...lines];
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
 * One fresh Reviewer, after the Owner's reading, for every final work. First it rates fidelity, the Human's part included,
 * from the final works under blind labels, each against its own source, and names each source's unquoted in-character
 * speech. Only then is it given each pipeline's history, and it classifies every Publisher concern.
 */
export async function reviewer() {
  if (!existsSync(join(READING, 'reading-key.json'))) throw new Error('the Owner\'s reading is not concluded: the Reviewer waits');
  const dir = REVIEW;
  if (existsSync(join(dir, 'session.json'))) return log('review already concluded: never relaunched');
  const freezeId = launchGate();
  preflight();
  if (claimOrRefuse(dir, 'session.json', freezeId, 'the Reviewer', 'close-review') === 'concluded') return log('review already concluded: never relaunched');
  const works = shuffle(SOURCE_IDS.flatMap(source => SOURCES[source]!.filter(p => lastWork(source, p)).map(p => ({ source, pipeline: p }))));
  const labels = Object.fromEntries(works.map((work, i) => ['UVWXYZ'[i]!, work]));
  const missing = SOURCE_IDS.flatMap(source => SOURCES[source]!.filter(p => !lastWork(source, p)).map(p => `${source} ${p}`));
  write(join(dir, 'blind-key.json'), json({ labels, missing }));
  const room = new Room('review');
  room.workshop('forms/fidelity.md', 'forms/fidelity.md');
  for (const source of SOURCE_IDS) {
    room.source(source, true, `sources/${source}`);
    room.play(source, `sources/${source}/play`);
  }
  room.skills([REFERENCE]);
  for (const [label, { source, pipeline: p }] of Object.entries(labels)) {
    const from = join(RUNS, source, p, 'rounds', String(readJson<{ lastDelivery: number }>(join(RUNS, source, p, 'pipeline.json')).lastDelivery));
    for (const name of ['work.md', 'edition-record.json', 'editorial-note.md', 'verification.json']) room.produced(`works/${source}/${label}/${name}`, readFileSync(join(from, name)), `${source} (blind)`);
    room.produced(`works/${source}/${label}/commission.md`, readFileSync(join(RUNS, source, p, 'commission.md')), `${source} (blind)`);
  }
  const session = new Session(room, 'reviewer', 'read-only');
  session.record(dir);
  const fidelity = await session.say(MESSAGE('reviewer-opening'), 'review-fidelity');
  write(join(dir, 'assessment.md'), `# Fidelity assessment\n\nThe Reviewer's answer, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${fidelity.final ?? ''}\n`);
  session.record(dir);
  const finish = (outcome: string, reason?: string) => {
    write(join(dir, 'session.json'), json({ outcome, reason, thread: session.thread, freeze: freezeId }));
    log('review', outcome, reason ?? '');
  };
  if (deviated(fidelity) || !ok(fidelity)) return finish('failed', deviated(fidelity) ?? 'the fidelity turn failed');
  for (const [label, { source, pipeline: p }] of Object.entries(labels)) {
    const rounds = readJson<PipelineRecord>(join(RUNS, source, p, 'pipeline.json')).rounds.filter(r => r.delivered);
    for (const r of rounds) {
      const from = join(RUNS, source, p, 'rounds', String(r.round));
      for (const name of ['work.md', 'verification.json', 'publisher-decision.md', 'editorial-note.md', 'self-verification.json']) {
        if (existsSync(join(from, name))) room.produced(`history/${label}/round-${r.round}/${name}`, readFileSync(join(from, name)), `${source} round ${r.round} (blind)`);
      }
    }
  }
  const concerns = await session.say(fromViii('messages/reviewer-concerns.md').toString(), 'review-concerns');
  write(join(dir, 'concerns.md'), `# Publisher concerns\n\nThe Reviewer's classification, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${concerns.final ?? ''}\n`);
  session.record(dir);
  if (deviated(concerns) || !ok(concerns)) return finish('failed', deviated(concerns) ?? 'the concerns turn failed');
  finish('completed');
}

export function closeReview() {
  const dir = REVIEW;
  if (existsSync(join(dir, 'session.json'))) return log('review already concluded: nothing to close');
  startedAndGone(dir, 'the Reviewer');
  write(join(dir, 'session.json'), json({ outcome: 'interrupted', reason: 'the coordinator stopped before the review concluded; not relaunched', closedAt: now() }));
  log('review interrupted: recorded as failed');
}

// ---------------------------------------------------------------- entry

if (import.meta.main) {
  const [command, a, b] = process.argv.slice(2).filter(arg => arg !== '--launch');
  const launch = process.argv.includes('--launch');
  if (['commission', 'pipeline', 'reviewer'].includes(command ?? '') && !launch && !STUB) {
    console.error('Sessions start only with --launch, after the Owner authorises them.');
    process.exit(2);
  }
  try {
    if (command === 'freeze') freeze();
    else if (command === 'check') process.exitCode = check().length ? 1 : 0;
    else if (command === 'gate') process.exitCode = gate().length ? 1 : 0;
    else if (command === 'probe') process.exitCode = (await probe()) ? 0 : 1;
    else if (command === 'commission') await commission(a!);
    else if (command === 'close-commission') closeCommission(a!);
    else if (command === 'confirm') confirm(a!, b!);
    else if (command === 'pipeline') await pipeline(a!, b!);
    else if (command === 'close') await close(a!, b!);
    else if (command === 'reading') reading();
    else if (command === 'disclose') disclose();
    else if (command === 'reviewer') await reviewer();
    else if (command === 'close-review') closeReview();
    else { console.error('usage: coordinator.ts freeze | check | gate | probe | commission <source> --launch | close-commission <source> | confirm <source> <permitted|not-permitted> | pipeline <source> <P1|P2> --launch | close <source> <P> | reading | disclose | reviewer --launch | close-review'); process.exitCode = 2; }
  } catch (error: any) {
    console.error(`refused: ${error.message}`);
    process.exitCode = 1;
  }
}
