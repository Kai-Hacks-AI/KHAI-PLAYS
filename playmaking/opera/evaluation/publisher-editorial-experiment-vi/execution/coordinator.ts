// Experiment VI coordinator. It stages rooms from Git, runs the Codex sessions, extracts and records their answers, and runs
// the Flyman's commands. It never edits, reviews or judges an edition. Run from anywhere inside the repository:
//   node coordinator.ts editors <source>    arms in the protocol's order for the source, with E2·P after E2
//   node coordinator.ts reviewer <source>   the Reviewer session for the source, after the manual Human wording check
//   node coordinator.ts reading             the Owner's blind reading copies; the key is written outside the repository
import { execFileSync, spawn } from 'node:child_process';
import { createHash, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const BASE = 'b70396a082766fd2458172bea63cc5d96b968964';
const X = 'playmaking/opera/evaluation/publisher-editorial-experiment-vi';
const F = 'playmaking/opera/skills/khai-flyman';
const DESIGN = 'playmaking/opera/evaluation/publisher-editorial-presentation/experiment-vi.md';
const RUNS = join(REPO, X, 'runs');
const ROOMS = join(tmpdir(), 'khai-experiment-vi-rooms');
const SECRETS = join(homedir(), '.khai-experiment-vi');
const SETTINGS = { cli: 'codex exec --json --skip-git-repo-check -', resume: 'codex exec resume --json --skip-git-repo-check <session-id> -', model: 'gpt-6.2-sol', reasoning: 'medium', approval: 'on-request' };
const ORDER: Record<string, string[]> = {
  'i-g': ['E1', 'E2', 'L'], 'ii-v2': ['E2', 'L', 'E1'], 'ii-g2': ['L', 'E1', 'E2'],
  'iii-4.1': ['E1', 'L', 'E2'], 'iv-d2': ['E2', 'E1', 'L'], 'iv-d3': ['L', 'E2', 'E1'],
};
const TITLE: Record<string, string> = {
  'i-g': 'A Name on the Door', 'ii-v2': 'A Name on the Door', 'ii-g2': 'A Name on the Door', 'iii-4.1': 'A Name on the Door',
  'iv-d2': 'The Tables Are Set', 'iv-d3': 'The Tables Are Set',
};

// ---------------------------------------------------------------- utilities

const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const gitBlobId = (data: Buffer) => createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${data.length}\0`), data])).digest('hex');
const now = () => new Date().toISOString();
const show = (path: string) => execFileSync('git', ['show', `${BASE}:${path}`], { cwd: REPO, maxBuffer: 1 << 28 });
const json = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const write = (path: string, data: string | Buffer) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, data); };
const log = (...parts: unknown[]) => console.log(now(), ...parts);

const digests = JSON.parse(show(`${X}/digests.json`).toString()) as { files: Record<string, string> };
const manifest = JSON.parse(show(`${X}/corpus/manifest.json`).toString()) as {
  sources: Record<string, { human: string; authoredMaterial: { path: string; gitBlob: string }[] }>;
};

/** A Workshop file at the accepted revision, verified against its frozen digest. */
function frozen(rel: string): Buffer {
  const data = show(`${X}/${rel}`);
  const expected = digests.files[rel];
  if (!expected) throw new Error(`no frozen digest for ${rel}`);
  if (sha256(data) !== expected) throw new Error(`digest mismatch for ${rel}`);
  return data;
}

function textBlocks(markdown: string): string[] {
  return [...markdown.matchAll(/```text\n([\s\S]*?)\n```/g)].map(match => match[1]!);
}

const MESSAGES = {
  captured: frozen('messages/editor-captured.md').toString(),
  guided: frozen('messages/editor-captured-guided.md').toString(),
  live: textBlocks(frozen('messages/editor-live.md').toString()),
  publisher: textBlocks(frozen('messages/publisher-review.md').toString()),
};
if (MESSAGES.live.length !== 2 || MESSAGES.publisher.length !== 3) throw new Error('unexpected message blocks');

type Staged = { path: string; from: string; sha256: string; verified: string };

class Room {
  readonly dir: string;
  readonly staged: Staged[] = [];
  constructor(label: string) {
    mkdirSync(ROOMS, { recursive: true });
    this.dir = mkdtempSync(join(ROOMS, `${label}-`));
  }
  /** Stage a frozen Workshop file. */
  workshop(as: string, rel: string) { this.put(as, frozen(rel), `${X}/${rel}`, 'digests.json'); }
  /** Stage the Play's fixture files, flattened, each verified by Git blob. */
  play(source: string) {
    for (const entry of manifest.sources[source]!.authoredMaterial) {
      const data = show(entry.path);
      if (gitBlobId(data) !== entry.gitBlob) throw new Error(`fixture blob mismatch for ${entry.path}`);
      this.put(`play/${basename(entry.path)}`, data, `${entry.path}@${BASE}`, `git blob ${entry.gitBlob}`);
    }
  }
  /** Stage a file the coordinator produced in this run, recorded with its digest. */
  produced(as: string, data: string | Buffer, from: string) { this.put(as, data, from, 'produced in this run'); }
  /** Stage a copy for a blind room: room paths, which name the arm, and worksheet headers are replaced by the label. */
  blind(as: string, data: Buffer, from: string, label: string) {
    const text = data.toString('utf8')
      .replace(/(?:[A-Za-z]:)?[\\/][^\s()\[\]"'`]*?khai-experiment-vi-rooms[\\/][^\\/\s()"'`]+/g, '[room]')
      .replace(/^# Human wording · manual check · `[^`]+`/m, `# Human wording · manual check · \`${label}\``);
    this.put(as, text, from, text === data.toString('utf8') ? 'produced in this run' : 'produced in this run; room paths and arm redacted for blinding');
  }
  /** Stage a file at the accepted revision outside the Workshop, by its Git blob. */
  repository(as: string, path: string) { const data = show(path); this.put(as, data, `${path}@${BASE}`, `git blob ${gitBlobId(data)}`); }
  private put(as: string, data: string | Buffer, from: string, verified: string) {
    write(join(this.dir, as), data);
    this.staged.push({ path: as, from, sha256: sha256(data), verified });
  }
}

