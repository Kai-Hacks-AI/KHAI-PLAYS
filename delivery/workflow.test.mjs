import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

function workflow(name) {
  return readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n');
}

const verdict = workflow('delivery');
const policy = workflow('delivery-policy');
const templates = workflow('template-compliance');

function listens(source) {
  const lines = source.split('\n');
  const start = lines.findIndex(line => line === 'on:');
  assert.notEqual(start, -1, 'missing on: trigger block');
  const end = lines.indexOf('', start);
  return lines.slice(start, end === -1 ? lines.length : end).join('\n');
}

test('the native PR verdict, policy, and template workflows cover all five actions and merge_group', () => {
  const trigger = 'on:\n  pull_request:\n    types: [opened, synchronize, reopened, edited, ready_for_review]\n  merge_group:\n    types: [checks_requested]';
  assert.equal(listens(verdict), trigger);
  assert.equal(listens(policy), trigger);
  assert.equal(listens(templates), trigger);
  assert.match(verdict, /^jobs:\n  route:\n    name: Delivery route$/m);
  assert.doesNotMatch(policy, /^\s*name: Delivery route\s*$/m);
});

// The one step that asks GitHub for something git can't tell. It has the read-only token of the run, and the checker has not.
const queuedRecord = /^      # A merge queue names its pull request only by number\.[\s\S]*?(?=^      - name: Check proposed merge$)/m;
const policyScope = /^      # A merge queue names its pull request only by number\.[\s\S]*?(?=^      - uses: actions\/checkout@)/m;

test('only the step that reads the record of a queued pull request holds the token, and only for a merge queue', () => {
  const [step] = verdict.match(queuedRecord);
  assert.match(step, /^      - name: Read the queued pull request\n        if: github\.event_name == 'merge_group'\n        shell: bash\n        env:\n/m);
  assert.equal(step.match(/^      - /gm).length, 1);
  assert.deepEqual(step.match(/\$\{\{[^}]*\}\}/g), ['${{ github.token }}', '${{ github.event.merge_group.head_ref }}']);
  assert.deepEqual(step.match(/\bgh\b[^\n]*/g), ['gh-readonly-queue/$DEFAULT_BRANCH/pr-"', 'gh api "repos/$GITHUB_REPOSITORY/pulls/${BASH_REMATCH[1]}" > "$record"']);
  assert.deepEqual(step.match(/[^\n]*GITHUB_ENV[^\n]*/g), [`          printf 'QUEUED_PULL_REQUEST=%s\\n' "$record" >> "$GITHUB_ENV"`]);
  assert.doesNotMatch(step, /\b(?:node|curl|git)\b/);
});

test('only the scope-check step in delivery-policy holds the token, and only for a merge queue', () => {
  const match = policy.match(policyScope);
  assert.ok(match, 'delivery-policy.yml must run the merge_group scope-check step before actions/checkout');
  const [step] = match;
  assert.match(step, /^      - id: scope\n        name: Check whether queued pull request is Rigging\n        if: github\.event_name == 'merge_group'\n        shell: bash\n        env:\n/m);
  assert.equal(step.match(/^      - /gm).length, 1);
  assert.deepEqual(step.match(/\$\{\{[^}]*\}\}/g), [
    '${{ github.token }}',
    '${{ github.event.merge_group.head_ref }}',
    '${{ github.event.repository.default_branch }}',
    '${{ github.event.repository.id }}',
  ]);
  assert.match(step, /\bgh api\b/);
  assert.doesNotMatch(step, /\b(?:node|curl|git|npm)\b/);
  assert.deepEqual(step.match(/[^\n]*GITHUB_OUTPUT[^\n]*/g), [
    '            echo "run_tests=true" >> "$GITHUB_OUTPUT"',
    '            echo "run_tests=false" >> "$GITHUB_OUTPUT"',
  ]);
  assert.ok(policy.indexOf(step) < policy.indexOf('uses: actions/checkout@'));
});

test('both workflows have contents read alone and retain no credentials', () => {
  for (const [source, allowedStep] of [[verdict, queuedRecord], [policy, policyScope]]) {
    assert.deepEqual(source.match(/^ *permissions:.*\n(?: +[^\n]+\n)*/gm), [
      'permissions:\n  contents: read\n',
    ]);
    assert.deepEqual(source.match(/^ *persist-credentials:.*$/gm), ['          persist-credentials: false']);
    assert.doesNotMatch(source.replace(allowedStep, ''), /\bsecrets\b|\btoken\b|\b[A-Z_]*TOKEN\b/i);
    assert.equal(source.match(/\buses:/g)?.length, 1);
    assert.match(source, /uses: actions\/checkout@[a-f0-9]{40}\b/);
  }
});

