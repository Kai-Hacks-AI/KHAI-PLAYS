// The commissions: delivery/items/<scope>/<name>/<number>.md. The first record says what is wanted, and each later one what
// has happened since. Where a commission stands is worked out from its records. Nobody keeps a list.
import { readFileSync } from 'node:fs';
import { isSafeName, owner, read, Refused, seats, type Envelope } from './envelope.ts';
import { byTime } from './letters.ts';
import { expectRecordWords, plainText } from './text.ts';

export const itemFolder = 'delivery/items';

export type Step = {
  path: string; folder: string; number: number; id: string; commission: string; follows?: string; step: string; from: string; to?: string;
  sent: string; scope?: string; subject?: string; partOf?: string; replaces?: string; creation?: string; answers: string[]; revision?: string;
  carried?: string; formerly?: string; body: string;
};
/** A record, and whether it is new here. Only a new one has to lie where its scope says. */
export type Entry = { record: Step; fresh: boolean };
export type State = 'Commissioned' | 'Claimed' | 'Created' | 'Closed' | 'Withdrawn';
export type Standing = {
  commission: string; folder: string; scope: string; subject: string; commissioner: string; asked?: string; holder?: string; state: State;
  partOf?: string; replaces?: string; formerly?: string;
  /** The newest creation, how it was reviewed, and all reviews that no rework has taken up yet. */
  creation?: string; revision?: string; reviewed?: string; unanswered: string[];
  last: string; withdrawnBy?: string; records: Step[];
  /** What the commissioner or the holder added while it was open. A note changes nothing else. */
  notes: Step[];
};

type Rule = { after: (State | undefined)[]; then: State | 'unchanged'; by: 'any' | 'asked' | 'holder' | 'commissioner' | 'commissioner or holder'; has: string[] };
// Which word may follow which standing, who may say it, what it makes of the commission, and its own fields.
const rules: Record<string, Rule> = {
  commissioned: { after: [undefined], then: 'Commissioned', by: 'any', has: ['to', 'scope', 'subject', 'part-of', 'replaces', 'formerly'] },
  claimed: { after: ['Commissioned'], then: 'Claimed', by: 'asked', has: ['follows'] },
  released: { after: ['Claimed'], then: 'Commissioned', by: 'holder', has: ['follows'] },
  created: { after: ['Claimed'], then: 'Created', by: 'holder', has: ['follows', 'revision'] },
  reviewed: { after: ['Created'], then: 'Created', by: 'any', has: ['follows', 'creation'] },
  reworked: { after: ['Created'], then: 'Created', by: 'holder', has: ['follows', 'creation', 'answers', 'revision'] },
  returned: { after: ['Created'], then: 'Claimed', by: 'commissioner', has: ['follows', 'creation'] },
  closed: { after: ['Created'], then: 'Closed', by: 'commissioner', has: ['follows', 'creation'] },
  withdrawn: { after: ['Commissioned', 'Claimed', 'Created'], then: 'Withdrawn', by: 'commissioner', has: ['follows', 'creation'] },
  // A short note on an open commission. It changes neither where it stands nor whose turn it is. What changes what is owed
  // or what has to be accepted is a return, or a new commission.
  noted: { after: ['Commissioned', 'Claimed', 'Created'], then: 'unchanged', by: 'commissioner or holder', has: ['follows'] },
};
export const steps = Object.keys(rules);
const always = ['id', 'commission', 'step', 'from', 'sent', 'carried'];
const quote = JSON.stringify;

type Tree = { [name: string]: number | Tree };
let units: Tree | undefined;
/** The scope is a unit that the registry knows, or the delivery itself. */
export function isScope(scope: string): boolean {
  if (scope === 'delivery') return true;
  let node: number | Tree | undefined = units ??= JSON.parse(readFileSync(new URL('../units.json', import.meta.url), 'utf8')).collections as Tree;
  const parts = scope.split('/');
  while (typeof node === 'object') {
    const part = parts.shift();
    node = part !== undefined && Object.hasOwn(node, part) ? node[part] : undefined;
  }
  return parts.length === node && parts.every(isSafeName);
}

