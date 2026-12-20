import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { interpretRun, problemsOf, type Result } from '@kaihacksai/kaal-shares';
import { renderHuman } from './edition.ts';

const script = (name: string) => fileURLToPath(new URL(`./${name}.ts`, import.meta.url));

function workspace(t: TestContext) {
  const cwd = mkdtempSync(join(tmpdir(), 'khai-flyman-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  return cwd;
}

function run(name: string, cwd: string, ...args: string[]) {
  const child = spawnSync(process.execPath, [script(name), ...args], { cwd, encoding: 'utf8' });
  assert.ifError(child.error);
  const last = child.stdout.trimEnd().split('\n').at(-1) ?? '';
  const interpreted = interpretRun({ exit: child.status, stdout: child.stdout });
  assert.equal(interpreted.invocation, 'REPORTED', `${child.stdout}\n${child.stderr}`);
  const result = JSON.parse(last) as Result;
  assert.deepEqual(problemsOf(result), []);
  return { status: child.status, result };
}

function git(cwd: string, ...args: string[]) {
  return execFileSync('git', ['-C', cwd, '-c', 'user.name=test', '-c', 'user.email=test@example.invalid', '-c', 'core.autocrlf=false', ...args], { encoding: 'utf8' });
}

function archive(t: TestContext) {
  const repo = workspace(t);
  git(repo, 'init', '-q');
  mkdirSync(join(repo, 'runs'));
  writeFileSync(join(repo, 'runs', 'transcript.md'), [
    '# Run', '', 'Performer · `1` · Commentary', '', 'Reading.', '', '## Turn', '',
    'Performer · `2`', '', 'The ferry is due.', '', '## Human', '', 'Human · `3`', '', 'I wait.', '',
  ].join('\n'));
  writeFileSync(join(repo, 'runs', 'input.md'), 'PROMPTBOOK\n');
  writeFileSync(join(repo, 'runs', 'session.json'), JSON.stringify({ s: [
    { label: 'a', input: 'OPENING', output: [{ phase: 'final_answer', text: 'Scene.' }] },
    { label: 'b', input: 'I step in.', output: [{ phase: 'final_answer', text: 'Reply.' }] },
  ] }));
  writeFileSync(join(repo, 'fixtures.json'), JSON.stringify({ play: { entry: 'play.md', files: [{ path: 'play.md', gitBlob: 'abc' }] } }));
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'archive');
  const config = join(repo, 'sources.json');
  writeFileSync(config, JSON.stringify({
    archiveRevision: 'HEAD', fixtureRevision: 'f', fixtures: 'fixtures.json',
    transcript: { performer: 'Performer', human: ['Human'], cuts: [], afterPerformanceSection: 'After the Performance' },
    sources: [
      { id: 't', extraction: 'transcript', format: 'transcript', human: 'actual', play: 'play', record: 'runs/transcript.md', promptbook: 'runs/input.md' },
      { id: 's', extraction: 'session', format: 'codex-session', turns: ['s'], human: 'simulated', play: 'play', record: 'runs/session.json', promptbook: 'runs/input.md' },
    ],
  }));
  return { repo, config };
}

test('prepare-sources writes the corpus, then --check passes on it and fails on a changed byte', t => {
  const { repo, config } = archive(t);
  const out = join(repo, 'corpus');
  const written = run('prepare-sources', repo, '--config', config, '--out', out);
  assert.equal(written.status, 0);
  assert.equal(written.result.outcome, 'PASS');
  const source = JSON.parse(readFileSync(join(out, 't', 'source.json'), 'utf8'));
  assert.deepEqual(source.messages.map((m: { role: string; phase: string | null }) => [m.role, m.phase]), [
    ['Performer', 'commentary'], ['Performer', 'final_answer'], ['Human', null],
  ]);
  assert.equal(readFileSync(join(out, 's', 'promptbook.md'), 'utf8'), 'OPENING');
  assert.equal(readFileSync(join(out, 't', 'promptbook.md'), 'utf8'), 'PROMPTBOOK\n');
  assert.equal(run('prepare-sources', repo, '--config', config, '--out', out, '--check').result.outcome, 'PASS');
  writeFileSync(join(out, 't', 'source.md'), readFileSync(join(out, 't', 'source.md'), 'utf8') + ' ');
  const changed = run('prepare-sources', repo, '--config', config, '--out', out, '--check');
  assert.equal(changed.status, 1);
  assert.equal(changed.result.outcome, 'FAIL');
  assert.deepEqual((changed.result.detail as { differing: string[] }).differing, ['t/source.md']);
});

test('prepare-sources reads committed blobs, not the working tree', t => {
  const { repo, config } = archive(t);
  const out = join(repo, 'corpus');
  run('prepare-sources', repo, '--config', config, '--out', out);
  writeFileSync(join(repo, 'runs', 'transcript.md'), 'uncommitted edit\r\n');
  assert.equal(run('prepare-sources', repo, '--config', config, '--out', out, '--check').result.outcome, 'PASS');
});

function corpus(t: TestContext) {
  const cwd = workspace(t);
  const source = {
    source: 'x', human: 'simulated', derivedFrom: 'r', derivedFromBlob: 'b', extraction: 'e',
    messages: [
      { id: 'm01', role: 'Performer', phase: 'commentary', text: 'Reading.' },
      { id: 'm02', role: 'Performer', phase: 'final_answer', text: 'Scene.' },
      { id: 'm03', role: 'Human', phase: null, text: 'I wait.' },
      { id: 'm04', role: 'Performer', phase: 'final_answer', text: 'Reply.' },
    ],
  };
  writeFileSync(join(cwd, 'source.json'), JSON.stringify(source));
  writeFileSync(join(cwd, 'turns.json'), JSON.stringify({ sources: { x: { authoredClose: 'm04', human: [{ message: 'm03', class: 'dramatic', position: 'before-close' }], operationalPerformer: [] } } }));
  return { cwd, source };
}

test('verify-edition captured reports PASS, then FAIL for a reworded Human turn', t => {
  const { cwd, source } = corpus(t);
  const passages = source.messages.map(m => ({
    edition: m.role === 'Human' ? renderHuman(m.text, 'simulated') : m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }],
  }));
  const write = (list: typeof passages) => {
    writeFileSync(join(cwd, 'edition.md'), list.map(p => p.edition).join('\n\n') + '\n');
    writeFileSync(join(cwd, 'record.json'), JSON.stringify({ passages: list, extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] }));
  };
  const args = ['captured', '--source', 'source.json', '--turns', 'turns.json', '--edition', 'edition.md', '--record', 'record.json'];
  write(passages);
  assert.equal(run('verify-edition', cwd, ...args).result.outcome, 'PASS');
  passages[2] = { ...passages[2], edition: renderHuman('I linger.', 'simulated') };
  write(passages);
  const failed = run('verify-edition', cwd, ...args);
  assert.equal(failed.status, 1);
  assert.ok(failed.result.diagnostics.some(d => d.code === 'HUMAN_TURNS'));
});

