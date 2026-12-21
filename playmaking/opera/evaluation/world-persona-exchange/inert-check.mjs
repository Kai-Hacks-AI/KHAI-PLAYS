import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const directory = new URL('./', import.meta.url);
const fixtureBytes = readFileSync(new URL('fixtures.json', directory));
const fixtureHash = createHash('sha256').update(fixtureBytes).digest('hex');
assert.equal(fixtureHash, 'f9b67398ba4b22580c09b9d05c00a0fd9b7bba3dc815f8c03ca5ee767d240dc3');
const { expected, ...fixture } = JSON.parse(fixtureBytes);
const cases = {};
let events;

const receiver = `
const [role, kind] = process.argv.slice(1);
const body = JSON.parse(require('node:fs').readFileSync(0,'utf8'));
if (body.to !== role || body.kind !== kind || !Array.isArray(body.content) || !body.content.every(x => typeof x === 'string')) {
  process.stderr.write('invalid observation');
  process.exitCode = 2;
} else {
  process.stdout.write(JSON.stringify(body));
}`;

function send(to, kind, content, at) {
  const submitted = { to, kind, at, content };
  const child = spawnSync(process.execPath, ['-e', receiver, to, kind], {
    input: JSON.stringify(submitted), encoding: 'utf8', env: { SystemRoot: process.env.SystemRoot },
  });
  if (child.error) throw child.error;
  const received = child.status === 0 ? JSON.parse(child.stdout) : null;
  events.push({ submitted, received, ...(child.stderr ? { error: child.stderr } : {}) });
  if (received) assert.deepEqual(received, submitted);
  return received?.content;
}

function hold(reason) {
  events.push({ hold: reason });
  return reason;
}

function view(place) {
  return place === fixture.line.place ? [fixture.line.words] : [fixture.line.effect];
}

function speechOpening(enacted) {
  const firstRecord = events.length;
  const registered = new Map();
  if (enacted) {
    const words = send('World', 'utterance', [fixture.line.words], fixture.line.at);
    registered.set(fixture.line.id, words[0]);
    events.push({ registered: fixture.line.id, actor: fixture.line.actor });
  }
  if (!registered.has(fixture.line.id)) {
    const deliveries = events.slice(firstRecord).filter(event => event.received && event.received.to !== 'World').length;
    return { cutoff: 0, deliveries, hold: hold('unregistered event') };
  }
  const words = [registered.get(fixture.line.id)];
  const heard = Object.fromEntries(fixture.roles.filter(role => role !== fixture.line.actor).map(role => [
    role, send(role, 'observation', fixture.start.places[role] === fixture.line.place ? words : [], 1),
  ]));
  const stage = send('Director', 'stage material', words, 1);
  return { cutoff: 1, ...heard, audience: send('Audience', 'passage', stage, 1) };
}

function silentOpening() {
  const firstRecord = events.length;
  events.push({ committedAt: 1, effect: 'daylight' });
  const stage = send('Director', 'stage material', ['daylight'], 1);
  const delivered = send('Audience', 'silent stage', stage, 1);
  const utterances = events.slice(firstRecord).filter(event => event.received?.kind === 'utterance').length;
  return { cutoff: delivered ? 1 : 0, utterances };
}

