import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

const slug = '[a-z0-9]+(?:-[a-z0-9]+)*';
const slugName = new RegExp(`^${slug}(?![\\s\\S])`);
const collections = ['patterns', 'plays', 'houses', 'productions', 'performances', 'publications', 'playmaking'];
const playmakingGroups = ['skills', 'foundations', 'evidence', 'architecture'];
const reserved = new Set([...collections, ...playmakingGroups]);
const commit = /^[a-f0-9]{40}$/;
const foundingBase = 'ef6e9fe384565961315c57052707cad3cad6e6ee';
const deliveryPath = /^(?:\.github|\.kaal|delivery)\/.+/s;
const kaalObservationPath = /^kaal\/observations\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const collectorName = new RegExp(`^repertoire/((?:playmaking\\.)?${slug})/${slug}(?![\\s\\S])`);
const fallbackDefaultBranch = 'main';
const collectorShape = 'A collector is named repertoire/<folder-key>/<commission>, for example repertoire/playmaking.opera/experiment-ix.';
const gitOptions = { maxBuffer: 16 * 1024 * 1024 };
const pathDecoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const digestName = 'raw-sha256.txt';
const digestLimit = 1024 * 1024;
const digestRecord = /^(\\?)[a-fA-F0-9]{64} [ *]([^\r\n]+)(?![\s\S])/u;
const escapedDigestPath = /^(?:[^\\]|\\[\\nr])*(?![\s\S])/u;

function digestRepair(unit) {
  const route = unitLength(unit.split('/'))
    ? 'a Casting and its Opening'
    : `a Rehearsal into repertoire/playmaking.${unit.split('/')[1]}/<commission> and its Opening`;
  return `Use ${route} for a standalone digest repair that preserves existing protections.`;
}

function git(...args) {
  return execFileSync('git', args, { ...gitOptions, encoding: 'utf8' });
}

function gitPaths(...args) {
  return pathDecoder.decode(execFileSync('git', args, gitOptions)).split('\0').filter(Boolean);
}

function reject(reason, correction) {
  throw new Error(`${reason} ${correction}`);
}

function loadRegistry() {
  return parseRegistry(readFileSync(new URL('./units.json', import.meta.url), 'utf8'));
}

function parseRegistry(contents) {
  const registry = JSON.parse(contents);
  const hasKeys = (tree, keys) => tree && typeof tree === 'object' && !Array.isArray(tree) &&
    Object.keys(tree).length === keys.length && keys.every(key => Object.hasOwn(tree, key));
  const tree = registry?.collections;
  const groups = tree?.playmaking;
  const opera = groups?.opera;
  const legacy = hasKeys(groups, playmakingGroups) &&
    playmakingGroups.every(name => groups[name] === (name === 'architecture' ? 0 : 1));
  const stepB = hasKeys(groups, ['opera']) && hasKeys(opera, ['skills', 'shared', 'company', 'evaluation']) &&
    ['skills', 'shared', 'evaluation'].every(name => opera[name] === 1) && opera.company === 0;
  if (!hasKeys(registry, ['collections', 'historicalEvidence']) || !hasKeys(tree, collections) ||
      (!legacy && !stepB) ||
      collections.slice(0, -1).some(name => tree[name] !== (['performances', 'publications'].includes(name) ? 2 : 1))) {
    throw new Error('Invalid units registry collection tree.');
  }
  const evidence = registry.historicalEvidence;
  if (!Array.isArray(evidence) || !evidence.length || new Set(evidence).size !== evidence.length ||
      evidence.some(pattern => typeof pattern !== 'string' ||
        !/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)(?:(?:[a-z0-9]+(?:-[a-z0-9]+)*|\*)\/)*\*\*(?![\s\S])/.test(pattern) ||
        !Object.hasOwn(tree, pattern.split('/')[0]))) {
    throw new Error('Invalid units registry historical evidence patterns.');
  }
  if (stepB && ['material', 'foundations', 'architecture'].some(folder =>
    !evidence.includes(`playmaking/opera/${folder}/**`))) {
    throw new Error('The OPERA registry requires the three additional historical evidence patterns.');
  }
  return {
    tree,
    evidencePatterns: evidence,
    evidence: evidence.map(pattern => {
      const prefix = pattern.split('/').slice(0, -1).map(part => part === '*' ? '[^/]+' : part).join('/');
      return new RegExp(`^${prefix}/`);
    }),
  };
}

function isSlug(segment) {
  return typeof segment === 'string' && slugName.test(segment) && !reserved.has(segment);
}

function unitLength(parts, legacy = false) {
  const [collection, group] = parts;
  if (!Object.hasOwn(registry.tree, collection)) return 0;
  if (legacy && collection === 'playmaking' && isSlug(group) &&
      !Object.hasOwn(registry.tree.playmaking, group)) return 2;
  let node = registry.tree;
  let prefix = 0;
  while (typeof node === 'object') {
    const part = parts[prefix++];
    if (!Object.hasOwn(node, part)) return 0;
    node = node[part];
  }
  const length = prefix + node;
  return parts.length >= length && parts.slice(prefix, length).every(isSlug) ? length : 0;
}

function owningUnit(path, legacy) {
  const parts = path.split('/');
  const length = unitLength(parts, legacy);
  return length && parts.length > length ? parts.slice(0, length).join('/') : null;
}

function routeCorrection(folder) {
  if (!folder) return 'The path belongs to no unit. Use a path within a unit declared in delivery/units.json.';
  if (unitLength(folder.split('/'))) {
    return `Register the unit ${folder}, then use workshop/<area>/<scope>/<change> into its registered Rehearsal.`;
  }
  return `Use the repertoire/playmaking.${folder.split('/')[1]}/<commission> collector.`;
}

const branchShapes = {
  workshop: ['area', 'scope', 'change'],
  rehearsal: ['area', 'scope'],
  hotfix: ['area', 'change'],
  rigging: ['topic'],
  commission: ['commission'],
};

function branchParts(branch, kind) {
  if (typeof branch !== 'string') return null;
  const [prefix, ...parts] = branch.split('/');
  return prefix === kind && parts.length === branchShapes[kind].length &&
    parts.every(part => slugName.test(part)) ? parts : null;
}

