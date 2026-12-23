// Repository rulesets as code. The JSON files in delivery/rulesets/ are the approved protection; this script
// compares them with GitHub (`diff`) and can create a missing one (`install <name>`). It never updates or
// deletes a live ruleset: changing or removing protection stays a deliberate Owner action in GitHub settings.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('./rulesets/', import.meta.url);
const repo = process.env.RULESETS_REPO ?? 'Kai-Hacks-AI/KHAI-PLAYS';
const kept = ['name', 'target', 'enforcement', 'bypass_actors', 'conditions', 'rules'];

// The approved include target of each ruleset. Exclusions must be empty.
export const targets = {
  opening: ['~DEFAULT_BRANCH'],
  rehearsal: ['refs/heads/repertoire/**/*'],
  'rehearsal-v2': ['refs/heads/rehearsal/**/*'],
};

// Every protection an approved ruleset must carry. Returns the list of violations (empty when compliant).
export function policyErrors(ruleset) {
  const errors = [];
  const rule = type => (ruleset.rules ?? []).find(entry => entry.type === type);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!(ruleset.name in targets)) errors.push(`unknown ruleset ${ruleset.name}`);
  if (!same(ruleset.conditions?.ref_name?.include, targets[ruleset.name])) errors.push('include target differs from the approved target');
  if (!same(ruleset.conditions?.ref_name?.exclude, [])) errors.push('exclusions must be empty');
  if (ruleset.enforcement !== 'active') errors.push('enforcement must be active');
  if (ruleset.target !== 'branch') errors.push('target must be branch');
  if (!same(ruleset.bypass_actors, [])) errors.push('bypass actors must be empty');
  if (!rule('non_fast_forward')) errors.push('force pushes must be blocked');
  const pr = rule('pull_request')?.parameters ?? {};
  if (!(pr.required_approving_review_count >= 1)) errors.push('at least one approval required');
  if (pr.dismiss_stale_reviews_on_push !== true) errors.push('stale approvals must be dismissed');
  if (pr.require_code_owner_review !== true) errors.push('code-owner review required');
  if (pr.require_last_push_approval !== true) errors.push('last-push approval required');
  const checks = rule('required_status_checks')?.parameters ?? {};
  if (checks.strict_required_status_checks_policy !== true) errors.push('branches must be up to date');
  if (!same(checks.required_status_checks, [{ context: 'Delivery route', integration_id: 15368 }])) errors.push('required check must be Delivery route from GitHub Actions');
  if (ruleset.name === 'opening' && !rule('deletion')) errors.push('the default branch must be protected from deletion');
  return errors;
}

// Live rulesets that are known and deliberately not tracked as approved protection. Each must stay disabled;
// if one is enabled (active or evaluate) it is drift. Removing it is an Owner action (PLAN v2 §5).
export const knownLegacy = [
  { name: 'repertoire', id: 27847988, note: 'legacy creation/deletion rules on repertoire/*, disabled; PLAN v2 §5 removes it' },
];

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

// Classify live rulesets against the approved files. Returns lines and whether there is drift.
export function classify(current, files = approved()) {
  const lines = [];
  let drift = false;
  for (const file of files) {
    // Names must be unique across the complete fetched set: an ambiguous match fails closed, whatever the
    // enforcement of the extra copy, so a second same-name ruleset can never hide behind a matching one.
    const matches = current.filter(ruleset => ruleset.name === file.name);
    if (matches.length > 1) {
      drift = true;
      lines.push(`DUPLICATE ${file.name} (${matches.map(r => `${r.id} ${r.enforcement}`).join(', ')})`);
      continue;
    }
    const [found] = matches;
    const state = !found ? 'MISSING' : same(found, file) ? 'MATCH' : 'DIFFERS';
    if (state !== 'MATCH') drift = true;
    lines.push(`${state} ${file.name}${found ? ` (${found.id})` : ''}`);
  }
  for (const extra of current.filter(ruleset => !files.some(file => file.name === ruleset.name))) {
    const legacy = knownLegacy.find(known => known.id === extra.id && known.name === extra.name);
    if (current.filter(ruleset => ruleset.name === extra.name).length > 1) {
      drift = true;
      lines.push(`DUPLICATE ${extra.name} (${extra.id}, ${extra.enforcement})`);
      continue;
    }
    const enabled = extra.enforcement !== 'disabled';
    if (legacy && !enabled) {
      lines.push(`KNOWN-LEGACY ${extra.name} (${extra.id}, disabled): ${legacy.note}`);
    } else if (enabled) {
      drift = true;
      lines.push(`UNEXPECTED ${extra.name} (${extra.id}, ${extra.enforcement})`);
    } else {
      lines.push(`UNTRACKED ${extra.name} (${extra.id}, disabled)`);
    }
  }
  return { lines, drift };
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
      const { lines, drift } = classify(current);
      for (const line of lines) console.log(line);
      process.exitCode = drift ? 1 : 0;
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