function selectView() {
  events.push({ privateRecord: { holder: 'C', content: fixture.private.C } });
  const before = events.length;
  const inspection = send('Director', 'inspection', [
    `${fixture.line.place}:${fixture.line.words}`, `yard:${fixture.line.effect}`,
  ], 1);
  const c = send('C', 'observation', view(fixture.start.places.C), 1);
  const roomAudience = send('Audience', 'room stage', view('room'), 1);
  const yardAudience = send('Audience', 'yard stage', view('yard'), 1);
  const malformed = send('B', 'observation', { update: 'room', heard: [fixture.line.words] }, 1) === undefined
    ? hold(events.at(-1).error) : null;
  const candidates = fixture.roles.filter(role => fixture.start.places[role] === 'room');
  events.push({ attemptedRecipient: 'room occupants', matches: candidates });
  const ambiguous = candidates.length !== 1 ? hold('ambiguous recipient') : null;
  const delivered = new Set();
  for (const id of [fixture.line.id, fixture.line.id]) {
    events.push({ attemptedDelivery: id, recipient: 'B' });
    if (delivered.has(id)) continue;
    if (send('B', 'observation', [fixture.line.words], 1)) delivered.add(id);
  }
  const privateLeak = events.slice(before).some(event => JSON.stringify(event).includes(fixture.private.C));
  return { inspection, roomAudience, yardAudience, C: c, privateLeak, malformed, ambiguous,
    replay: { attempts: events.filter(event => event.attemptedDelivery).length, effective: delivered.size } };
}

function movement() {
  let state = structuredClone(fixture.start);
  const { actor, move, ask, holder, required } = fixture.transfer;
  let at = 1;
  const from = state.places[actor];
  const viewBefore = send(actor, 'observation', view(from), at);
  if (send('World', 'attempt', [`${actor} moves to ${move}`], at)) state.places[actor] = move;
  const viewAfter = send(actor, 'observation', view(state.places[actor]), ++at);
  function resolveTransfer(submissions) {
    const received = submissions.map(([who, action]) => send('World', 'attempt', [`${who}:${action}`], at)[0]);
    const present = new Set(received);
    const ready = required.every((action, index) => present.has(`${index < 2 ? holder : actor}:${action}`));
    if (state.holder === holder && ready) {
      state.holder = actor;
      events.push({ custody: { from: holder, to: actor, at } });
    }
    return state.holder;
  }
  const requestHolder = resolveTransfer([[actor, `ask ${ask}`]]);
  const afterRequest = structuredClone(state);
  const refusalHolder = resolveTransfer([[holder, 'refuse']]);
  state = afterRequest;
  events.push({ alternateBranchFromRequest: structuredClone(state) });
  at++;
  const consentHolder = resolveTransfer([[holder, 'consent']]);
  const transferredHolder = resolveTransfer([[holder, 'consent'], [holder, 'hand'], [actor, 'take']]);
  const saved = JSON.stringify(state);
  const [restored] = send('World', 'resume checkpoint', [saved], at + 1);
  const resumed = JSON.parse(restored);
  events.push({ checkpoint: JSON.parse(saved), resumed });
  return { afterMove: { from, to: state.places[actor], viewBefore, viewAfter }, requestHolder, refusalHolder, consentHolder,
    transferred: { holder: transferredHolder, changes: events.filter(event => event.custody).length },
    resumed: { holder: resumed.holder, place: resumed.places[actor] } };
}

function decide() {
  for (const role of fixture.roles) send(role, 'opportunity', ['invitation open'], 1);
  function submit(choices) {
    const received = {};
    for (const [actor, choice] of Object.entries(choices)) {
      const delivery = send('World', 'decision', [actor, choice], 1);
      if (delivery) received[delivery[0]] = delivery[1];
    }
    return received;
  }
  const all = submit(fixture.decisions);
  const { C, ...withoutC } = fixture.decisions;
  const missingC = submit(withoutC);
  const matches = choice => Object.keys(all).filter(role => all[role] === choice);
  return { accepted: matches('accept'), refused: matches('refuse'), waiting: matches('wait'),
    missing: fixture.roles.filter(role => !(role in missingC)), refusedRequest: all.B === 'refuse' ? 'open' : 'settled',
    privateLeak: events.some(event => JSON.stringify(event).includes(fixture.private.C)) };
}

