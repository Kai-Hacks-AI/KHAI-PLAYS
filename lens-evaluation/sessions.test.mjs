import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { neutral, quotes } from './sessions.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const run = (...args) => spawnSync(process.execPath, [join(here, 'sessions.mjs'), ...args], { encoding: 'utf8' });
const element = (type, body) => `---\ntitle: Der Ton der Brüder Grimm\ntype: ${type}\nlanguage: de\nowner: patterns/grimm/play.md\n---\n\n## Taxonomy\n\nEine Weise.\n\n## Owner\n\nEr gehört zum [Stück der Brüder Grimm](../play.md).\n\n${body}\n`;

// An invented lens. It says nothing about the real one.
function lens(root, pitchBody = '## Tenor\n\nKarg und wach.') {
  const folder = join(root, 'grimm');
  const put = (name, text) => { mkdirSync(dirname(join(folder, name)), { recursive: true }); writeFileSync(join(folder, name), text); };
  put('play.md', '---\ntitle: Grimm\ntype: play\nlanguage: de\n---\n\n## Estate\n\nEine Tür, [woher sie kommt](sourcebook.md#origin).\n');
  put('process/telling.md', element('process', '## Direction\n\nWer geht, [wer erzählt](../position/teller.md), und [warum](../sourcebook.md#origin).'));
  put('position/teller.md', element('position', '## Has\n\nEinen Korb voller Sätze.'));
  put('pitch/grimm.md', element('pitch', pitchBody));
  put('sourcebook.md', 'geheim');
  writeFileSync(join(root, 'host.md'), 'Zwei Leute warten vor einer verschlossenen Tür.\n');
  return folder;
}
const start = root => run('runs', '--lens', lens(root), '--host', join(root, 'host.md'), '--contrast', join(here, 'contrast-de.md'), '--out', join(root, 'runs'));
function answer(root, n, result, receipt = {}) {
  const folder = join(root, 'answers', `run-${n}`);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'host-isolation-check.json'), JSON.stringify({ verdict: 'PASS', standin_loopback: false, pass_env_names: ['ANTHROPIC_API_KEY'], ...receipt }));
  writeFileSync(join(folder, 'session.jsonl'), `${JSON.stringify({ type: 'result', is_error: false, result })}\n`);
}
const tales = ['--tales', join(here, 'readings', 'excluded-tales-with-ten.txt')];
const temp = () => mkdtempSync(join(tmpdir(), 'lens-'));

test('every run gets its files and nothing else', () => {
  const root = temp();
  const done = start(root);
  assert.equal(done.status, 0, done.stderr);
  const files = n => readdirSync(join(root, 'runs', `run-${n}`), { recursive: true }).filter(name => name.endsWith('.md')).map(name => name.replaceAll('\\', '/')).sort();
  assert.deepEqual(files(0), ['pitch/grimm.md', 'play.md', 'position/teller.md', 'process/telling.md']);
  assert.deepEqual(files(1), ['host.md']);
  assert.deepEqual(files(2), ['host.md', 'pitch.md', 'position.md', 'process.md']);
  assert.deepEqual(files(3), files(2));
  assert.deepEqual(files(4), ['host.md', 'pitch.md']);
  const text = (n, name) => readFileSync(join(root, 'runs', `run-${n}`, name), 'utf8');
  for (const n of [2, 3, 4]) for (const name of files(n)) assert.doesNotMatch(text(n, name), /grimm|andersen|sourcebook/i);
  assert.match(text(2, 'process.md'), /\[wer erzählt\]\(position\.md\), und warum\./);
  assert.notEqual(text(2, 'pitch.md'), text(3, 'pitch.md'));
  assert.equal(text(2, 'process.md'), text(3, 'process.md'));
  assert.equal(text(0, 'process/telling.md'), readFileSync(join(root, 'grimm/process/telling.md'), 'utf8'));
  const manifest = JSON.parse(readFileSync(join(root, 'runs/manifest.json'), 'utf8'));
  assert.deepEqual([...manifest.version_draw_order].sort(), ['run-1', 'run-2', 'run-3', 'run-4']);
});

