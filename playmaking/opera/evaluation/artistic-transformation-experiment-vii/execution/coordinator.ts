// Experiment VII coordinator. It stages rooms, runs the Publisher and Editor sessions of each pipeline, extracts and
// records their answers, runs the Flyman, prepares the Owner's blind reading and the Reviewer sessions. It writes no
// artistic or editorial text and makes no judgement. Run from anywhere inside the repository:
//   node coordinator.ts freeze                         write digests.json over every frozen file (preparation only)
//   node coordinator.ts check                          verify every digest and the corpus derivations; launches nothing
//   node coordinator.ts pipeline <source> <P1|P2> --launch
//   node coordinator.ts reading                        reading copies; key outside the repository, its SHA-256 inside
//   node coordinator.ts disclose                       after reading/owner-notes.md: publish the key, checked against its digest
//   node coordinator.ts reviewer <source> --launch     after the key is disclosed
// With KHAI_VII_CODEX set to a stub script, sessions go to that stub and every output goes to KHAI_VII_RUNS and
// KHAI_VII_SECRETS, which must lie outside the Workshop. That mode exists for the coordinator's own test.
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const X = 'playmaking/opera/evaluation/artistic-transformation-experiment-vii';
const VI = 'playmaking/opera/evaluation/publisher-editorial-experiment-vi';
const F = 'playmaking/opera/skills/khai-flyman';
const SKILLS_REV = '8695f8d8879c59ed4f2623c1054504fe1ec62b17';
const SKILL_PATHS = ['playmaking/opera/skills/khai-editor', 'playmaking/opera/skills/khai-publisher', `${F}/references/publication-delivery.md`];
const SOURCES = ['i-g', 'ii-g2', 'iv-d2', 'i-v', 'hz', 'wm'] as const;
const COMPARABLE = new Set(['i-g', 'ii-g2', 'iv-d2']);
const PIPELINES = ['P1', 'P2'] as const;
const RETURNS = 2;
const SETTINGS = { cli: 'codex exec --json --skip-git-repo-check -', resume: 'codex exec resume --json --skip-git-repo-check <session-id> -', model: 'gpt-6.2-sol', reasoning: 'medium', approval: 'on-request' };

const STUB = process.env.KHAI_VII_CODEX;
const WORKSHOP = join(REPO, X);
const RUNS = STUB ? process.env.KHAI_VII_RUNS! : join(WORKSHOP, 'runs');
const READING = STUB ? join(process.env.KHAI_VII_RUNS!, '..', 'reading') : join(WORKSHOP, 'reading');
const REVIEW = STUB ? join(process.env.KHAI_VII_RUNS!, '..', 'review') : join(WORKSHOP, 'review');
const SECRETS = STUB ? process.env.KHAI_VII_SECRETS! : join(homedir(), '.khai-experiment-vii');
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
const log = (...parts: unknown[]) => console.log(now(), ...parts);
const git = (...args: string[]) => execFileSync('git', ['-C', REPO, ...args], { maxBuffer: 1 << 28 });
const atSkills = (path: string) => git('cat-file', 'blob', `${SKILLS_REV}:${path}`);

/** Every file frozen for the experiment, relative to the Workshop, excluding the digest file itself. */
function workshopFiles(): string[] {
  const listed = git('ls-files', '--cached', '--others', '--exclude-standard', '--', X).toString().trim().split('\n').filter(Boolean)
    .map(path => path.slice(X.length + 1).replace(/\\/g, '/'));
  const frozenRoots = ['brief.md', 'agreements.json', 'human-turns.json', 'messages/', 'forms/', 'corpus/', 'execution/'];
  return listed.filter(path => frozenRoots.some(root => path === root || path.startsWith(root)) && !path.startsWith('execution/fixtures-test')).sort();
}

