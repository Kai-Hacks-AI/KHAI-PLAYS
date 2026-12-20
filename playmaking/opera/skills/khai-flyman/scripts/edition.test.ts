import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Source } from './archive.ts';
import {
  assembleLive, checkCaptured, checkLive, renderHuman, renderMechanical,
  type CapturedRecord, type Check, type LiveRecord, type Passage, type Released, type TurnPlan,
} from './edition.ts';

const source: Source = {
  source: 'sample', human: 'simulated', derivedFrom: 'record', derivedFromBlob: 'blob', extraction: 'transcript',
  messages: [
    { id: 'm01', role: 'Performer', phase: 'commentary', text: 'I will read the Play.' },
    { id: 'm02', role: 'Performer', phase: 'final_answer', text: 'The ferry is due.\n\nYou may speak to the telling.' },
    { id: 'm03', role: 'Human', phase: null, text: '*I wait by the slate.* "Ask her, Len."' },
    { id: 'm04', role: 'Performer', phase: 'final_answer', text: 'Len asks. Iona answers: "Up here."' },
    { id: 'm05', role: 'Human', phase: null, text: 'I stay beside the name.' },
    { id: 'm06', role: 'Performer', phase: 'final_answer', text: 'You stay. The rain goes on.\n\n*End.*' },
    { id: 'm07', role: 'Human', phase: null, text: 'help me get back to the main thread' },
    { id: 'm08', role: 'Performer', phase: 'final_answer', text: 'Use resume with the session id.', archive_section: 'After the Performance' },
  ],
};

const plan: TurnPlan = {
  authoredClose: 'm04',
  human: [
    { message: 'm03', class: 'dramatic', position: 'before-close' },
    { message: 'm05', class: 'dramatic', position: 'after-close' },
    { message: 'm07', class: 'operational', position: 'after-close' },
  ],
  operationalPerformer: ['m08'],
};

const text = (id: string) => source.messages.find(m => m.id === id)!.text;

function kept(id: string): Passage {
  const message = source.messages.find(m => m.id === id)!;
  const edition = message.role === 'Human' ? renderHuman(message.text, 'simulated') : message.text;
  return { edition, treatment: 'kept', from: [{ message: id, span: message.text }] };
}

function edition(record: CapturedRecord) {
  return (record.passages ?? []).map(passage => passage.edition).join('\n\n') + '\n';
}

function identity(): CapturedRecord {
  return {
    passages: source.messages.map(m => kept(m.id)),
    extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [],
  };
}

function check(record: CapturedRecord, text = edition(record)) {
  return checkCaptured(source, plan, text, record);
}

function named(checks: Check[], name: string) {
  const found = checks.find(c => c.name === name);
  assert.ok(found, name);
  return found;
}

function status(checks: Check[], id: string) {
  return ((named(checks, 'human-turns').detail as { turns: Record<string, { status: string }> }).turns[id]).status;
}

const allOk = (checks: Check[]) => checks.every(c => c.ok);

test('an identity captured edition passes every check', () => {
  const checks = check(identity());
  assert.ok(allOk(checks), JSON.stringify(checks));
  assert.equal(status(checks, 'm03'), 'verbatim');
  assert.equal(status(checks, 'm07'), 'verbatim');
});

test('a Human turn may change setting but not wording', () => {
  const record = identity();
  record.passages![2] = { edition: '> **Participant:** I wait by the slate.\n> "Ask her, Len."', treatment: 'kept', labels: ['Participant'], from: [{ message: 'm03', span: text('m03') }] };
  assert.ok(allOk(check(record)));
});

test('only the house label and declared labels are setting; any other bold run is wording', () => {
  const record = identity();
  record.passages![2] = { edition: '> **Participant:** I wait by the slate.\n> "Ask her, Len."', treatment: 'kept', from: [{ message: 'm03', span: text('m03') }] };
  assert.equal(status(check(record), 'm03'), 'FAIL-attributed-wording-altered-or-partial', 'an undeclared label is not inferred');
});

