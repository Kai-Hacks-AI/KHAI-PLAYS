// Prints the packing list of a letter or a pull request: the files it offers, the files that were read, and
// what a check answered. Everything on it is taken from Git or from the command that ran here, so nobody
// copies a hash by hand. It reads the repository and changes nothing in it.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs, stripVTControlCharacters } from 'node:util';

const usage = `usage: node delivery/packing-list.mjs [--base <revision>] [--head <revision>] [--only <path>]... [--read [<revision>:]<path>]... [-- <command>...]

  --base   offer every file that the head has changed since it left this revision
  --head   the revision that is offered (default: HEAD)
  --only   offer only what lies at or under this path
  --read   name a file that was read and is not offered (default revision: the head)
  --       run this command on the head and record how it ended

Paths start at the root of the repository, wherever you stand. The command runs where you stand.`;
const site = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS';
const kinds = { A: 'new', M: 'changed', D: 'removed', T: 'changed kind' };

function git(args) {
  try {
    return execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
  } catch (error) {
    throw new Error(`git ${args.find(arg => !arg.startsWith('--'))}: ${String(error.stderr ?? error.message).trim()}`);
  }
}

const commitOf = revision => git(['rev-parse', '--verify', '--end-of-options', `${revision}^{commit}`]).toString().trim();
/** Text as a Markdown code span that keeps every backtick and space. Line breaks and other control characters are written out. */
const code = text => {
  const shown = /\p{Cc}/u.test(text) ? JSON.stringify(text).replace(/\p{Cc}/gu, sign => `\\u${sign.codePointAt(0).toString(16).padStart(4, '0')}`) : text;
  const fence = '`'.repeat(1 + Math.max(0, ...(shown.match(/`+/g) ?? []).map(run => run.length)));
  const pad = /^`|`$|^ .* $/.test(shown) ? ' ' : '';
  return `${fence}${pad}${shown}${pad}${fence}`;
};
// A bracket left as it is would end the Markdown link.
const encoded = part => encodeURIComponent(part).replace(/[!'()*]/g, sign => `%${sign.charCodeAt(0).toString(16).toUpperCase()}`);
const address = (commit, path) => `${site}/blob/${commit}/${path.split('/').map(encoded).join('/')}`;

function entry(commit, path) {
  if (!path) throw new Error('--read needs a path');
  const tree = git(['--literal-pathspecs', 'ls-tree', '--full-tree', '-z', commit, '--', path]).toString();
  const match = /^(\d+) (\w+) ([0-9a-f]+)\t([^\0]+)\0$/s.exec(tree);
  if (!match || match[4] !== path) throw new Error(`${path} is not in ${commit}`);
  const [, mode, type, object] = match;
  if (type === 'tree') throw new Error(`${path} is a folder in ${commit}, name its files`);
  if (type !== 'blob') return { path, commit, note: `another repository at ${code(object)}` };
  const hash = createHash('sha256').update(git(['cat-file', 'blob', object])).digest('hex');
  return { path, commit, hash, note: mode === '120000' ? 'a link, hashed as its target path' : '' };
}

/** Where the head left the base. What the base has gained since then is not the head's doing, and must not look like a removal. */
function origin(base, head) {
  try {
    return git(['merge-base', base, head]).toString().trim();
  } catch {
    throw new Error(`${base} and ${head} have no history in common`);
  }
}

/** What differs between base and head, as pairs of status and path. */
function changes(base, head, only = []) {
  const paths = only.map(path => `:(top,literal)${path}`);
  const fields = git(['diff', '--no-renames', '--no-relative', '--name-status', '-z', base, head, '--', ...paths]).toString().split('\0');
  const pairs = [];
  for (let at = 0; at + 1 < fields.length; at += 2) pairs.push([fields[at], fields[at + 1]]);
  return pairs;
}

/** A file named by --read. What stands before the first colon is a revision if Git knows it as one. */
function readFile(head, item) {
  const at = item.indexOf(':');
  if (at < 0) return entry(head, item);
  let commit;
  try {
    commit = commitOf(item.slice(0, at));
  } catch {
    try {
      return entry(head, item);
    } catch (error) {
      throw new Error(`${error.message}, and ${item.slice(0, at) || 'nothing'} is no revision`);
    }
  }
  return entry(commit, item.slice(at + 1));
}

function row({ path, commit, hash, note, kind }) {
  const name = `[${code(path).replaceAll('|', '\\|')}](${address(commit, path)})`;
  const value = [hash && code(hash), kind === 'removed' && 'as it was in the base', note].filter(Boolean).join(', ');
  return `| ${name} | ${kind ? `${kind} | ` : ''}${value} |`;
}

function assertHead(head, when) {
  if (commitOf('HEAD') !== head) throw new Error(when === 'before' ? 'check out the head before a command can speak for it' : 'the command left another commit checked out, so its answer does not stand for the head');
  if (git(['status', '--porcelain', '--untracked-files=normal']).toString()) {
    throw new Error(when === 'before'
      ? 'the working copy differs from the head; commit or remove the differences before a command can speak for it'
      : 'the command changed the working copy, so its answer does not stand for the head; see git status');
  }
}

/** The totals of every test run in the output, added up. Nothing, if there is none or if one of them is incomplete. */
export function totals(output) {
  const names = ['tests', 'pass', 'fail', 'skipped'];
  const runs = [];
  for (const [, name, number] of stripVTControlCharacters(output).matchAll(/^(?:#|ℹ) (tests|pass|fail|skipped) (\d+)\r?$/gm)) {
    if (name === 'tests') runs.push({});
    if (!runs.length) return '';
    runs.at(-1)[name] = Number(number);
  }
  if (!runs.length || runs.some(run => names.some(name => !(name in run)))) return '';
  const [tests, pass, fail, skipped] = names.map(name => runs.reduce((sum, run) => sum + run[name], 0));
  return ` It counted ${tests} tests${runs.length > 1 ? ` in ${runs.length} runs` : ''}: ${pass} passed, ${fail} failed, ${skipped} skipped.`;
}

/** Why a command could not start. Windows starts npm and its like only through its own shell. */
export function startProblem(program, error, platform = process.platform) {
  const hint = platform === 'win32' && ['ENOENT', 'EINVAL'].includes(error.code) ? `. If it is a script such as npm, write: -- cmd /c ${program} ...` : '';
  return `cannot run ${program}: ${error.message}${hint}`;
}

/** Runs the command on the head itself, so that its answer speaks of the files on the list. */
function checked(head, command) {
  assertHead(head, 'before');
  const run = spawnSync(command[0], command.slice(1), { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  if (run.error) throw new Error(startProblem(command[0], run.error));
  process.stderr.write(run.stdout + run.stderr);
  assertHead(head, 'after');
  const ending = run.status === null ? `was stopped by ${run.signal}` : `ended with exit code ${run.status}`;
  return { failed: run.status !== 0, text: `${code(command.join(' '))} ${ending} on this commit, with Node ${process.version}.${totals(run.stdout)}` };
}

export function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
    base: { type: 'string' }, head: { type: 'string', default: 'HEAD' },
    only: { type: 'string', multiple: true, default: [] }, read: { type: 'string', multiple: true, default: [] },
  } });
  const split = argv.indexOf('--');
  const command = split < 0 ? [] : argv.slice(split + 1);
  if (positionals.length !== command.length || (split >= 0 && !command.length)) throw new Error(usage);
  if (!values.base && !values.read.length) throw new Error(usage);
  if (values.only.length && !values.base) throw new Error('--only needs --base');

  const head = commitOf(values.head);
  const parts = [`**Commit** ${code(head)}`];
  const named = new Set([head]);
  let files = [];
  if (values.base) {
    const asked = commitOf(values.base);
    const base = origin(asked, head);
    named.add(asked).add(base);
    files = changes(base, head, values.only).map(([status, path]) => ({ ...entry(status === 'D' ? base : head, path), kind: kinds[status] ?? status }));
    if (!files.length) throw new Error(`nothing differs between ${base} and ${head}${values.only.length ? ' at these paths' : ''}`);
    parts[0] += `, compared with ${code(base)}${asked === base ? '' : `, where it left the history of ${code(asked)}`}`;
    const total = values.only.length ? changes(base, head).length - files.length : 0;
    parts.push(`**Offered** (${files.length}${total ? `; ${total} more changed outside ${values.only.map(code).join(', ')}` : ''})\n\n`
      + `| File | | SHA-256 |\n|---|---|---|\n${files.map(row).join('\n')}`);
  }
  if (values.read.length) {
    const identity = file => [file.path, file.hash ?? file.note].join('\0');
    const read = values.read.map(item => readFile(head, item));
    const both = read.find(file => files.some(other => identity(other) === identity(file)));
    if (both) throw new Error(`${both.path} is offered, so it cannot stand under "Read, not offered"`);
    for (const file of read) named.add(file.commit);
    parts.push(`**Read, not offered** (${read.length})\n\n| File | SHA-256 | Commit |\n|---|---|---|\n`
      + read.map(file => `${row(file)} ${code(file.commit)} |`).join('\n'));
  }
  let failed = false;
  if (command.length) {
    const result = checked(head, command);
    failed = result.failed;
    parts.push(`**Checked:** ${result.text}`);
  }
  for (const commit of named) {
    if (git(['branch', '--remotes', '--contains', commit]).toString().trim()) continue;
    process.stderr.write(`packing-list: no remote branch known here holds ${commit}. Push it, or its links will not open.\n`);
  }
  process.stdout.write(`<details><summary>Packing list</summary>\n\n${parts.join('\n\n')}\n\n</details>\n`);
  return failed ? 1 : 0;
}

// The native real paths agree on the case of a Windows drive letter, however the caller wrote it.
if (process.argv[1] && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