function skillFiles(): string[] {
  return git('ls-tree', '-r', '--name-only', SKILLS_REV, '--', ...SKILL_PATHS).toString().trim().split('\n').filter(Boolean).sort();
}

type Digests = { skillsRevision: string; workshop: Record<string, string>; skills: Record<string, string> };
const digests = (): Digests => JSON.parse(readFileSync(join(WORKSHOP, 'digests.json'), 'utf8'));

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

// ---------------------------------------------------------------- sources

type Message = { id: string; role: string; phase: string | null; text: string };
type Source = { source: string; human: string; messages: Message[] };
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

type Turn = {
  label: string; command: string; startedAt: string; endedAt: string; exitCode: number | null; thread: string | null;
  inputSha256: string; messages: { phase: string | null; text: string }[]; final: string | null;
  tools: Record<string, number>; commands: { command: string; exitCode: number | null }[]; webSearches: string[];
  usage: unknown; stderrTail: string;
};

function codex(cwd: string, args: string[], input: string, label: string): Promise<Turn> {
  const startedAt = now();
  const [bin, binArgs] = STUB ? [process.execPath, [STUB, 'exec', ...args]] : ['codex', ['exec', ...args]];
  return new Promise(done => {
    const child = spawn(bin, binArgs, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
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

/** The native session record, compared with what the coordinator sent and received. */
function nativeSession(thread: string, sent: string[], turns: Turn[]) {
  const file = STUB ? null : findRollout(join(homedir(), '.codex', 'sessions'), thread);
  if (!file) return { thread, found: false, ...(STUB ? { stub: true } : {}) };
  const users: string[] = [];
  const assistant: string[] = [];
  const settings = new Set<string>();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    let entry: any;
    try { entry = JSON.parse(line); } catch { continue; }
    const payload = entry.payload ?? {};
    const text = () => (payload.content ?? []).map((part: any) => part.text ?? '').join('');
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'user' && !text().startsWith('<environment_context>')) users.push(text());
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'assistant') assistant.push(text());
    if (entry.type === 'turn_context') settings.add(`model=${payload.model ?? '?'} approval=${payload.approval_policy ?? '?'} effort=${payload.effort ?? payload.reasoning_effort ?? '?'}`);
  }
  const cli = turns.flatMap(turn => turn.messages.map(message => message.text));
  return {
    thread, found: true, file: file.replace(homedir(), '~'),
    inputsMatch: users.length === sent.length && users.every((text, index) => text === sent[index]),
    assistantMatch: assistant.length === cli.length && assistant.every((text, index) => text === cli[index]),
    settings: [...settings],
  };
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
  async say(input: string, label: string) {
    const args = this.thread ? ['resume', '--json', '--skip-git-repo-check', this.thread, '-'] : ['--json', '--skip-git-repo-check', '-'];
    const turn = await codex(this.room.dir, args, input, label);
    this.sent.push(input);
    this.turns.push(turn);
    return turn;
  }
  record(dir: string) {
    const cli = STUB ? 'stub' : execFileSync('codex', ['--version']).toString().trim();
    write(join(dir, `${this.role}-room.json`), json({ room: this.room.dir.replace(homedir(), '~'), skillsRevision: SKILLS_REV, staged: this.room.staged, settings: SETTINGS, cli }));
    write(join(dir, `${this.role}-session.json`), json({ inputs: this.sent, turns: this.turns, native: this.thread ? nativeSession(this.thread, this.sent, this.turns) : { found: false } }));
  }
}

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
function extractDelivery(answer: string | null, dir: string) {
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

function flyman(args: string[]) {
  try {
    return execFileSync(process.execPath, [`${F}/scripts/${args[0]}`, ...args.slice(1)], { cwd: REPO, maxBuffer: 1 << 26 }).toString().trim().split('\n').at(-1)!;
  } catch (error: any) {
    return String(error.stdout ?? '').trim().split('\n').at(-1) || JSON.stringify({ execution: 'ERROR', detail: String(error.message).slice(0, 400) });
  }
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

type Outcome = 'accepted' | 'declined' | 'escalated' | 'failed' | 'return-beyond-limit' | 'invalid-decision';
const MESSAGE = (name: string) => frozen(`messages/${name}.md`).toString();

export async function pipeline(source: string, p: string) {
  if (!SOURCES.includes(source as any) || !PIPELINES.includes(p as any)) throw new Error(`unknown pipeline ${source} ${p}`);
  const dir = join(RUNS, source, p);
  if (existsSync(join(dir, 'pipeline.json'))) return log(source, p, 'already run: never relaunched');
  const note = promptbookNote(source);
  const record: { source: string; pipeline: string; stub: boolean; startedAt: string; outcome?: Outcome; reason?: string;
    rounds: { round: number; delivered: boolean; verification?: string; reading?: boolean; decision?: string | null }[];
    returnsUsed: number; lastDelivery: number | null; endedAt?: string } =
    { source, pipeline: p, stub: !!STUB, startedAt: now(), rounds: [], returnsUsed: 0, lastDelivery: null };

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

  const end = (outcome: Outcome, reason?: string) => {
    record.outcome = outcome;
    if (reason) record.reason = reason;
    record.endedAt = now();
    publisher.record(dir);
    editor.record(dir);
    write(join(dir, 'pipeline.json'), json(record));
    log(source, p, outcome, reason ?? '');
    return record;
  };

  log(source, p, 'commission');
  const commissionMessage = fill(MESSAGE('publisher-commission'), { 'promptbook-note': note });
  const commissioning = await publisher.say(commissionMessage, `${source}-${p}-publisher-commission`);
  write(join(dir, 'publisher-answers', '0-commission.md'), (commissioning.final ?? '') + '\n');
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
    const entry: (typeof record.rounds)[number] = { round, delivered: extraction.ok };
    record.rounds.push(entry);
    if (!extraction.ok) return end('failed', `round ${round}: no delivery (${'missing' in extraction ? extraction.missing : 'unknown'})`);
    record.lastDelivery = round;
    entry.verification = verify(source, roundDir);

    publisherRoom.produced(`delivered/${round}/work.md`, readFileSync(join(roundDir, 'work.md')), `runs/${source}/${p}/rounds/${round}/work.md`);
    const reading = await publisher.say(fill(MESSAGE('publisher-reading'), { round: String(round) }), `${source}-${p}-publisher-reading-${round}`);
    write(join(roundDir, 'publisher-reading.md'), (reading.final ?? '') + '\n');
    const read = parts(reading.final ?? '', ['Reading']);
    entry.reading = ok(reading) && read.ok;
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
    if (!ok(deciding)) return end('failed', `round ${round}: Publisher decision session failed`);
    const decision = decisionOf(deciding.final!);
    entry.decision = decision;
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
    const concerns = parts(deciding.final!, ['Concerns']);
    input = fill(MESSAGE('editor-revision'), { concerns: concerns.ok ? concerns.parts['Concerns']! : deciding.final!.trim() });
  }
}

// ---------------------------------------------------------------- reading

/** The last delivered work of a pipeline, or null when it delivered none. */
function lastWork(source: string, p: string): string | null {
  const record = JSON.parse(readFileSync(join(RUNS, source, p, 'pipeline.json'), 'utf8')) as { lastDelivery: number | null };
  return record.lastDelivery === null ? null : join(RUNS, source, p, 'rounds', String(record.lastDelivery), 'work.md');
}

function viBaseline(source: string) {
  const revised = join(REPO, VI, 'runs', source, 'E2', 'revised', 'edition.md');
  return existsSync(revised) ? revised : join(REPO, VI, 'runs', source, 'E2', 'edition.md');
}

export function reading() {
  for (const source of SOURCES) for (const p of PIPELINES) {
    if (!existsSync(join(RUNS, source, p, 'pipeline.json'))) throw new Error(`pipeline ${source} ${p} has not run`);
  }
  if (existsSync(join(SECRETS, 'reading-key.json'))) throw new Error('a reading key already exists: never regenerated');
  const key: Record<string, { labels: Record<string, string>; missing: string[] }> = {};
  const index = ['# Owner reading copies', '', 'For each source, read the works in label order. Each copy is the work alone. Record your reading with the [form](../forms/owner-reading.md) in `owner-notes.md`. The key is disclosed only after your notes are lodged; its SHA-256 is in `reading-key.sha256`.', ''];
  for (const source of SOURCES) {
    const items: { arm: string; path: string }[] = [];
    const missing: string[] = [];
    for (const p of PIPELINES) {
      const work = lastWork(source, p);
      if (work) items.push({ arm: p, path: work }); else missing.push(p);
    }
    if (COMPARABLE.has(source)) items.push({ arm: 'VI-E2-final', path: viBaseline(source) });
    for (let i = items.length - 1; i > 0; i--) { const j = randomInt(i + 1); [items[i], items[j]] = [items[j]!, items[i]!]; }
    key[source] = { labels: {}, missing };
    const links = items.map((item, i) => {
      const label = 'ABCD'[i]!;
      key[source]!.labels[label] = item.arm;
      write(join(READING, source, `${label}.md`), readFileSync(item.path));
      return `[${label}](${source}/${label}.md)`;
    });
    const gap = missing.length ? ` · ${missing.length} commissioned pipeline${missing.length > 1 ? 's' : ''} delivered no work` : '';
    index.push(`- \`${source}\`: ${links.join(' · ')}${gap}`);
  }
  const keyText = json(key);
  write(join(SECRETS, 'reading-key.json'), keyText);
  write(join(READING, 'reading-key.sha256'), `${sha256(keyText)}  reading-key.json\n`);
  write(join(READING, 'README.md'), index.join('\n') + '\n');
  log('reading copies written; key held at', join(SECRETS, 'reading-key.json'), 'sha256', sha256(keyText));
}

export function disclose() {
  if (!existsSync(join(READING, 'owner-notes.md'))) throw new Error('the Owner\'s notes are not lodged: the key stays closed');
  const keyText = readFileSync(join(SECRETS, 'reading-key.json'));
  const committed = readFileSync(join(READING, 'reading-key.sha256'), 'utf8').split(/\s+/)[0];
  if (sha256(keyText) !== committed) throw new Error('the held key does not match the committed digest');
  write(join(READING, 'reading-key.json'), keyText);
  log('key disclosed; it matches', committed);
}

// ---------------------------------------------------------------- review

export async function reviewer(source: string) {
  if (!existsSync(join(READING, 'reading-key.json'))) throw new Error('the Owner\'s reading is not concluded: the Reviewer waits');
  const dir = join(REVIEW, source);
  if (existsSync(join(dir, 'session.json'))) return log(source, 'review', 'already run: never relaunched');
  const works = PIPELINES.filter(p => lastWork(source, p));
  const labels = ['U', 'V'].slice(0, works.length);
  for (let i = works.length - 1; i > 0; i--) { const j = randomInt(i + 1); [works[i], works[j]] = [works[j]!, works[i]!]; }
  const key = Object.fromEntries(labels.map((label, i) => [label, works[i]!]));
  const room = new Room(`${source}-review`);
  room.workshop('forms/fidelity.md', 'forms/fidelity.md');
  room.source(source, true);
  room.play(source);
  room.skills([`${F}/references/publication-delivery.md`]);
  for (const [label, p] of Object.entries(key)) {
    const record = JSON.parse(readFileSync(join(RUNS, source, p, 'pipeline.json'), 'utf8')) as { lastDelivery: number };
    const from = join(RUNS, source, p, 'rounds', String(record.lastDelivery));
    for (const name of ['work.md', 'edition-record.json', 'editorial-note.md', 'verification.json']) room.produced(`works/${label}/${name}`, readFileSync(join(from, name)), `${source}/${p} (blind)`);
    room.produced(`works/${label}/commission.md`, readFileSync(join(RUNS, source, p, 'commission.md')), `${source}/${p} (blind)`);
  }
  const session = new Session(room, 'reviewer');
  const opening = fill(MESSAGE('reviewer-opening'), { 'promptbook-note': promptbookNote(source) });
  const turn = await session.say(opening, `${source}-review`);
  write(join(dir, 'assessment.md'), `# Fidelity assessment · ${source}\n\nThe Reviewer's answer, verbatim. Labels are disclosed in [blind-key.json](blind-key.json).\n\n${turn.final ?? ''}\n`);
  write(join(dir, 'blind-key.json'), json({ ...key, missing: PIPELINES.filter(p => !works.includes(p)) }));
  session.record(dir);
  write(join(dir, 'session.json'), json({ outcome: ok(turn) ? 'completed' : 'failed', thread: session.thread }));
  log(source, 'review', ok(turn) ? 'done' : 'failed');
}

// ---------------------------------------------------------------- freeze and check

function freeze() {
  const workshop = Object.fromEntries(workshopFiles().map(rel => [rel, sha256(readFileSync(join(WORKSHOP, rel)))]));
  const skills = Object.fromEntries(skillFiles().map(path => [path, sha256(atSkills(path))]));
  write(join(WORKSHOP, 'digests.json'), json({ skillsRevision: SKILLS_REV, workshop, skills }));
  log('froze', Object.keys(workshop).length, 'Workshop files and', Object.keys(skills).length, 'Skill files');
}

export function check() {
  const d = digests();
  const problems: string[] = [];
  const listed = workshopFiles();
  for (const rel of listed) if (!(rel in d.workshop)) problems.push(`not frozen: ${rel}`);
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
  const regenerated = flyman(['prepare-sources.ts', '--config', join(WORKSHOP, 'corpus', 'sources.json'), '--out', join(WORKSHOP, 'corpus'), '--check']);
  if (!regenerated.includes('"outcome":"PASS"')) problems.push(`corpus regeneration: ${regenerated.slice(0, 300)}`);
  try { execFileSync(process.execPath, [join(WORKSHOP, 'execution', 'extract-window-map.ts'), '--check'], { cwd: REPO }); }
  catch (error: any) { problems.push(`wm derivation: ${String(error.stdout ?? error.message).slice(0, 300)}`); }
  for (const source of SOURCES) {
    for (const p of PIPELINES) if (existsSync(join(WORKSHOP, 'runs', source, p))) problems.push(`a run exists: ${source}/${p}`);
  }
  console.log(JSON.stringify({ check: 'experiment-vii-preparation', workshopFiles: listed.length, skillFiles: Object.keys(d.skills).length, problems }));
  return problems;
}

// ---------------------------------------------------------------- entry

if (import.meta.main) {
  const [command, source, p] = process.argv.slice(2).filter(arg => arg !== '--launch');
  const launch = process.argv.includes('--launch');
  const needsLaunch = command === 'pipeline' || command === 'reviewer';
  if (needsLaunch && !launch && !STUB) {
    console.error('Sessions start only with --launch, after the Owner approves the preparation.');
    process.exit(2);
  }
  if (command === 'freeze') freeze();
  else if (command === 'check') process.exitCode = check().length ? 1 : 0;
  else if (command === 'pipeline') await pipeline(source!, p!);
  else if (command === 'reading') reading();
  else if (command === 'disclose') disclose();
  else if (command === 'reviewer') await reviewer(source!);
  else { console.error('usage: coordinator.ts freeze | check | pipeline <source> <P1|P2> --launch | reading | disclose | reviewer <source> --launch'); process.exit(2); }
}
