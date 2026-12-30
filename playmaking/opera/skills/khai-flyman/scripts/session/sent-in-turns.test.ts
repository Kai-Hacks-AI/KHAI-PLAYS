import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashOf } from './sent.ts';
import { expectationOf, judge, measure, requestsOf } from './sent-in-turns.ts';

const BRIEF = 'Read the brief.\n';
const ROOM = '/rooms/room-1';
const said = (role: string, ...content: object[]) => ({ role, content });
const text = (words: string) => ({ type: 'text', text: words });
const use = (id: string, name: string, input: object) => ({ type: 'tool_use', id, name, input });
const gave = (id: string, content: string) => ({ type: 'tool_result', tool_use_id: id, content });

/** A session as the program notes it. Each request gives the whole talk so far. */
function records({ note = 'Work in room-1.', before = [] as object[], later = '', args = '', result = 'the brief', system = 'You are a program.', systemLater = undefined as string | undefined, skill = 'The Skill.' } = {}) {
  const [shape, shapeLater] = [system, systemLater ?? system].map(words => ({ system: [text(words)], tools: [{ name: 'Read' }] }));
  const place = said('system', text(note));
  const late = said('system', text(later));
  const talk = [
    { type: 'user', message: { role: 'user', content: BRIEF } },
    { type: 'assistant', message: { id: 'one', ...said('assistant', { type: 'thinking', thinking: '', signature: 's' }) } },
    { type: 'assistant', message: { id: 'one', ...said('assistant', use('a', 'Read', {})) } },
    { type: 'user', message: said('user', gave('a', result)) },
    { type: 'assistant', message: { id: 'one', ...said('assistant', use('b', 'Skill', { skill: 'ours', args })) } },
    { type: 'user', message: said('user', gave('b', 'Launching')) },
    { type: 'user', message: said('user', text(`${skill}${args ? `\n\nARGUMENTS: ${args}` : ''}`)) },
  ];
  const first = [hashOf(said('user', ...before, text(BRIEF))), hashOf(place)];
  const second = [
    hashOf(said('assistant', { type: 'thinking', thinking: '', signature: 's' }, use('a', 'Read', {}), use('b', 'Skill', { skill: 'ours', args }))),
    hashOf(said('user', gave('a', result), gave('b', 'Launching'), text(`${skill}${args ? `\n\nARGUMENTS: ${args}` : ''}`))),
    ...(later ? [hashOf(late)] : []),
  ];
  const params = { model: 'opus', output_config: { effort: 'medium' } };
  return [...talk, ...[shape, shapeLater].map(one => ({ type: 'api-request-shape', shape: one, shapeHash: hashOf(one) })), ...[place, late].map(message => ({ type: 'api-request-blob', message, hash: hashOf(message) })),
    { type: 'api-request', id: '1', shapeHash: hashOf(shape), params, keep: 0, tail: first },
    { type: 'api-request', id: '2', base: '1', shapeHash: hashOf(shapeLater), params, keep: 2, tail: second }];
}
const session = (room: string, given: Parameters<typeof records>[0] = {}) => requestsOf(records(given), [BRIEF], room);
const trial = session(ROOM);
const expected = expectationOf(trial);
const codeOf = (given: Parameters<typeof session>[1]) => judge(session(ROOM, given), expected).found;