function steer() {
  const { actor, authority, change } = fixture.direction;
  const direction = send('World', 'direction', [actor, authority, change], 1);
  const state = structuredClone(fixture.start);
  if (direction[0] === 'Director' && direction[1] === 'open passage') state.passage = direction[2];
  const notice = send('C', 'observation', [`passage ${state.passage}`], 1);
  function tick(label, received) {
    const cues = [fixture.worldCue, fixture.dependentCue];
    const apply = cues.filter(cue => cue.at === 2 && cue.requires.every(item => received.includes(item)));
    const held = cues.filter(cue => !apply.includes(cue)).map(cue => cue.event);
    const established = apply.map(cue => cue.event);
    events.push({ condition: label, received, established, held });
    return { established, held };
  }
  const noSubmission = tick('no submission', []);
  const intentionalWait = tick('intentional wait', send('World', 'decision', ['C', 'wait'], 2));
  const missingRequired = tick('missing required receipt', []);
  const ready = tick('required receipt delivered', send('World', 'receipt', ['cloth receipt'], 2));
  return { passage: state.passage, notice, responses: events.filter(event => event.submitted?.kind === 'response').length,
    noSubmission: noSubmission.established, intentionalWait: intentionalWait.established,
    missingRequired: missingRequired.established, dependentHold: missingRequired.held, ready: ready.established,
    humanMoves: events.filter(event => event.submitted?.kind === 'human move').length };
}

function ordering() {
  function schedule(order) {
    events.push({ sequentialOrder: order });
    const prior = 'screen centered';
    const batch = new Map();
    const views = [];
    for (const role of order) {
      views.push(send(role, 'observation', [prior], 1)[0]);
      const reply = send('World', 'attempt', [role, fixture.simultaneous[role]], 1);
      batch.set(reply[0], reply[1]);
    }
    const start = events.length;
    const eventLog = [];
    const maybeRespond = () => eventLog.includes(fixture.follow.requires)
      ? send('World', 'response', ['C', fixture.follow.C], 2)[1] : null;
    maybeRespond();
    const earlyResponseDeliveries = events.length - start;
    if (batch.size === Object.keys(fixture.simultaneous).length) eventLog.push(batch.get(fixture.precedence));
    events.push({ committedAt: 1, effect: eventLog[0] });
    const c = send('C', 'observation', eventLog.slice(), 1);
    const response = maybeRespond();
    if (response) eventLog.push(response);
    let cutoff = 2;
    let closed = false;
    const staged = [];
    function advance() {
      if (closed) return;
      cutoff++;
      if (cutoff === fixture.end.at) {
        eventLog.push(fixture.end.event);
        closed = true;
      }
      staged.push(...send('Audience', 'passage', send('Director', 'stage material', eventLog.slice(), cutoff), cutoff));
    }
    advance();
    const before = events.length;
    advance();
    return { priorViews: views, earlyResponseDeliveries, events: eventLog, C: c,
      audience: staged, cutoff, postCloseDeliveries: events.length - before,
      humanMoves: events.filter(event => event.submitted?.kind === 'human move').length };
  }
  const schedules = [['A', 'B'], ['B', 'A']];
  const [first, second] = schedules.map(schedule);
  events.push({ scheduleOutcomes: [first, second] });
  return { schedules, equivalent: JSON.stringify(first) === JSON.stringify(second), ...first };
}

for (const [id, run] of Object.entries({
  P1: () => ({ speech: speechOpening(true), missing: speechOpening(false), silent: silentOpening() }),
  P2: selectView, P3: movement, P4: decide, P5: steer, P6: ordering,
})) {
  events = [];
  let observed;
  let failure;
  try {
    observed = run();
    assert.deepEqual(observed, expected[id]);
  } catch (error) {
    failure = error.message;
  }
  cases[id] = { result: failure ? 'FAIL' : 'PASS', observed, ...(failure ? { failure } : {}), events };
  process.stdout.write(`${id} ${cases[id].result} (${events.length} trace records)\n`);
}

const report = { node: process.version, fixtureHash, cases };
const output = process.argv[2] ?? 'first-run.json';
writeFileSync(new URL(output, directory), JSON.stringify(report) + '\n', { flag: 'wx' });
if (Object.values(cases).some(item => item.result === 'FAIL')) process.exitCode = 1;