// ---------------------------------------------------------------- Codex sessions

type Turn = {
  label: string; command: string; cwd: string; startedAt: string; endedAt: string; exitCode: number | null;
  thread: string | null; inputSha256: string; messages: { phase: string | null; text: string }[]; final: string | null;
  tools: Record<string, number>; commands: { command: string; exitCode: number | null }[]; webSearches: string[];
  usage: unknown; stderrTail: string;
};

function codex(cwd: string, args: string[], input: string, label: string): Promise<Turn> {
  const startedAt = now();
  return new Promise((resolve, reject) => {
    const child = spawn('codex', ['exec', ...args], { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    child.stdout.on('data', chunk => { out += chunk; });
    child.stderr.on('data', chunk => { err += chunk; });
    const timer = setTimeout(() => child.kill(), 90 * 60_000);
    child.on('error', reject);
    child.on('close', exitCode => {
      clearTimeout(timer);
      const turn: Turn = {
        label, command: ['codex', 'exec', ...args].join(' '), cwd, startedAt, endedAt: now(), exitCode, thread: null,
        inputSha256: sha256(input), messages: [], final: null, tools: {}, commands: [], webSearches: [], usage: null,
        stderrTail: err.split('\n').slice(-12).join('\n'),
      };
      for (const line of out.split('\n')) {
        if (!line.trim()) continue;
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
      resolve(turn);
    });
    child.stdin.end(input);
  });
}

/** The native session record, compared with what the coordinator sent and received. */
function nativeSession(thread: string, sent: string[], turns: Turn[]) {
  const file = findRollout(join(homedir(), '.codex', 'sessions'), thread);
  if (!file) return { thread, found: false };
  const users: string[] = [];
  const assistant: { phase: string | null; text: string }[] = [];
  const settings = new Set<string>();
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let entry: any;
    try { entry = JSON.parse(line); } catch { continue; }
    const payload = entry.payload ?? {};
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'user') {
      const text = (payload.content ?? []).map((part: any) => part.text ?? '').join('');
      if (!text.startsWith('<environment_context>')) users.push(text);
    }
    if (entry.type === 'response_item' && payload.type === 'message' && payload.role === 'assistant') {
      assistant.push({ phase: payload.phase ?? null, text: (payload.content ?? []).map((part: any) => part.text ?? '').join('') });
    }
    if (entry.type === 'event_msg' && payload.type === 'thread_settings_applied') {
      const s = payload.thread_settings ?? {};
      settings.add(`model=${s.model} approval=${s.approval_policy}`);
    }
    if (entry.type === 'response_item' && payload.type === 'configuration_update' && payload.reasoning?.effort) settings.add(`reasoning=${payload.reasoning.effort}`);
    if (entry.type === 'turn_context') settings.add(`model=${payload.model ?? '?'} approval=${payload.approval_policy ?? '?'} effort=${payload.effort ?? payload.reasoning_effort ?? '?'}`);
  }
  const cliAssistant = turns.flatMap(turn => turn.messages);
  return {
    thread, found: true, file: file.replace(homedir(), '~'),
    inputsMatch: users.length === sent.length && users.every((text, index) => text === sent[index]),
    nativeUserMessages: users.length,
    assistantMatch: assistant.length === cliAssistant.length && assistant.every((message, index) => message.text === cliAssistant[index]!.text),
    nativeAssistantMessages: assistant.length,
    settings: [...settings],
  };
}

function findRollout(dir: string, thread: string): string | null {
  if (!existsSync(dir)) return null;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) { const found = findRollout(path, thread); if (found) return found; }
    else if (name.includes(thread) && name.endsWith('.jsonl')) return path;
  }
  return null;
}