test('verify-edition captured takes the commission\'s rendering agreement and rejects any other value', t => {
  const { cwd, source } = corpus(t);
  const human = source.messages.find(m => m.role === 'Human')!;
  const passages = source.messages.map(m => ({
    edition: m.role === 'Human' ? 'The figure answers.' : m.text, treatment: m.role === 'Human' ? 'rendered' : 'kept', from: [{ message: m.id, span: m.text }],
  }));
  writeFileSync(join(cwd, 'edition.md'), passages.map(p => p.edition).join('\n\n') + '\n');
  writeFileSync(join(cwd, 'record.json'), JSON.stringify({ passages, extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] }));
  const args = ['captured', '--source', 'source.json', '--turns', 'turns.json', '--edition', 'edition.md', '--record', 'record.json'];
  assert.ok(!/["“]/u.test(human.text), 'the sample Human turn quotes no speech');
  assert.equal(run('verify-edition', cwd, ...args).result.outcome, 'FAIL', 'rendering is not permitted by default');
  assert.equal(run('verify-edition', cwd, ...args, '--human-rendering', 'permitted').result.outcome, 'PASS');
  const misused = run('verify-edition', cwd, ...args, '--human-rendering', 'yes');
  assert.equal(misused.status, 3);
  assert.equal(misused.result.execution, 'ERROR');
});

test('render-mechanical and assemble-live feed verify-edition live', t => {
  const { cwd, source } = corpus(t);
  const rendered = run('render-mechanical', cwd, '--source', 'source.json', '--title', 'X', '--drop-phase', 'commentary', '--out', 'm.md');
  assert.equal(rendered.result.outcome, 'PASS');
  assert.deepEqual((rendered.result.detail as { dropped: string[] }).dropped, ['m01']);
  mkdirSync(join(cwd, 'released'));
  for (const m of source.messages.filter(m => m.role === 'Performer')) {
    writeFileSync(join(cwd, 'released', `${m.id}.md`), m.text);
    writeFileSync(join(cwd, 'released', `${m.id}.json`), JSON.stringify({ message: m.id, passages: [{ edition: m.text, treatment: 'kept', from: [{ message: m.id, span: m.text }] }], omissions: [], flags: [] }));
  }
  assert.equal(run('assemble-live', cwd, '--source', 'source.json', '--released', 'released', '--out', 'assembled').result.outcome, 'PASS');
  assert.equal(run('verify-edition', cwd, 'live', '--source', 'source.json', '--assembled', 'assembled').result.outcome, 'PASS');
});

test('a missing subject is UNKNOWN and a misused command is ERROR, never PASS or FAIL', t => {
  const { cwd } = corpus(t);
  const missing = run('assemble-live', cwd, '--source', 'source.json', '--released', 'nowhere', '--out', 'assembled');
  assert.equal(missing.status, 2);
  assert.equal(missing.result.outcome, 'UNKNOWN');
  const misused = run('verify-edition', cwd, 'sideways', '--source', 'source.json');
  assert.equal(misused.status, 3);
  assert.equal(misused.result.execution, 'ERROR');
  const unknownOption = run('render-mechanical', cwd, '--source', 'source.json', '--colour', 'red');
  assert.equal(unknownOption.result.execution, 'ERROR');
});

test('help answers without a result line', t => {
  const cwd = workspace(t);
  for (const name of ['prepare-sources', 'render-mechanical', 'assemble-live', 'verify-edition']) {
    const child = spawnSync(process.execPath, [script(name), '--help'], { cwd, encoding: 'utf8' });
    assert.equal(child.status, 0);
    assert.match(child.stdout, /Exit codes:/u);
    assert.doesNotMatch(child.stdout, /kaal-shares\/result@1"/u);
  }
});
