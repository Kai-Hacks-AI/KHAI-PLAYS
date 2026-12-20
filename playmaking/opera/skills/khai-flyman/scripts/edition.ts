// Mechanical rendering, live assembly and deterministic verification of editions. No editorial judgement.
import type { Message, Source } from './archive.ts';

export type Span = { message: string; span: string };
export type Passage = { n?: number; edition: string; treatment: string; from: Span[]; note?: string };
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

export type Check = { name: string; ok: boolean; detail?: unknown };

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
  const joined = passages.map(passage => passage.edition ?? '').join('\n\n');
  const problems: unknown[] = [];
  for (const passage of passages) {
    if (passage.treatment === 'bridging' && (passage.from ?? []).length) problems.push({ problem: 'bridging-with-source', passage: passage.n });
    for (const span of passage.from ?? []) {
      if (only !== undefined && span.message !== only) problems.push({ problem: 'span-outside-message', message: span.message });
      else if (!messages.get(span.message)?.text.includes(span.span ?? '')) {
        problems.push({ problem: 'span-not-found', message: span.message, span: String(span.span ?? '').slice(0, 80) });
      }
    }
  }
  for (const omission of record.omissions ?? []) {
    if (!messages.get(omission.message)?.text.includes(omission.span ?? '')) {
      problems.push({ problem: 'omission-span-not-found', message: omission.message, span: String(omission.span ?? '').slice(0, 80) });
    }
  }
  return [
    { name: 'reconstruction', ok: joined.trim() === edition.trim() },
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

/**
 * A Human message is kept verbatim only through its attributed spans: every passage that cites it must carry each cited
 * span's wording contiguously, and the cited spans together must cover the whole message exactly.
 */
function attributedWording(record: CapturedRecord, message: Message) {
  const citing = (record.passages ?? []).filter(passage => (passage.from ?? []).some(span => span.message === message.id));
  if (!citing.length) return { cited: false as const };
  const problems: string[] = [];
  const spans: string[] = [];
  for (const passage of citing) {
    for (const span of (passage.from ?? []).filter(entry => entry.message === message.id)) {
      spans.push(span.span);
      if (!message.text.includes(span.span)) problems.push(`span not in ${message.id}`);
      else if (!words(passage.edition).includes(words(span.span))) problems.push(`passage ${passage.n ?? '?'} does not carry the span's wording`);
    }
  }
  let rest = message.text;
  for (const span of [...spans].sort((a, b) => b.length - a.length)) if (span && rest.includes(span)) rest = rest.replace(span, '');
  if (rest.trim()) problems.push(`not covered by attributed spans: ${words(rest).slice(0, 80)}`);
  return { cited: true as const, ok: problems.length === 0, problems, treatments: citing.map(passage => passage.treatment) };
}

// ---------------------------------------------------------------- captured

export function checkCaptured(source: Source, plan: TurnPlan, edition: string, record: CapturedRecord): Check[] {
  const messages = byId(source);
  const order = source.messages.map(message => message.id);
  const checks = passageChecks(record, edition, messages);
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
    const wording = attributedWording(record, message);
    const unattributed = !wording.cited && words(edition).includes(words(message.text));
    let status: string;
    if (wording.cited) status = wording.ok ? 'verbatim' : 'FAIL-attributed-wording-altered-or-partial';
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
      ...(wording.cited ? { treatments: wording.treatments, ...(wording.problems.length ? { problems: wording.problems } : {}) } : {}),
    };
  }
  const humans = source.messages.filter(message => message.role === 'Human').map(message => message.id);
  const unclassified = humans.filter(id => !plan.human.some(turn => turn.message === id));
  if (unclassified.length) failed = true;
  checks.push({ name: 'human-turns', ok: !failed, detail: { turns, ...(unclassified.length ? { unclassified } : {}) } });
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
      performers[entry.message] = [
        ...passageChecks(record, text, messages, entry.message),
        coverage(record, messages, [entry.message]),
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
