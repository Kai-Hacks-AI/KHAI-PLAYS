// node --test make.test.mjs
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const node = (script, ...args) => spawnSync(process.execPath, [join(here, script), ...args], { encoding: 'utf8' });
const temp = () => mkdtempSync(join(tmpdir(), 'khai-reading-'));

function runs(rows, change = () => {}) {
  const folder = temp();
  const key = join(folder, 'KEY.tsv');
  writeFileSync(key, `packet\tscene\tversion\ttested seat\n${rows.map(([packet, scene, version]) => `${packet}\t${scene}\t${version}\tperformer-a`).join('\n')}\n`);
  for (const [packet, , version] of rows) {
    const run = {
      harness_faults: [], timed_out: false, turn_limit_reached: false,
      turns: [
        { seat: 'director', turn: 0, model: 'secret-model', raw_public: 'A room.', raw_private: null, shown_props: [] },
        { seat: 'performer-a', turn: 1, model: 'secret-model', raw_public: `Hello from ${packet.replace('-', '')}`, raw_private: 'hidden thought A', shown_props: [{ label: 'a slip', content: 'Tuesday' }] },
        { seat: 'performer-b', turn: 2, model: 'secret-model', raw_public: 'Yes.', raw_private: 'hidden thought B', shown_props: [] },
      ],
    };
    change(run, version);
    mkdirSync(join(folder, packet));
    writeFileSync(join(folder, packet, 'scene-run.json'), JSON.stringify(run));
  }
  return { folder, key, out: join(folder, 'out') };
}
const WT = [['p-01', 'W-T', 'worn'], ['p-02', 'W-T', 'mother-tongue']];
const TONGUES = [['p-03', 'E-DE', 'T1'], ['p-04', 'E-DE', 'T2']];
const read = (out, name) => readFileSync(join(out, name), 'utf8');

