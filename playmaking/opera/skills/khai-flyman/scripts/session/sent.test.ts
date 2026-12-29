// The kinds of records and their order are those of Claude Code 2.1.351 with a login that was renewed at its start. Every value is invented.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { apart, hashOf, linesOf, sentBy } from './sent.ts';

const room = '/rooms/house-auth-001';
const text = (one: string) => ({ type: 'text', text: one });
const note = { role: 'system', content: [text("# Environment\n - Folder: /rooms/house-auth-001/work\n\nToday's date is 2027-01-02.")] };
const ours = { role: 'user', content: [text('Lies.\n')] };
const shape = { system: [text('You are an agent.'), text('Be brief.\n\nBe kind.')], tools: [] as object[] };
type Way = { user?: object; notes?: object[]; shape?: object; params?: object; tail?: string[]; more?: object[]; blobs?: object[] };
const records = ({ user = ours, notes = [note], shape: form = shape, params = {}, more = [], ...rest }: Way = {}) => [
  { type: 'session-owner' }, { type: 'api-request-route' }, { type: 'queue-operation', content: 'Lies.\n' }, { type: 'queue-operation' },
  { type: 'user', message: { role: 'user', content: 'Lies.\n' } },
  ...['environment', 'model', 'session_context', 'date', 'credential_org', 'prompt_snapshot'].map(type => ({ type: 'attachment', attachment: { type } })),
  { type: 'api-request-shape', shapeHash: hashOf(form), shape: form },
  ...(rest.blobs ?? [...(user === ours ? [] : [user]), ...notes].map(message => ({ type: 'api-request-blob', hash: hashOf(message), message }))),
  { type: 'api-request', shapeHash: hashOf(form), params: { model: 'm', output_config: { effort: 'medium' }, ...params }, keep: 0, tail: rest.tail ?? [user, ...notes].map(hashOf) },
  ...more, { type: 'assistant' }, { type: 'last-prompt' }, { type: 'cost-state' },
];
const sent = (way?: Way) => sentBy(records(way), 'Lies.\n', room);

test('a note that the program makes for itself changes nothing', () => {
  const one = sent()!;
  assert.equal(one.ours, true);
  assert.deepEqual(one.before, ['You are an agent.', 'Be brief.\n\nBe kind.']);
  assert.deepEqual(one.around, ['You are an agent.', 'Be brief.', 'Be kind.', '# Environment', ' - Folder: /rooms/<room>/work', "Today's date is <day>."]);
  assert.ok(one.notes.includes('attachment credential_org'));
  const without = sentBy(records().filter(item => (item as any).attachment?.type !== 'credential_org'), 'Lies.\n', room)!;
  assert.deepEqual([without.ours, without.around], [one.ours, one.around]);
});

test('an address that travels before our message is seen, although the note of our message stays the same', () => {
  const one = sent({ user: { role: 'user', content: [text("<system-reminder>\n# userEmail\nThe user's address is nobody@example.org.\n</system-reminder>\n"), text('Lies.\n')] } })!;
  assert.equal(one.ours, false);
  assert.deepEqual(apart(sent()!.around, one.around), { more: ['<system-reminder>', '# userEmail', "The user's address is nobody@example.org.", '</system-reminder>', 'Lies.'], fewer: [], from: 3 });
});

test('another message, a second one, or one that comes twice is not ours', () => {
  const other = { role: 'user', content: [text('Lies!\n')] };
  assert.equal(sent({ user: other })!.ours, false);
  assert.equal(sent({ notes: [note, note] })!.ours, false);
  assert.equal(sent({ notes: [{ ...note, role: 'user' }] })!.ours, false);
  assert.equal(sent({ tail: [hashOf(ours), hashOf(ours), hashOf(note)] })!.ours, false);
  assert.equal(sent({ tail: [hashOf(note), hashOf(ours)] })!.ours, false);
  assert.equal(sent({ notes: [] })!.ours, true);
});

test('what the records can\'t show counts as unknown', () => {
  const unknown: Record<string, Way> = {
    'a tool': { shape: { ...shape, tools: [{ name: 'Bash' }] } }, 'a field more': { shape: { ...shape, documents: [] } }, 'a setting more': { params: { mcp_servers: [] } },
    'a part that is missing': { blobs: [] }, 'a part that was changed': { blobs: [{ type: 'api-request-blob', hash: hashOf(note), message: ours }] },
    'a picture': { notes: [{ role: 'system', content: [{ type: 'image' }] }] }, 'a text without blocks': { notes: [{ role: 'system', content: 'x' }] },
    'a request about something else': { more: [{ type: 'api-request', shapeHash: hashOf(shape), params: {}, keep: 1, tail: [] }] },
    'a request that keeps what wasn\'t there': { more: [{ type: 'api-request', shapeHash: hashOf(shape), params: {}, keep: 5, tail: [] }] },
  };
  for (const [what, way] of Object.entries(unknown)) assert.equal(sent(way), null, what);
  for (const gone of ['api-request', 'api-request-shape']) assert.equal(sentBy((records() as { type: string }[]).filter(({ type }) => type !== gone), 'Lies.\n', room), null, gone);
  assert.equal(sentBy([], 'Lies.\n', room), null);
});

test('the same request once more, after a broken line, is no other one', () => {
  assert.equal(sent({ more: [{ type: 'api-request', shapeHash: hashOf(shape), params: {}, keep: 2, tail: [] }] })!.ours, true);
});

test('rooms, days and the cut into blocks don\'t count, and every other word does', () => {
  assert.deepEqual(linesOf(['a\nb', "Today's date is 2027-01-02."], '/x/one'), linesOf(['a', '\nb', "Today's date is 2028-03-04."], '/x/two'));
  assert.deepEqual(apart(['a', 'b', 'b'], ['b', 'c']), { more: ['c'], fewer: ['a', 'b'], from: 0 });
});

test('the same lines in another order are not the same', () => {
  assert.deepEqual(apart(['a', 'b', 'c'], ['a', 'c', 'b']), { more: [], fewer: [], from: 1 });
  assert.deepEqual(apart(['a', 'b', 'b'], ['a', 'b']), { more: [], fewer: ['b'], from: 2 });
  assert.equal(apart(['a', 'b', 'b'], ['a', 'b', 'b']).from, null);
});
