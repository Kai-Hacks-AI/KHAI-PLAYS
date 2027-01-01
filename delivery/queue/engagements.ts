// The engagements: which unit takes which role, kept on queue/engagement and never in content. One file for each role,
// company/engagements/<role>.md or playhouses/<house>/engagements/<role>.md, a table that grows at its end, one line for
// each change. An engagement has two levels: the unit, an agent swarm used off the shelf such as Claude Code; and the
// agents it may start, each kind with its model, its effort, its allowances, and how many. The unit applies with both, the
// Impresario accepts that very application, and the Owner approves it. A round's record names the engagement and what
// actually ran; `roundFits` says whether that round counts for it. Who holds a role is worked out from the lines.
import { isSafeName, Refused, seats } from './envelope.ts';
/** A line's time in UTC, in whole seconds or with up to nine figures of a fraction, as programs write it. */
const isLineTime = (text: string): boolean => {
  const whole = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d{1,9})?Z$/.exec(text)?.[1];
  // Read and written out again it must come back the same, so that 24:00 or 31 February aren't taken for another day.
  return whole !== undefined && !Number.isNaN(Date.parse(text)) && new Date(Date.parse(`${whole}Z`)).toISOString().slice(0, 19) === whole;
};
import { isScope } from './commissions.ts';
import { plainText } from './text.ts';

export const engagementQueue = 'queue/engagement';
const columns = ['id', 'sent', 'step', 'by', 'unit', 'agents', 'line', 'successor', 'words'] as const;
export const header = `| ${columns.join(' | ')} |\n|${columns.map(() => '---|').join('')}\n`;

export type Row = { id: string; sent: string; step: string; by: string; unit?: string; agents?: string; line?: string; successor?: string; words: string };
export type Line = Row & { path: string; number: number };
export type Role = { scope: string; role: string };
/** One kind of agent a unit may start: how many at once, on which model, at which effort, allowed what. */
/** A kind of agent. Without a count, its scope is approved and not how many: the unit starts as many as the work needs. */
export type Agents = { count: number | undefined; model: string; effort: string; allowances: string[] };
/** One engagement: an accepted line, bound to its application, with the approval that names it and the line that ends it. */
export type Engagement = Line & { application: Line; unit: string; agents: string; approved?: Line; ended?: Line };

// Which step names the unit and what it may do, which lines it names, and who writes it.
const rules: Record<string, { by: string[]; unit: boolean; line: 'no' | 'may' | 'must'; successor: boolean }> = {
  opened: { by: ['impresario'], unit: false, line: 'no', successor: false },
  applied: { by: ['unit'], unit: true, line: 'no', successor: false },
  accepted: { by: ['impresario'], unit: false, line: 'must', successor: false },
  approved: { by: ['intendant', 'impresario'], unit: false, line: 'must', successor: false },
  replaced: { by: ['impresario'], unit: false, line: 'must', successor: true },
  ended: { by: ['impresario'], unit: false, line: 'must', successor: false },
};
export const engagementSteps = Object.keys(rules);

// Everything here is public for good. This catches habits and slips, and no more than that.
const hidden: [RegExp, string][] = [
  [/[^\s@]+@[^\s@]+\.[a-z]{2,}/iu, 'an address for mail'], [/(?<![\w.])@[a-z\d][\w-]*/iu, 'an account'],
  [/\b(?:claude\.ai|chatgpt\.com)\/\S+|\b(?:session|cse|conv)_\w+/iu, 'the address of a session'], [/\b(?:sk-|gh[pousr]_|github_pat_)[\w-]+/u, 'a key'],
];
const isId = (text: string) => /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/.test(text);
const quote = JSON.stringify;
const nameOf = (by: string) => by === 'unit' ? 'the unit' : seats[by];

