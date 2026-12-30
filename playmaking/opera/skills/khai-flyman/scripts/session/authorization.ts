// Reads the authorization of one reading, one writing session, one play in turns or one research session, and says what is wrong with it. It touches nothing else.
import { parse } from 'yaml';

/** The session doesn't go on. The message says why, one reason in a line. */
export class Stop extends Error {}

export type Listed = { path: string; sha256: string };
/** Answers of earlier sessions, by the number of their authorization, and the names under which a reader finds them. Which is which, only the hashes say. */
export type Earlier = { of: string[]; under: string[] };
export type Session = { id: string; model: string; effort: string; program: 'Claude Code' | 'Codex'; version: string; minutes: number; instructions: Listed | null; layout: 'texts' | 'passages'; message: Listed[]; answers?: Earlier | null; /** Plays whose scenes the reader gets, in this order. */ scenes?: Earlier | null };
/** One text that an author is asked for, or a folder of them, which ends with a slash. `says` holds the technical lines whose value the Owner decides. */
export type Made = { path: string; type: string; says: Record<string, string | null>; /** The texts that are there already, or none: one under the same path is rewritten in its place. Under other paths they stay, and the new one is made from one or several of them. */ rewrites: Listed[] };
/** A session in which an author writes: the brief, everything else that lies in the folder, and the first message. */
export type Writing = Pick<Session, 'id' | 'model' | 'effort' | 'program' | 'version' | 'minutes'> & { message: Listed; inputs: Listed[]; brief: string; /** The one Skill that the author is offered, and what is made with it. */ skill: string; makes: Made[]; /** The one Playhouse from which a Play may borrow. */ house: string | null; reserve: 0 | 1 };
/** What somebody in a play hears first, and the text in place of the program's own words. */
export type Cast = { instructions: Listed | null; message: Listed[] };
/** The Director, or one of the performers by number. So their rooms are called. */
export type Part = 'director' | `performer-${number}`;
/** A play in turns: how often it goes round, what the Director gets, and who holds which files. The Director brings something in, and the performers answer. */
export type Playing = Pick<Session, 'id' | 'model' | 'effort' | 'program' | 'version' | 'minutes'> & { turns: number; reserve: 0 | 1; director: Cast; performers: (Cast & { name: string })[] };
/** A session that may search the web, and open pages by their address. `position` is the page of whoever may. */
export type Researching = Pick<Session, 'id' | 'model' | 'effort' | 'program' | 'version' | 'minutes' | 'instructions' | 'message'> & { position: string; searches: number; pages: number; reserve: 0 | 1 };
type Common = { id: string; unit: string; commission: string; supersedes: string | null; pin: string; harness: string };
export type Authorization = Common & { session: Session };
export type WritingAuthorization = Common & { session: Writing };
export type PlayingAuthorization = Common & { session: Playing };
export type ResearchingAuthorization = Common & { session: Researching };
/** The kinds of session. Each has fields, rules and steps of its own, and everything else is the same for all. */
export const ROLES = ['reading', 'writing', 'playing', 'researching'] as const;
export type Role = typeof ROLES[number];

type OfPlay<One> = { director: One; performers: (One & { name: string })[] };
/** Everybody in a play. The order is the order of play. */
export const partsOf = ({ performers }: { performers: unknown[] }): Part[] => ['director', ...performers.map((_, at): Part => `performer-${at + 1}`)];
export const castOf = <One>({ director, performers }: OfPlay<One>, part: Part): One => part === 'director' ? director : performers[Number(part.slice('performer-'.length)) - 1];
/** How somebody is called, in the scene and in the record. */
export const nameOf = ({ performers }: { performers: { name: string }[] }, part: Part): string => part === 'director' ? 'the director' : performers[Number(part.slice('performer-'.length)) - 1].name;

