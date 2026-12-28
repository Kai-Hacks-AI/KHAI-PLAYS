import { execFileSync } from 'node:child_process';

export type Snapshot = { name: string; repo: string; revision: string; scope: string[] };
export type Document = { scope: string; path: string; text: string };

export const defaultScope = ['playmaking', 'plays', 'patterns', 'playhouses'];
const historical = /^(?:playmaking\/[^/]+\/(?:evaluation|rehearsals|skills)|patterns\/[^/]+\/rehearsals|plays\/[^/]+\/rehearsals)\//;
const commissions = /^(?:(?:patterns|plays|playhouses|productions)\/[^/]+|(?:performances|publications)\/[^/]+\/[^/]+|playmaking\/[^/]+\/(?:company|(?:skills|shared|evaluation)\/[^/]+))\/commissions\//;
const vendor = /(?:^|\/)(?:vendor|node_modules)\//;
const optedIn = (scope: string[], file: string, pattern: RegExp) =>
  scope.some(s => pattern.test(`${s}/`) && (file === s || file.startsWith(`${s}/`)));
const decoder = new TextDecoder('utf-8', { fatal: true });

function git(repo: string, args: string[], input?: string) {
  return execFileSync('git', args, { cwd: repo, input, maxBuffer: 128 * 1024 * 1024, windowsHide: true });
}

export function readSnapshot(snapshot: Snapshot): Document[] {
  const { name, repo, revision, scope } = snapshot;
  if (!/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(revision)) {
    throw new Error('supply the full immutable Git commit SHA');
  }
  if (git(repo, ['cat-file', '-t', revision]).toString().trim() !== 'commit') {
    throw new Error('snapshot revision is not a commit');
  }
  const paths = scope.length ? scope : defaultScope;
  if (paths.some(path => !/^[\w.-]+(?:\/[\w.-]+)*$/.test(path) || path.split('/').some(part => part === '.' || part === '..'))) {
    throw new Error('scope paths must be literal repository-relative paths using forward slashes (/)');
  }
  const entries = git(repo, ['--literal-pathspecs', 'ls-tree', '-r', '-z', revision, '--', ...paths])
    .toString().split('\0').flatMap(entry => {
      const match = /^100(?:644|755) blob ([a-f0-9]+)\t(.+\.md)$/s.exec(entry);
      const excluded = match && (
        (historical.test(match[2]) && !optedIn(scope, match[2], historical)) ||
        (vendor.test(match[2]) && !optedIn(scope, match[2], vendor)) ||
        (commissions.test(match[2]) && !optedIn(scope, match[2], commissions))
      );
      if (!match || excluded) return [];
      return [{ sha: match[1], path: match[2] }];
    });
  if (!entries.length) return [];
  const bodies = git(repo, ['cat-file', '--batch'], entries.map(entry => entry.sha + '\n').join(''));
  let offset = 0;
  return entries.map(({ sha, path }) => {
    const end = bodies.indexOf(10, offset);
    const header = bodies.subarray(offset, end).toString().split(' ');
    if (end < 0 || header[0] !== sha || header[1] !== 'blob' || !/^\d+$/.test(header[2])) {
      throw new Error(`cannot read tracked blob for ${path}`);
    }
    const size = Number(header[2]);
    const start = end + 1;
    offset = start + size + 1;
    if (bodies[offset - 1] !== 10) throw new Error(`incomplete tracked blob for ${path}`);
    try {
      return { scope: name, path, text: decoder.decode(bodies.subarray(start, start + size)) };
    } catch {
      throw new Error(`tracked Markdown is not UTF-8: ${path}`);
    }
  });
}

export function blobAtRevision(
  repo: string,
  revision: string,
  path: string,
  snapshot: string,
): { ok: true; blob: string } | { ok: false; reason: 'not-commit' | 'not-in-history' | 'missing-path' } {
  const read = (...args: string[]) => {
    try {
      return execFileSync('git', args, { cwd: repo, stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true })
        .toString()
        .trim();
    } catch {
      return undefined;
    }
  };
  if (read('cat-file', '-t', revision) !== 'commit') return { ok: false, reason: 'not-commit' };
  if (read('merge-base', '--is-ancestor', revision, snapshot) === undefined) return { ok: false, reason: 'not-in-history' };
  const blob = read('rev-parse', '--verify', `${revision}:${path}`);
  return blob ? { ok: true, blob } : { ok: false, reason: 'missing-path' };
}
