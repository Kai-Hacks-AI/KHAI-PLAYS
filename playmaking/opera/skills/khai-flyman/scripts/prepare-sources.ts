import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { Git, prepare, sha256, type SourcesConfig } from './archive.ts';
import { readJson, required, run, UsageError } from './command.ts';

process.exitCode = run({
  command: 'prepare-sources',
  purpose: 'derive raw Performance sources from committed archive records, or check that frozen sources still match them',
  usage: ['node scripts/prepare-sources.ts --config <sources.json> --out <folder> [--check] [--repo <folder>] [--revision <rev>]'],
  examples: ['node scripts/prepare-sources.ts --config ../workshop/corpus/sources.json --out ../workshop/corpus --check'],
}, {
  config: { type: 'string' }, out: { type: 'string' }, check: { type: 'boolean' },
  repo: { type: 'string' }, revision: { type: 'string' },
}, values => {
  const configPath = resolve(required(values, 'config'));
  const out = resolve(required(values, 'out'));
  const config = readJson<SourcesConfig>(configPath);
  if (!Array.isArray(config.sources) || !config.archiveRevision) throw new UsageError(`${configPath} is not a sources configuration.`);
  const repo = typeof values.repo === 'string'
    ? resolve(values.repo)
    : execFileSync('git', ['-C', dirname(configPath), 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const revision = typeof values.revision === 'string' ? values.revision : config.archiveRevision;
  const { files } = prepare(config, new Git(repo, revision));
  const digests = Object.fromEntries([...files].map(([path, bytes]) => [path, sha256(bytes)]));
  if (values.check) {
    const differing = [...files].filter(([path, bytes]) => {
      const target = join(out, path);
      return !existsSync(target) || !readFileSync(target).equals(bytes);
    }).map(([path]) => path);
    return {
      ok: differing.length === 0,
      diagnostics: differing.map(path => ({ code: 'NOT_IDENTICAL', message: `${path} differs from its regeneration at ${revision}` })),
      detail: { revision, compared: files.size, identical: files.size - differing.length, differing, digests },
    };
  }
  for (const [path, bytes] of files) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), bytes);
  }
  return { ok: true, diagnostics: [], detail: { revision, written: files.size, digests } };
});
