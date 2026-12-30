// Reads what a Skill says about itself in its runner.json, and runs its one command. The command knows two words: it makes a file out of an author's page, and it checks finished files.
// What a text is about, and what a good one looks like, stands in the Skill. It comes from the commit that the authorization names, and its packages are those of the runner.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { realPath, removeTree } from '@kaihacksai/kaal-hosts';
import { interpretRun } from '@kaihacksai/kaal-shares';
import { Stop } from './authorization.ts';
import type { Environment } from './machine.ts';
import { fewVariables } from './run.ts';

/** The technical lines above a text, and where each value comes from. */
export type Lines = Record<string, { from: 'page' | 'type' | 'brief' | 'authorization' | 'new'; optional?: boolean }>;
export type Skill = {
  name: string;
  /** Its files by their path in the Skill, and the folder of the runner, whose packages it uses. */
  files: Map<string, Buffer>; runner: string;
  command: string;
  /** For each type the technical lines, or null for a type that it can check and not make. */
  types: Map<string, Lines | null>;
  /** What an author may read beside the brief and the Skill, as beginnings of paths. */
  gets: string[];
};
export type Finding = { line: number; part: 'prose' | 'technical'; message: string };
export type Found = Finding & { path: string };
/** A file, and for each of its lines the line on the page, or null for a technical one. */
export type Made = { file: string; pageLines: (number | null)[] };

type Lock = { packages: Record<string, { integrity?: string; dev?: boolean }> };
/** The packages that a lock names and that aren't installed exactly so. */
export function wrongPackages(lock: string, runner: string): string[] {
  let installed: Lock = { packages: {} };
  try { installed = JSON.parse(readFileSync(join(runner, 'node_modules', '.package-lock.json'), 'utf8')); } catch { /* Then every package is missing. */ }
  return Object.entries((JSON.parse(lock) as Lock).packages).filter(([name, { dev, integrity }]) => name && !dev && (!integrity || installed.packages[name]?.integrity !== integrity)).map(([name]) => name.replace('node_modules/', ''));
}

const PLACE = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*\.(ts|json)$/i;
const SOURCES = ['page', 'type', 'brief', 'authorization', 'new'];
type Fields = Record<string, any>;
const isFields = (value: unknown): value is Fields => value !== null && typeof value === 'object' && !Array.isArray(value);

export function readSkill(name: string, files: Map<string, Buffer>, runner: string): Skill {
  const json = (path: unknown): Fields => {
    const bytes = typeof path === 'string' && PLACE.test(path) ? files.get(path) : undefined;
    if (!bytes) throw new Stop(`${name} has no ${JSON.stringify(path)} at the commit of the brief`);
    let read: unknown;
    try { read = JSON.parse(bytes.toString('utf8')); } catch { /* Told below. */ }
    if (!isFields(read)) throw new Stop(`${name}: ${path} can't be read`);
    return read;
  };
  const { contract, command, types, author = {} } = json('runner.json');
  if (contract !== 1) throw new Stop(`${name} follows another contract than this runner: ${JSON.stringify(contract)}`);
  if (typeof command !== 'string' || !PLACE.test(command) || !files.has(command)) throw new Stop(`${name} names no command of its own: ${JSON.stringify(command)}`);
  if (!isFields(types)) throw new Stop(`${name} names no types`);
  const gets = isFields(author) ? author.gets ?? [] : null;
  if (!Array.isArray(gets) || !gets.every(one => typeof one === 'string' && one)) throw new Stop(`${name}: what an author may read is no list`);
  const lock = files.get('package-lock.json');
  if (!lock) throw new Stop(`${name} doesn't say which packages it needs`);
  const wrong = wrongPackages(lock.toString('utf8'), runner);
  if (wrong.length) throw new Stop(`${name} needs other packages than this runner has: ${wrong.join(', ')}`);

  const linesOf = (type: string, path: unknown): Lines => {
    const lines = json(path);
    for (const [line, one] of Object.entries(lines)) if (!isFields(one) || !SOURCES.includes(one.from) || ![undefined, true, false].includes(one.optional)) throw new Stop(`${name}: nobody knows where ${line} of a ${type} comes from`);
    return lines as Lines;
  };
  return { name, files, runner, command, gets, types: new Map(Object.entries(types).map(([type, one]) => [type, isFields(one) && one.lines !== undefined ? linesOf(type, one.lines) : null])) };
}

