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
  if (!hasKeys(registry, ['collections', 'historicalEvidence']) || !hasKeys(tree, collections) ||
      !hasKeys(groups, playmakingGroups) ||
      collections.slice(0, -1).some(name => tree[name] !== (['performances', 'publications'].includes(name) ? 2 : 1)) ||
      playmakingGroups.some(name => groups[name] !== (name === 'architecture' ? 0 : 1))) {
    throw new Error('Invalid units registry collection tree.');
  }
  const evidence = registry.historicalEvidence;
  if (!Array.isArray(evidence) || !evidence.length || new Set(evidence).size !== evidence.length ||
      evidence.some(pattern => typeof pattern !== 'string' ||
        !/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)(?:(?:[a-z0-9]+(?:-[a-z0-9]+)*|\*)\/)*\*\*$/.test(pattern) ||
        !Object.hasOwn(tree, pattern.split('/')[0]))) {
    throw new Error('Invalid units registry historical evidence patterns.');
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
  if (legacy && collection === 'playmaking' && isSlug(group)) return 2;
  const node = registry.tree[collection];
  if (typeof node === 'object' && !Object.hasOwn(node, group)) return 0;
  const prefix = typeof node === 'object' ? 2 : 1;
  const depth = prefix === 2 ? node[group] : node;
  const length = prefix + depth;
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
    return `Use workshop/${folder}/<commission>/<topic> into rehearsal/${folder}/<commission>.`;
  }
  return `Use the repertoire/playmaking.${folder.split('/')[1]}/<commission> collector.`;
}

function newBranch(branch, isRepair) {
  const [kind, ...parts] = branch.split('/');
  const length = unitLength(parts);
  const extra = kind === 'workshop' ? 2 : 1;
  if (!length || parts.length !== length + extra || !parts.slice(length).every(isSlug)) {
    const suffix = { workshop: '/<commission>/<topic>', rehearsal: '/<commission>', hotfix: '/<topic>' };
    const legacyLength = unitLength(parts, true);
    if (!length && legacyLength && parts.length === legacyLength + extra && parts.slice(legacyLength).every(isSlug)) {
      const folder = parts.slice(0, legacyLength).join('/');
      reject(`${JSON.stringify(branch)} names the transitional unit ${folder}.`,
        isRepair?.(folder) ? digestRepair(folder) : routeCorrection(folder));
    }
    if (!length) reject(`${JSON.stringify(branch)} names an unknown unit.`, `Use ${kind}/<unit>${suffix[kind]}.`);
    const correction = `Use ${kind}/<unit>${suffix[kind]}.`;
    reject(`${JSON.stringify(branch)} is not a valid ${kind} branch.`, correction);
  }
  return { folder: parts.slice(0, length).join('/'), commission: parts[length], topic: parts.at(-1) };
}

function changedPaths(base, candidate) {
  // With rename detection off, a move contributes both the old and the new path.
  return gitPaths('diff', '--no-ext-diff', '--no-renames', '--ignore-submodules=none', '--name-only', '-z', base, candidate);
}

function scopeBetween(paths, legacy) {
  if (!paths.length) {
    reject('The proposed merge changes no files.', 'Close the empty PR or add a change for its route.');
  }

  const units = new Set();
  const delivery = [];
  for (const path of paths) {
    const unit = owningUnit(path, legacy);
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
      `Split delivery into a rigging/* PR and submit each Solution folder through its ${legacy ? 'repertoire' : 'Rehearsal'}.`);
  }
  if (units.size > 1) {
    reject(`This change touches multiple Solution folders (${[...units].join(', ')}).`, 'Split it into one PR per Solution folder.');
  }
  const [folder] = units;
  if (!folder) return null;

  const [family, name] = folder.split('/');
  const isPlay = family === 'plays';
  const key = isPlay ? name : `playmaking.${name}`;
  return { folder, name, isPlay, pattern: `repertoire/${key}/<commission>` };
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
  remote = 'origin' }, paths, folder, topic) {
  if (!folder || !sameRepository) return null;
  const parents = git('show', '-s', '--format=%P', headSha).trim().split(' ');
  if (parents.length !== 2 || parents[0] !== baseSha) return null;
  const incoming = parents[1];
  const mainRef = `refs/remotes/${remote}/${defaultBranch}`;
  let defaultTip;
  try {
    defaultTip = git('rev-parse', '--verify', '--quiet', `${mainRef}^{commit}`).trim();
  } catch {
    reject(`The ${defaultBranch} branch is not available to judge a Sync.`, `Rerun the check with the full history of ${defaultBranch}.`);
  }
  if (!isAncestor(incoming, defaultTip)) return null;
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
  const outside = changedPaths(incoming, headSha).find(path => !path.startsWith(`${folder}/`));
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
      if (from.startsWith('rigging/')) return 'Rigging';
      if (number === 1 && baseSha === foundingBase && from === 'setup/ground-zero') return 'Founding';
    }
    reject(`Delivery changes require a same-repository rigging/* PR into ${defaultBranch}.`,
      `Move the delivery changes onto a rigging/* branch and target ${defaultBranch}.`);
  }

  const { folder, name, isPlay, pattern } = scope;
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

