// The edition record contract, driven from the reference itself: the documented templates and key table are the contract,
// and the verifier must agree with them. Also the shape check, its diagnostics, and verification bound to a delivery.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import type { Source } from './archive.ts';
import { readCaptured, verifyCaptured } from './command.ts';
import { checkCaptured, checkLive, RECORD_SCHEMA, recordShape, renderHuman, type Assembly, type CapturedRecord, type Check, type LiveRecord, type TurnPlan } from './edition.ts';
import { bind, delivered, expectedInputs, identityOf, type Inputs } from './identity.ts';

const source: Source = {
  source: 'sample', human: 'simulated', derivedFrom: 'record', derivedFromBlob: 'blob', extraction: 'transcript',
  messages: [
    { id: 'm01', role: 'Performer', phase: 'commentary', text: 'I will read the Play.' },
    { id: 'm02', role: 'Performer', phase: 'final_answer', text: 'The ferry is due.\n\nYou may speak to the telling.' },
    { id: 'm03', role: 'Human', phase: null, text: '*I wait by the slate.* "Ask her, Len."' },
    { id: 'm04', role: 'Performer', phase: 'final_answer', text: 'Len asks. Iona answers: "Up here."' },
  ],
};
const plan: TurnPlan = { authoredClose: 'm04', human: [{ message: 'm03', class: 'dramatic', position: 'before-close' }], operationalPerformer: [] };
const text = (id: string) => source.messages.find(m => m.id === id)!.text;
const editionOf = (record: CapturedRecord) => (record.passages ?? []).map(p => p.edition).join('\n\n') + '\n';

function identity(): CapturedRecord {
  return {
    passages: source.messages.map(m => ({ edition: m.role === 'Human' ? renderHuman(m.text, 'simulated') : m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }] })),
    extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [],
  };
}
const verify = (record: unknown) => checkCaptured(source, plan, editionOf(record as CapturedRecord), record as CapturedRecord, { humanRendering: true });
const named = (checks: Check[], name: string) => { const found = checks.find(c => c.name === name); assert.ok(found, name); return found; };

// ---------------------------------------------------------------- the reference is the contract

const reference = readFileSync(fileURLToPath(new URL('../references/publication-delivery.md', import.meta.url)), 'utf8');

