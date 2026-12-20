// Shared command plumbing: arguments, help and one SHARES result line per run.
import { readFileSync } from 'node:fs';
import { parseArgs, type ParseArgsConfig } from 'node:util';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize, type Diagnostic } from '@kaihacksai/kaal-shares';
import type { Source } from './archive.ts';
import { checkCaptured, diagnosticOf, type CapturedRecord, type Check, type Classification } from './edition.ts';
import { identityOf, type Inputs, type Snapshot } from './identity.ts';

export type Help = { command: string; purpose: string; usage: string[]; examples?: string[] };

/** A problem with how the command was invoked or set up: ERROR, never a finding. */
export class UsageError extends Error {}
/** The subject the command was pointed at is missing or unreadable: UNKNOWN, never PASS or FAIL. */
export class MissingEvidence extends Error {}

export function run(help: Help, options: ParseArgsConfig['options'], body: (values: Record<string, unknown>, positionals: string[]) => Report): number {
  const args = process.argv.slice(2);
  if (isHelpRequest(args)) {
    process.stdout.write(helpText(help));
    return 0;
  }
  const tool = `khai-flyman ${help.command}`;
  let result;
  try {
    const { values, positionals } = parseArgs({ args, options, allowPositionals: true, strict: true });
    const report = body(values as Record<string, unknown>, positionals);
    result = createResult({
      tool, kind: 'deterministic', execution: 'COMPLETED', outcome: report.ok ? 'PASS' : 'FAIL',
      diagnostics: report.diagnostics, ...(report.detail === undefined ? {} : { detail: report.detail }),
    });
  } catch (error) {
    const message = (error as Error).message;
    result = error instanceof MissingEvidence
      ? createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', outcome: 'PASS', evidence: { complete: false }, diagnostics: [{ code: 'EVIDENCE_MISSING', message }] })
      : createResult({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: error instanceof UsageError ? 'USAGE' : 'EXECUTION', message }] });
  }
  process.stdout.write(serialize(result) + '\n');
  return exitCodeOf(result);
}

export type Report = { ok: boolean; diagnostics: Diagnostic[]; detail?: unknown };

export function required(values: Record<string, unknown>, name: string): string {
  const value = values[name];
  if (typeof value !== 'string' || value === '') throw new UsageError(`Give --${name}.`);
  return value;
}

export function list(values: Record<string, unknown>, name: string): string[] {
  const value = values[name];
  return Array.isArray(value) ? value.map(String) : [];
}

export function readText(path: string): string {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    throw new MissingEvidence(`Cannot read ${path}.`);
  }
}

function parseJson<T>(text: string, path: string): T {
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new MissingEvidence(`${path} is not valid JSON: ${(error as Error).message}`);
  }
}

export function readJson<T>(path: string): T {
  return parseJson<T>(readText(path), path);
}

function parseSource(text: string, path: string): Source {
  const source = parseJson<Source>(text, path);
  if (!Array.isArray(source?.messages) || typeof source.source !== 'string') throw new MissingEvidence(`${path} is not a raw Performance source.`);
  return source;
}

export function readSource(path: string): Source {
  return parseSource(readText(path), path);
}

/**
 * One diagnostic per failed check, naming how many problems it found and the first. A check that a failed record shape
 * left unrun raises none of its own: the shape diagnostic names it.
 */
export function reportChecks(checks: Check[]): Report {
  const failed = checks.filter(check => !check.ok);
  return {
    ok: failed.length === 0,
    diagnostics: failed.filter(check => !check.notRun).map(check => ({ code: check.name.toUpperCase().replace(/-/gu, '_'), message: diagnosticOf(check, checks) })),
    detail: {
      checks: Object.fromEntries(checks.map(check => [check.name, {
        ok: check.ok, ...(check.notRun ? { notRun: check.notRun } : {}), ...(check.detail === undefined ? {} : { detail: check.detail }),
      }])),
    },
  };
}

type CapturedFiles = { source: string; turns: string; edition: string; record: string };

/** The captured inputs, each file read once, as bytes. Verification and its identity both come from this one snapshot. */
export function readCaptured(files: CapturedFiles): Snapshot & { files: CapturedFiles } {
  const read = (path: string) => {
    try {
      return readFileSync(path);
    } catch {
      throw new MissingEvidence(`Cannot read ${path}.`);
    }
  };
  return { source: read(files.source), turns: read(files.turns), edition: read(files.edition), record: read(files.record), files };
}

/**
 * Verify a captured edition from one snapshot, and name the identity of exactly that snapshot, so that a result can never
 * describe files other than those it verified, even if they change while it runs.
 */
export function verifyCaptured(snapshot: Snapshot & { files?: CapturedFiles }, rendering: Inputs['humanRendering']): Report {
  const name = (key: keyof CapturedFiles) => snapshot.files?.[key] ?? `the ${key}`;
  const source = parseSource(snapshot.source.toString('utf8'), name('source'));
  const plan = parseJson<Classification>(snapshot.turns.toString('utf8'), name('turns')).sources?.[source.source];
  if (!plan) throw new MissingEvidence(`The Human turn classification has no entry for ${source.source}.`);
  const record = parseJson<CapturedRecord>(snapshot.record.toString('utf8'), name('record'));
  const report = reportChecks(checkCaptured(source, plan, snapshot.edition.toString('utf8'), record, { humanRendering: rendering === 'permitted' }));
  return { ...report, detail: { ...(report.detail as object), inputs: identityOf(snapshot, rendering) } };
}
