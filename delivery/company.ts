#!/usr/bin/env node
// Who holds what in the Company, worked out from the lines of its register. It writes one file at most, and pushes nothing.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { parseArgs } from 'node:util';
import { textFrom, runAsCommand } from './queue/desk.ts';
import { newId, now, Refused, seats, write, type Envelope } from './queue/envelope.ts';
import { formOf, isPosition, lineFields, lineSteps, notesOn, registerFolder, type Holding, type Line, type Pages } from './queue/register.ts';
import { arrivedAt, judgeRegister, type File } from './queue/roll.ts';
import { filesAt, git, home } from './queue/store.ts';

const usage = `usage: node delivery/company.ts                      who holds what, from the lines that have arrived
       node delivery/company.ts write <address> <step> [fields] --text <file>
       node delivery/company.ts check <file>...      whether lines can be delivered
Steps: ${lineSteps.join(', ')}.
Fields: --agent <agent-7 or new> --runs-on "<model and program>" --for <commission>[,<commission>] or open --through <page of a Persona>
        --persona <page of a Persona> --goes-with <address or assignment> --post <kind>[,<kind>] or none --once
        --grant <id> --act "<what was done>" --ends "<the event that ends it>" --hands-on <id>=<address>[,...]
The program fills in the rest: identities, the page of the Position, hashes, commits, and the grants that go on.
Fetch first: git fetch --prune`;

const root = () => realpathSync.native(git('rev-parse', '--show-toplevel').trimEnd());
const tipOf = () => {
  const tip = git('for-each-ref', '--format=%(objectname)', `refs/remotes/origin/${home}`).trim();
  if (!tip) throw new Error(`origin/${home} is unknown here. Fetch first.`);
  return tip;
};
const simple = (file: string) => Buffer.from(readFileSync(file, 'latin1').replaceAll('\r\n', '\n'), 'latin1');

/** Lines that lie in this clone and haven't arrived. One that has arrived and says something else is refused. */
function linesHere(tip: string): File[] {
  const arrived = new Map(arrivedAt(tip).map(({ path, bytes }) => [path, bytes]));
  const folder = join(root(), ...registerFolder.split('/'));
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile()).flatMap(entry => {
    const file = join(entry.parentPath, entry.name);
    const path = relative(root(), file).split(sep).join('/');
    const [bytes, there] = [simple(file), arrived.get(path)];
    if (there && Buffer.compare(there, bytes)) throw new Refused(`This line has arrived on ${home}, and there it stays as it is. What happens next is the next line.`, path);
    return there ? [] : [{ path, bytes }];
  });
}

const cell = (text: string) => text.replaceAll('\\', '\\\\').replaceAll('|', '\\|');
const short = (id: string) => id.slice(0, 8);
function row(one: Holding, pages: Pages): string[] {
  const { address, assignment, grants } = one;
  const work = assignment?.for;
  // Where no line has arrived, nobody can say that the seat is empty.
  return [address, isPosition(address, pages) ? 'Position' : one.opened ? 'temporary seat' : 'not opened here',
    one.last ? formOf(one, pages) : 'nothing written yet',
    assignment ? `${assignment.agent}, ${assignment.runsOn}` : '',
    assignment ? Array.isArray(work) ? work.join(', ') : work ?? 'its page' : '',
    grants.map(({ id, post, once }) => `${short(id)}${[...post!, ...once ? ['once'] : []].length ? ` (${[...post!, ...once ? ['once'] : []].join(', ')})` : ''}`).join(', '),
    notesOn(one, pages).join('; ')];
}

function table(): string {
  const tip = tipOf();
  const { holdings, pages } = judgeRegister(tip);
  const all = new Map<string, Holding>(holdings.map(one => [one.address, one]));
  const positions = filesAt(tip, 'company').flatMap(({ path }) => /^company\/([a-z\d-]+)\.md$/.exec(path)?.[1] ?? []).filter(address => isPosition(address, pages));
  for (const address of [...positions, ...Object.keys(seats)]) if (!all.has(address)) all.set(address, { address, grants: [] });
  const rows = [...all.values()].sort((a, b) => a.address < b.address ? -1 : 1).map(one => `| ${row(one, pages).map(cell).join(' | ')} |`);
  return ['# Who holds what', `Made from \`${home}\` at \`${tip}\`.`,
    ['| Address | Kind | Form | Who acts | What for | Grants | To look at |', '|---|---|---|---|---|---|---|', ...rows].join('\n')].join('\n\n').replaceAll(/ +\|/g, ' |');
}

