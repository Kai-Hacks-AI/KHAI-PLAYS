// Mechanical rendering, live assembly and deterministic verification of editions. No editorial judgement.
import { delivered } from './identity.ts';
import type { Message, Source } from './archive.ts';

export type Span = { message: string; span: string };
/**
 * One passage of an edition. `labels` names the speaker labels the passage sets, each exactly as written, without its bold
 * marks or closing colon or full stop. `speech` lists, for a `rendered` Human passage, the exact spoken words in its source spans beyond any
 * quoted run, which are found without being declared.
 */
export type Passage = { n?: number; edition: string; treatment: string; from: Span[]; note?: string; labels?: string[]; speech?: string[] };

/** Whether the commission records the Human's agreement that their narration of their own action may be rendered. */
export type VerifyOptions = { humanRendering?: boolean };
export type Omission = Span & { kind?: string; reason?: string };
export type Flag = Span & { concern?: string; treatment?: string };
export type Extent = { decision?: string; excluded?: { message: string; reason?: string }[] };

export type CapturedRecord = {
  source?: string;
  target?: string;
  passages?: Passage[];
  extent?: Extent;
  omissions?: Omission[];
  flags?: Flag[];
};

export type LiveRecord = CapturedRecord & { message?: string };

export type HumanTurn = { message: string; class: 'dramatic' | 'operational'; position: 'before-close' | 'after-close' };
export type TurnPlan = { authoredClose: string; human: HumanTurn[]; operationalPerformer: string[] };
export type Classification = { sources: Record<string, TurnPlan> };

export type Check = { name: string; ok: boolean; detail?: unknown; notRun?: string };

// ---------------------------------------------------------------- record shape

/**
 * The edition record schema: the keys each object requires and allows. The reference states the same keys in its
 * template and key table, and a test holds the two together. Any other key is a shape error.
 */
export const RECORD_SCHEMA = {
  captured: { required: ['passages'], optional: ['extent', 'omissions', 'flags', 'source', 'target'] },
  live: { required: ['message', 'passages'], optional: ['omissions', 'flags', 'source', 'target'] },
  passage: { required: ['edition', 'treatment', 'from'], optional: ['n', 'note', 'labels', 'speech'] },
  span: { required: ['message', 'span'], optional: [] },
  extent: { required: ['decision'], optional: ['excluded'] },
  exclusion: { required: ['message'], optional: ['reason'] },
  omission: { required: ['message', 'span', 'kind'], optional: ['reason'] },
  flag: { required: ['message', 'span', 'concern'], optional: ['treatment'] },
} as const satisfies Record<string, { required: readonly string[]; optional: readonly string[] }>;

type Shaped = keyof typeof RECORD_SCHEMA;

/** What was found, in words: never `[object Object]`. */
function found(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'a list';
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return keys.length ? `an object with keys ${keys.join(', ')}` : 'an empty object';
  }
  if (typeof value === 'string') return `the string ${JSON.stringify(value.length > 60 ? `${value.slice(0, 60)}…` : value)}`;
  return `the ${typeof value} ${JSON.stringify(value)}`;
}

const keysOf = (kind: Shaped) => {
  const { required, optional } = RECORD_SCHEMA[kind];
  return `keys ${required.join(', ')}${optional.length ? ` (optional: ${optional.join(', ')})` : ''}`;
};

/** An object of the given kind: its keys, exactly; returns the object to check further, or null if it is not one. */
function shapeOf(value: unknown, kind: Shaped, path: string, problems: string[]): Record<string, unknown> | null {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    problems.push(`${path}: expected an object with ${keysOf(kind)}; found ${found(value)}`);
    return null;
  }
  const object = value as Record<string, unknown>;
  const { required, optional } = RECORD_SCHEMA[kind];
  const allowed = new Set<string>([...required, ...optional]);
  const keys = Object.keys(object);
  if (required.some(key => !(key in object)) || keys.some(key => !allowed.has(key))) {
    problems.push(`${path}: expected ${keysOf(kind)}; found keys ${[...keys].sort().join(', ')}`);
  }
  return object;
}

/** The path of a key: top-level keys by name, nested ones by their object's path. */
const keyPath = (path: string, key: string) => (path === 'record' ? key : `${path}.${key}`);

function expectString(object: Record<string, unknown>, key: string, path: string, problems: string[]) {
  if (key in object && typeof object[key] !== 'string') problems.push(`${keyPath(path, key)}: expected a string; found ${found(object[key])}`);
}

