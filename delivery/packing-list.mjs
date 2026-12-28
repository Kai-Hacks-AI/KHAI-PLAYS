// Prints the packing list of a letter or a pull request: the files it offers, the files that were read, and
// what a check answered. Everything on it is taken from Git or from the command that ran here, so nobody
// copies a hash by hand. It reads the repository and changes nothing in it.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs, stripVTControlCharacters } from 'node:util';

const usage = `usage: node delivery/packing-list.mjs [--base <revision>] [--head <revision>] [--only <path>]... [--read [<revision>:]<path>]... [-- <command>...]

  --base   offer every file that differs between this revision and the head
  --head   the revision that is offered (default: HEAD)
  --only   offer only what lies at or under this path
  --read   name a file that was read and is not offered (default revision: the head)
  --       run this command on the head and record how it ended`;
const site = process.env.PACKING_LIST_SITE ?? 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS';
const kinds = { A: 'new', M: 'changed', D: 'removed', T: 'changed kind' };

function git(args, options = {}) {
  try {
    return execFileSync('git', args, { maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true, ...options });
  } catch (error) {
    throw new Error(`git ${args[0]}: ${String(error.stderr ?? error.message).trim()}`);
  }
}

const commitOf = revision => git(['rev-parse', '--verify', '--end-of-options', `${revision}^{commit}`]).toString().trim();
const code = text => {
  const fence = '`'.repeat(1 + Math.max(0, ...(text.match(/`+/g) ?? []).map(run => run.length)));
  const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
  return `${fence}${pad}${text}${pad}${fence}`;
};
const address = (commit, path) => `${site}/blob/${commit}/${path.split('/').map(encodeURIComponent).join('/')}`;

function entry(commit, path) {
  const tree = git(['--literal-pathspecs', 'ls-tree', '-z', commit, '--', path]).toString();
  const match = /^(\d+) (\w+) ([0-9a-f]+)\t([^\0]+)\0$/s.exec(tree);
  if (!match || match[4] !== path) throw new Error(`${path} is not in ${commit}`);
  const [, mode, type, object] = match;
  if (type === 'tree') throw new Error(`${path} is a folder in ${commit}, name its files`);
  if (type !== 'blob') return { path, commit, note: `another repository at ${code(object)}` };
  const hash = createHash('sha256').update(git(['cat-file', 'blob', object])).digest('hex');
  return { path, commit, hash, note: mode === '120000' ? 'a link, hashed as its target path' : '' };
}

function offered(base, head, only) {
  const fields = git(['--literal-pathspecs', 'diff', '--no-renames', '--name-status', '-z', base, head, '--', ...only]).toString().split('\0');
  const files = [];
  for (let at = 0; at + 1 < fields.length; at += 2) {
    const [status, path] = [fields[at], fields[at + 1]];
    files.push({ ...entry(status === 'D' ? base : head, path), kind: kinds[status] ?? status });
  }
  return files;
}

function row({ path, commit, hash, note, kind }) {
  const name = `[${code(path).replaceAll('|', '\\|')}](${address(commit, path)})`;
  const value = [hash && code(hash), kind === 'removed' && 'as it was in the base', note].filter(Boolean).join(', ');
  return `| ${name} | ${kind ? `${kind} | ` : ''}${value} |`;
}

/** Runs the command on the head itself, so that its answer speaks of the files on the list. */
function checked(head, command) {
  if (commitOf('HEAD') !== head) throw new Error('check out the head before a command can speak for it');
  if (git(['status', '--porcelain', '--untracked-files=normal']).toString()) {
    throw new Error('the working copy differs from the head; commit or remove the differences before a command can speak for it');
  }
  const run = spawnSync(command[0], command.slice(1), { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  if (run.error) throw new Error(`cannot run ${command[0]}: ${run.error.message}`);
  process.stderr.write(run.stdout + run.stderr);
  const counts = {};
  for (const [, name, number] of stripVTControlCharacters(run.stdout).matchAll(/^(?:#|ℹ) (tests|pass|fail|skipped) (\d+)\r?$/gm)) counts[name] = number;
  const totals = ['tests', 'pass', 'fail', 'skipped'].every(name => name in counts)
    ? ` It counted ${counts.tests} tests: ${counts.pass} passed, ${counts.fail} failed, ${counts.skipped} skipped.` : '';
  const ending = run.status === null ? `was stopped by ${run.signal}` : `ended with exit code ${run.status}`;
  return { failed: run.status !== 0, text: `${code(command.join(' '))} ${ending} on this commit, with Node ${process.version}.${totals}` };
}

export function main(argv) {
  const { values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: {
    base: { type: 'string' }, head: { type: 'string', default: 'HEAD' },
    only: { type: 'string', multiple: true, default: [] }, read: { type: 'string', multiple: true, default: [] },
  } });
  const split = argv.indexOf('--');
  const command = split < 0 ? [] : argv.slice(split + 1);
  if (positionals.length !== command.length) throw new Error(usage);
  if (!values.base && !values.read.length) throw new Error(usage);
  if (values.only.length && !values.base) throw new Error('--only needs --base');

  const head = commitOf(values.head);
  const parts = [`**Commit** ${code(head)}`];
  if (values.base) {
    const base = commitOf(values.base);
    const files = offered(base, head, values.only);
    if (!files.length) throw new Error(`nothing differs between ${base} and ${head}${values.only.length ? ' at these paths' : ''}`);
    parts[0] += `, compared with ${code(base)}`;
    const total = values.only.length ? offered(base, head, []).length - files.length : 0;
    parts.push(`**Offered** (${files.length}${total ? `; ${total} more changed outside ${values.only.map(code).join(', ')}` : ''})\n\n`
      + `| File | | SHA-256 |\n|---|---|---|\n${files.map(row).join('\n')}`);
  }
  if (values.read.length) {
    const files = values.read.map(item => {
      const at = item.indexOf(':');
      return at < 0 ? entry(head, item) : entry(commitOf(item.slice(0, at)), item.slice(at + 1));
    });
    parts.push(`**Read, not offered** (${files.length})\n\n| File | SHA-256 | Commit |\n|---|---|---|\n`
      + files.map(file => `${row(file)} ${code(file.commit)} |`).join('\n'));
  }
  let failed = false;
  if (command.length) {
    const result = checked(head, command);
    failed = result.failed;
    parts.push(`**Checked:** ${result.text}`);
  }
  if (!git(['branch', '--remotes', '--contains', head]).toString().trim()) {
    process.stderr.write('packing-list: no remote branch known here holds this commit. Push it, or the links will not open.\n');
  }
  process.stdout.write(`<details><summary>Packing list</summary>\n\n${parts.join('\n\n')}\n\n</details>\n`);
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