test('the blind text holds the transcripts and nothing about how they were made', () => {
  const { folder, key, out } = runs(TONGUES);
  const done = node('make-reading.mjs', 'E-DE-tongues', key, folder, out);
  assert.equal(done.status, 0, done.stderr);
  const blind = read(out, 'blind.txt');
  assert.match(blind, /=== Transcript P ===\n\n\[A room\.\]\n\nSam: Hello from p0[34]\n\[Everyone can now see: a slip\]\nTuesday\n\nRobin: Yes\./);
  assert.match(blind, /=== Transcript Q ===/);
  assert.doesNotMatch(blind, /p-0|T1|T2|secret-model|performer|hidden thought|linked|\{\{/);
});

test('the conditions and the key name the same version for each letter', () => {
  const { folder, key, out } = runs(TONGUES);
  node('make-reading.mjs', 'E-DE-tongues', key, folder, out);
  const { transcripts } = JSON.parse(read(out, 'key.json'));
  const conditions = read(out, 'conditions.txt');
  for (const [letter, { packet, version }] of Object.entries(transcripts)) {
    assert.match(conditions, new RegExp(`^${letter}: .*${version === 'T1' ? 'only named' : 'linked'}`, 'm'));
    assert.ok(read(out, 'blind.txt').split(`=== Transcript ${letter} ===`)[1].split('=== End')[0].includes(packet.replace('-', '')));
  }
});

test('the order changes from reading to reading', () => {
  const { folder, key } = runs(TONGUES);
  const orders = new Set();
  for (let i = 0; i < 40; i++) {
    node('make-reading.mjs', 'E-DE-tongues', key, folder, join(folder, `out-${i}`));
    orders.add(JSON.parse(read(join(folder, `out-${i}`), 'key.json')).transcripts.P.version);
  }
  assert.equal(orders.size, 2);
});

test('private words appear only in the scene about private thinking, and only for the tested person', () => {
  const { folder, key, out } = runs(WT);
  node('make-reading.mjs', 'W-T', key, folder, out);
  const blind = read(out, 'blind.txt');
  assert.match(blind, /Remy \(private and unspoken\): hidden thought B/);
  assert.doesNotMatch(blind, /hidden thought A/);
});

test('a missing run, a fault of the machinery and an existing folder stop it', () => {
  const missing = runs(TONGUES.slice(0, 1).concat([]));
  writeFileSync(missing.key, `${readFileSync(missing.key, 'utf8')}p-04\tE-DE\tT2\tperformer-a\n`);
  assert.match(node('make-reading.mjs', 'E-DE-tongues', missing.key, missing.folder, missing.out).stderr, /p-04 is missing/);
  assert.equal(existsSync(missing.out), false);
  const faulty = runs(TONGUES, run => run.harness_faults.push({ kind: 'crash' }));
  assert.equal(node('make-reading.mjs', 'E-DE-tongues', faulty.key, faulty.folder, faulty.out).status, 2);
  const again = runs(TONGUES);
  mkdirSync(again.out);
  assert.match(node('make-reading.mjs', 'E-DE-tongues', again.key, again.folder, again.out).stderr, /exists already/);
});

test('a transcript that names a file or a packet is reported and left as it is', () => {
  const { folder, key, out } = runs(TONGUES, run => { run.turns[1].raw_public = 'I read persona.md'; });
  const done = node('make-reading.mjs', 'E-DE-tongues', key, folder, out);
  assert.equal(done.status, 0);
  assert.match(done.stderr, /Look at p-0[34] yourself/);
  assert.match(read(out, 'blind.txt'), /I read persona\.md/);
});

test('every set of the packets of #438 can be put together', () => {
  const key = join(here, '../scene-packets/KEY.tsv');
  const rows = readFileSync(key, 'utf8').trim().split('\n').slice(1).map(line => line.split('\t'));
  const { folder } = runs(rows);
  const sets = readdirSync(join(here, 'readings')).filter(f => f.endsWith('.blind.txt') && !f.startsWith('alone-')).map(f => f.slice(0, -'.blind.txt'.length));
  const used = [];
  for (const set of sets) {
    const out = join(folder, `out-${set}`);
    const done = node('make-reading.mjs', set, key, folder, out);
    assert.equal(done.status, 0, `${set}: ${done.stderr}`);
    for (const name of ['blind.txt', 'conditions.txt']) assert.doesNotMatch(read(out, name), /\{\{|undefined/);
    used.push(...Object.values(JSON.parse(read(out, 'key.json')).transcripts).map(entry => entry.packet));
  }
  assert.deepEqual(used.sort(), rows.map(row => row[0]).sort());
});

test('a text made with one Pattern alone is taken from the finished answer only', () => {
  const folder = temp();
  writeFileSync(join(folder, 'session.jsonl'), '{"type":"assistant","message":"on the way"}\n{"type":"result","is_error":false,"result":"The scene. {{text}}"}\n');
  const out = join(folder, 'out');
  assert.equal(node('make-reading.mjs', 'alone-language', folder, out).status, 0);
  assert.match(read(out, 'blind.txt'), /The scene\. \{\{text\}\}/);
  assert.doesNotMatch(read(out, 'blind.txt'), /on the way/);
  writeFileSync(join(folder, 'session.jsonl'), '{"type":"result","is_error":true,"result":"limit"}\n');
  assert.equal(node('make-reading.mjs', 'alone-language', folder, join(folder, 'out-2')).status, 2);
});

function repository(files) {
  const repo = temp();
  const git = (...args) => execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@example.org', ...args], { encoding: 'utf8' });
  git('init', '-q');
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  }
  git('add', '-A');
  git('commit', '-qm', 'x');
  return { repo, commit: git('rev-parse', 'HEAD').trim() };
}
const PATTERN = {
  'patterns/cultures/play.md': '---\nuses:\n  required:\n    - patterns/tongues/position/tongue.md\n---\n\nSee [it](position/culture.md) and the [Sourcebook](sourcebook.md).\n',
  'patterns/cultures/position/culture.md': 'A.\n',
  'patterns/cultures/sourcebook.md': 'secret\n',
  'patterns/cultures/rehearsals/r/findings.md': 'secret\n',
  'patterns/cultures/commissions/c/brief.md': 'secret\n',
  'patterns/tongues/position/tongue.md': 'B.\n',
  'patterns/tongues/position/da.md': 'not linked\n',
};

test('a session with one Pattern gets its files and what they lead to, and nothing else', () => {
  const { repo, commit } = repository(PATTERN);
  writeFileSync(join(repo, 'patterns/cultures/position/culture.md'), 'changed after the commit\n');
  const out = join(temp(), 'files');
  assert.equal(node('make-files.mjs', 'pattern-alone', 'cultures', repo, commit, out).status, 0);
  assert.deepEqual(readdirSync(out, { recursive: true }).filter(f => f.endsWith('.md')).map(f => f.replaceAll('\\', '/')).sort(),
    ['patterns/cultures/play.md', 'patterns/cultures/position/culture.md', 'patterns/tongues/position/tongue.md']);
  assert.equal(readFileSync(join(out, 'patterns/cultures/position/culture.md'), 'utf8'), 'A.\n');
});

test('a dead link and a link out of the Patterns stop it before anything is written', () => {
  for (const [link, words] of [['gone.md', /not in the commit/], ['../../plays/x/play.md', /leads out of the Patterns/]]) {
    const { repo, commit } = repository({ ...PATTERN, 'plays/x/play.md': 'x\n', 'patterns/cultures/play.md': `[a](${link})\n` });
    const out = join(temp(), 'files');
    const done = node('make-files.mjs', 'pattern-alone', 'cultures', repo, commit, out);
    assert.equal(done.status, 2);
    assert.match(done.stderr, words);
    assert.equal(existsSync(out), false);
  }
});

test('the retrieval sessions get the Language Pattern and their own files', () => {
  const { repo, commit } = repository({ 'patterns/language/play.md': 'L.\n' });
  const out = join(temp(), 'files');
  assert.equal(node('make-files.mjs', 'retrieval', 'director', repo, commit, out).status, 0);
  assert.deepEqual(readdirSync(out).sort(), ['ada.md', 'bo.md', 'patterns']);
});