test('the verdict checks out the event base and executes only the fetched default-tip checker', () => {
  assert.equal(verdict.match(/^ +run: \|$/gm)?.length, 3);
  assert.match(verdict, /with:\n          ref: \$\{\{ github\.event\.pull_request\.base\.sha \|\| github\.event\.merge_group\.base_sha \}\}/);
  assert.deepEqual(verdict.match(/\bnode\b[^\n]*/g), ['node "$checker_dir/check.mjs"']);
  assert.ok(verdict.trimEnd().endsWith([
    'checker_blob="$(git rev-parse --verify "$default_tip:delivery/check.mjs")"',
    '          printf \'Delivery refs head=%s base=%s\\n\' "$GITHUB_HEAD_REF" "$GITHUB_BASE_REF"',
    '          printf \'Delivery default tip=%s\\n\' "$default_tip"',
    '          printf \'Delivery checker blob=%s workflow=%s\\n\' "$checker_blob" "$GITHUB_WORKFLOW_SHA"',
    '          checker_dir="$(mktemp -d "$RUNNER_TEMP/delivery-check.XXXXXX")"',
    '          git cat-file blob "$checker_blob" > "$checker_dir/check.mjs"',
    '          registry_blob="$(git rev-parse --verify "$default_tip:delivery/units.json")"',
    '          git cat-file blob "$registry_blob" > "$checker_dir/units.json"',
    '          # The rules of the two queues, from the same tip. The checker asks for them only where a queue is concerned.',
    '          if git cat-file -e "$default_tip:delivery/queue" 2>/dev/null; then',
    '            printf \'Delivery queue rules tree=%s\\n\' "$(git rev-parse --verify "$default_tip:delivery/queue")"',
    '            git archive "$default_tip" delivery/queue | tar -x --strip-components=1 -C "$checker_dir"',
    '          fi',
    '          node "$checker_dir/check.mjs"',
  ].join('\n')));
  assert.doesNotMatch(verdict, /node --test|\bgit (?:checkout|switch|worktree)\b|\b(?:npm|npx)\b/);
});

test('the verdict validates and logs immutable event evidence before executing the checker', () => {
  assert.deepEqual(verdict.match(/^ +env:.*$/gm), ['    env:', '        env:']);
  assert.equal(verdict.match(/^    env:\n([\s\S]*?)^    steps:/m)?.[1],
    '      BASE_SHA: ${{ github.event.pull_request.base.sha || github.event.merge_group.base_sha }}\n' +
    '      HEAD_SHA: ${{ github.event.pull_request.head.sha || github.event.merge_group.head_sha }}\n' +
    '      DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}\n');
  assert.match(verdict, /if \[\[ ! "\$sha" =~ \^\[0-9a-f\]\{40\}\$ \]\]; then\n +echo [^\n]+\n +exit 1/);
  assert.match(verdict, /git fetch --no-tags --no-recurse-submodules --no-write-fetch-head origin "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"\n/);
  assert.match(verdict, /for sha in "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"; do\n +\[\[ "\$\(git rev-parse --verify "\$sha\^\{commit\}"\)" == "\$sha" \]\]/);
  assert.ok(verdict.includes('git check-ref-format "refs/heads/$DEFAULT_BRANCH"'));
  assert.ok(verdict.includes("git fetch --prune --no-tags --no-recurse-submodules --no-write-fetch-head origin '+refs/heads/*:refs/remotes/origin/*'"));
  assert.ok(verdict.includes('default_tip="$(git rev-parse --verify "refs/remotes/origin/$DEFAULT_BRANCH^{commit}")"'));
  assert.ok(verdict.includes('if [[ ( "$GITHUB_EVENT_NAME" == merge_group || "$GITHUB_BASE_REF" == "$DEFAULT_BRANCH" ) && "$BASE_SHA" != "$default_tip" ]]; then'));
  assert.match(verdict, /The default branch advanced\. Update the branch to regenerate the test merge\./);
  assert.match(verdict, /parents="\$\(git show -s --format=%P "\$GITHUB_SHA"\)"/);
  assert.match(verdict, /printf 'Delivery evidence head=%s base=%s merge=%s parents=%s\\n' "\$HEAD_SHA" "\$BASE_SHA" "\$GITHUB_SHA" "\$parents"/);
  assert.match(verdict, /if \[\[ "\$parents" != "\$BASE_SHA \$HEAD_SHA" \]\]; then\n +echo [^\n]+\n +exit 1\n +fi[\s\S]*git cat-file blob/);
});

