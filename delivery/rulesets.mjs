// Repository rulesets as code. The JSON files in delivery/rulesets/ are the approved protection; this script
// compares them with GitHub (`diff`) and can create a missing one (`install <name>`). It never updates or
// deletes a live ruleset: changing or removing protection stays a deliberate Owner action in GitHub settings.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const dir = new URL('./rulesets/', import.meta.url);
const repo = process.env.RULESETS_REPO ?? 'Kai-Hacks-AI/KHAI-PLAYS';
const kept = ['name', 'target', 'enforcement', 'bypass_actors', 'conditions', 'rules'];

// The approved include target of each ruleset. Exclusions must be the approved ones.
export const targets = {
  opening: ['~DEFAULT_BRANCH'],
  rehearsal: ['refs/heads/repertoire/**/*'],
  'rehearsal-v2': ['refs/heads/rehearsal/**/*'],
  'positions-queue': ['refs/heads/rehearsal/company/positions'],
  queues: ['refs/heads/queue/commission', 'refs/heads/queue/communication', 'refs/heads/queue/engagement'],
  'queue-names': ['refs/heads/queue', 'refs/heads/queue/**/*'],
};

// Letters, the records of commissions and the engagements are pushed to their queues without a pull request. `queues`
// keeps the three branches from being rewritten or deleted. `queue-names` refuses to create any other branch under
// queue/, and the three queues are its exclusions. The engagements never reach the default branch. What reaches the default branch is judged like everything else.
export const queueRules = { queues: ['deletion', 'non_fast_forward'], 'queue-names': ['creation'] };
// GitHub gives a merge queue only to a branch that is named exactly, never to a pattern. So a Rehearsal with a queue leaves
// `rehearsal-v2` and has a ruleset of its own, with every protection of the other Rehearsals.
export const exclusions = { 'rehearsal-v2': ['refs/heads/rehearsal/company/positions'],
  'queue-names': ['refs/heads/queue/commission', 'refs/heads/queue/communication', 'refs/heads/queue/engagement'] };

// Canonical form for comparison: object keys sorted, and arrays sorted (every array in a ruleset is a set:
// targets, merge methods, rules, checks, bypass actors), so order never decides MATCH or DIFFERS.
export function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}

// do_not_enforce_on_create per ruleset: the default branch always enforces the check; a rehearsal collector
// is created before its first PR exists, so its creation is not held to the check.
export const enforceOnCreate = { opening: false, rehearsal: true, 'rehearsal-v2': true, 'positions-queue': true };

// A merge queue builds the current tip with one approved pull request, waits for the required check on exactly that commit, and
// lands that commit. So what lands has been checked on the tip it lands on, and no branch has to be replayed for it, which would
// dismiss its approval and rename the commits that an authorization pins. One at a time, because the check judges one.
export const withQueue = ['positions-queue'];
export const mergeQueue = {
  check_response_timeout_minutes: 15, grouping_strategy: 'ALLGREEN', max_entries_to_build: 1, max_entries_to_merge: 1,
  merge_method: 'MERGE', min_entries_to_merge: 1, min_entries_to_merge_wait_minutes: 0,
};

