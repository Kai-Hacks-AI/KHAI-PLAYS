// Repository rulesets as code. The JSON files in delivery/rulesets/ are the approved protection; this script
// compares them with GitHub (`diff`) and can create a missing one (`install <name>`). It never updates or
// deletes a live ruleset: changing or removing protection stays a deliberate Owner action in GitHub settings.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('./rulesets/', import.meta.url);
const repo = process.env.RULESETS_REPO ?? 'Kai-Hacks-AI/KHAI-PLAYS';
const kept = ['name', 'target', 'enforcement', 'bypass_actors', 'conditions', 'rules'];

// Reduce a ruleset (file or API response) to the fields that define protection.
export function normalize(ruleset) {
  const out = Object.fromEntries(kept.map(key => [key, ruleset[key]]));
  out.rules = (ruleset.rules ?? []).map(({ type, parameters }) => (parameters === undefined ? { type } : { type, parameters }))
    .sort((a, b) => a.type.localeCompare(b.type));
  return out;
}

export function same(a, b) {
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

export function approved() {
  return readdirSync(dir).filter(file => file.endsWith('.json')).sort()
    .map(file => JSON.parse(readFileSync(new URL(file, dir), 'utf8')));
}

function gh(args, input) {
  return JSON.parse(execFileSync('gh', ['api', '--hostname', 'github.com', ...args], { encoding: 'utf8', input }));
}

function live() {
  return gh([`repos/${repo}/rulesets`]).map(({ id }) => gh([`repos/${repo}/rulesets/${id}`]));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [command, name] = process.argv.slice(2);
  try {
    const current = live();
    if (command === 'diff') {
      let drift = 0;
      for (const file of approved()) {
        const found = current.find(ruleset => ruleset.name === file.name);
        const state = !found ? 'MISSING' : same(found, file) ? 'MATCH' : 'DIFFERS';
        if (state !== 'MATCH') drift = 1;
        console.log(`${state} ${file.name}${found ? ` (${found.id})` : ''}`);
      }
      for (const extra of current.filter(ruleset => !approved().some(file => file.name === ruleset.name))) {
        console.log(`UNTRACKED ${extra.name} (${extra.id}, ${extra.enforcement})`);
      }
      process.exitCode = drift;
    } else if (command === 'install' && name) {
      const file = approved().find(ruleset => ruleset.name === name);
      if (!file) throw new Error(`No approved ruleset named ${name} in delivery/rulesets/.`);
      if (current.some(ruleset => ruleset.name === name)) throw new Error(`Ruleset ${name} already exists; installation only creates.`);
      const created = gh(['--method', 'POST', `repos/${repo}/rulesets`, '--input', '-'], JSON.stringify(file));
      const readBack = gh([`repos/${repo}/rulesets/${created.id}`]);
      if (!same(readBack, file)) throw new Error(`Ruleset ${name} (${created.id}) was created but differs from the approved file.`);
      console.log(`INSTALLED ${name} (${created.id}); read back identical to delivery/rulesets/${name}.json.`);
    } else {
      throw new Error('Usage: node delivery/rulesets.mjs diff | install <name>');
    }
  } catch (error) {
    console.error(`Rulesets: ${error.message}`);
    process.exitCode = 2;
  }
}