/** Runs the command in an empty folder that is taken away again, without a login. A command that fails has found nothing: then nothing goes on. */
function ask({ name, files, runner, command }: Skill, words: string[], environment: Environment, { input = '', texts = new Map() }: { input?: string; texts?: Map<string, string> }): Fields {
  const folder = realPath(mkdtempSync(join(tmpdir(), 'khai-skill-')));
  try {
    const put = (path: string, content: string | Buffer) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, content, { flag: 'wx' }); };
    for (const [path, bytes] of files) put(join(folder, 'skill', ...path.split('/')), bytes);
    mkdirSync(join(folder, 'texts'));
    for (const [path, text] of texts) put(join(folder, 'texts', ...path.split('/')), text);
    symlinkSync(join(runner, 'node_modules'), join(folder, 'skill', 'node_modules'), 'junction');
    const done = spawnSync(process.execPath, ['--no-warnings', join(folder, 'skill', ...command.split('/')), ...words], { cwd: join(folder, 'texts'), env: fewVariables(environment), input, encoding: 'utf8', timeout: 60_000, windowsHide: true });
    const fails = (why: string) => new Stop(`${name} itself failed at "${words[0]}", so nothing goes to the author: ${why}`);
    if (done.error) throw fails(done.error.message);
    const { outcome, problems, result } = interpretRun({ exit: done.status, stdout: done.stdout });
    if (problems.length || !result || outcome !== 'PASS' && outcome !== 'FAIL') throw fails(result?.diagnostics.map(({ message }) => message).join('; ') || done.stderr.slice(0, 500) || problems.join('; ') || String(outcome));
    const detail: unknown = result.detail;
    const findings = isFields(detail) ? detail.findings : null;
    const good = Array.isArray(findings) && findings.every(one => isFields(one) && Number.isInteger(one.line) && one.line > 0 && ['prose', 'technical'].includes(one.part) && typeof one.message === 'string' && one.message.trim() && !/[\r\n]/.test(one.message));
    if (!good || (outcome === 'FAIL') !== findings.length > 0) throw fails('its answer has another form than the contract');
    // What it says may reach the author, and no folder of this computer does.
    const plain = (text: string) => text.replaceAll('\\', '/').toLowerCase();
    if (findings.some(({ message }) => [folder, 'node:internal'].some(mark => plain(message).includes(plain(mark))))) throw fails('a finding names a folder of this computer');
    return detail as Fields;
  } finally { removeTree(folder); }
}

/** Makes a file, or says what is wrong with the page. */
export function compose(skill: Skill, asked: { type: string; page: string; known: Record<string, string | null> }, environment: Environment): Made | { findings: Finding[] } {
  const { findings, file, pageLines } = ask(skill, ['compose'], environment, { input: JSON.stringify(asked) });
  if (findings.length) return { findings };
  if (typeof file !== 'string' || !Array.isArray(pageLines) || pageLines.length !== file.split('\n').length || !pageLines.every(one => one === null || Number.isInteger(one) && one > 0)) throw new Stop(`${skill.name} made a file and doesn't say which line of the page each of its lines is`);
  return { file, pageLines };
}

export function check(skill: Skill, files: Map<string, string>, environment: Environment): Found[] {
  const { findings } = ask(skill, ['check', ...files.keys()], environment, { texts: files });
  if (!findings.every(({ path }: Fields) => files.has(path))) throw new Stop(`${skill.name} speaks of a file that nobody showed it`);
  return findings;
}