// Every protection an approved ruleset must carry. Returns the list of violations (empty when compliant).
export function policyErrors(ruleset) {
  const errors = [];
  const rule = type => (ruleset.rules ?? []).find(entry => entry.type === type);
  const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
  if (!(ruleset.name in targets)) errors.push(`unknown ruleset ${ruleset.name}`);
  if (!same(ruleset.conditions?.ref_name?.include, targets[ruleset.name])) errors.push('include target differs from the approved target');
  if (!same(ruleset.conditions?.ref_name?.exclude, exclusions[ruleset.name] ?? [])) errors.push('exclusions differ from the approved ones');
  if (ruleset.enforcement !== 'active') errors.push('enforcement must be active');
  if (ruleset.target !== 'branch') errors.push('target must be branch');
  if (!same(ruleset.bypass_actors, [])) errors.push('bypass actors must be empty');
  if (Object.hasOwn(queueRules, ruleset.name)) {
    if (!same(ruleset.rules, queueRules[ruleset.name].map(type => ({ type })))) errors.push(`rules must be exactly ${queueRules[ruleset.name].join(', ')}`);
    return errors;
  }
  if (!rule('non_fast_forward')) errors.push('force pushes must be blocked');
  const pr = rule('pull_request')?.parameters ?? {};
  if (!(pr.required_approving_review_count >= 1)) errors.push('at least one approval required');
  if (pr.dismiss_stale_reviews_on_push !== true) errors.push('stale approvals must be dismissed');
  if (pr.require_code_owner_review !== true) errors.push('code-owner review required');
  if (pr.require_last_push_approval !== true) errors.push('last-push approval required');
  if (pr.require_extra_approval_for_unattributed_changes !== true) errors.push('unattributed changes need an extra approval');
  const checks = rule('required_status_checks')?.parameters ?? {};
  // Every ruleset sees to it that the check has run on what lands: by a branch that is up to date, or by a merge queue.
  const queued = withQueue.includes(ruleset.name);
  if (queued && !same(rule('merge_queue')?.parameters, mergeQueue)) errors.push('the merge queue must land one pull request at a time, on the approved terms');
  if (!queued && rule('merge_queue')) errors.push('this ruleset has no merge queue');
  if (checks.strict_required_status_checks_policy !== !queued) errors.push(queued ? 'the merge queue brings a branch up to date, not its owner' : 'branches must be up to date');
  if (checks.do_not_enforce_on_create !== enforceOnCreate[ruleset.name]) errors.push('do_not_enforce_on_create differs from the approved value');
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
  out.rules = (ruleset.rules ?? []).map(({ type, parameters }) => (parameters === undefined ? { type } : { type, parameters }));
  return canonical(out);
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

// The complete set of live rulesets: every page is read until a short page, so uniqueness and drift are
// always judged on the whole set.
export function live(call = gh, perPage = 100) {
  const list = [];
  for (let page = 1; ; page += 1) {
    const batch = call([`repos/${repo}/rulesets?per_page=${perPage}&page=${page}`]);
    if (!Array.isArray(batch)) throw new Error('unexpected ruleset list response');
    list.push(...batch);
    if (batch.length < perPage) break;
  }
  return list.map(({ id }) => call([`repos/${repo}/rulesets/${id}`]));
}

// Every approved file must itself satisfy the policy before it is compared or installed, so a stale or
// edited checkout can never install, or report MATCH for, weakened protection.
export function checkedApproved(files = approved()) {
  // The declarations must be exactly the expected set, each name once: a missing or duplicated declaration
  // would otherwise shrink what is compared, so an absent ruleset could never show as drift.
  const names = files.map(file => file.name);
  const expected = Object.keys(targets).sort();
  const duplicates = [...new Set(names.filter((name, i) => names.indexOf(name) !== i))];
  const missing = expected.filter(name => !names.includes(name));
  const unknown = [...new Set(names.filter(name => !expected.includes(name)))];
  if (duplicates.length || missing.length || unknown.length) {
    throw new Error(`approved declarations must be exactly ${expected.join(', ')}, each once`
      + `${missing.length ? `; missing ${missing.join(', ')}` : ''}${duplicates.length ? `; duplicated ${duplicates.join(', ')}` : ''}`
      + `${unknown.length ? `; unknown ${unknown.join(', ')}` : ''}`);
  }
  const bad = files.map(file => [file.name, policyErrors(file)]).filter(([, errors]) => errors.length);
  if (bad.length) throw new Error(`approved files violate policy: ${bad.map(([n, e]) => `${n}: ${e.join('; ')}`).join(' | ')}`);
  return files;
}

// Create one approved ruleset; never updates or deletes. Throws unless the read-back is identical.
export function install(name, { files = approved(), current, call = gh } = {}) {
  const file = checkedApproved(files).find(ruleset => ruleset.name === name);
  if (!file) throw new Error(`No approved ruleset named ${name} in delivery/rulesets/.`);
  if (current.some(ruleset => ruleset.name === name)) throw new Error(`Ruleset ${name} already exists; installation only creates.`);
  const created = call(['--method', 'POST', `repos/${repo}/rulesets`, '--input', '-'], JSON.stringify(file));
  const readBack = call([`repos/${repo}/rulesets/${created.id}`]);
  if (!same(readBack, file)) throw new Error(`Ruleset ${name} (${created.id}) was created but differs from the approved file.`);
  return created.id;
}

const entry = (() => { try { return realpathSync(process.argv[1] ?? ''); } catch { return ''; } })();

if (entry && pathToFileURL(realpathSync(new URL(import.meta.url))).href === pathToFileURL(entry).href) {
  const [command, name] = process.argv.slice(2);
  try {
    if (!(command === 'diff' || (command === 'install' && name))) throw new Error('Usage: node delivery/rulesets.mjs diff | install <name>');
    const current = live();
    if (command === 'diff') {
      const { lines, drift } = classify(current, checkedApproved());
      for (const line of lines) console.log(line);
      process.exitCode = drift ? 1 : 0;
    } else if (command === 'install' && name) {
      const id = install(name, { current });
      console.log(`INSTALLED ${name} (${id}); read back identical to delivery/rulesets/${name}.json.`);
    } else {
      throw new Error('Usage: node delivery/rulesets.mjs diff | install <name>');
    }
  } catch (error) {
    console.error(`Rulesets: ${error.message}`);
    process.exitCode = 2;
  }
}
