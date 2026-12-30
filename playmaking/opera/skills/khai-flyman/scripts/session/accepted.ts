// Fetches, then finds the authorization that was accepted, looks whether it still counts, and reads its files at their commit.
// In the clone only the remembered branches of GitHub change. No file of it is written, and nothing is unpacked.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectPath, runArgv, type PathInfo, type RunDetail } from '@kaihacksai/kaal-hosts';
import { AUTHORIZATION_ID, castOf, commissionFolder, isUnit, partsOf, readAuthorization, readPlaying, readResearching, readWriting, REPOSITORY, roleIn, SKILLS, split, Stop, type Authorization, type Cast, type Listed, type Part, type PlayingAuthorization, type ResearchingAuthorization, type WritingAuthorization } from './authorization.ts';
import { readSkill, wrongPackages, type Skill } from './skill.ts';

export type AcceptedFile = Listed & { bytes: Buffer };
/** `under` is the name by which the reader knows it. */
export type EarlierAnswer = { id: string; sha256: string; text: string; under: string };
export type Accepted = { authorization: Authorization; acceptedIn: string; rehearsal: string; path: string; commissionFolder: string; files: AcceptedFile[]; opening: AcceptedFile | null; /** Answers of earlier sessions. They lie in rooms of this computer and in no repository. */ answers?: EarlierAnswer[]; /** Scenes of earlier plays, from there too. */ scenes?: EarlierAnswer[] };
/** `tale` lies in no repository. Whoever makes the room brings it, and only its hashes stand in the authorization. */
export type AcceptedWriting = Pick<Accepted, 'acceptedIn' | 'rehearsal' | 'path' | 'commissionFolder' | 'files'> & { authorization: WritingAuthorization; message: AcceptedFile; tale: Listed[]; skill: Skill;
  /** The texts that are there already and that the author rewrites. */
  originals: AcceptedFile[];
  /** What stands above the brief, which no author sees, and whether the author is told of a path. */
  front: Record<string, unknown>; named(path: string): boolean };

/** For each of the two in a play: its files in the order of the message, and the text in place of the program's own words. */
export type AcceptedPlaying = Pick<Accepted, 'acceptedIn' | 'rehearsal' | 'path' | 'commissionFolder'> & { authorization: PlayingAuthorization; parts: Record<Part, Pick<Accepted, 'files' | 'opening'>> };

export type AcceptedResearching = Omit<Accepted, 'authorization'> & { authorization: ResearchingAuthorization };

const DEFAULT_BRANCH = 'repertoire';
const FLYMAN = 'playmaking/opera/skills/khai-flyman';
/** What decides which program this is: the scripts, and the packages they load. */
const RUNNER = ['package.json', 'package-lock.json', 'scripts'];
const sha256 = (data: Buffer) => createHash('sha256').update(data).digest('hex');
const remote = (branch: string) => `refs/remotes/origin/${branch}`;

