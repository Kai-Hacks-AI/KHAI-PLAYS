import { createHash } from 'node:crypto';
import { posix } from 'node:path';

export class RelocationFailure extends Error {}
export class CannotJudge extends Error {}

const isCommit = value => typeof value === 'string' && /^[a-f0-9]{40}$/u.test(value);
const isPath = value => typeof value === 'string' && !/[\\\x00-\x1f\x7f]/u.test(value) &&
  value.split('/').every(part => part && part !== '.' && part !== '..' && part.toLowerCase() !== '.git');
const inUnit = (path, unit) => path.startsWith(`${unit}/`);
const isTree = entry => entry?.startsWith('040000 ');
const mode = entry => entry?.split(' ')[0];
const blobId = entry => entry?.split(' ')[2];
const isBlob = entry => entry?.split(' ')[1] === 'blob';
export const isRegularBlob = entry => isBlob(entry) && ['100644', '100755'].includes(mode(entry));
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const hasKeys = (value, keys) => object(value) && Object.keys(value).length === keys.length &&
  keys.every(key => Object.hasOwn(value, key));
const digestPath = path => posix.basename(path) === 'raw-sha256.txt';

function requireRule(condition, message) {
  if (!condition) throw new RelocationFailure(message);
}

function checkerRule(rules, name) {
  if (typeof rules?.[name] !== 'function') {
    throw new CannotJudge(`Checker rule ${name} is unavailable.`);
  }
  return rules[name];
}

// Edit paths always name files in the pre-move tree.
export function parseManifest(manifest, path) {
  const parts = isPath(path) ? path.split('/') : [];
  const filename = parts.at(-1);
  requireRule(parts[0] === 'delivery' && parts[1] === 'relocations' && parts.length >= 5 &&
    filename.endsWith('.json'), 'Expected a manifest under delivery/relocations/<unit>/<commission>.json.');
  const unit = parts.slice(2, -1).join('/');
  const commission = filename.slice(0, -5);

  requireRule(hasKeys(manifest, ['baseline', 'moves', 'edits', 'consumers']) && isCommit(manifest.baseline) &&
    Array.isArray(manifest.moves) && manifest.moves.length > 0 && Array.isArray(manifest.edits) &&
    Array.isArray(manifest.consumers), 'Invalid relocation manifest shape or baseline.');
  const sources = new Set();
  const targets = new Set();
  for (const move of manifest.moves) {
    requireRule(hasKeys(move, ['from', 'to']) && isPath(move.from) && isPath(move.to), 'Invalid move paths.');
    requireRule(inUnit(move.to, unit), `Target ${move.to} is outside destination unit ${unit}.`);
    requireRule(!sources.has(move.from) && !targets.has(move.to), 'Move paths must be unique.');
    sources.add(move.from);
    targets.add(move.to);
  }
  requireRule([...sources].every(path => !targets.has(path)), 'Move sources and targets must be disjoint.');
  const edited = new Set();
  for (const edit of manifest.edits) {
    requireRule(hasKeys(edit, ['file', 'prefixes']) && isPath(edit.file) && object(edit.prefixes) &&
      Object.keys(edit.prefixes).length > 0 && Object.entries(edit.prefixes).every(([from, to]) =>
        from.length > 0 && typeof to === 'string' && to.length > 0 && from !== to &&
        [from, to].every(prefix => Buffer.from(prefix).toString('utf8') === prefix)),
    'Invalid edit file or prefix map.');
    requireRule(!edited.has(edit.file) && !targets.has(edit.file), 'Edit files must name unique pre-move paths.');
    edited.add(edit.file);
  }
  requireRule(manifest.consumers.every(isPath) && new Set(manifest.consumers).size === manifest.consumers.length,
    'Consumer paths must be valid and unique.');
  return { unit, commission };
}

function fileChanges(before, after) {
  return [...new Set([...before.keys(), ...after.keys()])].filter(path => {
    const old = before.get(path);
    const next = after.get(path);
    return (isTree(old) ? undefined : old) !== (isTree(next) ? undefined : next);
  });
}

