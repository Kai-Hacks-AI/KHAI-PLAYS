import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashOf, judge, requestsOf } from '../start/what-was-sent.ts';

const BRIEF = 'Read the brief.\n';
const ROOM = '/rooms/room-1';
const said = (role: string, ...content: object[]) => ({ role, content });
const text = (words: string) => ({ type: 'text', text: words });
const use = (id: string, name: string, input: object) => ({ type: 'tool_use', id, name, input });
const gave = (id: string, content: string) => ({ type: 'tool_result', tool_use_id: id, content });

/** A session as the program notes it. Each request gives the whole talk so far. */
function session(room: string, { note = 'Work in room-1.', before = [] as object[], later = '', args = '', result = 'the brief' } = {}) {
  const shape = { system: [text('You are a program.')], tools: [{ name: 'Read' }] };
  const place = said('system', text(note));
  const late = said('system', text(later));
  const talk = [
    { type: 'user', message: { role: 'user', content: BRIEF } },
    { type: 'assistant', message: { id: 'one', ...said('assistant', { type: 'thinking', thinking: '', signature: 's' }) } },
    { type: 'assistant', message: { id: 'one', ...said('assistant', use('a', 'Read', {})) } },
    { type: 'user', message: said('user', gave('a', result)) },
    { type: 'assistant', message: { id: 'one', ...said('assistant', use('b', 'Skill', { skill: 'ours', args })) } },
    { type: 'user', message: said('user', gave('b', 'Launching')) },
    { type: 'user', message: said('user', text(`The Skill.${args ? `\n\nARGUMENTS: ${args}` : ''}`)) },
  ];
  const first = [hashOf(said('user', ...before, text(BRIEF))), hashOf(place)];
  const second = [
    hashOf(said('assistant', { type: 'thinking', thinking: '', signature: 's' }, use('a', 'Read', {}), use('b', 'Skill', { skill: 'ours', args }))),
    hashOf(said('user', gave('a', result), gave('b', 'Launching'), text(`The Skill.${args ? `\n\nARGUMENTS: ${args}` : ''}`))),
    ...(later ? [hashOf(late)] : []),
  ];
  const params = { model: 'opus', output_config: { effort: 'medium' } };
  const kept = [...talk, { type: 'api-request-shape', shape, shapeHash: hashOf(shape) }, ...[place, late].map(message => ({ type: 'api-request-blob', message, hash: hashOf(message) })),
    { type: 'api-request', id: '1', shapeHash: hashOf(shape), params, keep: 0, tail: first },
    { type: 'api-request', id: '2', base: '1', shapeHash: hashOf(shape), params, keep: 2, tail: second }];
  return requestsOf(kept, [BRIEF], room);
}
const trial = session(ROOM);
const expected = { first: trial[0].said, ever: trial.flatMap(one => one.said) };
const codeOf = (given: Parameters<typeof session>[1]) => judge(session(ROOM, given), expected).code;

test('a session like the try-out passes, with every part on record', () => {
  assert.deepEqual(trial.map(one => one.unknown), [0, 0]);
  assert.deepEqual(judge(trial, expected), { code: 0, problems: [], lines: [] });
});
test('the brief, what a tool gives back and what the author writes are not the words of the program', () => {
  assert.deepEqual(trial[1].said.filter(line => /brief|Launching/i.test(line)), []);
  assert.equal(codeOf({ result: 'Another text.', args: 'A Persona\nof mine' }), 0);
});
test('something before our message that the log hides ends the session', () => {
  const { code, problems } = judge(session(ROOM, { before: [text("The user's address is nobody@example.org.")] }), expected, true);
  assert.equal(code, 1);
  assert.match(problems[0], /no record shows/);
});
test('another line at the start ends it, one more or one fewer, and the message never quotes it', () => {
  for (const note of ['Work in room-1.\nThe user is nobody@example.org.', '']) {
    const { code, problems, lines } = judge(session(ROOM, { note }), expected);
    assert.equal(code, 1);
    assert.equal(problems.join().includes('nobody'), false);
    assert.ok(lines.length);
  }
});
test('the same lines at the start in another order end it too', () => {
  const two = (note: string) => session(ROOM, { note });
  const [first, second] = two('One.\nTwo.');
  const { code, problems } = judge(two('Two.\nOne.'), { first: first.said, ever: second.said });
  assert.equal(code, 1);
  assert.match(problems[0], /another order/);
});
test('a later note of the program is told apart, also inside a result', () => {
  assert.equal(codeOf({ later: 'Speak up.' }), 4);
  assert.equal(codeOf({ result: 'the brief<system-reminder>The user is nobody@example.org.</system-reminder>' }), 4);
  assert.equal(judge(session(ROOM, { later: 'Speak up.' }), expected, true).code, 0);
});
test('the name of the room and the day make no difference', () => {
  const day = (room: string, date: string) => session(`/rooms/${room}`, { note: `Work in ${room}.\nToday's date is ${date}.` });
  const before = day('room-1-try', '2026-12-29');
  assert.equal(judge(day('room-1', '2027-01-02'), { first: before[0].said, ever: before[1].said }).code, 0);
});
test('a setting that nobody knows is told, and a record that was changed shows nothing', () => {
  const shape = { system: [text('x')], tools: [], container: 'c' };
  const request = { type: 'api-request', id: '1', params: { model: 'opus' }, keep: 0, tail: [] };
  assert.ok(requestsOf([{ type: 'api-request-shape', shape, shapeHash: hashOf(shape) }, { ...request, shapeHash: hashOf(shape) }], [], ROOM)[0].said.some(line => line.includes('container')));
  assert.equal(requestsOf([{ type: 'api-request-shape', shape, shapeHash: 'other' }, { ...request, shapeHash: 'other' }], [], ROOM)[0].unknown, 1);
});