function placeOf(path: string): { folder: string; number: number } {
  const [, folder, number] = /^delivery\/items\/([a-z\d/-]+)\/([1-9]\d*)\.md(?![\s\S])/.exec(path) ?? [];
  const parts = folder?.split('/') ?? [];
  const name = parts.pop() ?? '';
  if (!isSafeName(name) || /^\d+$/.test(name) || !isScope(parts.join('/'))) {
    throw new Refused(`Its path isn't ${itemFolder}/<scope>/<name>/<number>.md, with a scope that exists and a name in small letters from a to z, digits and hyphens.`);
  }
  return { folder, number: Number(number) };
}

/** Reads one record, or refuses it. How it fits to the others is judged by `expectCommissions`. */
export function readRecord(path: string, bytes: Uint8Array): Step {
  try {
    const place = placeOf(path);
    const { envelope, body } = read('record', plainText(bytes));
    const { id, commission, follows, step, from, to, sent, scope, subject, replaces, creation, answers = [], revision, carried, formerly } = envelope as Envelope & Step;
    const rule = Object.hasOwn(rules, step) ? rules[step] : undefined;
    if (!rule) throw new Refused(`There is no step ${quote(step)}. There are ${steps.join(', ')}.`);
    for (const name of Object.keys(envelope)) if (!always.includes(name) && !rule.has.includes(name)) throw new Refused(`A record that says ${quote(step)} has no ${quote(name)}.`);
    for (const name of ['follows', 'scope', 'subject']) if (rule.has.includes(name) && envelope[name] === undefined) throw new Refused(`A record that says ${quote(step)} needs ${quote(name)}.`);
    if (scope !== undefined && !isScope(scope)) throw new Refused(`There is no scope ${quote(scope)}.`);
    if (from === owner && step !== 'withdrawn') throw new Refused(`The Owner can withdraw a commission. ${quote(step)} is said by a seat.`);
    if (from === owner && !carried) throw new Refused('A seat writes down what the Owner withdraws, and stands under "carried".');
    expectRecordWords([subject, body].filter(Boolean).join('\n\n'));
    return { path, ...place, id, commission, follows, step, from, to, sent, scope, subject, partOf: envelope['part-of'] as string | undefined, replaces, creation, answers, revision, carried, formerly, body };
  } catch (error) {
    if (error instanceof Refused) error.path ??= path;
    throw error;
  }
}

const nameOf = (seat: string) => seat === owner ? 'the Owner' : seats[seat];