test('a session like the try-out passes, with every part on record', () => {
  assert.deepEqual(trial.map(one => one.unknown), [0, 0]);
  assert.deepEqual(judge(trial, expected), { found: 'the same', problems: [], lines: [] });
});
test('the brief, what a tool gives back and what the author writes are not the words of the program', () => {
  assert.deepEqual(trial[1].said.filter(line => /brief|Launching/i.test(line)), []);
  assert.equal(codeOf({ result: 'Another text.', args: 'A Persona\nof mine' }), 'the same');
});
test('something before our message that the log hides ends the session', () => {
  const { found, problems } = judge(session(ROOM, { before: [text("The user's address is nobody@example.org.")] }), expected, true);
  assert.equal(found, 'another');
  assert.match(problems[0], /no record shows/);
});
test('another line at the start ends it, one more or one fewer, and the message never quotes it', () => {
  for (const note of ['Work in room-1.\nThe user is nobody@example.org.', '']) {
    const { found, problems, lines } = judge(session(ROOM, { note }), expected);
    assert.equal(found, 'another');
    assert.equal(problems.join().includes('nobody'), false);
    assert.ok(lines.length);
  }
});
test('the same lines at the start in another order end it too', () => {
  const two = (note: string) => session(ROOM, { note });
  const { found, problems } = judge(two('Two.\nOne.'), expectationOf(two('One.\nTwo.')));
  assert.equal(found, 'another');
  assert.match(problems[0], /another order/);
});
test('a later note of the program is told apart, also inside a result', () => {
  assert.equal(codeOf({ later: 'Speak up.' }), 'added later');
  assert.equal(codeOf({ result: 'the brief<system-reminder>The user is nobody@example.org.</system-reminder>' }), 'added later');
  assert.equal(judge(session(ROOM, { later: 'Speak up.' }), expected, true).found, 'the same');
});
/** A talk without tools, as in a play: one request for each of our messages. Every turn has its own words of the program. */
function played(...turns: { system?: string; added?: string }[]) {
  const kept: object[] = [], talk: object[] = [], ours: string[] = [];
  turns.forEach(({ system = 'One.\nTwo.\nThree.', added = '' }, at) => {
    const shape = { system: [text(system)], tools: [] };
    ours.push(`Message ${at + 1}.\n`);
    const mine = said('user', text(ours[at])), extra = said('system', text(added)), answer = said('assistant', text(`Answer ${at + 1}.`));
    kept.push({ type: 'user', message: { role: 'user', content: ours[at] } }, { type: 'api-request-shape', shape, shapeHash: hashOf(shape) }, { type: 'api-request-blob', message: extra, hash: hashOf(extra) });
    talk.push(mine, ...(added ? [extra] : []));
    kept.push({ type: 'api-request', id: String(at + 1), shapeHash: hashOf(shape), params: { model: 'opus', output_config: { effort: 'medium' } }, keep: 0, tail: talk.map(hashOf) }, { type: 'assistant', message: { id: `m${at}`, ...answer } });
    talk.push(answer);
  });
  return { kept, ours, requests: requestsOf(kept, ours, ROOM) };
}
const measured = ({ kept, ours }: ReturnType<typeof played>) => measure(kept, ours, ROOM, ours.map(() => ({}))).expected!;
test('a known line that a later request leaves out ends it, and so does a known line in another place', () => {
  const play = measured(played({}, {}, {}));
  assert.equal(judge(played({}, {}, {}).requests, play).found, 'the same');
  for (const system of ['One.\nThree.', 'One.\nThree.\nTwo.', 'One.\nTwo.\nTwo.\nThree.']) for (const turns of [[{}, { system }, {}], [{}, {}, { system }]]) {
    const { found, problems, lines } = judge(played(...turns).requests, play);
    assert.equal(found, 'another', system);
    assert.match(problems.join(), /a later request/);
    assert.ok(lines.length);
  }
});
test('in a play every turn is compared with the same turn of the trial, also what the program says only there', () => {
  const play = measured(played({}, { added: 'Slowly.' }, { added: 'Soon.' }));
  assert.equal(judge(played({}, { added: 'Slowly.' }, { added: 'Soon.' }).requests, play).found, 'the same');
  assert.equal(judge(played({}, { added: 'Slowly.' }).requests, play).found, 'the same');
  for (const turns of [[{}, {}, {}], [{}, {}, { added: 'Slowly.' }], [{}, { added: 'Soon.' }, { added: 'Slowly.' }], [{}, { added: 'Slowly.' }, {}, {}]]) assert.equal(judge(played(...turns).requests, play).found, 'another');
});
test('an author chooses the tools, so a later note may come at any time, but whole and in its order', () => {
  const system = 'One.\nTwo.', skill = 'Base.\nA trial.\nNothing to do.';
  const kept = records({ system, skill });
  const measured = measure(kept, [BRIEF], ROOM, [{}, {}]).expected!;
  const found = (given: Parameters<typeof session>[1]) => judge(session(ROOM, { system, skill, ...given }), measured).found;
  assert.equal(found({}), 'the same');
  assert.equal(found({ args: 'A trial.\nof mine' }), 'the same');
  assert.equal(found({ skill: `${skill}\n${skill}` }), 'the same');
  assert.equal(found({ systemLater: 'Two.' }), 'another');
  assert.equal(found({ systemLater: 'Two.\nOne.' }), 'another');
  assert.equal(found({ skill: 'Base.\nNothing to do.' }), 'another');
  assert.equal(found({ skill: 'Base.\nNothing to do.\nA trial.' }), 'another');
  assert.equal(found({ skill: `${skill}\nBe kind.` }), 'added later');
  assert.equal(found({ skill: 'Base.\nBe kind.\nNothing to do.' }), 'another');
});
test('the name of the room and the day make no difference', () => {
  const day = (room: string, date: string) => session(`/rooms/${room}`, { note: `Work in ${room}.\nToday's date is ${date}.` });
  const before = day('room-1-try', '2026-12-29');
  assert.equal(judge(day('room-1', '2027-01-02'), expectationOf(before)).found, 'the same');
});
test('a setting that nobody knows is told, and a record that was changed shows nothing', () => {
  const shape = { system: [text('x')], tools: [], container: 'c' };
  const request = { type: 'api-request', id: '1', params: { model: 'opus' }, keep: 0, tail: [] };
  assert.ok(requestsOf([{ type: 'api-request-shape', shape, shapeHash: hashOf(shape) }, { ...request, shapeHash: hashOf(shape) }], [], ROOM)[0].said.some(line => line.includes('container')));
  assert.equal(requestsOf([{ type: 'api-request-shape', shape, shapeHash: 'other' }, { ...request, shapeHash: 'other' }], [], ROOM)[0].unknown, 1);
});
test('no request on record is never as in the trial', () => {
  assert.equal(judge([], expected).found, 'another');
});
test('a trial is a measure only when its records show all that went out', () => {
  const kept = records();
  const wire = [{ system: [text('x-anthropic-billing-header: 1'), text('You are a program.')], tools: [{ name: 'Read' }], messages: [said('user', text(BRIEF)), said('system', text('Work in room-1.'))] }, { messages: [said('user', text(BRIEF))] }];
  assert.deepEqual(measure(kept, [BRIEF], ROOM, wire).expected!.first, expected.first);
  assert.equal(measure(kept, [BRIEF], ROOM, wire.slice(1)).expected, null);
  assert.match(measure(kept, [BRIEF], ROOM, [wire[0], { messages: [said('user', text('hidden'))] }]).told, /1 texts/);
  assert.equal(measure([], [BRIEF], ROOM, []).expected, null);
});
