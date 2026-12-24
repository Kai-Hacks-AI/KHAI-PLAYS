// PLAN §4, the Sourcebook transition, stage 1: an OPERA Skill may keep a derived copy of a shared asset so that it
// works installed on its own. The Skill declares the copy in `shared.json`, and the copy must equal the canonical
// asset byte for byte. The canonical file is playmaking/opera/shared/<asset>/<file name of the copy>.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const skills = 'playmaking/opera/skills';
const shared = 'playmaking/opera/shared';
const read = path => readFileSync(`${root}/${path}`);
const safe = value => typeof value === 'string' && value.length > 0 &&
  value.split('/').every(part => part && part !== '.' && part !== '..') && !/[\\\x00-\x1f]/.test(value);

export function derivedCopies(exists = path => existsSync(`${root}/${path}`), list = dir => readdirSync(`${root}/${dir}`),
  load = path => read(path).toString('utf8')) {
  if (!exists(skills)) return [];
  const copies = [];
  for (const skill of list(skills).sort()) {
    const declaration = `${skills}/${skill}/shared.json`;
    if (!exists(declaration)) continue;
    const data = JSON.parse(load(declaration));
    assert.deepEqual(Object.keys(data), ['shared'], `${declaration} holds exactly one key, "shared".`);
    assert.ok(data.shared && typeof data.shared === 'object' && !Array.isArray(data.shared), `${declaration}: "shared" is an object.`);
    for (const [asset, copy] of Object.entries(data.shared)) {
      assert.ok(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(asset), `${declaration}: invalid asset name ${JSON.stringify(asset)}.`);
      assert.ok(safe(copy), `${declaration}: invalid copy path ${JSON.stringify(copy)}.`);
      copies.push({ declaration, copy: `${skills}/${skill}/${copy}`, canonical: `${shared}/${asset}/${posix.basename(copy)}` });
    }
  }
  return copies;
}

test('every declared derived copy equals its canonical shared asset byte for byte', () => {
  for (const { declaration, copy, canonical } of derivedCopies()) {
    assert.ok(existsSync(`${root}/${canonical}`), `${declaration}: canonical asset ${canonical} is missing.`);
    assert.ok(existsSync(`${root}/${copy}`), `${declaration}: derived copy ${copy} is missing.`);
    assert.ok(read(copy).equals(read(canonical)), `${copy} differs from ${canonical}. Change the shared asset and every copy together.`);
  }
});

test('the check reads declarations and refuses malformed ones', () => {
  const files = new Map([
    [skills, ''], [`${skills}/a/shared.json`, '{"shared":{"sourcebook":"references/sourcebook.md"}}'],
  ]);
  const fake = (entries = files) => [path => entries.has(path),
    () => ['a', 'b'], path => entries.get(path)];
  assert.deepEqual(derivedCopies(...fake()), [{
    declaration: `${skills}/a/shared.json`, copy: `${skills}/a/references/sourcebook.md`, canonical: `${shared}/sourcebook/sourcebook.md`,
  }]);
  for (const bad of ['{"shared":{"Bad Name":"x.md"}}', '{"shared":{"sourcebook":"../x.md"}}', '{"shared":[]}', '{"shared":{},"extra":1}']) {
    assert.throws(() => derivedCopies(...fake(new Map([...files, [`${skills}/a/shared.json`, bad]]))));
  }
});