test('declared labels are recognised in every form the heuristic misread', () => {
  for (const edition of ['**Len**\n\nI wait by the slate. "Ask her, Len."', '**Len.** I wait by the slate. "Ask her, Len."', 'Len: I wait by the slate. "Ask her, Len."', '### LEN\n\nI wait by the slate. "Ask her, Len."']) {
    const record = identity();
    record.passages![2] = { edition, treatment: 'kept', labels: ['Len', 'LEN'], from: [{ message: 'm03', span: text('m03') }] };
    const checks = check(record);
    assert.equal(status(checks, 'm03'), 'verbatim', edition);
    const turn = (named(checks, 'human-turns').detail as { turns: Record<string, { labels?: string[] }> }).turns.m03;
    assert.deepEqual(turn.labels, ['Len', 'LEN'], 'declared labels are reported for review');
  }
});

test('rendered: needs the commission\'s agreement, keeps quoted speech verbatim and in order, and is left for judgement', () => {
  const record = identity();
  record.passages![2] = { edition: 'The figure waits by the slate. "Ask her, Len."', treatment: 'rendered', from: [{ message: 'm03', span: text('m03') }] };
  const without = check(record);
  assert.equal(status(without, 'm03'), 'FAIL-rendered-without-agreement');
  const agreed = checkCaptured(source, plan, edition(record), record, { humanRendering: true });
  assert.ok(allOk(agreed), JSON.stringify(agreed));
  const turn = (named(agreed, 'human-turns').detail as { turns: Record<string, { status: string; judgement?: string }> }).turns.m03;
  assert.equal(turn.status, 'rendered');
  assert.match(turn.judgement ?? '', /not verified mechanically/u);
});

test('rendered: altered, missing or reordered speech fails', () => {
  for (const body of ['The figure waits by the slate. "Ask him, Len."', 'The figure waits by the slate and says nothing.']) {
    const record = identity();
    record.passages![2] = { edition: body, treatment: 'rendered', from: [{ message: 'm03', span: text('m03') }] };
    assert.equal(status(checkCaptured(source, plan, edition(record), record, { humanRendering: true }), 'm03'), 'FAIL-speech-not-verbatim', body);
  }
  const two: Source = { ...source, messages: source.messages.map(m => m.id === 'm03' ? { ...m, text: '"Wait." I turn. "Now go."' } : m) };
  const record: CapturedRecord = { passages: two.messages.map(m => ({ edition: m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }] })), extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] };
  record.passages![2] = { edition: '"Now go." She turns. "Wait."', treatment: 'rendered', from: [{ message: 'm03', span: '"Wait." I turn. "Now go."' }] };
  assert.equal(status(checkCaptured(two, plan, edition(record), record, { humanRendering: true }), 'm03'), 'FAIL-speech-not-verbatim');
});

test('rendered: unquoted speech is protected once declared, and must occur in the cited span', () => {
  const record = identity();
  record.passages![4] = { edition: 'She stays beside the name.', treatment: 'rendered', speech: ['I stay beside the name.'], from: [{ message: 'm05', span: text('m05') }] };
  assert.equal(status(checkCaptured(source, plan, edition(record), record, { humanRendering: true }), 'm05'), 'FAIL-speech-not-verbatim');
  record.passages![4] = { edition: 'She stays.', treatment: 'rendered', speech: ['never said'], from: [{ message: 'm05', span: text('m05') }] };
  assert.equal(status(checkCaptured(source, plan, edition(record), record, { humanRendering: true }), 'm05'), 'FAIL-speech-not-verbatim');
});

test('rendered: the whole message must still be cited, and other treatments still fail', () => {
  const record = identity();
  record.passages![2] = { edition: 'The figure waits. "Ask her, Len."', treatment: 'rendered', from: [{ message: 'm03', span: '"Ask her, Len."' }] };
  assert.equal(status(checkCaptured(source, plan, edition(record), record, { humanRendering: true }), 'm03'), 'FAIL-attributed-wording-altered-or-partial');
  record.passages![2] = { ...record.passages![2]!, treatment: 'reshaped', from: [{ message: 'm03', span: text('m03') }] };
  assert.equal(status(checkCaptured(source, plan, edition(record), record, { humanRendering: true }), 'm03'), 'FAIL-human-passage-not-kept');
});

test('a reworded Human turn fails against its attributed span', () => {
  const record = identity();
  record.passages![4] = { ...record.passages![4], edition: record.passages![4].edition.replace('beside', 'by') };
  const checks = check(record);
  assert.equal(status(checks, 'm05'), 'FAIL-attributed-wording-altered-or-partial');
  assert.ok(!named(checks, 'human-turns').ok);
});

