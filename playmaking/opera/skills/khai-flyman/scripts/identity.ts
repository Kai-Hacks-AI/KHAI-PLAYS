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
 * A delivered text as it is identified. Only transport is normalised: CRLF line endings become LF, and a final newline is
 * added if there is none. Everything else is content, as Markdown reads it: indentation, blank lines and spaces at either
 * end of the work, and anywhere in it, all count.
 */
export function delivered(text: string): string {
  const lf = text.replace(/\r\n/gu, '\n');
  return lf.endsWith('\n') ? lf : `${lf}\n`;
}

/** The same normalisation on bytes, without decoding them: CR and LF never occur inside a multi-byte UTF-8 character. */
const deliveredBytes = (bytes: Buffer) => Buffer.from(delivered(bytes.toString('latin1')), 'latin1');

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
 * The identity of a verification's inputs, from the bytes that were read: `verify-edition` reports the identity of exactly
 * the bytes it verified, never of the files read again.
 */
export function identityOf(snapshot: Snapshot, humanRendering: Inputs['humanRendering']): Inputs {
  return {
    source: sha256(snapshot.source),
    turns: sha256(snapshot.turns),
    edition: sha256(deliveredBytes(snapshot.edition)),
    record: sha256(deliveredBytes(snapshot.record)),
    humanRendering,
    verifier: verifierIdentity(),
  };
}

/**
 * The identity of a delivery, computed by the comparing side from the delivered files: the whole of each file, from its
 * first byte to its last. Compared with a result's identity, neither side has to be trusted.
 */
export function expectedInputs(files: { source: string; turns: string; edition: string; record: string; humanRendering: Inputs['humanRendering'] }): Inputs {
  const read = (path: string) => readFileSync(path);
  return identityOf({ source: read(files.source), turns: read(files.turns), edition: read(files.edition), record: read(files.record) }, files.humanRendering);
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
