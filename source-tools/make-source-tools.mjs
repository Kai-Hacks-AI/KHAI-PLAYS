#!/usr/bin/env node
// Makes the folder that check-unit.mjs expects as --package-dir, from the tools in the source.
// node make-source-tools.mjs <clone of KHAI-PLAYS> <new folder>
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const [repo, target] = process.argv.slice(2);
if (!repo || !target) {
  console.error('Usage: node make-source-tools.mjs <clone of KHAI-PLAYS> <new folder>');
  process.exit(2);
}
if (existsSync(target)) {
  console.error(`${target} exists already`);
  process.exit(2);
}

const opera = resolve(repo, 'playmaking/opera');
const TOOLS = {
  'skills/khai-playwright/scripts/check-object.js': 'skills/khai-playwright/scripts/check-object.ts',
  'skills/khai-playwright/scripts/check-persona.js': 'skills/khai-playwright/scripts/check-persona.ts',
  'skills/khai-dramaturg/scripts/build-lore-index.js': 'skills/khai-dramaturg/scripts/build-lore-index.ts',
  'tools/lang-check/lang-check.mjs': 'shared/lang-check/lang-check.mjs',
};
const missing = Object.values(TOOLS).map(source => join(opera, source)).filter(source => !existsSync(source));
if (missing.length) {
  console.error(`Not found: ${missing.join(', ')}`);
  process.exit(2);
}

for (const [place, source] of Object.entries(TOOLS)) {
  const file = join(target, place);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `import { spawnSync } from 'node:child_process';
const run = spawnSync(process.execPath, [${JSON.stringify(join(opera, source))}, ...process.argv.slice(2)], { stdio: 'inherit', windowsHide: true });
process.exit(run.status ?? 1);
`);
}
writeFileSync(join(target, 'package.json'), '{ "type": "module" }\n');
console.log(`Made ${target} from ${opera}`);
