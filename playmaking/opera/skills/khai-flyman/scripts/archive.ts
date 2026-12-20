// Derive raw Performance sources from archived records. Reads committed Git blobs only; never writes to the archive.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export type Role = 'Performer' | 'Human';
export type Participant = 'actual' | 'simulated';

export type Message = {
  id: string;
  role: Role;
  phase: string | null;
  text: string;
  archive_lines?: [number, number];
  phase_basis?: string;
  archive_section?: string;
  record_label?: string;
};

export type Source = {
  source: string;
  human: Participant;
  derivedFrom: string;
  derivedFromBlob: string;
  extraction: string;
  messages: Message[];
};

type TranscriptSpec = { format: 'transcript'; afterPerformanceHeading?: string };
type SessionSpec = { format: 'codex-session'; turns: string[] };

export type SourceSpec = (TranscriptSpec | SessionSpec) & {
  id: string;
  extraction: string;
  record: string;
  human: Participant;
  play: string;
  promptbook: string;
};

export type TranscriptConventions = {
  performer: string;
  human: string[];
  cuts: string[];
  afterPerformanceSection: string;
};

export type SourcesConfig = {
  archiveRevision: string;
  fixtureRevision: string;
  fixtures: string;
  transcript: TranscriptConventions;
  sources: SourceSpec[];
};

export type Draft = Omit<Message, 'id'>;

export class Git {
  readonly repo: string;
  readonly revision: string;

  constructor(repo: string, revision: string) {
    this.repo = repo;
    this.revision = revision;
  }

  blobId(path: string): string {
    return execFileSync('git', ['-C', this.repo, 'rev-parse', `${this.revision}:${path}`], { encoding: 'utf8' }).trim();
  }

  read(path: string): Buffer {
    return execFileSync('git', ['-C', this.repo, 'cat-file', 'blob', `${this.revision}:${path}`], { maxBuffer: 1 << 28 });
  }

  text(path: string): string {
    return this.read(path).toString('utf8');
  }
}

