// Verification bound to a delivery. A verification names the identity of its inputs; a run binds to a delivery only when
// every input it read is the delivered one. No editorial judgement, and no second verifier: this only compares identities.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Inputs = {
  source: string; turns: string; edition: string; record: string; humanRendering: 'permitted' | 'not-permitted';
  verifier: { scripts: Record<string, string>; dependency: { name: string; version: string } };
};
/** The bytes of a captured verification's inputs, read once. */
export type Snapshot = { source: Buffer; turns: Buffer; edition: Buffer; record: Buffer };
/** One verification run as found: whether its input identity could be read, its outcome, and which inputs differ. */
export type Attempt = { identity: 'established' | 'not-established'; outcome?: string; differs?: string[] };
export type Binding = { status: 'verified-final' | 'not-verified-final' | 'unbound' | 'not-run'; outcome?: string; attempts: Attempt[] };

/** The scripts `verify-edition` loads, whose digests identify the verifier. */
const VERIFIER_SCRIPTS = ['command.ts', 'edition.ts', 'identity.ts', 'verify-edition.ts'];
const DEPENDENCY = '@kaihacksai/kaal-shares';
const FIELDS = ['source', 'turns', 'edition', 'record', 'humanRendering', 'verifier'] as const;

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

/**
 * A delivered text as it is compared: LF line endings, surrounding whitespace trimmed, one final newline. This is the
 * Coordinator's extraction of a delivery, made exact, and no looser than verification, which trims when it reconstructs.
 */
export function delivered(text: string): string {
  return text.replace(/\r\n/gu, '\n').trim() + '\n';
}

function dependencyVersion() {
  let dir = dirname(fileURLToPath(import.meta.resolve(DEPENDENCY)));
  for (;;) {
    const manifest = join(dir, 'package.json');
    if (existsSync(manifest)) {
      const { name, version } = JSON.parse(readFileSync(manifest, 'utf8')) as { name?: string; version?: string };
      if (name === DEPENDENCY && version) return version;
    }
    const parent = dirname(dir);
    if (parent === dir) throw new Error(`Cannot find the installed version of ${DEPENDENCY}.`);
    dir = parent;
  }
}

/** The verifier that is running: the digest of each script it loads, and the version of its one dependency. */
export function verifierIdentity(): Inputs['verifier'] {
  const here = dirname(fileURLToPath(import.meta.url));
  return {
    scripts: Object.fromEntries(VERIFIER_SCRIPTS.map(name => [name, sha256(readFileSync(join(here, name)))])),
    dependency: { name: DEPENDENCY, version: dependencyVersion() },
  };
}

/**
 * The identity of a verification's inputs, read from the files. `verify-edition` reports it for the files it verified, and
 * the comparing side computes it for the files that were delivered, so the two can be compared without trusting either.
 */
export function expectedInputs(files: { source: string; turns: string; edition: string; record: string; humanRendering: 'permitted' | 'not-permitted' }): Inputs {
  return {
    source: sha256(readFileSync(files.source)),
    turns: sha256(readFileSync(files.turns)),
    edition: sha256(delivered(readFileSync(files.edition, 'utf8'))),
    record: sha256(delivered(readFileSync(files.record, 'utf8'))),
    humanRendering: files.humanRendering,
    verifier: verifierIdentity(),
  };
}

/** The identity of a snapshot. RED: not implemented. */
export function identityOf(_snapshot: Snapshot, _humanRendering: Inputs['humanRendering']): Inputs | undefined {
  return undefined;
}

function attempt(line: string, expected: Inputs): Attempt {
  let result: { outcome?: string; execution?: string; detail?: { inputs?: Partial<Inputs> } };
  try {
    result = JSON.parse(line.trim());
  } catch {
    return { identity: 'not-established' };
  }
  const outcome = result.outcome ?? result.execution;
  const inputs = result.detail?.inputs;
  if (!inputs || typeof inputs !== 'object') return { identity: 'not-established', ...(outcome ? { outcome } : {}) };
  const differs = FIELDS.filter(field => JSON.stringify(inputs[field]) !== JSON.stringify(expected[field]));
  return { identity: 'established', ...(outcome ? { outcome } : {}), differs };
}

/**
 * Whether verification runs bind to a delivery. Each line is a `verify-edition` result line as found, in the order run.
 * - `verified-final`: the last run on exactly the delivered inputs passed;
 * - `not-verified-final`: the last run on exactly the delivered inputs did not pass;
 * - `unbound`: runs were made, but none on exactly these inputs, or none whose identity can be established;
 * - `not-run`: no run.
 * A PASS on an earlier draft binds nothing: any change to the work or record changes its identity.
 */
export function bind(lines: string[], expected: Inputs): Binding {
  if (!lines.length) return { status: 'not-run', attempts: [] };
  const attempts = lines.map(line => attempt(line, expected));
  const last = attempts.filter(a => a.identity === 'established' && a.differs!.length === 0).at(-1);
  if (!last) return { status: 'unbound', attempts };
  return last.outcome === 'PASS'
    ? { status: 'verified-final', outcome: 'PASS', attempts }
    : { status: 'not-verified-final', ...(last.outcome ? { outcome: last.outcome } : {}), attempts };
}