export const REPOSITORY = 'Kai-Hacks-AI/KHAI-PLAYS';
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];
export const AUTHORIZATION_ID = /^auth-\d{3}$/;
export const isUnit = (value: unknown): value is string => typeof value === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/.test(value);
const COMMIT = /^[0-9a-f]{40}$/;
const PLAIN_PATH = /^[A-Za-z0-9_][A-Za-z0-9._-]*(\/[A-Za-z0-9_][A-Za-z0-9._-]*)+$/;
const LONGEST = 180;
const MOST_TURNS = 20;
const MOST_PERFORMERS = 12;
/** A name stands in a line `To <name>, <name>:`, so nothing in it may look like a part of that line. */
const CALLABLE = /^(?!.* and )(?!(the )?director$)[\p{L}\p{N}](?:[^:,\n*_#@/|`<>]{0,38}[^:,\n*_#@/|`<>\s])?$/iu;

const FIELDS = {
  authorization: ['title', 'language', 'type', 'id', 'guid', 'commission', 'unit', 'supersedes', 'definition_pin', 'evidence_pins', 'sessions', 'reserve', 'ceiling', 'stop_rules', 'cost_ceiling'],
  definition_pin: ['repo', 'commit'],
  evidence_pins: ['promptbook_sha256', 'scorer_sha256', 'harness_commit'],
  cast: ['instructions', 'message'],
  file: ['path', 'sha256'],
};

const EVERY = ['id', 'role', 'model', 'effort', 'program', 'tools', 'minutes'];
const SESSION: Record<Role, string[]> = {
  reading: [...EVERY, 'instructions', 'layout', 'message'],
  writing: [...EVERY, 'skill', 'makes', 'message', 'inputs'],
  playing: [...EVERY, 'turns', 'director', 'performers'],
  researching: [...EVERY, 'searches', 'pages', 'instructions', 'message'],
};

export const commissionFolder = ({ unit, commission }: { unit: string; commission: string }) => `${unit}/commissions/${commission}`;

/** The front matter of a text and what stands below it. Only clean text with the line ends of the repository is read. */
export function split(text: string, name: string): { front: Record<string, unknown>; body: string } {
  if (text.includes('\r')) throw new Stop(`${name}: it has other line ends than the repository`);
  const found = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!found) throw new Stop(`${name}: it begins with no front matter`);
  let front: unknown;
  try {
    front = parse(found[1], { maxAliasCount: 0 });
  } catch (error) {
    throw new Stop(`${name}: its front matter can't be read: ${(error as Error).message.split('\n')[0]}`);
  }
  if (front === null || typeof front !== 'object' || Array.isArray(front)) throw new Stop(`${name}: its front matter holds no fields`);
  return { front: front as Record<string, unknown>, body: found[2] };
}

/** What a reader or somebody in a play may get: the one page of the commission that asks it, and finished texts of the same unit or reading copies of them. Everything not named here is refused. */
function kindOf(path: string, unit: string, commission: string, asks: 'reading' | 'director' | 'performer' | 'dramaturg' = 'reading'): 'question' | 'text' | null {
  const inCommission = `${commissionFolder({ unit, commission })}/`;
  if (path.startsWith(inCommission)) {
    const name = path.slice(inCommission.length);
    return new RegExp(`^${asks}-(?!opening\\.md$)[a-z0-9-]+\\.md$`).test(name) ? 'question' : /^text-[a-z0-9-]+\.md$/.test(name) ? 'text' : null;
  }
  if (!path.startsWith(`${unit}/`) || !path.endsWith('.md')) return null;
  const parts = path.slice(unit.length + 1).split('/');
  if (parts.some(part => ['commissions', 'authorizations', 'rehearsals', 'evaluation'].includes(part.toLowerCase()))) return null;
  const name = parts.at(-1)!.toLowerCase();
  if (['sourcebook.md', 'repertoire.md', 'agents.md', 'claude.md'].includes(name)) return null;
  return name === 'readme.md' && parts.join('/') !== 'company/README.md' ? null : 'text';
}

export const WRITING_TOOLS = ['Read', 'Write', 'Edit', 'Skill'];
/** Where the Skills lie in the repository. */
export const SKILLS = 'playmaking/opera/skills';
/** The two lenses are tried on readers first, so no author gets them. */
const LENSES = ['grimm', 'andersen'];

/** What an author may get. A Play may borrow single texts from the Company of a Playhouse, and the overview of that Company is a record. Everything not named here is refused. */
function givenAs(path: string, unit: string, commission: string, skill: string): 'brief' | 'tale' | 'skill' | 'house' | 'pattern' | null {
  const folder = `${commissionFolder({ unit, commission })}/`;
  if (path.startsWith(folder)) return /^author-brief(-[a-z0-9]+)*\.md$/.test(path.slice(folder.length)) ? 'brief' : null;
  if (/^tale\/[a-z0-9-]+\.(jpg|png|txt)$/.test(path)) return 'tale';
  if (path.startsWith(`${SKILLS}/${skill}/`)) return 'skill';
  if (unit.startsWith('plays/') && /^playhouses\/[a-z0-9-]+\/company\/(?!README\.md$)([a-z0-9-]+\/)*[a-z0-9-]+\.md$/.test(path)) return 'house';
  const pattern = /^patterns\/([a-z0-9-]+)\/(?!(.*\/)?(rehearsals|commissions)\/)([a-z0-9-]+\/)*[a-z0-9-]+\.md$/.exec(path)?.[1];
  return pattern && !LENSES.includes(pattern) && !path.endsWith('/sourcebook.md') ? 'pattern' : null;
}

/** What an author may make or rewrite: texts of the unit, and versions of them that a round keeps in its commission, as `text-<name>.md`. Records, Sourcebooks and the files that programs look for are none. */
function mayBeMade(path: string, unit: string, commission: string): boolean {
  const folder = path.endsWith('/');
  return path !== `${unit}/` && kindOf(folder ? `${path}x.md` : path, unit, commission) === 'text' && !/(^|\/)readme\.md$/i.test(path);
}

type Fields = (value: unknown, names: string[], where: string) => Record<string, unknown>;
type Given = { one: Record<string, unknown>; id: string; unit: string; commission: string; reserve: 0 | 1; check(good: boolean, problem: string): void; fields: Fields; listed(value: unknown, where: string): Listed[] };

/** Everything that all roles have in common, and then what the one role asks for. */
function readAll<S>(text: string, role: Role, own: (given: Given) => S): Common & { session: S & Pick<Session, 'id' | 'model' | 'effort' | 'program' | 'version' | 'minutes'> } {
  const problems: string[] = [];
  const check = (good: boolean, problem: string) => { if (!good) problems.push(problem); };
  const fields = (value: unknown, names: string[], where: string): Record<string, unknown> => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) { problems.push(`${where} holds no fields`); return {}; }
    for (const name of names) check(Object.hasOwn(value, name), `${where}: ${name} is missing`);
    for (const name of Object.keys(value)) check(names.includes(name), `${where}: ${name} is unknown`);
    return value as Record<string, unknown>;
  };

  /** A list of files, each with a plain path and a whole hash, and each once. */
  const listed = (value: unknown, where: string): Listed[] => {
    check(Array.isArray(value), `the session: ${where} is no list`);
    const found: Listed[] = [];
    for (const entry of Array.isArray(value) ? value : []) {
      const { path, sha256 } = fields(entry, FIELDS.file, `a file of the ${where}`);
      if (typeof path !== 'string' || !PLAIN_PATH.test(path)) { problems.push(`${JSON.stringify(path)} is no plain path`); continue; }
      check(typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256), `${path} has no whole hash`);
      check(!found.some(file => file.path.toLowerCase() === path.toLowerCase()), `${path} stands twice`);
      found.push({ path, sha256: String(sha256) });
    }
    return found;
  };

  const all = fields(split(text, 'the authorization').front, FIELDS.authorization, 'the authorization');
  check(all.type === 'run-authorization', 'type is not run-authorization');
  check(typeof all.id === 'string' && AUTHORIZATION_ID.test(all.id), 'id is no auth- and three digits');
  check(isUnit(all.unit), 'unit is no plain path');
  check(typeof all.commission === 'string' && isUnit(all.commission) && !all.commission.includes('/'), 'commission is no plain name');
  check(all.supersedes === null || typeof all.supersedes === 'string' && AUTHORIZATION_ID.test(all.supersedes), 'supersedes names no authorization');
  const pin = fields(all.definition_pin, FIELDS.definition_pin, 'definition_pin');
  check(pin.repo === REPOSITORY, `definition_pin: repo is not ${REPOSITORY}`);
  check(typeof pin.commit === 'string' && COMMIT.test(pin.commit), 'definition_pin: commit is no whole commit');
  const evidence = fields(all.evidence_pins, FIELDS.evidence_pins, 'evidence_pins');
  check(typeof evidence.harness_commit === 'string' && COMMIT.test(evidence.harness_commit), 'evidence_pins: harness_commit is no whole commit');

  const sessions = Array.isArray(all.sessions) ? all.sessions : [];
  check(sessions.length === 1, `the authorization of a ${role} holds exactly one session`);
  const its = (sessions[0] as { role?: unknown } | undefined)?.role;
  if (its !== undefined && its !== role) throw new Stop([...problems, role === 'reading' ? 'the session: only the role reading is meant here' : `the session: this is no ${role}, its role is another one`].join('\n'));
  const more = role === 'reading' && sessions[0] !== null && typeof sessions[0] === 'object' ? ['answers', 'scenes'].filter(field => Object.hasOwn(sessions[0] as object, field)) : [];
  const one = fields(sessions[0], [...SESSION[role], ...more], 'the session');
  check(typeof one.id === 'string' && /^[A-Z]\d{1,2}$/.test(one.id), 'the session: id is no letter with a number');
  check(typeof one.model === 'string' && /^(claude-[a-z]+-\d+(-\d+)*|gpt-\d+(\.\d+)*(-[a-z]+)*)$/.test(one.model) && !one.model.endsWith('-latest'), 'the session: model has no exact version');
  check(EFFORTS.includes(one.effort as string), 'the session: effort is unknown');
  const program = typeof one.program === 'string' ? /^(Claude Code|Codex) (\d+\.\d+\.\d+)$/.exec(one.program) : null;
  check(program !== null, 'the session: program is not Claude Code or Codex with an exact version');
  check(Number.isInteger(one.minutes) && (one.minutes as number) >= 1 && (one.minutes as number) <= LONGEST, `the session: minutes is no whole number from 1 to ${LONGEST}`);
  const reserve = fields(all.reserve, [role], 'reserve')[role];
  check(reserve === 0 || reserve === 1, `reserve: a ${role} has one in reserve or none`);
  check(all.ceiling === 1 + Number(reserve), `ceiling is not the ${role} and its reserve`);
  const session = own({ one, id: String(all.id), unit: String(all.unit), commission: String(all.commission), reserve: Number(reserve) as 0 | 1, check, fields, listed });

  if (problems.length) throw new Stop(problems.join('\n'));
  return {
    id: all.id as string, unit: all.unit as string, commission: all.commission as string, supersedes: all.supersedes as string | null,
    pin: pin.commit as string, harness: evidence.harness_commit as string,
    session: { id: one.id as string, model: one.model as string, effort: one.effort as string, program: program![1] as Session['program'], version: program![2], minutes: one.minutes as number, ...session },
  };
}

