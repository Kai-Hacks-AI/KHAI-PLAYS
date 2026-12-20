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
import { checkCaptured, RECORD_SCHEMA, recordShape, renderHuman, type CapturedRecord, type Check, type TurnPlan } from './edition.ts';
import { bind, delivered, expectedInputs, type Inputs } from './identity.ts';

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
  const normal = (value: string) => value.replace(/\r\n/gu, '\n').trim() + '\n';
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

test('C6: the normalisation is the delivery\'s, not a looser one', () => {
  const work = 'The ferry is due.\n\nLen asks.\n';
  for (const variant of ['The ferry is due.\r\n\r\nLen asks.\r\n', '\n\nThe ferry is due.\n\nLen asks.', 'The ferry is due.\n\nLen asks.  \n\n\n']) {
    assert.equal(delivered(variant), work, JSON.stringify(variant));
  }
  assert.notEqual(delivered('The ferry is due.\n\nLen asked.\n'), work, 'a changed word is a different delivery');
  assert.notEqual(delivered('The ferry is due.\nLen asks.\n'), work, 'a changed line break inside the work is a different delivery');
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
