import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { posix, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const slug = '[a-z0-9]+(?:-[a-z0-9]+)*';
const slugName = new RegExp(`^${slug}(?![\\s\\S])`);
const collections = ['patterns', 'plays', 'playhouses', 'productions', 'performances', 'publications', 'playmaking'];
// Playhouses were called houses. A registry names the collection one way or the other, never both.
const formerCollections = collections.map(name => name === 'playhouses' ? 'houses' : name);
// The standing Company is one unit of its own. A registry can hold it beside the seven collections.
const standingCompany = 'company';
const playmakingGroups = ['skills', 'foundations', 'evidence', 'architecture'];
const reserved = new Set([...collections, ...formerCollections, standingCompany, ...playmakingGroups]);
const commit = /^[a-f0-9]{40}$/;
const foundingBase = 'ef6e9fe384565961315c57052707cad3cad6e6ee';
const deliveryPath = /^(?:\.github|\.kaal|delivery)\/.+/s;
const kaalObservationPath = /^kaal\/observations\/[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const fallbackDefaultBranch = 'main';
const registeredRoute = 'Register through commission/<commission>, then use workshop/<area>/<scope>/<change> into its registered Rehearsal (rehearsal/<area>/<scope>).';
const gitOptions = { maxBuffer: 16 * 1024 * 1024 };
const pathDecoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const digestName = 'raw-sha256.txt';
const digestLimit = 1024 * 1024;
const digestRecord = /^(\\?)[a-fA-F0-9]{64} [ *]([^\r\n]+)(?![\s\S])/u;
const escapedDigestPath = /^(?:[^\\]|\\[\\nr])*(?![\s\S])/u;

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
  const { [standingCompany]: companyDepth, ...tree } = registry?.collections ?? {};
  const hasCompany = companyDepth !== undefined;
  const names = [collections, formerCollections].find(list => hasKeys(tree, list));
  const groups = tree?.playmaking;
  const opera = groups?.opera;
  const legacy = hasKeys(groups, playmakingGroups) &&
    playmakingGroups.every(name => groups[name] === (name === 'architecture' ? 0 : 1));
  const stepB = hasKeys(groups, ['opera']) && hasKeys(opera, ['skills', 'shared', 'company', 'evaluation']) &&
    ['skills', 'shared', 'evaluation'].every(name => opera[name] === 1) && opera.company === 0;
  if (!hasKeys(registry, ['collections', 'historicalEvidence']) || !names ||
      (!legacy && !stepB) || (hasCompany && (names !== collections || companyDepth !== 0)) ||
      names.slice(0, -1).some(name => tree[name] !== (['performances', 'publications'].includes(name) ? 2 : 1))) {
    throw new Error('Invalid units registry collection tree.');
  }
  const evidence = registry.historicalEvidence;
  // No pattern may be dropped, so a renamed collection keeps the patterns of its former name.
  const evidenceRoots = new Set(names === collections ? [...names, ...formerCollections] : names);
  if (hasCompany) evidenceRoots.add(standingCompany);
  if (!Array.isArray(evidence) || !evidence.length || new Set(evidence).size !== evidence.length ||
      evidence.some(pattern => typeof pattern !== 'string' ||
        !/^(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)(?:(?:[a-z0-9]+(?:-[a-z0-9]+)*|\*)\/)*\*\*(?![\s\S])/.test(pattern) ||
        !evidenceRoots.has(pattern.split('/')[0]))) {
    throw new Error('Invalid units registry historical evidence patterns.');
  }
  if (names === collections && !evidence.includes('playhouses/*/commissions/*/authorizations/**')) {
    throw new Error('Invalid units registry: playhouses needs the evidence pattern of its authorizations.');
  }
  if (hasCompany && !evidence.includes('company/commissions/*/authorizations/**')) {
    throw new Error('Invalid units registry: company needs the evidence pattern of its authorizations.');
  }
  if (stepB && ['material', 'foundations', 'architecture'].some(folder =>
    !evidence.includes(`playmaking/opera/${folder}/**`))) {
    throw new Error('The OPERA registry requires the three additional historical evidence patterns.');
  }
  return {
    tree: registry.collections,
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

function unitLength(parts) {
  if (!Object.hasOwn(registry.tree, parts[0])) return 0;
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

function owningUnit(path) {
  const parts = path.split('/');
  const length = unitLength(parts);
  return length && parts.length > length ? parts.slice(0, length).join('/') : null;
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

// A door is the README.md for people or the AGENTS.md for agents, in the root of a collection or of one of its units.
// It holds no artistic material. A unit may carry its doors through its own route, and Rigging may change doors alone.
// company/ is a unit without a collection, and its README.md is the overview of the Company, not a door.
function doorOf(path) {
  const parts = path.split('/');
  const depth = Object.hasOwn(registry.tree, parts[0]) ? registry.tree[parts[0]] : 0;
  if (!Number.isInteger(depth) || depth < 1 || !['README.md', 'AGENTS.md'].includes(parts.at(-1))) return null;
  if (parts.length === 2) return { collection: parts[0] };
  return parts.length === depth + 2 && owningUnit(path) ? { unit: owningUnit(path) } : null;
}

function scopeBetween(paths) {
  if (!paths.length) {
    reject('The proposed merge changes no files.', 'Close the empty PR or add a change for its route.');
  }

  const units = new Set();
  const delivery = [];
  const onlyDoors = paths.every(path => doorOf(path) || !owningUnit(path));
  for (const path of paths) {
    const unit = owningUnit(path);
    if (onlyDoors && doorOf(path)) {
      delivery.push(path);
    } else if (unit) {
      units.add(unit);
    } else if (path === 'README.md' || path === 'LICENSE.md' || path === 'kaal/README.md' ||
      path === 'AGENTS.md' ||
      deliveryPath.test(path) || kaalObservationPath.test(path)) {
      delivery.push(path);
    } else {
      reject(`No delivery route owns ${JSON.stringify(path)}.`, `The path belongs to no unit. Land a registry change first to establish a new unit. ${registeredRoute}`);
    }
  }
  if (delivery.length && units.size) {
    reject(`Delivery path ${JSON.stringify(delivery[0])} is combined with Solution scope (${[...units].join(', ')}).`,
      'Split delivery into a rigging/* PR and submit each Solution folder through its registered Rehearsal.');
  }
  if (units.size > 1) {
    reject(`This change touches multiple Solution folders (${[...units].join(', ')}).`, 'Split it into one PR per Solution folder.');
  }
  const [folder] = units;
  return folder;
}

function refuseOldCollector(branch) {
  if (branch.startsWith('repertoire/')) {
    reject(`Old-form collectors are retired: ${JSON.stringify(branch)}.`, registeredRoute);
  }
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
  const owner = owningUnit(path);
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
    if (inUnit) records.push({ path, resolved, sha256: line.slice(record[1].length, record[1].length + 64) });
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
      reject(`Repair of ${JSON.stringify(digest)} drops ${JSON.stringify(path)}.`,
        'Use a Casting and its Opening for a standalone digest repair that preserves existing protections.');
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
function syncRoute({ to, baseSha, headSha, merge, sameRepository, defaultBranch, baseFiles, mergeFiles,
  defaultTip }, paths, folder, topic, spentPath, manifest) {
  if (!sameRepository) return null;
  const parents = git('show', '-s', '--format=%P', headSha).trim().split(' ');
  if (parents.length !== 2 || parents[0] !== baseSha) return null;
  const incoming = parents[1];
  if (incoming !== defaultTip) return null;
  if (topic !== `sync-${incoming.slice(0, 7)}`) {
    reject('The Sync topic does not match the incoming commit.', `Use sync-${incoming.slice(0, 7)} as the topic.`);
  }
  if (isAncestor(incoming, baseSha)) {
    reject(`${to} already contains ${defaultBranch} commit ${incoming.slice(0, 7)}.`,
      `A Sync brings newer ${defaultBranch} history into the Rehearsal. Merge the current ${defaultBranch} tip instead.`);
  }
  const outside = changedPaths(incoming, headSha).find(path => path !== spentPath &&
    !(manifest ? manifest.paths.has(path) : path.startsWith(`${folder}/`)));
  if (outside) {
    reject(`This Sync changes ${JSON.stringify(outside)} outside ${folder}/ relative to ${defaultBranch}.`,
      `Take ${defaultBranch}'s content unchanged outside ${folder}/ and resolve conflicts only inside the folder.`);
  }
  if (changedPaths(headSha, merge).length) {
    reject('The proposed Sync merge differs from its Workshop head.', 'Regenerate the test merge from the current branches.');
  }
  if (manifest) return 'Sync';
  checkCaseCollisions(paths.filter(path => path.startsWith(`${folder}/`)), merge);
  const incomingFiles = filesAt(incoming);
  checkSyncPreservation(folder, baseFiles, incomingFiles, mergeFiles);
  return 'Sync';
}

function checkRoute(folder, { from, to, baseSha, sameRepository, number, defaultBranch }) {
  if (folder) {
    reject(`Opening for ${folder} requires a same-repository registered Rehearsal.`, registeredRoute);
  }
  if (sameRepository && to === defaultBranch) {
    if (from.startsWith('rigging/')) {
      requireBranch(from, 'rigging');
      return 'Rigging';
    }
    if (number === 1 && baseSha === foundingBase && from === 'setup/ground-zero') return 'Founding';
  }
  reject(`Delivery changes require a same-repository rigging/* PR into ${defaultBranch}.`,
    `Move the delivery changes onto a rigging/* branch and target ${defaultBranch}. ${registeredRoute}`);
}

// The Communication Queue of the Company: company/post/<seat>/<year>-<month>/<day>-<sender>-<number>.md, one letter each.
// A letter waits on the branch queue/communication, where its sender pushes it as a plain commit. One pull request takes the
// queue as it is to the default branch, and nothing else goes with it. Two queues land so. The third, queue/engagement, says
// which agent takes which role and never lands in content. Every other name that begins with queue/ is refused on every
// route, and the ruleset queue-names refuses to create it.
export const postQueue = 'queue/communication';
export const itemQueue = 'queue/commission';
export const engagementQueue = 'queue/engagement';
const engagementRoute = `Engagements stay on ${engagementQueue}, pushed directly, one file for each role. They never land in content, and no content names them.`;
const isEngagementPath = path => /^(?:company|playhouses\/[^/]+)\/engagements(?:\/|(?![\s\S]))/i.test(path);
const queueName = /^queue(?:\/|(?![\s\S]))/i;
const postDirectory = 'company/post';
export const seats = {
  intendant: 'Intendant', impresario: 'Impresario', critic: 'Critic',
  'preview-panel': 'Preview Panel', 'scene-shop': 'Scene Shop', 'tech-table': 'Tech Table',
  postmaster: 'Postmaster', 'writing-wing': 'Writing Wing', 'stage-manager': 'Stage Manager', 'fly-floor': 'Fly Floor',
  dramaturg: 'Dramaturg',
};
// A correspondent is a voice from outside the Company: a mailbox, letters, and a place in a meeting she is invited to.
// She carries no work, so she commissions nothing, holds no engagement, and neither opens, closes nor decides a meeting.
export const correspondents = { colombina: 'Colombina' };
/** Everybody the post and the meetings know by name: the seats and the correspondents. */
export const voices = { ...seats, ...correspondents };
const seatSlugs = Object.keys(voices).join('|');
/** Whom a letter may be for: every voice, and the Owner, who is asked by letter and answers through a seat that writes it down. */
export const addressees = { ...voices, owner: 'Owner' };
const addresseeSlugs = Object.keys(addressees).join('|');
const letterName = `(${addresseeSlugs})/(\\d{4}-\\d{2})/(\\d{2})-(${seatSlugs})-([1-9]\\d*)`;
const letterPath = new RegExp(`^${postDirectory}/${letterName}\\.md(?![\\s\\S])`);
const letterLimit = 16 * 1024;
// A meeting file grows round by round, one entry for each step, so it may be larger than a letter.
const meetingLimit = 64 * 1024;
const postRoute = `Letters travel alone, from ${postQueue} to the default branch, as new files under ${postDirectory}/<seat>/.`;

function isPostPath(path) {
  const lower = path.toLowerCase();
  return lower === postDirectory || lower.startsWith(`${postDirectory}/`);
}

const isDay = day => !Number.isNaN(Date.parse(`${day}T00:00:00Z`)) && new Date(`${day}T00:00:00Z`).toISOString().startsWith(day);

/** Splits the path of a letter into its name, seat, sender, day and number. Returns null for any other path. */
export function letterAt(path) {
  const [, seat, month, date, sender, number] = letterPath.exec(path) ?? [];
  if (!seat || !isDay(`${month}-${date}`)) return null;
  return { path, name: path.slice(postDirectory.length + 1, -3), seat, sender, day: `${month}-${date}`, number: Number(number) };
}

/** Reads the lines a script needs: the opening line, and under it the letters this one answers, replaces or settles. */
export function readLetter(text) {
  const [first, ...rest] = text.split('\n');
  const [, sender, action] = /^Position: ([^,|]+), [^|]*[^|\s] \| [^|]*[^|\s] \| (for [^|]*[^|\s])$/.exec(first) ?? [];
  const asks = /^for (?:the )?([^:]+): \S/.exec(action ?? '')?.[1];
  const refers = [];
  let stray;
  let body = false;
  for (const line of rest) {
    const [, kind, name] = /^(Answers|Replaces|Settles): (\S+)$/.exec(line) ?? [];
    if (kind && !body) refers.push({ kind, name });
    else if (line.trim()) {
      body = true;
      // A line that looks like one of these and isn't read would leave the other letter open without a word.
      if (/^\W*(?:answers|replaces|settles)\W*:/i.test(line)) stray ??= line;
    }
  }
  return { sender, asks, news: action === 'for the record', refers, stray };
}

// A pull request may name a letter. No letter names a pull request, an issue, a branch, a commit or a file of the
// repository. This catches habits and slips. Whoever wants to get around it in plain words will manage.
const repositoryLink = /kai-hacks-ai\/khai-plays/iu;
const pullRequest = /#\d{3,5}(?!\w)|\bGH-\d+\b|\bPRs?\s*#?\d+\b|\bpull[ -]requests?\s+#?\d+\b|\bpulls?\/\d+/iu;
const wrongWay = [
  [repositoryLink, 'a link into this repository'],
  [pullRequest, 'a pull request or an issue'],
  [/\bissues?\s+#\d+\b|\b(?:issues|discussions|actions\/runs)\/\d+/iu, 'an issue or a run'],
  [/\b(?=[\da-f]*\d)(?=[\da-f]*[a-f])[\da-f]{7,40}\b/iu, 'a commit'],
  [/(?<![\w./-])(?:(?:refs\/heads|origin|claude)\/\S|(?:rehearsal|hotfix|rigging|commission)\/\w|workshop\/[\w-]+\/\w|queue\/(?:communication|commission)\b)/iu, 'a branch'],
  [/(?<![\w.-])(?:\.github|\.kaal|delivery|kaal|company|patterns|plays|playhouses|productions|performances|publications|playmaking)\/(?:[\w.-]+\/)*[\w-]+\.[a-z][a-z\d]*\b/iu, 'a file of the repository'],
  [/(?<![\w./-])[\w-]+(?:\.[\w-]+)*\.(?:md|mjs|cjs|(?<!\bnode\.)js|ts|py|sh|json|ya?ml|ps1|patch|sha256)\b/iu, 'a file'],
];
const abroad = /\bhttps?:\/\/[^\s<>()\]]+/giu;
const uuid = /\b[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\b/giu;

/** Undoes percent signs and character numbers, which show a reader one thing and a search another. */
function plain(text) {
  // Each round makes the text shorter, so this comes to an end.
  for (;;) {
    const next = text
      .replace(/&#(?:x([\da-f]{1,6})|(\d{1,7}));/giu, (all, hex, decimal) => {
        const point = hex ? parseInt(hex, 16) : Number(decimal);
        return point <= 0x10ffff ? String.fromCodePoint(point) : all;
      })
      .replace(/(?:%[\da-f]{2})+/giu, all => {
        try { return decodeURIComponent(all); } catch { return all; }
      });
    if (next === text) return text;
    text = next;
  }
}

function isCommit(digits) {
  try {
    return Boolean(trackingCommit(digits));
  } catch {
    return false;
  }
}

/** The text without links to elsewhere. What they contain is no reference to this repository. */
const ownWords = text => text.replace(abroad, link => repositoryLink.test(plain(link)) ? link : ' ');

function wrongReference(text) {
  const own = ownWords(text);
  const prose = plain(own).replace(uuid, ' ');
  for (const [pattern, what] of wrongWay) {
    const found = pattern.exec(prose)?.[0];
    if (found) return `It names ${what}: ${JSON.stringify(found)}.`;
  }
  // Digits alone are a number, unless a commit of this repository begins with them.
  const commit = prose.match(/(?<![\w.,-])\d{7,40}(?![\w]|[.,-]\d)/gu)?.find(isCommit);
  if (commit) return `It names a commit: ${JSON.stringify(commit)}.`;
  for (const [, inline, defined] of own.matchAll(/\]\(\s*<?([^\s)>]*)|^ {0,3}\[[^\]]+\]:\s*<?([^\s>]+)/gmu)) {
    const target = inline ?? defined;
    if (target && !target.startsWith('#')) return `It links to ${JSON.stringify(target)}, which is neither a web page elsewhere nor a place in the letter.`;
  }
  return undefined;
}

/** Decodes a letter or a record. Returns its text, or says why it is no plain text. */
function readPlain(bytes, limit = letterLimit) {
  const problem = text => ({ problem: text });
  if (bytes.length > limit) return problem(`It is larger than ${limit} bytes.`);
  let text;
  try {
    text = pathDecoder.decode(bytes);
  } catch {
    return problem('It is not UTF-8 text.');
  }
  if (text.includes('\r')) return problem('It has Windows line ends. Save it with simple ones.');
  if (/[^\P{Cc}\n\t]|[\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/u.test(text)) return problem('It holds hidden characters.');
  if (!text.endsWith('\n')) return problem('Its last line has no end.');
  return { text };
}

/** Says what is wrong with one letter, or returns undefined. `known` tells whether a letter of this path exists. */
export function letterProblem(path, bytes, known) {
  const letter = letterAt(path);
  if (!letter) return `Its path isn't ${postDirectory}/<seat>/<year>-<month>/<day>-<sender>-<number>.md with seats and a day that exist.`;
  const { text, problem } = readPlain(bytes);
  if (problem) return problem;
  const { sender, asks, news, refers, stray } = readLetter(text);
  if (!sender || (!asks && !news)) {
    return 'Its first line isn\'t "Position: <sender>, <what> | <result> | for <seat>: <next action>", or "for the record" at the end.';
  }
  if (sender !== voices[letter.sender]) return `Its first line names ${JSON.stringify(sender)}, its path ${JSON.stringify(voices[letter.sender])}.`;
  if (asks && asks !== addressees[letter.seat]) return `Its first line is for ${JSON.stringify(asks)}, its folder belongs to ${JSON.stringify(addressees[letter.seat])}.`;
  if (stray) return `${JSON.stringify(stray)} is not read there. "Answers: <letter>", "Replaces: <letter>" and "Settles: <letter>" stand under the first line, each on a line of its own.`;
  for (const { kind, name } of refers) {
    const target = letterAt(`${postDirectory}/${name}.md`);
    if (!target || name === letter.name || !known(target.path)) return `${kind}: there is no letter ${JSON.stringify(name)}.`;
    if (kind === 'Replaces' && target.sender !== letter.sender) return `Only its sender can replace ${name}.`;
    // Settling says that a letter of one's own needs no answer any more. It changes nothing in the old letter, and is said to
    // the seat that was asked.
    if (kind === 'Settles' && target.sender !== letter.sender) return `Only its sender can settle ${name}.`;
    if (kind === 'Settles' && target.seat !== letter.seat) return `${name} went to another seat: a letter settles only a letter to the same seat.`;
    // A question for the Owner is answered by whichever seat heard the Owner's answer and writes it down.
    const forTheOwner = kind === 'Answers' && target.seat === 'owner';
    if (!forTheOwner && target.sender !== letter.sender && target.seat !== letter.sender) return `${name} was neither written by ${sender} nor sent to ${sender}.`;
  }
  return wrongReference(text);
}

// The Commission Queue: delivery/items/<house>/<number>/<record>.md. Record 1 says what is wanted. Each later record says
// in its first line what has happened since. Nothing is edited, so where an item stands is worked out from its records.
// They wait on the branch queue/commission and travel from there, as letters do from theirs.
export const itemDirectory = 'delivery/items';
export const itemHouses = ['company'];
const itemPath = new RegExp(`^${itemDirectory}/((?:${itemHouses.join('|')})/[1-9]\\d*)/([1-9]\\d*)\\.md(?![\\s\\S])`);
const itemRoute = `Records of commissions travel alone, from ${itemQueue} to the default branch, as new files under ${itemDirectory}/<house>/<number>/.`;
// What may follow what, and who may say it: the seat that commissioned, the one that holds the item, or any seat.
// A commission written to a seat is that seat's to claim, until it gives it back.
const itemSteps = {
  commissioned: { after: [undefined], by: 'any' },
  claimed: { after: ['commissioned', 'released'], by: 'any' },
  released: { after: ['claimed', 'returned'], by: 'holder' },
  delivered: { after: ['claimed', 'returned'], by: 'holder' },
  returned: { after: ['delivered'], by: 'commissioner' },
  closed: { after: ['delivered'], by: 'commissioner' },
  withdrawn: { after: ['commissioned', 'claimed', 'released', 'delivered', 'returned'], by: 'commissioner' },
};

function isItemPath(path) {
  const lower = path.toLowerCase();
  return lower === itemDirectory || lower.startsWith(`${itemDirectory}/`);
}

/** Splits the path of a record into its item and its number. Returns null for any other path. */
export function recordAt(path) {
  const [, item, number] = itemPath.exec(path) ?? [];
  return item ? { path, item, number: Number(number) } : null;
}

/**
 * Reads the records of one item in their order, each `{ number, bytes }`, and works out where it stands.
 * `known` tells whether another item exists. A record that doesn't fit is named in `problem`.
 */
export function itemStanding(item, records, known) {
  const standing = { item, state: undefined, commissioner: undefined, asked: undefined, holder: undefined, partOf: undefined, lines: [] };
  const wrong = (number, text) => ({ ...standing, problem: { number, text } });
  for (const [index, { number, bytes }] of records.toSorted((a, b) => a.number - b.number).entries()) {
    if (number !== index + 1) return wrong(number, `Record ${index + 1} is missing before it.`);
    const { text, problem } = readPlain(bytes);
    if (problem) return wrong(number, problem);
    // A record may name a commit. A pull request names the item, and never the other way round.
    const pull = pullRequest.exec(plain(ownWords(text)))?.[0];
    if (pull) return wrong(number, `It names a pull request or an issue by its number: ${JSON.stringify(pull)}. Name the commit, or the item.`);
    const first = text.split('\n', 1)[0];
    const { sender, asks, news } = readLetter(text);
    const step = /^Position: [^,|]+, ([a-z]+) \| /.exec(first)?.[1];
    if (!sender || (!asks && !news) || !Object.hasOwn(itemSteps, step ?? '')) {
      return wrong(number, `Its first line isn't "Position: <seat>, <step> | <what> | for <seat>: <next action>", or "for the record" at the end, with one of these steps: ${Object.keys(itemSteps).join(', ')}.`);
    }
    if (!Object.values(seats).includes(sender)) return wrong(number, `There is no seat ${JSON.stringify(sender)}.`);
    if (asks && !Object.values(seats).includes(asks)) return wrong(number, `There is no seat ${JSON.stringify(asks)}.`);
    const { after, by } = itemSteps[step];
    if (!after.includes(standing.state)) return wrong(number, `${JSON.stringify(step)} can't follow ${standing.state ? JSON.stringify(standing.state) : 'nothing. An item begins with "commissioned"'}.`);
    if (by !== 'any' && sender !== standing[by]) return wrong(number, `Only ${standing[by]} can say ${JSON.stringify(step)} here.`);
    if (step === 'claimed' && standing.asked && sender !== standing.asked) return wrong(number, `This commission is written to ${standing.asked}. Others can claim it once ${standing.asked} has released it.`);
    const partOf = [...text.matchAll(/^Part of: (.*)$/gm)].map(match => match[1]);
    if (partOf.length && (number > 1 || partOf.length > 1 || partOf[0] === item || !known(partOf[0]))) {
      return wrong(number, '"Part of: <item>" names one other item that exists, and stands in the first record only.');
    }
    if (step === 'commissioned') Object.assign(standing, { commissioner: sender, asked: asks, partOf: partOf[0] });
    if (step === 'claimed') standing.holder = sender;
    if (step === 'released') Object.assign(standing, { asked: undefined, holder: undefined });
    standing.state = step;
    standing.lines.push(first);
  }
  return standing;
}

/** What both queues ask of their pull request: it brings new plain files of one kind and nothing else. Returns their contents. */
function openQueue(route, paths, { queue, one, own, way, correction }) {
  const { to, baseSha, sameRepository, defaultBranch, baseFiles, mergeFiles } = route;
  if (!sameRepository || to !== defaultBranch) reject(`${queue} goes to the default branch of this repository only.`, `Target ${defaultBranch}.`);
  if (baseSha !== requiredDefaultTip(route)) reject('A queue requires the current default tip.', `Merge ${defaultBranch} into ${queue} by a plain push and rerun the check.`);
  if (!paths.length) reject(`There is no new ${one} on ${queue}.`, 'Close the pull request. The queue stays.');
  const foreign = paths.find(path => !own(path));
  if (foreign) reject(`${JSON.stringify(foreign)} is no ${one}.`, `${way} Put the file back as it is on ${defaultBranch}, with a plain commit on ${queue}.`);
  const lost = paths.find(path => baseFiles.has(path));
  if (lost) reject(`The ${one} ${JSON.stringify(lost)} was changed, moved or removed.`, `${correction} Put this one back with a plain commit on ${queue}.`);
  return new Map(paths.map(path => {
    const entry = mergeFiles.get(path);
    if (!/^100644 blob /.test(entry ?? '')) reject(`The ${one} ${JSON.stringify(path)} is not a plain file.`, way);
    return [path, blob(oid(entry))];
  }));
}

function checkPost(route, paths) {
  const letters = openQueue(route, paths, { queue: postQueue, one: 'letter', own: isPostPath, way: postRoute,
    correction: 'A letter that has arrived stays as it is. Write a new one with "Replaces:".' });
  const fresh = new Map();
  for (const [path, text] of letters) {
    const problem = letterProblem(path, text, other => route.mergeFiles.has(other));
    if (problem) reject(`The letter ${JSON.stringify(path)} can't be delivered. ${problem}`, `Its sender repairs it with a plain commit on ${postQueue}, or anybody takes it out there and tells the sender.`);
    fresh.set(letterAt(path).name, readLetter(text.toString()).refers);
  }
  // References point backwards only. A letter that has arrived can't know a new one, so only new letters could point in a circle.
  for (let before = Infinity; fresh.size && fresh.size < before;) {
    before = fresh.size;
    for (const [name, refers] of fresh) if (!refers.some(refer => fresh.has(refer.name))) fresh.delete(name);
  }
  if (fresh.size) reject(`These letters refer to each other in a circle: ${[...fresh.keys()].join(', ')}.`, 'An answer names the earlier letter. The earlier letter stays as it is.');
  return 'Post';
}

// A seat in a cloud session may push only to a branch of its own, and each session has another one. It sends by pull
// request into the letter queue or the engagement queue, from any branch of this repository, and the pull request lands
// by itself when this check passes (.github/workflows/sending.yml). The rules are those of a direct push. Nothing else gets
// in, and one pull request speaks for one seat.
const sendingRoute = `A seat that can push only to a branch of its own sends by pull request: new letters into ${postQueue}, or new lines at the end of files in ${engagementQueue}, from one seat, and nothing else.`;

function checkSent(route, paths) {
  const { to, sameRepository, baseFiles, mergeFiles } = route;
  if (!sameRepository) reject(`Only a branch of this repository sends into ${to}.`, sendingRoute);
  if (!paths.length) reject(`There is nothing new for ${to}.`, 'Close the pull request.');
  const own = to === postQueue ? isPostPath : isEngagementPath;
  const foreign = paths.find(path => !own(path));
  if (foreign) reject(`${JSON.stringify(foreign)} is no ${to === postQueue ? 'letter' : 'engagement'}, and nothing else gets into ${to}.`, sendingRoute);
  const bytes = path => {
    const entry = mergeFiles.get(path);
    if (!/^100644 blob /.test(entry ?? '')) reject(`${JSON.stringify(path)} is not a plain file.`, sendingRoute);
    return blob(oid(entry));
  };
  if (to === postQueue) {
    const changed = paths.find(path => baseFiles.has(path));
    if (changed) reject(`The letter ${JSON.stringify(changed)} is already in ${postQueue}, and a pull request only brings new ones.`, 'A letter that was sent stays as it is. Write a new one with "Replaces:".');
    const senders = new Set();
    const fresh = new Map();
    for (const path of paths) {
      const text = bytes(path);
      const problem = letterProblem(path, text, other => mergeFiles.has(other));
      if (problem) reject(`The letter ${JSON.stringify(path)} can't be sent. ${problem}`, 'Repair it on your branch and push again.');
      senders.add(letterAt(path).sender);
      fresh.set(letterAt(path).name, readLetter(text.toString()).refers);
    }
    if (senders.size > 1) reject(`One pull request sends for one seat, and these letters are from ${[...senders].join(' and ')}.`, 'Send each seat\'s letters in a pull request of their own.');
    for (let before = Infinity; fresh.size && fresh.size < before;) {
      before = fresh.size;
      for (const [name, refers] of fresh) if (!refers.some(refer => fresh.has(refer.name))) fresh.delete(name);
    }
    if (fresh.size) reject(`These letters refer to each other in a circle: ${[...fresh.keys()].join(', ')}.`, 'An answer names the earlier letter.');
    return 'Sending';
  }
  const rules = createRequire(import.meta.url)('./queue/engagements.ts');
  const { Refused } = createRequire(import.meta.url)('./queue/envelope.ts');
  const pages = filesAt(requiredDefaultTip(route));
  const known = ({ scope, role }) => scope === 'company' ? Object.hasOwn(seats, role) || pages.has(`company/${role}.md`) : true;
  const writers = new Set();
  const ids = new Map();
  try {
    for (const [path] of mergeFiles) {
      if (!isEngagementPath(path) || paths.includes(path)) continue;
      for (const { id } of rules.readFile(path, blob(oid(mergeFiles.get(path))))) ids.set(id, path);
    }
    for (const path of paths) {
      const now = bytes(path);
      const lines = rules.expectFile(path, now, known);
      const was = baseFiles.has(path) ? blob(oid(baseFiles.get(path))) : undefined;
      if (was) rules.expectGrowth(path, was, now);
      const before = new Set(was ? rules.readFile(path, was).map(({ id }) => id) : []);
      for (const line of lines) {
        const elsewhere = ids.get(line.id);
        if (elsewhere && elsewhere !== path) throw new Refused(`Line ${line.number}: the identity ${line.id} stands already in ${elsewhere}.`, path);
        ids.set(line.id, path);
        if (!before.has(line.id)) writers.add(line.by);
      }
    }
  } catch (error) {
    if (error?.constructor?.name !== 'Refused') throw error;
    reject(`${JSON.stringify(error.path)} can't be sent. ${error.message}`, `Put it right on your branch. \`node delivery/engagements.ts check <file>\` says the same before the push.`);
  }
  if (writers.size > 1) reject(`One pull request writes for one seat, and these lines are by ${[...writers].join(' and ')}.`, 'Send each seat\'s lines in a pull request of their own.');
  return 'Sending';
}

function checkItems(route, paths) {
  const records = openQueue(route, paths, { queue: itemQueue, one: 'record', own: isItemPath, way: itemRoute,
    correction: 'A record that has arrived stays as it is. What happens next is the next record.' });
  const refuse = (path, problem) => reject(`The record ${JSON.stringify(path)} can't be delivered. ${problem}`, `Its sender repairs it with a plain commit on ${itemQueue}, or anybody takes it out there, with those after it, and tells the sender.`);
  const items = new Map();
  for (const path of records.keys()) if (!recordAt(path)) refuse(path, `Its path isn't ${itemDirectory}/<house>/<number>/<record>.md with a house that has a queue.`);
  for (const [path, entry] of route.mergeFiles) {
    const record = recordAt(path);
    if (record) items.set(record.item, [...items.get(record.item) ?? [], { number: record.number, bytes: records.get(path) ?? blob(oid(entry)) }]);
  }
  const parents = new Map();
  for (const [item, list] of items) {
    const { problem, partOf } = itemStanding(item, list, other => items.has(other));
    if (problem) refuse(`${itemDirectory}/${item}/${problem.number}.md`, problem.text);
    parents.set(item, partOf);
  }
  for (const item of parents.keys()) {
    const seen = new Set();
    for (let one = item; one; one = parents.get(one)) {
      if (seen.has(one)) refuse(`${itemDirectory}/${one}/1.md`, 'It is part of itself, by way of another item.');
      seen.add(one);
    }
  }
  return 'Items';
}

// The meetings of the Company: company/meetings/<name>/, one folder each. A meeting is opened on its own branch
// meeting/<name>, where each Position that takes part adds a file of its own. Whoever opened it closes it with the
// conclusion, and one pull request takes the whole folder to the default branch. That arrival is the minutes.
const meetingDirectory = 'company/meetings';
const meetingBranch = /^meeting\/([a-z\d]+(?:-[a-z\d]+)*)(?![\s\S])/;
const meetingRoute = `A meeting travels alone, from meeting/<name> to the default branch, as new files under ${meetingDirectory}/<name>/.`;

function isMeetingPath(path) {
  const lower = path.toLowerCase();
  return lower === meetingDirectory || lower.startsWith(`${meetingDirectory}/`);
}

/** Reads the lines between the two `---` at the top: `name: word`, `name: "words"` or `name: [word, word]`. */
export function readFields(text) {
  const [head, ...rest] = text.split('\n---\n');
  if (!head.startsWith('---\n') || !rest.length) return { problem: 'It doesn\'t begin with its fields between two lines "---".' };
  const fields = {};
  for (const line of head.slice(4).split('\n')) {
    const [, name, value] = /^([a-z]+): (.+)$/.exec(line) ?? [];
    if (!name) return { problem: `The line ${JSON.stringify(line)} isn't "name: value".` };
    if (Object.hasOwn(fields, name)) return { problem: `The field ${JSON.stringify(name)} stands twice.` };
    const list = /^\[([a-z\d-]+(?:, [a-z\d-]+)*)\]$/.exec(value)?.[1];
    const quoted = /^"([^"\\]+)"$/.exec(value)?.[1];
    if (!list && !quoted && !/^[a-z\d-]+$/.test(value)) return { problem: `The value of ${JSON.stringify(name)} is neither a word, nor "words" in quotes, nor [a, list].` };
    fields[name] = list ? list.split(', ') : quoted ?? value;
  }
  return { fields, body: rest.join('\n---\n') };
}

const meetingFields = {
  question: ['from', 'with', 'subject', 'decides', 'closes'],
  contribution: ['from'],
  conclusion: ['from'],
  apart: ['from'],
};

/** Says what is wrong with the files of one meeting, `{ path, problem }`, or returns undefined. */
export function meetingProblem(name, files) {
  const at = file => `${meetingDirectory}/${name}/${file}`;
  const read = new Map();
  for (const [path, bytes] of files) {
    const file = path.slice(at('').length);
    const [, apart, seat] = /^(?:(apart)-)?([a-z]+(?:-[a-z]+)*)\.md$/.exec(file) ?? [];
    const kind = file === 'question.md' ? 'question' : file === 'conclusion.md' ? 'conclusion' : apart ? 'apart' : seat && Object.hasOwn(voices, seat) ? 'contribution' : undefined;
    if (!path.startsWith(at('')) || !kind) return { path, problem: `It isn't question.md, conclusion.md, <seat>.md or apart-<seat>.md in ${at('')}.` };
    const { text, problem } = readPlain(bytes, meetingLimit);
    if (problem) return { path, problem };
    const { fields, body, problem: wrong } = readFields(text);
    if (wrong) return { path, problem: wrong };
    const expected = meetingFields[kind];
    if (Object.keys(fields).join() !== expected.join()) return { path, problem: `Its fields are ${expected.join(', ')}, in this order.` };
    if (!Object.hasOwn(voices, fields.from)) return { path, problem: `There is no seat ${JSON.stringify(fields.from)}.` };
    if ((kind === 'question' || kind === 'conclusion') && !Object.hasOwn(seats, fields.from)) return { path, problem: 'Only a seat opens a meeting and closes it.' };
    if ((kind === 'contribution' || kind === 'apart') && fields.from !== seat) return { path, problem: `It is the file of ${voices[seat]}, so it is from ${seat}.` };
    if (!body.trim()) return { path, problem: 'It says nothing.' };
    const reference = wrongReference([fields.subject, fields.closes, body].filter(Boolean).join('\n\n'));
    if (reference) return { path, problem: reference };
    read.set(kind === 'contribution' ? seat : kind === 'apart' ? `apart-${seat}` : kind, fields);
  }
  const question = read.get('question');
  if (!question) return { path: at('question.md'), problem: 'A meeting begins with its question.' };
  const { from: convenor, with: taking, decides } = question;
  if (!Array.isArray(taking) || taking.some(seat => !Object.hasOwn(voices, seat))) return { path: at('question.md'), problem: '"with" names the seats that take part, as [a, list].' };
  if (taking.includes(convenor)) return { path: at('question.md'), problem: 'Whoever opens the meeting takes part anyway, and isn\'t named in "with".' };
  if (new Set(taking).size < taking.length) return { path: at('question.md'), problem: '"with" names each seat once.' };
  if (decides !== 'together' && decides !== 'owner' && decides !== convenor && !(taking.includes(decides) && Object.hasOwn(seats, decides))) return { path: at('question.md'), problem: '"decides" is together, owner, or a seat that takes part.' };
  for (const [key, fields] of read) {
    const seat = key.replace(/^apart-/, '');
    // Whoever convenes may also speak in a file of its own, under the same rules as every participant, and so may stand apart too.
    if (key !== 'question' && key !== 'conclusion' && seat !== convenor && !taking.includes(seat)) return { path: at(`${key}.md`), problem: `${voices[seat]} doesn't take part in this meeting.` };
    if (key.startsWith('apart-') && !read.has(seat)) return { path: at(`${key}.md`), problem: 'Only a seat that spoke can stand apart from the conclusion.' };
    if (key === 'conclusion' && fields.from !== convenor) return { path: at('conclusion.md'), problem: `Whoever opens a meeting closes it: the conclusion is from ${convenor}.` };
  }
  if (!read.has('conclusion')) return { path: at('conclusion.md'), problem: `The meeting is still open. ${seats[convenor]}, who opened it, closes it with the conclusion.` };
  return undefined;
}

function checkMeeting(route, paths, name) {
  const files = openQueue(route, paths, { queue: route.from, one: 'meeting file', own: path => path.startsWith(`${meetingDirectory}/${name}/`), way: meetingRoute,
    correction: 'A meeting that has arrived stays as it is. Open a new one.' });
  const old = [...route.baseFiles.keys()].find(path => path.startsWith(`${meetingDirectory}/${name}/`));
  if (old) reject(`The meeting ${JSON.stringify(name)} has arrived already.`, 'A meeting name is used once. Open a new meeting under another name.');
  const found = meetingProblem(name, files);
  if (found) reject(`The meeting file ${JSON.stringify(found.path)} can't be delivered. ${found.problem}`, `Its writer repairs it with a plain commit on ${route.from}.`);
  return 'Meeting';
}

// The register of the Company: company/register/<address>/<number>.md, one line for each event. It says who acts for which
// address and what the Owner has granted there. Lines travel alone, and here the approval is the decision itself. What a
// line has to be stands in queue/register.ts, which the workflow hands over with the rules of the queues.
const registerDirectory = 'company/register';
const registerBranch = /^register\/[a-z\d]+(?:-[a-z\d]+)*(?![\s\S])/;
const registerRoute = `Lines of the register travel alone, from register/<name> to the default branch, as new files under ${registerDirectory}/<address>/.`;

function isRegisterPath(path) {
  return `${path.toLowerCase()}/`.startsWith(`${registerDirectory}/`);
}

function checkRegister(route, paths) {
  const lines = openQueue(route, paths, { queue: route.from, one: 'line of the register', own: isRegisterPath, way: registerRoute,
    correction: 'A line that has arrived stays as it is. What happens next is the next line.' });
  try {
    createRequire(import.meta.url)('./queue/roll.ts').judgeRegister(route.baseSha, [...lines].map(([path, bytes]) => ({ path, bytes })));
  } catch (error) {
    if (error?.constructor?.name !== 'Refused') throw error;
    reject(`The line ${JSON.stringify(error.path)} can't be delivered. ${error.message}`, `Put it right with a plain commit on ${route.from}. \`node delivery/company.ts check <file>\` says the same before the push.`);
  }
  return 'Register';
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

function requireUnit(record, creation = false, files) {
  const { unit } = record;
  const parts = unit.split('/');
  const study = unit.startsWith('playmaking/opera/evaluation/') && parts[3];
  if (unitLength(parts) !== parts.length || (study && historicalStudies.has(study)) ||
      (study && reservedStudy(unit, files)) ||
      (creation && registry.evidence.some(pattern => pattern.test(`${unit}/`)) && !study)) {
    reject(`Registration does not name an eligible unit: ${JSON.stringify(unit)}.`,
      creation ? 'Choose an eligible unit. A new unit needs a registry change first.' :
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
    manifestAt(record.manifest, baseFiles);
    checkManifestUse(record.manifest, records, 0);
  } else {
    requireUnit(record, true, baseFiles);
  }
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

// True for what GitHub's "Update branch" makes: the second parent is a commit of the base, and the result is exactly what Git
// makes of the two by itself. A conflict that somebody resolved is work, and work belongs in a commit that can be read.
function onlyTakesInBase(sha, base) {
  const [first, second, ...more] = git('show', '-s', '--format=%P', sha).trim().split(' ');
  if (!second || more.length || !isAncestor(second, base)) return false;
  try {
    return git('merge-tree', '--write-tree', first, second).trim() === git('rev-parse', `${sha}^{tree}`).trim();
  } catch (error) {
    if (error.status === 1) return false;
    throw error;
  }
}

// A Workshop can have been started from another open Rehearsal of the same unit. Its paths are right, and once it has taken in
// its own base it is up to date as well, but it would bring the other Rehearsal's unlanded work along.
function refuseOtherRehearsal({ to, baseSha, headSha, remote = 'origin' }) {
  const prefix = `refs/remotes/${remote}/`;
  const others = git('for-each-ref', '--format=%(refname)', `${prefix}rehearsal/`).split('\n').filter(ref => ref && ref !== `${prefix}${to}`);
  const count = (...without) => Number(git('rev-list', '--count', headSha, '--not', baseSha, ...without));
  const all = count();
  const other = others.find(ref => count(ref) !== all);
  if (other) {
    reject(`The Workshop brings work of another Rehearsal, ${other.slice(prefix.length)}.`,
      `Start it from ${to} and take over only its own commits.`);
  }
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

// Manifest paths and record keys are independent of branch and registration names.
const manifestDirectory = /^delivery\/(?:relocations|transitions)(?:\/|$)/i;
const relocationPath = /^delivery\/relocations\/((?:[a-z0-9-]+\/)*[a-z0-9-]+)\/([a-z0-9-]+)\.json$/u;
const transitionPath = /^delivery\/transitions\/([a-z0-9-]+)\.json$/u;
const studyRoot = 'playmaking/opera/evaluation/';
const skillsReadme = 'playmaking/opera/skills/README.md';
const sharedCopiesPath = 'delivery/shared-copies.json';
const sharedDeclaration = /^playmaking\/opera\/skills\/[^/]+\/shared\.json(?![\s\S])/u;
const validManifestPath = path => typeof path === 'string' &&
  !/[\x00-\x1f\x7f\\:]/u.test(path) && path.split('/').every(part =>
    part && !/[. ]$/u.test(part) && !/^\.git$/iu.test(part)) &&
  Buffer.from(path).toString('utf8') === path;
const hasKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const oid = entry => entry?.split(' ')[2];
const mode = entry => entry?.split(' ')[0];
const blob = id => execFileSync('git', ['cat-file', 'blob', id], gitOptions);
const fullOid = value => typeof value === 'string' && value.length === 40 && commit.test(value);

function manifestRule(condition, message) {
  if (!condition) throw new Error(message);
}

function unique(values, label, check) {
  manifestRule(Array.isArray(values) && values.every(check) && new Set(values).size === values.length,
    `Invalid or duplicate manifest ${label}.`);
}

function manifestAt(path, files) {
  const entry = files.get(path);
  manifestRule(entry?.startsWith('100644 blob '), `Manifest ${path} must be a regular JSON file on the required tip.`);
  return decodeManifest(path, blob(oid(entry)));
}

function decodeManifest(path, bytes) {
  return parseManifest(decodeStrictJson(`manifest ${path}`, bytes), path);
}

function decodeStrictJson(label, bytes) {
  const contents = pathDecoder.decode(bytes);
  let members = 0;
  const data = JSON.parse(contents, (key, value) => {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      // Count all members after decoding, including escaped spellings.
      members += Object.keys(value).length;
    }
    return value;
  });
  const keys = [...contents.matchAll(/"(?:[^"\\]|\\.)*"|:/gs)]
    .filter((_, index, tokens) => tokens[index + 1]?.[0] === ':');
  manifestRule(keys.length === members, `Duplicate JSON key in ${label}.`);
  return data;
}

function sharedJsonAt(path, entry) {
  if (!entry?.startsWith('100644 blob ')) throw new Error(`${path} must be a regular JSON file (mode 100644).`);
  try {
    return decodeStrictJson(path, blob(oid(entry)));
  } catch (error) {
    throw new Error(`Invalid ${path}. ${error.message}`);
  }
}

function sharedAssets(files) {
  const entry = files.get(sharedCopiesPath);
  if (!entry && ![...files.keys()].some(path => path.startsWith(`${sharedCopiesPath}/`))) return new Map();
  const data = sharedJsonAt(sharedCopiesPath, entry);
  manifestRule(hasKeys(data, Object.keys(data ?? {})), `${sharedCopiesPath} must hold an object.`);
  for (const [name, asset] of Object.entries(data)) {
    manifestRule(isSlug(name) && hasKeys(asset, ['active', 'canonical', 'copies']) &&
      typeof asset.active === 'boolean' && validManifestPath(asset.canonical) &&
      asset.canonical.startsWith(`playmaking/opera/shared/${name}/`) &&
      Array.isArray(asset.copies) && asset.copies.every(validManifestPath) &&
      !asset.copies.includes(asset.canonical) && (!asset.active || asset.copies.length),
    `${sharedCopiesPath}: invalid entry ${JSON.stringify(name)}.`);
  }
  return new Map(Object.entries(data));
}

function sharedDeclarations(files) {
  const declared = new Map();
  for (const [file, entry] of files) {
    if (!sharedDeclaration.test(file)) continue;
    const data = sharedJsonAt(file, entry);
    manifestRule(hasKeys(data, ['shared']) && hasKeys(data.shared, Object.keys(data.shared ?? {})),
      `${file} must hold exactly { "shared": { … } }.`);
    for (const [name, relative] of Object.entries(data.shared)) {
      manifestRule(isSlug(name) && validManifestPath(relative), `${file}: invalid entry ${JSON.stringify(name)}.`);
      const copy = `${posix.dirname(file)}/${relative}`;
      manifestRule(!declared.has(copy), `${file} declares ${copy} more than once.`);
      declared.set(copy, { name, file });
    }
  }
  return declared;
}

function checkActiveCopies(files, declared, name, canonical, copies) {
  const canonicalEntry = files.get(canonical);
  for (const copy of copies) {
    const pair = `${copy} and canonical ${canonical}`;
    manifestRule(canonicalEntry, `${pair}: canonical ${canonical} is missing.`);
    manifestRule(mode(canonicalEntry) === '100644', `${pair}: the canonical file must have Git mode 100644.`);
    const entry = files.get(copy);
    manifestRule(entry, `${pair}: derived copy ${copy} is missing.`);
    manifestRule(mode(entry) === '100644', `${pair}: the copy must have Git mode 100644.`);
    manifestRule(declared.get(copy)?.name === name, `${pair}: the copy is not declared in its Skill's shared.json for ${name}.`);
    // Equal blob IDs in one Git tree identify the same bytes.
    manifestRule(oid(entry) === oid(canonicalEntry), `${copy} differs from ${canonical}. Change the shared asset and every copy together.`);
  }
}

function checkSharedCopies(route, updateList) {
  const tip = route.defaultTip ?? requiredDefaultTip(route);
  const base = route.defaultFiles ?? (tip === route.baseSha ? route.baseFiles : filesAt(tip));
  const candidate = route.mergeFiles;
  const current = sharedAssets(base);
  const proposed = updateList ? sharedAssets(candidate) : current;
  const declared = sharedDeclarations(candidate);
  const retired = new Set();
  for (const [name, asset] of current) {
    if (!asset.active) continue;
    const next = proposed.get(name);
    for (const copy of asset.copies) {
      if (next?.active && next.copies.includes(copy)) continue;
      manifestRule(!declared.has(copy),
        `${copy} and canonical ${asset.canonical}: an active shared asset is retired only with its copies.`);
      retired.add(copy);
    }
  }

  for (const [name, asset] of current) {
    if (asset.active) checkActiveCopies(candidate, declared, name, asset.canonical,
      asset.copies.filter(copy => !retired.has(copy)));
  }
  if (updateList) {
    for (const [name, asset] of proposed) {
      if (asset.active) checkActiveCopies(candidate, declared, name, asset.canonical, asset.copies);
    }
  }
  for (const [copy, { name }] of declared) {
    const asset = proposed.get(name);
    manifestRule(asset?.copies.includes(copy),
      `${copy} is declared for ${asset?.canonical ?? name} but not listed in ${sharedCopiesPath}.`);
  }

  // Retired files and edits that only remove their declarations can travel with the Rigging list.
  const retirementPaths = new Set();
  if (retired.size) {
    for (const copy of retired) {
      if (!candidate.has(copy)) retirementPaths.add(copy);
    }
    const previous = sharedDeclarations(base);
    for (const [copy, { file }] of previous) {
      if (!retired.has(copy)) continue;
      const kept = [...previous].filter(([path, record]) => record.file === file && !retired.has(path));
      const remaining = [...declared].filter(([, record]) => record.file === file);
      if (kept.length === remaining.length && kept.every(([path, { name }]) => declared.get(path)?.name === name)) {
        retirementPaths.add(file);
      }
    }
  }
  return retirementPaths;
}

function parseManifest(data, path) {
  const relocation = relocationPath.exec(path);
  const transition = transitionPath.exec(path);
  const unit = relocation?.[1];
  const id = relocation?.[2] ?? transition?.[1];
  const common = ['kind', 'commission', 'baseline'];
  const reverses = data && Object.hasOwn(data, 'reverses');
  if (reverses) common.push('reverses');
  manifestRule(validManifestPath(path) && id && slugName.test(id) && data?.commission === id &&
    fullOid(data.baseline) &&
    (!reverses || (validManifestPath(data.reverses) && data.reverses !== path &&
      (unit ? relocationPath : transitionPath).test(data.reverses))), `Invalid manifest identity at ${path}.`);

  if (transition) {
    manifestRule(data.kind === 'transition' && hasKeys(data, [...common, 'units', 'changes']) &&
      Array.isArray(data.changes) && data.changes.length, 'Invalid transition manifest fields.');
    unique(data.units, 'units', validManifestPath);
    manifestRule(data.units.length >= 2, 'A transition must span at least two units.');
    const blobId = value => value === null || fullOid(value);
    manifestRule(data.changes.every(change => hasKeys(change, ['path', 'before', 'after']) &&
      validManifestPath(change.path) && blobId(change.before) && blobId(change.after) &&
      change.before !== change.after), 'Invalid transition changes.');
    unique(data.changes.map(change => change.path), 'change paths', validManifestPath);
    const owners = new Set(data.changes.map(change => owningUnit(change.path)));
    if (data.changes.some(change => change.path === skillsReadme) &&
        data.units.some(owner => owner.startsWith('playmaking/opera/skills/'))) {
      manifestRule(data.changes.every(change => change.path === skillsReadme || owningUnit(change.path)),
        'Only the Skills README may accompany a transition outside its units.');
      owners.delete(null);
    }
    manifestRule(owners.size === data.units.length && data.units.every(owner => owners.has(owner)),
      'Transition paths must match their declared units and stay outside Delivery.');
    return { data, path, paths: new Set(data.changes.map(change => change.path)) };
  }

  manifestRule((!reverses && data.kind === 'relocation' || reverses && data.kind === 'reverse') &&
    hasKeys(data, [...common, 'moves', 'edits', 'consumers']) && Array.isArray(data.moves) && data.moves.length &&
    data.moves.every(move => hasKeys(move, ['from', 'to']) && validManifestPath(move.from) && validManifestPath(move.to) &&
      owningUnit(move.to) === unit && !deliveryPath.test(move.from)),
  'Invalid relocation fields, source or destination unit.');
  // Exact rollback (§4.1, #293): the reverse moves everything back into one unit under one manifest path,
  // so every source must belong to one registered unit, other than the destination.
  const sourceUnits = new Set(data.moves.map(move => owningUnit(move.from)));
  manifestRule(sourceUnits.size === 1 && !sourceUnits.has(null) && !sourceUnits.has(unit),
    'Every move source must belong to one registered unit, so that an exact reverse exists.');
  const sources = data.moves.map(move => move.from);
  const targets = data.moves.map(move => move.to);
  unique(sources, 'move sources', validManifestPath);
  unique(targets, 'move destinations', validManifestPath);
  const paths = new Set([...sources, ...targets]);
  manifestRule(paths.size === sources.length + targets.length, 'Move sources and destinations must be disjoint.');
  const moved = new Set(sources);
  manifestRule(Array.isArray(data.edits) && data.edits.every(edit => hasKeys(edit, ['from', 'prefixes']) &&
    moved.has(edit.from) && Array.isArray(edit.prefixes) && edit.prefixes.length &&
    edit.prefixes.every(pair => Array.isArray(pair) && pair.length === 2 && pair[0] !== pair[1] &&
      pair.every(prefix => typeof prefix === 'string' && prefix && !prefix.includes('\0') &&
        Buffer.from(prefix).toString('utf8') === prefix))), 'Edits must use ordered prefix pairs on moved sources.');
  unique(data.edits.map(edit => edit.from), 'edit sources', validManifestPath);
  for (const { prefixes } of data.edits) {
    unique(prefixes.map(pair => pair[0]), 'old prefixes', Boolean);
    unique(prefixes.map(pair => pair[1]), 'new prefixes', Boolean);
  }
  unique(data.consumers, 'consumers', validManifestPath);
  return { data, path, unit, paths };
}

function reservedStudy(unit, files) {
  return [...files.keys()].some(path => relocationPath.exec(path)?.[1] === unit);
}

function closedStudy(unit, files) {
  return unit?.startsWith(studyRoot) && (historicalStudies.has(unit.slice(studyRoot.length)) ||
    reservedStudy(unit, files));
}

function occupiedStudy(unit, files, records) {
  const spent = [...records.values()].filter(record => record.spent && relocationPath.test(record.manifest));
  const arrivals = spent.filter(record => relocationPath.exec(record.manifest)[1] === unit);
  if (!arrivals.length) return false;
  const undone = new Set(spent.map(record => manifestAt(record.manifest, files).data.reverses));
  return arrivals.some(record => !undone.has(record.manifest));
}

function checkManifestUse(path, records, liveCount) {
  const names = [...records.values()].filter(record => record.manifest === path);
  manifestRule(!names.some(record => record.spent), `Manifest ${path} is already consumed.`);
  manifestRule(names.filter(record => !record.withdrawn).length === liveCount,
    `Manifest ${path} must have at most one live registration.`);
}

function replacePrefixes(bytes, prefixes) {
  for (const pair of prefixes) {
    const [from, to] = pair.map(value => Buffer.from(value));
    const chunks = [];
    let start = 0;
    for (let match = bytes.indexOf(from); match !== -1; match = bytes.indexOf(from, start)) {
      chunks.push(bytes.subarray(start, match), to);
      start = match + from.length;
    }
    if (start) bytes = Buffer.concat([...chunks, bytes.subarray(start)]);
  }
  return bytes;
}

function inversePrefixes(prefixes) {
  return prefixes.map(([from, to]) => [to, from]).reverse();
}

function inverseMoveLists(data) {
  const targets = new Map(data.moves.map(({ from, to }) => [from, to]));
  return {
    moves: data.moves.map(({ from, to }) => ({ from: to, to: from })),
    edits: data.edits.map(({ from, prefixes }) => ({ from: targets.get(from), prefixes: inversePrefixes(prefixes) })),
  };
}

function sameRows(first, second, key, fields) {
  const expected = new Map(second.map(row => [row[key], row]));
  return first.length === second.length && first.every(row => expected.has(row[key]) &&
    fields.every(field => JSON.stringify(row[field]) === JSON.stringify(expected.get(row[key])[field])));
}

function protectedManifestPath(path, files, protection) {
  const unit = owningUnit(path);
  if (unit && !protection.has(unit)) protection.set(unit, preservationAt(files, unit));
  return protection.get(unit)?.(path) || preservationClass(path, files);
}

function manifestBaseline(data, tip) {
  manifestRule(git('cat-file', '-t', data.baseline).trim() === 'commit' && isAncestor(data.baseline, tip),
    'Manifest baseline must be a commit in default branch history.');
  return filesAt(data.baseline);
}

function checkStale(manifest, baseline, current) {
  const { consumers = [], moves } = manifest.data;
  for (const path of consumers) {
    manifestRule(baseline.has(path), `Consumer ${path} does not exist at the baseline.`);
  }
  const watched = [...manifest.paths, ...consumers];
  const stale = watched.find(path => baseline.get(path) !== current.get(path));
  manifestRule(stale === undefined, `Manifest has a stale baseline at ${stale}.`);
  if (!moves || baseline === current) return;

  const added = [...current.keys()].filter(path => !baseline.has(path));
  if (!added.length) return;
  const sources = new Set(moves.map(move => move.from));
  const folders = new Set();
  for (const path of sources) {
    for (let folder = posix.dirname(path); folder !== '.'; folder = posix.dirname(folder)) {
      folders.add(folder);
    }
  }
  for (const path of baseline.keys()) {
    if (sources.has(path)) continue;
    for (let folder = posix.dirname(path); folder !== '.'; folder = posix.dirname(folder)) {
      folders.delete(folder);
    }
  }
  for (const path of added) {
    for (let folder = posix.dirname(path); folder !== '.'; folder = posix.dirname(folder)) {
      manifestRule(!folders.has(folder), `Manifest has a stale baseline at ${path}.`);
    }
  }
}

function moveDestinations(files, moves) {
  const directories = new Set();
  for (const path of [...files.keys(), ...moves.map(move => move.to)]) {
    for (let parent = posix.dirname(path); parent !== '.' && !directories.has(parent); parent = posix.dirname(parent)) {
      directories.add(parent);
    }
  }
  for (const { to } of moves) {
    manifestRule(!files.has(to) && !directories.has(to), `Move destination ${to} already exists or is a directory.`);
    for (let parent = posix.dirname(to); parent !== '.'; parent = posix.dirname(parent)) {
      manifestRule(!files.has(parent), `Move destination ${to} is blocked by ${parent}.`);
    }
  }
}

function moveContents(data, baseline) {
  const edits = new Map(data.edits.map(edit => [edit.from, edit.prefixes]));
  const protection = new Map();
  return new Map(data.moves.map(({ from, to }) => {
    const source = baseline.get(from);
    manifestRule(source?.split(' ')[1] === 'blob', `Move source ${from} must be an existing blob.`);
    const prefixes = edits.get(from);
    let bytes;
    if (prefixes) {
      manifestRule(isRegularFile(source) && !protectedManifestPath(from, baseline, protection),
        `Protected or non-regular move source ${from} cannot be edited.`);
      const original = blob(oid(source));
      bytes = replacePrefixes(original, prefixes);
      manifestRule(!bytes.equals(original) && replacePrefixes(bytes, inversePrefixes(prefixes)).equals(original),
        `Prefix edits at ${from} must change the file and be exactly invertible.`);
    }
    return [to, { source, bytes }];
  }));
}

function originalFor(manifest, files, records, tip) {
  const { data, path } = manifest;
  const original = manifestAt(data.reverses, files);
  manifestRule([...records.values()].some(record => record.spent && record.manifest === original.path),
    'A reversal requires a consumed original manifest.');
  for (const record of records.values()) {
    if (!record.spent || !record.manifest || record.manifest === path) continue;
    manifestRule(manifestAt(record.manifest, files).data.reverses !== original.path,
      'A second reverse of this manifest is refused.');
  }
  if (data.kind === 'reverse') {
    const expected = original.data.kind === 'relocation' && inverseMoveLists(original.data);
    manifestRule(expected && sameRows(data.moves, expected.moves, 'from', ['to']) &&
      sameRows(data.edits, expected.edits, 'from', ['prefixes']), 'Reverse must exactly invert the original moves and edits.');
  } else {
    const expected = original.data.changes.map(({ path, before, after }) => ({ path, before: after, after: before }));
    manifestRule(sameRows(data.changes, expected, 'path', ['before', 'after']),
      'Transition reversal must exactly swap the original before and after blobs.');
  }
  return { original, files: manifestBaseline(original.data, tip) };
}

function matchesMove(entry, { source, bytes }) {
  if (!bytes) return entry === source;
  return isRegularFile(entry) && mode(entry) === mode(source) && blob(oid(entry)).equals(bytes);
}

function planManifest(manifest, current, files, records, tip) {
  const { data, unit } = manifest;
  const baseline = manifestBaseline(data, tip);
  checkStale(manifest, baseline, current);
  const reversal = data.reverses && originalFor(manifest, files, records, tip);
  const expected = new Map();
  if (data.kind === 'transition') {
    const protection = new Map();
    for (const { path, before, after } of data.changes) {
      const old = baseline.get(path);
      const owner = owningUnit(path);
      manifestRule((oid(old) ?? null) === before && (!old || isRegularFile(old)),
        `Transition before blob disagrees with its baseline at ${path}.`);
      const openStudyAddition = !old && owner?.startsWith(studyRoot) && !closedStudy(owner, files);
      manifestRule(reversal || (!closedStudy(owner, files) && (openStudyAddition ||
        (!preservationClass(path, current) && (!old || !protectedManifestPath(path, current, protection))))),
      `Transition cannot change protected path ${path}.`);
      const fileMode = mode(reversal ? reversal.files.get(path) : old) ?? '100644';
      expected.set(path, after === null ? undefined : { source: `${fileMode} blob ${after}` });
    }
    moveDestinations(current, data.changes.filter(change => change.before === null).map(change => ({ to: change.path })));
    return expected;
  }

  moveDestinations(current, data.moves);
  if (reversal) {
    const moved = moveContents(reversal.original.data, reversal.files);
    for (const { from, to } of data.moves) {
      manifestRule(matchesMove(current.get(from), moved.get(from)), `Reverse has a stale baseline at ${from}.`);
      expected.set(from, undefined);
      expected.set(to, { source: reversal.files.get(to) });
    }
    return expected;
  }
  // #293 (Intendant, RV14): a closed study, historical or relocated, leaves only by the exact reverse of its own
  // relocation. An ordinary relocation can neither undo a completed move nor carry frozen evidence into mutable scope.
  const sourceUnit = owningUnit(data.moves[0].from);
  manifestRule(!closedStudy(sourceUnit, files),
    `Closed study ${sourceUnit} moves only by the reverse manifest of its relocation.`);
  if (unit.startsWith(studyRoot)) {
    const historical = historicalStudies.has(unit.slice(studyRoot.length));
    manifestRule(!historical && !occupiedStudy(unit, files, records), `Relocation destination ${unit} is a closed study.`);
  }
  const protection = new Map();
  for (const { from } of data.edits) {
    manifestRule(!protectedManifestPath(from, current, protection), `Protected move source ${from} cannot be edited.`);
  }
  for (const { from, to } of data.moves) {
    manifestRule(unit.startsWith(studyRoot) || !preservationClass(to, current),
      `Relocation destination ${to} is frozen.`);
    // Protected bytes stay protected: they may move only into a study, which closes on arrival.
    manifestRule(unit.startsWith(studyRoot) || !preservationClass(from, current),
      `Protected move source ${from} may move only into an evaluation study.`);
    expected.set(from, undefined);
  }
  for (const [path, entry] of moveContents(data, baseline)) expected.set(path, entry);
  return expected;
}

function checkManifestDiff(expected, after, paths, candidate) {
  manifestRule(paths.length === expected.size && paths.every(path => expected.has(path)),
    'The no-rename diff must exactly match the manifest.');
  for (const [path, entry] of expected) {
    manifestRule(entry ? matchesMove(after.get(path), entry) : !after.has(path),
      `Manifest bytes or mode do not match at ${path}.`);
  }
  checkCaseCollisions(paths, candidate);
  const affected = new Set(paths.map(owningUnit).filter(Boolean));
  for (const path of after.keys()) {
    const unit = owningUnit(path);
    if (!isUnitDigest(path) || !affected.has(unit)) continue;
    for (const { resolved, sha256 } of validateDigest(path, after, unit)) {
      const actual = createHash('sha256').update(blob(oid(after.get(resolved)))).digest('hex');
      manifestRule(actual === sha256.toLowerCase(), `Digest mismatch in ${path} for ${resolved}.`);
    }
  }
}

function landManifest(route, paths) {
  manifestRule(checkRoute(undefined, route) === 'Rigging' && paths.length === 1,
    'A manifest must land alone through Rigging.');
  const [path] = paths;
  const tip = requiredDefaultTip(route);
  const defaultFiles = route.baseSha === tip ? route.baseFiles : filesAt(tip);
  manifestRule(!route.baseFiles.has(path) && !defaultFiles.has(path), 'Landed manifests are append-only.');
  const manifest = manifestAt(path, route.mergeFiles);
  planManifest(manifest, route.baseFiles, defaultFiles, registrationsAt(defaultFiles), tip);
  if (defaultFiles !== route.baseFiles) checkStale(manifest, route.baseFiles, defaultFiles);
  checkCaseCollisions(paths, route.merge);
  return 'Rigging';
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

// Every Playhouse has a Company of its own. Which Positions stand in it, and who is cast, the Playhouse decides.
function requireCompany(unit, files) {
  if (!unit?.startsWith('playhouses/') || !files.has(`${unit}/playhouse.md`)) return;
  const overview = `${unit}/company/README.md`;
  if (!isRegularFile(files.get(overview))) {
    reject(`The Playhouse ${unit}/ has no Company.`,
      `Cast ${overview} with its Positions into the Rehearsal before the Closing. Their seats may stand vacant.`);
  }
}

// A Skill keeps one Rehearsal for all that it learns. Its Opening takes what is accepted there to the default branch and
// leaves the registration as it is, so that the next step needs no new one. Every other unit closes before it opens.
const standing = ({ unit }) => /^playmaking\/[^/]+\/skills\/[^/]+(?![\s\S])/.test(unit ?? '');

// A new or changed Company or Playhouse text lands in its Rehearsal only when the commission queue holds a valid
// delivered or closed commission history whose latest delivery is a Preview Panel record naming that file and its
// exact SHA-256 on a standalone line. Letters, comments, and records of other seats never count.
const previewClearLine = /^Preview: clear (\S+) ([0-9a-f]{64})[ \t]*$/;
const previewDeliveredHeader = new RegExp(`^Position: ${seats['preview-panel']}, delivered \\| `);

function previewedTexts(route) {
  const cleared = new Set();
  const seen = new Set();
  const items = new Map();
  const invalidItems = new Set();
  const queueTip = trackingCommit(`refs/remotes/${route.remote ?? 'origin'}/${itemQueue}`);
  const sources = [route.defaultFiles, queueTip ? filesAt(queueTip) : null].filter(Boolean);
  for (const files of sources) {
    for (const [path, entry] of files) {
      if (seen.has(path)) continue;
      const record = recordAt(path);
      if (!record) continue;
      seen.add(path);
      if (!/^100644 blob /.test(entry ?? '')) {
        invalidItems.add(record.item);
        continue;
      }
      items.set(record.item, [...items.get(record.item) ?? [], { number: record.number, bytes: blob(oid(entry)) }]);
    }
  }
  const parents = new Map();
  const valid = new Map();
  for (const [item, list] of items) {
    if (invalidItems.has(item)) continue;
    const standing = itemStanding(item, list, other => items.has(other) && !invalidItems.has(other));
    if (standing.problem) continue;
    parents.set(item, standing.partOf);
    if (standing.state === 'delivered' || standing.state === 'closed') valid.set(item, { standing, list });
  }
  const cyclic = item => {
    const trail = new Set();
    for (let one = item; one; one = parents.get(one)) {
      if (trail.has(one) || !parents.has(one)) return true;
      trail.add(one);
    }
    return false;
  };
  for (const [item, { standing, list }] of valid) {
    if (cyclic(item)) continue;
    const sorted = list.toSorted((a, b) => a.number - b.number);
    const lastDelivery = standing.state === 'closed' ? sorted.at(-2) : sorted.at(-1);
    if (!lastDelivery) continue;
    const text = lastDelivery.bytes.toString('utf8').replaceAll('\r\n', '\n');
    const first = text.split('\n', 1)[0];
    if (readLetter(text).sender !== seats['preview-panel'] || !previewDeliveredHeader.test(first)) continue;
    for (const line of text.split('\n')) {
      const match = previewClearLine.exec(line);
      if (match) cleared.add(`${match[1]}\0${match[2]}`);
    }
  }
  return cleared;
}

function needsPreview(path, unit, mergeFiles) {
  return (unit === standingCompany || unit?.startsWith('playhouses/')) &&
    path.endsWith('.md') &&
    isRegularFile(mergeFiles.get(path)) &&
    !doorOf(path) &&
    !/(?:^|\/)(?:README|AGENTS)\.md$/i.test(path) &&
    !(unit.startsWith('playhouses/') && (path === `${unit}/repertoire.md` || path === `${unit}/sourcebook.md`)) &&
    !path.startsWith(`${unit}/commissions/`) &&
    !path.startsWith(`${unit}/evaluation/`) &&
    !path.startsWith(`${unit}/raw/`) &&
    !isPostPath(path) && !isMeetingPath(path) && !isRegisterPath(path) && !isEngagementPath(path);
}

function checkPreviewed(paths, route, unit) {
  const targets = paths.filter(path => needsPreview(path, unit, route.mergeFiles));
  if (!targets.length) return;
  const cleared = previewedTexts(route);
  for (const path of targets) {
    const actual = createHash('sha256').update(blob(oid(route.mergeFiles.get(path)))).digest('hex');
    if (!cleared.has(`${path}\0${actual}`)) {
      reject(
        `Missing valid delivered Preview Panel clearance for ${path} (SHA-256 ${actual}). Preview Panel must hold the latest delivery in a valid delivered or closed commission history before this text lands in its Rehearsal.`,
        `Have the Preview Panel push a valid delivered commission-queue record containing "Preview: clear ${path} ${actual}", then re-run the Delivery route check without pushing a new commit (GitHub Actions "Re-run failed jobs" or "gh run rerun --failed" / "gh run rerun <run-id>").`,
      );
    }
  }
}

// An Opening of new or changed Company or Playhouse texts requires, for each target text: a counting runner
// Generalprobe session record binding its exact SHA-256, and a plain final-review record naming both Critic
// judgements (text and stage) at two distinct comment IDs on this Opening. Judgement prose is never read, and
// previewedTexts() is not called during Opening so older texts accepted before previews are not retroactively blocked.
const generalprobeRecordName = /^[^/]+\/authorizations\/auth-[^/]+-record(?:-reserve)?\.md$/;
const generalprobeDone = /^(?:This is the reserve\. [^\n]* )?(?:It answered\.|It was played to the end\.)$/m;
const generalprobeInvalid = /\*\*This (?:reading|play) doesn't count\.\*\*/;
const generalprobeTableRow = /^\|\s*`([^`\s]+)`\s*\|\s*`([0-9a-f]{64})`\s*\|[ \t]*$/gm;
const generalprobeOpeningText = /our opening text `([^`\s]+)`, SHA-256 `([0-9a-f]{64})`/g;
const finalReviewRecordName = /^[^/]+\/final-review-record(?:-[^/]+)?\.md$/;
const finalReviewLine = /^Final review: (text|stage) (\S+) ([0-9a-f]{64}) pull ([1-9]\d*) comment ([1-9]\d*)[ \t]*$/;
const finalReviewRoundLine = /^Round: (\S+)[ \t]*$/;
const roundSessionLine = /^Session: (auth-\d+) (\S+)[ \t]*$/;
const roundPageName = /^round-.*\.md$/;

function generalprobedTexts(work, route, unit) {
  const played = new Set();
  const prefix = `${unit}/commissions/`;
  for (const path of work) {
    const entry = route.mergeFiles.get(path);
    if (!/^100644 blob /.test(entry ?? '') || !path.startsWith(prefix)) continue;
    if (!generalprobeRecordName.test(path.slice(prefix.length))) continue;
    const text = blob(oid(entry)).toString('utf8').replaceAll('\r\n', '\n');
    if (!generalprobeDone.test(text) || generalprobeInvalid.test(text)) continue;
    for (const match of text.matchAll(generalprobeTableRow)) played.add(`${match[1]}\0${match[2]}`);
    for (const match of text.matchAll(generalprobeOpeningText)) played.add(`${match[1]}\0${match[2]}`);
  }
  return played;
}

function finalReviewedTexts(work, route, unit) {
  const groups = new Map();
  const prefix = `${unit}/commissions/`;
  for (const path of work) {
    const entry = route.mergeFiles.get(path);
    if (!/^100644 blob /.test(entry ?? '') || !path.startsWith(prefix)) continue;
    if (!finalReviewRecordName.test(path.slice(prefix.length))) continue;
    const text = blob(oid(entry)).toString('utf8').replaceAll('\r\n', '\n');
    for (const line of text.split('\n')) {
      const match = finalReviewLine.exec(line);
      if (!match) continue;
      const [, kind, file, hash, pull, commentId] = match;
      if (Number.isInteger(route.number) && Number(pull) !== route.number) continue;
      const key = `${file}\0${hash}\0${pull}`;
      let group = groups.get(key);
      if (!group) groups.set(key, group = { file, hash, text: new Set(), stage: new Set() });
      group[kind].add(commentId);
    }
  }
  const cleared = new Set();
  for (const { file, hash, text, stage } of groups.values()) {
    if (text.size > 0 && stage.size > 0 && (text.size > 1 || stage.size > 1 || [...text][0] !== [...stage][0])) {
      cleared.add(`${file}\0${hash}`);
    }
  }
  return cleared;
}

function checkRoundCompleteness(work, route, unit, targetKeys) {
  const prefix = `${unit}/commissions/`;
  const workSet = new Set(work);
  for (const recordPath of work) {
    const entry = route.mergeFiles.get(recordPath);
    if (!/^100644 blob /.test(entry ?? '') || !recordPath.startsWith(prefix)) continue;
    const relativeRecord = recordPath.slice(prefix.length);
    if (!finalReviewRecordName.test(relativeRecord)) continue;
    const text = blob(oid(entry)).toString('utf8').replaceAll('\r\n', '\n');
    const lines = text.split('\n');
    const coversTarget = lines.some(line => {
      const match = finalReviewLine.exec(line);
      if (!match) return false;
      const [, , file, hash, pull] = match;
      if (Number.isInteger(route.number) && Number(pull) !== route.number) return false;
      return targetKeys.has(`${file}\0${hash}`);
    });
    if (!coversTarget) continue;

    const commission = relativeRecord.split('/')[0];
    const folderPrefix = `${prefix}${commission}/`;
    const rounds = [];
    for (const line of lines) {
      if (!line.startsWith('Round:')) continue;
      const match = finalReviewRoundLine.exec(line);
      if (!match) {
        reject(
          `Malformed Round line in ${recordPath}: "${line}".`,
          `Write the governing round page path on its own line as "Round: ${folderPrefix}<round-page>.md" with no extra text or spaces.`,
        );
      }
      rounds.push(match[1]);
    }
    if (rounds.length > 1) {
      reject(
        `Multiple Round lines in ${recordPath}; expected exactly one.`,
        `Keep exactly one "Round: <path>" line in ${recordPath} naming the round page that governs this Opening.`,
      );
    }

    if (!rounds.length) {
      for (const [path, pageEntry] of route.mergeFiles) {
        if (!path.startsWith(folderPrefix)) continue;
        const rel = path.slice(folderPrefix.length);
        if (rel.includes('/') || finalReviewRecordName.test(`${commission}/${rel}`)) continue;
        if (roundPageName.test(rel) && !/^100644 blob /.test(pageEntry ?? '')) {
          reject(
            `Round page ${path} is not a plain file (100644 blob).`,
            `Commit ${path} as a regular 100644 file in the Opening.`,
          );
        }
        if (!rel.endsWith('.md') || !/^100644 blob /.test(pageEntry ?? '')) continue;
        const pageText = blob(oid(pageEntry)).toString('utf8').replaceAll('\r\n', '\n');
        if (/^Session:/m.test(pageText)) {
          reject(
            `Missing Round line in ${recordPath}: commission folder ${folderPrefix} contains ${path} with Session lines.`,
            `Add a standalone line "Round: ${folderPrefix}<round-page>.md" to ${recordPath} naming the round page that governs this Opening.`,
          );
        }
      }
      continue;
    }

    const roundPath = rounds[0];
    const inside = roundPath.startsWith(folderPrefix) ? roundPath.slice(folderPrefix.length) : null;
    if (!inside || inside.includes('/') || inside.includes('\\') || !roundPath.endsWith('.md') || finalReviewRecordName.test(`${commission}/${inside}`)) {
      reject(
        `Round line in ${recordPath} must name a markdown round page directly inside ${folderPrefix}: got "${roundPath}".`,
        `Set "Round: ${folderPrefix}<round-page>.md" to the plain round page in the same commission folder as ${recordPath}.`,
      );
    }
    const roundEntry = route.mergeFiles.get(roundPath);
    if (!/^100644 blob /.test(roundEntry ?? '')) {
      reject(
        `Round page ${roundPath} named in ${recordPath} is missing or not a plain file (100644 blob).`,
        `Commit ${roundPath} as a regular 100644 file in the Opening before citing it in ${recordPath}.`,
      );
    }
    const roundText = blob(oid(roundEntry)).toString('utf8').replaceAll('\r\n', '\n');
    const sessions = [];
    const seenAuths = new Set();
    for (const line of roundText.split('\n')) {
      if (!line.startsWith('Session:')) continue;
      const match = roundSessionLine.exec(line);
      if (!match) {
        reject(
          `Malformed Session line in ${roundPath}: "${line}".`,
          `Use the exact form "Session: auth-<digits> <name>" with no spaces in <name>.`,
        );
      }
      const [, authId, name] = match;
      if (seenAuths.has(authId)) {
        reject(
          `Duplicate Session authorization ${authId} in ${roundPath}.`,
          `Give each Session line in ${roundPath} its own distinct auth-<digits> authorization.`,
        );
      }
      seenAuths.add(authId);
      sessions.push({ authId, name });
    }
    if (!sessions.length) {
      reject(
        `Named round page ${roundPath} in ${recordPath} has no Session lines.`,
        `List at least one session on its own line as "Session: auth-<digits> <name>" in ${roundPath}.`,
      );
    }
    for (const { authId, name } of sessions) {
      const candidates = [
        `${folderPrefix}authorizations/${authId}-record.md`,
        `${folderPrefix}authorizations/${authId}-record-reserve.md`,
      ];
      const counted = candidates.some(candidate => {
        if (!workSet.has(candidate)) return false;
        const recordEntry = route.mergeFiles.get(candidate);
        if (!/^100644 blob /.test(recordEntry ?? '')) return false;
        const recordText = blob(oid(recordEntry)).toString('utf8').replaceAll('\r\n', '\n');
        return generalprobeDone.test(recordText) && !generalprobeInvalid.test(recordText);
      });
      if (!counted) {
        reject(
          `Missing counting Generalprobe session record for ${authId} ${name} declared in ${roundPath}.`,
          `Land a plain (100644) counting runner record at ${folderPrefix}authorizations/${authId}-record.md or ${folderPrefix}authorizations/${authId}-record-reserve.md.`,
        );
      }
    }
  }
}

function checkOpened(work, route, unit) {
  const targets = work.filter(path => needsPreview(path, unit, route.mergeFiles));
  if (!targets.length) return;
  const played = generalprobedTexts(work, route, unit);
  const reviewed = finalReviewedTexts(work, route, unit);
  const targetKeys = new Set();
  for (const path of targets) {
    const actual = createHash('sha256').update(blob(oid(route.mergeFiles.get(path)))).digest('hex');
    const key = `${path}\0${actual}`;
    targetKeys.add(key);
    if (!played.has(key)) {
      reject(
        `Missing counting Generalprobe session record for ${path} (SHA-256 ${actual}).`,
        `Have the Stage Manager land the counting runner record(s) binding ${path} at SHA-256 ${actual} under ${unit}/commissions/<round>/authorizations/ (auth-*-record*.md).`,
      );
    }
    if (!reviewed.has(key)) {
      const pr = route.number ?? '<number>';
      reject(
        `Missing valid Critic final-review record for ${path} (SHA-256 ${actual}) naming both judgements (text and stage) at two distinct comments on Opening #${pr}.`,
        `Add a plain final-review record under ${unit}/commissions/<round>/final-review-record*.md containing standalone lines "Final review: text ${path} ${actual} pull ${pr} comment <id>" and "Final review: stage ${path} ${actual} pull ${pr} comment <id>" with two distinct comment IDs on this Opening.`,
      );
    }
  }
  checkRoundCompleteness(work, route, unit, targetKeys);
}

function checkNewRoute(route, paths) {
  const { from, to, baseSha, headSha, merge, defaultBranch, sameRepository, baseFiles, mergeFiles } = route;
  const opening = to === defaultBranch && from.startsWith('rehearsal/');
  const target = opening ? from : to;
  requireBranch(target, 'rehearsal');
  const hotfix = from.startsWith('hotfix/');
  if (!opening && from === defaultBranch) reject('Casting requires a separate source branch.', registeredRoute);
  const topic = opening ? null : requireBranch(from, hotfix ? 'hotfix' : 'workshop').at(-1);
  route.defaultTip = requiredDefaultTip(route);
  const { defaultTip } = route;
  const defaultFiles = route.defaultFiles = baseSha === defaultTip ? baseFiles : filesAt(defaultTip);
  const records = registrationsAt(defaultFiles);
  const record = records.get(target);
  registrationInfo(record);
  if (!record || record.spent || record.withdrawn) {
    reject('The Rehearsal has no live registration on the default tip.', registeredRoute);
  }
  const manifest = record.manifest && manifestAt(record.manifest, defaultFiles);
  const unit = manifest ? undefined : requireUnit(record, false, defaultFiles);
  let expected;
  if (manifest) {
    checkManifestUse(manifest.path, records, 1);
    expected = planManifest(manifest, defaultFiles, defaultFiles, records, defaultTip);
  }
  const checkWork = (work, files, candidate) => {
    if (manifest) checkManifestDiff(expected, files, work, candidate);
    else checkUnitPaths(work, unit);
  };
  if (opening) {
    if (!sameRepository || baseSha !== defaultTip) {
      reject('Opening requires the current default tip and a same-repository Rehearsal.', 'Refresh the Opening and rerun the check.');
    }
    const work = paths.filter(path => path !== record.path);
    checkWork(work, mergeFiles, merge);
    const goesOn = standing(record) && mergeFiles.get(record.path) === defaultFiles.get(record.path);
    if (!work.length || !(goesOn || addsMark(record, mergeFiles.get(record.path), 'spent') &&
        filesAt(headSha).get(record.path) === mergeFiles.get(record.path))) {
      reject('Opening requires unit work and its own Closing Casting mark.', 'Complete the Closing Casting before Opening.');
    }
    if (!manifest) checkPreservation(work, route, unit, true);
    requireCompany(unit, mergeFiles);
    if (!manifest) checkOpened(work, route, unit);
    return 'Opening';
  }

  const basis = mergeBasis(baseSha, defaultTip);
  const baseRegistration = baseFiles.get(record.path);
  const closed = addsMark(record, baseRegistration, 'spent');
  if (!hotfix && topic.startsWith('sync-')) {
    const work = changedPaths(basis, baseSha).filter(path => path !== record.path || !closed);
    if (closed) {
      checkWork(work, baseFiles, baseSha);
      checkPureSync(route, record, basis, defaultFiles);
    }
    const result = syncRoute(route, paths, unit, topic, closed ? record.path : undefined, manifest);
    if (result && manifest) {
      const syncedWork = changedPaths(defaultTip, merge).filter(path => path !== record.path || !closed);
      if (work.length || syncedWork.length) {
        checkWork(work, baseFiles, baseSha);
        checkWork(syncedWork, mergeFiles, merge);
      }
    }
    if (result) return result;
    reject('The Workshop topic requires a valid Sync.', 'Merge the current default tip into the Rehearsal tip.');
  }
  if (bringsDefaultHistory(headSha, defaultTip, baseSha)) {
    reject('Hidden merge of the default branch;', 'use a Sync, or start the Workshop from the Rehearsal.');
  }
  // Ruling X13 (#278, step C), as the Owner changed it (company/141): a Casting, Closing Casting or Hotfix may be brought
  // current by merging its own base, which keeps the names of its commits. Any other merge could hide another line.
  const strange = git('rev-list', '--merges', `${baseSha}..${headSha}`).split('\n').filter(Boolean)
    .find(sha => !onlyTakesInBase(sha, baseSha));
  if (strange) {
    reject(`A Casting, Closing Casting or Hotfix must not contain merge commits, except one that takes in its own Rehearsal and changes nothing else. ${strange.slice(0, 7)} is another one.`,
      'Merge only the Rehearsal into the Workshop (on GitHub, Update branch). If the two conflict, rebase the Workshop onto the Rehearsal tip.');
  }
  refuseOtherRehearsal(route);

  if (closed) reject('The Rehearsal is closed.', 'Only a pure Sync or Opening can proceed.');

  const close = !hotfix && topic === 'close';
  const total = changedPaths(basis, merge);
  if (close) {
    if (baseRegistration !== defaultFiles.get(record.path)) {
      reject('Closing Casting requires the registration on the Rehearsal.', 'A Sync must bring the registration in first.');
    }
    const work = changedPaths(basis, baseSha);
    checkWork(work, baseFiles, baseSha);
    if (!sameRepository || !work.length || paths.length !== 1 || paths[0] !== record.path ||
        !addsMark(record, mergeFiles.get(record.path), 'spent')) {
      reject('Closing Casting requires existing in-unit work and only its own spent mark.',
        'Cast the work first, then add only the spent mark from a same-repository Workshop.');
    }
    if (!manifest) checkUnitPaths(total.filter(path => path !== record.path), unit);
    requireCompany(unit, mergeFiles);
    return 'Closing Casting';
  }
  if (!paths.length) reject('The proposed merge changes no files.', 'Close the empty PR or add an in-unit change.');
  if (manifest) {
    manifestRule(!hotfix && !changedPaths(basis, baseSha).length,
      'One Casting must carry the whole manifest into an unchanged Rehearsal.');
    checkWork(total, mergeFiles, merge);
    return 'Casting';
  }
  checkUnitPaths(changedPaths(basis, baseSha), unit);
  checkUnitPaths(total, unit);
  checkUnitPaths(paths, unit);
  if (hotfix && ![...baseFiles.keys()].some(path => insideUnit(path, unit))) {
    reject('Hotfix Casting requires an existing unit.', 'Use a Workshop branch for a new unit.');
  }
  checkPreservation(paths, route, unit, !hotfix);
  checkPreviewed(paths, route, unit);
  return hotfix ? 'Hotfix Casting' : 'Casting';
}

// A merge queue asks for the same verdict once more, on the commit that would land: the current default tip and one pull
// request. Its event names only the number. Where the change comes from, repository and branch, stands in GitHub's record of
// that pull request, which the workflow has read. The record has to agree with the event and with the repository in every
// point, and then the pull request is judged by the branch and repository that it names.
function queuedPullRequest({ merge_group: group, repository }, merge) {
  const defaultBranch = repository?.default_branch;
  const prefix = `refs/heads/gh-readonly-queue/${defaultBranch}/pr-`;
  const named = typeof group.head_ref === 'string' && group.head_ref.startsWith(prefix) &&
    /^([1-9]\d*)-[0-9a-f]{40}(?![\s\S])/.exec(group.head_ref.slice(prefix.length));
  if (!named || group.base_ref !== `refs/heads/${defaultBranch}` || group.head_sha !== merge || !commit.test(merge)) {
    reject('The merge queue did not name one pull request into the default branch.', 'Take the pull request out of the queue and add it again.');
  }
  const [tip, sha, ...more] = git('show', '-s', '--format=%P', merge).trim().split(' ');
  if (!sha || more.length || tip !== group.base_sha || tip !== requiredDefaultTip({ defaultBranch })) {
    reject('The queued merge is not the default tip with one pull request.', 'The queue builds one pull request at a time. Add it again.');
  }
  const number = Number(named[1]);
  const { base, head } = recordedPullRequest(number, { id: repository.id, defaultBranch, sha });
  const remote = 'refs/remotes/origin/';
  if (head.repo.id === repository.id && !git('for-each-ref', '--points-at', sha, '--format=%(refname)', remote)
    .split('\n').includes(`${remote}${head.ref}`)) {
    reject(`The branch ${JSON.stringify(head.ref)} doesn't stand at the queued head.`, 'Add the pull request again from its current branch.');
  }
  return { repository, number, pull_request: {
    base: { sha: tip, ref: base.ref, repo: { id: base.repo.id } }, head: { sha, ref: head.ref, repo: { id: head.repo.id } } } };
}

function recordedPullRequest(number, { id, defaultBranch, sha }) {
  const refuse = why => reject(`GitHub's record of the queued pull request ${why}.`, 'Take the pull request out of the queue and add it again.');
  let pull;
  try {
    pull = JSON.parse(readFileSync(process.env.QUEUED_PULL_REQUEST, 'utf8'));
  } catch {
    refuse('could not be read');
  }
  if (pull?.number !== number) refuse('has another number or none');
  if (pull.state !== 'open') refuse('does not say that it is open');
  if (!Number.isInteger(id) || pull.base?.repo?.id !== id || pull.base.ref !== defaultBranch) refuse('names another target');
  if (pull.head?.sha !== sha) refuse('names another head');
  if (!Number.isInteger(pull.head.repo?.id) || typeof pull.head.ref !== 'string' || !pull.head.ref) refuse('does not say where the change comes from');
  return pull;
}

function check(received, merge) {
  const event = received.merge_group ? queuedPullRequest(received, merge) : received;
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
  const updateList = route.sameRepository && route.to === defaultBranch && branchParts(route.from, 'rigging') &&
    paths.some(path => path === sharedCopiesPath || path.startsWith(`${sharedCopiesPath}/`));
  const retirementPaths = updateList ? checkSharedCopies(route, true) : undefined;
  const name = judgeRoute(route, paths, retirementPaths);
  if (!updateList) checkSharedCopies(route, false);
  for (const note of checkStated(route, paths, event.repository?.full_name ?? process.env.GITHUB_REPOSITORY)) console.log(note);
  return name;
}

// What a delivered file states about other files, in its front matter or as YAML: the hash of a file, and the commit a
// pin names. A pin of this repository must name a commit that lands with it. A hash stated beside a path must match that
// file in the version the file pins, as the runner reads it, and where it pins nothing, as it lands. Nothing on the web or on somebody's machine can be looked at here, and the check says so instead of guessing.
const statedLine = /^( *)(- )?([A-Za-z0-9_-]+):[ \t]*(.*?)[ \t]*$/;
const statedHash = /^[a-f0-9]{64}$/i;
const unquote = value => {
  if (value.startsWith('"')) { try { return JSON.parse(value); } catch { return value; } }
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'");
  return value.replace(/[ \t]+#.*$/, '');
};

/** The mappings of a YAML text, each with its own keys and plain values, so that a key is read beside its neighbours. */
export function statedMappings(text) {
  const stack = [];
  const all = [];
  for (const line of text.replaceAll('\r\n', '\n').split('\n')) {
    const found = statedLine.exec(line);
    if (!found || line.trimStart().startsWith('#')) continue;
    const [, spaces, dash, key, value] = found;
    const indent = spaces.length + (dash ? 2 : 0);
    while (stack.length && stack.at(-1).indent > indent) stack.pop();
    if (dash && stack.at(-1)?.indent === indent) stack.pop();
    if (dash || !stack.length || stack.at(-1).indent < indent) {
      const mapping = { indent, keys: {} };
      stack.push(mapping);
      all.push(mapping);
    }
    stack.at(-1).keys[key] = unquote(value);
  }
  return all;
}

function frontMatter(path, text) {
  if (/\.ya?ml$/i.test(path)) return text;
  const lines = text.replaceAll('\r\n', '\n');
  if (!lines.startsWith('---\n')) return undefined;
  const end = lines.indexOf('\n---\n', 3);
  return end < 0 ? undefined : lines.slice(4, end);
}

const hasCommit = sha => {
  try { git('cat-file', '-e', `${sha}^{commit}`); return true; } catch { return false; }
};

/** Refuses a pin outside what lands and a hash that doesn't match its file. Returns what couldn't be looked at. */
export function checkStated(route, paths, repository) {
  const notes = [];
  for (const path of paths) {
    if (isPostPath(path) || isItemPath(path) || isMeetingPath(path) || isRegisterPath(path)) continue;
    const entry = route.mergeFiles.get(path);
    if (!/\.(?:md|ya?ml)$/i.test(path) || !isRegularFile(entry)) continue;
    const yaml = frontMatter(path, blob(oid(entry)).toString('utf8'));
    if (yaml === undefined) continue;
    const mappings = statedMappings(yaml);
    const ours = keys => commit.test(keys.commit ?? '') && repository && keys.repo?.toLowerCase() === repository.toLowerCase();
    const pinned = mappings.find(({ keys }) => ours(keys) && !keys.path)?.keys.commit;
    for (const { keys } of mappings) {
      if (commit.test(keys.commit ?? '') && keys.repo) {
        if (!repository) notes.push(`Delivery check couldn't look: ${path} pins ${keys.commit} of ${keys.repo}, and the repository isn't known here.`);
        else if (keys.repo.toLowerCase() !== repository.toLowerCase()) notes.push(`Delivery check couldn't look: ${path} pins ${keys.commit} of another repository, ${keys.repo}.`);
        else if (!hasCommit(keys.commit) || !isAncestor(keys.commit, route.merge)) {
          reject(`${path} pins ${keys.commit}, which isn't in what this pull request lands.`,
            'Pin a commit the head contains. After a cherry-pick or a rebase, that is the copy on this branch, not the original.');
        }
      }
      for (const [key, value] of Object.entries(keys)) {
        if (!(key === 'sha256' || /[_-]sha256$/.test(key)) || !statedHash.test(value)) continue;
        if (key !== 'sha256' || !keys.path) {
          const source = keys.scan ?? keys.url ?? keys.script ?? keys.source;
          notes.push(`Delivery check couldn't look: ${path} states ${key} ${value.slice(0, 12)}… for ${source ? JSON.stringify(source) : 'something'} that is no file of this repository.`);
          continue;
        }
        const at = commit.test(keys.commit ?? '') ? keys.commit : pinned;
        if (at && !hasCommit(at)) {
          notes.push(`Delivery check couldn't look: ${path} states the hash of ${keys.path} at ${at}, a commit this repository doesn't have.`);
          continue;
        }
        const file = at ? gitPaths('ls-tree', '-z', at, '--', keys.path)[0] : route.mergeFiles.get(keys.path);
        const fileEntry = at ? file?.slice(0, file.indexOf('\t')) : file;
        if (!isRegularFile(fileEntry)) {
          // A file that was never in the repository at that version stays on somebody's machine or another branch.
          notes.push(`Delivery check couldn't look: ${path} states the hash of ${keys.path}, which is no file of this repository ${at ? `at ${at}` : 'in what this pull request lands'}.`);
          continue;
        }
        const actual = createHash('sha256').update(blob(oid(fileEntry))).digest('hex');
        if (actual !== value.toLowerCase()) {
          reject(`${path} states ${value} for ${keys.path}, and the file ${at ? `at ${at}` : 'that lands'} has ${actual}.`,
            'State the hash of the file as it is, or bring the file back to what was hashed.');
        }
      }
    }
  }
  return notes;
}

// Behind the door of a unit there must be something to see.
function checkDoors({ mergeFiles }, paths) {
  for (const path of paths) {
    const unit = mergeFiles.has(path) && doorOf(path)?.unit;
    if (unit && ![...mergeFiles.keys()].some(file => file.startsWith(`${unit}/`) && !doorOf(file) &&
        !file.startsWith(`${unit}/commissions/`))) {
      reject(`The door ${JSON.stringify(path)} opens on an empty unit.`, 'Bring the door in with or after the first text.');
    }
  }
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

function judgeRoute(route, paths, retirementPaths) {
  const { defaultBranch } = route;
  const { from, to } = route;
  refuseOldCollector(from);
  refuseOldCollector(to);
  if (from.startsWith('workshop/')) requireBranch(from, 'workshop');
  if (from.startsWith('rehearsal/')) requireBranch(from, 'rehearsal');
  if (to === postQueue || to === engagementQueue) return checkSent(route, paths);
  if (queueName.test(to)) reject(`Nothing goes into ${JSON.stringify(to)} by pull request.`, `Push a record to ${itemQueue} directly. Only letters and lines of ${engagementQueue} may also come by pull request.`);
  if (from === postQueue) return checkPost(route, paths);
  if (from === itemQueue) return checkItems(route, paths);
  if (from === engagementQueue) reject(`${engagementQueue} never lands.`, engagementRoute);
  if (queueName.test(from)) reject(`${JSON.stringify(from)} is no queue.`, `There are exactly three, ${postQueue}, ${itemQueue} and ${engagementQueue}, and no other queues.`);
  if (/^meeting(?:\/|(?![\s\S]))/i.test(to)) reject(`Nothing goes into ${JSON.stringify(to)} by pull request.`, 'Push your file of the meeting to its branch with a plain commit.');
  if (/^meeting(?:\/|(?![\s\S]))/i.test(from)) {
    const name = meetingBranch.exec(from)?.[1];
    if (!name) reject(`${JSON.stringify(from)} is no meeting.`, 'A meeting branch is meeting/<name>, with small letters, digits and single hyphens.');
    return checkMeeting(route, paths, name);
  }
  if (/^register(?:\/|(?![\s\S]))/i.test(to)) reject(`Nothing goes into ${JSON.stringify(to)} by pull request.`, registerRoute);
  if (/^register(?:\/|(?![\s\S]))/i.test(from)) {
    if (!registerBranch.test(from)) reject(`${JSON.stringify(from)} is no branch for the register.`, 'It is register/<name>, with small letters, digits and single hyphens.');
    return checkRegister(route, paths);
  }
  const engagement = paths.find(isEngagementPath);
  if (engagement) reject(`${JSON.stringify(engagement)} is an engagement.`, engagementRoute);
  const queued = paths.filter(path => isPostPath(path) || isItemPath(path) || isMeetingPath(path) || isRegisterPath(path));
  // A Sync carries the letters, records, meetings and lines that have arrived. No other route brings, changes or removes one.
  const arrived = queued.length ? filesAt(requiredDefaultTip(route)) : undefined;
  const stray = queued.find(path => to === defaultBranch || route.mergeFiles.get(path) !== arrived.get(path));
  if (stray) reject(`${JSON.stringify(stray)} is ${isPostPath(stray) ? 'a letter' : isItemPath(stray) ? 'a record of a commission' : isMeetingPath(stray) ? 'part of a meeting' : 'a line of the register'}.`, isPostPath(stray) ? postRoute : isItemPath(stray) ? itemRoute : isMeetingPath(stray) ? meetingRoute : registerRoute);
  if (from.startsWith('commission/')) {
    if (to !== defaultBranch) reject('Registration requires the default branch.', `Target ${defaultBranch}.`);
    route.defaultTip = requiredDefaultTip(route);
    if (route.baseSha !== route.defaultTip) {
      reject('Registration requires the current default tip.', 'Refresh the PR and rerun the check.');
    }
    return checkRegistration(route, paths);
  }
  if ((to.startsWith('rehearsal/') && to !== defaultBranch) || (to === defaultBranch && from.startsWith('rehearsal/'))) {
    return checkNewRoute(route, paths);
  }
  const manifestChanges = paths.filter(path => manifestDirectory.test(path) &&
    !['delivery/relocations/README.md', 'delivery/transitions/README.md'].includes(path));
  if (manifestChanges.length) return landManifest(route, paths);
  const isRegistryPath = path => path === 'delivery/units.json' || path.startsWith('delivery/units.json/');
  const registryChange = paths.some(isRegistryPath);
  if (registryChange && !paths.every(isRegistryPath) &&
      from.startsWith('rigging/') && to === defaultBranch && route.sameRepository) {
    reject('Split this PR because a registry change travels alone.',
      'For a structural change, use two steps: land a compatible checker, then land the registry.');
  }
  if (paths.some(isCommissionPath)) {
    reject('Only a commission route or its Closing Casting and Opening can change registrations.',
      'Create or withdraw the registration through its commission branch.');
  }
  const folder = scopeBetween(retirementPaths ? paths.filter(path => !retirementPaths.has(path)) : paths);
  const name = checkRoute(folder, route);
  if (name === 'Rigging') checkDoors(route, paths);
  if (name === 'Rigging' && registryChange) validateProposedRegistry(route.mergeFiles.get('delivery/units.json'));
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
  const from = ref.slice('refs/heads/'.length);
  refuseOldCollector(from);
  if (from.startsWith('workshop/')) requireBranch(from, 'workshop');
  if (from.startsWith('rehearsal/')) requireBranch(from, 'rehearsal');
  const defaultTip = git('rev-parse', `${trackingPrefix}${defaultBranch}`).trim();
  const base = git('merge-base', defaultTip, head).trim();
  const route = { from, headSha: head, sameRepository: true, defaultBranch, remote };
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
  if (from === postQueue || from === itemQueue) {
    console.log(`Delivery guidance: ${from}. ${from === postQueue ? postRoute : itemRoute}`);
    return;
  }
  if (from === engagementQueue) {
    console.log(`Delivery guidance: ${from}. ${engagementRoute}`);
    return;
  }
  if (queueName.test(from)) reject(`${JSON.stringify(from)} is no queue.`, `There are exactly three, ${postQueue}, ${itemQueue} and ${engagementQueue}.`);
  if (meetingBranch.test(from)) {
    console.log(`Delivery guidance: ${from}. ${meetingRoute}`);
    return;
  }
  if (/^(rehearsal|commission|rigging|register)\//.test(from)) {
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
  if (incoming && workshop?.at(-1).startsWith('sync-')) {
    const candidates = live.map(record => record.rehearsal);
    const targets = candidates.filter(target => trackedTip(target) === parent);
    if (!targets.length && candidates.length === 1 && !trackedTip(candidates[0])) {
      targets.push(candidates[0]);
    }
    if (targets.length === 1) {
      const [to] = targets;
      console.log(`Delivery guidance: ${from} → ${to} (${judgeAdvice(to, parent)}).`);
      return;
    }
    reject('Sync advice requires one registered target at its first parent.', 'Refresh remote-tracking Rehearsals or specify the target in the PR.');
  }
  const paths = changedPaths(base, head);
  if (workshop) {
    const files = filesAt(defaultTip);
    const candidates = live.filter(record => record.manifest).filter(record => {
      const { paths: declared } = manifestAt(record.manifest, files);
      return declared.size === paths.length && paths.every(path => declared.has(path));
    });
    if (candidates.length === 1) {
      const [{ rehearsal, manifest }] = candidates;
      console.log(`Delivery guidance: ${manifest} → ${rehearsal} (${judgeAdvice(rehearsal)}).`);
      return;
    }
  }
  const folder = scopeBetween(paths);
  if (!folder) {
    console.log(`Delivery guidance: Delivery infrastructure → ${defaultBranch} (${judgeAdvice(defaultBranch)}).`);
    return;
  }
  const records = live.filter(record => record.unit === folder);
  if (records.length === 1 && /^(workshop|hotfix)\//.test(from)) {
    const [{ rehearsal }] = records;
    // Without the tracked Rehearsal, the default tip stands in. Merges the Rehearsal already holds would then
    // look like the Workshop's own, so that refusal asks for the Rehearsal instead (#291).
    let verdict;
    try {
      verdict = judgeAdvice(rehearsal);
    } catch (error) {
      if (!trackedTip(rehearsal) && /must not contain merge commits/.test(error.message)) {
        reject('Casting advice requires the registered Rehearsal tip.', 'Fetch the Rehearsal first.');
      }
      throw error;
    }
    console.log(`Delivery guidance: ${folder} → ${rehearsal} (${verdict}).`);
    return;
  }
  requireBranch(from, from.startsWith('hotfix/') ? 'hotfix' : 'workshop');
  const next = records.length ? `Rehearsals: ${records.map(record => record.rehearsal).join(', ')}.` :
    'Register a commission on the default branch through commission/<commission>.';
  console.log(`Delivery guidance: ${folder} → workshop/<area>/<scope>/<change> into its registered Rehearsal. ${next}`);
}

export function manifestTool([action, ...args]) {
  const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
  const resolveCommit = ref => git('rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`).trim();
  const loadAt = tip => {
    registry = parseRegistry(git('show', `${tip}:delivery/units.json`));
    return filesAt(tip);
  };
  if (action === 'generate' && args.length === 4) {
    const [commission, ref, moveList, prefixMap] = args;
    const baseline = resolveCommit(ref);
    const files = loadAt(baseline);
    const moves = readJson(moveList);
    const prefixes = readJson(prefixMap);
    const protection = new Map();
    const edits = moves.filter(({ from }) => {
      if (!prefixes.length) return false;
      const entry = files.get(from);
      if (!isRegularFile(entry) || protectedManifestPath(from, files, protection)) return false;
      const bytes = blob(oid(entry));
      return !replacePrefixes(bytes, prefixes).equals(bytes);
    }).map(({ from }) => ({ from, prefixes }));
    const data = { kind: 'relocation', commission, baseline, moves, edits, consumers: [] };
    const path = `delivery/relocations/${owningUnit(moves[0].to)}/${commission}.json`;
    planManifest(parseManifest(data, path), files, files, registrationsAt(files), baseline);
    return data;
  }
  if (action === 'reverse' && (args.length === 3 || args.length === 4)) {
    const [reverses, commission, ref, consumerList] = args;
    const baseline = resolveCommit(ref);
    const files = loadAt(baseline);
    const original = manifestAt(reverses, files);
    manifestRule(original.data.kind === 'relocation', 'Supply an original relocation manifest.');
    const data = { kind: 'reverse', commission, reverses, baseline, ...inverseMoveLists(original.data),
      consumers: consumerList ? readJson(consumerList) : [] };
    const path = `delivery/relocations/${owningUnit(data.moves[0].to)}/${commission}.json`;
    planManifest(parseManifest(data, path), files, files, registrationsAt(files), baseline);
    return data;
  }
  if (action === 'verify' && (args.length === 2 || args.length === 3)) {
    const [path, ref, proposed] = args;
    const tip = resolveCommit(ref);
    const files = loadAt(tip);
    manifestRule(validManifestPath(path) && (relocationPath.test(path) || transitionPath.test(path)),
      'Supply the repository-relative manifest path.');
    const manifest = files.has(path) ? manifestAt(path, files) : decodeManifest(path, readFileSync(path));
    const expected = planManifest(manifest, files, files, registrationsAt(files), tip);
    const sources = new Set(manifest.data.moves?.map(move => move.from));
    const folders = [...new Set([...sources].map(from => owningUnit(from) ?? posix.dirname(from)))];
    const candidate = proposed && resolveCommit(proposed);
    const after = candidate ? filesAt(candidate) : files;
    const remaining = [...after.keys()].filter(file => (candidate || !sources.has(file)) &&
      folders.some(folder => file.startsWith(`${folder}/`))).sort();
    const report = remaining.length ? `\nFiles remaining under source folders:\n${remaining.join('\n')}` : '';
    if (proposed) {
      try {
        checkManifestDiff(expected, after, changedPaths(tip, candidate), candidate);
      } catch (error) {
        error.message += report;
        throw error;
      }
    }
    return `Manifest verified.${report}`;
  }
  throw new Error('Usage: manifest.mjs generate <commission> <baseline> <moves.json> <prefixes.json>\n' +
    '       manifest.mjs reverse <original-manifest-path> <commission> <default-tip> [consumers.json]\n' +
    '       manifest.mjs verify <manifest-path> <default-tip> [proposed-commit]');
}

let registry;
let reportedRegistration = false;
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) runChecker();

function runChecker() {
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
}