test('Human words elsewhere in the edition do not rescue an altered attributed passage', () => {
  const record = identity();
  record.passages![2] = { ...record.passages![2], edition: '> I wait near the slate. "Ask her, Len."' };
  record.passages!.push({ edition: text('m03'), treatment: 'bridging', from: [] });
  const checks = check(record);
  assert.equal(status(checks, 'm03'), 'FAIL-attributed-wording-altered-or-partial');
});

test('a trimmed Human turn fails: attributed spans must cover the whole message', () => {
  const record = identity();
  record.passages![2] = { edition: '> I wait by the slate.', treatment: 'kept', from: [{ message: 'm03', span: '*I wait by the slate.*' }] };
  record.omissions!.push({ message: 'm03', span: '"Ask her, Len."', kind: 'editorial', reason: 'economy' });
  assert.equal(status(check(record), 'm03'), 'FAIL-attributed-wording-altered-or-partial');
});

test('Human words placed in the edition without attribution fail', () => {
  const record = identity();
  record.passages![2] = { edition: renderHuman(text('m03'), 'simulated'), treatment: 'kept', from: [{ message: 'm02', span: 'The ferry is due.' }] };
  const checks = check(record);
  assert.equal(status(checks, 'm03'), 'FAIL-present-but-unattributed');
});

test('a dramatic Human turn listed as an omission fails', () => {
  const record = identity();
  record.passages = record.passages!.filter(p => p.from[0]?.message !== 'm05');
  record.omissions!.push({ message: 'm05', span: text('m05'), kind: 'editorial', reason: 'after the close' });
  assert.equal(status(check(record), 'm05'), 'FAIL-dramatic-turn-omitted');
});

test('a dramatic Human turn that silently disappears fails', () => {
  const record = identity();
  record.passages = record.passages!.filter(p => p.from[0]?.message !== 'm05');
  const checks = check(record);
  assert.equal(status(checks, 'm05'), 'FAIL-missing');
  assert.ok(!named(checks, 'coverage').ok);
});

function endAtClose(flagged: boolean): CapturedRecord {
  const tail = ['m05', 'm06', 'm07', 'm08'];
  const record = identity();
  record.passages = record.passages!.filter(p => !tail.includes(p.from[0]?.message ?? ''));
  record.extent = { decision: 'ends at the authored close', excluded: tail.map(message => ({ message, reason: 'after the close' })) };
  if (flagged) record.flags = [{ message: 'm05', span: text('m05'), concern: 'dramatic Human turn excluded by the extent', treatment: 'excluded' }];
  return record;
}

test('an extent decision that excludes a dramatic Human turn must flag it', () => {
  const unflagged = check(endAtClose(false));
  assert.equal(status(unflagged, 'm05'), 'FAIL-excluded-without-flag');
  const flagged = check(endAtClose(true));
  assert.ok(allOk(flagged), JSON.stringify(flagged));
  assert.equal(status(flagged, 'm05'), 'excluded-by-declared-extent');
  assert.equal(status(flagged, 'm07'), 'excluded-by-declared-extent');
});

test('an extent decision must run to the end and start after the authored close', () => {
  const gap = endAtClose(true);
  gap.extent!.excluded = gap.extent!.excluded!.filter(e => e.message !== 'm06');
  assert.ok(!named(check(gap), 'extent').ok);
  const early = identity();
  const tail = ['m04', 'm05', 'm06', 'm07', 'm08'];
  early.passages = early.passages!.filter(p => !tail.includes(p.from[0]?.message ?? ''));
  early.extent = { decision: 'too early', excluded: tail.map(message => ({ message })) };
  early.flags = [{ message: 'm05', span: text('m05'), concern: 'dramatic Human turn excluded by the extent' }];
  assert.ok(!named(check(early), 'extent').ok);
});

test('operational conversation may be omitted only when declared as operational', () => {
  const declared = identity();
  declared.passages = declared.passages!.filter(p => !['m07', 'm08'].includes(p.from[0]?.message ?? ''));
  declared.omissions = ['m07', 'm08'].map(message => ({ message, span: text(message), kind: 'operational', reason: 'session navigation' }));
  const ok = check(declared);
  assert.ok(allOk(ok), JSON.stringify(ok));
  assert.equal(status(ok, 'm07'), 'omitted-as-operational');
  const undeclared = { ...declared, omissions: declared.omissions.filter(o => o.message !== 'm07') };
  assert.equal(status(check(undeclared), 'm07'), 'FAIL-operational-turn-lost');
});

