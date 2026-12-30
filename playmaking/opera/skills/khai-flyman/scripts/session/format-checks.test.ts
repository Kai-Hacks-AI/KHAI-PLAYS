// The real checks of the Playwright Skill beside this one, with the packages of this runner.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { Stop } from './authorization.ts';
import { skill, unit } from './fixture.ts';
import { runChecks, toCheck, type Checks } from './format-checks.ts';

const playwright = join(skill, '..', 'khai-playwright');
const files = new Map(['package.json', 'package-lock.json', ...['scripts', 'references'].flatMap(folder => readdirSync(join(playwright, folder)).map(name => `${folder}/${name}`))].map(path => [path, readFileSync(join(playwright, path))]));
const checks: Checks = { files, runner: skill };
const run = (texts: Record<string, string>, own = checks) => runChecks(own, unit, new Map(Object.entries(texts).map(([path, text]) => [path, Buffer.from(text)])), process.env);
const path = `${unit}/personas/jette.md`;

test('they run here and say the same as by hand, with the path in the repository and no folder of this computer', () => {
  const { found, output } = run({ [path]: '# Jette\n' });
  assert.equal(found, true);
  assert.match(output, /^playhouses\/andersen\/personas\/jette\.md:1: /);
  assert.ok(!output.includes('khai-checks-') && !output.includes(skill));
  assert.equal(run({ [path]: '# Jette\n' }).output, output, 'and the same each time');
});

test('a Persona is looked at by both checks, and any other text by one', () => {
  const lines = (text: Record<string, string>) => run(text).output.split('\n').filter(line => line.includes(':1: ')).length;
  assert.equal(lines({ [path]: 'x' }), 2);
  assert.equal(lines({ [`${unit}/company/x.md`]: 'x' }), 1);
});

test('without the checks, or with other packages, nothing is said', () => {
  const without = new Map(files);
  without.delete('scripts/check-persona.ts');
  assert.throws(() => run({ [path]: 'x' }, { ...checks, files: without }), (error: unknown) => error instanceof Stop && /holds no format checks/.test(error.message));
  const other = new Map(files).set('package-lock.json', Buffer.from('{"packages":{"node_modules/yaml":{"integrity":"sha512-x"}}}'));
  assert.throws(() => run({ [path]: 'x' }, { ...checks, files: other }), (error: unknown) => error instanceof Stop && /other packages than this runner has: yaml/.test(error.message));
});

test('dramatic texts of the unit are looked at, and records, Sourcebooks and other places aren\'t', () => {
  assert.deepEqual(toCheck(unit, [`${unit}/personas/b.md`, `${unit}/company/a.md`, `${unit}/sourcebook.md`, `${unit}/commissions/x/y.md`, `${unit}/a.txt`, 'sourcebook-text.md', 'playhouses/grimm/company/a.md']), [`${unit}/company/a.md`, `${unit}/personas/b.md`]);
});
