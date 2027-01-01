// The register of the Company: company/register/<address>/<number>.md, one line for each event. It says who acts for which
// address, from which event to which, and what the Owner has granted there. Who holds what is worked out from the lines.
import { createHash } from 'node:crypto';
import { steps as recordSteps } from './commissions.ts';
import { read, Refused, type Envelope } from './envelope.ts';
import { plainText } from './text.ts';

export const registerFolder = 'company/register';
export const isRegisterPath = (path: string): boolean => `${path.toLowerCase()}/`.startsWith(`${registerFolder}/`);

export type Line = {
  path: string; address: string; number: number; id: string; step: string; sent: string; body: string;
  agent?: string; runsOn?: string; persona?: string; through?: string; replaces?: string; assignment?: string; casting?: string; grant?: string;
  goesWith?: string; post?: string[]; for?: string | string[]; grants: string[]; once: boolean; act?: string; ends?: string; handsOn: string[];
  /** Each page that the line names, in the version that was meant. */
  versions: Partial<Record<'position' | 'persona' | 'through', { sha256: string; commit: string }>>;
};
/** A line, and whether it is new here. Only a new one is held against the pages and the open work of today. */
export type Entry = { line: Line; fresh: boolean };
/** The pages of the repository. Only Git knows them. `at` finds nothing where the default branch never had that commit. */
export type Pages = { now(path: string): Uint8Array | undefined; at(commit: string, path: string): Uint8Array | undefined };
/** How an address stands after its last line. */
export type Holding = { address: string; opened?: Line; retired?: Line; casting?: Line; assignment?: Line; grants: Line[]; last?: Line };

const quote = JSON.stringify;
const assigns = ['position-sha256', 'position-commit', 'through', 'through-sha256', 'through-commit', 'for', 'grants'];
const casts = ['position-sha256', 'position-commit', 'persona', 'persona-sha256', 'persona-commit'];
// The fields that a step must have, and those that it may have.
const rules: Record<string, { must: string[]; may?: string[] }> = {
  opened: { must: ['ends'] },
  assigned: { must: ['agent', 'runs-on'], may: assigns },
  'handed-over': { must: ['agent', 'runs-on', 'replaces'], may: assigns },
  'remit-changed': { must: ['agent', 'runs-on', 'replaces'], may: assigns },
  ended: { must: ['assignment'] },
  cast: { must: casts, may: ['replaces'] },
  uncast: { must: ['casting'] },
  granted: { must: ['post', 'ends'], may: ['goes-with', 'assignment', 'for', 'once'] },
  withdrawn: { must: ['grant'] },
  used: { must: ['grant', 'act'] },
  retired: { must: [], may: ['hands-on'] },
};
export const lineSteps = Object.keys(rules);
export const lineFields = (step: string): string[] => [...rules[step].must, ...rules[step].may ?? []];

// Everything here is public for good. This catches habits and slips, and no more than that.
const hidden: [RegExp, string][] = [
  [/[^\s@]+@[^\s@]+\.[a-z]{2,}/iu, 'an address for mail'], [/(?<![\w.])@[a-z\d][\w-]*/iu, 'an account'],
  [/\b(?:claude\.ai|chatgpt\.com)\/\S+|\b(?:session|cse|conv)_\w+/iu, 'the address of a session'], [/\b(?:sk-|gh[pousr]_|github_pat_)[\w-]+/u, 'a key'],
];

const pageOf = (address: string) => `company/${address}.md`;
const typeOf = (bytes?: Uint8Array) => bytes && /^---\r?\n(?:.*\r?\n)*?type: *"?([a-z-]+)"? *\r?\n(?:.*\r?\n)*?---\r?\n/.exec(Buffer.from(bytes).toString('utf8'))?.[1];
/** The page of a Position is company/<address>.md, and it says so itself. */
export const isPosition = (address: string, pages: Pages): boolean => typeOf(pages.now(pageOf(address))) === 'position';
const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

