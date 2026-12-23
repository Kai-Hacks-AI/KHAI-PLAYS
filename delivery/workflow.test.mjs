import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function workflow(name) {
  return readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n');
}

const verdict = workflow('delivery');
const policy = workflow('delivery-policy');

test('the native PR verdict and policy workflows cover all five actions', () => {
  const trigger = 'on:\n  pull_request:\n    types: [opened, synchronize, reopened, edited, ready_for_review]';
  for (const source of [verdict, policy]) {
    assert.equal(source.split('\n\n')[0].split('\n').slice(1).join('\n'), trigger);
  }
  assert.match(verdict, /^jobs:\n  route:\n    name: Delivery route$/m);
  assert.doesNotMatch(policy, /^\s*name: Delivery route\s*$/m);
});

test('both workflows have contents read alone and retain no credentials', () => {
  for (const source of [verdict, policy]) {
    assert.deepEqual(source.match(/^ *permissions:.*\n(?: +[^\n]+\n)*/gm), [
      'permissions:\n  contents: read\n',
    ]);
    assert.deepEqual(source.match(/^ *persist-credentials:.*$/gm), ['          persist-credentials: false']);
    assert.doesNotMatch(source, /\bsecrets\b|\btoken\b|\b[A-Z_]*TOKEN\b/i);
    assert.equal(source.match(/\buses:/g)?.length, 1);
    assert.match(source, /uses: actions\/checkout@[a-f0-9]{40}\b/);
  }
});

test('the verdict checks out the event base and executes its checker only', () => {
  assert.equal(verdict.match(/^ +run: \|$/gm)?.length, 2);
  assert.match(verdict, /with:\n          ref: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/);
  assert.deepEqual(verdict.match(/\bnode\b[^\n]*/g), ['node "$checker_dir/check.mjs"']);
  assert.ok(verdict.trimEnd().endsWith([
    'checker_blob="$(git rev-parse --verify "$BASE_SHA:delivery/check.mjs")"',
    '          printf \'Delivery refs head=%s base=%s\\n\' "$GITHUB_HEAD_REF" "$GITHUB_BASE_REF"',
    '          printf \'Delivery checker blob=%s workflow=%s\\n\' "$checker_blob" "$GITHUB_WORKFLOW_SHA"',
    '          checker_dir="$(mktemp -d "$RUNNER_TEMP/delivery-check.XXXXXX")"',
    '          git cat-file blob "$checker_blob" > "$checker_dir/check.mjs"',
    '          # Transitional bases can still carry the pre-registry checker.',
    '          if registry_blob="$(git rev-parse --verify --quiet "$BASE_SHA:delivery/units.json")"; then',
    '            git cat-file blob "$registry_blob" > "$checker_dir/units.json"',
    '          fi',
    '          node "$checker_dir/check.mjs"',
  ].join('\n')));
  assert.doesNotMatch(verdict, /node --test|\bgit (?:checkout|switch|worktree)\b|\b(?:npm|npx)\b/);
});

test('the verdict validates and logs immutable event evidence before executing the checker', () => {
  assert.deepEqual(verdict.match(/^ +env:.*$/gm), ['    env:']);
  assert.equal(verdict.match(/^    env:\n([\s\S]*?)^    steps:/m)?.[1],
    '      BASE_SHA: ${{ github.event.pull_request.base.sha }}\n' +
    '      HEAD_SHA: ${{ github.event.pull_request.head.sha }}\n');
  assert.match(verdict, /if \[\[ ! "\$sha" =~ \^\[0-9a-f\]\{40\}\$ \]\]; then\n +echo [^\n]+\n +exit 1/);
  assert.match(verdict, /git fetch --no-tags --no-recurse-submodules --no-write-fetch-head origin "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"\n/);
  assert.match(verdict, /for sha in "\$BASE_SHA" "\$HEAD_SHA" "\$GITHUB_SHA"; do\n +\[\[ "\$\(git rev-parse --verify "\$sha\^\{commit\}"\)" == "\$sha" \]\]/);
  assert.match(verdict, /parents="\$\(git show -s --format=%P "\$GITHUB_SHA"\)"/);
  assert.match(verdict, /printf 'Delivery evidence head=%s base=%s merge=%s parents=%s\\n' "\$HEAD_SHA" "\$BASE_SHA" "\$GITHUB_SHA" "\$parents"/);
  assert.match(verdict, /if \[\[ "\$parents" != "\$BASE_SHA \$HEAD_SHA" \]\]; then\n +echo [^\n]+\n +exit 1\n +fi[\s\S]*git cat-file blob/);
});

test('the separate policy job runs the same-repository Rigging PR head tests', () => {
  assert.match(policy, /^jobs:\n  policy:\n    name: Delivery policy tests$/m);
  assert.match(policy, /github\.base_ref == github\.event\.repository\.default_branch &&\n +github\.event\.pull_request\.head\.repo\.id == github\.event\.pull_request\.base\.repo\.id &&\n +\(startsWith\(github\.head_ref, 'rigging\/'\)/);
  assert.match(policy, /with:\n          ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  assert.match(policy, /^      - run: node --test delivery\/\*\.test\.mjs$/m);
});