function requireUnused(manifest, files) {
  for (const { from, to } of manifest.moves) {
    requireRule(isBlob(files.get(from)), `Move source ${from} is missing or is not a blob.`);
    requireRule(!files.has(to), `Move target ${to} already exists.`);
    for (let parent = posix.dirname(to); parent !== '.'; parent = posix.dirname(parent)) {
      requireRule(!files.has(parent) || isTree(files.get(parent)), `Move target ${to} is blocked by ${parent}.`);
    }
  }
  for (const { file } of manifest.edits) {
    requireRule(isRegularBlob(files.get(file)), `Edit file ${file} must be a regular file.`);
  }
}

export function validateManifest(manifest, { manifestPath, current, head, git, rules }) {
  const { unit, commission } = parseManifest(manifest, manifestPath);
  const before = git.tree(current);
  requireUnused(manifest, before);
  const owningUnit = checkerRule(rules, 'owningUnit');
  const isSlug = checkerRule(rules, 'isSlug');
  requireRule(isSlug(commission), `Invalid commission ${commission}.`);
  for (const { from, to } of manifest.moves) {
    requireRule(owningUnit(from, true), `Move source ${from} belongs to no unit.`);
    requireRule(owningUnit(to, false) === unit, `Invalid destination unit ${unit} for ${to}.`);
  }
  const targets = new Map(manifest.moves.map(({ from, to }) => [from, to]));
  const protectedByUnit = new Map();
  for (const { file } of manifest.edits) {
    for (const path of new Set([file, targets.get(file) ?? file])) {
      const owner = owningUnit(path, true);
      requireRule(owner, `Edit path ${path} belongs to no unit.`);
      if (!protectedByUnit.has(owner)) {
        protectedByUnit.set(owner, checkerRule(rules, 'preservationAt')(before, owner, git.blob));
      }
      requireRule(!protectedByUnit.get(owner)(path), `Protected file ${path} cannot be edited.`);
    }
  }
  checkerRule(rules, 'checkCaseCollisions')(
    [...targets.values(), ...manifest.edits.map(({ file }) => targets.get(file) ?? file)], git.tree(head));
}

function watched(manifest) {
  return new Set([
    ...manifest.moves.map(({ from }) => from),
    ...manifest.edits.map(({ file }) => file),
    ...manifest.consumers,
  ]);
}

function compareBaseline(manifest, paths, reference, git) {
  const baseline = git.tree(manifest.baseline);
  const tree = git.tree(reference);
  for (const path of paths) {
    requireRule(baseline.get(path) === tree.get(path), `Stale baseline at ${path}.`);
  }
}

export function staleBaseline(manifest, { current, git }) {
  compareBaseline(manifest, watched(manifest), current, git);
}

// Scan only the original bytes so replacements never cascade.
function replacePrefixes(bytes, prefixes) {
  const pairs = Object.entries(prefixes).map(pair => pair.map(value => Buffer.from(value)))
    .sort(([a], [b]) => b.length - a.length);
  const chunks = [];
  let start = 0;
  for (let offset = 0; offset < bytes.length;) {
    const pair = pairs.find(([from]) => bytes.subarray(offset, offset + from.length).equals(from));
    if (!pair) {
      offset++;
      continue;
    }
    const [from, to] = pair;
    chunks.push(bytes.subarray(start, offset), to);
    offset += from.length;
    start = offset;
  }
  chunks.push(bytes.subarray(start));
  return Buffer.concat(chunks);
}

