import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { findResearching } from './accepted.ts';
import { readAuthorization, readPlaying, readResearching, roleIn, Stop } from './authorization.ts';
import { folder, page, sha256, unit } from './fixture.ts';
import { layOutResearch } from './message.ts';
import { added, assignment, position, researchingAuthorization, researchingStage, skillPage, type ResearchingForm } from './researching-fixture.ts';

const pins = { pin: 'a'.repeat(40), harness: 'b'.repeat(40) };
const read = (form: Partial<ResearchingForm> = {}) => readResearching(researchingAuthorization({ ...pins, ...form }));
const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const refused = (form: Partial<ResearchingForm>, words: RegExp) => assert.throws(() => read(form), stops(words));

test('the authorization names how often it may search, how many pages it may open, and who holds it', () => {
  const { session } = read();
  assert.deepEqual([session.searches, session.pages, session.position, session.reserve], [5, 4, position, 1]);
  assert.equal(roleIn(researchingAuthorization(pins)), 'researching');
  for (const own of [`${unit}/company/dramaturg.md`, `${unit}/company/dramaturgie.md`]) assert.equal(read({ paths: [own, assignment] }).session.position, own);
});

test('only the Dramaturg gets the web', () => {
  refused({ paths: [assignment] }, /only the Position of a Dramaturg may search the web/);
  for (const other of [`${unit}/company/narrator.md`, `${unit}/personas/dramaturg.md`]) refused({ paths: [other, assignment] }, /only the Position of a Dramaturg/);
  for (const other of ['company/critic.md', 'playhouses/grimm/company/dramaturg.md', 'company/README.md']) refused({ paths: [position, other, assignment] }, /must not reach/);
  refused({ paths: [position, `${unit}/company/dramaturg.md`, assignment] }, /exactly one Position/);
  // No other kind of session can name these tools.
  const as = (role: string) => researchingAuthorization({ ...pins, change: text => text.replace('role: researching', `role: ${role}`).replace('  researching: 1', `  ${role}: 1`) });
  assert.throws(() => readAuthorization(as('reading')), stops(/a reading has no tool/));
  assert.throws(() => readPlaying(as('playing')), stops(/a play has no tool/));
});

test('what is wrong in it is said', () => {
  const change = (from: string, to: string) => ({ change: (text: string) => text.replace(from, to) });
  refused(change('tools: [search, open]', 'tools: [search, open, Bash]'), /its tools are not search, open/);
  refused(change('searches: 5', 'searches: 0'), /searches is no whole number/);
  refused(change('pages: 4', 'pages: 4000'), /pages is no whole number/);
  refused(change('    pages: 4\n', ''), /pages is missing/);
  refused(change('Claude Code 2.1.358', 'Codex 0.179.0'), /needs Claude Code/);
  refused({ paths: [position] }, /exactly one page that says what to look for/);
  refused({ paths: [assignment, `${folder}/dramaturg-more.md`, position] }, /exactly one page/);
  for (const path of [`${folder}/reading-danish.md`, `${folder}/authorizations/auth-005.md`, `${unit}/sourcebook.md`, 'playmaking/opera/skills/khai-critic/SKILL.md', 'playmaking/opera/skills/khai-dramaturg/scripts/x.md']) refused({ paths: [path, position, assignment] }, /must not reach/);
});

const find = (t: TestContext, form: Partial<ResearchingForm> = {}, more: Record<string, string> = {}) => {
  const { clone, runner, authorizeResearching } = researchingStage(t, more);
  authorizeResearching(form);
  return () => findResearching({ clone, runner, unit, id: 'auth-006' });
};

test('the Skill, the page of the Position and the assignment arrive as one message, without what is for tools', t => {
  const { text } = layOutResearch(find(t)());
  assert.equal(text, '# Dramaturg\n\nResearch before the first page.\n\n# Dramaturg\n\n## Has\n\nFinished works, side by side.\n\nFind ud af, hvad en lygtetænder brugte i 1846. Nævn hver side, som du bygger på.\n');
});

test('a page that is called like the Position and is none gives nothing', t => {
  const other = page('Dramaturg', '## Has\n\nNothing.', 'type: persona\n');
  assert.throws(find(t, { hashes: { [position]: sha256(other) } }, { [position]: other }), stops(/is no Position/));
  assert.ok(added[skillPage]);
});