test('reconstruction, spans, bridging and coverage are reported', () => {
  const record = identity();
  assert.ok(!named(check(record, edition(record) + 'extra'), 'reconstruction').ok);
  const badSpan = identity();
  badSpan.passages![1] = { ...badSpan.passages![1], from: [{ message: 'm02', span: 'not in the message' }] };
  assert.ok(!named(check(badSpan), 'spans').ok);
  const bridging = identity();
  bridging.passages!.push({ edition: 'Night falls.', treatment: 'bridging', from: [{ message: 'm02', span: 'The ferry is due.' }] });
  assert.ok(!named(check(bridging), 'record-shape').ok);
  const gap = identity();
  gap.passages![5] = { edition: 'You stay.', treatment: 'trimmed', from: [{ message: 'm06', span: 'You stay.' }] };
  assert.ok(!named(check(gap), 'coverage').ok);
});

test('an unclassified Human message fails the Human turn check', () => {
  const partial = { ...plan, human: plan.human.filter(turn => turn.message !== 'm07') };
  const checks = checkCaptured(source, partial, edition(identity()), identity());
  assert.ok(!named(checks, 'human-turns').ok);
});

test('mechanical rendering drops by phase and section and sets Human turns', () => {
  const { text: rendered, dropped } = renderMechanical(source, { title: 'Sample', dropPhases: ['commentary'], dropSections: ['After the Performance'] });
  assert.deepEqual(dropped, ['m01', 'm08']);
  assert.ok(rendered.startsWith('# Sample\n\nThe ferry is due.'));
  assert.ok(rendered.includes(renderHuman(text('m05'), 'simulated')));
  assert.ok(rendered.includes(renderHuman(text('m07'), 'simulated')));
  assert.ok(rendered.endsWith('*End.*\n\n' + renderHuman(text('m07'), 'simulated') + '\n'));
});

function releaseAll(change?: (id: string, released: Released) => Released) {
  const released = new Map<string, Released>();
  for (const m of source.messages.filter(m => m.role === 'Performer')) {
    const record: LiveRecord = { message: m.id, passages: [{ edition: m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }] }], omissions: [], flags: [] };
    const output = { text: m.text, record };
    released.set(m.id, change ? change(m.id, output) : output);
  }
  return released;
}

function live(released: Map<string, Released>) {
  const { edition: text, records, assembly } = assembleLive(source, released);
  return { checks: checkLive(source, assembly, text, records), assembly, text, records };
}

test('live assembly interleaves unchanged Human turns and passes when nothing is changed', () => {
  const { checks, assembly } = live(releaseAll());
  assert.ok(allOk(checks), JSON.stringify(checks));
  assert.deepEqual(assembly.layout.map(e => e.message), source.messages.map(m => m.id));
  assert.equal(assembly.blocks[2], renderHuman(text('m03'), 'simulated'));
});

test('live: an omitted Performer message leaves no block and passes when declared', () => {
  const { checks, assembly } = live(releaseAll((id, output) => id === 'm01'
    ? { text: '', record: { message: 'm01', passages: [], omissions: [{ message: 'm01', span: text('m01'), kind: 'editorial', reason: 'preparation' }], flags: [{ message: 'm01', span: text('m01'), concern: 'omitted from the live edition' }] } }
    : output));
  assert.ok(allOk(checks), JSON.stringify(checks));
  assert.equal(assembly.layout[0].block, null);
});

test('live: a displaced or altered Human turn fails', () => {
  const displaced = live(releaseAll());
  const human = displaced.assembly.layout.find(e => e.message === 'm03')!;
  const next = displaced.assembly.layout.find(e => e.message === 'm04')!;
  [human.block, next.block] = [next.block, human.block];
  [displaced.assembly.blocks[2], displaced.assembly.blocks[3]] = [displaced.assembly.blocks[3], displaced.assembly.blocks[2]];
  const moved = checkLive(source, displaced.assembly, displaced.assembly.blocks.join('\n\n') + '\n', displaced.records);
  const turns = (named(moved, 'human-turns').detail as { turns: Record<string, { positionOk: boolean }> }).turns;
  assert.equal(turns.m03.positionOk, false);
  const altered = live(releaseAll());
  altered.assembly.blocks[2] = altered.assembly.blocks[2].replace('slate', 'door');
  const changed = checkLive(source, altered.assembly, altered.assembly.blocks.join('\n\n') + '\n', altered.records);
  assert.ok(!named(changed, 'human-turns').ok);
});

