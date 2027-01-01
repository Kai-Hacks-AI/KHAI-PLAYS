import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { Refused, write, type Envelope } from './envelope.ts';
import { expectRegister, formOf, notesOn, readLine, type Entry, type Holding, type Pages } from './register.ts';

const id = (n: number) => `${String(n).padStart(8, '0')}-0000-4000-8000-000000000000`;
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const page = (type: string, words = 'Words.') => `---\ntitle: T\ntype: ${type}\nlanguage: en\n---\n\n${words}\n`;
const [then, today] = ['1'.repeat(40), '2'.repeat(40)];
const critic = 'company/critic.md';
const ear = 'playhouses/andersen/personas/ear.md';

/** The pages of two commits. The older one is the first, and today's is the second. */
const library = (now: Record<string, string>, before: Record<string, string> = now): Pages => ({
  now: path => now[path] === undefined ? undefined : Buffer.from(now[path]),
  at: (commit, path) => { const text = (commit === today ? now : commit === then ? before : {})[path]; return text === undefined ? undefined : Buffer.from(text); },
});
const house = library({ [critic]: page('position'), [ear]: page('persona'), 'company/README.md': page('overview') });
const position = { 'position-sha256': sha(page('position')), 'position-commit': today };
const through = { through: ear, 'through-sha256': sha(page('persona')), 'through-commit': today };
const cast = { ...position, persona: ear, 'persona-sha256': sha(page('persona')), 'persona-commit': today };
const agent = (n: number, more: Envelope = {}): Envelope => ({ agent: `agent-${n}`, 'runs-on': 'Claude Opus 5.6 in Claude Code', ...more });
const forAll = { for: 'open' };

type Said = [address: string, step: string, fields?: Envelope];
/** Lines in the order in which they were said. The n-th has the identity n. The last `fresh` ones are new. */
function lines(said: Said[], fresh = said.length): Entry[] {
  const count = new Map<string, number>();
  return said.map(([address, step, fields = {}], at) => {
    const number = (count.get(address) ?? 0) + 1;
    count.set(address, number);
    const text = write('line', { id: id(at + 1), address, step, sent: `2026-12-30T08:${String(at).padStart(2, '0')}:00Z`, ...fields }, 'Words.\n');
    return { line: readLine(`company/register/${address}/${number}.md`, Buffer.from(text)), fresh: at >= said.length - fresh };
  });
}
const none = () => [];
const judge = (said: Said[], { pages = house, fresh, open = none as (address: string) => string[] }: { pages?: Pages; fresh?: number; open?: (address: string) => string[] } = {}) =>
  new Map(expectRegister(lines(said, fresh), pages, open).map(one => [one.address, one]));
const refused = (said: Said[], why: RegExp, more = {}) => assert.throws(() => judge(said, more), (error: unknown) => error instanceof Refused && why.test(error.message) && Boolean(error.path), String(why));

const opened: Said = ['ear', 'opened', { ends: 'both texts are read' }];
const seat: Said[] = [opened, ['ear', 'assigned', agent(1, forAll)]];
const chair: Said[] = [['critic', 'assigned', agent(1, position)]];

test('the four forms are worked out, and no file says which one applies', () => {
  const form = (one: Holding | undefined) => formOf(one!, house);
  assert.equal(form(judge(seat).get('ear')), 'Work ← Agent');
  assert.equal(form(judge(chair).get('critic')), 'Work ← Position ← Agent');
  assert.equal(form(judge([opened, ['ear', 'assigned', agent(1, { ...forAll, ...through })]]).get('ear')), 'Work ← Persona ← Agent');
  assert.equal(form(judge([['critic', 'cast', cast], ['critic', 'assigned', agent(1, position)]]).get('critic')), 'Work ← Position ← Persona ← Agent');
  assert.equal(form(judge([opened]).get('ear')), 'vacant');
  assert.equal(form(judge([['critic', 'cast', cast]]).get('critic')), 'vacant');
});

