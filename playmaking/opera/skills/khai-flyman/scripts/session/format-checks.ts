// Runs the format checks of the Playwright Skill on the texts that an author made, and gives back what they said. No model, and nobody's file.
// The checks are those of the commit that the author's Skill comes from. Their packages are those of the runner, which are compared before.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { realPath, removeTree } from '@kaihacksai/kaal-hosts';
import { SKILL_FOLDER, Stop } from './authorization.ts';
import type { Environment } from './machine.ts';
import { fewVariables } from './run.ts';

/** The files of the checks, by their path in the Skill, and the folder of the runner, whose packages they use. */
export type Checks = { files: Map<string, Buffer>; runner: string };
export type Checked = { found: boolean; output: string };

type Lock = { packages: Record<string, { integrity?: string; dev?: boolean }> };
/** The packages that a lock names and that aren't installed exactly so. */
export function wrongPackages(lock: string, runner: string): string[] {
  let installed: Lock = { packages: {} };
  try { installed = JSON.parse(readFileSync(join(runner, 'node_modules', '.package-lock.json'), 'utf8')); } catch { /* Then every package is missing. */ }
  return Object.entries((JSON.parse(lock) as Lock).packages).filter(([name, { dev, integrity }]) => name && !dev && (!integrity || installed.packages[name]?.integrity !== integrity)).map(([name]) => name.replace('node_modules/', ''));
}

/** The dramatic files among these paths. Commissions, records and Sourcebooks have no form that these checks know. */
export const toCheck = (unit: string, paths: string[]): string[] =>
  paths.filter(path => path.startsWith(`${unit}/`) && path.endsWith('.md') && !/\/(commissions|rehearsals)\//.test(path) && !/\/(sourcebook|repertoire)\.md$/.test(path)).sort();

export function runChecks({ files, runner }: Checks, unit: string, texts: Map<string, Buffer>, environment: Environment): Checked {
  const lock = files.get('package-lock.json');
  if (!lock || !files.has('scripts/check-object.ts') || !files.has('scripts/check-persona.ts')) throw new Stop(`${SKILL_FOLDER} holds no format checks at the commit of the brief`);
  const wrong = wrongPackages(lock.toString('utf8'), runner);
  if (wrong.length) throw new Stop(`the format checks need other packages than this runner has: ${wrong.join(', ')}`);

  const folder = realPath(mkdtempSync(join(tmpdir(), 'khai-checks-')));
  try {
    const put = (path: string, bytes: Buffer) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes, { flag: 'wx' }); };
    for (const [path, bytes] of files) put(join(folder, 'skill', ...path.split('/')), bytes);
    for (const [path, bytes] of texts) put(join(folder, 'texts', ...path.split('/')), bytes);
    symlinkSync(join(runner, 'node_modules'), join(folder, 'skill', 'node_modules'), 'junction');

    const all = [...texts.keys()].sort();
    const personas = all.filter(path => /\/personas?\//.test(path) || /^type: *["']?persona\b/m.test(texts.get(path)!.toString('utf8').split(/^---\s*$/m)[1] ?? ''));
    let found = false;
    let output = '';
    for (const [script, list] of [['check-object.ts', all], ['check-persona.ts', personas]] as const) {
      if (!list.length) continue;
      const done = spawnSync(process.execPath, ['--no-warnings', join(folder, 'skill', 'scripts', script), ...list], { cwd: join(folder, 'texts'), env: fewVariables(environment), encoding: 'utf8', timeout: 60_000, windowsHide: true });
      if (done.error || done.status !== 0 && done.status !== 1) throw new Stop(`${script} itself failed, so nothing goes back: ${done.error?.message ?? done.stderr.slice(0, 500)}`);
      if (done.status) found = true;
      output += done.stdout + done.stderr;
    }
    // Only findings about the author's own files may go back.
    const plain = output.replaceAll('\\', '/').toLowerCase();
    const others = [...plain.matchAll(/\b(?:plays|playhouses|patterns|playmaking)\/[a-z0-9-]+/g)].some(([place]) => place !== unit);
    if (others || [folder, 'node:internal', 'commissions/', 'rehearsals/'].some(mark => plain.includes(mark.replaceAll('\\', '/').toLowerCase()))) throw new Stop(`the output of the format checks names something beside the author's files, so nothing goes back. Ask the Owner. It says:\n${output}`);
    return { found, output };
  } finally { removeTree(folder); }
}
