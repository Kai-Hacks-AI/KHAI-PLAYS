import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const slug = '[a-z0-9]+(?:-[a-z0-9]+)*';
const solutionPath = new RegExp(`^(plays|playmaking)/(${slug})/.+`, 's');
const commit = /^[a-f0-9]{40}$/;
const foundingBase = 'ef6e9fe384565961315c57052707cad3cad6e6ee';
const deliveryPath = /^(?:\.github|\.kaal|delivery)\/.+/s;
const kaalObservationPath = /^kaal\/observations\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const collectorName = new RegExp(`^repertoire/((?:playmaking\\.)?${slug})/(${slug})$`);
const mainRef = 'refs/remotes/origin/main';
const collectorShape = 'A collector is named repertoire/<folder-key>/<commission>, for example repertoire/playmaking.opera/experiment-ix.';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
}

function reject(reason, correction) {
  throw new Error(`${reason} ${correction}`);
}

function scopeBetween(base, candidate) {
  // With rename detection off, a move contributes both the old and the new path.
  const paths = git('diff', '--no-ext-diff', '--no-renames', '--name-only', '-z', base, candidate)
    .split('\0').filter(Boolean);
  if (!paths.length) {
    reject('The proposed merge changes no files.', 'Close the empty PR or add a change for its route.');
  }

  const units = new Set();
  const delivery = [];
  for (const path of paths) {
    const unit = solutionPath.exec(path);
    if (unit) {
      units.add(`${unit[1]}/${unit[2]}`);
    } else if (path === 'README.md' || path === 'LICENSE.md' || path === 'kaal/README.md' ||
      path === 'AGENTS.md' ||
      deliveryPath.test(path) || kaalObservationPath.test(path)) {
      delivery.push(path);
    } else {
      reject(`No delivery route owns ${JSON.stringify(path)}.`,
        'Put Solution files under plays/<play>/ or playmaking/<unit>/, using lowercase hyphenated slugs. Keep workspace-wide files out of the PR.');
    }
  }
  if (delivery.length && units.size) {
    reject(`Delivery path ${JSON.stringify(delivery[0])} is combined with Solution scope (${[...units].join(', ')}).`,
      'Split delivery into a rigging/* PR and submit each Solution folder through its repertoire.');
  }
  if (units.size > 1) {
    reject(`This change touches multiple Solution folders (${[...units].join(', ')}).`, 'Split it into one PR per Solution folder.');
  }
  const [folder] = units;
  if (!folder) return null;

  const [family, name] = folder.split('/');
  const isPlay = family === 'plays';
  const key = isPlay ? name : `playmaking.${name}`;
  return { folder, name, isPlay, key, pattern: `repertoire/${key}/<commission>` };
}

// A collector's folder, or null for a branch outside repertoire/*. A malformed repertoire name is refused.
function collectorFolder(branch) {
  if (!branch.startsWith('repertoire/')) return null;
  const parts = collectorName.exec(branch);
  if (!parts) reject(`${JSON.stringify(branch)} is not a collector name.`, collectorShape);
  const key = parts[1];
  return key.startsWith('playmaking.') ? `playmaking/${key.slice('playmaking.'.length)}` : `plays/${key}`;
}