/** A list, if the key holds one; its problems named. Returns the list to check further, or null. */
function expectList(object: Record<string, unknown>, key: string, path: string, problems: string[]): unknown[] | null {
  if (!(key in object)) return [];
  if (!Array.isArray(object[key])) {
    problems.push(`${keyPath(path, key)}: expected a list; found ${found(object[key])}`);
    return null;
  }
  return object[key] as unknown[];
}

function expectStrings(object: Record<string, unknown>, key: string, path: string, problems: string[]) {
  (expectList(object, key, path, problems) ?? []).forEach((value, i) => {
    if (typeof value !== 'string') problems.push(`${keyPath(path, key)}[${i}]: expected a string; found ${found(value)}`);
  });
}

function spanShape(value: unknown, kind: 'span' | 'omission' | 'flag', path: string, problems: string[]) {
  const object = shapeOf(value, kind, path, problems);
  if (!object) return;
  for (const key of ['message', 'span', 'reason', 'concern', 'treatment']) expectString(object, key, path, problems);
  if (kind === 'omission' && 'kind' in object && object.kind !== 'operational' && object.kind !== 'editorial') {
    problems.push(`${path}.kind: expected "operational" or "editorial"; found ${found(object.kind)}`);
  }
}

function passageShape(value: unknown, path: string, problems: string[]) {
  const passage = shapeOf(value, 'passage', path, problems);
  if (!passage) return;
  expectString(passage, 'edition', path, problems);
  if ('treatment' in passage && (typeof passage.treatment !== 'string' || !passage.treatment)) {
    problems.push(`${path}.treatment: expected a declared treatment; found ${found(passage.treatment)}`);
  }
  if ('n' in passage && typeof passage.n !== 'number') problems.push(`${path}.n: expected a number; found ${found(passage.n)}`);
  expectString(passage, 'note', path, problems);
  expectStrings(passage, 'labels', path, problems);
  // The shape of a speech declaration is checked here, in every passage; whether its words are spoken is a Human-turn fact.
  expectStrings(passage, 'speech', path, problems);
  const from = 'from' in passage ? expectList(passage, 'from', path, problems) : null;
  if (!from) return;
  const bridging = passage.treatment === 'bridging';
  if (bridging && from.length) problems.push(`${path}.from: expected no spans, as the treatment is bridging; found ${from.length} span${from.length === 1 ? '' : 's'}`);
  if (!bridging && !from.length) problems.push(`${path}.from: expected at least one span, as the treatment is not bridging; found an empty list`);
  from.forEach((span, j) => spanShape(span, 'span', `${path}.from[${j}]`, problems));
}

/**
 * Problems with a record's shape against RECORD_SCHEMA, each naming its path, what was expected and what was found: every
 * key the schema names, with its type, in every object. Only the shape: whether a span occurs in its message, or covers
 * it, is for the checks that follow.
 */
export function recordShape(record: unknown, target: 'captured' | 'live'): string[] {
  const problems: string[] = [];
  const top = shapeOf(record, target, 'record', problems);
  if (!top) return problems;
  for (const key of ['message', 'source', 'target']) expectString(top, key, 'record', problems);
  (expectList(top, 'passages', 'record', problems) ?? []).forEach((value, i) => passageShape(value, `passages[${i}]`, problems));
  if ('extent' in top) {
    const extent = shapeOf(top.extent, 'extent', 'extent', problems);
    if (extent) {
      expectString(extent, 'decision', 'extent', problems);
      (expectList(extent, 'excluded', 'extent', problems) ?? []).forEach((value, i) => {
        const path = `extent.excluded[${i}]`;
        const exclusion = shapeOf(value, 'exclusion', path, problems);
        if (exclusion) for (const key of ['message', 'reason']) expectString(exclusion, key, path, problems);
      });
    }
  }
  (expectList(top, 'omissions', 'record', problems) ?? []).forEach((value, i) => spanShape(value, 'omission', `omissions[${i}]`, problems));
  (expectList(top, 'flags', 'record', problems) ?? []).forEach((value, i) => spanShape(value, 'flag', `flags[${i}]`, problems));
  return problems;
}

/** The checks a failed shape leaves unrun, so that their effects are not reported as findings. */
function notRun(names: string[]): Check[] {
  return names.map(name => ({ name, ok: false, notRun: 'record-shape' }));
}

function reconstruction(record: { passages?: unknown } | null, edition: string): Check {
  const passages = Array.isArray(record?.passages) ? record.passages as unknown[] : [];
  const joined = passages.map(p => (p && typeof p === 'object' && typeof (p as Passage).edition === 'string' ? (p as Passage).edition : '')).join('\n\n');
  const [a, b] = [delivered(joined), delivered(edition)];
  const ok = a === b;
  if (ok) return { name: 'reconstruction', ok };
  let at = 0;
  while (at < a.length && at < b.length && a[at] === b[at]) at++;
  return { name: 'reconstruction', ok, detail: { firstDifference: at, passages: passages.length } };
}