/** The role that a path is for. `known` says whether the Company or the post knows that role. */
export function roleOf(path: string, known: (role: Role) => boolean): Role {
  const [, scope, role] = /^(company|playhouses\/[a-z\d]+(?:-[a-z\d]+)*)\/engagements\/([a-z\d]+(?:-[a-z\d]+)*)\.md$/.exec(path) ?? [];
  if (!scope || !isSafeName(role) || (scope !== 'company' && !isScope(scope))) {
    throw new Refused('Its path isn\'t company/engagements/<role>.md or playhouses/<house>/engagements/<role>.md, with small letters from a to z, digits and hyphens.', path);
  }
  if (!known({ scope, role })) throw new Refused(`There is no Position, Persona or seat ${quote(role)} in ${scope}.`, path);
  return { scope, role };
}

const cell = (text = '') => {
  if (text.includes('|') || /[\r\n]/.test(text)) throw new Refused(`A cell has no "|" and no line break: ${quote(text)}.`);
  return text;
};
/** The file with one more line at its end. */
export const appendLine = (text: string, row: Row): string => `${text}| ${columns.map(name => cell(row[name])).join(' | ')} |\n`;

/** Reads the lines of a file, or refuses it. What they mean together is judged by `expectFile`. */
export function readFile(path: string, bytes: Uint8Array): Line[] {
  const text = plainText(bytes).replaceAll('\r\n', '\n');
  if (!text.startsWith(header)) throw new Refused(`It begins with the header ${quote(header.split('\n')[0])} and the line below it.`, path);
  return text.slice(header.length).split('\n').filter(Boolean).map((source, index) => {
    const number = index + 3;
    const fail = (message: string): never => { throw new Refused(`Line ${number}: ${message}`, path); };
    if (!source.startsWith('| ') || !source.endsWith(' |')) fail('A line is a row of the table: "| … |".');
    const values = source.slice(2, -2).split(' | ');
    if (values.length !== columns.length) fail(`A row has ${columns.length} cells, and no "|" inside them.`);
    const row = Object.fromEntries(columns.map((name, at) => [name, values[at].trim() || undefined])) as Row;
    return { ...row, words: row.words ?? '', path, number };
  });
}

/**
 * The agents of an application or a round: "[<count>] <model> <effort> <allowances>", several separated by "; ". The
 * count may be left out where the work needs no fixed number. The allowances are words such as web, joined by commas
 * without spaces, or none. Each kind, by model and effort, once.
 */
export function readAgents(text: string): Agents[] | undefined {
  const parts = text.split(';').map(part => part.trim());
  const agents = parts.map(part => /^(?:([1-9]\d{0,2}) )?([a-z\d][\w.:-]*) ([a-z]+) (none|[a-z][a-z-]*(?:,[a-z][a-z-]*)*)$/i.exec(part))
    .map(found => found && { count: found[1] === undefined ? undefined : Number(found[1]), model: found[2], effort: found[3].toLowerCase(), allowances: found[4] === 'none' ? [] : found[4].split(',') });
  return agents.every(Boolean) && new Set(agents.map(one => `${one!.model} ${one!.effort}`)).size === agents.length ? agents as Agents[] : undefined;
}

/** What a unit applies with: the agents it proposes to start, each kind with its model, effort, allowances and count. */
function expectTerms({ agents }: Row, fail: (message: string) => never): void {
  if (!readAgents(agents ?? '')) fail('"agents" proposes each kind of agent with its model, its effort and its allowances, and how many only where the work needs a fixed number, such as "claude-opus-5-6 medium web; 3 claude-sonnet-5-5 low none", each kind once.');
}

/** What a round's record says of how it was played: "unit:", "ran:" and "at:", each on a line of its own. */
export type Round = { unit?: string; ran?: string; at?: string };
export function readRound(text: string): Round {
  const field = (name: string) => new RegExp(`^${name}: *(.+?) *$`, 'im').exec(text)?.[1];
  return { unit: field('unit'), ran: field('ran'), at: field('at') };
}

/**
 * Whether a round counts for its engagement, on both levels and in time: the engagement held the role at the round's time
 * or event; the unit and version that ran are the ones approved; every kind of agent that ran was approved, no more of it
 * ran, and it used no allowance it wasn't approved for. A round that fails any of these stays as evidence of what ran,
 * and doesn't count for the engagement. `lines` are the lines of the engagement's role.
 */