function section(title: string) {
  const start = reference.indexOf(`\n## ${title}\n`);
  assert.ok(start >= 0, `the reference has a "${title}" section`);
  const rest = reference.slice(start + 1);
  const end = rest.slice(3).search(/\n## /u);
  return end < 0 ? rest : rest.slice(0, end + 3);
}
const schemaSection = () => section('Edition record schema');
const templates = () => [...schemaSection().matchAll(/```json\n([\s\S]*?)\n```/gu)].map(match => JSON.parse(match[1]!) as Record<string, unknown>);

test('C1: the reference states one captured and one live template, and each satisfies the record shape', () => {
  const [captured, live, ...more] = templates();
  assert.ok(captured && live && more.length === 0, 'exactly two templates');
  assert.deepEqual(recordShape(captured, 'captured'), []);
  assert.deepEqual(recordShape(live, 'live'), []);
});

test('C1: the reference\'s key table lists exactly the keys the verifier reads', () => {
  const objects: Record<string, string> = {
    'Captured record': 'captured', 'Live record': 'live', Passage: 'passage', Span: 'span', Extent: 'extent',
    Exclusion: 'exclusion', Omission: 'omission', Flag: 'flag',
  };
  const keys = (cell: string) => [...cell.matchAll(/`([a-zA-Z]+)`/gu)].map(match => match[1]!).sort();
  const table: Record<string, { required: string[]; optional: string[] }> = {};
  for (const line of schemaSection().split('\n')) {
    const cells = line.split('|').map(cell => cell.trim());
    const object = objects[cells[1] ?? ''];
    if (object) table[object] = { required: keys(cells[2]!), optional: keys(cells[3]!) };
  }
  const schema = Object.fromEntries(Object.entries(RECORD_SCHEMA).map(([name, entry]) => [name, { required: [...entry.required].sort(), optional: [...entry.optional].sort() }]));
  assert.deepEqual(table, schema);
});

test('C4: a record built from the reference\'s captured template, filled for a sample source, verifies', () => {
  const [captured] = templates();
  const proto = (captured!.passages as Record<string, unknown>[])[0]!;
  const spanProto = (proto.from as Record<string, unknown>[])[0]!;
  const fill = (key: string, m: Source['messages'][number]): unknown => {
    switch (key) {
      case 'edition': return m.role === 'Human' ? renderHuman(m.text, 'simulated') : m.text;
      case 'treatment': return 'kept';
      case 'from': return [Object.fromEntries(Object.keys(spanProto).map(k => [k, k === 'message' ? m.id : k === 'span' ? m.text : assert.fail(`unknown span key ${k}`)]))];
      case 'labels': case 'speech': return [];
      default: return assert.fail(`unknown passage key ${key}`);
    }
  };
  const record: Record<string, unknown> = {
    passages: source.messages.map(m => Object.fromEntries(Object.keys(proto).map(key => [key, fill(key, m)]))),
    extent: Object.fromEntries(Object.keys(captured!.extent as object).map(key => [key, key === 'decision' ? 'whole record' : []])),
    omissions: [], flags: [],
  };
  const checks = verify(record);
  assert.ok(checks.every(c => c.ok), JSON.stringify(checks));
});

test('C1: the reference\'s live template, filled for a sample message, verifies in a live assembly', () => {
  const [, live] = templates();
  const record = structuredClone(live) as LiveRecord;
  const passage = record.passages![0]!;
  const omission = record.omissions![0]!;
  // A Performer message holding exactly the template's cited and omitted spans; the template's released text is its block.
  const message = { id: record.message!, role: 'Performer' as const, phase: 'final_answer', text: `${passage.from[0]!.span} ${omission.span}` };
  const sample: Source = { ...source, messages: [{ id: 'm03', role: 'Human', phase: null, text: text('m03') }, message] };
  const blocks = [renderHuman(text('m03'), 'simulated'), passage.edition];
  const assembly: Assembly = { source: 'sample', layout: [{ message: 'm03', role: 'Human', block: 0 }, { message: message.id, role: 'Performer', block: 1 }], blocks };
  const checks = checkLive(sample, assembly, blocks.join('\n\n') + '\n', { [message.id]: record });
  assert.ok(checks.every(c => c.ok), JSON.stringify(checks));
});

// ---------------------------------------------------------------- C2: the shape check, first

test('C2: every shape the Experiment VII Editors wrote fails record-shape, naming the path, what was expected and what was found', () => {
  for (const key of ['quote', 'text', 'exact']) {
    const record = identity() as unknown as { passages: { from: Record<string, string>[] }[] };
    record.passages[1]!.from = [{ message: 'm02', [key]: text('m02') }];
    const problems = recordShape(record, 'captured');
    assert.ok(problems.includes(`passages[1].from[0]: expected keys message, span; found keys ${['message', key].sort().join(', ')}`), problems.join('\n'));
  }
  const nested = { ...identity(), omissions: [{ span: { message: 'm01', exact: text('m01') }, kind: 'operational' }] };
  const nestedProblems = recordShape(nested, 'captured');
  assert.ok(nestedProblems.includes('omissions[0]: expected keys message, span, kind (optional: reason); found keys kind, span'), nestedProblems.join('\n'));
  assert.ok(nestedProblems.includes('omissions[0].span: expected a string; found an object with keys exact, message'), nestedProblems.join('\n'));
  const bare = { ...identity(), extent: { decision: 'end at the close', excluded: ['m09'] } };
  assert.ok(recordShape(bare, 'captured').includes('extent.excluded[0]: expected an object with keys message (optional: reason); found the string "m09"'));
  const stringFlag = { ...identity(), flags: ['m03 is excluded'] };
  assert.ok(recordShape(stringFlag, 'captured').includes('flags[0]: expected an object with keys message, span, concern (optional: treatment); found the string "m03 is excluded"'));
});

test('C2: when the shape fails, the dependent checks are not run and reconstruction still is', () => {
  const record = identity() as unknown as { passages: { from: Record<string, string>[] }[] };
  record.passages[1]!.from = [{ message: 'm02', exact: text('m02') }];
  const checks = verify(record);
  assert.equal(named(checks, 'record-shape').ok, false);
  assert.equal(named(checks, 'reconstruction').ok, true);
  for (const name of ['spans', 'extent', 'coverage', 'human-turns']) assert.equal(named(checks, name).notRun, 'record-shape', name);
});

test('C2: malformed records the former checker accepted now fail record-shape', () => {
  const cases: [string, (record: Record<string, unknown>) => void, string][] = [
    ['a flag without a concern', r => { r.flags = [{ message: 'm03', span: text('m03') }]; }, 'flags[0]: expected keys message, span, concern (optional: treatment); found keys message, span'],
    ['an omission without a kind', r => { r.omissions = [{ message: 'm01', span: text('m01') }]; }, 'omissions[0]: expected keys message, span, kind (optional: reason); found keys message, span'],
    ['an omission of an unknown kind', r => { r.omissions = [{ message: 'm01', span: text('m01'), kind: 'setup' }]; }, 'omissions[0].kind: expected "operational" or "editorial"; found the string "setup"'],
    ['a passage without a treatment', r => { delete (r.passages as Record<string, unknown>[])[0]!.treatment; }, 'passages[0]: expected keys edition, treatment, from (optional: n, note, labels, speech); found keys edition, from'],
    ['a passage without from', r => { delete (r.passages as Record<string, unknown>[])[0]!.from; }, 'passages[0]: expected keys edition, treatment, from (optional: n, note, labels, speech); found keys edition, treatment'],
    ['an extent without a decision', r => { r.extent = { excluded: [] }; }, 'extent: expected keys decision (optional: excluded); found keys excluded'],
    ['an unknown key beside span', r => { ((r.passages as Record<string, unknown>[])[0]!.from as Record<string, unknown>[])[0]!.exact = 'x'; }, 'passages[0].from[0]: expected keys message, span; found keys exact, message, span'],
  ];
  for (const [name, change, expected] of cases) {
    const record = identity() as unknown as Record<string, unknown>;
    change(record);
    const problems = recordShape(record, 'captured');
    assert.ok(problems.includes(expected), `${name}:\n${problems.join('\n')}`);
  }
});

test('C2: a conforming record passes record-shape, with every optional key, and the live form needs its message', () => {
  const full = identity();
  full.source = 'sample';
  full.target = 'captured';
  full.passages![0] = { ...full.passages![0]!, n: 1, note: 'opening', labels: [], speech: [] };
  full.omissions = [];
  full.flags = [{ message: 'm03', span: text('m03'), concern: 'none', treatment: 'kept' }];
  full.extent = { decision: 'whole record', excluded: [] };
  assert.deepEqual(recordShape(full, 'captured'), []);
  assert.ok(verify(full).every(c => c.ok));
  const live = { passages: [{ edition: text('m02'), treatment: 'kept', from: [{ message: 'm02', span: text('m02') }] }], omissions: [], flags: [] };
  assert.ok(recordShape(live, 'live').includes('record: expected keys message, passages (optional: omissions, flags, source, target); found keys flags, omissions, passages'));
  assert.deepEqual(recordShape({ ...live, message: 'm02' }, 'live'), []);
});

/** A record holding every key the schema names, each with a conforming value. */
function everyKey(): CapturedRecord {
  const full = identity();
  full.source = 'sample';
  full.target = 'captured';
  full.passages![2] = { ...full.passages![2]!, n: 3, note: 'the Human turn', labels: ['Participant (simulated)'], speech: ['Ask her, Len.'] };
  full.passages!.push({ edition: 'Night falls.', treatment: 'bridging', from: [] });
  full.extent = { decision: 'whole record', excluded: [{ message: 'm05', reason: 'none' }] };
  full.omissions = [{ message: 'm01', span: text('m01'), kind: 'operational', reason: 'set-up' }];
  full.flags = [{ message: 'm03', span: text('m03'), concern: 'none', treatment: 'kept' }];
  return full;
}

/** Every value in a record with the path its problems name, down to list elements. */
function paths(value: unknown, path: string, out: [string, (root: Record<string, unknown>) => [Record<string, unknown> | unknown[], string | number]][] = [], walk: (string | number)[] = []) {
  const at = (key: string | number) => typeof key === 'number' ? `${path}[${key}]` : path === 'record' ? key : `${path}.${key}`;
  const entries: [string | number, unknown][] = Array.isArray(value) ? value.map((v, i) => [i, v]) : Object.entries(value as object);
  for (const [key, child] of entries) {
    const steps = [...walk, key];
    out.push([at(key), root => [steps.slice(0, -1).reduce<any>((node, step) => node[step], root), key]]);
    if (child && typeof child === 'object') paths(child, at(key), out, steps);
  }
  return out;
}

const wrong = (value: unknown) => typeof value === 'string' ? 42 : typeof value === 'number' ? 'one' : 'not this';

test('C2: every documented key of every object is enforced, with its type, in captured and live records', () => {
  const full = everyKey();
  assert.deepEqual(recordShape(full, 'captured'), [], 'the record with every key conforms');
  const live: LiveRecord = { message: 'm03', source: 'sample', target: 'live', passages: [full.passages![2]!], omissions: [], flags: [full.flags![0]!] };
  assert.deepEqual(recordShape(live, 'live'), [], 'its live counterpart conforms');
  const reached = new Set([...paths(full, 'record'), ...paths(live, 'record')].map(([path]) => path.replace(/\[\d+\]$/u, '').split('.').at(-1)!));
  const documented = new Set(Object.values(RECORD_SCHEMA).flatMap(entry => [...entry.required, ...entry.optional]));
  assert.deepEqual([...documented].filter(key => !reached.has(key)), [], 'every documented key is changed at least once');
  for (const [record, target] of [[full, 'captured'], [live, 'live']] as const) {
    const all = paths(record, 'record');
    for (const [path, locate] of all) {
      const changed = structuredClone(record) as unknown as Record<string, unknown>;
      const [parent, key] = locate(changed);
      (parent as any)[key] = wrong((parent as any)[key]);
      const problems = recordShape(changed, target);
      assert.ok(problems.some(p => p.startsWith(`${path}: expected `)), `${target} ${path} = ${JSON.stringify((parent as any)[key])}:\n${problems.join('\n')}`);
    }
  }
});

test('C2: from is empty for a bridging passage and only for it', () => {
  const unsourced = identity();
  unsourced.passages![1]!.from = [];
  assert.ok(recordShape(unsourced, 'captured').includes('passages[1].from: expected at least one span, as the treatment is not bridging; found an empty list'));
  const sourced = identity();
  sourced.passages!.push({ edition: 'Night falls.', treatment: 'bridging', from: [{ message: 'm02', span: 'The ferry is due.' }] });
  assert.ok(recordShape(sourced, 'captured').includes('passages[4].from: expected no spans, as the treatment is bridging; found 1 span'));
  const live = { message: 'm02', passages: [{ edition: text('m02'), treatment: 'kept', from: [] }] };
  assert.ok(recordShape(live, 'live').includes('passages[0].from: expected at least one span, as the treatment is not bridging; found an empty list'));
});

test('C2: malformed speech fails the shape wherever it is declared, including where no Human-turn check would read it', () => {
  for (const speech of ['yes', [42], ['yes', null]] as unknown[]) {
    const performer = identity() as unknown as { passages: Record<string, unknown>[] };
    performer.passages[1]!.speech = speech;
    const checks = verify(performer);
    assert.equal(named(checks, 'record-shape').ok, false, `captured ${JSON.stringify(speech)}`);
    const live = { message: 'm02', passages: [{ edition: text('m02'), treatment: 'kept', from: [{ message: 'm02', span: text('m02') }], speech }] };
    const blocks = [text('m02')];
    const sample: Source = { ...source, messages: [source.messages[1]!] };
    const assembly: Assembly = { source: 'sample', layout: [{ message: 'm02', role: 'Performer', block: 0 }], blocks };
    const performers = named(checkLive(sample, assembly, blocks.join('\n\n') + '\n', { m02: live as unknown as LiveRecord }), 'performer-records');
    assert.equal(performers.ok, false, `live ${JSON.stringify(speech)}`);
    assert.equal(((performers.detail as Record<string, Check[]>).m02!).find(c => c.name === 'record-shape')?.ok, false);
  }
});

// ---------------------------------------------------------------- C3 and C6, through the command

const script = fileURLToPath(new URL('./verify-edition.ts', import.meta.url));

function room(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'khai-flyman-contract-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  writeFileSync(join(dir, 'source.json'), JSON.stringify(source));
  writeFileSync(join(dir, 'turns.json'), JSON.stringify({ sources: { sample: plan } }));
  return dir;
}

function deliver(dir: string, record: unknown, edition = editionOf(record as CapturedRecord)) {
  writeFileSync(join(dir, 'work.md'), edition);
  writeFileSync(join(dir, 'record.json'), JSON.stringify(record, null, 2));
}

function verifyRun(dir: string, rendering = 'permitted') {
  const child = spawnSync(process.execPath, [script, 'captured', '--source', 'source.json', '--turns', 'turns.json', '--edition', 'work.md', '--record', 'record.json', '--human-rendering', rendering], { cwd: dir, encoding: 'utf8' });
  const line = child.stdout.trimEnd().split('\n').at(-1) ?? '';
  return { line, result: JSON.parse(line) as { outcome?: string; diagnostics: { code: string; message: string }[]; detail?: { inputs?: Inputs } } };
}

const expected = (dir: string, rendering: 'permitted' | 'not-permitted' = 'permitted') => expectedInputs({
  source: join(dir, 'source.json'), turns: join(dir, 'turns.json'), edition: join(dir, 'work.md'), record: join(dir, 'record.json'), humanRendering: rendering,
});

test('C3: each diagnostic names the number of problems and the first one, and nothing prints as [object Object]', t => {
  const dir = room(t);
  const empty = identity();
  empty.passages![1]!.from = [{ message: 'm02', span: '' }];
  deliver(dir, empty);
  const spans = verifyRun(dir).result.diagnostics.find(d => d.code === 'SPANS');
  assert.equal(spans?.message, 'spans: 1 problem; first: passages[1].from[0] cites m02 with an empty span');
  const malformed = identity() as unknown as { passages: { from: Record<string, string>[] }[]; omissions: unknown[] };
  malformed.passages[1]!.from = [{ message: 'm02', exact: text('m02') }];
  malformed.omissions = [{ span: { message: 'm01', exact: text('m01') }, kind: 'operational' }];
  deliver(dir, malformed);
  const run = verifyRun(dir);
  assert.equal(run.result.outcome, 'FAIL');
  const shape = run.result.diagnostics.find(d => d.code === 'RECORD_SHAPE');
  assert.match(shape?.message ?? '', /^record-shape: 3 problems; first: passages\[1\]\.from\[0\]: expected keys message, span; found keys exact, message/u);
  assert.match(shape?.message ?? '', /spans, extent, coverage and human-turns were not run/u);
  assert.deepEqual(run.result.diagnostics.map(d => d.code), ['RECORD_SHAPE'], 'checks that did not run raise no diagnostics of their own');
  assert.ok(!run.line.includes('[object Object]'));
});

test('C6: the result names the identity of every input, digested after the stated normalisation', t => {
  const dir = room(t);
  deliver(dir, identity());
  const inputs = verifyRun(dir).result.detail?.inputs;
  const sha = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
  const normal = (value: string) => { const lf = value.replace(/\r\n/gu, '\n'); return lf.endsWith('\n') ? lf : lf + '\n'; };
  assert.deepEqual(inputs && {
    source: inputs.source, turns: inputs.turns, edition: inputs.edition, record: inputs.record, humanRendering: inputs.humanRendering,
  }, {
    source: sha(readFileSync(join(dir, 'source.json'))), turns: sha(readFileSync(join(dir, 'turns.json'))),
    edition: sha(normal(readFileSync(join(dir, 'work.md'), 'utf8'))), record: sha(normal(readFileSync(join(dir, 'record.json'), 'utf8'))),
    humanRendering: 'permitted',
  });
  const scripts = inputs!.verifier.scripts;
  assert.deepEqual(Object.keys(scripts).sort(), ['command.ts', 'edition.ts', 'identity.ts', 'verify-edition.ts']);
  for (const [name, digest] of Object.entries(scripts)) assert.equal(digest, sha(readFileSync(fileURLToPath(new URL(`./${name}`, import.meta.url)))), name);
  assert.deepEqual(inputs!.verifier.dependency, { name: '@kaihacksai/kaal-shares', version: '0.0.1-rc.0' });
  assert.deepEqual(expected(dir), inputs, 'the comparing side computes the same identity from the delivered files');
});

test('C6: only transport is normalised: CRLF line endings and a missing final newline', () => {
  const work = 'The ferry is due.\n\nLen asks.\n';
  for (const variant of [work, 'The ferry is due.\r\n\r\nLen asks.\r\n', 'The ferry is due.\n\nLen asks.', 'The ferry is due.\r\n\r\nLen asks.']) {
    assert.equal(delivered(variant), work, JSON.stringify(variant));
  }
  const different: [string, string][] = [
    ['    The ferry is due.\n\nLen asks.\n', 'leading indentation: a code block, not a paragraph'],
    ['\nThe ferry is due.\n\nLen asks.\n', 'a leading blank line'],
    ['The ferry is due.\n\nLen asks.\n\n', 'a trailing blank line'],
    ['The ferry is due.\n\nLen asks.  \n', 'trailing spaces'],
    ['The ferry is due.\n\n    Len asks.\n', 'an indented paragraph'],
    ['The ferry is due.\nLen asks.\n', 'a changed line break inside the work'],
    ['The ferry is due.\n\nLen asked.\n', 'a changed word'],
  ];
  for (const [variant, why] of different) assert.notEqual(delivered(variant), work, why);
});

test('C6: Markdown that reads differently never binds to the same identity, and does not verify against the same record', t => {
  const dir = room(t);
  const record = identity();
  deliver(dir, record);
  const plain = verifyRun(dir);
  assert.equal(plain.result.outcome, 'PASS');
  for (const variant of ['    ' + editionOf(record), '\n' + editionOf(record), editionOf(record) + '\n']) {
    deliver(dir, record, variant);
    assert.equal(bind([plain.line], expected(dir)).status, 'unbound', JSON.stringify(variant.slice(0, 8)));
    const rerun = verifyRun(dir);
    assert.equal(rerun.result.outcome, 'FAIL', 'the record no longer reconstructs the work');
    assert.ok(rerun.result.diagnostics.some(d => d.code === 'RECONSTRUCTION'));
  }
});

test('C6: the identity reported is that of the bytes verified, even if a file changes after it was read', t => {
  const dir = room(t);
  const draft = identity();
  deliver(dir, draft);
  const files = { source: join(dir, 'source.json'), turns: join(dir, 'turns.json'), edition: join(dir, 'work.md'), record: join(dir, 'record.json') };
  const snapshot = readCaptured(files);
  const draftIdentity = expected(dir);
  // The delivery changes after the verifier read it and before the result is made.
  const changed = identity();
  changed.passages![1] = { edition: 'The ferry is due.', treatment: 'trimmed', from: [{ message: 'm02', span: 'The ferry is due.' }] };
  changed.omissions = [{ message: 'm02', span: 'You may speak to the telling.', kind: 'operational' }];
  deliver(dir, changed);
  const report = verifyCaptured(snapshot, 'permitted');
  assert.equal(report.ok, true, 'the snapshot verified is the draft');
  const inputs = (report.detail as { inputs: Inputs }).inputs;
  assert.deepEqual(inputs, identityOf(snapshot, 'permitted'));
  assert.deepEqual(inputs, draftIdentity, 'the identity is the draft\'s, as verified');
  const line = JSON.stringify({ outcome: 'PASS', detail: report.detail });
  const binding = bind([line], expected(dir));
  assert.equal(binding.status, 'unbound', 'the result never binds to the changed delivery');
  assert.deepEqual(binding.attempts[0]!.differs, ['edition', 'record']);
});

test('C6: verification binds only to the exact delivery: verified-final, not-verified-final, unbound and not-run', t => {
  const dir = room(t);
  const draft = identity();
  deliver(dir, draft);
  const draftRun = verifyRun(dir);
  assert.equal(draftRun.result.outcome, 'PASS');
  assert.equal(bind([draftRun.line], expected(dir)).status, 'verified-final', 'a PASS on exactly the delivered files');

  const changed = identity();
  changed.passages![1] = { edition: 'The ferry is due.', treatment: 'trimmed', from: [{ message: 'm02', span: 'The ferry is due.' }] };
  changed.omissions = [{ message: 'm02', span: 'You may speak to the telling.', kind: 'operational' }];
  deliver(dir, changed);
  const unbound = bind([draftRun.line], expected(dir));
  assert.equal(unbound.status, 'unbound', 'a PASS on an earlier draft does not verify the final delivery');
  assert.deepEqual(unbound.attempts[0]!.differs, ['edition', 'record']);

  const finalRun = verifyRun(dir);
  assert.equal(finalRun.result.outcome, 'PASS');
  assert.equal(bind([draftRun.line, finalRun.line], expected(dir)).status, 'verified-final', 'verified again after the change');

  const broken = identity();
  broken.passages![2] = { ...broken.passages![2]!, edition: renderHuman('I linger.', 'simulated') };
  deliver(dir, broken);
  const brokenRun = verifyRun(dir);
  const failed = bind([draftRun.line, finalRun.line, brokenRun.line], expected(dir));
  assert.deepEqual([failed.status, failed.outcome], ['not-verified-final', 'FAIL']);

  assert.equal(bind([], expected(dir)).status, 'not-run');
  deliver(dir, changed);
  const truncated = bind([finalRun.line.slice(0, 60)], expected(dir));
  assert.equal(truncated.status, 'unbound', 'an identity that cannot be established is never verification');
  assert.equal(truncated.attempts[0]!.identity, 'not-established');
  assert.deepEqual(bind([finalRun.line], expected(dir, 'not-permitted')).attempts[0]!.differs, ['humanRendering']);
});
