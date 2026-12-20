// Verification bound to a delivery: the identity of a verification's inputs, and whether a run binds to what was delivered.
// RED: interfaces only. Not implemented.

export type Inputs = {
  source: string; turns: string; edition: string; record: string; humanRendering: 'permitted' | 'not-permitted';
  verifier: { scripts: Record<string, string>; dependency: { name: string; version: string } };
};
export type Attempt = { identity: 'established' | 'not-established'; outcome?: string; differs?: string[] };
export type Binding = { status: 'verified-final' | 'not-verified-final' | 'unbound' | 'not-run'; outcome?: string; attempts: Attempt[] };

export function delivered(text: string): string {
  return text;
}

export function expectedInputs(_files: { source: string; turns: string; edition: string; record: string; humanRendering: 'permitted' | 'not-permitted' }): Inputs {
  return {} as Inputs;
}

export function bind(_lines: string[], _expected: Inputs): Binding {
  return { status: 'not-run', attempts: [] };
}