export function sha256(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

const otherSeparators = /[\v\f\x1c-\x1e\x85\u2028\u2029]/u;

/** Lines as a universal-newline reader sees them: CRLF and CR become LF; no trailing empty line. */
export function splitLines(text: string): string[] {
  if (otherSeparators.test(text)) {
    throw new Error('The record contains a line separator other than CR or LF; extraction would be ambiguous.');
  }
  const normal = text.replace(/\r\n?/gu, '\n');
  if (normal === '') return [];
  const lines = normal.split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}

export function stripNewlines(text: string): string {
  return text.replace(/^\n+/u, '').replace(/\n+$/u, '');
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

/** Messages of an archival transcript: each starts at a speaker line such as ``Performer · `stamp` · Commentary``. */
export function fromTranscript(source: string, conventions: TranscriptConventions, afterPerformanceHeading?: string): Draft[] {
  const labels = [conventions.performer, ...conventions.human].map(escapeRegExp).join('|');
  const meta = new RegExp(`^(${labels}) · \`([^\`]+)\`(?: · (\\S+))?\\s*$`, 'u');
  const lines = splitLines(source);
  const metas = lines.flatMap((line, index) => (meta.test(line) ? [index] : []));
  let after: number | undefined;
  if (afterPerformanceHeading !== undefined) {
    after = lines.indexOf(afterPerformanceHeading);
    if (after === -1) throw new Error(`The heading "${afterPerformanceHeading}" is not in the record.`);
  }
  return metas.map((start, n) => {
    const match = meta.exec(lines[start]);
    if (!match) throw new Error(`Line ${start + 1} is not a speaker line.`);
    const [, who, , label] = match;
    const end = n + 1 < metas.length ? metas[n + 1] - 2 : lines.length;
    let body = lines.slice(start + 1, end);
    for (const cut of conventions.cuts) {
      const at = body.indexOf(cut);
      if (at !== -1) body = body.slice(0, at);
    }
    const text = stripNewlines(body.join('\n'));
    const role: Role = who === conventions.performer ? 'Performer' : 'Human';
    const message: Draft = { role, phase: null, text, archive_lines: [start + 2, end] };
    if (role === 'Performer') {
      // The archive labels commentary explicitly; an unlabelled reply is the answer.
      message.phase = label === undefined ? 'final_answer' : label.toLowerCase();
      message.phase_basis = label === undefined ? 'unlabelled in the archive' : 'labelled in the archive';
    }
    if (after !== undefined && start > after) message.archive_section = conventions.afterPerformanceSection;
    return message;
  });
}

type Turn = { label: string; input: string; output: { phase: string; text: string }[] };

function sessionTurns(record: string, path: string[]): Turn[] {
  let node: unknown = JSON.parse(record);
  for (const key of path) {
    if (typeof node !== 'object' || node === null || !(key in node)) {
      throw new Error(`The session record has no "${path.join('.')}".`);
    }
    node = (node as Record<string, unknown>)[key];
  }
  if (!Array.isArray(node)) throw new Error(`"${path.join('.')}" is not a list of turns.`);
  return node as Turn[];
}

/** Messages of an exported Codex session: the first input is the Promptbook; each later input is a Human message. */
export function fromSession(record: string, path: string[]): Draft[] {
  return sessionTurns(record, path).flatMap((turn, k) => [
    ...(k > 0 ? [{ role: 'Human' as const, phase: null, text: turn.input, record_label: turn.label }] : []),
    ...turn.output.map(output => ({ role: 'Performer' as const, phase: output.phase, text: output.text, record_label: turn.label })),
  ]);
}

export function sessionPromptbook(record: string, path: string[]): string {
  const first = sessionTurns(record, path)[0];
  if (!first) throw new Error('The session record has no turns.');
  return first.input;
}

/** Fix identifiers and key order: id, role, phase, text, then the provenance fields. */
export function number(drafts: Draft[]): Message[] {
  return drafts.map((draft, index) => {
    const { role, phase, text, ...rest } = draft;
    return { id: `m${String(index + 1).padStart(2, '0')}`, role, phase, text, ...rest };
  });
}

export function renderRaw(source: Source): string {
  const human = `Human (${source.human} participant)`;
  const out = [
    `# Raw Performance · ${source.source}`,
    '',
    'Every visible message of the Performance, in order and verbatim. Each message begins with a',
    'delimiter line giving its identifier, speaker and, for the Performer, the runtime phase.',
    'Cite messages by identifier and quote spans exactly in the edition record.',
    '',
  ];
  for (const message of source.messages) {
    const label = message.role === 'Performer' ? `Performer · ${message.phase}` : human;
    out.push(`----- ${message.id} · ${label} -----`, '', message.text, '');
  }
  return out.join('\n').replace(/\n+$/u, '') + '\n';
}

export function serialize(value: unknown): string {
  return JSON.stringify(value, null, 2) + '\n';
}

export type Prepared = { files: Map<string, Buffer>; manifest: unknown };

type Fixtures = Record<string, { entry: string; files: { path: string; gitBlob: string }[] }>;

/** Everything the corpus holds, as bytes keyed by path relative to the output folder. */
export function prepare(config: SourcesConfig, git: Git): Prepared {
  const fixtures = JSON.parse(git.text(config.fixtures)) as Fixtures;
  const files = new Map<string, Buffer>();
  const sources: Record<string, unknown> = {};
  for (const spec of config.sources) {
    const record = git.text(spec.record);
    const drafts = spec.format === 'transcript'
      ? fromTranscript(record, config.transcript, spec.afterPerformanceHeading)
      : fromSession(record, spec.turns);
    const recordBlob = git.blobId(spec.record);
    const source: Source = {
      source: spec.id, human: spec.human, derivedFrom: spec.record, derivedFromBlob: recordBlob,
      extraction: spec.extraction, messages: number(drafts),
    };
    const json = Buffer.from(serialize(source), 'utf8');
    const raw = Buffer.from(renderRaw(source), 'utf8');
    const promptbook = spec.format === 'transcript'
      ? git.read(spec.promptbook)
      : Buffer.from(sessionPromptbook(record, spec.turns), 'utf8');
    files.set(`${spec.id}/source.json`, json);
    files.set(`${spec.id}/source.md`, raw);
    files.set(`${spec.id}/promptbook.md`, promptbook);
    const play = fixtures[spec.play];
    if (!play) throw new Error(`The fixtures have no Play "${spec.play}".`);
    sources[spec.id] = {
      human: spec.human, record: spec.record, recordBlob, extraction: spec.extraction, messages: source.messages.length,
      sourceJsonSha256: sha256(json), sourceMdSha256: sha256(raw),
      promptbookIssued: `${spec.id}/promptbook.md`, promptbookSha256: sha256(promptbook),
      promptbookReference: spec.promptbook, promptbookReferenceBlob: git.blobId(spec.promptbook),
      play: play.entry, authoredMaterial: play.files.map(file => ({ path: file.path, gitBlob: file.gitBlob })),
    };
  }
  const manifest = { fixtureRevision: config.fixtureRevision, sources };
  files.set('manifest.json', Buffer.from(serialize(manifest), 'utf8'));
  return { files, manifest };
}