function checkNewRoute(route, paths) {
  const { from, to, baseSha, defaultBranch, sameRepository } = route;
  const isRepair = folder => digestRepairs(paths, route, folder);
  let target;
  let name;
  if (to === defaultBranch && from.startsWith('rehearsal/') && sameRepository) {
    target = newBranch(from, isRepair);
    name = 'Opening';
  } else if (to.startsWith('rehearsal/') && to !== defaultBranch && from !== defaultBranch) {
    target = newBranch(to, isRepair);
    if (from.startsWith('workshop/')) {
      const source = newBranch(from, isRepair);
      if (source.folder === target.folder && source.commission === target.commission) {
        if (source.topic.startsWith('sync-')) {
          const sync = syncRoute(route, paths, target.folder, source.topic);
          if (sync) return sync;
          reject('The Workshop topic requires a valid Sync.', 'Merge an incoming default-branch commit into the Rehearsal tip.');
        }
        name = 'Casting';
      }
    } else if (from.startsWith('hotfix/') && newBranch(from, isRepair).folder === target.folder) {
      const files = git('ls-tree', '-r', '--name-only', '-z', baseSha, '--', `${target.folder}/`);
      if (!files) reject('Hotfix Casting requires an existing unit.', 'Use a Workshop branch for a new unit.');
      name = 'Hotfix Casting';
    }
  }
  if (!name) {
    const scope = scopeBetween(paths, true);
    reject('The branch names do not form a delivery route.',
      scope ? routeCorrection(scope.folder) : 'Target a matching Rehearsal for Casting or the default branch for Opening.');
  }
  if (scopeBetween(paths, false)?.folder !== target.folder) {
    reject(`The changed paths do not belong to ${target.folder}.`, 'Submit only changes owned by the branch unit.');
  }
  checkPreservation(paths, route, target.folder, name === 'Casting' || name === 'Opening');
  return name;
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
      'Use the collections and depths supported by the base checker. For a structural change, use two steps: land a compatible checker through Rigging first, then land the registry through Rigging.');
  }
  const missing = registry.evidencePatterns.find(pattern => !proposed.evidencePatterns.includes(pattern));
  if (missing !== undefined) {
    reject(`Invalid proposed delivery/units.json. It drops historical evidence pattern ${JSON.stringify(missing)}.`,
      'Keep every base pattern and add new patterns as needed.');
  }
}

