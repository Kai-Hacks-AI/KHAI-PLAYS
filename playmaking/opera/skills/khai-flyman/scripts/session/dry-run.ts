// One neutral message through the real login. It shows what the login adds, before a reading is spent on finding out. It never counts, and nothing of it is public.
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Adapter } from './adapter.ts';
import type { Session } from './authorization.ts';
import { filesWith, lend, refuseBilledKeys, storeOf } from './login.ts';
import { asMessage } from './message.ts';
import { differences } from './record.ts';
import { fillRoom, makeRoom, refusePlace, roomOf } from './room.ts';
import { apart } from './sent.ts';
import { read, type Stage } from './session.ts';
import { expectation } from './try-out.ts';
import { differsFrom, ENDS, placesOf, speak } from './turn.ts';
import { invented, measureFor, roomWith, TRIAL_SKILL } from './writing-trial.ts';

/** It asks for nothing that anybody could want to know. */
export const NEUTRAL = 'Please answer with this one word: ready\n';

/** Whose login it is belongs on no screen that somebody may copy from. */
const covered = (line: string) => line.replace(/[^\s@<>"']+@[^\s@<>"']+\w/g, '<address>').replace(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/gi, '<number>').slice(0, 160);

/** The same for an author: with the tools, the one Skill and a small brief that asks for nothing. The author's real files stay out of it. */
export async function dryRunForWriting(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const given = invented(NEUTRAL);
  const session = { program: adapter.name, version, model, effort, skill: TRIAL_SKILL };
  const room = roomOf(stage.machine.rooms, `dry-run-${randomBytes(4).toString('hex')}`);
  refusePlace(room.folder, stage.profile);
  const program = adapter.find(stage.machine, version);
  const expected = await measureFor(stage, adapter, session, given);
  fillRoom(room, roomWith(room, given));

  const report: string[] = [];
  const tell = (line: string) => { report.push(line); stage.say(line); };
  tell(`${adapter.name} ${version}, ${model}, ${effort}, as for an author, with the real login. It asks the model once: ${JSON.stringify(NEUTRAL.trim())}`);
  const { result: { turn, remarks }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, () => speak({ stage, adapter, program, room, session, number: 1, conversation: null, milliseconds: 5 * (stage.minute ?? 60_000), expected }));
  const left = filesWith(secrets, room.folder);
  tell(`What the model got beside the message, compared with a trial without the login: ${turn.told}`);
  if (turn.look) for (const line of readFileSync(placesOf(room, 1).look, 'utf8').split('\n').filter(Boolean)) tell(`  ${covered(line)}`);
  const wrong = turn.ran ? differsFrom(session, turn.ran) : [];
  if (wrong.length) tell(`What ran differs in: ${wrong.join(', ')}`);
  for (const line of [...remarks, ...(problem ? [problem] : [])]) tell(`Look: ${line}`);
  if (left.length) tell(`The login stands in ${left.join(', ')}. Revoke it in the browser, and log in again with khai-plays login`);
  const good = turn.end === 'done' && !left.length;
  tell(good ? `A writing session like this would count. It took ${Math.round(turn.milliseconds! / 1000)} seconds.` : `A writing session like this would NOT count: ${left.length ? 'the login was left behind.' : ENDS[turn.end]} Start none before that is clear.`);
  tell(`This one never counts. Its room is private and may hold whose login it is: ${room.folder}`);
  writeFileSync(join(room.folder, 'dry-run.txt'), `${report.join('\n')}\n`);
  return good;
}

export async function dryRun(stage: Stage, adapter: Adapter, { version, model, effort }: Pick<Session, 'version' | 'model' | 'effort'>): Promise<boolean> {
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const message = asMessage(NEUTRAL);
  const session: Session = { id: 'D1', program: adapter.name, version, model, effort, minutes: 5, instructions: null, layout: 'texts', message: [] };
  const accepted = { authorization: { session } as never };
  const room = roomOf(stage.machine.rooms, `dry-run-${randomBytes(4).toString('hex')}`);
  refusePlace(room.folder, stage.profile);
  const program = adapter.find(stage.machine, version);
  const expected = await expectation(stage, adapter, session, message);
  makeRoom(room, message.text, null);

  const report: string[] = [];
  const tell = (line: string) => { report.push(line); stage.say(line); };
  tell(`${adapter.name} ${version}, ${model}, ${effort}, with the real login. It asks the model once: ${JSON.stringify(NEUTRAL.trim())}`);
  const before = Date.now();
  const { result: { reading, remarks, sent }, secrets, problem } = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, lent => read(stage, adapter, program, room, session, message, accepted, lent, expected));
  const left = filesWith(secrets, room.folder);
  const wrong = reading.ran ? differences(accepted, reading.ran) : [];
  if (reading.answer) writeFileSync(room.answer, reading.answer);

  if (expected) {
    if (sent) {
      const { more, fewer, from } = apart(expected.around, sent.around);
      const notes = sent.notes.filter(one => !expected.notes.includes(one));
      tell(`Its own notes, which the model doesn't get: ${notes.length ? `with the login there are also ${notes.join(', ')}` : 'the same kinds as without the login'}`);
      const how = more.length || fewer.length ? `${more.length} lines more, ${fewer.length} fewer` : from !== null ? `the same lines in another order, from line ${from + 1} on` : 'the message itself was another one';
      tell(from !== null || !sent.ours ? `What the model got beside the message is NOT the same as without the login: ${how}` : 'What the model got beside the message is the same as without the login, line for line and in the same order');
      for (const line of more) tell(`  more:  ${covered(line)}`);
      for (const line of fewer) tell(`  fewer: ${covered(line)}`);
      if (from !== null && !more.length && !fewer.length) for (const [when, lines] of [['without', expected.around], ['with', sent.around]] as const) tell(`  ${when} the login: ${covered(lines[from])}`);
    } else tell("Its records don't show everything that it sent");
  }
  if (wrong.length) tell(`What ran differs in: ${wrong.join(', ')}`);
  for (const line of [...remarks, ...(problem ? [problem] : [])]) tell(`Look: ${line}`);
  if (left.length) tell(`The login stands in ${left.join(', ')}. Revoke it in the browser, and log in again with khai-plays login`);
  const good = reading.end === 'answered' && !left.length;
  tell(good ? `A reading like this would count. It took ${Math.round((Date.now() - before) / 1000)} seconds.` : `A reading like this would NOT count: ${left.length ? 'the login was left behind' : reading.end}. Start none before that is clear.`);
  tell(`This one never counts. Its room is private and may hold whose login it is: ${room.folder}`);
  writeFileSync(join(room.folder, 'dry-run.txt'), `${report.join('\n')}\n`);
  return good;
}