/** Git without a shell, without variables that lead it elsewhere, without swapped objects, and without a change of line ends. */
export class Git {
  readonly clone: string;
  readonly env: Record<string, string | undefined>;
  constructor(clone: string) {
    this.clone = clone;
    this.env = { ...Object.fromEntries(Object.entries(process.env).filter(([key]) => !/^GIT_/i.test(key))), GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' };
  }
  run(...args: string[]): RunDetail {
    const done = runArgv('git', ['-C', this.clone, '-c', 'core.autocrlf=false', ...args], { env: this.env });
    const detail = done.detail as RunDetail | undefined;
    if (!detail?.started) throw new Stop(`Git can't be started: ${done.diagnostics[0]?.message}`);
    return detail;
  }
  bytes(problem: string, ...args: string[]): Buffer {
    const { status, stdout } = this.run(...args);
    if (status !== 0) throw new Stop(problem);
    return stdout;
  }
  text(problem: string, ...args: string[]): string { return this.bytes(problem, ...args).toString('utf8').trim(); }
  /** The entries at a commit: mode, object and path. A path that isn't there has none. */
  entries(commit: string, path: string, ...more: string[]): { mode: string; object: string; path: string }[] {
    return this.text(`${commit} can't be read`, 'ls-tree', '-z', '--full-tree', ...more, commit, '--', path).split('\0').filter(Boolean).map(line => {
      const [, mode, object, name] = /^(\d+) \S+ ([0-9a-f]+)\t([\s\S]+)$/.exec(line)!;
      return { mode, object, path: name };
    });
  }
  blob(object: string): Buffer { return this.bytes(`${object} can't be read`, 'cat-file', 'blob', object); }
  isAncestor(older: string, newer: string): boolean { return this.run('merge-base', '--is-ancestor', older, newer).status === 0; }
}

function open(clone: string): Git {
  const git = new Git(clone);
  const address = git.text(`${clone} is no clone with a remote called origin`, 'config', '--get', 'remote.origin.url');
  if (!new RegExp(`^(https://github\\.com/|git@github\\.com:|ssh://git@github\\.com/)${REPOSITORY}(\\.git)?/?$`, 'i').test(address)) throw new Stop(`the clone belongs to another repository than ${REPOSITORY}`);
  if (git.text('the clone can\'t be read', 'rev-parse', '--is-shallow-repository') !== 'false') throw new Stop('the clone is shallow: it holds only a part of the history. Run: git fetch --unshallow');
  return git;
}

const fetch = (git: Git, branches: string[]) => {
  git.bytes(`GitHub couldn't be asked for ${branches.join(' and ')}. What this clone knew before isn't used`,
    'fetch', '--quiet', '--no-tags', '--no-recurse-submodules', '--no-write-fetch-head', 'origin', ...branches.map(branch => `+refs/heads/${branch}:${remote(branch)}`));
};

type Registration = { commission: string; rehearsal: string; unit: string; spent: boolean };
const registrations = (git: Git): Registration[] => git.entries(remote(DEFAULT_BRANCH), 'delivery/commissions/').map(({ object, path }) => {
  const { rehearsal, unit, spent } = JSON.parse(git.blob(object).toString('utf8'));
  return { commission: path.replace(/^.*\/|\.json$/g, ''), rehearsal, unit, spent: spent === true };
});

/** The program that runs here is the accepted one of the authorization: every script, and every package that it loads. */
function checkRunner(git: Git, harness: string, all: Registration[], folder: string) {
  const homes = all.filter(({ unit, spent }) => unit === FLYMAN && !spent).map(({ rehearsal }) => rehearsal);
  if (homes.length) fetch(git, homes);
  if (![DEFAULT_BRANCH, ...homes].some(branch => git.isAncestor(harness, remote(branch)))) throw new Stop(`harness_commit ${harness} is on no branch where the runner is accepted`);

  const wanted = new Map(RUNNER.flatMap(path => git.entries(harness, `${FLYMAN}/${path}`, '-r')).map(({ object, path }) => [path.slice(FLYMAN.length + 1), object]));
  const here: string[] = [];
  const walk = (path: string) => {
    const kind = (inspectPath(join(folder, path)).detail as PathInfo | undefined)?.kind;
    if (kind === 'folder') for (const name of readdirSync(join(folder, path))) walk(`${path}/${name}`);
    else if (kind === 'file') here.push(path);
    else if (kind !== 'absent') throw new Stop(`the runner holds a link or something else that is no file: ${path}`);
  };
  RUNNER.forEach(walk);
  // A checkout with Windows line ends is the same program.
  const plain = (data: Buffer) => data.toString('latin1').replaceAll('\r\n', '\n');
  const differ = [...new Set([...wanted.keys(), ...here])].filter(path => !wanted.has(path) || !here.includes(path) || plain(readFileSync(join(folder, path))) !== plain(git.blob(wanted.get(path)!)));
  if (differ.length || !wanted.size) throw new Stop(`the runner here is not the one of harness_commit ${harness}: ${differ.join(', ') || 'there is none at that commit'}`);

  const wrong = wrongPackages(readFileSync(join(folder, 'package-lock.json'), 'utf8'), folder);
  if (wrong.length) throw new Stop(`packages of the runner are missing or are others: ${wrong.join(', ')}. Run: npm ci --ignore-scripts`);
}

const ownFolder = fileURLToPath(new URL('../..', import.meta.url));

type Asked = { clone: string; unit: string; id: string; runner?: string };

/** The accepted text of an authorization, and where it lies. */
function find({ clone, unit, id }: Asked) {
  if (!isUnit(unit)) throw new Stop('the unit is no plain path');
  if (!AUTHORIZATION_ID.test(id)) throw new Stop('the number of an authorization is auth- and three digits');
  const git = open(clone);
  fetch(git, [DEFAULT_BRANCH]);
  const all = registrations(git);
  const live = all.filter(one => one.unit === unit && !one.spent);
  if (!live.length) throw new Stop(`${unit} has no open commission`);
  fetch(git, live.map(({ rehearsal }) => rehearsal));

  const places = live.map(one => ({ ...one, tip: git.text(`${one.rehearsal} can't be read`, 'rev-parse', '--verify', `${remote(one.rehearsal)}^{commit}`), folder: commissionFolder(one) }))
    .filter(({ tip, folder }) => git.entries(tip, `${folder}/authorizations/${id}.md`).length);
  if (!places.length) throw new Stop(`${id} is not on ${live.map(({ rehearsal }) => rehearsal).join(' or ')}. There is no session before it is accepted there`);
  if (places.length > 1) throw new Stop(`${id} stands in more than one open commission of ${unit}`);
  const [{ commission, rehearsal, tip, folder }] = places;
  const path = `${folder}/authorizations/${id}.md`;

  // Each accepted pull request is one step on the Rehearsal. The authorization came in with one of them and hasn't changed since.
  const steps = git.text(`${path} has no history`, 'log', '--first-parent', '--format=%H', tip, '--', path).split('\n').filter(Boolean);
  if (steps.length !== 1) throw new Stop(`${id} was changed after it was accepted, so it no longer counts`);
  const ordinary = (commit: string, name: string) => {
    const [entry] = git.entries(commit, name);
    if (!entry) throw new Stop(`${name} is not there at ${commit}`);
    if (entry.mode !== '100644') throw new Stop(`${name} is no ordinary file`);
    return entry.object;
  };
  const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(git.blob(ordinary(tip, path)));
  return { git, all, commission, rehearsal, tip, folder, path, text, ordinary, acceptedIn: steps[0] };
}

export const roleOf = (asked: Asked) => roleIn(find(asked).text);

/** Whether it still counts, and a way to its files. */
function prove({ git, all, commission, rehearsal, tip, folder, path, ordinary, acceptedIn }: ReturnType<typeof find>, authorization: Authorization | WritingAuthorization | PlayingAuthorization | ResearchingAuthorization, { unit, id, runner = ownFolder }: Asked) {
  if (authorization.id !== id || authorization.unit !== unit || authorization.commission !== commission) throw new Stop(`${path} is the authorization ${authorization.id} of ${authorization.unit}, ${authorization.commission}`);
  for (const other of git.entries(tip, `${folder}/authorizations/`)) {
    const name = other.path.slice(other.path.lastIndexOf('/') + 1);
    if (/^auth-\d{3}\.md$/.test(name) && split(git.blob(other.object).toString('utf8'), other.path).front.supersedes === id) throw new Stop(`${name.replace('.md', '')} has replaced ${id}`);
  }
  checkRunner(git, authorization.harness, all, runner);

  const { pin } = authorization;
  if (pin === acceptedIn || !git.isAncestor(pin, acceptedIn)) throw new Stop(`definition_pin ${pin} doesn't lie before the authorization on ${rehearsal}`);
  return ({ path: name, sha256: hash }: Listed): AcceptedFile => {
    const object = ordinary(pin, name);
    const bytes = git.blob(object);
    if (sha256(bytes) !== hash) throw new Stop(`${name} has another hash than the authorization says`);
    if (git.entries(tip, name)[0]?.object !== object) throw new Stop(`${name} has changed on ${rehearsal} since the authorization, so it no longer holds`);
    return { path: name, sha256: hash, bytes };
  };
}

export function findAccepted(asked: Asked): Accepted {
  const found = find(asked);
  const authorization = readAuthorization(found.text);
  const readFile = prove(found, authorization, asked);
  const { message, instructions } = authorization.session;
  const files = message.map(readFile);
  return { authorization, opening: instructions && readFile(instructions), acceptedIn: found.acceptedIn, rehearsal: found.rehearsal, path: found.path, commissionFolder: found.folder, files };
}

export function findResearching(asked: Asked): AcceptedResearching {
  const found = find(asked);
  const authorization = readResearching(found.text);
  const readFile = prove(found, authorization, asked);
  const { message, instructions, position } = authorization.session;
  const files = message.map(readFile);
  // The web comes with the Position, so a page that only bears its name gives nothing.
  if (split(files.find(({ path }) => path === position)!.bytes.toString('utf8'), position).front.type !== 'position') throw new Stop(`${position} is no Position, so nobody may search the web with it`);
  return { authorization, opening: instructions && readFile(instructions), acceptedIn: found.acceptedIn, rehearsal: found.rehearsal, path: found.path, commissionFolder: found.folder, files };
}

export function findPlaying(asked: Asked): AcceptedPlaying {
  const found = find(asked);
  const authorization = readPlaying(found.text);
  const readFile = prove(found, authorization, asked);
  const { session } = authorization;
  const parts = Object.fromEntries(partsOf(session).map(part => { const { instructions, message } = castOf<Cast>(session, part); return [part, { files: message.map(readFile), opening: instructions && readFile(instructions) }]; })) as AcceptedPlaying['parts'];
  return { authorization, parts, acceptedIn: found.acceptedIn, rehearsal: found.rehearsal, path: found.path, commissionFolder: found.folder };
}

export function findWriting(asked: Asked): AcceptedWriting {
  const found = find(asked);
  const authorization = readWriting(found.text);
  const readFile = prove(found, authorization, asked);
  const { pin, session: { message, inputs, brief, house, skill: name, makes } } = authorization;
  const tale = inputs.filter(({ path }) => path.startsWith('tale/'));
  const files = inputs.filter(one => !tale.includes(one)).map(readFile);
  const first = readFile(message);
  const originals = [...new Map(makes.flatMap(({ rewrites }) => rewrites).map(old => [old.path, old] as const)).values()].map(readFile);

  // Everything of the Skill comes from the same commit: what the author reads, and the command that the author never sees.
  const own = `${SKILLS}/${name}/`;
  const lies = found.git.entries(pin, own, '-r').filter(({ mode, path }) => mode === '100644' && !path.endsWith('.test.ts')).map(({ path, object }) => ({ path: path.slice(own.length), object }));
  const has = files.filter(({ path }) => path.startsWith(own)).map(({ path }) => path.slice(own.length));
  const whole = lies.map(({ path }) => path).filter(path => path === 'SKILL.md' || path.startsWith('references/'));
  const differ = [...whole.filter(path => !has.includes(path)), ...has.filter(path => !whole.includes(path))];
  if (differ.length || !whole.length) throw new Stop(`the author gets the Skill whole, SKILL.md and its references. Listed and there aren't the same: ${differ.map(path => own + path).join(', ') || 'there is none'}`);
  const skill = readSkill(name, new Map(lies.map(({ path, object }) => [path, found.git.blob(object)])), asked.runner ?? ownFolder);
  const folder = `${found.folder}/`;
  for (const { path } of files) if (!path.startsWith(own) && !path.startsWith(folder) && !skill.gets.some(start => path.startsWith(start))) throw new Stop(`${name} doesn't let an author read ${path}`);

  if (!first.bytes.includes(brief)) throw new Stop(`${message.path} doesn't name the brief ${brief}`);
  const { front, body } = split(files.find(({ path }) => path === brief)!.bytes.toString('utf8'), brief);
  if (house && !body.includes(`${house}/company/`)) throw new Stop(`the brief doesn't speak of ${house}, so none of its texts may lie in this room`);
  const told = body + split(first.bytes.toString('utf8'), message.path).body;
  return { authorization, skill, front, named: path => told.includes(path), message: first, acceptedIn: found.acceptedIn, rehearsal: found.rehearsal, path: found.path, commissionFolder: found.folder, files, tale, originals };
}
