import { parseArgs } from 'node:util';
import { buildIndex } from './lore-index.ts';
import type { Snapshot } from './lore-snapshot.ts';

try {
  const { values } = parseArgs({ options: {
    repo: { type: 'string' },
    revision: { type: 'string' },
    scope: { type: 'string', multiple: true },
    lender: { type: 'string', multiple: true },
  } });
  if (!values.revision) {
    throw new Error('supply --revision <full Git SHA> [--repo <path>] [--scope <repository path>] [--lender <snapshot JSON>]');
  }
  const snapshots: Snapshot[] = [{
    name: '', repo: values.repo ?? '.', revision: values.revision, scope: values.scope ?? [],
  }];
  for (const input of values.lender ?? []) {
    const { name, repo, revision, scope = [] } = JSON.parse(input) as Snapshot;
    if (typeof name !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) ||
        typeof repo !== 'string' || !repo || typeof revision !== 'string' ||
        !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(revision) ||
        !Array.isArray(scope) || scope.some(path => typeof path !== 'string') ||
        snapshots.some(snapshot => snapshot.name === name)) {
      throw new Error('each lender needs a unique slug name, repository path, full Git revision and optional scope list');
    }
    snapshots.push({ name, repo, revision, scope });
  }
  const index = buildIndex(snapshots);
  console.log(JSON.stringify(index, null, 2));
  if (index.diagnostics.length) process.exitCode = 1;
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 2;
}
