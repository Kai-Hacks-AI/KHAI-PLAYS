// node --test scene-driver-3.test.mjs   A stand-in plays both performers, no model. What was there before is tested with scene-driver-2.mjs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'driver-3-'));
after(() => rmSync(work, { recursive: true, force: true }));
// The first contribution is ANSWER as it stands. The second is the whole message it got, kept beside in a file, and a short line.
const agent = join(work, 'agent.mjs');
writeFileSync(agent, `import { readFileSync, writeFileSync } from 'node:fs';
const got = readFileSync(0, 'utf8');
const first = got.startsWith('{') ? JSON.parse(got).turn === 1 : got.startsWith('Contribution 1 ');
if (!first) writeFileSync(process.env.GOT, got);
const session_id = first ? 'a' : 'b';
console.log(JSON.stringify({ type: 'system', subtype: 'init', session_id, model: 'm', claude_code_version: '1.0.0', tools: ['Read'] }));
console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, session_id, result: first ? process.env.ANSWER : '{"public_speech":"Ja.","shown_props":[]}' }));
`);
const seat = join(work, 'seat');
mkdirSync(seat);
writeFileSync(join(seat, 'promptbook.md'), 'promptbook\n');
writeFileSync(join(work, 'opening.json'), JSON.stringify({ opening: { public_speech: 'Ein Zimmer.', shown_props: [] }, turns: {} }));
let count = 0;
function play(answer, ...more) {
  const out = join(work, `run-${count++}`);
  const got = `${out}.txt`;
  spawnSync(process.execPath, [join(here, 'scene-driver-3.mjs'), '--out-dir', out, '--agent-cmd', process.execPath, '--agent-arg', agent, '--model', 'm', '--program-version', '1.0.0',
    '--performer-a-dir', seat, '--performer-b-dir', seat, '--cue-file', join(work, 'opening.json'), '--close-mode', 'both', '--max-turns', '2', '--pass-env', 'ANSWER', '--pass-env', 'GOT', ...more], { encoding: 'utf8', env: { ...process.env, ANSWER: answer, GOT: got } });
  const run = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
  return { run, first: run.turns[0], got: run.harness_faults.length ? null : readFileSync(got, 'utf8') };
}
const plain = answer => play(answer, '--plain-text');
const line = JSON.stringify({ public_speech: 'Guten Morgen {leise}.', shown_props: [], private_beat: null, close_session: false });

for (const [form, run] of [['JSON', play], ['plain text', plain]]) {
  test(`${form}: a bare JSON answer is taken as before`, () => {
    const { run: { harness_faults: faults }, first } = run(line);
    assert.deepEqual([faults, first.raw_public, first.beside_role], [[], 'Guten Morgen {leise}.', null]);
  });
  test(`${form}: words around the one object are kept, and the other performer never gets them`, () => {
    for (const [before, after] of [['Ich spiele jetzt.', ''], ['', 'Fertig.'], ['Davor.', 'Danach.']]) {
      const { run: { harness_faults: faults }, first, got } = run(`${before}\n\n${line}\n${after}`);
      assert.deepEqual([faults, first.raw_public, first.beside_role], [[], 'Guten Morgen {leise}.', { before, after }]);
      assert.ok(got.includes('Guten Morgen'));
      for (const text of [before, after].filter(Boolean)) assert.ok(!got.includes(text));
    }
    const { first } = run(`Ich spiele jetzt.\n\n\`\`\`json\n${line}\n\`\`\``);
    assert.deepEqual([first.raw_public, first.beside_role], ['Guten Morgen {leise}.', { before: 'Ich spiele jetzt.', after: '' }]);
  });
  test(`${form}: two objects, a broken one or an empty answer stay a fault`, () => {
    for (const answer of [`${line}\n${line}`, `Davor.\n${line.slice(0, -1)}`, `Mit {Klammern}. ${line}`, ' \n']) {
      const { run: { harness_faults: faults, cast_turns_completed: turns } } = run(answer);
      assert.deepEqual([faults.length, turns], [1, 0], answer);
    }
  });
}
test('JSON: an answer without the form stays a fault', () => {
  for (const answer of ['Guten Morgen.', 'Davor. {"text":"Guten Morgen."}']) assert.equal(play(answer).run.harness_faults.length, 1);
});
test('plain text: the whole answer is the contribution, and the other performer reads the scene', () => {
  const said = '[nimmt den Stift vom Ohr] Moment. „Einzug“ {vielleicht}.\n\n[zeigt auf das Fach] Richtig so?';
  const { run, first, got } = plain(said);
  assert.deepEqual([run.harness_faults, first.raw_public, first.beside_role, first.close_session], [[], said, null, false]);
  assert.equal(got, `Contribution 2 is yours.\n\nThe scene opens:\n\nEin Zimmer.\n\nThe other performer:\n\n${said}\n`);
});
test('plain text: a line beside the role and the sign for the end stay out of the scene', () => {
  const { first, got } = plain('// Das fällt mir schwer.\nGut.\n\n[END]\n');
  assert.deepEqual([first.raw_public, first.beside_role, first.close_session], ['Gut.', { before: 'Das fällt mir schwer.', after: '' }, true]);
  assert.equal(got, 'Contribution 2 is yours.\n\nThe scene opens:\n\nEin Zimmer.\n\nThe other performer:\n\nGut.\n\nThe other performer is ready to end the scene here.\n');
});
test('plain text: whoever only says that the scene may end says nothing in it', () => {
  const { first, got } = plain('[END]');
  assert.deepEqual([first.raw_public, first.close_session], ['', true]);
  assert.ok(got.includes('[says nothing]'));
});
test('plain text: what was shown in the JSON form reaches the other performer', () => {
  const { got } = plain(JSON.stringify({ public_speech: 'Hier.', shown_props: [{ label: 'Zettel', content: 'Defekt' }] }));
  assert.ok(got.includes('Hier.\n[shows Zettel: Defekt]'));
});