function isAncestor(ancestor, descendant) {
  try {
    git('merge-base', '--is-ancestor', ancestor, descendant);
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
}

// A Sync brings newer main history into the collector unchanged: the head merges a main commit the collector
// does not yet contain into the base, and outside the collector's folder the head's tree equals that commit's tree.
function syncRoute({ from, to, baseSha, headSha, sameRepository }) {
  const folder = collectorFolder(to);
  if (!folder || !sameRepository) return null;
  const parents = git('show', '-s', '--format=%P', headSha).trim().split(' ');
  if (parents.length !== 2 || parents[0] !== baseSha) return null;
  const incoming = parents[1];
  let main;
  try {
    main = git('rev-parse', '--verify', '--quiet', `${mainRef}^{commit}`).trim();
  } catch {
    reject('The main branch is not available to judge a Sync.', 'Rerun the check with the full history of main.');
  }
  if (!isAncestor(incoming, main)) return null;
  if (from === 'main' || from.startsWith('repertoire/') || from.startsWith('rigging/') || from.startsWith('hotfix/')) {
    reject('A Sync requires a Workshop branch holding the merge.', `Merge main into a working branch made from ${to}.`);
  }
  if (isAncestor(incoming, baseSha)) {
    reject(`${to} already contains main commit ${incoming.slice(0, 7)}.`,
      'A Sync brings newer main history into the collector. Merge the current main tip instead.');
  }
  const outside = git('diff', '--no-ext-diff', '--no-renames', '--name-only', '-z', incoming, headSha, '--', '.', `:(exclude)${folder}/`)
    .split('\0').filter(Boolean);
  if (outside.length) {
    reject(`This Sync changes ${JSON.stringify(outside[0])} outside ${folder}/ relative to main.`,
      `Take main's content unchanged outside ${folder}/ and resolve conflicts only inside the folder.`);
  }
  return 'Sync';
}

function checkRoute(scope, { from, to, baseSha, sameRepository, number }) {
  if (!scope) {
    if (sameRepository && to === 'main') {
      if (from.startsWith('rigging/')) return 'Rigging';
      if (number === 1 && baseSha === foundingBase && from === 'setup/ground-zero') return 'Founding';
    }
    reject('Delivery changes require a same-repository rigging/* PR into main.', 'Move the delivery changes onto a rigging/* branch and target main.');
  }

  const { folder, name, isPlay, pattern } = scope;
  if (to === 'main') {
    if (sameRepository && collectorFolder(from) === folder) return 'Opening';
    reject(`Opening for ${folder} requires a same-repository ${pattern} collector.`, `Rehearse the change into a ${pattern} collector, then open its PR to main.`);
  }

  if (collectorFolder(to) !== folder) {
    reject(`A change for ${folder} cannot rehearse into ${JSON.stringify(to)}.`, `Retarget the PR to a ${pattern} collector.`);
  }
  if (from === 'main' || from.startsWith('repertoire/') || from.startsWith('rigging/')) {
    reject('Rehearsal requires a Workshop or hotfix/* branch.', `Move the Solution change onto a working branch and target ${to}.`);
  }
  if (from.startsWith('hotfix/')) {
    if (!isPlay) {
      reject('Hotfix is reserved for existing Plays.', `Use a Workshop branch and target ${to}.`);
    }
    const directory = git('ls-tree', '-d', '--name-only', '-z', baseSha, '--', folder);
    if (!directory) {
      reject(`Hotfix requires ${name} to exist on its collector.`, 'Use a Workshop branch for a new Play.');
    }
    return 'Hotfix Rehearsal';
  }
  return 'Rehearsal';
}

function check(event, merge) {
  const { base, head } = event.pull_request;
  if (![base.sha, head.sha, merge].every(sha => typeof sha === 'string' && commit.test(sha))) {
    reject('The PR or test merge commit could not be identified.', 'Rerun the pull request check.');
  }

  const parents = git('show', '-s', '--format=%P', merge).trim();
  if (parents !== `${base.sha} ${head.sha}`) {
    reject('The test merge commit does not match the PR base and head.', 'Update the branch or rerun CI on the current PR.');
  }

  const route = {
    from: head.ref, to: base.ref, baseSha: base.sha, headSha: head.sha,
    sameRepository: Number.isInteger(base.repo?.id) && head.repo?.id === base.repo.id,
    number: event.number,
  };
  return syncRoute(route) ?? checkRoute(scopeBetween(base.sha, merge), route);
}

function advise(remote, ref, head) {
  if (!commit.test(head ?? '') || !ref?.startsWith('refs/heads/') || !remote) {
    reject('The pushed branch could not be identified.', 'Supply the remote name, branch ref, and commit SHA.');
  }
  const trackingMain = `refs/remotes/${remote}/main`;
  const base = git('merge-base', trackingMain, head).trim();
  const scope = scopeBetween(base, head);
  const from = ref.slice('refs/heads/'.length);
  if (!scope || from.startsWith('repertoire/')) {
    const route = checkRoute(scope, { from, to: 'main', baseSha: base, sameRepository: true });
    console.log(`Delivery guidance: ${scope?.folder ?? 'Delivery infrastructure'} → main (${route}).`);
    return;
  }
  const prefix = `refs/remotes/${remote}/repertoire/${scope.key}/`;
  const collectors = git('for-each-ref', '--format=%(refname)', prefix).split('\n').filter(Boolean)
    .map(ref => ref.slice(`refs/remotes/${remote}/`.length));
  // Validate the source as a Rehearsal would, against a collector of this folder.
  checkRoute(scope, { from, to: collectors[0] ?? `repertoire/${scope.key}/commission`, baseSha: base, sameRepository: true });
  const known = collectors.length ? `Collectors: ${collectors.join(', ')}.` : `No collector exists yet: establish one at main's tip.`;
  console.log(`Delivery guidance: ${scope.folder} → ${scope.pattern} (Rehearsal). ${known}`);
}

try {
  if (process.argv[2] === '--advise') {
    advise(...process.argv.slice(3));
  } else {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    const route = check(event, process.env.GITHUB_SHA);
    console.log(`Delivery route passed: ${route}.`);
  }
} catch (error) {
  if (process.argv[2] === '--advise') {
    console.error(`Delivery guidance: ${error.message}`);
    if (error.code || error.status) console.error('Refresh the remote-tracking main branch and try again.');
  } else {
    console.error(`Delivery route refused: ${error.message}`);
    if (error.code || error.status) console.error('Restore the PR event or Git history and rerun the check.');
  }
  process.exitCode = 1;
}