function judgeRoute(route, paths) {
  const { defaultBranch } = route;
  const oldTarget = route.to !== defaultBranch && route.to.startsWith('repertoire/');
  const newSource = /^(workshop|rehearsal)\//.test(route.from);
  if (oldTarget && newSource) {
    const scope = scopeBetween(paths, true);
    reject('Transitional collectors cannot accept new-form branches.',
      scope ? routeCorrection(scope.folder) : 'Move Delivery changes through Rigging.');
  }
  if (newSource || (route.to !== defaultBranch && route.to.startsWith('rehearsal/'))) {
    return checkNewRoute(route, paths);
  }
  const oldOpening = route.to === defaultBranch && route.from.startsWith('repertoire/');
  const newPath = (oldTarget || oldOpening) && paths.find(path => {
    const [collection, group] = path.split('/');
    return Object.hasOwn(registry.tree, collection) && collection !== 'plays' &&
      (collection !== 'playmaking' || Object.hasOwn(registry.tree.playmaking, group));
  });
  const correction = newPath && routeCorrection(owningUnit(newPath));
  const sync = oldTarget && syncRoute(route, paths, collectorFolder(route.to, correction || undefined));
  if (sync) return sync;
  if (newPath) {
    const unit = owningUnit(newPath);
    reject(unit ? `Transitional collectors do not own ${JSON.stringify(newPath)}.` :
      `No unit owns ${JSON.stringify(newPath)}.`, correction);
  }
  const scope = scopeBetween(paths, true);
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
  const opening = /^(rehearsal|repertoire)\//.test(from);
  if (opening) {
    const name = judgeAdvice(defaultBranch, defaultTip);
    const folder = from.startsWith('rehearsal/') ? newBranch(from).folder : collectorFolder(from);
    console.log(`Delivery guidance: ${folder} → ${defaultBranch} (${name}).`);
    return;
  }
  const workshop = from.startsWith('workshop/') ? newBranch(from) : null;
  const target = workshop && `rehearsal/${workshop.folder}/${workshop.commission}`;
  const hasDigest = (sha, folder) => [...filesAt(sha).keys()].some(path => isUnitDigest(path, folder));
  const changesDigest = paths => paths.some(path => path.split('/').includes(digestName));
  const [parent, incoming] = git('show', '-s', '--format=%P', head).trim().split(' ');
  if (workshop?.topic.startsWith('sync-')) {
    console.log(`Delivery guidance: ${workshop.folder} → ${target} (${judgeAdvice(target, trackedTip(target) ?? parent)}).`);
    return;
  }
  if (workshop) {
    const tip = trackedTip(target) ?? defaultTip;
    if (hasDigest(tip, workshop.folder) || changesDigest(changedPaths(tip, head))) {
      console.log(`Delivery guidance: ${workshop.folder} → ${target} (${judgeAdvice(target, tip)}).`);
      return;
    }
  }
  if (!workshop && incoming && isAncestor(incoming, defaultTip)) {
    const collectors = git('for-each-ref', '--format=%(objectname) %(refname)', `${trackingPrefix}repertoire/`)
      .split('\n').filter(line => line.startsWith(`${parent} `))
      .map(line => line.slice(parent.length + 1 + trackingPrefix.length));
    if (collectors.length === 1) {
      const [to] = collectors;
      console.log(`Delivery guidance: ${collectorFolder(to)} → ${to} (${judgeAdvice(to, parent)}).`);
      return;
    }
  }
  const paths = changedPaths(base, head);
  const scope = scopeBetween(paths, true);
  if (!scope) {
    console.log(`Delivery guidance: Delivery infrastructure → ${defaultBranch} (${checkRoute(scope, route)}).`);
    return;
  }
  const { folder, isPlay, name } = scope;
  const transitional = !unitLength(folder.split('/'));
  const oldPrefix = scope.pattern.replace(/<commission>$/, '');
  const trackingCollectors = (prefix, validCommission = isSlug) => git('for-each-ref', '--format=%(refname)', `${trackingPrefix}${prefix}`)
    .split('\n').map(ref => ref.slice(trackingPrefix.length))
    .filter(branch => branch.startsWith(prefix) && validCommission(branch.slice(prefix.length)));
  // Old collector names can address only Plays and transitional Playmaking units.
  const collectors = isPlay || transitional ? trackingCollectors(oldPrefix, commission => slugName.test(commission)) : [];
  const digestChange = changesDigest(paths);
  const hotfix = from.startsWith('hotfix/') && from.split('/').length > 2 ? newBranch(from) : null;
  const hotfixTarget = hotfix && (trackingCollectors(`rehearsal/${folder}/`)[0] ?? `rehearsal/${folder}/commission`);
  if (hotfixTarget && (digestChange || hasDigest(trackedTip(hotfixTarget) ?? defaultTip, folder))) {
    const name = judgeAdvice(hotfixTarget);
    console.log(`Delivery guidance: ${folder} → ${hotfixTarget} (${name}).`);
    return;
  }
  if (transitional || collectors.length) {
    const to = collectors[0] ?? `${oldPrefix}commission`;
    if (digestChange || hasDigest(trackedTip(to) ?? defaultTip, folder)) judgeAdvice(to);
    else checkRoute(scope, { ...route, to });
    const known = collectors.length ? `Collectors: ${collectors.join(', ')}.` :
      `No collector exists yet: establish one at ${defaultBranch}'s tip.`;
    console.log(`Delivery guidance: ${folder} → ${scope.pattern} (Rehearsal). ${known}`);
    return;
  }
  if (from === defaultBranch || from.startsWith('rigging/')) {
    reject('Rehearsal requires a Workshop or hotfix branch.', `Use workshop/${folder}/<commission>/<topic> for a registered unit.`);
  }
  if (from.startsWith('hotfix/')) {
    if (from.split('/').length === 2 && !isPlay) {
      reject('Hotfix is reserved for existing Plays on transitional branches.', 'Use a Workshop for a registered unit.');
    }
    if (!git('ls-tree', '-r', '--name-only', '-z', base, '--', `${folder}/`)) {
      reject(`Hotfix requires ${name} to exist on its target.`, 'Use a Workshop branch for a new unit.');
    }
  }
  const prefix = `rehearsal/${folder}/`;
  const rehearsals = trackingCollectors(prefix);
  const known = rehearsals.length ? ` Rehearsals: ${rehearsals.join(', ')}.` : '';
  if (digestChange || hasDigest(trackedTip(rehearsals[0]) ?? defaultTip, folder)) {
    judgeAdvice(rehearsals[0] ?? `${prefix}commission`);
  }
  const next = known || ` Establish the Rehearsal at ${defaultBranch}'s tip.`;
  console.log(`Delivery guidance: workshop/${folder}/<commission>/<topic> → ${prefix}<commission> (Casting).${next}`);
}

let registry;
try {
  registry = loadRegistry();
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
    if (error.code || error.status) console.error('Refresh the remote-tracking default branch and try again.');
  } else {
    console.error(`Delivery route refused: ${error.message}`);
    if (error.code || error.status) console.error('Restore the PR event or Git history and rerun the check.');
  }
  process.exitCode = 1;
}