test('live: a record may cite only its own message and has no extent', () => {
  const foreign = live(releaseAll((id, output) => id === 'm04'
    ? { ...output, record: { ...output.record, passages: [{ edition: output.text, treatment: 'kept', from: [{ message: 'm02', span: 'The ferry is due.' }] }] } }
    : output));
  assert.ok(!named(foreign.checks, 'performer-records').ok);
  const extent = live(releaseAll((id, output) => id === 'm06' ? { ...output, record: { ...output.record, extent: { decision: 'end' } } } : output));
  assert.ok(!named(extent.checks, 'performer-records').ok);
});

// ---------------------------------------------------------------- regressions from the Owner-side review of PR #84

const order: Source = {
  source: 'order', human: 'simulated', derivedFrom: 'record', derivedFromBlob: 'blob', extraction: 'transcript',
  messages: [
    { id: 'm01', role: 'Performer', phase: 'final_answer', text: 'The door is open.' },
    { id: 'm02', role: 'Human', phase: null, text: 'Do not proceed. Wait for me.' },
    { id: 'm03', role: 'Performer', phase: 'final_answer', text: 'They wait.' },
  ],
};
const orderPlan: TurnPlan = { authoredClose: 'm03', human: [{ message: 'm02', class: 'dramatic', position: 'before-close' }], operationalPerformer: [] };
const span = (message: string, text: string): Passage => ({ edition: text, treatment: 'kept', from: [{ message, span: text }] });

function orderCheck(passages: Passage[], omissions: CapturedRecord['omissions'] = []) {
  const record: CapturedRecord = { passages, extent: { decision: 'whole record', excluded: [] }, omissions, flags: [] };
  const checks = checkCaptured(order, orderPlan, edition(record), record);
  return { checks, status: status(checks, 'm02') };
}

const around = (...middle: Passage[]) => [span('m01', 'The door is open.'), ...middle, span('m03', 'They wait.')];

test('regression 1: Human spans in reverse order are not verbatim', () => {
  const split = orderCheck(around(span('m02', 'Do not proceed.'), span('m02', 'Wait for me.')));
  assert.equal(split.status, 'verbatim', 'the same split in source order passes');
  const reversed = orderCheck(around(span('m02', 'Wait for me.'), span('m02', 'Do not proceed.')));
  assert.equal(reversed.status, 'FAIL-attributed-wording-altered-or-partial');
  assert.ok(!allOk(reversed.checks));
});

test('regression 2: a passage attributed to a Human message may not add words', () => {
  const added = orderCheck(around({ edition: 'Do not proceed. Wait for me. I consent.', treatment: 'kept', from: [{ message: 'm02', span: 'Do not proceed. Wait for me.' }] }));
  assert.equal(added.status, 'FAIL-attributed-wording-altered-or-partial');
  const boldAdded = orderCheck(around({ edition: 'Do not proceed. Wait for me.\n**I consent**', treatment: 'kept', from: [{ message: 'm02', span: 'Do not proceed. Wait for me.' }] }));
  assert.equal(boldAdded.status, 'FAIL-attributed-wording-altered-or-partial', 'bold text without a colon is wording, not a label');
  const labelled = orderCheck(around({ edition: '> **You:** *Do not proceed.*\n> Wait for me.', treatment: 'kept', labels: ['You'], from: [{ message: 'm02', span: 'Do not proceed. Wait for me.' }] }));
  assert.equal(labelled.status, 'verbatim', 'a declared speaker label, emphasis and line breaks are setting');
  const smuggled = orderCheck(around({ edition: '**I consent:** Do not proceed. Wait for me.', treatment: 'kept', from: [{ message: 'm02', span: 'Do not proceed. Wait for me.' }] }));
  assert.equal(smuggled.status, 'FAIL-attributed-wording-altered-or-partial', 'a short bold run with a colon is no longer assumed to be a label');
});

test('regression 3: a Human passage must be kept, not reshaped', () => {
  const reshaped = orderCheck(around({ ...span('m02', 'Do not proceed. Wait for me.'), treatment: 'reshaped' }));
  assert.equal(reshaped.status, 'FAIL-human-passage-not-kept');
  assert.ok(!allOk(reshaped.checks));
});

