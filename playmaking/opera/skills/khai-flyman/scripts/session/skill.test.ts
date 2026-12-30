import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { asProse } from './message.ts';
import { Stop } from './authorization.ts';
import { emptyFolder } from './fixture.ts';
import { check, compose, readSkill } from './skill.ts';
import { behind, folderOf, playwright } from './writing-fixture.ts';

const stops = (words: RegExp) => (error: unknown) => error instanceof Stop && words.test(error.message) || assert.fail(String(error));
const known = { language: 'da', owner: null, guid: 'x' };

function invented(t: TestContext, command?: string) {
  const runner = emptyFolder(t);
  mkdirSync(join(runner, 'node_modules'));
  writeFileSync(join(runner, 'node_modules', '.package-lock.json'), '{"packages":{"node_modules/tool":{"version":"1.0.0","integrity":"sha512-right"}}}');
  const files = new Map(Object.entries(behind(playwright)).map(([path, text]) => [path.slice(folderOf(playwright.name).length + 1), Buffer.from(text)]));
  if (command) files.set('scripts/for-the-runner.ts', Buffer.from(command));
  return readSkill(playwright.name, files, runner);
}
const answers = (outcome: string, detail: object, more = '') => `${more}console.log(JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'x', kind: 'deterministic', execution: 'COMPLETED', diagnostics: [], outcome: '${outcome}', detail: ${JSON.stringify(detail)} })); process.exitCode = ${outcome === 'PASS' ? 0 : 1};\n`;

test('it makes a file and checks it, and knows which line is which', t => {
  const skill = invented(t);
  const made = compose(skill, { type: 'position', page: '# Først\n\nGAP\n', known }, process.env);
  assert.ok('file' in made);
  const at = made.file.split('\n').indexOf('GAP');
  assert.equal(made.pageLines[at], 3);
  assert.deepEqual(check(skill, new Map([['a/b.md', made.file]]), process.env), [{ path: 'a/b.md', line: at + 1, part: 'prose', message: 'Here something is missing.' }]);
});

test('the command gets no login and none of our variables', t => {
  const skill = invented(t, answers('FAIL', { findings: [{ line: 1, part: 'prose', message: 'x' }] }, 'if (process.env.SECRET || process.env.HTTPS_PROXY) throw new Error("seen");\n'));
  assert.ok('findings' in compose(skill, { type: 'position', page: '', known }, { ...process.env, SECRET: 'x', HTTPS_PROXY: 'http://x' }));
});

test('an answer of another form is a failure and never a finding', t => {
  const ask = (command: string) => () => compose(invented(t, command), { type: 'position', page: '', known }, process.env);
  const finding = { line: 1, part: 'prose', message: 'x' };
  for (const [command, words] of [
    [';', /itself failed/], ['console.log("no JSON");', /itself failed/], ['throw new Error("no");', /itself failed/], [answers('FAIL', { findings: [finding] }).replace('process.exitCode = 1', 'process.exitCode = 0'), /itself failed/],
    [answers('FAIL', { findings: [] }), /another form/], [answers('PASS', { findings: [finding] }), /another form/], [answers('FAIL', {}), /another form/],
    [answers('FAIL', { findings: [{ ...finding, part: 'taste' }] }), /another form/], [answers('FAIL', { findings: [{ ...finding, line: 0 }] }), /another form/], [answers('FAIL', { findings: [{ ...finding, message: 'a\nb' }] }), /another form/],
    [answers('PASS', { findings: [], file: 'a\nb', pageLines: [1] }), /which line/], [answers('PASS', { findings: [] }), /which line/],
    [answers('FAIL', { findings: [{ ...finding, message: 'HERE' }] }).replace('"HERE"', 'process.cwd()'), /folder of this computer/],
  ] as const) assert.throws(ask(command), stops(words), command);
  assert.throws(() => check(invented(t, answers('FAIL', { findings: [{ ...finding, path: 'other.md' }] })), new Map([['a.md', 'x']]), process.env), stops(/nobody showed it/));
});

test('what an author gets is prose, and a Skill keeps the two lines by which it is found', () => {
  const prose = (path: string, text: string) => asProse({ path, sha256: '', bytes: Buffer.from(text) }).toString('utf8');
  assert.equal(prose('a/x.md', '---\ntitle: "Et hus"\nvoice: Tørt\nowner: a/b.md\n---\n\n## Has\n\nEn dør.\n'), '# Et hus\n\nTørt\n\n## Has\n\nEn dør.\n');
  assert.equal(prose('a/x.md', '# Uden\n\nlinjer.\n'), '# Uden\n\nlinjer.\n');
  assert.equal(prose('playmaking/opera/skills/a/SKILL.md', '---\nname: a\ndescription: "Does: this"\nlicense: X\n---\n\nWork.\n'), '---\nname: a\ndescription: "Does: this"\n---\n\nWork.\n');
  assert.throws(() => prose('playmaking/opera/skills/a/SKILL.md', '---\nname: a\n---\n\nWork.\n'), stops(/no description/));
});