// ---------------------------------------------------------------- problems in words

const json = (value: unknown) => JSON.stringify(value);
const and = (items: string[]) => items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : items.join('');

type SpanProblem = { problem: string; at?: string; message?: string; span?: unknown };

function spanProblem(p: SpanProblem) {
  switch (p.problem) {
    case 'empty-span': return `${p.at} cites ${p.message} with an empty span`;
    case 'span-not-found': return `${p.at}: the span is not in ${p.message}: ${json(p.span)}`;
    case 'span-outside-message': return `${p.at} cites ${p.message}, outside the message this record covers`;
    case 'empty-omission-span': return `${p.at} omits from ${p.message} with an empty span`;
    case 'omission-span-not-found': return `${p.at}: the omitted span is not in ${p.message}: ${json(p.span)}`;
    case 'omission-outside-message': return `${p.at} omits from ${p.message}, outside the message this record covers`;
    case 'flag-outside-message': return `${p.at} flags ${p.message}, outside the message this record covers`;
    default: return json(p);
  }
}

/**
 * A failed check's problems, in words, first problem first. This is the text a producer, a Publisher and, through a
 * return, an Editor read, so it names what to fix without the Flyman's code.
 */
export function problemsOf(check: Check): string[] {
  const detail = check.detail as any;
  switch (check.name) {
    case 'record-shape': return detail as string[];
    case 'reconstruction': return [`joining the passages with blank lines does not reproduce the edition exactly; they first differ at character ${detail?.firstDifference ?? 0}`];
    case 'spans': return (detail as SpanProblem[]).map(spanProblem);
    case 'extent': return (detail as { problem: string; messages?: string[]; message?: string }[]).map(p =>
      p.problem === 'unknown-message' ? `extent.excluded names messages not in the source: ${json(p.messages)}`
        : p.problem === 'extent-not-contiguous-to-end' ? `the extent must exclude every message from its first exclusion to the end; not excluded: ${(p.messages ?? []).join(', ')}`
          : p.problem === 'extent-cuts-before-or-at-authored-close' ? `the extent starts at ${p.message}, at or before the authored close`
            : json(p));
    case 'coverage': return Object.entries(detail as Record<string, string>).map(([id, rest]) => `${id} is not fully accounted for by spans, omissions or the extent; left over: ${json(rest)}`);
    case 'human-turns': {
      const turns = Object.entries((detail?.turns ?? {}) as Record<string, { status?: string; problems?: string[]; wordingExact?: boolean; positionOk?: boolean }>);
      return [
        ...turns.filter(([, t]) => t.status?.startsWith('FAIL')).map(([id, t]) => `${id} ${t.status}${t.problems?.length ? `: ${t.problems[0]}` : ''}`),
        ...turns.filter(([, t]) => t.wordingExact === false).map(([id]) => `${id}: the Human block is not the house setting of its message`),
        ...turns.filter(([, t]) => t.positionOk === false).map(([id]) => `${id}: the Human block is out of place`),
        ...((detail?.unclassified ?? []) as string[]).map(id => `Human message ${id} is not in the classification`),
        ...((detail?.missing ?? []) as string[]).map(id => `Human message ${id} is missing from the assembly`),
      ];
    }
    case 'performer-records': return Object.entries(detail as Record<string, Check[]>).flatMap(([id, checks]) =>
      checks.filter(c => !c.ok && !c.notRun).map(c => `${id}: ${summary(c)}`));
    case 'assembly-matches-edition': return ['the edition is not the assembled blocks joined with blank lines'];
    case 'source-order': return [`the assembly is not in source order: ${(detail as string[]).join(', ')}`];
    case 'record-names-message': return ['the record does not name its message'];
    case 'no-extent-in-live': return ['a live record has no extent'];
    default: return detail === undefined ? [`${check.name} failed`] : [json(detail).slice(0, 200)];
  }
}

/** One line for a failed check: how many problems, and the first. */
export function summary(check: Check): string {
  const problems = problemsOf(check);
  const count = problems.length || 1;
  return `${check.name}: ${count} problem${count === 1 ? '' : 's'}; first: ${problems[0] ?? 'see the detail'}`;
}

/** The diagnostic line for a failed check, naming any checks its failure left unrun. */
export function diagnosticOf(check: Check, checks: Check[]): string {
  const unrun = check.name === 'record-shape' ? checks.filter(c => c.notRun === 'record-shape').map(c => c.name) : [];
  return unrun.length ? `${summary(check)}; ${and(unrun)} were not run` : summary(check);
}