test('the separate policy job runs the same-repository Rigging tests on PRs and queued Rigging PRs', () => {
  assert.match(policy, /^jobs:\n  policy:\n    name: Delivery policy tests$/m);
  assert.match(policy, /\(github\.event_name == 'pull_request' &&\n +github\.base_ref == github\.event\.repository\.default_branch &&\n +github\.event\.pull_request\.head\.repo\.id == github\.event\.pull_request\.base\.repo\.id &&\n +\(startsWith\(github\.head_ref, 'rigging\/'\) \|\|\n +\(github\.event\.number == 1 && github\.head_ref == 'setup\/ground-zero'\)\)\)/);
  assert.match(policy, /\(github\.event_name == 'merge_group' &&\n +github\.event\.merge_group\.base_ref == format\('refs\/heads\/\{0\}', github\.event\.repository\.default_branch\)\)/);
  assert.match(policy, /with:\n          ref: \$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.event\.merge_group\.head_sha \}\}/);
  const gate = "if: github.event_name == 'pull_request' || steps.scope.outputs.run_tests == 'true'";
  assert.equal(policy.split(gate).length - 1, 3, 'checkout, OPERA install, and test run must all share the scope gate');
  assert.match(policy, /^      - name: Run delivery policy tests\n        if: github\.event_name == 'pull_request' \|\| steps\.scope\.outputs\.run_tests == 'true'\n        run: node --test --test-concurrency=2 delivery\/\*\.test\.mjs delivery\/\*\.test\.ts delivery\/queue\/\*\.test\.ts$/m);
});

test('template-compliance supports merge_group with read-only permissions and no tokens', () => {
  assert.match(templates, /^  merge_group:\n    types: \[checks_requested\]$/m);
  assert.deepEqual(templates.match(/^ *permissions:.*\n(?: +[^\n]+\n)*/gm), [
    'permissions:\n  contents: read\n',
  ]);
  assert.deepEqual(templates.match(/^ *persist-credentials:.*$/gm), ['          persist-credentials: false']);
  assert.doesNotMatch(templates, /\bsecrets\b|\btoken\b|\b[A-Z_]*TOKEN\b/i);
  assert.equal(templates.match(/^    env:\n([\s\S]*?)^    steps:/m)?.[1],
    '      BASE_SHA: ${{ github.event.pull_request.base.sha || github.event.merge_group.base_sha }}\n' +
    '      HEAD_SHA: ${{ github.event.pull_request.head.sha || github.event.merge_group.head_sha }}\n' +
    '      DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}\n');
  assert.ok(templates.includes('if [[ "$GITHUB_EVENT_NAME" == merge_group && "$BASE_SHA" != "$default_tip" ]]; then'));
  assert.ok(templates.includes('if [[ "$GITHUB_EVENT_NAME" == merge_group ]]; then\n            HEAD_SHA="$(git rev-parse --verify "$GITHUB_SHA^2")"\n'));
  const tipCheck = templates.indexOf('if [[ "$GITHUB_EVENT_NAME" == merge_group && "$BASE_SHA" != "$default_tip" ]]; then');
  const headResolve = templates.indexOf('HEAD_SHA="$(git rev-parse --verify "$GITHUB_SHA^2")"');
  const commitCheck = templates.indexOf('for sha in "$BASE_SHA" "$HEAD_SHA" "$GITHUB_SHA"; do', headResolve);
  assert.ok(tipCheck > 0 && headResolve > tipCheck && commitCheck > headResolve);
});

test('every check that a merge queue has to wait for listens to the merge queue', () => {
  const { rules } = JSON.parse(readFileSync(new URL('./rulesets/opening.json', import.meta.url), 'utf8'));
  const { required_status_checks: required } = rules.find(({ type }) => type === 'required_status_checks').parameters;
  const sources = readdirSync(new URL('../.github/workflows/', import.meta.url)).map(file => workflow(file.replace(/\.yml$/, '')));
  for (const { context } of required) {
    const owners = sources.filter(source => source.includes(`\n    name: ${context}\n`));
    assert.equal(owners.length, 1, context);
    assert.match(owners[0], /^  merge_group:\n    types: \[checks_requested\]$/m, context);
  }
  assert.ok(verdict.includes('if [[ "$GITHUB_EVENT_NAME" == merge_group ]]; then\n            HEAD_SHA="$(git rev-parse --verify "$GITHUB_SHA^2")"\n'));
});