export function roundFits(round: Round, engagement: Engagement, lines: Line[]): { counts: boolean; why: string } {
  const no = (why: string) => ({ counts: false, why });
  if (!round.at) return no('it doesn\'t say when it was played, as "at: <time or line>".');
  let holders: Engagement[];
  try { holders = heldAt(lines, round.at); } catch { return no(`"${round.at}" is neither a line of this role nor a time.`); }
  if (!holders.some(({ id }) => id === engagement.id)) return no(`the engagement didn't hold the role at ${round.at}.`);
  if (!round.unit) return no('it doesn\'t say which unit ran it, as "unit: <unit and version>".');
  if (round.unit !== engagement.unit) return no(`${round.unit} ran it, and ${engagement.unit} was approved.`);
  const ran = round.ran ?? '';
  const used = readAgents(ran);
  if (!used) return no(round.ran ? `"${ran}" doesn't say what ran as "[<count>] <model> <effort> <allowances>".` : 'it doesn\'t say what ran, as "ran: …".');
  const allowed = readAgents(engagement.agents)!;
  for (const one of used) {
    const match = allowed.find(({ model, effort }) => model === one.model && effort === one.effort);
    if (!match) return no(`${one.model} at ${one.effort} was not approved.`);
    if (match.count !== undefined && one.count === undefined) return no(`it doesn't say how many agents on ${one.model} ran, and ${match.count} were approved.`);
    if (match.count !== undefined && one.count! > match.count) return no(`${one.count} agents on ${one.model} ran, and ${match.count} were approved.`);
    const beyond = one.allowances.find(allowance => !match.allowances.includes(allowance));
    if (beyond) return no(`${one.model} at ${one.effort} used ${beyond}, which was not approved for it.`);
  }
  return { counts: true, why: 'what ran was approved.' };
}

/** Judges the lines of one file, in their order, and returns them. */
export function expectFile(path: string, bytes: Uint8Array, known: (role: Role) => boolean): Line[] {
  roleOf(path, known);
  const lines = readFile(path, bytes);
  const seen = new Map<string, Line>();
  const accepted = new Map<string, Engagement>();
  let before: Line | undefined;
  let [lastOpened, lastEnded] = [0, 0];
  for (const line of lines) {
    const fail = (message: string): never => { throw new Refused(`Line ${line.number}: ${message}`, path); };
    const { id, sent, step, by, unit, agents, line: named, successor, words } = line;
    if (!isId(id)) fail(`${quote(id)} is no identity. Each line has one of its own, as a letter has.`);
    if (seen.has(id)) fail(`The identity ${id} stands here twice.`);
    if (!isLineTime(sent)) fail(`${quote(sent)} is no time such as 2026-12-30T14:00:00Z.`);
    if (before && Date.parse(sent) < Date.parse(before.sent)) fail(`It is earlier than the line before it, ${before.sent}.`);
    const rule = Object.hasOwn(rules, step) ? rules[step] : fail(`There is no step ${quote(step)}. There are ${engagementSteps.join(', ')}.`);
    if (!rule.by.includes(by)) fail(`${quote(step)} is written by ${rule.by.map(nameOf).join(' or ')}.`);
    if (rule.unit && !unit) fail(`${quote(step)} names the unit, such as Claude Code 2.1.358, and the agents it proposes.`);
    if (rule.unit) expectTerms(line, fail);
    if (!rule.unit && (unit || agents)) fail(`${quote(step)} names no unit and no agents${step === 'accepted' ? ': it accepts the application it names, as it stands' : ''}.`);
    if (rule.line === 'no' && named) fail(`${quote(step)} names no line.`);
    if (rule.line === 'must' && !named) fail(`${quote(step)} names the line that it is about.`);
    if (rule.successor && !successor) fail(`${quote(step)} names the engagement that takes its place. Without one it is "ended".`);
    if (!rule.successor && successor) fail(`${quote(step)} names no successor.`);
    if (!words.trim()) fail('It says nothing. A few words say what happened.');
    for (const [pattern, what] of hidden) {
      const found = pattern.exec([unit, agents, words].join(' '))?.[0];
      if (found) fail(`It names ${what}: ${quote(found)}. Everything here is public.`);
    }
    const open = [...accepted.values()].filter(one => !one.ended);
    if (!before && step !== 'opened') fail('A role begins with "opened".');
    // Opened again only once an engagement has ended since the last opening, and nobody holds or waits.
    if (before && step === 'opened' && (open.length || !(lastEnded > lastOpened))) fail('"opened" only where nobody holds or waits for an approval, after an engagement has ended there.');
    if (step === 'accepted' && seen.get(named!)?.step !== 'applied') fail(`${named} is no application in this file.`);
    if (step === 'accepted' && [...accepted.values()].some(({ application }) => application.id === named)) fail(`The application ${named} is accepted already. A change is a new application.`);
    if (step === 'approved' || step === 'replaced' || step === 'ended') {
      const target = accepted.get(named!) ?? fail(`${named} names no acceptance in this file.`);
      if (target.ended) fail(`The engagement ${named} has ended already, at line ${target.ended.number}.`);
      if (step === 'approved' && target.approved) fail(`The engagement ${named} is already approved, at line ${target.approved.number}.`);
      // A waiting acceptance may be withdrawn with "ended". Only a holder is replaced.
      if (step === 'replaced' && !target.approved) fail(`The engagement ${named} was never approved, so nothing takes its place. It is withdrawn with "ended".`);
      if (step === 'replaced') {
        const next = accepted.get(successor!);
        if (!next || successor === named || !next.approved || next.ended) fail(`The successor ${successor} is no approved engagement of this role that holds it now.`);
      }
      if (step === 'approved') target.approved = line;
      else target.ended = line;
    }
    if (step === 'accepted') accepted.set(id, bind(line, seen.get(named!)!));
    if (step === 'opened') lastOpened = line.number;
    if (step === 'replaced' || step === 'ended') lastEnded = line.number;
    seen.set(id, line);
    before = line;
  }
  if (!lines.length) throw new Refused('It has no line yet. A role begins with "opened".', path);
  return lines;
}