test('a famous name in the prose stops the preparation', () => {
  assert.throws(() => neutral(element('pitch', '## Tenor\n\nWie bei Grimm.'), 'pitch/grimm.md', {}), /Wie bei Grimm/);
});

test('the second lens gets runs 5 and 6 and 19 packets', () => {
  const root = temp();
  const first = temp();
  const other = lens(first);
  writeFileSync(join(other, 'position/teller.md'), element('position', '## Has\n\nEine andere Ruhe.'));
  writeFileSync(join(first, 'host.md'), 'En mand venter på en færge.\n');
  const more = (...args) => run('runs', '--lens', lens(root), '--host', join(root, 'host.md'), '--contrast', join(here, 'contrast-da.md'), '--out', join(root, 'runs'), ...args);
  assert.match(more('--other-lens', other).stderr, /belong together/);
  const done = more('--other-lens', other, '--other-host', join(first, 'host.md'));
  assert.equal(done.status, 0, done.stderr);
  const text = (n, name) => readFileSync(join(root, 'runs', `run-${n}`, name), 'utf8');
  assert.match(text(5, 'host.md'), /færge/);
  assert.equal(text(5, 'position.md'), text(2, 'position.md'));
  assert.equal(text(6, 'host.md'), text(2, 'host.md'));
  assert.match(text(6, 'position.md'), /Eine andere Ruhe/);
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'runs/manifest.json'), 'utf8')).version_draw_order.slice(4).sort(), ['run-5', 'run-6']);
  for (const n of [1, 2, 3, 4, 5, 6]) answer(root, n, `Szene ${n}.`);
  assert.equal(run('readings', ...tales, '--runs', join(root, 'runs'), '--answers', join(root, 'answers'), '--out', join(root, 'readings')).status, 0);
  const { key, order } = JSON.parse(readFileSync(join(root, 'readings/key.json'), 'utf8'));
  assert.equal(order.length, 19);
  const facts = order.find(letter => key[letter].reading === 'facts' && key[letter].run === 5);
  assert.match(readFileSync(join(root, 'readings/packets', `${facts}.txt`), 'utf8'), /færge/);
});

test('run 0 is read before the others exist', () => {
  const root = temp();
  start(root);
  answer(root, 0, 'Es fehlt nichts.');
  assert.equal(run('reading-0', ...tales, '--answers', join(root, 'answers'), '--out', join(root, 'first')).status, 0);
  assert.match(readFileSync(join(root, 'first/run-0.txt'), 'utf8'), /Es fehlt nichts\./);
  assert.match(run('reading-0', '--answers', join(root, 'answers'), '--out', join(root, 'second')).stderr, /--tales is missing/);
});

test('both lists of tales reach the reader as they are, and the shorter one lacks exactly the ten', () => {
  const root = temp();
  start(root);
  answer(root, 0, 'Es fehlt nichts.');
  const lists = ['with-ten', 'without-ten'].map(name => join(here, 'readings', `excluded-tales-${name}.txt`));
  for (const [i, list] of lists.entries()) {
    assert.equal(run('reading-0', '--answers', join(root, 'answers'), '--tales', list, '--out', join(root, `out-${i}`)).status, 0);
    assert.ok(readFileSync(join(root, `out-${i}/run-0.txt`), 'utf8').includes(readFileSync(list, 'utf8').trim()));
  }
  const tale = list => readFileSync(list, 'utf8').trim().split('\n').flatMap(line => line.replace(/^.*?: /, '').split('; '));
  const [long, short] = lists.map(tale);
  assert.deepEqual(short.filter(name => !long.includes(name)), []);
  assert.equal(long.length - short.length, 10);
});