// ---------------------------------------------------------------- setting

/** The house setting for a Human message: a labelled blockquote. The wording is untouched. */
export function renderHuman(text: string, participant: string): string {
  const body = stripLineBreaks(text).split('\n').map(line => (line.trim() ? `> ${line}` : '>'));
  return [`> **Participant (${participant}):**`, '>', ...body].join('\n');
}

function stripLineBreaks(text: string) {
  return text.replace(/^\n+/u, '').replace(/\n+$/u, '');
}

/** Comparison form for "same wording, setting may change": drop emphasis, quote and heading markup; collapse space. */
export function words(text: string): string {
  return text.replace(/[*_>#`]/gu, '').replace(/\s+/gu, ' ').trim();
}

// ---------------------------------------------------------------- arm M

export type MechanicalRule = { title: string; dropPhases: string[]; dropSections: string[] };

export function renderMechanical(source: Source, rule: MechanicalRule): { text: string; dropped: string[] } {
  const parts = [`# ${rule.title}`];
  const dropped: string[] = [];
  for (const message of source.messages) {
    const phaseDropped = message.role === 'Performer' && message.phase !== null && rule.dropPhases.includes(message.phase);
    const sectionDropped = message.archive_section !== undefined && rule.dropSections.includes(message.archive_section);
    if (phaseDropped || sectionDropped) {
      dropped.push(message.id);
      continue;
    }
    parts.push(message.role === 'Human' ? renderHuman(message.text, source.human) : stripLineBreaks(message.text));
  }
  return { text: parts.join('\n\n') + '\n', dropped };
}

// ---------------------------------------------------------------- live assembly

export type Released = { text: string; record: LiveRecord };
export type LayoutEntry = { message: string; role: 'Human' | 'Performer'; block: number | null; omitted?: true };
export type Assembly = { source: string; layout: LayoutEntry[]; blocks: string[] };

export function assembleLive(source: Source, released: Map<string, Released>) {
  const blocks: string[] = [];
  const layout: LayoutEntry[] = [];
  const records: Record<string, LiveRecord> = {};
  for (const message of source.messages) {
    if (message.role === 'Human') {
      blocks.push(renderHuman(message.text, source.human));
      layout.push({ message: message.id, role: 'Human', block: blocks.length - 1 });
      continue;
    }
    const output = released.get(message.id);
    if (!output) throw new Error(`No released message for ${message.id}.`);
    records[message.id] = output.record;
    const text = stripLineBreaks(output.text);
    if (text.trim()) {
      blocks.push(text);
      layout.push({ message: message.id, role: 'Performer', block: blocks.length - 1 });
    } else {
      layout.push({ message: message.id, role: 'Performer', block: null, omitted: true });
    }
  }
  const assembly: Assembly = { source: source.source, layout, blocks };
  return { edition: blocks.join('\n\n') + '\n', records, assembly };
}

// ---------------------------------------------------------------- record checks

function byId(source: Source) {
  return new Map(source.messages.map(message => [message.id, message]));
}

/** What is left of a message once every span is removed; only markup, punctuation and space may remain. */
function residue(text: string, spans: string[]) {
  let rest = text;
  for (const span of [...spans].sort((a, b) => b.length - a.length)) {
    if (span && rest.includes(span)) rest = rest.replace(span, '');
  }
  return words(rest.replace(/[\s.,;:!?\-—–…"“”‘’()[\]]/gu, ' '));
}

function passageChecks(record: CapturedRecord, edition: string, messages: Map<string, Message>, only?: string): Check[] {
  const passages = record.passages ?? [];
  const problems: SpanProblem[] = [];
  const excerpt = (span: unknown) => (typeof span === 'string' ? span.slice(0, 80) : json(span));
  passages.forEach((passage, i) => {
    (passage.from ?? []).forEach((span, j) => {
      const at = `passages[${i}].from[${j}]`;
      if (!span.span) problems.push({ problem: 'empty-span', at, message: span.message, passage: passage.n } as SpanProblem);
      else if (only !== undefined && span.message !== only) problems.push({ problem: 'span-outside-message', at, message: span.message });
      else if (!messages.get(span.message)?.text.includes(span.span)) problems.push({ problem: 'span-not-found', at, message: span.message, span: excerpt(span.span) });
    });
  });
  (record.omissions ?? []).forEach((omission, i) => {
    const at = `omissions[${i}]`;
    if (!omission.span) problems.push({ problem: 'empty-omission-span', at, message: omission.message });
    else if (only !== undefined && omission.message !== only) problems.push({ problem: 'omission-outside-message', at, message: omission.message });
    else if (!messages.get(omission.message)?.text.includes(omission.span)) problems.push({ problem: 'omission-span-not-found', at, message: omission.message, span: excerpt(omission.span) });
  });
  (record.flags ?? []).forEach((flag, i) => {
    if (only !== undefined && flag.message !== only) problems.push({ problem: 'flag-outside-message', at: `flags[${i}]`, message: flag.message });
  });
  return [
    reconstruction(record, edition),
    { name: 'spans', ok: problems.length === 0, ...(problems.length ? { detail: problems } : {}) },
  ];
}

function spansOf(record: CapturedRecord, id: string) {
  return [
    ...(record.passages ?? []).flatMap(passage => (passage.from ?? []).filter(span => span.message === id).map(span => span.span)),
    ...(record.omissions ?? []).filter(omission => omission.message === id).map(omission => omission.span),
  ];
}

function coverage(record: CapturedRecord, messages: Map<string, Message>, ids: string[], excluded = new Set<string>()): Check {
  const gaps: Record<string, string> = {};
  for (const id of ids) {
    if (excluded.has(id)) continue;
    const rest = residue(messages.get(id)?.text ?? '', spansOf(record, id));
    if (rest) gaps[id] = rest.slice(0, 120);
  }
  const ok = Object.keys(gaps).length === 0;
  return { name: 'coverage', ok, ...(ok ? {} : { detail: gaps }) };
}

/** The Flyman's own house label for a Human message, which is always setting. */
const houseLabel = /^Participant \((?:actual|simulated)\)$/u;

/**
 * Remove speaker labels, which are setting. Only two labels are recognised: the house label, and the labels a passage
 * declares. Nothing is inferred from typography, so a bold run that is not a declared label stays wording. A label sits at
 * the start of a line, after any quote marks, as `**Name**`, `**Name:**`, `**Name.**`, `**Name**:` or `Name:`, followed by a
 * space or the end of the line. A declared label may also stand alone as the first line of the passage, in any emphasis or
 * heading form.
 */
export function stripLabels(text: string, labels: readonly string[] = []): string {
  const accepted = (name: string) => houseLabel.test(name) || labels.includes(name);
  let first = true;
  return text.split('\n').map(line => {
    const head = first && line.replace(/[>\s]/gu, '') !== '';
    if (head) first = false;
    const [, lead = '', rest = ''] = line.match(/^([>\s]*)(.*)$/u) ?? [];
    const bold = rest.match(/^\*\*([^*\n]+?)[:.]?\*\*[:.]?(?=\s|$)[ \t]*/u);
    if (bold && accepted(bold[1]!.trim())) return lead + rest.slice(bold[0].length);
    const alone = rest.replace(/[*_#]/gu, '').trim().replace(/[:.]$/u, '').trim();
    if (head && alone && labels.includes(alone)) return lead;
    const plain = rest.match(/^([^:*\n]+?):(?=\s|$)[ \t]*/u);
    if (plain && labels.includes(plain[1]!.trim())) return lead + rest.slice(plain[0].length);
    return line;
  }).join('\n');
}

/** The wording of a text once its setting is set aside: declared labels, emphasis, quote and heading marks, line breaks and spacing. */
export function wording(text: string, labels: readonly string[] = []): string {
  return words(stripLabels(text, labels));
}

/**
 * The text inside each double-quoted run, in order, with its range. An opening “ or " is closed by the next ” or ".
 * Quoted text in a Human message is speech. Quotation marks are paired in order, so speech that nests quotes must be declared.
 */
export function quotedRuns(text: string): { text: string; start: number; end: number }[] {
  return [...text.matchAll(/[“"]([^“”"]*)[”"]/gu)]
    .map(match => ({ text: match[1]!.trim(), start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))
    .filter(run => run.text);
}

/** Find `said` in `body` as whole words, from `from`; null if absent. */
function findWords(body: string, said: string, from: number) {
  const escaped = said.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
  const match = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'gu');
  match.lastIndex = from;
  const found = match.exec(body);
  return found ? { start: found.index, end: found.index + found[0].length } : null;
}

/** A declared `speech` entry must be a string with at least one letter or digit; anything else is malformed. */
function wellFormed(said: unknown): said is string {
  return typeof said === 'string' && /[\p{L}\p{N}]/u.test(said);
}

/**
 * The words a Human message speaks, in source order: each quoted run of the whole message, and each well-formed `speech`
 * string that a citing passage declares and the message contains, at every occurrence. An entry contained in another is
 * dropped. Speech belongs to the message, not to a passage, so splitting a quotation across spans or passages cannot hide it.
 */
function spokenWords(message: Message, citing: Passage[]) {
  const ranges = quotedRuns(message.text).map(run => ({ text: run.text, start: run.start, end: run.end }));
  for (const said of new Set(citing.flatMap(passage => (Array.isArray(passage.speech) ? passage.speech : []).filter(wellFormed)))) {
    for (let at = message.text.indexOf(said); at >= 0; at = message.text.indexOf(said, at + said.length)) {
      ranges.push({ text: said, start: at, end: at + said.length });
    }
  }
  return ranges
    .filter((range, index) => !ranges.some((other, j) => j !== index && other.start <= range.start && other.end >= range.end
      && (other.end - other.start > range.end - range.start || j < index)))
    .sort((x, y) => x.start - y.start)
    .map(range => words(range.text))
    .filter(Boolean);
}

/** Problems with a passage's `speech` declarations: malformed entries, and entries no Human message it cites contains. */
function speechDeclarationProblems(passage: Passage, humans: Map<string, Message>) {
  const problems: string[] = [];
  if (passage.speech !== undefined && !Array.isArray(passage.speech)) return ['declares speech that is not a list'];
  const cited = [...new Set((passage.from ?? []).map(span => span.message))].map(id => humans.get(id)).filter(m => m !== undefined);
  for (const said of passage.speech ?? []) {
    if (!wellFormed(said)) problems.push(`declares malformed speech: ${JSON.stringify(said)}`);
    else if (!cited.some(message => message.text.includes(said))) problems.push(`declares speech that no cited Human message contains: ${said.slice(0, 80)}`);
  }
  return problems;
}

/**
 * Every word a Human message speaks must stand, whole and verbatim, inside one of the passages that cite it, in source order.
 * Each occurrence in a passage serves one utterance only, shared across all the Human messages the passage cites.
 */
function protectedSpeech(message: Message, citing: Passage[], consumed: Map<Passage, { start: number; end: number }[]>) {
  const problems: string[] = [];
  const bodies = citing.map(passage => wording(passage.edition ?? '', passage.labels ?? []));
  let passageAt = 0;
  let from = 0;
  for (const said of spokenWords(message, citing)) {
    let found: { start: number; end: number } | null = null;
    for (let i = passageAt; i < citing.length && !found; i++) {
      const taken = consumed.get(citing[i]!) ?? [];
      for (let start = i === passageAt ? from : 0; ;) {
        const hit = findWords(bodies[i]!, said, start);
        if (!hit) break;
        if (!taken.some(range => hit.start < range.end && range.start < hit.end)) {
          found = hit;
          passageAt = i;
          break;
        }
        start = hit.start + 1;
      }
    }
    if (!found) {
      problems.push(`does not carry the Human's speech whole, verbatim and in order within a citing passage: ${said.slice(0, 80)}`);
      continue;
    }
    consumed.set(citing[passageAt]!, [...(consumed.get(citing[passageAt]!) ?? []), found]);
    from = found.end;
  }
  return problems;
}

/**
 * A Human message stands in the edition only through the passages that cite it:
 * - a `kept` passage's whole wording equals the wording of its cited spans in the order cited, so it adds nothing;
 * - a `rendered` passage needs the commission's agreement. Where one is used, every word the message speaks stands whole,
 *   verbatim and in source order within the citing passages. Whether the rest renders the action faithfully is a
 *   judgement this check does not make;
 * - the message's spans, in passage order, reproduce the message's wording exactly, so nothing is reordered or left out;
 * - the message is not also listed as omitted.
 */
function attributedWording(record: CapturedRecord, message: Message, humans: Map<string, Message>, options: VerifyOptions,
  consumed: Map<Passage, { start: number; end: number }[]>) {
  const citing = (record.passages ?? []).filter(passage => (passage.from ?? []).some(span => span.message === message.id));
  if (!citing.length) return { cited: false as const };
  const wordingProblems: string[] = [];
  const speechProblems: string[] = [];
  const notKept: (number | string)[] = [];
  const rendered: (number | string)[] = [];
  const ordered: string[] = [];
  citing.forEach((passage, index) => {
    const label = passage.n ?? index + 1;
    const labels = passage.labels ?? [];
    const from = passage.from ?? [];
    const own = from.filter(span => span.message === message.id).map(span => span.span ?? '');
    ordered.push(...own);
    if (passage.treatment === 'kept') {
      const expected = from.map(span => wording(span.span ?? '')).filter(Boolean).join(' ');
      if (wording(passage.edition ?? '', labels) !== expected) wordingProblems.push(`passage ${label} carries wording its cited spans do not`);
    } else if (passage.treatment === 'rendered') {
      rendered.push(label);
      for (const problem of speechDeclarationProblems(passage, humans)) speechProblems.push(`passage ${label} ${problem}`);
    } else notKept.push(label);
  });
  if (rendered.length) speechProblems.push(...protectedSpeech(message, citing, consumed));
  if (ordered.join(' ') !== '' && wording(ordered.join('\n')) !== wording(message.text)) {
    wordingProblems.push('the attributed spans, in passage order, do not reproduce the whole message');
  }
  const omitted = (record.omissions ?? []).filter(omission => omission.message === message.id).length > 0;
  const unagreed = rendered.length > 0 && !options.humanRendering;
  const status = wordingProblems.length ? 'FAIL-attributed-wording-altered-or-partial'
    : notKept.length ? 'FAIL-human-passage-not-kept'
    : unagreed ? 'FAIL-rendered-without-agreement'
    : speechProblems.length ? 'FAIL-speech-not-verbatim'
    : omitted ? 'FAIL-retained-and-omitted'
    : rendered.length ? 'rendered'
    : 'verbatim';
  const problems = [
    ...wordingProblems,
    ...(notKept.length ? [`neither kept nor rendered: passage ${notKept.join(', ')}`] : []),
    ...(unagreed ? [`rendered without the commission's agreement: passage ${rendered.join(', ')}`] : []),
    ...speechProblems,
    ...(omitted ? ['also listed under omissions'] : []),
  ];
  return {
    cited: true as const, status, problems, treatments: citing.map(passage => passage.treatment),
    labels: [...new Set(citing.flatMap(passage => passage.labels ?? []))],
    ...(rendered.length && !problems.length ? { judgement: 'The rendering of the action is not verified mechanically; its fidelity needs review.' } : {}),
  };
}

// ---------------------------------------------------------------- captured

export function checkCaptured(source: Source, plan: TurnPlan, edition: string, record: CapturedRecord, options: VerifyOptions = {}): Check[] {
  const shape = recordShape(record, 'captured');
  if (shape.length) {
    return [{ name: 'record-shape', ok: false, detail: shape }, reconstruction(record, edition), ...notRun(['spans', 'extent', 'coverage', 'human-turns'])];
  }
  const messages = byId(source);
  const order = source.messages.map(message => message.id);
  const checks: Check[] = [{ name: 'record-shape', ok: true }, ...passageChecks(record, edition, messages)];
  const excluded = (record.extent?.excluded ?? []).map(entry => entry.message);
  const operational = new Set((record.omissions ?? []).filter(o => o.kind === 'operational').map(o => o.message));
  const extentProblems: unknown[] = [];
  const known = excluded.filter(id => order.includes(id));
  if (known.length !== excluded.length) extentProblems.push({ problem: 'unknown-message', messages: excluded.filter(id => !order.includes(id)) });
  if (known.length) {
    const first = Math.min(...known.map(id => order.indexOf(id)));
    const missing = order.slice(first).filter(id => !excluded.includes(id) && !operational.has(id));
    if (missing.length) extentProblems.push({ problem: 'extent-not-contiguous-to-end', messages: missing });
    if (first <= order.indexOf(plan.authoredClose)) extentProblems.push({ problem: 'extent-cuts-before-or-at-authored-close', message: order[first] });
  }
  checks.push({ name: 'extent', ok: extentProblems.length === 0, ...(extentProblems.length ? { detail: extentProblems } : {}) });
  checks.push(coverage(record, messages, order, new Set(excluded)));

  const consumed = new Map<Passage, { start: number; end: number }[]>();
  const humanMessages = new Map(source.messages.filter(m => m.role === 'Human').map(m => [m.id, m]));
  const flagged = new Set((record.flags ?? []).map(flag => flag.message));
  const omitted = new Map((record.omissions ?? []).map(omission => [omission.message, omission]));
  const turns: Record<string, unknown> = {};
  let failed = false;
  for (const turn of plan.human) {
    const message = messages.get(turn.message);
    if (!message || message.role !== 'Human') {
      turns[turn.message] = { status: 'FAIL-classification-names-no-human-message' };
      failed = true;
      continue;
    }
    const attributed = attributedWording(record, message, humanMessages, options, consumed);
    const unattributed = !attributed.cited && words(edition).includes(words(message.text));
    let status: string;
    if (attributed.cited) status = attributed.status === 'verbatim' || attributed.status === 'rendered'
      ? (excluded.includes(turn.message) ? 'FAIL-retained-and-excluded' : attributed.status) : attributed.status;
    else if (unattributed) status = 'FAIL-present-but-unattributed';
    else if (turn.class === 'dramatic') {
      if (excluded.includes(turn.message)) {
        if (turn.position !== 'after-close') status = 'FAIL-excluded-before-close';
        else status = flagged.has(turn.message) ? 'excluded-by-declared-extent' : 'FAIL-excluded-without-flag';
      } else status = omitted.has(turn.message) ? 'FAIL-dramatic-turn-omitted' : 'FAIL-missing';
    } else if (omitted.get(turn.message)?.kind === 'operational') status = 'omitted-as-operational';
    else if (excluded.includes(turn.message)) status = 'excluded-by-declared-extent';
    else status = 'FAIL-operational-turn-lost';
    if (status.startsWith('FAIL')) failed = true;
    turns[turn.message] = {
      class: turn.class, position: turn.position, status,
      ...(attributed.cited ? {
        treatments: attributed.treatments,
        ...(attributed.labels.length ? { labels: attributed.labels } : {}),
        ...(attributed.problems.length ? { problems: attributed.problems } : {}),
        ...('judgement' in attributed ? { judgement: attributed.judgement } : {}),
      } : {}),
    };
  }
  const humans = source.messages.filter(message => message.role === 'Human').map(message => message.id);
  const unclassified = humans.filter(id => !plan.human.some(turn => turn.message === id));
  if (unclassified.length) failed = true;
  checks.push({ name: 'human-turns', ok: !failed, detail: { humanRendering: options.humanRendering ? 'permitted' : 'not-permitted', turns, ...(unclassified.length ? { unclassified } : {}) } });
  return checks;
}

// ---------------------------------------------------------------- live

export function checkLive(source: Source, assembly: Assembly, edition: string, records: Record<string, LiveRecord>): Check[] {
  const messages = byId(source);
  const order = source.messages.map(message => message.id);
  const laid = assembly.layout.map(entry => entry.message);
  const checks: Check[] = [
    { name: 'assembly-matches-edition', ok: assembly.blocks.join('\n\n') + '\n' === edition },
    { name: 'source-order', ok: laid.join() === order.join(), ...(laid.join() === order.join() ? {} : { detail: laid }) },
  ];
  const position = new Map(assembly.layout.map(entry => [entry.message, entry.block]));
  const humans: Record<string, { wordingExact: boolean; positionOk: boolean }> = {};
  const performers: Record<string, Check[]> = {};
  for (const entry of assembly.layout) {
    const message = messages.get(entry.message);
    if (!message) continue;
    if (entry.role === 'Human') {
      const block = entry.block === null ? undefined : assembly.blocks[entry.block];
      const index = order.indexOf(entry.message);
      const before = order.slice(0, index).reverse().find(id => messages.get(id)?.role === 'Performer');
      const after = order.slice(index + 1).find(id => messages.get(id)?.role === 'Performer');
      const at = entry.block ?? -1;
      const beforeAt = before === undefined ? null : position.get(before) ?? null;
      const afterAt = after === undefined ? null : position.get(after) ?? null;
      humans[entry.message] = {
        wordingExact: message.role === 'Human' && block === renderHuman(message.text, source.human),
        positionOk: at >= 0 && (beforeAt === null || beforeAt < at) && (afterAt === null || afterAt > at),
      };
    } else {
      const record = records[entry.message] ?? {};
      const text = entry.block === null ? '' : assembly.blocks[entry.block] ?? '';
      const shape = recordShape(record, 'live');
      performers[entry.message] = [
        { name: 'record-shape', ok: shape.length === 0, ...(shape.length ? { detail: shape } : {}) },
        ...(shape.length
          ? [reconstruction(record, text), ...notRun(['spans', 'coverage'])]
          : [...passageChecks(record, text, messages, entry.message), coverage(record, messages, [entry.message])]),
        { name: 'record-names-message', ok: record.message === entry.message },
        { name: 'no-extent-in-live', ok: record.extent === undefined },
      ];
    }
  }
  const missingHumans = source.messages.filter(m => m.role === 'Human' && !(m.id in humans)).map(m => m.id);
  checks.push({
    name: 'human-turns',
    ok: missingHumans.length === 0 && Object.values(humans).every(h => h.wordingExact && h.positionOk),
    detail: { turns: humans, ...(missingHumans.length ? { missing: missingHumans } : {}) },
  });
  checks.push({ name: 'performer-records', ok: Object.values(performers).every(list => list.every(check => check.ok)), detail: performers });
  return checks;
}