function cliVersion() { return execFileSync('codex', ['--version']).toString().trim(); }

// ---------------------------------------------------------------- answers

/** Split a final answer at its exact level-2 headings, in order. */
function parts(answer: string, headings: string[]) {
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

/** The JSON object of a record part: the fenced `json` block if there is one, else the part itself. */
function recordText(part: string) {
  const fenced = part.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
  const text = (fenced ? fenced[1]! : part).trim();
  let parsed = true;
  try { JSON.parse(text); } catch { parsed = false; }
  return { text: text + '\n', fenced: !!fenced, parsed };
}

/** An edition part that is entirely one fenced block is unwrapped; anything else is kept as delivered. */
function editionText(part: string) {
  const fence = part.match(/^```[a-z]*\n([\s\S]*)\n```$/);
  return fence && !fence[1]!.includes('\n```') ? { text: fence[1]! + '\n', unwrapped: true } : { text: part ? part + '\n' : '', unwrapped: false };
}

function flyman(args: string[]) {
  try {
    return execFileSync('node', [`${F}/scripts/${args[0]}`, ...args.slice(1)], { cwd: REPO, maxBuffer: 1 << 26 }).toString().trim();
  } catch (error: any) {
    return String(error.stdout ?? '').trim() || JSON.stringify({ outcome: 'ERROR', detail: String(error.message).slice(0, 400) });
  }
}

const rel = (path: string) => path.slice(REPO.length + 1).replace(/\\/g, '/');

function verifyCaptured(source: string, dir: string) {
  const line = flyman(['verify-edition.ts', 'captured', '--source', `${X}/corpus/${source}/source.json`, '--turns', `${X}/human-turns.json`,
    '--edition', rel(join(dir, 'edition.md')), '--record', rel(join(dir, 'edition-record.json'))]);
  write(join(dir, 'verification.json'), line + '\n');
  return line;
}

/** Write the extracted parts of a captured answer into dir. */
function extractCaptured(answer: string | null, dir: string) {
  const split = parts(answer ?? '', ['Edition', 'Edition record', 'Editorial note']);
  if (!split.ok) {
    write(join(dir, 'extraction.json'), json({ ok: false, missing: split.missing }));
    return { ok: false, missing: split.missing };
  }
  const edition = editionText(split.parts['Edition']!);
  const record = recordText(split.parts['Edition record']!);
  write(join(dir, 'edition.md'), edition.text);
  write(join(dir, 'edition-record.json'), record.text);
  write(join(dir, 'editorial-note.md'), split.parts['Editorial note']! + '\n');
  const extraction = { ok: true, editionUnwrapped: edition.unwrapped, recordFenced: record.fenced, recordParses: record.parsed };
  write(join(dir, 'extraction.json'), json(extraction));
  return extraction;
}

// ---------------------------------------------------------------- arms

type Source = { human: string; messages: { id: string; role: string; phase: string | null; text: string }[] };
const sourceOf = (id: string) => JSON.parse(frozen(`corpus/${id}/source.json`).toString()) as Source;

function editorRoom(source: string, arm: string) {
  const room = new Room(`${source}-${arm}`);
  room.workshop('commission.md', arm === 'L' ? 'commissions/live.md' : 'commissions/captured.md');
  if (arm !== 'E1') room.workshop('guidance.md', 'guidance/editor-guidance.md');
  room.workshop('edition-record-format.md', 'messages/edition-record-format.md');
  room.workshop('promptbook.md', `corpus/${source}/promptbook.md`);
  room.play(source);
  if (arm !== 'L') room.workshop('raw-performance.md', `corpus/${source}/source.md`);
  return room;
}

function roomManifest(room: Room, extra: Record<string, unknown>) {
  return { room: room.dir.replace(homedir(), '~'), baseRevision: BASE, staged: room.staged, settings: SETTINGS, cli: cliVersion(), ...extra };
}

function sessionRecord(sent: string[], turns: Turn[]) {
  const thread = turns.find(turn => turn.thread)?.thread ?? null;
  return {
    inputs: sent, turns,
    native: thread ? nativeSession(thread, sent, turns) : { found: false },
  };
}

async function captured(source: string, arm: 'E1' | 'E2') {
  const dir = join(RUNS, source, arm);
  if (existsSync(join(dir, 'session.json'))) return log(source, arm, 'already run');
  const room = editorRoom(source, arm);
  const opening = arm === 'E1' ? MESSAGES.captured : MESSAGES.guided;
  log(source, arm, 'start', room.dir);
  const turn = await codex(room.dir, ['--json', '--skip-git-repo-check', '-'], opening, `${source}-${arm}-0`);
  write(join(dir, 'opening-message.md'), opening);
  write(join(dir, 'response.md'), (turn.final ?? '') + '\n');
  const extraction = extractCaptured(turn.final, dir);
  const verification = extraction.ok ? verifyCaptured(source, dir) : null;
  write(join(dir, 'room-manifest.json'), json(roomManifest(room, { arm, session: turn.thread, startedAt: turn.startedAt, endedAt: turn.endedAt })));
  write(join(dir, 'session.json'), json(sessionRecord([opening], [turn])));
  log(source, arm, 'done', turn.exitCode, verification ? JSON.parse(verification).outcome : 'not extracted');
  return { room, turn };
}

async function publisherRound(source: string, e2: { room: Room; turn: Turn }) {
  const draft = join(RUNS, source, 'E2');
  const dir = join(draft, 'publisher');
  if (existsSync(join(dir, 'session.json'))) return log(source, 'E2·P', 'already run');
  const room = new Room(`${source}-E2P`);
  room.workshop('commission.md', 'commissions/captured.md');
  room.workshop('promptbook.md', `corpus/${source}/promptbook.md`);
  room.play(source);
  room.workshop('raw-performance.md', `corpus/${source}/source.md`);
  for (const name of ['edition.md', 'edition-record.json', 'editorial-note.md']) room.produced(name, readFileSync(join(draft, name)), `runs/${source}/E2/${name}`);
  const [opening, revisionTemplate, decision] = MESSAGES.publisher as [string, string, string];
  log(source, 'E2·P', 'start', room.dir);
  const review = await codex(room.dir, ['--json', '--skip-git-repo-check', '-'], opening, `${source}-E2P-0`);
  const answer = (review.final ?? '').replace(/\r\n/g, '\n');
  const first = answer.trimStart().split('\n')[0]!.replace(/[*_#\s]/g, '');
  const record: Record<string, unknown> = { review: first, reviewSession: review.thread };
  const publisherSent = [opening];
  const publisherTurns = [review];
  write(join(dir, 'opening-message.md'), opening);
  let response = `# Review\n\n${answer}\n`;
  if (first === 'RETURN') {
    const notes = answer.trimStart().split('\n').slice(1).join('\n').trim();
    const revision = revisionTemplate.replace('{exact Publisher notes}', notes);
    log(source, 'E2·P', 'RETURN; revising in', e2.turn.thread);
    const revised = await codex(e2.room.dir, ['resume', '--json', '--skip-git-repo-check', e2.turn.thread!, '-'], revision, `${source}-E2-revision`);
    const revisedDir = join(draft, 'revised');
    write(join(revisedDir, 'revision-message.md'), revision);
    write(join(revisedDir, 'response.md'), (revised.final ?? '') + '\n');
    const extraction = extractCaptured(revised.final, revisedDir);
    const verification = extraction.ok ? verifyCaptured(source, revisedDir) : null;
    write(join(draft, 'session.json'), json(sessionRecord([MESSAGES.guided, revision], [e2.turn, revised])));
    record.revision = { session: revised.thread, exitCode: revised.exitCode, extraction, verification: verification ? JSON.parse(verification).outcome : null };
    if (extraction.ok) {
      for (const name of ['edition.md', 'edition-record.json', 'editorial-note.md']) room.produced(`revised-${name}`, readFileSync(join(revisedDir, name)), `runs/${source}/E2/revised/${name}`);
      const decided = await codex(room.dir, ['resume', '--json', '--skip-git-repo-check', review.thread!, '-'], decision, `${source}-E2P-decision`);
      publisherSent.push(decision);
      publisherTurns.push(decided);
      const decisionAnswer = (decided.final ?? '').replace(/\r\n/g, '\n');
      record.decision = decisionAnswer.trimStart().split('\n')[0]!.replace(/[*_#\s]/g, '');
      response += `\n# Decision\n\n${decisionAnswer}\n`;
      write(join(dir, 'decision-message.md'), decision);
    } else record.decision = 'not sent: the revision could not be extracted';
  }
  write(join(dir, 'response.md'), response);
  write(join(dir, 'decision.json'), json(record));
  write(join(dir, 'room-manifest.json'), json(roomManifest(room, { arm: 'E2·P', session: review.thread, startedAt: review.startedAt, endedAt: now() })));
  write(join(dir, 'session.json'), json(sessionRecord(publisherSent, publisherTurns)));
  log(source, 'E2·P', 'done', JSON.stringify(record));
}

function liveTurn(source: Source, humans: Source['messages'], message: Source['messages'][number]) {
  const label = `${source.human} participant`;
  const blocks = humans.map(human => `The participant wrote (${label}). It has passed to them unchanged:\n\n----- ${human.id} -----\n${human.text}\n`);
  return (blocks.length ? blocks.join('\n') + '\n' : '') + `Performer message to release now (${message.id} · ${message.phase}):\n\n----- ${message.id} -----\n${message.text}\n`;
}

async function live(sourceId: string) {
  const dir = join(RUNS, sourceId, 'L');
  if (existsSync(join(dir, 'session.json'))) return log(sourceId, 'L', 'already run');
  const source = sourceOf(sourceId);
  const room = editorRoom(sourceId, 'L');
  const [opening, _template] = MESSAGES.live as [string, string];
  log(sourceId, 'L', 'start', room.dir);
  const turns: Turn[] = [await codex(room.dir, ['--json', '--skip-git-repo-check', '-'], opening, `${sourceId}-L-0`)];
  const sent = [opening];
  const thread = turns[0]!.thread;
  let response = `# Opening\n\n${turns[0]!.final ?? ''}\n`;
  const failures: unknown[] = [];
  let pending: Source['messages'] = [];
  for (const message of source.messages) {
    if (message.role === 'Human') { pending.push(message); continue; }
    const input = liveTurn(source, pending, message);
    pending = [];
    const turn = await codex(room.dir, ['resume', '--json', '--skip-git-repo-check', thread!, '-'], input, `${sourceId}-L-${message.id}`);
    turns.push(turn);
    sent.push(input);
    response += `\n# ${message.id}\n\n${turn.final ?? ''}\n`;
    const split = parts(turn.final ?? '', ['Released message', 'Edition record', 'Editorial note']);
    if (!split.ok) { failures.push({ message: message.id, missing: split.missing }); continue; }
    const released = split.parts['Released message']!;
    write(join(dir, 'released', `${message.id}.md`), released ? released + '\n' : '');
    const record = recordText(split.parts['Edition record']!);
    write(join(dir, 'released', `${message.id}.json`), record.text);
    write(join(dir, 'released', `${message.id}.note.md`), split.parts['Editorial note']! + '\n');
    if (!record.parsed) failures.push({ message: message.id, problem: 'record does not parse' });
    log(sourceId, 'L', message.id, 'released', turn.exitCode);
  }
  if (pending.length) failures.push({ problem: 'Human messages after the last Performer message were not sent', messages: pending.map(m => m.id) });
  write(join(dir, 'opening-message.md'), opening);
  write(join(dir, 'turn-messages.md'), sent.slice(1).map((text, i) => `<!-- turn ${i + 1} -->\n${text}`).join('\n'));
  write(join(dir, 'response.md'), response);
  const assembled = flyman(['assemble-live.ts', '--source', `${X}/corpus/${sourceId}/source.json`, '--released', rel(join(dir, 'released')), '--out', rel(dir)]);
  const verification = flyman(['verify-edition.ts', 'live', '--source', `${X}/corpus/${sourceId}/source.json`, '--assembled', rel(dir)]);
  write(join(dir, 'assembly-result.json'), assembled + '\n');
  write(join(dir, 'verification.json'), verification + '\n');
  write(join(dir, 'replay.json'), json({ ready: (turns[0]!.final ?? '').trim(), failures }));
  write(join(dir, 'room-manifest.json'), json(roomManifest(room, { arm: 'L', session: thread, startedAt: turns[0]!.startedAt, endedAt: now() })));
  write(join(dir, 'session.json'), json(sessionRecord(sent, turns)));
  log(sourceId, 'L', 'done', JSON.parse(verification).outcome);
}

function mechanical(source: string) {
  const out = join(RUNS, source, 'M');
  mkdirSync(out, { recursive: true });
  const line = flyman(['render-mechanical.ts', '--source', `${X}/corpus/${source}/source.json`, '--title', TITLE[source]!,
    '--drop-phase', 'commentary', '--drop-section', 'After the Performance', '--out', rel(join(out, 'edition.md'))]);
  write(join(out, 'render.json'), line + '\n');
  log(source, 'M', JSON.parse(line).outcome ?? JSON.parse(line).execution);
}

async function editors(source: string) {
  if (!ORDER[source]) throw new Error(`unknown source ${source}`);
  mechanical(source);
  for (const arm of ORDER[source]!) {
    if (arm === 'L') await live(source);
    else {
      const e = await captured(source, arm as 'E1' | 'E2');
      if (arm === 'E2' && e) await publisherRound(source, e);
    }
  }
}

// ---------------------------------------------------------------- review and reading

/** E2-final: the revised edition if the Publisher returned it, else the draft. */
const e2Final = (source: string) => existsSync(join(RUNS, source, 'E2', 'revised', 'edition.md')) ? join(RUNS, source, 'E2', 'revised') : join(RUNS, source, 'E2');

function blindKey(name: string, make: () => Record<string, unknown>) {
  const path = join(SECRETS, `${name}.json`);
  if (!existsSync(path)) write(path, json(make()));
  return JSON.parse(readFileSync(path, 'utf8'));
}

async function reviewer(source: string) {
  const dir = join(RUNS, source, 'review');
  if (existsSync(join(dir, 'session.json'))) return log(source, 'review', 'already run');
  const key = blindKey(`review-${source}`, () => (randomInt(2) ? { U: 'E1', V: 'E2-final' } : { U: 'E2-final', V: 'E1' }));
  const room = new Room(`${source}-review`);
  for (const name of ['assessment.md', 'catalogue.md', 'human-turns.json', 'commissions/captured.md', 'commissions/live.md']) room.workshop(name, name);
  room.workshop('raw-performance.md', `corpus/${source}/source.md`);
  room.workshop('source.json', `corpus/${source}/source.json`);
  room.workshop('promptbook.md', `corpus/${source}/promptbook.md`);
  room.repository('experiment-vi.md', DESIGN);
  room.play(source);
  room.produced('editions/M/edition.md', readFileSync(join(RUNS, source, 'M', 'edition.md')), `runs/${source}/M/edition.md`);
  for (const [label, arm] of Object.entries(key) as [string, string][]) {
    const from = arm === 'E1' ? join(RUNS, source, 'E1') : e2Final(source);
    for (const name of ['edition.md', 'edition-record.json', 'editorial-note.md', 'verification.json', 'human-wording.md']) {
      if (existsSync(join(from, name))) room.blind(`editions/${label}/${name}`, readFileSync(join(from, name)), `${rel(from)}/${name} (blind)`, label);
    }
  }
  const l = join(RUNS, source, 'L');
  for (const name of ['edition.md', 'edition-record.json', 'assembly.json', 'verification.json', 'human-wording.md']) {
    if (existsSync(join(l, name))) room.produced(`editions/L/${name}`, readFileSync(join(l, name)), `runs/${source}/L/${name}`);
  }
  const notes = readdirSync(join(l, 'released')).filter(name => name.endsWith('.note.md')).sort()
    .map(name => `## ${name.replace('.note.md', '')}\n\n${readFileSync(join(l, 'released', name), 'utf8').trim()}\n`).join('\n');
  room.produced('editions/L/editorial-notes.md', notes, `runs/${source}/L/released/*.note.md`);
  const opening = frozenReviewerMessage(source);
  log(source, 'review', 'start', room.dir);
  const first = await codex(room.dir, ['--json', '--skip-git-repo-check', '-'], opening, `${source}-review-0`);
  // The Publisher round reveals which blind label is E2, so it enters the room only after the blind assessment.
  const second = reviewerPublisherMessage(source, key, room);
  const then = await codex(room.dir, ['resume', '--json', '--skip-git-repo-check', first.thread!, '-'], second, `${source}-review-publisher`);
  write(join(dir, 'opening-message.md'), opening);
  write(join(dir, 'publisher-round-message.md'), second);
  write(join(dir, 'response.md'), `# Assessment\n\n${first.final ?? ''}\n\n# Publisher round\n\n${then.final ?? ''}\n`);
  write(join(RUNS, source, 'assessment.md'), `# Reviewer assessment · ${source}\n\nThe Reviewer's two answers, verbatim. Blind labels: see [the key](review/blind-key.json), revealed after the session.\n\n## Assessment (blind)\n\n${first.final ?? ''}\n\n## Publisher round (E2·P)\n\n${then.final ?? ''}\n`);
  write(join(dir, 'blind-key.json'), json(key));
  write(join(dir, 'room-manifest.json'), json(roomManifest(room, { role: 'Reviewer', session: first.thread, startedAt: first.startedAt, endedAt: then.endedAt })));
  write(join(dir, 'session.json'), json(sessionRecord([opening, second], [first, then])));
  log(source, 'review', 'done');
}

function frozenReviewerMessage(source: string) {
  return readFileSync(join(REPO, X, 'execution', 'reviewer-opening.md'), 'utf8').replaceAll('{source}', source);
}

function reviewerPublisherMessage(source: string, key: Record<string, string>, room: Room) {
  const label = Object.entries(key).find(([, arm]) => arm === 'E2-final')![0];
  const e2 = join(RUNS, source, 'E2');
  for (const name of ['edition.md', 'edition-record.json', 'editorial-note.md', 'verification.json']) room.produced(`publisher-round/draft/${name}`, readFileSync(join(e2, name)), `runs/${source}/E2/${name}`);
  room.produced('publisher-round/publisher-answers.md', readFileSync(join(e2, 'publisher', 'response.md')), `runs/${source}/E2/publisher/response.md`);
  if (existsSync(join(e2, 'revised', 'response.md'))) room.produced('publisher-round/editor-revision-answer.md', readFileSync(join(e2, 'revised', 'response.md')), `runs/${source}/E2/revised/response.md`);
  return readFileSync(join(REPO, X, 'execution', 'reviewer-publisher-round.md'), 'utf8').replaceAll('{label}', label);
}

function reading() {
  const out = join(REPO, X, 'reading');
  const used = new Set<string>();
  const index: string[] = ['# Owner reading copies', '', 'For each source, four reading copies under labels A–D, in a different order for each source. Read them before any Reviewer assessment and record the felt experience of each reading separately. The key stays outside the repository until your notes are lodged; its SHA-256 is recorded below.', ''];
  const keys: Record<string, Record<string, string>> = {};
  for (const source of Object.keys(ORDER)) {
    let order: string[];
    do {
      order = ['R', 'M', 'E1', 'E2-final'];
      for (let i = order.length - 1; i > 0; i--) { const j = randomInt(i + 1); [order[i], order[j]] = [order[j]!, order[i]!]; }
    } while (used.has(order.join()));
    used.add(order.join());
    const paths: Record<string, string> = {
      R: join(REPO, X, 'corpus', source, 'source.md'), M: join(RUNS, source, 'M', 'edition.md'),
      E1: join(RUNS, source, 'E1', 'edition.md'), 'E2-final': join(e2Final(source), 'edition.md'),
    };
    keys[source] = {};
    order.forEach((arm, i) => {
      const label = 'ABCD'[i]!;
      keys[source]![label] = arm;
      write(join(out, source, `${label}.md`), readFileSync(paths[arm]!));
    });
    write(join(out, source, 'L-optional.md'), readFileSync(join(RUNS, source, 'L', 'edition.md')));
    index.push(`- \`${source}\`: [A](${source}/A.md) · [B](${source}/B.md) · [C](${source}/C.md) · [D](${source}/D.md) · optional live edition [L](${source}/L-optional.md)`);
  }
  const keyText = json(keys);
  write(join(SECRETS, 'reading-key.json'), keyText);
  index.push('', `Key SHA-256 (\`reading-key.json\`, held by the coordinator): \`${sha256(keyText)}\``, '');
  write(join(out, 'README.md'), index.join('\n'));
  log('reading copies written; key at', join(SECRETS, 'reading-key.json'));
}

// ---------------------------------------------------------------- entry

const [command, source] = process.argv.slice(2);
if (command === 'editors') await editors(source!);
else if (command === 'reviewer') await reviewer(source!);
else if (command === 'reading') reading();
else if (command === 'mechanical') mechanical(source!);
else { console.error('usage: coordinator.ts editors|reviewer <source> | reading'); process.exit(2); }
