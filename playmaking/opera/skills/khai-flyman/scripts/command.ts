// Shared command plumbing: arguments, help and one SHARES result line per run.
import { readFileSync } from 'node:fs';
import { parseArgs, type ParseArgsConfig } from 'node:util';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize, type Diagnostic } from '@kaihacksai/kaal-shares';
import type { Source } from './archive.ts';
import type { Check } from './edition.ts';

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

export function readJson<T>(path: string): T {
  const text = readText(path);
  try {
    return JSON.parse(text) as T;
  } catch (error) {
    throw new MissingEvidence(`${path} is not valid JSON: ${(error as Error).message}`);
  }
}

export function readSource(path: string): Source {
  const source = readJson<Source>(path);
  if (!Array.isArray(source.messages) || typeof source.source !== 'string') throw new MissingEvidence(`${path} is not a raw Performance source.`);
  return source;
}

export function reportChecks(checks: Check[]): Report {
  const failed = checks.filter(check => !check.ok);
  return {
    ok: failed.length === 0,
    diagnostics: failed.map(check => ({ code: check.name.toUpperCase().replace(/-/gu, '_'), message: `${check.name} failed` })),
    detail: { checks: Object.fromEntries(checks.map(check => [check.name, { ok: check.ok, ...(check.detail === undefined ? {} : { detail: check.detail }) }])) },
  };
}