function verifyDigests(manifest, after, git, rules) {
  const digests = [...after.keys()].filter(digestPath);
  if (!digests.length) return;
  const owningUnit = checkerRule(rules, 'owningUnit');
  const affected = new Set([
    ...manifest.moves.flatMap(({ from, to }) => [from, to]),
    ...manifest.edits.map(({ file }) => file),
  ].map(path => owningUnit(path, true)).filter(Boolean));
  for (const path of digests) {
    const unit = owningUnit(path, true);
    if (!affected.has(unit)) continue;
    const records = checkerRule(rules, 'validateDigest')(path, after, unit, git.blob);
    for (const { resolved, sha256 } of records) {
      if (!sha256) throw new CannotJudge(`Checker digest records lack hashes for ${path}.`);
      const actual = createHash('sha256').update(git.blob(blobId(after.get(resolved)))).digest('hex');
      requireRule(actual === sha256.toLowerCase(), `Digest mismatch in ${path} for ${resolved}.`);
    }
  }
}

export function byteIdentity(manifest, { current, head, git, rules }) {
  const before = git.tree(current);
  const after = git.tree(head);
  requireUnused(manifest, before);
  const targets = new Map(manifest.moves.map(({ from, to }) => [from, to]));
  const edits = new Map(manifest.edits.map(({ file, prefixes }) => [file, prefixes]));
  const expected = new Set([...targets.keys(), ...targets.values(), ...edits.keys()]);
  const changes = fileChanges(before, after);
  requireRule(changes.length === expected.size && changes.every(path => expected.has(path)),
    'The no-rename diff differs from the declared moves and edits.');
  for (const file of new Set([...targets.keys(), ...edits.keys()])) {
    const old = before.get(file);
    const target = targets.get(file) ?? file;
    const next = after.get(target);
    requireRule(!targets.has(file) || !after.has(file), `Move source ${file} remains in the proposed tree.`);
    requireRule(isBlob(next) && mode(old) === mode(next), `Blob type or mode changed at ${target}.`);
    if (!edits.has(file)) {
      requireRule(blobId(old) === blobId(next), `Moved bytes differ at ${target}.`);
      continue;
    }
    const original = git.blob(blobId(old));
    const replacement = replacePrefixes(original, edits.get(file));
    requireRule(!replacement.equals(original) && replacement.equals(git.blob(blobId(next))),
      `Edit at ${target} does not match its prefix map.`);
  }
  verifyDigests(manifest, after, git, rules);
}

export function syncRule(manifest, { manifestPath, current, incoming, head, git }) {
  const { unit } = parseManifest(manifest, manifestPath);
  const paths = watched(manifest);
  for (const { to } of manifest.moves) paths.add(to);
  compareBaseline(manifest, paths, incoming, git);
  staleBaseline(manifest, { current, git });
  const outside = fileChanges(git.tree(incoming), git.tree(head))
    .find(path => !inUnit(path, unit) && !paths.has(path));
  requireRule(outside === undefined, `Sync differs from incoming Repertoire at ${outside}.`);
}

export function reverseManifest(manifest, { manifestPath, reversePath, current, head, git, rules }) {
  requireRule(isCommit(head), 'Rollback baseline must be a full commit SHA.');
  const context = { manifestPath, current, head, git, rules };
  validateManifest(manifest, context);
  staleBaseline(manifest, context);
  byteIdentity(manifest, context);
  const before = git.tree(current);
  const after = git.tree(head);
  const targets = new Map(manifest.moves.map(({ from, to }) => [from, to]));
  const edits = manifest.edits.map(({ file, prefixes }) => {
    const inverse = Object.fromEntries(Object.entries(prefixes).map(([from, to]) => [to, from]));
    const target = targets.get(file) ?? file;
    requireRule(Object.keys(inverse).length === Object.keys(prefixes).length &&
      replacePrefixes(git.blob(blobId(after.get(target))), inverse).equals(git.blob(blobId(before.get(file)))),
    `Edit at ${target} cannot be reversed by an inverse prefix map.`);
    return { file: target, prefixes: inverse };
  });
  const reverse = {
    baseline: head,
    moves: manifest.moves.map(({ from, to }) => ({ from: to, to: from })),
    edits,
    consumers: [...new Set(manifest.consumers.map(path => targets.get(path) ?? path))],
  };
  validateManifest(reverse, { manifestPath: reversePath, current: head, head: current, git, rules });
  return reverse;
}