/** Reads one line, or refuses it. How it fits to the others is judged by `expectRegister`. */
export function readLine(path: string, bytes: Uint8Array): Line {
  try {
    const [, folder, number] = /^company\/register\/([a-z\d]+(?:-[a-z\d]+)*)\/([1-9]\d*)\.md(?![\s\S])/.exec(path) ?? [];
    if (!folder) throw new Refused(`Its path isn't ${registerFolder}/<address>/<number>.md, with small letters from a to z, digits and hyphens.`);
    const text = plainText(bytes);
    const { envelope, body } = read('line', text);
    const { id, address, step, sent } = envelope as Record<string, string>;
    if (address !== folder) throw new Refused(`It is for the address ${quote(address)} and lies in the folder of ${quote(folder)}.`);
    if (!Object.hasOwn(rules, step)) throw new Refused(`There is no step ${quote(step)}. There are ${lineSteps.join(', ')}.`);
    const { must } = rules[step];
    for (const name of must) if (envelope[name] === undefined) throw new Refused(`A line that says ${quote(step)} has the field ${quote(name)}.`);
    for (const name of Object.keys(envelope)) if (!['id', 'address', 'step', 'sent', ...lineFields(step)].includes(name)) throw new Refused(`A line that says ${quote(step)} has no ${quote(name)}.`);
    for (const [pattern, what] of hidden) {
      const found = pattern.exec(text)?.[0];
      if (found) throw new Refused(`It names ${what}: ${quote(found)}. Everything in the register is public.`);
    }
    const versions: Line['versions'] = {};
    for (const name of ['position', 'persona', 'through'] as const) {
      const [hash, commit] = [envelope[`${name}-sha256`], envelope[`${name}-commit`]] as (string | undefined)[];
      if (hash && commit) versions[name] = { sha256: hash, commit };
      else if (hash || commit || (name !== 'position' && envelope[name])) throw new Refused(`${quote(`${name}-sha256`)} and ${quote(`${name}-commit`)} stand together with the page that they are about.`);
    }
    if (versions.through && !envelope.through) throw new Refused('"through" names the page of the Persona.');
    const { grants = [], once, 'runs-on': runsOn, 'goes-with': goesWith, 'hands-on': handsOn = [] } = envelope as Envelope & { grants?: string[]; 'runs-on'?: string; 'goes-with'?: string; 'hands-on'?: string[] };
    const { agent, persona, through, replaces, assignment, casting, grant, act, ends } = envelope as Record<string, string | undefined>;
    return { path, address, number: Number(number), id, step, sent, body, agent, runsOn, persona, through, replaces, assignment, casting, grant, act, ends,
      goesWith, post: envelope.post as string[] | undefined, for: envelope.for, grants, once: once === 'true', handsOn, versions };
  } catch (error) {
    if (error instanceof Refused) error.path ??= path;
    throw error;
  }
}

/** The page that a line names has to be the one that it means, at a commit that the default branch has had. */
function expectPage(what: 'Position' | 'Persona', path: string, meant: { sha256: string; commit: string } | undefined, pages: Pages): void {
  const bytes = meant && pages.at(meant.commit, path);
  if (!meant || !bytes) throw new Refused(`${path} isn't there at ${meant?.commit}, or the default branch never had that commit.`);
  if (typeOf(bytes) !== what.toLowerCase()) throw new Refused(`${path} is no page of a ${what} at ${meant.commit}.`);
  if (sha256(bytes) !== meant.sha256) throw new Refused(`What the line means isn't the page ${path} at ${meant.commit}: the SHA-256 there is ${sha256(bytes)}.`);
}

/** What a new assignment needs: at a temporary seat the words what it is for, and for a Position its page of today. */
function expectRemit(line: Line, one: Holding, pages: Pages): void {
  const { address, versions, through } = line;
  if (!isPosition(address, pages)) {
    if (versions.position) throw new Refused(`There is no page of a Position at ${pageOf(address)}, so the line can't name one.`);
    if (!line.for) throw new Refused('A temporary seat has no page, so "for" names the commissions that the agent is there for, or says open.');
    if (through) expectPage('Persona', through, versions.through, pages);
    return;
  }
  if (through) throw new Refused(`${quote(address)} is a Position. A Persona comes into it by a casting, and "through" isn't the way.`);
  if (line.for) throw new Refused(`${quote(address)} is a Position. Its page says what it is for, so the line has no "for".`);
  if (!versions.position) throw new Refused(`${quote(address)} is a Position, so the line names its page with "position-sha256" and "position-commit".`);
  expectPage('Position', pageOf(address), versions.position, pages);
  if (sha256(pages.now(pageOf(address))!) !== versions.position.sha256) throw new Refused(`The page ${pageOf(address)} has changed since that commit. An assignment names the page of today.`);
}

