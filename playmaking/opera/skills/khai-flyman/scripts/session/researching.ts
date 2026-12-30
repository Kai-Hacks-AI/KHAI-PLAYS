// One research session from the accepted yes to its public page. The web belongs to the Dramaturg's Position: whoever holds it here gets a search and a tool to open one page, and nobody else does.
// The runner itself opens the pages and says whether a search may go out, so it notes both without asking the agent.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { findResearching, type AcceptedResearching } from './accepted.ts';
import { Stop } from './authorization.ts';
import { lend, refuseBilledKeys, storeOf } from './login.ts';
import { layOutResearch, type Message } from './message.ts';
import { recordOfResearching, RESEARCH_ENDS, type ResearchEnd } from './researching-record.ts';
import { filesOf, measureOf, speakerOf, tryResearching } from './researching-trial.ts';
import { expectRoom, fillRoom, hashesIn, refusePlace, sha256, type Room } from './room.ts';
import { fewVariables } from './run.ts';
import { command, FAILED, refuseLogin, roomFor, type Stage } from './session.ts';
import { forResearching, keep, placesOf, speak, type Turn } from './turn.ts';
import { openWeb, type Get } from './web.ts';

/** What went wrong here has nothing to do with what was found. Only then may the reserve begin. */
const TECHNICAL: ResearchEnd[] = ['not started', 'broken off', 'another program', 'another Skill', 'another message', 'added later', 'error'];

/** Everything that has to be clear before the room is made, and again before the session. */
function prepare(stage: Stage, unit: string, id: string) {
  const room = roomFor(stage, unit, id);
  refusePlace(room.folder, stage.profile);
  const accepted = findResearching({ clone: stage.machine.clone, unit, id, ...(stage.runner ? { runner: stage.runner } : {}) });
  const { session } = accepted.authorization;
  const adapter = stage.adapters[session.program];
  if (!adapter) throw new Stop(`this runner can't start ${session.program} yet`);
  forResearching(adapter);
  const message = layOutResearch(accepted);
  const problem = adapter.refuses(message.text);
  if (problem) throw new Stop(problem);
  return { room, failed: roomFor(stage, unit, id, FAILED), accepted, session, adapter, message, program: adapter.find(stage.machine, session.version) };
}

/** How it ended, for the reserve. */
const endIn = ({ folder }: Room) => join(folder, 'end.txt');

