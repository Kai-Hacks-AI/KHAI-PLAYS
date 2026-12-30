// What this Skill does for the runner and for the delivery check: it makes a file out of an author's page, and it says what is wrong with a file.
// It writes nothing. One result goes to the standard output, in the form of KAAL SHARES.
import { readFileSync } from 'node:fs';
import { createResult, exitCodeOf, helpText, isHelpRequest, serialize, type Outcome } from '@kaihacksai/kaal-shares';
import { compose, type Asked, type Template } from './compose.ts';
import { inspect, objectTypes, readContract, type Contract, type Finding, type ObjectType } from './object-structure.ts';

const tool = 'khai-playwright';
const help = helpText({
  command: 'node scripts/for-the-runner.ts',
  purpose: 'Makes a file out of an author’s page of prose, and checks finished files.',
  usage: ['compose < {"type": "<type>", "page": "<text>", "known": {"language": "<tag>", "owner": "<path>" or null, "guid": "<UUID>"}}', 'check <file.md> [<file.md> ...]'],
});
const skill = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const { types } = JSON.parse(skill('runner.json')) as { types: Record<string, { prose: string; lines?: string }> };

type Answer = { outcome: Outcome; detail: Record<string, unknown> & { findings: (Finding & { path?: string })[] } };

function make(input: string): Answer {
  const { type, page, known } = JSON.parse(input) as Partial<Asked>;
  if (typeof type !== 'string' || !Object.hasOwn(types, type)) throw new Error(`this Skill has no type ${JSON.stringify(type)}`);
  if (typeof page !== 'string' || known === null || typeof known !== 'object') throw new Error('compose needs a type, a page and what is known');
  const { lines } = types[type];
  if (!lines) throw new Error(`a ${type} needs more than a page and what the runner knows, so it can be checked here and not made`);
  const made = compose({ type, page, known }, JSON.parse(skill(lines)) as Template);
  return 'findings' in made ? { outcome: 'FAIL', detail: made } : { outcome: 'PASS', detail: { ...made, findings: [] } };
}

function check(paths: string[]): Answer {
  if (!paths.length) throw new Error('check needs at least one file');
  const contracts = new Map<ObjectType, Contract>();
  const contractOf = (type: ObjectType) => {
    if (!contracts.has(type)) contracts.set(type, readContract(skill(types[type].prose), type));
    return contracts.get(type);
  };
  const findings = paths.flatMap(path => inspect(readFileSync(path, 'utf8'), contractOf).findings.map(one => ({ path, ...one })));
  return { outcome: findings.length ? 'FAIL' : 'PASS', detail: { findings } };
}

function answer([word, ...rest]: string[]): Answer {
  if (objectTypes.some(type => !types[type])) throw new Error('runner.json leaves out a type of this Skill');
  if (word === 'compose' && !rest.length) return make(readFileSync(0, 'utf8'));
  if (word === 'check') return check(rest);
  throw new Error('the word is compose or check');
}

const args = process.argv.slice(2);
if (isHelpRequest(args)) console.log(help);
else {
  let result;
  try {
    result = createResult({ tool, kind: 'deterministic', execution: 'COMPLETED', ...answer(args) });
  } catch (error) {
    result = createResult({ tool, kind: 'deterministic', execution: 'ERROR', diagnostics: [{ code: 'EXECUTION', message: (error as Error).message }] });
  }
  console.log(serialize(result));
  process.exitCode = exitCodeOf(result);
}