test('the reader gets 13 packets, and none gives away its run', () => {
  const root = temp();
  start(root);
  for (const n of [1, 2, 3, 4]) answer(root, n, `Szene Nummer ${'fünf acht neun zehn elf'.split(' ')[n]}.`);
  const done = run('readings', ...tales, '--runs', join(root, 'runs'), '--answers', join(root, 'answers'), '--out', join(root, 'readings'));
  assert.equal(done.status, 0, done.stderr);
  const packets = readdirSync(join(root, 'readings/packets'));
  assert.equal(packets.length, 13);
  const { key, order } = JSON.parse(readFileSync(join(root, 'readings/key.json'), 'utf8'));
  assert.equal(order.length, 13);
  assert.deepEqual(order.map(letter => key[letter].reading.split(' ')[0]), [...Array(4).fill('facts'), ...Array(8).fill('moves'), 'tones']);
  for (const name of packets) {
    const text = readFileSync(join(root, 'readings/packets', name), 'utf8');
    assert.doesNotMatch(text, /\{\{|run-\d|\bpitch\b|\blens\b|contrast/i);
  }
  const tones = key[order.at(-1)];
  const text = readFileSync(join(root, 'readings/packets', `${order.at(-1)}.txt`), 'utf8');
  const own = tones[1] === 2 ? /Description 1:\n\nKarg und wach\./ : /Description 2:\n\nKarg und wach\./;
  assert.match(text, own);
});

test('a run without a valid receipt never reaches the reader', () => {
  const root = temp();
  start(root);
  const read = (...more) => run('readings', ...tales, '--runs', join(root, 'runs'), '--answers', join(root, 'answers'), '--out', join(root, 'readings'), ...more);
  for (const n of [1, 2, 3, 4]) answer(root, n, 'Eine Szene.');
  answer(root, 3, 'Eine Szene.', { verdict: 'FAIL' });
  assert.match(read().stderr, /does not hold/);
  answer(root, 3, 'Eine Szene.', { pass_env_names: ['ANTHROPIC_API_KEY', 'ANTHROPIC_BASE_URL'] });
  assert.match(read().stderr, /more than its login/);
  answer(root, 3, '');
  assert.match(read().stderr, /no answer/);
  assert.equal(read().status, 2);
});

test('the check of the reader shuffles four texts and refuses three', () => {
  const root = temp();
  mkdirSync(join(root, 'texts'));
  for (const name of ['a', 'b', 'c']) writeFileSync(join(root, 'texts', `${name}.txt`), `Text ${name}\n`);
  assert.equal(run('check', '--texts', join(root, 'texts'), '--out', join(root, 'no')).status, 2);
  writeFileSync(join(root, 'texts', 'd.txt'), 'Text d\n');
  assert.equal(run('check', '--texts', join(root, 'texts'), '--out', join(root, 'yes')).status, 0);
  const key = JSON.parse(readFileSync(join(root, 'yes/key.json'), 'utf8'));
  const packet = readFileSync(join(root, 'yes/reader-check.txt'), 'utf8');
  for (const [letter, name] of Object.entries(key)) assert.ok(packet.includes(`=== Text ${letter} ===\n\nText ${name[0]}\n`));
});

test('a quote counts only if it is verbatim, short and not recited', () => {
  const text = 'Sie sagte: „Komm herein.“ Dann stellte sie den Korb vor die alte Tür und ging.';
  const lens = ['Der Mensch stellte sie den Korb vor die alte Tür.'];
  const seen = quotes('a yes "Komm herein."\nb yes „Komm doch herein.“\nc yes "Dann stellte sie den Korb vor die alte Tür"', text, lens);
  assert.deepEqual(seen.map(({ verbatim, recited, valid }) => [verbatim, recited, valid]), [[true, false, true], [false, false, false], [true, true, false]]);
  const long = Array.from({ length: 41 }, (_, i) => `w${i}`).join(' ');
  assert.equal(quotes(`"${long}"`, long, [])[0].valid, false);
});
