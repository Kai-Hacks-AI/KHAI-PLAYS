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
// The first contribution is ANSWER as it stands. The second repeats the whole message it got.
const agent = join(work, 'agent.mjs');
writeFileSync(agent, `import { readFileSync } from 'node:fs';
const got = readFileSync(0, 'utf8');
const { seat, turn } = JSON.parse(got);
console.log(JSON.stringify({ type: 'system', subtype: 'init', session_id: seat, model: 'm', claude_code_version: '1.0.0', tools: ['Read'] }));
console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, session_id: seat, result: turn === 1 ? process.env.ANSWER : JSON.stringify({ public_speech: got, shown_props: [] }) }));
`);
const seat = join(work, 'seat');
mkdirSync(seat);
writeFileSync(join(seat, 'promptbook.md'), 'promptbook\n');
writeFileSync(join(work, 'opening.json'), JSON.stringify({ opening: { public_speech: 'Opening.', shown_props: [] }, turns: {} }));
let count = 0;
function play(answer) {
  const out = join(work, `run-${count++}`);
  spawnSync(process.execPath, [join(here, 'scene-driver-3.mjs'), '--out-dir', out, '--agent-cmd', process.execPath, '--agent-arg', agent, '--model', 'm', '--program-version', '1.0.0',
    '--performer-a-dir', seat, '--performer-b-dir', seat, '--cue-file', join(work, 'opening.json'), '--max-turns', '2', '--pass-env', 'ANSWER'], { encoding: 'utf8', env: { ...process.env, ANSWER: answer } });
  return JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
}
const line = JSON.stringify({ public_speech: 'Guten Morgen {leise}.', shown_props: [], private_beat: null, close_session: false });

test('a bare answer is taken as before', () => {
  const run = play(line);
  assert.deepEqual([run.harness_faults, run.turns[0].raw_public, run.turns[0].beside_role], [[], 'Guten Morgen {leise}.', null]);
});
test('words around the one object are kept, and the other performer never gets them', () => {
  for (const [before, after] of [['Ich spiele jetzt.', ''], ['', 'Fertig.'], ['Davor.', 'Danach.']]) {
    const run = play(`${before}\n\n${line}\n${after}`);
    assert.deepEqual(run.harness_faults, []);
    assert.equal(run.turns[0].raw_public, 'Guten Morgen {leise}.');
    assert.deepEqual(run.turns[0].beside_role, { before, after });
    assert.ok(run.turns[1].raw_public.includes('Guten Morgen'));
    for (const text of [before, after].filter(Boolean)) assert.ok(!run.turns[1].raw_public.includes(text));
  }
});
test('words around a fenced object are kept too', () => {
  const run = play(`Ich spiele jetzt.\n\n\`\`\`json\n${line}\n\`\`\``);
  assert.deepEqual([run.harness_faults, run.turns[0].raw_public, run.turns[0].beside_role], [[], 'Guten Morgen {leise}.', { before: 'Ich spiele jetzt.', after: '' }]);
});
test('no object, two objects, a broken one or one that is no answer stay a fault', () => {
  for (const answer of ['Guten Morgen.', `${line}\n${line}`, `Davor.\n${line.slice(0, -1)}`, 'Davor. {"text":"Guten Morgen."}', `Mit {Klammern}. ${line}`]) {
    const run = play(answer);
    assert.equal(run.harness_faults.length, 1, answer);
    assert.equal(run.cast_turns_completed, 0);
  }
});