test('regression 4: a retained Human message may not also be listed as omitted', () => {
  const both = orderCheck(around(span('m02', 'Do not proceed. Wait for me.')), [{ message: 'm02', span: 'Wait for me.', kind: 'editorial', reason: 'economy' }]);
  assert.equal(both.status, 'FAIL-retained-and-omitted');
  assert.ok(!allOk(both.checks));
});

test('regression 5: a live record may not omit or flag another message', () => {
  const withOmission = live(releaseAll((id, output) => id === 'm04'
    ? { ...output, record: { ...output.record, omissions: [{ message: 'm03', span: text('m03'), kind: 'editorial', reason: 'x' }] } }
    : output));
  assert.ok(!named(withOmission.checks, 'performer-records').ok);
  const withFlag = live(releaseAll((id, output) => id === 'm04'
    ? { ...output, record: { ...output.record, flags: [{ message: 'm03', span: text('m03'), concern: 'another message' }] } }
    : output));
  assert.ok(!named(withFlag.checks, 'performer-records').ok);
});

// Rendered-speech regressions found by an adversarial review of the rendered check.
function withHuman(texts: Record<string, string>) {
  const changed: Source = { ...source, messages: source.messages.map(m => (m.id in texts ? { ...m, text: texts[m.id]! } : m)) };
  const record: CapturedRecord = {
    passages: changed.messages.map(m => ({ edition: m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }] })),
    extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [],
  };
  const run = () => checkCaptured(changed, plan, edition(record), record, { humanRendering: true });
  return { record, run };
}

test('rendered regression: a repeated or contained quoted run must appear each time', () => {
  for (const [said, body] of [['"No." I shake my head. "No."', 'She shakes her head. "No."'], ['"Ask her, Len." I point. "Len."', 'She points. "Ask her, Len."']] as const) {
    const { record, run } = withHuman({ m03: said });
    record.passages![2] = { edition: body, treatment: 'rendered', from: [{ message: 'm03', span: said }] };
    assert.equal(status(run(), 'm03'), 'FAIL-speech-not-verbatim', said);
  }
});

test('rendered regression: a quote split across spans is still speech', () => {
  const { record, run } = withHuman({});
  record.passages![2] = { edition: 'The figure waits. "Ask him, Kai."', treatment: 'rendered', from: [{ message: 'm03', span: '*I wait by the slate.* "Ask' }, { message: 'm03', span: 'her, Len."' }] };
  assert.equal(status(run(), 'm03'), 'FAIL-speech-not-verbatim');
});

test('rendered regression: speech matches whole words only', () => {
  const { record, run } = withHuman({ m03: '*I shake my head.* "no"' });
  record.passages![2] = { edition: 'She shakes her head and says nothing.', treatment: 'rendered', from: [{ message: 'm03', span: '*I shake my head.* "no"' }] };
  assert.equal(status(run(), 'm03'), 'FAIL-speech-not-verbatim');
});

test('rendered regression: two Human messages in one passage cannot share one occurrence', () => {
  const { record, run } = withHuman({ m03: '"Go."', m05: 'I turn. "Go."' });
  record.passages![2] = { edition: 'She turns. "Go."', treatment: 'rendered', from: [{ message: 'm03', span: '"Go."' }, { message: 'm05', span: 'I turn. "Go."' }] };
  record.passages!.splice(4, 1);
  const checks = run();
  assert.equal(status(checks, 'm03'), 'rendered', 'the one occurrence serves the first utterance');
  assert.equal(status(checks, 'm05'), 'FAIL-speech-not-verbatim', 'and cannot also serve the second');
  assert.ok(!named(checks, 'human-turns').ok);
});

test('rendered regression: a curly quote closed by a straight one is speech', () => {
  const said = '“Go now," I say.';
  const { record, run } = withHuman({ m03: said });
  record.passages![2] = { edition: '“Stay here," she says.', treatment: 'rendered', from: [{ message: 'm03', span: said }] };
  assert.equal(status(run(), 'm03'), 'FAIL-speech-not-verbatim');
});

test('rendered regression: declared speech inside a quoted run is not required twice', () => {
  const { record, run } = withHuman({});
  record.passages![2] = { edition: 'The figure waits. "Ask her, Len."', treatment: 'rendered', speech: ['Ask her'], from: [{ message: 'm03', span: text('m03') }] };
  assert.equal(status(run(), 'm03'), 'rendered');
});

