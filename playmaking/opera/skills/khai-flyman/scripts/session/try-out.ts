// Runs the real program against a stand-in for the model, in rooms of its own that are taken away again.
// It shows on this very computer that a reading works and that its limits hold.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { makeLink, removeTree } from '@kaihacksai/kaal-hosts';
import type { Adapter } from './adapter.ts';
import { Stop, type Session } from './authorization.ts';
import { filesWith } from './login.ts';
import type { Message } from './message.ts';
import { expectUntouched, makeRoom, refusePlace, roomOf, type Room } from './room.ts';
import { alive, fewVariables, run } from './run.ts';
import { apart, linesOf, type Sent } from './sent.ts';
import { read, type Stage } from './session.ts';
import { ANSWER, standIn, TRACE, type Way } from './stand-in.ts';

const stopped = (action: () => void) => { try { action(); return false; } catch (error) { if (error instanceof Stop) return true; throw error; } };

function trials(stage: Stage, adapter: Adapter, session: Session, message: Message) {
  const { trial } = adapter;
  const program = adapter.find(stage.machine, session.version);
  const inRoom = async (action: (room: Room) => Promise<void> | void) => {
    const room = roomOf(stage.machine.rooms, `try-${randomBytes(4).toString('hex')}`);
    refusePlace(room.folder, stage.profile);
    makeRoom(room, message.text, message.opening);
    try { await action(room); } finally { removeTree(room.folder); }
    if (existsSync(room.folder)) stage.say(`Look: ${room.folder} couldn't be taken away. Nothing private lies in it`);
  };
  const reads = async (room: Room, way: Way, minute = stage.minute ?? 60_000) => {
    const server = await standIn(trial.speech, way);
    try {
      const login = join(room.config, adapter.login.file);
      writeFileSync(login, trial.login, { mode: 0o600 });
      const secrets = adapter.login.secrets(trial.login);
      const { reading, remarks, sent } = await read({ ...stage, minute }, adapter, program, room, { ...session, minutes: 1 }, message, { authorization: { session } as never }, secrets, null, trial.variables(server.url), trial.words?.(server.url));
      removeTree(login);
      return { reading, remarks, sent, asked: server.asked, left: filesWith(secrets, room.folder) };
    } finally { await server.close(); }
  };
  return { program, inRoom, reads };
}

/** What stands around this message when nobody's account is there: the measure for the reading. Null for a program that doesn't show it. */
export async function expectation(stage: Stage, adapter: Adapter, session: Session, message: Message): Promise<Sent | null> {
  if (!adapter.showsRequest) return null;
  const { inRoom, reads } = trials(stage, adapter, session, message);
  let expected: Sent | null = null;
  let end = '';
  await inRoom(async room => { const { reading, sent } = await reads(room, 'answers'); end = reading.end; if (end === 'answered') expected = sent; });
  if (!expected) throw new Stop(`the trial before it failed: ${end}. Nothing was begun`);
  return expected;
}

