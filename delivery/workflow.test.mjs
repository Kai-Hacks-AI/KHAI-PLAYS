import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

function workflow(name) {
  return readFileSync(new URL(`../.github/workflows/${name}.yml`, import.meta.url), 'utf8')
    .replaceAll('\r\n', '\n');
}

const verdict = workflow('delivery');
const policy = workflow('delivery-policy');

test('the native PR verdict and policy workflows cover all five actions', () => {
  const trigger = 'on:\n  pull_request:\n    types: [opened, synchronize, reopened, edited, ready_for_review]';
  const listens = source => source.split('\n\n')[0].split('\n').slice(1).join('\n');
  assert.equal(listens(verdict), `${trigger}\n  merge_group:\n    types: [checks_requested]`);
  assert.equal(listens(policy), trigger);
  assert.match(verdict, /^jobs:\n  route:\n    name: Delivery route$/m);
  assert.doesNotMatch(policy, /^\s*name: Delivery route\s*$/m);
});

// The one step that asks GitHub for something git can't tell. It has the read-only token of the run, and the checker has not.
const queuedRecord = /^      # A merge queue names its pull request only by number\.[\s\S]*?(?=^      - name: Check proposed merge$)/m;

test('only the step that reads the record of a queued pull request holds the token, and only for a merge queue', () => {
  const [step] = verdict.match(queuedRecord);
  assert.match(step, /^      - name: Read the queued pull request\n        if: github\.event_name == 'merge_group'\n        shell: bash\n        env:\n/m);
  assert.equal(step.match(/^      - /gm).length, 1);
  assert.deepEqual(step.match(/\$\{\{[^}]*\}\}/g), ['${{ github.token }}', '${{ github.event.merge_group.head_ref }}']);
  assert.deepEqual(step.match(/\bgh\b[^\n]*/g), ['gh-readonly-queue/$DEFAULT_BRANCH/pr-"', 'gh api "repos/$GITHUB_REPOSITORY/pulls/${BASH_REMATCH[1]}" > "$record"']);
  assert.deepEqual(step.match(/[^\n]*GITHUB_ENV[^\n]*/g), [`          printf 'QUEUED_PULL_REQUEST=%s\\n' "$record" >> "$GITHUB_ENV"`]);
  assert.doesNotMatch(step, /\b(?:node|curl|git)\b/);
});