test('one agent at a time acts for an address, and only a handover replaces it', () => {
  refused([...seat, ['ear', 'assigned', agent(2, forAll)]], /agent-1 is assigned here.*handed-over/);
  const after = judge([...seat, ['ear', 'handed-over', agent(2, { ...forAll, replaces: id(2) })]]).get('ear')!;
  assert.equal(after.assignment?.agent, 'agent-2');
  refused([...seat, ['ear', 'handed-over', agent(2, { ...forAll, replaces: id(1) })]], /isn't the open assignment/);
  refused([...seat, ['ear', 'handed-over', agent(1, { ...forAll, replaces: id(2) })]], /same agent.*remit-changed/);
  refused([opened, ['ear', 'handed-over', agent(2, { ...forAll, replaces: id(1) })]], /Nobody is assigned here/);
  const left = judge([...seat, ['ear', 'ended', { assignment: id(2) }]]).get('ear')!;
  assert.equal(left.assignment, undefined);
  refused([opened, ['ear', 'ended', { assignment: id(1) }]], /Nobody is assigned here/);
  assert.equal(judge([...seat, ['ear', 'ended', { assignment: id(2) }], ['ear', 'assigned', agent(2, forAll)]]).get('ear')!.assignment?.agent, 'agent-2');
});

test('an address has to be there first, as a temporary seat or as the page of a Position', () => {
  refused([['ear', 'assigned', agent(1, forAll)]], /no address.*"opened"/);
  refused([['critic', 'opened', { ends: 'never' }]], /page of a Position/);
  refused([['readme', 'assigned', agent(1, forAll)]], /no address/);
  refused([opened, opened], /exists already/);
});

test('an assignment says what it is for: at a temporary seat with "for", and for a Position with its page', () => {
  refused([opened, ['ear', 'assigned', agent(1)]], /"for"/);
  refused([opened, ['ear', 'assigned', agent(1, { ...forAll, ...position })]], /no page of a Position/);
  refused([['critic', 'assigned', agent(1)]], /"position-sha256"/);
  refused([['critic', 'assigned', agent(1, { ...position, ...forAll })]], /page says what it is for/);
  refused([['critic', 'assigned', agent(1, { ...position, 'position-sha256': sha('x') })]], /isn't the page/);
  const pages = library({ [critic]: page('position', 'New.') }, { [critic]: page('position') });
  refused([['critic', 'assigned', agent(1, { ...position, 'position-commit': then })]], /has changed since/, { pages });
  refused([['critic', 'assigned', agent(1, { ...position, 'position-commit': '3'.repeat(40) })]], /never had/);
});

test('a Persona comes into a Position only by a casting', () => {
  refused([['critic', 'assigned', agent(1, { ...position, ...through })]], /casting/);
  refused([opened, ['ear', 'assigned', agent(1, { ...forAll, through: ear })]], /"through-sha256"/);
  refused([opened, ['ear', 'assigned', agent(1, { ...forAll, ...through, through: critic, 'through-sha256': sha(page('position')) })]], /no page of a Persona/);
  refused([opened, ['ear', 'cast', cast]], /no page of a Position/);
  refused([['critic', 'cast', { ...cast, 'persona-sha256': sha('x') }]], /isn't the page/);
  // She may be cast in a version that isn't the newest. The casting names the commit where it lies.
  const pages = library({ [critic]: page('position'), [ear]: page('persona', 'New.') }, { [critic]: page('position'), [ear]: page('persona') });
  const held = judge([['critic', 'cast', { ...cast, 'persona-commit': then }]], { pages }).get('critic')!;
  assert.deepEqual(notesOn(held, pages), ['the page of the Persona has changed since the casting']);
});

test('a casting and its end both ask for a new assignment', () => {
  const both: Said[] = [...chair, ['critic', 'cast', cast]];
  assert.equal(judge(both).get('critic')!.assignment, undefined);
  assert.equal(judge([...both, ['critic', 'assigned', agent(1, position)]]).get('critic')!.assignment?.agent, 'agent-1');
  const gone = judge([...both, ['critic', 'assigned', agent(1, position)], ['critic', 'uncast', { casting: id(2) }]]).get('critic')!;
  assert.deepEqual([gone.assignment, gone.casting], [undefined, undefined]);
  refused([...chair, ['critic', 'uncast', { casting: id(1) }]], /Nobody is cast here/);
  refused([...both, ['critic', 'cast', cast]], /"replaces"/);
  assert.equal(judge([...both, ['critic', 'cast', { ...cast, replaces: id(2) }]]).get('critic')!.casting?.id, id(3));
});

test('when a Position comes while a Persona works there, her assignment stays open and is named', () => {
  const pages = library({ 'company/ear.md': page('position'), [ear]: page('persona') });
  const said: Said[] = [opened, ['ear', 'assigned', agent(1, { ...forAll, ...through })]];
  const held = judge(said, { pages, fresh: 0 }).get('ear')!;
  assert.equal(held.assignment?.agent, 'agent-1');
  assert.deepEqual(notesOn(held, pages), ["a Position has come, and she isn't cast"]);
  refused(said, /casting/, { pages, fresh: 1 });
});

test('a changed remit ends one assignment and begins another for the same agent, and says everything again', () => {
  const said: Said[] = [opened, ['ear', 'assigned', agent(1, { ...forAll, ...through })]];
  const now = judge([...said, ['ear', 'remit-changed', agent(1, { for: ['company/songs'], replaces: id(2) })]]).get('ear')!;
  assert.deepEqual([now.assignment?.id, now.assignment?.for, now.assignment?.through], [id(3), ['company/songs'], undefined]);
  refused([...said, ['ear', 'remit-changed', agent(2, { ...forAll, replaces: id(2) })]], /same agent/);
  refused([...said, ['ear', 'remit-changed', agent(1, { replaces: id(2) })]], /"for"/);
});

test('a name belongs to one agent as long as it is at work', () => {
  const second: Said[] = [['critic', 'assigned', agent(1, position)], ...seat];
  assert.equal(judge(second.map(([address, step, fields]) => [address, step, fields])).size, 2);
  const other = agent(1, { ...forAll, 'runs-on': 'something else' });
  refused([...chair, opened, ['ear', 'assigned', other]], /agent-1 .*runs on/);
  judge([...chair, ['critic', 'ended', { assignment: id(1) }], opened, ['ear', 'assigned', other]]);
});

const lasting = { 'goes-with': 'address', post: ['commissioned'], ends: 'the Owner withdraws it' };
const mine = { assignment: id(2), post: [], ends: 'the reading is done' };

test('a grant of the assignment ends with it, and one of the address has to be named or withdrawn', () => {
  const both: Said[] = [...seat, ['ear', 'granted', lasting], ['ear', 'granted', mine]];
  assert.deepEqual(judge(both).get('ear')!.grants.map(one => one.id), [id(3), id(4)]);
  const next = (more: Envelope): Said => ['ear', 'handed-over', agent(2, { ...forAll, replaces: id(2), ...more })];
  refused([...both, next({})], new RegExp(`${id(3)}.*named.*withdrawn`));
  refused([...both, next({ grants: [id(3), id(4)] })], /ends with the assignment/);
  refused([...both, next({ grants: [id(3), id(9)] })], /no open grant/);
  assert.deepEqual(judge([...both, next({ grants: [id(3)] })]).get('ear')!.grants.map(one => one.id), [id(3)]);
  assert.deepEqual(judge([...both, ['ear', 'withdrawn', { grant: id(3) }], next({})]).get('ear')!.grants, []);
  // It rests while nobody is there, and the next assignment names it.
  const vacant: Said[] = [...both, ['ear', 'ended', { assignment: id(2) }]];
  assert.deepEqual(judge(vacant).get('ear')!.grants.map(one => one.id), [id(3)]);
  refused([...vacant, ['ear', 'assigned', agent(2, forAll)]], /named/);
  refused([...both, ['ear', 'remit-changed', agent(1, { ...forAll, replaces: id(2) })]], /named/);
});

test('a grant says what it goes with, and what it covers', () => {
  const grant = (fields: Envelope): Said[] => [...seat, ['ear', 'granted', fields]];
  judge(grant({ 'goes-with': 'assignment', ...mine }));
  refused(grant({ post: [], ends: 'x' }), /"assignment"/);
  refused(grant({ ...mine, assignment: id(1) }), /isn't the open assignment/);
  refused(grant({ ...lasting, assignment: id(2) }), /goes with the address/);
  refused(grant({ ...mine, post: ['sung'] }), /no kind of record "sung"/);
  assert.throws(() => grant({ ...mine, post: ['commissioned', 'commissioned'] }) && lines(grant({ ...mine, post: ['closed', 'closed'] })), /twice/);
  assert.deepEqual(judge(grant({ ...mine, for: ['company/songs'], once: 'true' })).get('ear')!.grants[0].for, ['company/songs']);
});

test('a grant for one act is spent once, also if the act went wrong', () => {
  const once: Said[] = [...seat, ['ear', 'granted', { ...mine, once: 'true' }]];
  const used: Said = ['ear', 'used', { grant: id(3), act: 'one reading, which failed' }];
  assert.deepEqual(judge([...once, used]).get('ear')!.grants, []);
  refused([...once, used, used], /no open grant/);
  refused([...seat, ['ear', 'granted', mine], used], /isn't for one act/);
  refused([...once, ['critic', 'assigned', agent(1, position)], ['critic', 'withdrawn', { grant: id(3) }]], /no open grant/);
});

test('a temporary seat retires when nothing is left open, and its name is never used again', () => {
  const open = (address: string) => address === 'ear' ? [id(70), id(71)] : [];
  const said: Said[] = [...chair, opened, ['ear', 'assigned', agent(2, forAll)], ['ear', 'granted', { ...lasting }]];
  const away = (list: string[]): Said => ['ear', 'retired', { 'hands-on': list }];
  const all = [`${id(70)}=critic`, `${id(71)}=critic`];
  const gone = judge([...said, away(all)], { open }).get('ear')!;
  assert.deepEqual([gone.assignment, gone.grants, formOf(gone, house)], [undefined, [], 'retired']);
  refused([...said, away(all.slice(1))], new RegExp(`${id(70)}.*open`), { open });
  refused([...said, ['ear', 'retired']], /open/, { open });
  refused([...said, away([...all, `${id(72)}=critic`])], /isn't open/, { open });
  refused([...said, away([all[0], `${id(71)}=postmaster`])], /Nobody holds "postmaster"/, { open });
  refused([...said, away([all[0], `${id(71)}=ear`])], /itself/, { open });
  refused([...said, away(all), opened], /retired.*never used again/, { open });
  refused([...chair, ['critic', 'retired']], /Position/);
  // What had arrived isn't asked again, since the open work of that day is no longer the one of today.
  judge([...said, away(all.slice(1))], { open, fresh: 0 });
  judge([...said, ['ear', 'retired']]);
});

test('a line has the fields of its step and no others, and holds nothing private', () => {
  const read = (step: string, fields: Envelope, body = 'Words.\n', path = 'company/register/ear/1.md') =>
    readLine(path, Buffer.from(write('line', { id: id(1), address: 'ear', step, sent: '2026-12-30T08:00:00Z', ...fields }, body)));
  const wrong = (why: RegExp, ...given: Parameters<typeof read>) => assert.throws(() => read(...given), (error: unknown) => error instanceof Refused && why.test(error.message) && Boolean(error.path), String(why));
  read('opened', { ends: 'both texts are read' });
  wrong(/no step "born"/, 'born', {});
  wrong(/"ends"/, 'opened', {});
  wrong(/no "agent"/, 'opened', { ends: 'x', agent: 'agent-1' });
  wrong(/"runs-on"/, 'assigned', { agent: 'agent-1', for: 'open' });
  for (const path of ['company/register/ear/01.md', 'company/register/ear/0.md', 'company/register/Ear/1.md', 'company/register/1.md', 'company/register/ear/1.txt']) wrong(/path/, 'opened', { ends: 'x' }, 'Words.\n', path);
  wrong(/address "ear".*"critic"/, 'opened', { ends: 'x' }, 'Words.\n', 'company/register/critic/1.md');
  for (const text of ['Ask nobody@example.org.', 'It runs in https://claude.ai/code/session_01Abc.', 'The key is sk-ant-oat01-xyz.', 'On behalf of @somebody.']) wrong(/public/, 'opened', { ends: 'x' }, `${text}\n`);
  wrong(/public/, 'assigned', agent(1, { ...forAll, 'runs-on': 'the account of nobody@example.org' }));
  for (const name of ['kai', 'agent-0', 'Agent-1', 'agent-01']) assert.throws(() => write('line', { id: id(1), address: 'ear', step: 'assigned', sent: '2026-12-30T08:00:00Z', ...agent(1), agent: name }, 'Words.\n'), /agent-7/, name);
});

test('the lines of an address follow each other, and an identity stands for one', () => {
  const [first, second] = lines(seat);
  const refuse = (entries: Entry[], why: RegExp) => assert.throws(() => expectRegister(entries, house, none), (error: unknown) => error instanceof Refused && why.test(error.message));
  refuse([second], /line 1 is missing/i);
  refuse([first, { ...second, line: { ...second.line, sent: '2026-12-30T07:00:00Z' } }], /before the line/);
  refuse([first, { ...second, line: { ...second.line, id: first.line.id } }], /identity/);
  assert.equal(expectRegister([second, first], house, none).length, 1);
});
