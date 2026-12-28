// node --test scene-driver-2.test.mjs   A stand-in plays both performers, no model.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const work = mkdtempSync(join(tmpdir(), 'driver-2-'));
after(() => rmSync(work, { recursive: true, force: true }));
// It signals the end in the contributions named in SIGNALS, and answers the last question with LAST.
const agent = join(work, 'agent.mjs');
writeFileSync(agent, `import { readFileSync } from 'node:fs';
const message = JSON.parse(readFileSync(0, 'utf8'));
const send = event => console.log(JSON.stringify(event));
const session_id = message.seat ?? process.env.HOME;
const last = JSON.stringify(message).includes('THE LAST QUESTION');
send({ type: 'system', subtype: 'init', session_id, model: 'm', claude_code_version: '1.0.0', tools: ['Read'] });
const result = last ? process.env.LAST : JSON.stringify({ public_speech: 'Line ' + message.turn + (message.other_would_end ? ', and you would end' : ''), shown_props: [], close_session: process.env.SIGNALS.split(',').includes(String(message.turn)) });
send({ type: 'result', subtype: 'success', is_error: false, session_id, result });
`);
const seat = join(work, 'seat');
mkdirSync(seat);
writeFileSync(join(seat, 'card.md'), 'card\n');
writeFileSync(join(work, 'opening.json'), JSON.stringify({ opening: { public_speech: 'Opening.', shown_props: [] }, turns: {} }));
writeFileSync(join(work, 'question.txt'), 'THE LAST QUESTION\n');

function play(name, signals, last = '{"public_speech":"On purpose.","shown_props":[]}', least = '8') {
  const out = join(work, name);
  const done = spawnSync(process.execPath, [join(here, 'scene-driver-2.mjs'), '--out-dir', out, '--agent-cmd', process.execPath, '--agent-arg', agent, '--model', 'm', '--program-version', '1.0.0',
    '--performer-a-dir', seat, '--performer-b-dir', seat, '--cue-file', join(work, 'opening.json'), '--close-mode', 'both', '--min-turns', least, '--max-turns', '12',
    '--last-question', join(work, 'question.txt'), '--pass-env', 'SIGNALS', '--pass-env', 'LAST'], { encoding: 'utf8', env: { ...process.env, SIGNALS: signals, LAST: last } });
  const run = JSON.parse(readFileSync(join(out, 'scene-run.json'), 'utf8'));
  assert.deepEqual(run.harness_faults, [], done.stderr);
  const file = join(out, 'last-question.json');
  return { status: done.status, turns: run.cast_turns_completed, said: run.turns.map(turn => turn.raw_public), text: readFileSync(join(out, 'scene-run.json'), 'utf8'), last: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null };
}

test('no signal: twelve contributions', () => assert.equal(play('none', '').turns, 12));
test('one signal alone doesn\'t end the scene, and the other performer learns of it', () => {
  const run = play('one', '8');
  assert.equal(run.turns, 12);
  assert.match(run.said[8], /you would end/);
  assert.doesNotMatch(run.said[9], /you would end/);
});
test('two signals in a row end it', () => assert.equal(play('both', '8,9').turns, 9));
test('two signals of the same performer don\'t', () => assert.equal(play('same', '8,10').turns, 12));
test('never before contribution eight', () => {
  assert.equal(play('early', '3,4').turns, 12);
  assert.equal(play('edge', '7,8').turns, 8);
});
test('with the least number at six, a scene can end at the sixth contribution and not before', () => {
  assert.equal(play('six', '5,6', undefined, '6').turns, 6);
  assert.equal(play('five', '4,5', undefined, '6').turns, 12);
});
test('the last question is asked after the scene, and isn\'t in its transcript', () => {
  const run = play('asked', '8,9');
  assert.match(run.last.answer, /On purpose/);
  assert.doesNotMatch(run.text, /On purpose|THE LAST QUESTION/);
});
test('a useless last answer leaves the scene as it is', () => {
  const run = play('useless', '', 'no JSON at all');
  assert.equal(run.status, 0);
  assert.equal(run.turns, 12);
});