function compose([address, step, ...args]: string[]): string {
  const text = { type: 'string' } as const;
  const { values: v } = parseArgs({ args, options: { agent: text, 'runs-on': text, for: text, through: text, persona: text, 'goes-with': text, post: text,
    once: { type: 'boolean' }, grant: text, act: text, ends: text, 'hands-on': text, text } });
  if (!address || !lineSteps.includes(step) || !v.text) throw new Error(usage);
  const tip = tipOf();
  const waiting = linesHere(tip);
  const { holdings, pages, lines } = judgeRegister(tip, waiting);
  const one: Holding = holdings.find(other => other.address === address) ?? { address, grants: [] };
  const has = lineFields(step);
  const envelope: Envelope = { id: newId(), address, step, sent: now() };
  const put = (name: string, value?: string | string[]) => { if (value !== undefined) envelope[name] = value; };
  const list = (value?: string) => value?.split(',').map(part => part.trim());
  const version = (name: string, path: string) => {
    const bytes = pages.now(path);
    if (!bytes) throw new Refused(`There is no page ${path} on ${home}.`);
    put(`${name}-sha256`, createHash('sha256').update(bytes).digest('hex'));
    put(`${name}-commit`, tip);
  };
  for (const name of ['runs-on', 'through', 'persona', 'goes-with', 'grant', 'act', 'ends'] as const) put(name, v[name]);
  put('agent', v.agent === 'new' ? `agent-${1 + Math.max(0, ...lines.map(({ agent }: Line) => Number(agent?.slice(6) ?? 0)))}` : v.agent);
  put('for', v.for === 'open' ? 'open' : list(v.for));
  put('post', v.post === 'none' ? [] : list(v.post));
  put('hands-on', list(v['hands-on']));
  put('once', v.once ? 'true' : undefined);
  if (v.through) version('through', v.through);
  if (v.persona) version('persona', v.persona);
  if (has.includes('position-sha256') && isPosition(address, pages)) version('position', `company/${address}.md`);
  if (has.includes('replaces')) put('replaces', (step === 'cast' ? one.casting : one.assignment)?.id);
  if (step === 'ended' || (step === 'granted' && v['goes-with'] !== 'address')) put('assignment', one.assignment?.id);
  if (step === 'uncast') put('casting', one.casting?.id);
  const going = has.includes('grants') ? one.grants.filter(({ goesWith }) => goesWith === 'address') : [];
  if (going.length) put('grants', going.map(({ id }) => id));

  const path = `${registerFolder}/${address}/${1 + (one.last?.number ?? 0)}.md`;
  const page = write('line', envelope, textFrom(v.text));
  judgeRegister(tip, [...waiting, { path, bytes: Buffer.from(page) }]);
  const file = join(root(), ...path.split('/'));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page, { flag: 'wx' });
  return [path, ...going.map(({ id, body }) => `A grant of the address goes on: ${short(id)}, ${body.trim().split('\n')[0]}`),
    `It can be delivered, alone or with other lines, by a pull request from register/<name> into ${home}. The Owner's approval is the decision.`].join('\n');
}

function tryFiles(files: string[]): string {
  const tip = tipOf();
  try {
    const wanted = files.map(file => relative(root(), realpathSync.native(file)).split(sep).join('/'));
    const waiting = linesHere(tip);
    judgeRegister(tip, waiting);
    return wanted.map(path => waiting.some(one => one.path === path) ? `${path}: can be delivered.` : `${path}: nothing new. It has arrived, or it is no line of the register.`).join('\n');
  } catch (error) {
    if (!(error instanceof Refused)) throw error;
    process.exitCode = 1;
    return `${error.path}: ${error.message}`;
  }
}

runAsCommand(import.meta.url, ([action, ...rest]) => {
  if (!action) return table();
  if (action === 'write') return compose(rest);
  if (action === 'check' && rest.length) return tryFiles(rest);
  throw new Error(usage);
});