/** Lets one line follow on how its address stands. */
function follow(one: Holding, { line, fresh }: Entry, pages: Pages): void {
  const { step, address, id, agent } = line;
  const open = () => one.assignment ?? fail('Nobody is assigned here.');
  const fail = (message: string): never => { throw new Refused(message); };
  const same = (named: string | undefined, there: Line, what: string) => { if (named !== there.id) fail(`${named} isn't the open ${what} here. That is ${there.id}.`); };
  const endAssignment = () => {
    one.assignment = undefined;
    one.grants = one.grants.filter(({ goesWith }) => goesWith === 'address');
  };
  const assign = () => {
    for (const wanted of line.grants) {
      const grant = one.grants.find(other => other.id === wanted) ?? fail(`There is no open grant ${wanted} here.`);
      if (grant.goesWith !== 'address') fail(`The grant ${wanted} ends with the assignment that it belongs to. Whoever comes next asks for it anew.`);
    }
    const forgotten = one.grants.find(({ goesWith, id: grant }) => goesWith === 'address' && !line.grants.includes(grant));
    if (forgotten) fail(`The grant ${forgotten.id} goes with the address and is open. It has to be named under "grants", or withdrawn in a line before this one.`);
    if (fresh) expectRemit(line, one, pages);
    endAssignment();
    one.assignment = line;
  };

  if (one.retired) fail(`The address ${quote(address)} is retired, and its name is never used again.`);
  if (step === 'opened') {
    if (one.last) fail(`The address ${quote(address)} exists already.`);
    if (fresh && isPosition(address, pages)) fail(`${quote(address)} has the page of a Position. It needs no opening.`);
    one.opened = line;
  } else if (fresh && !one.opened && !isPosition(address, pages)) {
    if (step === 'cast') fail(`There is no page of a Position at ${pageOf(address)}.`);
    fail(`There is no address ${quote(address)}. A temporary seat begins with "opened", and a Position with its page at ${pageOf(address)}.`);
  } else if (step === 'assigned') {
    if (one.assignment) fail(`${one.assignment.agent} is assigned here. Another agent takes over with "handed-over", which names ${one.assignment.id}.`);
    assign();
  } else if (step === 'handed-over') {
    same(line.replaces, open(), 'assignment');
    if (agent === open().agent) fail('It is the same agent. If it goes on for something else, the step is "remit-changed".');
    assign();
  } else if (step === 'remit-changed') {
    same(line.replaces, open(), 'assignment');
    if (agent !== open().agent || line.runsOn !== open().runsOn) fail(`A changed remit is for the same agent, ${open().agent} on ${quote(open().runsOn)}. Another one takes over with "handed-over".`);
    assign();
  } else if (step === 'ended') {
    same(line.assignment, open(), 'assignment');
    endAssignment();
  } else if (step === 'cast') {
    if (one.casting) line.replaces ? same(line.replaces, one.casting, 'casting') : fail(`Somebody is cast here. "replaces" names that casting, ${one.casting.id}.`);
    else if (line.replaces) fail('Nobody is cast here, so there is nothing to replace.');
    if (fresh) {
      if (!isPosition(address, pages)) fail(`There is no page of a Position at ${pageOf(address)}.`);
      expectPage('Position', pageOf(address), line.versions.position, pages);
      expectPage('Persona', line.persona!, line.versions.persona, pages);
    }
    // An agent that began before her has never met her. So the next assignment comes after the casting.
    endAssignment();
    one.casting = line;
  } else if (step === 'uncast') {
    same(line.casting, one.casting ?? fail('Nobody is cast here.'), 'casting');
    endAssignment();
    one.casting = undefined;
  } else if (step === 'granted') {
    if (line.goesWith === 'address') {
      if (line.assignment) fail('This grant goes with the address, so it names no assignment.');
    } else {
      if (!line.assignment) fail('A grant goes with an assignment unless it says "goes-with: address". The field "assignment" names that assignment.');
      same(line.assignment, open(), 'assignment');
    }
    const strange = line.post!.find(kind => !recordSteps.includes(kind));
    if (strange) fail(`There is no kind of record ${quote(strange)}. There are ${recordSteps.join(', ')}.`);
    one.grants = [...one.grants, line];
  } else if (step === 'withdrawn' || step === 'used') {
    const grant = one.grants.find(other => other.id === line.grant) ?? fail(`There is no open grant ${line.grant} here.`);
    if (step === 'used' && !grant.once) fail(`The grant ${grant.id} isn't for one act, so it isn't used up. The Owner ends it with "withdrawn".`);
    one.grants = one.grants.filter(other => other !== grant);
  } else {
    if (fresh && isPosition(address, pages)) fail(`${quote(address)} is a Position. Only a temporary seat retires.`);
    endAssignment();
    Object.assign(one, { grants: [], casting: undefined, retired: line });
  }
  one.last = line;
}