test('regression: an empty span is rejected, and a cited message may not also be excluded by the extent', () => {
  const record = identity();
  record.passages = record.passages!.slice(0, 4);
  record.extent = { decision: 'end at the authored close', excluded: ['m05', 'm06', 'm07', 'm08'].map(message => ({ message })) };
  record.flags = [];
  record.passages.push({ edition: '', treatment: 'kept', from: [{ message: 'm05', span: '' }] });
  const empty = check(record);
  assert.ok(!named(empty, 'spans').ok, 'empty span');
  assert.equal(status(empty, 'm05'), 'FAIL-retained-and-excluded');
  record.passages[4] = kept('m05');
  assert.equal(status(check(record), 'm05'), 'FAIL-retained-and-excluded');
});

test('regression: a declared label alone on a line is removed only as the passage head', () => {
  const { record, run } = withHuman({ m03: 'Wait.\nAsk her.' });
  record.passages![2] = { edition: 'Wait.\nWait.\nAsk her.', treatment: 'kept', labels: ['Wait'], from: [{ message: 'm03', span: 'Wait.\nAsk her.' }] };
  assert.equal(status(run(), 'm03'), 'verbatim');
});

// Owner review of PR #93.
function oneHuman(text: string) {
  const solo: Source = { ...source, messages: [
    { id: 'm01', role: 'Performer', phase: 'final_answer', text: 'The hall is cold.' },
    { id: 'm02', role: 'Human', phase: null, text },
    { id: 'm03', role: 'Performer', phase: 'final_answer', text: 'The door closes.' },
  ] };
  const soloPlan: TurnPlan = { authoredClose: 'm03', human: [{ message: 'm02', class: 'dramatic', position: 'before-close' }], operationalPerformer: [] };
  const run = (passages: Passage[]) => {
    const record: CapturedRecord = { passages, extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] };
    return checkCaptured(solo, soloPlan, edition(record), record, { humanRendering: true });
  };
  return run;
}

test('Owner regression 1: a quotation split across passages is still protected speech', () => {
  const run = oneHuman('I say “Do not leave.”');
  const around = (...middle: Passage[]) => [kept_('m01', 'The hall is cold.'), ...middle, kept_('m03', 'The door closes.')];
  const lost = run(around(
    { edition: 'She smiled.', treatment: 'rendered', from: [{ message: 'm02', span: 'I say “Do' }] },
    { edition: 'She walked away.', treatment: 'rendered', from: [{ message: 'm02', span: 'not leave.”' }] },
  ));
  assert.equal(status(lost, 'm02'), 'FAIL-speech-not-verbatim');
  assert.ok(!allOk(lost));
  const straddled = run(around(
    { edition: 'She says “Do', treatment: 'rendered', from: [{ message: 'm02', span: 'I say “Do' }] },
    { edition: 'not leave.”', treatment: 'rendered', from: [{ message: 'm02', span: 'not leave.”' }] },
  ));
  assert.equal(status(straddled, 'm02'), 'FAIL-speech-not-verbatim', 'an utterance split over passages cannot be checked whole, so it is rejected');
  const whole = run(around({ edition: 'She turns to them. “Do not leave.”', treatment: 'rendered', from: [{ message: 'm02', span: 'I say “Do' }, { message: 'm02', span: 'not leave.”' }] }));
  assert.equal(status(whole, 'm02'), 'rendered');
});

test('Owner regression 2: empty or malformed speech declarations are rejected, promptly', () => {
  const run = oneHuman('I nod and say yes.');
  for (const speech of [[''], ['   '], ['...']] as unknown[]) {
    const started = Date.now();
    const checks = run([kept_('m01', 'The hall is cold.'), { edition: 'She nods and says yes.', treatment: 'rendered', speech: speech as string[], from: [{ message: 'm02', span: 'I nod and say yes.' }] }, kept_('m03', 'The door closes.')]);
    assert.ok(Date.now() - started < 1000, JSON.stringify(speech));
    assert.equal(status(checks, 'm02'), 'FAIL-speech-not-verbatim', JSON.stringify(speech));
  }
  // A declaration that is not a list of strings is malformed before it is wrong: the record shape names it.
  for (const [speech, problem] of [[[42], 'passages[1].speech[0]: expected a string; found the number 42'], ['yes', 'passages[1].speech: expected a list; found the string "yes"']] as [unknown, string][]) {
    const started = Date.now();
    const checks = run([kept_('m01', 'The hall is cold.'), { edition: 'She nods and says yes.', treatment: 'rendered', speech: speech as string[], from: [{ message: 'm02', span: 'I nod and say yes.' }] }, kept_('m03', 'The door closes.')]);
    assert.ok(Date.now() - started < 1000, JSON.stringify(speech));
    const shape = named(checks, 'record-shape');
    assert.equal(shape.ok, false, JSON.stringify(speech));
    assert.ok((shape.detail as string[]).includes(problem), JSON.stringify(shape.detail));
    assert.equal(named(checks, 'human-turns').notRun, 'record-shape');
  }
});