/** The text in place of the program's own words, or null. */
function openingIn(value: unknown, { unit, commission, check, fields }: Pick<Given, 'unit' | 'commission' | 'check' | 'fields'>): Listed | null {
  if (value === null || value === undefined) return null;
  const { path, sha256 } = fields(value, FIELDS.file, 'instructions');
  const inCommission = `${commissionFolder({ unit, commission })}/`;
  check(typeof path === 'string' && path.startsWith(inCommission) && /^[a-z0-9-]+-opening\.md$/.test(path.slice(inCommission.length)), `instructions: ${JSON.stringify(path)} is no opening text, a file <name>-opening.md of this commission`);
  check(typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256), `${path} has no whole hash`);
  return { path: String(path), sha256: String(sha256) };
}

const MOST_ANSWERS = 4;
function earlierIn(what: 'answers' | 'scenes', value: unknown, own: string, { check, fields }: Pick<Given, 'check' | 'fields'>): Earlier {
  const { of, under } = fields(value, ['of', 'under'], what);
  const ids = Array.isArray(of) ? of : [];
  const names = Array.isArray(under) ? under : [];
  check(ids.length >= 1 && ids.length <= MOST_ANSWERS && ids.every(one => typeof one === 'string' && AUTHORIZATION_ID.test(one)), `${what}: of names no authorization, or more than ${MOST_ANSWERS}`);
  check(new Set(ids).size === ids.length, `${what}: of names one twice`);
  check(!ids.includes(own), `${what}: of names this one`);
  check(names.length === ids.length && new Set(names).size === names.length && names.every(name => typeof name === 'string' && name.trim() === name && name !== '' && !/[\r\n#]/.test(name)), `${what}: under has not one name for each, in one line and different from the others`);
  check(!names.some(name => /auth-\d/i.test(String(name))), `${what}: under gives away whose it is`);
  return { of: ids as string[], under: names as string[] };
}

export const readAuthorization = (text: string): Authorization => readAll(text, 'reading', ({ one, id, unit, commission, check, fields, listed }) => {
  check(Array.isArray(one.tools) && one.tools.length === 0, 'the session: a reading has no tool');
  check(one.layout === 'texts' || one.layout === 'passages', 'the session: layout is neither texts nor passages');
  const instructions = openingIn(one.instructions, { unit, commission, check, fields });

  const message = listed(one.message, 'message');
  const kinds = message.map(({ path }) => kindOf(path, unit, commission));
  message.forEach(({ path }, at) => { check(kinds[at] !== null, `${path} must not reach this reader`); });
  check(kinds.filter(kind => kind === 'question').length === 1, 'the message needs exactly one question, a file reading-<name>.md of this commission');
  const [answers, scenes] = (['answers', 'scenes'] as const).map(what => one[what] === undefined ? null : earlierIn(what, one[what], id, { check, fields }));
  check(kinds.includes('text') || answers !== null || scenes !== null, 'the message holds no text');
  check(answers === null || one.layout === 'texts', "answers can't be cut into passages");
  check(scenes === null || one.layout === 'texts', "scenes can't be cut into passages");
  check(!answers?.under.some(name => scenes?.under.includes(name)), 'answers and scenes share a name');
  check(one.layout !== 'passages' || kinds[0] === 'question', 'before passages the question has to stand first');
  check(kinds[0] === 'question' || kinds.at(-1) === 'question', 'the question has to stand first or last');
  return { instructions, layout: one.layout as Session['layout'], message, answers, scenes };
});

export const readWriting = (text: string): WritingAuthorization => readAll(text, 'writing', ({ one, unit, commission, reserve, check, fields, listed }) => {
  check(JSON.stringify(one.tools) === JSON.stringify(WRITING_TOOLS), `the session: its tools are not ${WRITING_TOOLS.join(', ')}`);
  const { path, sha256 } = fields(one.message, FIELDS.file, 'message');
  const inCommission = `${commissionFolder({ unit, commission })}/`;
  check(typeof path === 'string' && path.startsWith(inCommission) && /^writing(-[a-z0-9]+)+\.md$/.test(path.slice(inCommission.length)), `${JSON.stringify(path)} is no first message, a file writing-<name>.md of this commission`);
  check(typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256), `${path} has no whole hash`);

  const skill = typeof one.skill === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(one.skill) ? one.skill : '';
  check(skill !== '', 'the session: skill is no plain name');
  const inputs = listed(one.inputs, 'inputs');
  const makes: Made[] = [];
  check(Array.isArray(one.makes) && one.makes.length > 0, 'the session makes nothing');
  for (const entry of Array.isArray(one.makes) ? one.makes : []) {
    const { path: place, type, rewrites: old = null, ...says } = entry !== null && typeof entry === 'object' ? entry as Record<string, unknown> : {};
    if (typeof place !== 'string' || !PLAIN_PATH.test(place.replace(/\/$/, ''))) { check(false, `${JSON.stringify(place)} is no plain path`); continue; }
    check(mayBeMade(place, unit, commission) && !inputs.some(({ path }) => path === place), `${place} must not be made here`);
    check(!makes.some(({ path }) => path.toLowerCase() === place.toLowerCase()), `${place} stands twice`);
    check(typeof type === 'string' && /^[a-z][a-z0-9-]*$/.test(type), `${place} has no type`);
    for (const [name, value] of Object.entries(says)) check(/^[a-z][a-z0-9_-]*$/.test(name) && (value === null || typeof value === 'string' && value.trim() !== '' && !/[\r\n]/.test(value)), `${place}: ${name} is neither one line nor null`);
    const rewrites: Listed[] = [];
    check(!Array.isArray(old) || old.length > 0, `${place}: rewrites names nothing`);
    for (const each of old === null ? [] : Array.isArray(old) ? old : [old]) {
      const { path, sha256 } = fields(each, FIELDS.file, `rewrites of ${place}`);
      check(!place.endsWith('/'), `${place}: a folder rewrites nothing`);
      check(typeof path === 'string' && PLAIN_PATH.test(path) && mayBeMade(path, unit, commission), `${JSON.stringify(path)} is no text that may be rewritten here`);
      check(typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256), `${path} has no whole hash`);
      check(!rewrites.some(one => one.path === path), `${path} stands twice`);
      rewrites.push({ path: String(path), sha256: String(sha256) });
    }
    check(rewrites.length < 2 || !rewrites.some(({ path }) => path === place), `${place}: a text that is made from several lies beside them`);
    makes.push({ path: place, type: String(type), says: says as Made['says'], rewrites });
  }
  // An old text lies either where the new one goes, or beside it and stays.
  for (const { path, rewrites } of makes) for (const old of rewrites) if (makes.some(one => one.path !== path && (one.path === old.path || one.path.endsWith('/') && old.path.startsWith(one.path)))) check(false, `${old.path} is there already, and another text would be made in its place`);
  for (const old of makes.flatMap(one => one.rewrites)) check(!inputs.some(({ path }) => path === old.path) && makes.every(one => one.rewrites.every(({ path, sha256 }) => path !== old.path || sha256 === old.sha256)), `${old.path} stands twice`);
  const briefs: string[] = [];
  const houses = new Set<string>();
  for (const { path } of inputs) {
    const kind = givenAs(path, unit, commission, skill);
    check(kind !== null, `${path} must not reach this author`);
    if (kind === 'brief') briefs.push(path);
    if (kind === 'house') houses.add(path.split('/').slice(0, 2).join('/'));
  }
  check(briefs.length === 1, 'the author needs exactly one brief, a file author-brief-<name>.md of this commission');
  check(houses.size <= 1, 'the author would get texts of more than one Playhouse');
  return { message: { path: String(path), sha256: String(sha256) }, inputs, brief: briefs[0], skill, makes, house: [...houses][0] ?? null, reserve };
});

export const readPlaying = (text: string): PlayingAuthorization => readAll(text, 'playing', ({ one, unit, commission, reserve, check, fields, listed }) => {
  check(Array.isArray(one.tools) && one.tools.length === 0, 'the session: a play has no tool');
  check(Number.isInteger(one.turns) && (one.turns as number) >= 1 && (one.turns as number) <= MOST_TURNS, `the session: turns is no whole number from 1 to ${MOST_TURNS}`);
  const castAs = (asks: 'director' | 'performer', { instructions, message: value }: Record<string, unknown>, who: string): Cast => {
    const message = listed(value, `message of ${who}`);
    const kinds = message.map(({ path }) => kindOf(path, unit, commission, asks));
    message.forEach(({ path }, at) => { check(kinds[at] !== null, `${path} must not reach ${who}`); });
    check(kinds.filter(kind => kind === 'question').length === 1, `${who} needs exactly one page that says what to do, a file ${asks}-<name>.md of this commission`);
    check(kinds[0] === 'question' || kinds.at(-1) === 'question', `what ${who} is to do has to stand first or last`);
    return { instructions: openingIn(instructions, { unit, commission, check, fields }), message };
  };
  const director = castAs('director', fields(one.director, FIELDS.cast, 'the director'), 'the director');
  const listOfThem = Array.isArray(one.performers) ? one.performers : [];
  check(listOfThem.length >= 1 && listOfThem.length <= MOST_PERFORMERS, `the session: performers holds from 1 to ${MOST_PERFORMERS} performers`);
  const performers: Playing['performers'] = [];
  const held = new Map<string, string>();
  for (const [at, entry] of listOfThem.entries()) {
    const { name: called, ...all } = fields(entry, [...FIELDS.cast, 'name'], `performer ${at + 1}`);
    const name = String(called);
    check(typeof called === 'string' && CALLABLE.test(name), `${JSON.stringify(called)} is no name that the Director can call`);
    check(!performers.some(other => other.name.toLowerCase() === name.toLowerCase()), `two performers are called ${name}`);
    const own = castAs('performer', all, name);
    check(own.message.length > 1, `${name} has nothing to play`);
    // What two of them held, each would know about the other.
    for (const { path } of own.message) if (kindOf(path, unit, commission, 'performer') === 'text') { check(!held.has(path), `${path} is held by ${held.get(path)} and by ${name}`); held.set(path, name); }
    performers.push({ name, ...own });
  }
  return { turns: one.turns as number, reserve, director, performers };
});

export const RESEARCH_TOOLS = ['search', 'open'];
const MOST_LOOKS = 200;
/**
 * Who may search the web. The allowance belongs to this Position and to nobody else: the one of the whole Company, or the one of the house for which it is asked.
 * Another Position gets it only if the Owner says so, and then by a line here.
 */
const WEB = 'dramaturg';
const holdsTheWeb = (path: string, unit: string) => path === `company/${WEB}.md` || new RegExp(`^${unit}/company/${WEB}(ie)?\\.md$`).test(path);
/** What that Position may get beside texts of the unit: its own page, and the Skill that has its name. */
const ofTheDramaturg = (path: string, unit: string) => holdsTheWeb(path, unit) || new RegExp(`^${SKILLS}/khai-${WEB}/(SKILL|references/[a-z0-9-]+)\\.md$`).test(path);

export const readResearching = (text: string): ResearchingAuthorization => readAll(text, 'researching', ({ one, unit, commission, reserve, check, fields, listed }) => {
  check(JSON.stringify(one.tools) === JSON.stringify(RESEARCH_TOOLS), `the session: its tools are not ${RESEARCH_TOOLS.join(', ')}`);
  check(typeof one.program !== 'string' || one.program.startsWith('Claude Code '), 'the session: research needs Claude Code');
  for (const name of ['searches', 'pages']) check(Number.isInteger(one[name]) && (one[name] as number) >= 1 && (one[name] as number) <= MOST_LOOKS, `the session: ${name} is no whole number from 1 to ${MOST_LOOKS}`);
  const message = listed(one.message, 'message');
  const kinds = message.map(({ path }) => ofTheDramaturg(path, unit) ? 'text' : kindOf(path, unit, commission, 'dramaturg'));
  message.forEach(({ path }, at) => { check(kinds[at] !== null, `${path} must not reach the Dramaturg`); });
  const positions = message.filter(({ path }) => holdsTheWeb(path, unit));
  check(positions.length > 0, 'the message holds no page of a Dramaturg, and only the Position of a Dramaturg may search the web');
  check(positions.length < 2, 'the message holds exactly one Position of a Dramaturg');
  check(kinds.filter(kind => kind === 'question').length === 1, 'the message needs exactly one page that says what to look for, a file dramaturg-<name>.md of this commission');
  check(kinds[0] === 'question' || kinds.at(-1) === 'question', 'what to look for has to stand first or last');
  return { instructions: openingIn(one.instructions, { unit, commission, check, fields }), message, position: positions[0]?.path ?? '', searches: one.searches as number, pages: one.pages as number, reserve };
});

/** Which kind it is. Whether it is right is asked elsewhere. */
export function roleIn(text: string): Role {
  const { sessions } = split(text, 'the authorization').front;
  return ROLES.find(role => Array.isArray(sessions) && sessions[0]?.role === role) ?? 'reading';
}