/** Everything open at a seat that retires has a new address, and somebody is there. */
function expectHandedOn({ path, address, handsOn }: Line, all: Map<string, Holding>, pages: Pages, openWork: string[]): void {
  const fail = (message: string): never => { throw new Refused(message, path); };
  const handed = new Map(handsOn.map(one => one.split('=') as [string, string]));
  if (handed.size !== handsOn.length) fail('One thing is handed on twice.');
  for (const id of openWork) if (!handed.has(id)) fail(`${id} is still open at ${quote(address)}. "hands-on" names each open thing and who takes it over.`);
  for (const [id, to] of handed) {
    if (!openWork.includes(id)) fail(`${id} isn't open at ${quote(address)}.`);
    if (to === address) fail(`${id} would be handed on to the seat itself.`);
    if (!all.get(to)?.assignment) fail(`Nobody holds ${quote(to)}, so it can't take over ${id}.`);
    if (!isPosition(to, pages)) fail(`${quote(to)} is no Position, so it can't take over ${id}.`);
  }
}

/** Works out how every address stands. `openWork` says what is open at an address: commissions and letters by identity. */
export function expectRegister(entries: Entry[], pages: Pages, openWork: (address: string) => string[]): Holding[] {
  const known = new Map<string, string>();
  const all = new Map<string, Holding>();
  for (const [address, own] of Map.groupBy(entries, ({ line }) => line.address)) {
    const one: Holding = { address, grants: [] };
    all.set(address, one);
    for (const [at, entry] of own.sort((a, b) => a.line.number - b.line.number).entries()) {
      const { id, path, number, sent } = entry.line;
      try {
        if (number !== at + 1) throw new Refused(`Line ${at + 1} is missing before it.`);
        if (known.has(id)) throw new Refused(`Its identity ${id} already stands for ${known.get(id)}. A program makes a new one for each.`);
        if (one.last && sent < one.last.sent) throw new Refused(`It was sent before the line that it follows, ${one.last.path}.`);
        known.set(id, path);
        follow(one, entry, pages);
      } catch (error) {
        if (error instanceof Refused) error.path ??= path;
        throw error;
      }
    }
  }
  // A name belongs to an agent and not to a seat. Two seats may name the same one, and then it is the same.
  const agents = new Map<string, Line>();
  for (const { assignment } of all.values()) {
    if (!assignment) continue;
    const other = agents.get(assignment.agent!);
    if (other && other.runsOn !== assignment.runsOn) {
      const [older, newer] = other.sent < assignment.sent ? [other, assignment] : [assignment, other];
      throw new Refused(`${newer.agent} is at work for ${quote(older.address)} and runs on ${quote(older.runsOn)}. Another agent gets a name of its own.`, newer.path);
    }
    agents.set(assignment.agent!, assignment);
  }
  for (const { line, fresh } of entries) if (fresh && line.step === 'retired') {
    try {
      expectHandedOn(line, all, pages, openWork(line.address));
    } catch (error) {
      if (error instanceof Refused) error.path ??= line.path;
      throw error;
    }
  }
  return [...all.values()].sort((a, b) => a.address < b.address ? -1 : 1);
}

/** Which of the four forms it is. No file says it, so no wrong label can exist. */
export function formOf(one: Holding, pages: Pages): string {
  if (one.retired) return 'retired';
  if (!one.assignment) return 'vacant';
  const position = isPosition(one.address, pages);
  const persona = position ? one.casting : one.assignment.through;
  return ['Work', ...position ? ['Position'] : [], ...persona ? ['Persona'] : [], 'Agent'].join(' ← ');
}

/** What somebody should look at. None of it stops anything. */
export function notesOn({ address, assignment, casting }: Holding, pages: Pages): string[] {
  const notes: string[] = [];
  const changed = (path: string, meant?: { sha256: string }) => { const bytes = pages.now(path); return Boolean(meant && (!bytes || sha256(bytes) !== meant.sha256)); };
  for (const [line, since] of [[assignment, 'assignment'], [casting, 'casting']] as const) {
    if (!line) continue;
    if (changed(pageOf(address), line.versions.position)) notes.push(`the page of the Position has changed since the ${since}`);
    if (line.persona && changed(line.persona, line.versions.persona)) notes.push(`the page of the Persona has changed since the ${since}`);
    if (line.through && changed(line.through, line.versions.through)) notes.push(`the page of the Persona has changed since the ${since}`);
  }
  if (assignment && !assignment.versions.position && isPosition(address, pages)) notes.push(assignment.through ? "a Position has come, and she isn't cast" : 'a Position has come since the assignment');
  return notes;
}
