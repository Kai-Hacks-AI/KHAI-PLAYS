#!/usr/bin/env node
// The isolation check fails a session for every Skill or plugin beyond the list, and not for one that is missing. This does the same.
// Compares the Skills and plugins that a real session lists with the ones the isolation check expects. Reads files only, no model is called.
//   node compare-skills.mjs <folder with .jsonl logs> [<builtin-subscription.json>]
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [folder, listFile = join(import.meta.dirname, '..', 'tongues-run', 'builtin-subscription.json')] = process.argv.slice(2);
if (!folder) { console.error('usage: node compare-skills.mjs <folder with .jsonl logs> [<list>]'); process.exit(2); }
const expected = JSON.parse(readFileSync(listFile, 'utf8'));
const logs = readdirSync(folder).filter(name => name.endsWith('.jsonl')).sort();
if (!logs.length) { console.error(`no .jsonl file in ${folder}`); process.exit(2); }
let holds = true;
const report = (name, kind, want, seen) => {
  const missing = want.filter(item => !seen.includes(item));
  const extra = seen.filter(item => !want.includes(item));
  if (extra.length) holds = false;
  console.log(`${name}: ${seen.length} ${kind}, expected ${want.length}${missing.length ? `. Not shown, which does no harm: ${missing.join(', ')}` : ''}${extra.length ? `. EXTRA: ${extra.join(', ')}` : ''}`);
};
for (const name of logs) {
  const first = readFileSync(join(folder, name), 'utf8').split(/\r?\n/).filter(line => line.startsWith('{'))
    .map(line => { try { return JSON.parse(line); } catch { return {}; } }).find(event => event.type === 'system' && event.subtype === 'init');
  const want = expected[first?.claude_code_version];
  if (!first || !want) { holds = false; console.log(`${name}: ${first ? `version ${first.claude_code_version} is not in the list` : 'no start event'}`); continue; }
  report(name, 'Skills', want.skills, first.skills ?? []);
  report(name, 'plugins', want.plugins, (first.plugins ?? []).map(plugin => plugin.source ?? plugin.name));
}
console.log(holds ? 'PASS. No session shows a Skill or plugin that is not in the list.' : 'STOP. Start no Tongues session, and post these lines on #438.');
process.exitCode = holds ? 0 : 1;