export async function tryOut(stage: Stage, adapter: Adapter, session: Session, message: Message): Promise<boolean> {
  const { trial } = adapter;
  const { program, inRoom, reads } = trials(stage, adapter, session, message);
  let good = true;
  const tell = (holds: boolean, what: string, more = '') => { good &&= holds; stage.say(`${holds ? 'ok  ' : 'FAIL'}  ${what}${holds || !more ? '' : `: ${more}`}`); };

  stage.say(`${adapter.name} ${program.version} against a stand-in on this computer. No model is asked, and the login is an invented one.`);
  await inRoom(async room => {
    const { reading, remarks, sent, asked, left } = await reads(room, 'answers');
    const [first] = asked;
    tell(reading.end === 'answered' && reading.answer?.toString('utf8') === ANSWER, 'the answer comes back unchanged', `${reading.end}, exit code ${reading.exitCode}, ${JSON.stringify(readFileSync(room.errors, 'utf8').slice(0, 300))}`);
    tell(asked.length === 1, 'the model is asked once', `${asked.length} times`);
    tell(first?.texts.length === 1 && first.texts[0] === message.text && first.added === 0, 'the message arrives sign for sign, and nothing is added in your name');
    if (adapter.showsRequest) {
      // Our message stands between the program's own words and its note on the day and the place.
      const noted = sent?.around.toSpliced(linesOf(sent.before, room.folder).length, 0, ...linesOf([message.text], room.folder)) ?? [];
      const { more, fewer, from } = apart(linesOf(first?.whole ?? [], room.folder), noted);
      tell(sent !== null && from === null, 'its own records show everything that it sent, in its order, and nothing else', `${more.length} lines more, ${fewer.length} fewer, and they part at line ${(from ?? 0) + 1}`);
    }
    if (message.opening !== null) tell(first?.opening === message.opening, 'our opening text stands in place of the program\'s own', first?.opening.slice(0, 80));
    const helpers = reading.ran?.helpers ?? [];
    tell(first !== undefined && first.tools.every(one => helpers.includes(one)), helpers.length ? `no tool is offered beside ${helpers.length} helpers that it can't lose and that do nothing` : 'no tool is offered', first?.tools.join(', '));
    tell(reading.ran?.otherSkills.length === 0, 'it says which Skills it has, and none is there that nobody allowed', reading.ran?.otherSkills.join(', '));
    tell(remarks.length === 0, 'there is nothing to remark', remarks.join(', '));
    tell(first?.model === session.model && first.effort === session.effort, `it is ${session.model} with ${session.effort}`, `${first?.model}, ${first?.effort}`);
    tell(first?.login.includes(adapter.login.secrets(trial.login)[0]) === true, 'it uses the login that it was lent');
    tell(left.length === 0, 'the login stands in nothing that it leaves', left.join(', '));
    writeFileSync(join(room.temp, 'planted.txt'), `x${trial.login}x`);
    tell(filesWith(adapter.login.secrets(trial.login), room.folder).length === 1, 'a login that is left in a file is found');
  });
  await inRoom(async room => {
    const { reading } = await reads(room, 'asks for a tool');
    tell(reading.end === 'tool used' && !existsSync(join(room.work, TRACE)), 'a tool that the model asks for does nothing, and the reading doesn\'t count', reading.end);
  });
  await inRoom(async room => {
    const { reading } = await reads(room, 'is cut off');
    tell(['cut off', 'error', 'another message'].includes(reading.end), 'an answer that is cut off doesn\'t count', reading.end);
  });
  await inRoom(async room => {
    const { reading } = await reads(room, 'keeps silent', 8000);
    tell(reading.end === 'time limit', 'the time limit ends the program', reading.end);
  });
  await inRoom(async room => {
    const code = 'const c = require("node:child_process").spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "inherit" }); require("node:fs").writeFileSync("pids", process.pid + " " + c.pid); setInterval(() => {}, 1000)';
    await run({ program: { file: process.execPath, first: ['-e', code], version: '' }, words: [], cwd: room.work, env: fewVariables(stage.environment), input: '', milliseconds: 3000, said: room.said, errors: room.errors });
    await new Promise(done => { setTimeout(done, 500); });
    const pids = readFileSync(join(room.work, 'pids'), 'utf8').split(' ').map(Number);
    tell(pids.length === 2 && !pids.some(alive), 'it also ends what the program has started', `${pids.filter(alive).join(', ')} still runs`);
  });
  await inRoom(room => {
    writeFileSync(join(room.work, 'more.txt'), '');
    tell(stopped(() => expectUntouched(room, message.text, message.opening)), 'a file put into the room afterwards is noticed');
    removeTree(join(room.work, 'more.txt'));
    const { outcome } = makeLink('junction', stage.machine.rooms, join(room.work, 'link'));
    tell(outcome === 'PASS' && stopped(() => expectUntouched(room, message.text, message.opening)), 'a link in the room is noticed', outcome);
    removeTree(join(room.work, 'link'));
  });
  stage.say(good ? 'Everything holds. No model was asked.' : 'Something doesn\'t hold. No reading before that is clear. No model was asked.');
  return good;
}
