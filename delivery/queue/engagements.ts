// The engagements: which unit takes which role, kept on queue/engagement and never in content. One file for each role,
// company/engagements/<role>.md or playhouses/<house>/engagements/<role>.md, a table that grows at its end, one line for
// each change. A unit is an agent swarm used off the shelf, such as Claude Code; the agents it starts show in each round's
// own record, which names the engagement. Who holds a role is worked out from the lines. Nobody keeps a list.
import { isSafeName, Refused, seats } from './envelope.ts';
import { isScope } from './commissions.ts';
import { plainText } from './text.ts';

export const engagementQueue = 'queue/engagement';
const columns = ['id', 'sent', 'step', 'by', 'unit', 'web', 'models', 'agents', 'line', 'successor', 'words'] as const;
export const header = `| ${columns.join(' | ')} |\n|${columns.map(() => '---|').join('')}\n`;

export type Row = { id: string; sent: string; step: string; by: string; unit?: string; web?: string; models?: string; agents?: string; line?: string; successor?: string; words: string };
export type Line = Row & { path: string; number: number };
export type Role = { scope: string; role: string };
/** One engagement: an accepted line, with the approval that names it and the line that ends it, if there are any. */
export type Engagement = Line & { unit: string; web: string; models: string; agents: string; approved?: Line; ended?: Line };

// Which step names the unit and what it may do, which lines it names, and who writes it.
const rules: Record<string, { by: string[]; unit: boolean; line: 'no' | 'may' | 'must'; successor: boolean }> = {
  opened: { by: ['impresario'], unit: false, line: 'no', successor: false },
  applied: { by: ['unit'], unit: true, line: 'no', successor: false },
  accepted: { by: ['impresario'], unit: true, line: 'may', successor: false },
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
const isTime = (text: string) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(text) && !Number.isNaN(Date.parse(text));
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

/** What a unit may do: web access yes or no, the models it may use, and how many agents it may start at once. */
function expectRemit({ web, models, agents }: Row, fail: (message: string) => never): void {
  if (web !== 'yes' && web !== 'no') fail('"web" is yes or no.');
  if (!models || models.split(',').some(model => !/^[a-z\d][\w.:-]*$/i.test(model.trim()))) fail('"models" names the models the unit may use, separated by commas, such as claude-opus-5-6, claude-sonnet-5-5.');
  if (!/^[1-9]\d{0,2}$/.test(agents ?? '')) fail('"agents" says how many agents the unit may start at once, as a number from 1.');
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
    const { id, sent, step, by, unit, web, models, agents, line: named, successor, words } = line;
    if (!isId(id)) fail(`${quote(id)} is no identity. Each line has one of its own, as a letter has.`);
    if (seen.has(id)) fail(`The identity ${id} stands here twice.`);
    if (!isTime(sent)) fail(`${quote(sent)} is no time such as 2026-12-30T14:00:00Z.`);
    if (before && sent < before.sent) fail(`It is earlier than the line before it, ${before.sent}.`);
    const rule = Object.hasOwn(rules, step) ? rules[step] : fail(`There is no step ${quote(step)}. There are ${engagementSteps.join(', ')}.`);
    if (!rule.by.includes(by)) fail(`${quote(step)} is written by ${rule.by.map(nameOf).join(' or ')}.`);
    if (rule.unit && !unit) fail(`${quote(step)} names the unit, such as Claude Code 2.1.358, and what it may do.`);
    if (rule.unit) expectRemit(line, fail);
    if (!rule.unit && (unit || web || models || agents)) fail(`${quote(step)} names no unit.`);
    if (rule.line === 'no' && named) fail(`${quote(step)} names no line.`);
    if (rule.line === 'must' && !named) fail(`${quote(step)} names the line that it is about.`);
    if (rule.successor && !successor) fail(`${quote(step)} names the engagement that takes its place. Without one it is "ended".`);
    if (!rule.successor && successor) fail(`${quote(step)} names no successor.`);
    if (!words.trim()) fail('It says nothing. A few words say what happened.');
    for (const [pattern, what] of hidden) {
      const found = pattern.exec([unit, models, words].join(' '))?.[0];
      if (found) fail(`It names ${what}: ${quote(found)}. Everything here is public.`);
    }
    const open = [...accepted.values()].filter(one => !one.ended);
    if (!before && step !== 'opened') fail('A role begins with "opened".');
    // Opened again only once an engagement has ended since the last opening, and nobody holds or waits.
    if (before && step === 'opened' && (open.length || !(lastEnded > lastOpened))) fail('"opened" only where nobody holds or waits for an approval, after an engagement has ended there.');
    if (step === 'accepted' && named && seen.get(named)?.step !== 'applied') fail(`${named} is no application in this file.`);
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
    if (step === 'accepted') accepted.set(id, { ...line, unit: unit!, web: web!, models: models!, agents: agents! });
    if (step === 'opened') lastOpened = line.number;
    if (step === 'replaced' || step === 'ended') lastEnded = line.number;
    seen.set(id, line);
    before = line;
  }
  if (!lines.length) throw new Refused('It has no line yet. A role begins with "opened".', path);
  return lines;
}

/** Every engagement of a file, as the lines say up to and including `upTo`, in the order each was accepted. */
export function engagements(lines: Line[], upTo = lines.length): Engagement[] {
  const all = new Map<string, Engagement>();
  for (const line of lines.slice(0, upTo)) {
    if (line.step === 'accepted') all.set(line.id, { ...line, unit: line.unit!, web: line.web!, models: line.models!, agents: line.agents! });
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
