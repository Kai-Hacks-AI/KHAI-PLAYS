import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { interpretRun, isHelpRequest } from '@kaihacksai/kaal-shares';

const command = fileURLToPath(new URL('./for-the-runner.ts', import.meta.url));
const guid = '3f1b6a52-8c0d-4e7a-9b11-5d2f0c9e7a44';
const known = { owner: 'playhouses/example/playhouse.md', language: 'da', guid };
const chapters = '## Taxonomy\n\nEt menneske.\n\n## Owner\n\nSin mor.\n\n## Projection\n\nLav stemme.\n\n## Action\n\nHun rejser sig.\n\n## Shadow\n\nDet ved hun ikke.\n\n## Tell\n\nHælen.\n';
const page = `# Jette: en prøve\n\nTørt, "muntert" og kort\n\n${chapters}`;

type Finding = { path?: string; line: number; part: 'prose' | 'technical'; message: string };
type Detail = { file?: string; pageLines?: (number | null)[]; findings: Finding[] };

function run(args: string[], input = '', cwd?: string) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [command, ...args], { input, encoding: 'utf8', cwd });
  assert.equal(stderr, '');
  const read = interpretRun({ exit: status, stdout });
  assert.deepEqual(read.problems, []);
  return { outcome: read.outcome, detail: read.result!.detail as Detail, says: read.result!.diagnostics.map(({ message }) => message).join('\n') };
}
const compose = (asked: Record<string, unknown>) => run(['compose'], JSON.stringify({ type: 'persona', page, known, ...asked }));
function folder(t: TestContext) {
  const path = mkdtempSync(join(tmpdir(), 'khai-runner-'));
  t.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

test('a page of prose becomes a file, and nothing in the prose changes', () => {
  const { outcome, detail } = compose({});
  assert.equal(outcome, 'PASS');
  assert.equal(detail.file, `---\ntitle: "Jette: en prøve"\ntype: persona\nlanguage: da\nvoice: Tørt, "muntert" og kort\nowner: playhouses/example/playhouse.md\nguid: ${guid}\n---\n\n${chapters}`);
  assert.deepEqual(detail.findings, []);
});

test('the same page and the same knowledge always make the same file', () => {
  assert.equal(compose({}).detail.file, compose({}).detail.file);
});

test('each line of the file knows its line on the page, and the technical ones have none', () => {
  const { file, pageLines } = compose({}).detail;
  const [lines, own] = [file!.split('\n'), page.split('\n')];
  assert.equal(pageLines!.length, lines.length);
  assert.equal(pageLines![lines.indexOf('type: persona')], null);
  assert.equal(pageLines![lines.findIndex(line => line.startsWith('title:'))], 1);
  assert.equal(pageLines![lines.findIndex(line => line.startsWith('voice:'))], 3);
  lines.forEach((line, at) => { if (/^#|menneske|Hælen/.test(line)) assert.equal(own[pageLines![at]! - 1], line); });
});

test('the voice may be missing, and then the file has none', () => {
  const { outcome, detail } = compose({ page: `# Jette\n\n${chapters}` });
  assert.equal(outcome, 'PASS');
  assert.doesNotMatch(detail.file!, /voice/u);
});

test('an owner may be left out only by saying so', () => {
  assert.doesNotMatch(compose({ known: { ...known, owner: null } }).detail.file!, /owner/u);
  const silent = compose({ known: { language: 'da', guid } });
  assert.equal(silent.outcome, 'ERROR');
  assert.match(silent.says, /owner/u);
});

test('what the runner has to know and does not is an error and no finding', () => {
  for (const [name, value] of [['language', undefined], ['language', ''], ['language', 'da\ntype: play'], ['guid', undefined], ['guid', 'new'], ['owner', '']] as const) {
    const { outcome, says } = compose({ known: { ...known, [name]: value } });
    assert.equal(outcome, 'ERROR', `${name} ${JSON.stringify(value)}`);
    assert.match(says, new RegExp(name, 'u'));
  }
  assert.equal(compose({ known: { ...known, colour: 'blue' } }).outcome, 'ERROR');
});

test('a page without its form is told what a page looks like, in words an author can use', () => {
  const cases: [string, number, RegExp][] = [
    [`---\ntitle: Jette\n---\n\n${chapters}`, 1, /technical lines/u],
    [chapters, 1, /title/u],
    ['', 1, /title/u],
    [`#\n\n${chapters}`, 1, /title/u],
    [`# Jette\n\nEn linje.\n\nEn til.\n\n${chapters}`, 5, /one line/u],
    [`# Jette\n\nEn linje\nog en til.\n\n${chapters}`, 4, /one line/u],
    ['# Jette\n\nKun en linje.\n', 1, /chapter/u],
  ];
  for (const [text, line, message] of cases) {
    const { outcome, detail } = compose({ page: text });
    assert.equal(outcome, 'FAIL', text.slice(0, 30));
    assert.equal(detail.file, undefined);
    assert.equal(detail.findings.length, 1);
    assert.equal(detail.findings[0].line, line, text.slice(0, 30));
    assert.equal(detail.findings[0].part, 'prose');
    assert.match(detail.findings[0].message, message);
    assert.doesNotMatch(detail.findings[0].message, /YAML|front matter|metadata/iu);
  }
});

test('a title that looks like something else stays a title', () => {
  for (const title of ['12', 'true', 'null', '- Jette', '"Jette"', 'Jette # to', '2026-12-30', "Jette's", '[Jette]', '&a']) {
    const { outcome, detail } = compose({ page: `# ${title}\n\n${chapters}` });
    assert.equal(outcome, 'PASS', title);
    const line = detail.file!.split('\n')[1];
    assert.match(line, /^title: /u);
    assert.ok(line.includes(title.replaceAll('"', '\\"')) || line.includes(title), line);
  }
});

test('Windows line ends on the page make the same file', () => {
  assert.equal(compose({ page: page.replaceAll('\n', '\r\n') }).detail.file, compose({}).detail.file);
});

test('a type that needs more than a page can be checked and not made', () => {
  const { outcome, says } = compose({ type: 'play' });
  assert.equal(outcome, 'ERROR');
  assert.match(says, /play/u);
  assert.equal(compose({ type: 'promptbook' }).outcome, 'ERROR');
});

test('what was made passes the check, for each type that can be made', t => {
  const at = folder(t);
  const { types } = JSON.parse(readFileSync(new URL('../runner.json', import.meta.url), 'utf8')) as { types: Record<string, { prose: string; lines?: string }> };
  const made = Object.entries(types).filter(([, { lines }]) => lines).map(([type, { prose }]) => {
    const names = readFileSync(new URL(`../${prose}`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').split('\n').filter(line => line.startsWith('## '));
    const { outcome, detail } = compose({ type, page: `# Prøve\n\nKort\n\n${names.map(name => `${name}\n\n- [ ] Noget.\n`).join('\n')}` });
    assert.equal(outcome, 'PASS', type);
    writeFileSync(join(at, `${type}.md`), detail.file!);
    return `${type}.md`;
  });
  assert.equal(made.length, 8);
  const { outcome, detail } = run(['check', ...made], '', at);
  assert.equal(outcome, 'PASS');
  assert.deepEqual(detail.findings, []);
});

test('a finding says whether it is about the prose or about the technical lines', t => {
  const at = folder(t);
  const good = compose({}).detail.file!;
  writeFileSync(join(at, 'chapter.md'), good.replace('## Shadow', '## Skygge'));
  writeFileSync(join(at, 'empty.md'), good.replace('Det ved hun ikke.\n', ''));
  writeFileSync(join(at, 'type.md'), good.replace('type: persona', 'type: human'));
  writeFileSync(join(at, 'title.md'), good.replace(/^title: .*\n/mu, ''));
  writeFileSync(join(at, 'none.md'), chapters);
  const { outcome, detail } = run(['check', 'chapter.md', 'empty.md', 'type.md', 'title.md', 'none.md'], '', at);
  assert.equal(outcome, 'FAIL');
  const parts = (path: string) => [...new Set(detail.findings.filter(one => one.path === path).map(({ part }) => part))];
  assert.deepEqual(['chapter.md', 'empty.md', 'type.md', 'title.md', 'none.md'].map(parts), [['prose'], ['prose'], ['technical'], ['technical'], ['technical']]);
  assert.equal(good.split('\n')[detail.findings.find(({ path }) => path === 'empty.md')!.line - 1], '## Shadow');
});

test('a finding about the prose leads back to the page', () => {
  const text = page.replace('Det ved hun ikke.\n', '');
  const { file, pageLines } = compose({ page: text }).detail;
  const at = file!.split('\n').indexOf('## Shadow');
  assert.equal(text.split('\n')[pageLines![at]! - 1], '## Shadow');
});

test('a file that cannot be read, no file, or another word is an error', t => {
  const at = folder(t);
  assert.equal(run(['check', 'nowhere.md'], '', at).outcome, 'ERROR');
  assert.equal(run(['check']).outcome, 'ERROR');
  assert.equal(run(['write']).outcome, 'ERROR');
  assert.equal(run([]).outcome, 'ERROR');
  assert.equal(run(['compose'], 'no JSON').outcome, 'ERROR');
});

test('it explains itself', () => {
  assert.ok(isHelpRequest(['--help']));
  const { status, stdout } = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  assert.equal(status, 0);
  assert.match(stdout, /compose/u);
});