test('both workflows have contents read alone and retain no credentials', () => {
  for (const source of [verdict, policy]) {
    assert.deepEqual(source.match(/^ *permissions:.*\n(?: +[^\n]+\n)*/gm), [
      'permissions:\n  contents: read\n',
    ]);
    assert.deepEqual(source.match(/^ *persist-credentials:.*$/gm), ['          persist-credentials: false']);
    assert.doesNotMatch(source.replace(queuedRecord, ''), /\bsecrets\b|\btoken\b|\b[A-Z_]*TOKEN\b/i);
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

test('the separate policy job runs the same-repository Rigging PR head tests', () => {
  assert.match(policy, /^jobs:\n  policy:\n    name: Delivery policy tests$/m);
  assert.match(policy, /github\.base_ref == github\.event\.repository\.default_branch &&\n +github\.event\.pull_request\.head\.repo\.id == github\.event\.pull_request\.base\.repo\.id &&\n +\(startsWith\(github\.head_ref, 'rigging\/'\)/);
  assert.match(policy, /with:\n          ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
  assert.match(policy, /^      - run: node --test --test-concurrency=2 delivery\/\*\.test\.mjs delivery\/\*\.test\.ts delivery\/queue\/\*\.test\.ts$/m);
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

function parseWayOfWorkYaml(yaml) {
  const unquote = raw => {
    const trimmed = raw.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
      return JSON.parse(trimmed);
    }
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      const inner = trimmed.slice(1, -1).trim();
      return inner ? inner.split(',').map(part => unquote(part)) : [];
    }
    return trimmed;
  };
  const top = {};
  const sections = {};
  let currentSection = null;
  let currentItem = null;
  for (const line of yaml.split('\n')) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const itemStart = /^  - ([a-z_]+):(.*)$/.exec(line);
    if (itemStart && currentSection) {
      currentItem = { [itemStart[1]]: unquote(itemStart[2]) };
      sections[currentSection].push(currentItem);
      continue;
    }
    const itemField = /^    ([a-z_]+):(.*)$/.exec(line);
    if (itemField && currentItem) {
      currentItem[itemField[1]] = unquote(itemField[2]);
      continue;
    }
    const topLine = /^([a-z_]+):(.*)$/.exec(line);
    if (topLine) {
      const [, key, rest] = topLine;
      currentItem = null;
      if (!rest.trim()) {
        currentSection = key;
        sections[key] = [];
      } else {
        currentSection = null;
        top[key] = unquote(rest);
      }
      continue;
    }
    throw new Error(`Unexpected YAML line in delivery/way-of-work.md: ${line}`);
  }
  return { top, sections };
}

test('delivery/way-of-work.md keeps its YAML front matter and Mermaid diagram in lockstep with nothing beside it', () => {
  const siblings = readdirSync(new URL('.', import.meta.url)).filter(name => /^way-of-work/i.test(name));
  assert.deepEqual(siblings, ['way-of-work.md']);

  const text = readFileSync(new URL('./way-of-work.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  assert.ok(text.startsWith('---\n'), 'way-of-work.md must begin with YAML front matter');
  const endFm = text.indexOf('\n---\n', 4);
  assert.ok(endFm > 0, 'way-of-work.md front matter must close with ---');
  const yaml = text.slice(4, endFm);
  const body = text.slice(endFm + 5);

  const { top, sections } = parseWayOfWorkYaml(yaml);
  assert.equal(top.authority, 'descriptive-only');
  assert.equal(sections.queues?.length, 3);
  assert.ok(sections.steps?.length > 0);
  assert.ok(sections.edges?.length > 0);
  assert.ok(sections.divergences?.length > 0);

  const requiredStepFields = ['id', 'label', 'who', 'in', 'out', 'to', 'decides', 'recorded', 'status', 'evidence'];
  const stepMap = new Map();
  for (const step of sections.steps) {
    for (const field of requiredStepFields) {
      assert.ok(step[field] !== undefined && step[field] !== '', `Step ${step.id ?? '?'} missing ${field}`);
    }
    assert.ok(Array.isArray(step.to) && step.to.length > 0, `Step ${step.id} field "to" must be a non-empty list`);
    assert.ok(step.status === 'today' || step.status === 'proposed', `Invalid status on ${step.id}: ${step.status}`);
    assert.ok(!stepMap.has(step.id), `Duplicate step id ${step.id}`);
    stepMap.set(step.id, step);
  }

  for (const edge of sections.edges) {
    assert.ok(stepMap.has(edge.from), `Edge source ${edge.from} not in steps`);
    assert.ok(stepMap.has(edge.to), `Edge target ${edge.to} not in steps`);
    assert.ok(edge.status === 'today' || edge.status === 'proposed', `Invalid edge status: ${edge.status}`);
    assert.ok(['flow', 'rework', 'question', 'proposed'].includes(edge.kind), `Invalid edge kind: ${edge.kind}`);
  }

  const mermaidBlocks = [...body.matchAll(/^```mermaid\n([\s\S]*?)^```$/gm)];
  assert.equal(mermaidBlocks.length, 1, 'Expected exactly one mermaid block');
  const mermaidLines = mermaidBlocks[0][1].split('\n');

  const nodes = [];
  const edges = [];
  let subgraph = null;
  for (const raw of mermaidLines) {
    const line = raw.trim();
    if (!line || line === 'flowchart TD' || line.startsWith('classDef ')) continue;
    const subMatch = /^subgraph (today|proposed)\[/.exec(line);
    if (subMatch) {
      subgraph = subMatch[1];
      continue;
    }
    if (line === 'end') {
      subgraph = null;
      continue;
    }
    const nodeMatch = /^([A-Za-z0-9_]+)\["(.*)"\]:::(today|proposed)$/.exec(line);
    if (nodeMatch) {
      const [, id, label, cls] = nodeMatch;
      assert.equal(subgraph, cls, `Node ${id} class ${cls} must match its subgraph ${subgraph}`);
      nodes.push({ id, label, status: cls });
      continue;
    }
    const edgeMatch = /^([A-Za-z0-9_]+) (-->|-\.->)\|"(.*)"\| ([A-Za-z0-9_]+)$/.exec(line);
    if (edgeMatch) {
      const [, from, arrow, label, to] = edgeMatch;
      edges.push({ from, arrow, label, to });
      continue;
    }
    throw new Error(`Unrecognized Mermaid line in delivery/way-of-work.md: ${raw}`);
  }

  assert.deepEqual(
    nodes.map(n => n.id),
    sections.steps.map(s => s.id),
    'Mermaid nodes must match front-matter steps in order',
  );
  for (const node of nodes) {
    const step = stepMap.get(node.id);
    assert.equal(node.status, step.status, `Node ${node.id} status mismatch`);
    assert.equal(node.label, `${step.id}: ${step.label}`, `Node ${node.id} label mismatch`);
  }

  const expectedEdges = sections.edges.map(e => ({
    from: e.from,
    arrow: e.kind === 'flow' ? '-->' : '-.->',
    label: e.label,
    to: e.to,
  }));
  assert.deepEqual(edges, expectedEdges, 'Mermaid edges must match front-matter edges exactly');
});