/** An acceptance takes the unit and its agents from the application it names, as they stand there. */
const bind = (acceptance: Line, application: Line): Engagement =>
  ({ ...acceptance, application, unit: application.unit!, agents: application.agents! });

/** Every engagement of a file, as the lines say up to and including `upTo`, in the order each was accepted. */
export function engagements(lines: Line[], upTo = lines.length): Engagement[] {
  const all = new Map<string, Engagement>();
  const byId = new Map(lines.map(line => [line.id, line]));
  for (const line of lines.slice(0, upTo)) {
    if (line.step === 'accepted') all.set(line.id, bind(line, byId.get(line.line!)!));
    const target = line.line ? all.get(line.line) : undefined;
    if (target && line.step === 'approved') target.approved = line;
    if (target && (line.step === 'replaced' || line.step === 'ended')) target.ended = line;
  }
  return [...all.values()];
}

const held = (all: Engagement[]) => all.filter(({ approved, ended }) => approved && !ended);
/**
 * Who held the role now, at an event, or at a time. An event is the identity of a line: the lines up to and including it
 * count, in the order they were written, so two changes in the same second stay apart. A time counts every line sent at
 * or before it, compared as instants, so an offset such as +01:00 reads right.
 */
export function heldAt(lines: Line[], when?: string): Engagement[] {
  if (when === undefined) return held(engagements(lines));
  const event = lines.findIndex(({ id }) => id === when);
  if (event >= 0) return held(engagements(lines, event + 1));
  const instant = Date.parse(when);
  if (Number.isNaN(instant)) throw new Refused(`${quote(when)} is neither a line of this role nor a time.`);
  return held(engagements(lines, lines.filter(({ sent }) => Date.parse(sent) <= instant).length));
}

/** The file as it was is the beginning of the file as it is. Earlier lines never change. */
export function expectGrowth(path: string, was: Uint8Array, is: Uint8Array): void {
  const [before, after] = [was, is].map(bytes => plainText(bytes).replaceAll('\r\n', '\n'));
  if (!after.startsWith(before)) throw new Refused('Earlier lines stay as they are. A change is a new line at the end.', path);
}