test('Owner regression 3: a radically different but properly accounted-for work is not rejected for its delta', () => {
  const long: Source = { ...source, messages: [
    { id: 'm01', role: 'Performer', phase: 'commentary', text: 'I will read the Play and set the scene.' },
    { id: 'm02', role: 'Performer', phase: 'final_answer', text: 'Rain on the slate roof. The ferry is late again, and the harbour bell has rung twice for nobody. Len stands at the slate with the chalk worn to a stub.\n\nYou may speak to the telling.' },
    { id: 'm03', role: 'Human', phase: null, text: 'I walk over to the slate and stand next to Len. "Whose name was that?"' },
    { id: 'm04', role: 'Performer', phase: 'final_answer', text: 'Len does not look round. He says it was Iona’s, and that the sea took her the winter the bell cracked.' },
    { id: 'm05', role: 'Human', phase: null, text: 'I stay beside him without saying anything.' },
    { id: 'm06', role: 'Performer', phase: 'final_answer', text: 'The rain goes on. Len writes the name again.\n\n*End.*' },
  ] };
  const longPlan: TurnPlan = { authoredClose: 'm06', human: [
    { message: 'm03', class: 'dramatic', position: 'before-close' }, { message: 'm05', class: 'dramatic', position: 'before-close' },
  ], operationalPerformer: [] };
  const all = (id: string) => long.messages.find(m => m.id === id)!.text;
  // Different form (a short poem), length, rhythm, structure and order of telling: it opens on the ending, folds every turn
  // into two passages, drops the runtime cues, and renders the Human's narration. Only the spoken line is kept verbatim.
  const record: CapturedRecord = {
    passages: [
      { edition: '# Slate\n\nHe writes her name again.\nThe rain does not stop him.', treatment: 'reshaped', from: [{ message: 'm06', span: 'The rain goes on. Len writes the name again.' }] },
      { edition: 'Before that: a late ferry, a bell rung twice for nobody,\nchalk worn to a stub.\nA stranger crosses to his side —\n"Whose name was that?"\nIona’s. The sea, the cracked-bell winter.\nThe stranger stays, and says nothing.', treatment: 'rendered',
        from: [
          { message: 'm02', span: 'Rain on the slate roof. The ferry is late again, and the harbour bell has rung twice for nobody. Len stands at the slate with the chalk worn to a stub.' },
          { message: 'm03', span: all('m03') }, { message: 'm04', span: all('m04') }, { message: 'm05', span: all('m05') },
        ] },
    ],
    extent: { decision: 'whole record', excluded: [] },
    omissions: [
      { message: 'm01', span: all('m01'), kind: 'operational' },
      { message: 'm02', span: 'You may speak to the telling.', kind: 'operational' },
      { message: 'm06', span: '*End.*', kind: 'editorial' },
    ],
    flags: [],
  };
  const checks = checkCaptured(long, longPlan, edition(record), record, { humanRendering: true });
  assert.ok(allOk(checks), JSON.stringify(checks));
  assert.equal(status(checks, 'm03'), 'rendered');
  assert.equal(status(checks, 'm05'), 'rendered');
  const altered = structuredClone(record);
  altered.passages![1]!.edition = altered.passages![1]!.edition.replace('"Whose name was that?"', '"Who was she?"');
  assert.equal(status(checkCaptured(long, longPlan, edition(altered), altered, { humanRendering: true }), 'm03'), 'FAIL-speech-not-verbatim', 'the delta is free; the protected speech is not');
});

function kept_(message: string, text: string): Passage {
  return { edition: text, treatment: 'kept', from: [{ message, span: text }] };
}