function requireBranch(branch, kind) {
  const parts = branchParts(branch, kind);
  if (!parts) {
    const shape = branchShapes[kind].map(part => `<${part}>`).join('/');
    reject(`Invalid lowercase slug or segment count in ${JSON.stringify(branch)}.`, `Use ${kind}/${shape}.`);
  }
  return parts;
}

function changedPaths(base, candidate) {
  // With rename detection off, a move contributes both the old and the new path.
  return gitPaths('diff', '--no-ext-diff', '--no-renames', '--ignore-submodules=none', '--name-only', '-z', base, candidate);
}

function scopeBetween(paths) {
  if (!paths.length) {
    reject('The proposed merge changes no files.', 'Close the empty PR or add a change for its route.');
  }

  const units = new Set();
  const delivery = [];
  for (const path of paths) {
    const unit = owningUnit(path, true);
    if (unit) {
      units.add(unit);
    } else if (path === 'README.md' || path === 'LICENSE.md' || path === 'kaal/README.md' ||
      path === 'AGENTS.md' ||
      deliveryPath.test(path) || kaalObservationPath.test(path)) {
      delivery.push(path);
    } else {
      reject(`No delivery route owns ${JSON.stringify(path)}.`, routeCorrection(owningUnit(path, true)));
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
  return { folder, pattern: `repertoire/${key}/<commission>` };
}

// A collector's folder, or null for a branch outside repertoire/*. A malformed repertoire name is refused.
function collectorFolder(branch, correction = collectorShape) {
  if (!branch.startsWith('repertoire/')) return null;
  const parts = collectorName.exec(branch);
  if (!parts || !isSlug(parts[1].replace(/^playmaking\./, ''))) {
    reject(`${JSON.stringify(branch)} is not a collector name.`, correction);
  }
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

function filesAt(sha) {
  const entries = gitPaths('ls-tree', '-r', '-t', '-z', sha);
  const files = new Map();
  for (const entry of entries) {
    const tab = entry.indexOf('\t');
    const path = entry.slice(tab + 1);
    if (!entry.startsWith('040000 ') || isUnitDigest(path)) {
      files.set(path, entry.slice(0, tab));
    }
  }
  return files;
}

function isUnitDigest(path, unit) {
  if (posix.basename(path) !== digestName) return false;
  const owner = owningUnit(path, true);
  return owner !== null && (unit === undefined || unit === owner);
}

function isRegularFile(entry) {
  return /^(100644|100755) blob /.test(entry ?? '');
}

function readDigest(digest, entry, unit, tolerant = false) {
  if (!isRegularFile(entry)) {
    return { error: 'it must be a regular blob' };
  }
  const blob = entry.split(' ')[2];
  let contents;
  try {
    const limit = tolerant ? gitOptions.maxBuffer : digestLimit;
    const options = { maxBuffer: limit, stdio: ['ignore', 'pipe', 'ignore'] };
    const size = Number(execFileSync('git', ['cat-file', '-s', blob], options).toString().trim());
    if (size > limit) return { error: tolerant ? 'it exceeds 16 MiB' : 'it exceeds 1 MiB' };
    const bytes = execFileSync('git', ['cat-file', 'blob', blob], options);
    if (tolerant) {
      // UTF-16 records start with ASCII hash digits or a backslash, even without a BOM.
      const recordStart = byte => byte !== undefined && /[a-fA-F0-9\\]/.test(String.fromCharCode(byte));
      const encoding = (bytes[0] === 0xff && bytes[1] === 0xfe) ||
        (recordStart(bytes[0]) && bytes[1] === 0 && recordStart(bytes[2]) && bytes[3] === 0)
        ? 'utf-16le'
        : (bytes[0] === 0xfe && bytes[1] === 0xff) ||
          (bytes[0] === 0 && recordStart(bytes[1]) && bytes[2] === 0 && recordStart(bytes[3]))
          ? 'utf-16be' : 'utf-8';
      if (encoding === 'utf-8') {
        try {
          contents = pathDecoder.decode(bytes).replace(/^\ufeff/, '');
        } catch {
          const bomLength = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? 3 : 0;
          contents = bytes.toString('latin1', bomLength);
        }
      } else {
        contents = new TextDecoder(encoding).decode(bytes);
      }
    } else {
      contents = pathDecoder.decode(bytes);
    }
  } catch {
    return { error: 'it must be a readable UTF-8 blob' };
  }
  const formatError = 'it must contain UTF-8 sha256sum records with LF or CRLF and no BOM or NUL';
  if (!tolerant && (contents.startsWith('\ufeff') || contents.includes('\0'))) return { error: formatError };

  const records = [];
  let outside;
  const lines = contents.split(/\r?\n/);
  // Mixed text and binary data may still contain protected records.
  if (tolerant && contents.includes('\0') &&
      lines.every(line => !line || (line.includes('\0') && !/[a-f0-9]{64}|SHA256/i.test(line.replaceAll('\0', ''))))) {
    return { records };
  }
  for (const line of lines) {
    if (!line) continue;
    // GNU sha256sum prefixes escaped records with a backslash.
    const record = digestRecord.exec(line);
    if (!record || line.includes('\0') || (record[1] && !escapedDigestPath.test(record[2]))) {
      return { error: tolerant ? 'it contains an unrecognized digest line' : formatError };
    }
    const path = record[1] ? record[2].replace(/\\([\\nr])/g, (_, char) =>
      ({ '\\': '\\', n: '\n', r: '\r' })[char]) : record[2];
    const resolved = posix.isAbsolute(path) ? posix.normalize(path) : posix.join(posix.dirname(digest), path);
    const inUnit = !posix.isAbsolute(path) && resolved.startsWith(`${unit}/`);
    if (inUnit) records.push({ path, resolved });
    if (!inUnit) outside ??= path;
  }
  return { records, outside };
}

function validateDigest(digest, candidate, unit) {
  const { records, error, outside } = readDigest(digest, candidate.get(digest), unit);
  if (error) {
    reject(`Digest ${JSON.stringify(digest)} is unreadable: ${error}.`,
      'Supply a valid raw-sha256.txt.');
  }
  if (outside !== undefined) {
    reject(`Digest ${JSON.stringify(digest)} lists ${JSON.stringify(outside)} outside ${unit}/.`,
      'Keep digests and their entries within one unit.');
  }
  for (const { path, resolved } of records) {
    if (path.includes('\\') || /\s$/u.test(path) || !isRegularFile(candidate.get(resolved))) {
      reject(`Digest ${JSON.stringify(digest)} has an invalid entry ${JSON.stringify(path)}.`,
        'Use the exact path of an existing regular file, with no backslash or trailing whitespace.');
    }
  }
  return records;
}

function checkChangedDigests(unit, base, candidate, inherited = base) {
  for (const [digest, entry] of candidate) {
    if (!isUnitDigest(digest, unit) || entry === base.get(digest) || entry === inherited.get(digest)) continue;
    validateDigest(digest, candidate, unit);
  }
}

function preservationClass(path, files) {
  const parts = path.split('/');
  return path.startsWith('performances/') ||
    (parts[0] === 'publications' && parts.length > 3 &&
      files.has(`${parts.slice(0, 3).join('/')}/ACCEPTANCE.md`)) ||
    registry.evidence.some(pattern => pattern.test(path));
}

function mayRemoveDigest(digest, files, unit) {
  return !digest.startsWith(`${unit}/rehearsals/`) && !preservationClass(digest, files);
}

function unreadableDigest(unit, digest, error) {
  reject(`Preservation rules protect ${unit}/, but digest ${JSON.stringify(digest)} is unreadable: ${error}.`,
    'Keep existing protections intact.');
}

function preservationAt(files, unit, recover) {
  const rawRecords = new Set();
  for (const [digest, entry] of files) {
    if (!isUnitDigest(digest, unit)) continue;
    const { records, error } = readDigest(digest, entry, unit);
    if (error) {
      if (!recover) unreadableDigest(unit, digest, error);
      for (const { resolved } of recover(digest, error)) rawRecords.add(resolved.replace(/\/$/, ''));
      continue;
    }
    for (const { resolved } of records) rawRecords.add(resolved.replace(/\/$/, ''));
  }
  return path => {
    const parts = path.split('/');
    const name = parts.at(-1);
    return rawRecords.has(path) || name === digestName || name.includes('-raw.') ||
      parts.slice(0, -1).includes('raw') || name === 'raw-performance.jsonl' ||
      preservationClass(path, files);
  };
}

function rejectPreservation(path) {
  reject(`Preservation rules protect ${JSON.stringify(path)}.`,
    'Keep existing records unchanged and add new records at new paths.');
}

function recoverDigest(digest, base, unit) {
  const entry = base.get(digest);
  if (!isRegularFile(entry)) return [];
  const { records, error } = readDigest(digest, entry, unit, true);
  if (error) reject(`Cannot recover ${JSON.stringify(digest)}: ${error}.`, 'Keep the digest unchanged.');
  return records;
}

function checkDigestRepair(digest, base, candidate, unit, recovered) {
  const replacement = candidate.has(digest) ? validateDigest(digest, candidate, unit) : [];
  if ((!candidate.has(digest) && !mayRemoveDigest(digest, base, unit)) ||
      (!replacement.length && recovered.length)) rejectPreservation(digest);
  const retained = new Set(replacement.map(({ resolved }) => resolved));
  for (const { resolved } of recovered) {
    const path = resolved.replace(/\/$/, '');
    if (!isRegularFile(base.get(path)) && !isRegularFile(candidate.get(path))) {
      reject(`Repair of ${JSON.stringify(digest)} lists a missing or non-regular file ${JSON.stringify(path)}.`,
        'Keep the digest unchanged while the entry is unresolved.');
    }
    if (!retained.has(path)) {
      reject(`Repair of ${JSON.stringify(digest)} drops ${JSON.stringify(path)}.`, digestRepair(unit));
    }
  }
}

function checkCaseCollisions(paths, candidate) {
  const treePaths = gitPaths('ls-tree', '-r', '-t', '--name-only', '-z', candidate);
  const present = new Set(treePaths);
  const changed = new Set();
  for (const path of paths) {
    if (!present.has(path)) continue;
    for (let prefix = path; prefix !== '.'; prefix = posix.dirname(prefix)) {
      changed.add(prefix);
    }
  }

  const byFoldedPath = new Map();
  for (const path of treePaths) {
    const folded = path.normalize('NFC').toLowerCase().toUpperCase().toLowerCase().normalize('NFC');
    const other = byFoldedPath.get(folded);
    if (other === undefined) {
      byFoldedPath.set(folded, path);
    } else if (changed.has(path) || changed.has(other)) {
      reject(`Case-insensitive path collision between ${JSON.stringify(other)} and ${JSON.stringify(path)}.`,
        'Use distinct names for files and directories.');
    }
  }
}

function digestRepairs(paths, { baseFiles: base, mergeFiles }, folder) {
  const repairs = new Set();
  for (const [digest, entry] of base) {
    if (isUnitDigest(digest, folder) && entry !== mergeFiles.get(digest) && readDigest(digest, entry, folder).error) {
      repairs.add(digest);
    }
  }
  // Git reports a directory deletion as deletions of its contents.
  const directoryRepairs = [...repairs].filter(digest => base.get(digest).startsWith('040000 ') &&
    !mergeFiles.get(digest)?.startsWith('040000 '));
  if (repairs.size && paths.every(path => repairs.has(path) ||
      (!mergeFiles.has(path) && directoryRepairs.some(digest => path.startsWith(`${digest}/`))))) {
    return repairs;
  }
  return null;
}

function checkPreservation(paths, route, folder, allowRepair = false) {
  const { baseFiles: base, merge, mergeFiles } = route;
  checkCaseCollisions(paths, merge);
  const repairs = allowRepair && digestRepairs(paths, route, folder);
  if (repairs) {
    for (const digest of repairs) {
      checkDigestRepair(digest, base, mergeFiles, folder, recoverDigest(digest, base, folder));
    }
    const protectedPath = preservationAt(base, folder, digest => recoverDigest(digest, base, folder));
    for (const path of paths) {
      if (!repairs.has(path) && protectedPath(path)) rejectPreservation(path);
    }
    return;
  }
  const protectedPath = preservationAt(base, folder);
  checkChangedDigests(folder, base, mergeFiles);
  for (const path of paths) {
    if (base.has(path) && protectedPath(path)) rejectPreservation(path);
  }
}

function checkSyncPreservation(folder, base, incoming, head) {
  const protectedOnBase = preservationAt(base, folder);
  const repaired = new Set();
  const protectedOnIncoming = preservationAt(incoming, folder, (digest, error) => {
    if (head.get(digest) !== base.get(digest)) unreadableDigest(folder, digest, error);
    const recovered = recoverDigest(digest, incoming, folder);
    checkDigestRepair(digest, incoming, head, folder, recovered);
    if (!head.has(digest) && !mayRemoveDigest(digest, base, folder)) {
      rejectPreservation(digest);
    }
    repaired.add(digest);
    return recovered;
  });
  checkChangedDigests(folder, base, head, incoming);
  for (const [digest, entry] of head) {
    if (isUnitDigest(digest, folder) && entry !== base.get(digest) && entry !== incoming.get(digest)) {
      rejectPreservation(digest);
    }
  }
  for (const path of new Set([...base.keys(), ...incoming.keys()])) {
    if (!path.startsWith(`${folder}/`) || !(protectedOnBase(path) || protectedOnIncoming(path))) continue;
    const entry = head.get(path);
    if (!entry && repaired.has(path)) continue;
    if (!entry || (entry !== base.get(path) && entry !== incoming.get(path))) rejectPreservation(path);
  }
}

// Outside its unit, a Sync takes the incoming default-branch tree unchanged.
function syncRoute({ from, to, baseSha, headSha, merge, sameRepository, defaultBranch, baseFiles, mergeFiles,
  remote = 'origin', defaultTip: observedTip }, paths, folder, topic, spentPath) {
  if (!folder || !sameRepository) return null;
  const parents = git('show', '-s', '--format=%P', headSha).trim().split(' ');
  if (parents.length !== 2 || parents[0] !== baseSha) return null;
  const incoming = parents[1];
  const mainRef = `refs/remotes/${remote}/${defaultBranch}`;
  let defaultTip;
  try {
    defaultTip = observedTip ?? git('rev-parse', '--verify', '--quiet', `${mainRef}^{commit}`).trim();
  } catch {
    reject(`The ${defaultBranch} branch is not available to judge a Sync.`, `Rerun the check with the full history of ${defaultBranch}.`);
  }
  if (topic ? incoming !== defaultTip : !isAncestor(incoming, defaultTip)) return null;
  if (topic && topic !== `sync-${incoming.slice(0, 7)}`) {
    reject('The Sync topic does not match the incoming commit.', `Use sync-${incoming.slice(0, 7)} as the topic.`);
  }
  if (from === defaultBranch || from.startsWith('repertoire/') || from.startsWith('rigging/') || from.startsWith('hotfix/')) {
    reject('A Sync requires a Workshop branch holding the merge.', `Merge ${defaultBranch} into a working branch made from ${to}.`);
  }
  if (isAncestor(incoming, baseSha)) {
    reject(`${to} already contains ${defaultBranch} commit ${incoming.slice(0, 7)}.`,
      `A Sync brings newer ${defaultBranch} history into the collector. Merge the current ${defaultBranch} tip instead.`);
  }
  const outside = changedPaths(incoming, headSha).find(path => path !== spentPath && !path.startsWith(`${folder}/`));
  if (outside) {
    reject(`This Sync changes ${JSON.stringify(outside)} outside ${folder}/ relative to ${defaultBranch}.`,
      `Take ${defaultBranch}'s content unchanged outside ${folder}/ and resolve conflicts only inside the folder.`);
  }
  if (changedPaths(headSha, merge).length) {
    reject('The proposed Sync merge differs from its Workshop head.', 'Regenerate the test merge from the current branches.');
  }
  checkCaseCollisions(paths.filter(path => path.startsWith(`${folder}/`)), merge);
  const incomingFiles = filesAt(incoming);
  checkSyncPreservation(folder, baseFiles, incomingFiles, mergeFiles);
  return 'Sync';
}

function checkRoute(scope, { from, to, baseSha, sameRepository, number, defaultBranch }) {
  if (!scope) {
    if (sameRepository && to === defaultBranch) {
      if (from.startsWith('rigging/')) {
        requireBranch(from, 'rigging');
        return 'Rigging';
      }
      if (number === 1 && baseSha === foundingBase && from === 'setup/ground-zero') return 'Founding';
    }
    reject(`Delivery changes require a same-repository rigging/* PR into ${defaultBranch}.`,
      `Move the delivery changes onto a rigging/* branch and target ${defaultBranch}.`);
  }

  const { folder, pattern } = scope;
  if (to === defaultBranch) {
    if (sameRepository && collectorFolder(from) === folder) return 'Opening';
    if (!from.startsWith('repertoire/') && unitLength(folder.split('/'))) {
      reject(`Opening for ${folder} requires a same-repository Rehearsal.`, routeCorrection(folder));
    }
    reject(`Opening for ${folder} requires a same-repository ${pattern} collector.`,
      `Rehearse the change into a ${pattern} collector, then open its PR to ${defaultBranch}.`);
  }

  if (collectorFolder(to) !== folder) {
    const correction = !to.startsWith('repertoire/') && unitLength(folder.split('/'))
      ? routeCorrection(folder) : `Retarget the PR to a ${pattern} collector.`;
    reject(`A change for ${folder} cannot rehearse into ${JSON.stringify(to)}.`, correction);
  }
  if (from === defaultBranch || from.startsWith('repertoire/') || from.startsWith('rigging/')) {
    reject('Rehearsal requires a Workshop or hotfix/* branch.', `Move the Solution change onto a working branch and target ${to}.`);
  }
  if (from.startsWith('hotfix/')) {
    reject('Hotfix is reserved for existing Plays.', `Use a Workshop branch and target ${to}.`);
  }
  return 'Rehearsal';
}

const commissionDirectory = 'delivery/commissions';
const commissionPath = new RegExp(`^${commissionDirectory}/(${slug})\\.json(?![\\s\\S])`);
// PLAN §3.1 closes the studies at 3259c1b. The 10-intent folder can still take additions.
const historicalStudies = new Set([
  'artistic-transformation-experiment-vii',
  'director-hacks-closure-resumption',
  'director-hacks-refinement',
  'director-hacks-validation',
  'director-hacks',
  'distributed-performance',
  'edition-record-contract',
  'editor-publisher-implementation',
  'editor-publisher-refinement',
  'editorial-experiment-ix',
  'editorial-pipeline-experiment-viii',
  'editorial-refinement',
  'elementary-object-harmonisation',
  'ferry-human-relations',
  'hacks-experimental-evaluation',
  'nine-type-checker-alignment',
  'persona-architectural-diagnosis',
  'persona-isolation-faust-i',
  'piece-isolation-pilot',
  'pitch-to-tune',
  'place-independent-playability',
  'plan-to-doit',
  'play-enacts',
  'playwright-coastal-ferry',
  'playwright-country-hotel-wedding',
  'playwright-family-car-trip',
  'playwright-faust-i',
  'playwright-frog-king',
  'playwright-glocke',
  'playwright-lenz',
  'plot-to-cast',
  'position-obligations-alignment',
  'position-to-hold',
  'process-to-idle',
  'promptbook-company-substitution',
  'publisher-editorial-experiment-vi',
  'publisher-editorial-presentation',
  'scientific-provenance',
  'shared-checker-harmonisation',
  'sourcebook-lore',
  'window-map-participating-evaluation',
  'world-persona-exchange',
]);

function registrationInfo(registration) {
  const { id, unit, manifest, issue } = registration ?? {};
  console.log(`Delivery commission=${id ?? '-'} unit=${unit ?? '-'} manifest=${manifest ?? '-'} issue=${issue ?? '-'}`);
  reportedRegistration = true;
}

function readRegistration(path, entry) {
  try {
    const id = commissionPath.exec(path)?.[1];
    if (!id || !entry?.startsWith('100644 blob ')) throw new Error('Expected a non-executable registration file.');
    const contents = pathDecoder.decode(execFileSync('git', ['cat-file', 'blob', entry.split(' ')[2]], gitOptions));
    const data = JSON.parse(contents);
    // Tokenize strings as complete JSON tokens and count every key, including escaped spellings.
    const keyTokens = [...contents.matchAll(/"(?:[^"\\]|\\.)*"|:/gs)]
      .filter((_, i, tokens) => tokens[i + 1]?.[0] === ':');
    const keys = keyTokens.map(match => JSON.parse(match[0]));
    const hasUnit = data && Object.hasOwn(data, 'unit');
    const hasManifest = data && Object.hasOwn(data, 'manifest');
    const marks = ['spent', 'withdrawn'].filter(key => data && Object.hasOwn(data, key));
    if (!data || !branchParts(data.rehearsal ?? '', 'rehearsal') ||
        !Number.isSafeInteger(data.issue) || data.issue < 1 || hasUnit === hasManifest ||
        keys.length !== 3 + marks.length || new Set(keys).size !== keys.length ||
        marks.length > 1 || marks.some(key => data[key] !== true) ||
        (hasUnit && (typeof data.unit !== 'string' || !/^[a-z0-9/-]+(?![\s\S])/.test(data.unit))) ||
        (hasManifest && (typeof data.manifest !== 'string' ||
          !/^delivery\/(?:relocations|transitions)\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.json(?![\s\S])/.test(data.manifest)))) {
      throw new Error('Expected rehearsal, issue, exactly one unit or manifest, and at most one true mark.');
    }
    const markToken = keyTokens[keys.indexOf(marks[0])];
    return { ...data, id, path, contents, markToken };
  } catch (error) {
    reject(`Invalid commission registration ${JSON.stringify(path)}. ${error.message}`,
      'Use the fixed registration schema and restore trusted registration history.');
  }
}

function isCommissionPath(path) {
  const lower = path.toLowerCase();
  return lower === commissionDirectory || lower.startsWith(`${commissionDirectory}/`);
}

function registrationsAt(files) {
  const registrations = new Map();
  for (const [path, entry] of files) {
    if (!isCommissionPath(path)) continue;
    const record = readRegistration(path, entry);
    if (registrations.has(record.rehearsal)) {
      registrationInfo(record);
      reject('Multiple registrations name the same Rehearsal.', 'Restore unique registration history.');
    }
    registrations.set(record.rehearsal, record);
  }
  return registrations;
}

function requireUnit(record, creation = false) {
  const { unit } = record;
  if (!unit) {
    reject('Manifest delivery requires the R2 checker.', 'Use a registered unit until R2 is enabled.');
  }
  const parts = unit.split('/');
  const study = unit.startsWith('playmaking/opera/evaluation/') && parts[3];
  if (unitLength(parts) !== parts.length || (study && historicalStudies.has(study)) ||
      (creation && registry.evidence.some(pattern => pattern.test(`${unit}/`)) && !study)) {
    reject(`Registration does not name an eligible unit: ${JSON.stringify(unit)}.`,
      'Withdraw the commission and register an eligible unit under new names.');
  }
  return unit;
}

function addsMark(record, entry, mark) {
  if (!entry?.startsWith('100644 blob ')) return false;
  const marked = readRegistration(record.path, entry);
  if (!marked[mark]) return false;
  const { contents: before } = record;
  const { contents: after, markToken } = marked;
  const start = markToken.index;
  const colon = start + markToken[0].length;
  const end = colon + /^[ \t\r\n]*:[ \t\r\n]*true/.exec(after.slice(colon))[0].length;
  const whitespace = /[ \t\r\n]/;
  let left = start;
  let right = end;
  while (left && whitespace.test(after[left - 1])) left--;
  while (right < after.length && whitespace.test(after[right])) right++;

  // A separator and new whitespace can surround the inserted member. Every
  // pre-existing byte, including whitespace, must survive in its original order.
  function preservesBytes(first, last, comma) {
    while (first && whitespace.test(after[first - 1])) first--;
    while (last < after.length && whitespace.test(after[last])) last++;
    const prefix = after.slice(0, first);
    const suffix = after.slice(last);
    if (prefix.length + suffix.length > before.length ||
        !before.startsWith(prefix) || !before.endsWith(suffix)) return false;
    const preserved = before.slice(first, before.length - suffix.length);
    let matched = 0;
    for (let i = first; i < last && matched < preserved.length; i++) {
      if (i !== comma && (i < start || i >= end) && after[i] === preserved[matched]) matched++;
    }
    return matched === preserved.length;
  }
  return (after[left - 1] === ',' && preservesBytes(left - 1, right, left - 1)) ||
    (after[right] === ',' && preservesBytes(left, right + 1, right));
}

function checkRegistration(route, paths) {
  const { from, to, sameRepository, defaultBranch, defaultTip, baseFiles, mergeFiles } = route;
  const [id] = requireBranch(from, 'commission');
  const path = `${commissionDirectory}/${id}.json`;
  const records = registrationsAt(baseFiles);
  const existing = [...records.values()].find(record => record.id === id);
  if (existing) registrationInfo(existing);
  if (!sameRepository || to !== defaultBranch || paths.length !== 1 || paths[0] !== path) {
    reject('A registration PR must travel alone from its same-repository commission branch.',
      `Change only ${path} and target ${defaultBranch}.`);
  }
  if (existing) {
    if (existing.spent || existing.withdrawn || !addsMark(existing, mergeFiles.get(path), 'withdrawn')) {
      reject('Registration scope and marks are immutable.', 'Only a live registration can gain the withdrawn mark.');
    }
    return 'Withdrawal';
  }
  const record = readRegistration(path, mergeFiles.get(path));
  registrationInfo(record);
  if (record.spent || record.withdrawn || records.has(record.rehearsal)) {
    reject('New registrations must be live and use a unique Rehearsal name.', 'Choose unused names.');
  }
  if (record.manifest) {
    reject('Manifest registrations come with R2.', 'Register a unit commission.');
  }
  requireUnit(record, true);
  const ref = `refs/remotes/${route.remote ?? 'origin'}/${record.rehearsal}`;
  const tip = trackingCommit(ref);
  if (tip && tip !== defaultTip) {
    reject('The named Rehearsal differs from the default tip.', 'Choose a new Rehearsal or establish it at the default tip.');
  }
  return 'Registration';
}

function trackingCommit(ref) {
  try {
    return git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`).trim();
  } catch (error) {
    if (error.status !== 1) throw error;
    return null;
  }
}

function requiredDefaultTip({ defaultBranch, remote = 'origin' }) {
  const tip = trackingCommit(`refs/remotes/${remote}/${defaultBranch}`);
  if (!tip) reject('The default branch tip is unavailable.', 'Rerun the check with the current default branch.');
  return tip;
}

// True when the head brings a default-branch commit that the Rehearsal (base) lacks.
function bringsDefaultHistory(head, tip, base) {
  let bases = [];
  try {
    bases = git('merge-base', '--all', head, tip).trim().split(/\s+/).filter(Boolean);
  } catch (error) {
    if (error.status !== 1) throw error;
  }
  return bases.some(sha => !isAncestor(sha, base));
}

function mergeBasis(base, tip) {
  let bases = [];
  try {
    bases = git('merge-base', '--all', base, tip).trim().split(/\s+/);
  } catch (error) {
    if (error.status !== 1) throw error;
  }
  if (bases.length !== 1 || !commit.test(bases[0])) {
    reject('There is no unique merge base with the default tip.', 'Withdraw and register anew from the current tip.');
  }
  return bases[0];
}

function insideUnit(path, unit) {
  return owningUnit(path) === unit;
}

function checkUnitPaths(paths, unit) {
  const outside = paths.find(path => !insideUnit(path, unit));
  if (outside) reject(`Path ${JSON.stringify(outside)} is outside the registered unit ${unit}.`,
    'Submit only changes owned by this commission.');
}

function checkPureSync({ baseFiles, mergeFiles }, record, basis, incoming) {
  const before = filesAt(basis);
  const paths = new Set([...before.keys(), ...baseFiles.keys(), ...incoming.keys(), ...mergeFiles.keys()]);
  for (const path of paths) {
    const b = before.get(path);
    const r = baseFiles.get(path);
    const t = incoming.get(path);
    if (r !== b && t !== b && r !== t) {
      reject(`Closed Rehearsal has divergent changes at ${JSON.stringify(path)}.`,
        'Withdraw the commission and register anew for the resolution.');
    }
    if (mergeFiles.get(path) !== (r === b ? t : r)) {
      reject(`Closed Sync does not preserve the required version of ${JSON.stringify(path)}.`,
        'Apply the three-way rule or withdraw and register anew.');
    }
  }
  if (baseFiles.get(record.path) !== mergeFiles.get(record.path)) {
    reject('Closed Sync must keep the spent mark byte-identical.', 'Keep the approved registration unchanged.');
  }
}

function checkNewRoute(route, paths) {
  const { from, to, baseSha, headSha, merge, defaultBranch, sameRepository, baseFiles, mergeFiles } = route;
  const opening = to === defaultBranch && from.startsWith('rehearsal/');
  const target = opening ? from : to;
  requireBranch(target, 'rehearsal');
  route.defaultTip = requiredDefaultTip(route);
  const { defaultTip } = route;
  const defaultFiles = filesAt(defaultTip);
  const record = registrationsAt(defaultFiles).get(target);
  registrationInfo(record);
  if (!record || record.spent || record.withdrawn) {
    const folder = !record && paths.length && owningUnit(paths[0], true);
    const oldFolder = folder && !unitLength(folder.split('/')) && paths.every(path => owningUnit(path, true) === folder);
    const guidance = oldFolder
      ? digestRepairs(paths, route, folder) ? digestRepair(folder) : routeCorrection(folder)
      : 'Register a new commission before delivery.';
    reject('The Rehearsal has no live registration on the default tip.', guidance);
  }
  const unit = requireUnit(record);
  if (opening) {
    if (!sameRepository || baseSha !== defaultTip) {
      reject('Opening requires the current default tip and a same-repository Rehearsal.', 'Refresh the Opening and rerun the check.');
    }
    const work = paths.filter(path => path !== record.path);
    checkUnitPaths(work, unit);
    if (!work.length || !addsMark(record, mergeFiles.get(record.path), 'spent') ||
        filesAt(headSha).get(record.path) !== mergeFiles.get(record.path)) {
      reject('Opening requires unit work and its own Closing Casting mark.', 'Complete the Closing Casting before Opening.');
    }
    checkPreservation(work, route, unit, true);
    return 'Opening';
  }

  const hotfix = from.startsWith('hotfix/');
  if (from === defaultBranch) reject('Casting requires a separate source branch.', 'Use a Workshop or Hotfix.');
  const topic = requireBranch(from, hotfix ? 'hotfix' : 'workshop').at(-1);
  const basis = mergeBasis(baseSha, defaultTip);
  const baseRegistration = baseFiles.get(record.path);
  const closed = addsMark(record, baseRegistration, 'spent');
  if (!hotfix && topic.startsWith('sync-')) {
    if (closed) {
      checkUnitPaths(changedPaths(basis, baseSha).filter(path => path !== record.path), unit);
      checkPureSync(route, record, basis, defaultFiles);
    }
    const result = syncRoute(route, paths, unit, topic, closed ? record.path : undefined);
    if (result) return result;
    reject('The Workshop topic requires a valid Sync.', 'Merge the current default tip into the Rehearsal tip.');
  }
  if (bringsDefaultHistory(headSha, defaultTip, baseSha)) {
    reject('Hidden merge of the default branch;', 'use a Sync, or start the Workshop from the Rehearsal.');
  }
  if (closed) reject('The Rehearsal is closed.', 'Only a pure Sync or Opening can proceed.');

  const close = !hotfix && topic === 'close';
  const total = changedPaths(basis, merge);
  if (close) {
    if (baseRegistration !== defaultFiles.get(record.path)) {
      reject('Closing Casting requires the registration on the Rehearsal.', 'A Sync must bring the registration in first.');
    }
    const work = changedPaths(basis, baseSha);
    checkUnitPaths(work, unit);
    if (!sameRepository || !work.length || paths.length !== 1 || paths[0] !== record.path ||
        !addsMark(record, mergeFiles.get(record.path), 'spent')) {
      reject('Closing Casting requires existing in-unit work and only its own spent mark.',
        'Cast the work first, then add only the spent mark from a same-repository Workshop.');
    }
    checkUnitPaths(total.filter(path => path !== record.path), unit);
    return 'Closing Casting';
  }
  if (!paths.length) reject('The proposed merge changes no files.', 'Close the empty PR or add an in-unit change.');
  checkUnitPaths(changedPaths(basis, baseSha), unit);
  checkUnitPaths(total, unit);
  checkUnitPaths(paths, unit);
  if (hotfix && ![...baseFiles.keys()].some(path => insideUnit(path, unit))) {
    reject('Hotfix Casting requires an existing unit.', 'Use a Workshop branch for a new unit.');
  }
  checkPreservation(paths, route, unit, !hotfix);
  return hotfix ? 'Hotfix Casting' : 'Casting';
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

  const { default_branch: defaultBranch = fallbackDefaultBranch } = event.repository ?? {};
  if (typeof defaultBranch !== 'string' || !defaultBranch) throw new Error('Invalid default branch in the PR event.');
  const route = {
    from: head.ref, to: base.ref, baseSha: base.sha, headSha: head.sha,
    sameRepository: Number.isInteger(base.repo?.id) && head.repo?.id === base.repo.id,
    number: event.number, defaultBranch, merge, baseFiles: filesAt(base.sha), mergeFiles: filesAt(merge),
  };
  const paths = changedPaths(base.sha, merge);
  return judgeRoute(route, paths);
}

function validateProposedRegistry(entry) {
  let proposed;
  try {
    if (!isRegularFile(entry)) throw new Error('It must be a regular file.');
    proposed = parseRegistry(git('cat-file', 'blob', entry.split(' ')[2]));
  } catch (error) {
    reject(`Invalid proposed delivery/units.json. ${error.message}`,
      'Use the collections and depths supported by the default-tip checker. For a structural change, use two steps: land a compatible checker through Rigging first, then land the registry through Rigging.');
  }
  const missing = registry.evidencePatterns.find(pattern => !proposed.evidencePatterns.includes(pattern));
  if (missing !== undefined) {
    reject(`Invalid proposed delivery/units.json. It drops historical evidence pattern ${JSON.stringify(missing)}.`,
      'Keep every base pattern and add new patterns as needed.');
  }
}

function judgeRoute(route, paths) {
  const { defaultBranch } = route;
  const { from, to } = route;
  if (from.startsWith('commission/')) {
    if (to !== defaultBranch) reject('Registration requires the default branch.', `Target ${defaultBranch}.`);
    route.defaultTip = requiredDefaultTip(route);
    if (route.baseSha !== route.defaultTip) {
      reject('Registration requires the current default tip.', 'Refresh the PR and rerun the check.');
    }
    return checkRegistration(route, paths);
  }
  const oldTarget = to !== defaultBranch && to.startsWith('repertoire/');
  const oldOpening = to === defaultBranch && from.startsWith('repertoire/');
  const newSource = /^(workshop|rehearsal)\//.test(from) || /^hotfix\/.*\//.test(from);
  if (oldTarget || oldOpening) {
    const oldRef = oldTarget ? to : from;
    const owner = paths.map(path => owningUnit(path)).find(Boolean);
    const correction = owner && collectorName.test(oldRef) ? routeCorrection(owner) : undefined;
    const folder = collectorFolder(oldRef, correction);
    const [collection, group] = folder.split('/');
    if (collection === 'plays' || Object.hasOwn(registry.tree.playmaking, group)) {
      reject('Old-form collectors cannot deliver registered units.',
        routeCorrection(owner ?? (unitLength(folder.split('/')) ? folder : null)));
    }
    if (newSource) {
      reject('Transitional collectors cannot accept new-form branches.', routeCorrection(folder));
    }
    const sync = oldTarget && syncRoute(route, paths, folder);
    if (sync) return sync;
    if (owner) reject('Old-form collectors cannot deliver registered units.', routeCorrection(owner));
  }
  if ((to.startsWith('rehearsal/') && to !== defaultBranch) || (to === defaultBranch && from.startsWith('rehearsal/'))) {
    return checkNewRoute(route, paths);
  }
  if (paths.some(isCommissionPath)) {
    reject('Only a commission route or its Closing Casting and Opening can change registrations.',
      'Create or withdraw the registration through its commission branch.');
  }
  const scope = scopeBetween(paths);
  const name = checkRoute(scope, route);
  if (name === 'Rigging' && paths.some(path => path === 'delivery/units.json' || path.startsWith('delivery/units.json/'))) {
    validateProposedRegistry(route.mergeFiles.get('delivery/units.json'));
  }
  if (scope) {
    const allowRepair = !unitLength(scope.folder.split('/')) && (name === 'Rehearsal' || name === 'Opening');
    checkPreservation(paths, route, scope.folder, allowRepair);
  }
  return name;
}

function advise(remote, ref, head) {
  if (!commit.test(head ?? '') || !ref?.startsWith('refs/heads/') || !remote) {
    reject('The pushed branch could not be identified.', 'Supply the remote name, branch ref, and commit SHA.');
  }
  let defaultBranch = fallbackDefaultBranch;
  const trackingPrefix = `refs/remotes/${remote}/`;
  try {
    const symbolic = git('symbolic-ref', '--quiet', `${trackingPrefix}HEAD`).trim();
    if (symbolic.startsWith(trackingPrefix)) defaultBranch = symbolic.slice(trackingPrefix.length);
  } catch (error) {
    if (error.status !== 1) throw error;
  }
  const defaultTip = git('rev-parse', `${trackingPrefix}${defaultBranch}`).trim();
  const base = git('merge-base', defaultTip, head).trim();
  const from = ref.slice('refs/heads/'.length);
  const route = { from, to: defaultBranch, baseSha: base, headSha: head, sameRepository: true, defaultBranch, remote };
  const trackedTip = branch => branch && git('for-each-ref', '--format=%(objectname) %(refname)', `${trackingPrefix}${branch}`)
    .split('\n').find(line => line.endsWith(` ${trackingPrefix}${branch}`))?.split(' ')[0];
  const judgeAdvice = (to, baseSha = trackedTip(to) ?? defaultTip) => {
    let merge = head;
    if (!isAncestor(baseSha, head)) {
      try {
        merge = execFileSync('git', ['merge-tree', '--write-tree', baseSha, head], {
          ...gitOptions, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
        }).trim();
      } catch {
        throw new Error('Sync the Rehearsal first, or upgrade git.');
      }
    }
    return judgeRoute({ ...route, to, baseSha, merge, baseFiles: filesAt(baseSha), mergeFiles: filesAt(merge) },
      changedPaths(baseSha, merge));
  };
  if (/^(rehearsal|repertoire|commission|rigging)\//.test(from)) {
    console.log(`Delivery guidance: ${from} → ${defaultBranch} (${judgeAdvice(defaultBranch)}).`);
    return;
  }
  if (from === defaultBranch) {
    reject('Casting requires a separate source branch.', 'Use a Workshop or Hotfix.');
  }
  const registrations = [...registrationsAt(filesAt(defaultTip)).values()];
  const live = registrations.filter(record => !record.spent && !record.withdrawn);
  const workshop = branchParts(from, 'workshop');
  if (workshop?.at(-1) === 'close') {
    const headFiles = filesAt(head);
    const record = live.find(record => addsMark(record, headFiles.get(record.path), 'spent'));
    if (!record) {
      reject('Closing Casting must change its own registration only.', 'Use the registered commission’s spent mark.');
    }
    const tip = trackedTip(record.rehearsal);
    if (!tip) reject('Closing Casting advice requires the registered Rehearsal tip.', 'Refresh remote-tracking Rehearsals.');
    console.log(`Delivery guidance: ${record.unit ?? record.manifest} → ${record.rehearsal} (${judgeAdvice(record.rehearsal, tip)}).`);
    return;
  }
  const [parent, incoming] = git('show', '-s', '--format=%P', head).trim().split(' ');
  if (incoming) {
    const sync = workshop?.at(-1).startsWith('sync-');
    const candidates = sync ? live.map(record => record.rehearsal) :
      git('for-each-ref', '--format=%(refname:strip=3)', `${trackingPrefix}repertoire/`).trim().split('\n').filter(Boolean);
    const targets = candidates.filter(target => trackedTip(target) === parent);
    if (sync && !targets.length && candidates.length === 1 && !trackedTip(candidates[0])) {
      targets.push(candidates[0]);
    }
    if (targets.length === 1) {
      const [to] = targets;
      console.log(`Delivery guidance: ${from} → ${to} (${judgeAdvice(to, parent)}).`);
      return;
    }
    if (sync) reject('Sync advice requires one registered target at its first parent.', 'Refresh remote-tracking Rehearsals or specify the target in the PR.');
  }
  const paths = changedPaths(base, head);
  const scope = scopeBetween(paths);
  if (!scope) {
    console.log(`Delivery guidance: Delivery infrastructure → ${defaultBranch} (${checkRoute(scope, route)}).`);
    return;
  }
  const { folder, pattern } = scope;
  if (!unitLength(folder.split('/'))) {
    const prefix = pattern.replace('<commission>', '');
    const collectors = git('for-each-ref', '--format=%(refname)', `${trackingPrefix}${prefix}`)
      .trim().split('\n').filter(Boolean).map(ref => ref.slice(trackingPrefix.length));
    const to = collectors[0] ?? `${prefix}commission`;
    const result = judgeAdvice(to);
    const known = collectors.length ? `Collectors: ${collectors.join(', ')}.` :
      `No collector exists yet: establish one at ${defaultBranch}'s tip.`;
    console.log(`Delivery guidance: ${folder} → ${pattern} (${result}). ${known}`);
    return;
  }
  const records = live.filter(record => record.unit === folder);
  if (records.length === 1 && /^(workshop|hotfix)\//.test(from)) {
    const [{ rehearsal }] = records;
    console.log(`Delivery guidance: ${folder} → ${rehearsal} (${judgeAdvice(rehearsal)}).`);
    return;
  }
  const next = records.length ? `Rehearsals: ${records.map(record => record.rehearsal).join(', ')}.` :
    'Register a commission on the default branch.';
  console.log(`Delivery guidance: ${folder} → workshop/<area>/<scope>/<change> into its registered Rehearsal. ${next}`);
}

let registry;
let reportedRegistration = false;
try {
  registry = loadRegistry();
  if (process.argv[2] === '--advise') {
    advise(...process.argv.slice(3));
  } else {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
    const route = check(event, process.env.GITHUB_SHA);
    if (!reportedRegistration) registrationInfo();
    console.log(`Delivery route passed: ${route}.`);
  }
} catch (error) {
  if (process.argv[2] === '--advise') {
    console.error(`Delivery guidance: ${error.message}`);
    if (error.code || error.status) console.error('Refresh the remote-tracking default branch and try again.');
  } else {
    if (!reportedRegistration) registrationInfo();
    console.error(`Delivery route refused: ${error.message}`);
    if (error.code || error.status) console.error('Restore the PR event or Git history and rerun the check.');
  }
  process.exitCode = 1;
}