function show(stage: Stage, { authorization: { id, session }, files, opening }: AcceptedResearching, message: Message) {
  stage.say(`${id}: ${session.program} ${session.version}, ${session.model}, ${session.effort}, at most ${session.minutes} minutes`);
  stage.say(`It holds the Position ${session.position}. So it may search the web ${session.searches} times and open ${session.pages} pages, and has no other tool`);
  stage.say(`Before the message stands ${opening ? `our text ${opening.path}, in place of the program's own words` : 'what the program says by itself'}`);
  stage.say(`One message of ${message.characters} characters, from these files in this order:`);
  for (const { path } of files) stage.say(`  ${path}`);
}

/** With `reserve` a session that failed for a technical reason is put aside whole, and a new one can begin. */
export function setUpResearching(stage: Stage, unit: string, id: string, { reserve = false }: { reserve?: boolean } = {}): void {
  const { room, failed, accepted, session, message } = prepare(stage, unit, id);
  if (reserve) {
    if (!session.reserve) throw new Stop(`${id} has no reserve`);
    if (existsSync(failed.folder)) throw new Stop(`the reserve of ${id} is used up. The session that failed lies in ${failed.folder}`);
    if (!existsSync(endIn(room))) throw new Stop('no session has begun, so there is nothing that a reserve could replace');
    const end = readFileSync(endIn(room), 'utf8') as ResearchEnd;
    if (!TECHNICAL.includes(end)) throw new Stop(`the reserve is for a technical failure only, and finding little is none. This one ended so: ${RESEARCH_ENDS[end]}`);
    renameSync(room.folder, failed.folder);
    stage.say(`The session that failed is kept: ${failed.folder}`);
  } else if (existsSync(room.begun)) throw new Stop(`this session has begun already. It is never begun again. What came of it lies in ${room.folder}`);
  try { fillRoom(room, filesOf(room, message)); } catch (error) {
    if (reserve && !existsSync(room.folder)) renameSync(failed.folder, room.folder);
    throw error;
  }
  show(stage, accepted, message);
  stage.say(`The room is ready: ${room.folder}`);
  stage.say(`No model was asked. The next step asks one, once, and lets it search the web. It needs the Owner's yes: ${command(unit, id, 'start')}`);
}

/** Tries it with a stand-in for the model, an invented page and the message of this session. */
export async function checkResearching(stage: Stage, unit: string, id: string): Promise<boolean> {
  const { accepted, session, adapter, message } = prepare(stage, unit, id);
  show(stage, accepted, message);
  return await tryResearching(stage, adapter, session, message, stage.say) !== null;
}

/** `get` is another web, for the tests only. */
export async function startResearching(stage: Stage, unit: string, id: string, get?: Get): Promise<void> {
  const early = roomFor(stage, unit, id);
  if (existsSync(early.begun)) throw new Stop(`this session has begun already. It is never begun again. What came of it lies in ${early.folder}`);
  refuseBilledKeys(stage.environment, Object.values(stage.adapters).flatMap(({ login }) => login.refused));
  const { room, failed, accepted, session, adapter, message, program } = prepare(stage, unit, id);
  expectRoom(room, new Map([...filesOf(room, message)].map(([path, text]) => [path, sha256(text)])));
  show(stage, accepted, message);
  const expected = await measureOf(stage, adapter, session, message);
  stage.say(`The program gets these variables of this computer and no other: ${Object.keys(fewVariables(stage.environment)).join(', ')}`);

  const { result: { end, seconds }, secrets, problem, remarks } = await (async () => {
    const said: string[] = [];
    const done = await lend(adapter.login, storeOf(stage.home, adapter.name), room, stage.machine.rooms, async lent => {
      const at = placesOf(room, 1);
      let open: Turn = { number: 1, began: new Date().toISOString(), milliseconds: null, end: 'broken off', exitCode: null, ran: null, conversation: null, message: message.sha256, said: null, work: hashesIn(room.work), look: null, told: '' };
      let kept = 0;
      /** The page is written before the message, after each look and at the end. So whatever happens to the runner, one remains. */
      const write = (end: ResearchEnd, answer: string | null) => {
        writeFileSync(endIn(room), end);
        for (; kept < web.kept.length; kept++) { mkdirSync(join(room.folder, 'pages'), { recursive: true }); writeFileSync(join(room.folder, 'pages', `${kept + 1}.txt`), web.kept[kept]); }
        const page = recordOfResearching(accepted, message, { end, turn: open, looks: web.looks, answer }, existsSync(failed.folder), lent);
        mkdirSync(dirname(join(room.record, page.path)), { recursive: true });
        writeFileSync(join(room.record, page.path), page.text);
      };
      const web = await openWeb({ ...session, secrets: lent, ...(get ? { get } : {}), noted: () => { write('broken off', null); } });
      try {
        writeFileSync(room.begun, `${new Date().toISOString()}\n`, { flag: 'wx' });
        mkdirSync(at.folder);
        keep(room, open);
        write('broken off', null);
        stage.say('It searches. You can leave it alone, and Ctrl+C ends it.');
        const { turn, remarks } = await speak({ stage, adapter, way: forResearching(adapter), program, room, session: speakerOf(session, web.url), number: 1, conversation: null, milliseconds: session.minutes * (stage.minute ?? 60_000), expected });
        said.push(...remarks);
        open = turn;
        keep(room, turn);
        const answer = existsSync(at.answer) ? readFileSync(at.answer, 'utf8') : null;
        const end = turn.end === 'done' ? answer?.trim() ? 'answered' : 'empty answer' : turn.end;
        if (answer?.trim()) writeFileSync(room.answer, answer);
        write(end, answer);
        return { end: end as ResearchEnd, seconds: Math.round((turn.milliseconds ?? 0) / 1000) };
      } finally { await web.close(); }
    }, session.minutes);
    return { ...done, remarks: said };
  })();
  for (const line of [...remarks, ...(problem ? [problem] : [])]) stage.say(`Look: ${line}`);
  refuseLogin(room, secrets);
  if (end !== 'answered') {
    const again = TECHNICAL.includes(end) && session.reserve && !existsSync(failed.folder);
    throw new Stop(`this session doesn't count: ${RESEARCH_ENDS[end]} It isn't begun again by itself. What happened lies in ${room.folder}, and its record is written: ${command(unit, id, 'record')} <worktree>${again ? `. The reserve is for a failure like this, and it needs the Owner's word: ${command(unit, id, 'setup')} --reserve` : ''}`);
  }
  stage.say(`It came to an end after ${seconds} seconds. The answer, unedited: ${room.answer}`);
  stage.say(`Its public page, with every query and every address and without a word of the answer: ${command(unit, id, 'record')} <worktree>`);
}