/** Goes through the records of one folder and says where the commission stands. The first record that doesn't fit is refused. */
function follow(folder: string, records: Step[]): Standing {
  let standing: Standing | undefined;
  const reviews = new Map<string, { from: string; creation: string; answered: boolean }>();
  const creations: string[] = [];
  for (const [index, record] of records.toSorted((a, b) => a.number - b.number).entries()) {
    const { path, number, id, commission, follows, step, from } = record;
    const no = (message: string): never => { throw new Refused(message, path); };
    if (number !== index + 1) no(`${itemFolder}/${folder}/${index + 1}.md is missing before it.`);
    const { after, then, by } = rules[step];
    if (!after.includes(standing?.state)) no(standing ? `${quote(step)} can't follow here. The commission is ${standing.state}.` : `A commission begins with "commissioned", and not with ${quote(step)}.`);
    if (!standing) {
      standing = { commission, folder, scope: record.scope!, subject: record.subject!, commissioner: from, asked: record.to, state: then as State, partOf: record.partOf,
        replaces: record.replaces, formerly: record.formerly, unanswered: [], last: step, records: [record], notes: [] };
      continue;
    }
    if (commission !== standing.commission) no(`It belongs to another commission than the records before it.`);
    if (follows !== standing.records.at(-1)!.id) no(`"follows" names the record before it, ${standing.records.at(-1)!.id}.`);
    if (step === 'claimed' && standing.asked && from !== standing.asked) no(`This commission is written to ${seats[standing.asked]}. Others can claim it once ${seats[standing.asked]} has released it.`);
    if (by === 'holder' && from !== standing.holder) no(`Only ${seats[standing.holder!]} can say ${quote(step)} here.`);
    if (by === 'commissioner or holder' && from !== standing.commissioner && from !== standing.holder) {
      no(`Only ${[standing.commissioner, standing.holder].filter(Boolean).filter((seat, at, all) => all.indexOf(seat) === at).map(seat => seats[seat!]).join(' or ')} can say ${quote(step)} here.`);
    }
    if (step === 'noted') {
      standing.notes.push(record);
      standing.records.push(record);
      continue;
    }
    if (by === 'commissioner' && from !== standing.commissioner && from !== owner) no(`Only ${seats[standing.commissioner]}${step === 'withdrawn' ? ' or the Owner' : ''} can say ${quote(step)} here.`);
    if (rules[step].has.includes('creation')) {
      const current = standing.creation;
      if (record.creation && !creations.includes(record.creation)) no(`There is no creation ${record.creation} in this commission.`);
      if (current && !record.creation) no(`A record that says ${quote(step)} names the current creation, ${current}.`);
      if (record.creation !== current) no(`The creation ${record.creation} has been replaced. The current one is ${current}. Look at it first.`);
    }
    for (const review of record.answers) {
      if (!reviews.has(review)) no(`There is no review ${review} in this commission.`);
      reviews.get(review)!.answered = true;
    }
    if (step === 'claimed') standing.holder = from;
    if (step === 'released') Object.assign(standing, { asked: undefined, holder: undefined });
    if (step === 'reviewed') reviews.set(id, { from, creation: record.creation!, answered: false });
    if (step === 'created' || step === 'reworked') {
      creations.push(id);
      Object.assign(standing, { creation: id, revision: record.revision });
    }
    if (step === 'withdrawn') standing.withdrawnBy = from;
    const others = [...new Set([...reviews.values()].filter(review => review.creation === standing!.creation).map(review => review.from))];
    const independent = others.filter(other => other !== standing!.holder);
    standing.reviewed = !standing.creation ? undefined : independent.length ? `independently reviewed by ${independent.map(nameOf).join(' and ')}` : others.length ? 'own review only' : 'not reviewed';
    standing.unanswered = [...reviews].filter(([, { answered }]) => !answered).map(([review]) => review);
    Object.assign(standing, { state: then as State, last: step });
    standing.records.push(record);
  }
  return standing!;
}

/** Where every commission stands, by scope and then by age. */
export function standings(records: Step[]): Standing[] {
  const all = [...Map.groupBy(records, ({ folder }) => folder)].map(([folder, list]) => follow(folder, list));
  return all.sort((a, b) => a.scope < b.scope ? -1 : a.scope > b.scope ? 1 : byTime(a.records[0], b.records[0]));
}

/** Judges all commissions together. */
export function expectCommissions(entries: Entry[]): void {
  const all = standings(entries.map(({ record }) => record));
  const byId = new Map<string, Standing>();
  for (const one of all) {
    const twin = byId.get(one.commission);
    if (twin) throw new Refused(`One commission lies in two folders, ${twin.folder} and ${one.folder}.`, one.records[0].path);
    byId.set(one.commission, one);
  }
  for (const { record: { path, folder, scope }, fresh } of entries) {
    if (fresh && scope !== undefined && folder.slice(0, folder.lastIndexOf('/')) !== scope) throw new Refused(`Its scope is ${quote(scope)}, so it lies in ${itemFolder}/${scope}/.`, path);
  }
  for (const { commission, partOf, replaces, records: [{ path }] } of all) {
    for (const other of [partOf, replaces]) if (other && !byId.has(other)) throw new Refused(`There is no commission ${other}.`, path);
    if (replaces === commission) throw new Refused('It can\'t replace itself.', path);
    if (replaces && byId.get(replaces)!.state !== 'Withdrawn') throw new Refused(`It replaces a commission that hasn't been withdrawn, ${replaces}.`, path);
    const seen = new Set<string>();
    for (let one: string | undefined = commission; one; one = byId.get(one)?.partOf) {
      if (seen.has(one)) throw new Refused('It is part of itself, by way of another commission.', path);
      seen.add(one);
    }
  }
}
