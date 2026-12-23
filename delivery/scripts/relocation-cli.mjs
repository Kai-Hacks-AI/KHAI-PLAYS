import { execFileSync } from 'node:child_process';
import {
  byteIdentity, CannotJudge, isRegularBlob, parseManifest, RelocationFailure, staleBaseline, syncRule, validateManifest,
} from '../relocation.mjs';

const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export function localGit(cwd) {
  const run = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const trees = new Map();
  return {
    commit(ref) {
      return decoder.decode(run('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`)).trim();
    },
    tree(sha) {
      if (!trees.has(sha)) {
        if (decoder.decode(run('cat-file', '-t', sha)).trim() !== 'commit') {
          throw new RelocationFailure(`Expected a commit object at ${sha}.`);
        }
        const files = new Map();
        const records = decoder.decode(run('ls-tree', '-r', '-t', '-z', sha)).split('\0');
        for (const record of records.slice(0, -1)) {
          const tab = record.indexOf('\t');
          files.set(record.slice(tab + 1), record.slice(0, tab));
        }
        trees.set(sha, files);
      }
      return trees.get(sha);
    },
    blob(oid) {
      return run('cat-file', 'blob', oid);
    },
  };
}

function manifestAt(git, current, path) {
  const entry = git.tree(current).get(path);
  if (!isRegularBlob(entry)) {
    throw new RelocationFailure('The manifest must be a regular file in current Repertoire.');
  }
  const bytes = git.blob(entry.split(' ')[2]);
  try {
    return JSON.parse(decoder.decode(bytes));
  } catch {
    throw new RelocationFailure('The manifest must contain valid UTF-8 JSON.');
  }
}

// Supply the live checker's pure rules at integration. Its current entry point
// runs on import and exposes no rules.
export function run(tool, args = process.argv.slice(2), { cwd = process.cwd(), rules } = {}) {
  const result = {
    schema: 'kaal-shares/result@1', tool, kind: 'deterministic',
    execution: 'COMPLETED', outcome: 'PASS', diagnostics: [],
  };
  let exitCode = 0;
  try {
    const required = tool === 'verify-sync' ? 4 : 3;
    const max = tool === 'verify-relocation' ? 4 : required;
    if (args.length < required || args.length > max) {
      const incoming = tool === 'verify-sync' ? ' <incoming>' : max === 4 ? ' [incoming]' : '';
      throw new CannotJudge(`Usage: ${tool} <manifest-path> <current-repertoire> <proposed-head>${incoming}`);
    }
    const [manifestPath, currentRef, headRef, incomingRef] = args;
    const git = localGit(cwd);
    const current = git.commit(currentRef);
    const head = git.commit(headRef);
    const incoming = incomingRef === undefined ? undefined : git.commit(incomingRef);
    const manifest = manifestAt(git, current, manifestPath);
    parseManifest(manifest, manifestPath);
    const context = { manifestPath, current, head, incoming, git, rules };
    if (tool === 'verify-sync' || incoming !== undefined) syncRule(manifest, context);
    if (tool === 'verify-relocation') staleBaseline(manifest, context);
    if (tool === 'verify-bytes' || tool === 'verify-relocation') byteIdentity(manifest, context);
    if (tool === 'verify-scope' || tool === 'verify-relocation') validateManifest(manifest, context);
  } catch (error) {
    const refused = error instanceof RelocationFailure;
    exitCode = refused ? 1 : 2;
    result.outcome = refused ? 'FAIL' : 'UNKNOWN';
    if (!refused && !(error instanceof CannotJudge)) result.execution = 'ERROR';
    result.diagnostics.push({
      code: refused ? 'RELOCATION_REFUSED' : 'CANNOT_JUDGE',
      message: error.stderr?.toString().trim() || error.message,
    });
  }
  process.stdout.write(`${JSON.stringify(result)}\n`);
  process.exitCode = exitCode;
}
