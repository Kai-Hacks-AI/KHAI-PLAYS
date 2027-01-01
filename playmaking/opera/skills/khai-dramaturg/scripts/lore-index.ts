import { posix } from 'node:path';
import GithubSlugger from 'github-slugger';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Nodes } from 'mdast';
import { isMap, parseDocument } from 'yaml';
import { bibliography, fields, list, normalizeText, orcid, publicationKey, record, requiredText } from './lore-identity.ts';
import { blobAtRevision, defaultScope, readSnapshot, type Document, type Snapshot } from './lore-snapshot.ts';

type Declaration = { location: string; field: string };
type Diagnostic = Declaration & {
  code: string; message: string; target?: string; expectedRevision?: string; suppliedRevision?: string;
};
type Edge = { from: string; to: string; kind: string; location: string };
type Heading = { fragment: string; parents: string[]; depth: number };
type Use = { section: string; optional: boolean; url: string; location: string; relative: boolean };
type Relation = { from: string; to: string; kind: 'owner' | 'kind' | 'source'; location: string };
type Parsed = Document & {
  address: string; headings: Heading[]; uses: Use[]; links: string[]; metadata: unknown; lenders: Map<string, Set<string>>;
  docType?: string; owners: string[]; kinds: string[]; sources: string[]; relationProblem?: string; bodyDiffers: string[]; declaredLenders: string[]; frontMatter: boolean;
};
type Target = { address: string; blocked?: boolean };
type Author = { name: string; key?: string };
type Citation = Declaration & { key: string; fallback: string; title: string; year: number; authors: Author[] };

function compare(left: string, right: string) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function ordered<T>(items: Iterable<T>, key: (item: T) => string) {
  return Array.from(items).sort((a, b) => compare(key(a), key(b)));
}

function textOf(node: Nodes): string {
  if ('value' in node) return node.value;
  if ('alt' in node) return node.alt ?? '';
  return 'children' in node ? node.children.map(textOf).join('') : '';
}

function namespace(scope: string) {
  return scope ? `lender:${scope}/` : '';
}

function parseMarkdown(doc: Document): Parsed {
  const { text } = doc;
  const address = namespace(doc.scope) + doc.path;
  const frontmatter = /^(?:\uFEFF)?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m.exec(text);
  const header = frontmatter?.index === 0 ? frontmatter[0] : '';
  const metadata = header ? frontmatter![1] : undefined;
  const body = text.slice(header.length);
  const lineOffset = header.split('\n').length - 1;
  const headings: Heading[] = [];
  const uses: Use[] = [];
  const lenders = new Map<string, Set<string>>();
  const ancestors: Heading[] = [];
  const slugger = new GithubSlugger();
  const tree = fromMarkdown(body);
  for (const node of tree.children) {
    if (node.type === 'heading') {
      while (ancestors.length && ancestors.at(-1)!.depth >= node.depth) ancestors.pop();
      const heading = {
        fragment: slugger.slug(textOf(node)), parents: ancestors.map(parent => parent.fragment), depth: node.depth,
      };
      headings.push(heading);
      ancestors.push(heading);
    }
    if (node.type !== 'list' || node.ordered) continue;
    for (const item of node.children) {
      const paragraph = item.children[0];
      if (paragraph?.type !== 'paragraph') continue;
      const text = textOf(paragraph);
      const lender = /^Lender: ([a-z0-9]+(?:-[a-z0-9]+)*) at ([0-9a-f]{40}|[0-9a-f]{64})$/.exec(text);
      if (lender && ancestors.some(heading => ['estate', 'owner', 'origin'].includes(heading.fragment))) {
        const revisions = lenders.get(lender[1]) ?? new Set<string>();
        revisions.add(lender[2]);
        lenders.set(lender[1], revisions);
      }
      const start = /^Uses \((required|optional)\)(?:\s|$)/.exec(text);
      if (!start) continue;
      const leading = paragraph.children[0];
      const target = paragraph.children[1];
      uses.push({
        section: ancestors.at(-1)?.fragment ?? '',
        optional: start[1] === 'optional',
        url: leading.type === 'text' && /^Uses \((required|optional)\)\s+$/.test(leading.value)
          && target?.type === 'link' ? target.url : '',
        location: `${address}:${lineOffset + (item.position?.start.line ?? 1)}`,
        relative: true,
      });
    }
  }
  const owners: string[] = [];
  const kinds: string[] = [];
  const sources: string[] = [];
  const bodyDiffers: string[] = [];
  const declaredLenders: string[] = [];
  let docType: string | undefined;
  let frontMatter = false;
  let relationProblem: string | undefined;
  if (metadata !== undefined) {
    try { readRelations(); } catch (error) { relationProblem = (error as Error).message; }
  }
  function readRelations() {
    const yaml = parseDocument(metadata as string, { uniqueKeys: true });
    if (!yaml.errors.length && isMap(yaml.contents)) {
      const rawType = yaml.get('type');
      if (typeof rawType === 'string') docType = rawType;
    }
    // One field is enough: from then on the front matter alone declares relations, and body lines may only repeat it.
    const names = ['owner', 'kind', 'uses', 'lenders', 'source'];
    frontMatter = yaml.errors.length ? new RegExp(`^(?:${names.join('|')})[ \\t]*:`, 'm').test(metadata as string)
      : isMap(yaml.contents) && names.some(name => yaml.has(name));
    if (!frontMatter) return;
    if (yaml.errors.length) throw new Error(yaml.errors[0].message);
    const data = yaml.toJS({ maxAliasCount: 0 }) as Record<string, unknown>;
    const bodyUses = uses.splice(0);
    const bodyLenders = new Map(lenders);
    lenders.clear();
    try { readFields(data); } finally { compareBody(bodyUses, bodyLenders); }
  }
  function compareBody(bodyUses: Use[], bodyLenders: Map<string, Set<string>>) {
    const address = (use: Use) => {
      try { return targetAddress(doc, use.url, use.relative); } catch { return 'invalid: ' + use.url; }
    };
    const same = (body: Use, use: Use) => address(body) === address(use) && body.optional === use.optional
      && (!use.section || use.section === body.section);
    if (bodyUses.length) {
      for (const body of bodyUses) if (!uses.some(use => same(body, use))) bodyDiffers.push(`only the body uses ${address(body)}`);
      for (const use of uses) if (!bodyUses.some(body => same(body, use))) bodyDiffers.push(`only the front matter uses ${address(use)}`);
    }
    const revisions = (map: Map<string, Set<string>>) => JSON.stringify(ordered([...map].map(([name, set]) => [name, ...ordered(set, x => x)]), JSON.stringify));
    if (bodyLenders.size && revisions(bodyLenders) !== revisions(lenders)) bodyDiffers.push('the lenders differ');
  }
  function readFields(data: Record<string, unknown>) {
    if ('owner' in data) owners.push(requiredText(data.owner));
    if ('kind' in data) kinds.push(requiredText(data.kind));
    if ('source' in data && requiredText(data.source) !== 'original') sources.push(requiredText(data.source));
    if ('uses' in data) {
      const selection = record(data.uses);
      fields(selection, ['required', 'optional', 'sections']);
      const read = (group: Record<string, unknown>, section: string) => {
        for (const name of Object.keys(group)) {
          if (name !== 'required' && name !== 'optional') continue;
          for (const url of list(group[name] ?? [])) {
            uses.push({ section, optional: name === 'optional', url: requiredText(url), location: address, relative: false });
          }
        }
      };
      for (const key of Object.keys(selection)) {
        if (key === 'required' || key === 'optional') {
          for (const url of list(selection[key] ?? [])) {
            uses.push({ section: '', optional: key === 'optional', url: requiredText(url), location: address, relative: false });
          }
        } else if (key === 'sections') {
          for (const [section, value] of Object.entries(selection.sections === undefined ? {} : record(selection.sections))) {
            if (!headings.some(heading => heading.fragment === section)) throw new Error(`uses.sections: this file has no heading #${section}`);
            const group = record(value);
            fields(group, ['required', 'optional']);
            read(group, section);
          }
        }
      }
    }
    if ('lenders' in data) {
      for (const [name, revision] of Object.entries(record(data.lenders))) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || !/^([0-9a-f]{40}|[0-9a-f]{64})$/.test(requiredText(revision))) {
          throw new Error('lenders: expected <name>: <full Git SHA>');
        }
        lenders.set(name, new Set([revision as string]));
        declaredLenders.push(name);
      }
    }
  }
  const definitions = new Map<string, string>();
  const collectDefinitions = (node: Nodes) => {
    if (node.type === 'definition') {
      const key = node.identifier.toLowerCase();
      if (!definitions.has(key)) definitions.set(key, node.url);
    }
    if ('children' in node) node.children.forEach(collectDefinitions);
  };
  collectDefinitions(tree);
  const links: string[] = [];
  const collectLinks = (node: Nodes) => {
    if (node.type === 'link') links.push(node.url);
    else if (node.type === 'linkReference') {
      const url = definitions.get(node.identifier.toLowerCase());
      if (url !== undefined) links.push(url);
    }
    if ('children' in node) node.children.forEach(collectLinks);
  };
  collectLinks(tree);
  return {
    ...doc, address, headings, uses, links, metadata, lenders, docType, owners, kinds, sources,
    relationProblem, bodyDiffers, declaredLenders, frontMatter,
  };
}

function targetAddress(doc: Document, value: string, relative: boolean): string {
  const source = /^lender:([a-z0-9]+(?:-[a-z0-9]+)*)\/(.+)$/.exec(value);
  if (!source && /^[a-z][a-z0-9+.-]*:/i.test(value)) throw new Error('expected a repository address');
  const [rawPath, rawFragment, ...rest] = (source?.[2] ?? value).split('#');
  if (rest.length || rawPath.includes('?')) throw new Error('invalid path or fragment');
  const path = relative ? decodeURIComponent(rawPath) : rawPath;
  const fragment = rawFragment === undefined ? undefined : decodeURIComponent(rawFragment);
  if (fragment === '' || fragment?.includes('#') || /[\\\u0000-\u001f]/u.test(path) || path.startsWith('/')) {
    throw new Error('invalid path or fragment');
  }
  let resolved = path;
  if (relative && !source) resolved = path ? posix.normalize(posix.join(posix.dirname(doc.path), path)) : doc.path;
  if (!resolved.endsWith('.md') || resolved.split('/').some(part => !part || part === '..' || part === '.')) {
    throw new Error('target escapes the repository or does not name Markdown');
  }
  return namespace(source?.[1] ?? doc.scope) + resolved + (fragment ? '#' + fragment : '');
}

// Every file of a Playhouse or a Play can be borrowed, its own page included. What makes a loan is the front matter that names it, not the name of the file.
const lentFile = /^(playhouses|plays)\/([^/]+)\/.+\.md$/;
function lender(path: string) {
  const [, area, slug] = lentFile.exec(path) ?? [];
  if (area) return { folder: `${area}/${slug}/`, names: [slug, `${slug}-${area === 'playhouses' ? 'playhouse' : 'play'}`] };
}

function hasBackslashOrControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 92 || code <= 31) return true;
  }
  return false;
}

function compatible(left: Citation, right: Citation): boolean {
  return left.year === right.year && normalizeText(left.title) === normalizeText(right.title)
    && left.authors.length === right.authors.length
    && left.authors.every((author, index) => {
      const other = right.authors[index];
      return author.key && other.key ? author.key === other.key
        : normalizeText(author.name) === normalizeText(other.name);
    });
}

function localSlug(value: unknown): string {
  const slug = requiredText(value);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('expected a lowercase kebab-case ID');
  return slug;
}

export function buildIndex(snapshots: Snapshot[]) {
  const diagnostics: Diagnostic[] = [];
  const gaps: Diagnostic[] = [];
  const documents = new Map<string, Parsed>();
  const nodes = new Set<string>();
  const edges: Edge[] = [];
  const relations: Relation[] = [];
  const citations = new Map<string, Citation[]>();
  const researchers: (Declaration & { key: string; name: string })[] = [];
  const unresolvedSnapshots = new Set<string>();
  const claims = new Set<string>();
  const claimedEdges: (Declaration & { from: string; target: Target; kind: 'evidence' | 'basis' | 'depends-on' })[] = [];
  const declaredUses = new Map<string, Set<string>>();
  const sectionUseKinds = new Map<string, Set<string>>();
  const consumedLenders = new Map<string, Set<string>>();
  const noteLenderUrl = (doc: Parsed, rawUrl: string) => {
    const m = /^lender:([^/]+)\//.exec(rawUrl);
    if (m) {
      const set = consumedLenders.get(doc.address) ?? new Set<string>();
      set.add(m[1]);
      consumedLenders.set(doc.address, set);
      return;
    }
    if (!/^[a-z][a-z0-9+.-]*:/i.test(rawUrl)) {
      const resolvedPath = posix.normalize(posix.join(posix.dirname(doc.path), rawUrl.split('#')[0]));
      const from = lender(resolvedPath);
      if (from && !doc.path.startsWith(from.folder)) {
        const set = consumedLenders.get(doc.address) ?? new Set<string>();
        for (const name of from.names) set.add(name);
        consumedLenders.set(doc.address, set);
      }
    }
  };
  function edge(from: string, to: string, kind: string, location: string) {
    edges.push({ from, to, kind, location });
  }

  function attempt(location: string, field: string, evaluate: () => void) {
    try { evaluate(); } catch (error) {
      diagnostics.push({ code: 'invalid-declaration', location, field, message: (error as Error).message });
    }
  }

  for (const snapshot of snapshots) {
    try {
      for (const document of readSnapshot(snapshot).map(parseMarkdown)) documents.set(document.address, document);
    } catch (error) {
      if (!snapshot.name) throw error;
      unresolvedSnapshots.add(snapshot.name);
      gaps.push({ code: 'unavailable-lender', location: namespace(snapshot.name), field: 'snapshot',
        message: 'Cannot read the supplied lender snapshot.', target: snapshot.revision });
    }
  }

  function missing(location: string, field: string, target: string) {
    const lender = /^lender:([^/]+)\//.exec(target)?.[1];
    if (lender && (!snapshots.some(snapshot => snapshot.name === lender) || unresolvedSnapshots.has(lender))) {
      gaps.push({ code: 'unavailable-lender', location, field, target, message: 'Supply the declared lender revision.' });
    } else {
      diagnostics.push({ code: 'missing-target', location, field, target, message: 'Target is absent from the indexed scope.' });
    }
  }

  function bind(doc: Parsed, value: string, relative: boolean, location: string, field: string): Target {
    const address = targetAddress(doc, value, relative);
    const lender = /^lender:([^/]+)\//.exec(value)?.[1];
    if (!lender) return { address };
    const revisions = doc.lenders.get(lender);
    if (revisions?.size !== 1) {
      diagnostics.push({ code: 'lender-declaration', location, field, target: address,
        message: 'Declare exactly one immutable revision for this lender in the borrowing document.' });
      return { address, blocked: true };
    }
    const [expectedRevision] = revisions;
    const suppliedRevision = snapshots.find(snapshot => snapshot.name === lender)?.revision;
    if (suppliedRevision && expectedRevision !== suppliedRevision) {
      diagnostics.push({ code: 'lender-revision-mismatch', location, field, target: address,
        expectedRevision, suppliedRevision, message: 'Supplied lender revision differs from the borrowing work’s declaration.' });
      return { address, blocked: true };
    }
    return { address };
  }

  function nodeFor(target: Target, kind: string) {
    return (target.blocked ? 'unresolved:' : '') + kind + ':' + target.address;
  }

  for (const doc of documents.values()) {
    const file = 'authored:' + doc.address;
    nodes.add(file);
    for (const heading of doc.headings) {
      nodes.add(file + '#' + heading.fragment);
      edge(file, file + '#' + heading.fragment, 'section', doc.address);
    }
  }

  const root = snapshots.find(snapshot => !snapshot.name);
  // An owner or a kind may lie outside the scope. Read it from the same commit, only to check the declaration.
  const referenced = new Map(documents);
  for (const doc of referenced.values()) {
    const snapshot = snapshots.find(item => item.name === doc.scope);
    for (const value of [...doc.owners, ...doc.kinds, ...doc.sources]) {
      let path: string;
      try { path = targetAddress({ ...doc, scope: '' }, value, false).split('#')[0]; } catch { continue; }
      if (!snapshot || referenced.has(namespace(doc.scope) + path)) continue;
      for (const document of readSnapshot({ ...snapshot, scope: [path] }).map(parseMarkdown)) referenced.set(document.address, document);
    }
  }
  const unitOf = (doc: Parsed) => {
    const snapshot = snapshots.find(item => item.name === doc.scope)!;
    for (let dir = posix.dirname(doc.path); dir !== '.'; dir = posix.dirname(dir)) {
      for (const entry of ['play.md', 'playhouse.md']) {
        if (blobAtRevision(snapshot.repo, snapshot.revision, `${dir}/${entry}`, snapshot.revision).ok) return `${dir}/${entry}`;
      }
    }
  };
  for (const doc of documents.values()) {
    const { address } = doc;
    for (const difference of doc.bodyDiffers) diagnostics.push({ code: 'conflicting-declaration', location: address, field: 'frontmatter',
      message: `The front matter counts, and the body says something else: ${difference}.` });
    const standsForUnit = /(?:^|\/)(?:play|playhouse)\.md$/.test(doc.path);
    if (doc.owners.length) attempt(address, 'owner', () => {
      const unit = unitOf(doc);
      if (standsForUnit) {
        if (doc.owners[0] !== doc.path) diagnostics.push({ code: 'owner-mismatch', location: address, field: 'owner', target: doc.owners[0],
          message: 'This file stands for its Play or Playhouse: name the file itself as its owner.' });
      }
      else if (doc.owners[0] !== unit) diagnostics.push({ code: 'owner-mismatch', location: address, field: 'owner', target: doc.owners[0],
        message: `This file lies in the unit of ${unit ?? 'nobody'}.` });
    });
    // unused-lender is evaluated below after all real dependency edges are parsed (no raw YAML substring match).
    if (!doc.scope && root) {
      const checkedLoans = new Set<string>();
      const declared = [...doc.owners, ...doc.kinds, ...doc.uses.filter(use => !use.relative).map(use => use.url)]
        .filter(url => !/^[a-z][a-z0-9+.-]*:/i.test(url))
        .map(url => posix.relative(posix.dirname(doc.path), url.split('#')[0]).split('/').map(encodeURIComponent).join('/'));
      // A link navigates. Only what the front matter declares is a loan, and in the old form the lines that begin with Uses.
      for (const url of new Set([...declared, ...doc.uses.filter(use => use.relative).map(use => use.url)])) {
        if (/^[a-z][a-z0-9+.-]*:|^#/i.test(url)) continue;
        const rawTarget = url.split('#')[0];
        if (!rawTarget || rawTarget.startsWith('/') || rawTarget.includes('?')) continue;
        let decoded: string;
        try {
          decoded = decodeURIComponent(rawTarget);
        } catch {
          continue;
        }
        if (hasBackslashOrControlChar(decoded)) continue;
        const path = posix.normalize(posix.join(posix.dirname(doc.path), decoded));
        const from = lender(path);
        if (!from || doc.path.startsWith(from.folder) || checkedLoans.has(path)) continue;
        checkedLoans.add(path);
        const set = consumedLenders.get(doc.address) ?? new Set<string>();
        for (const name of from.names) set.add(name);
        consumedLenders.set(doc.address, set);
        const revisions = [...new Set(from.names.flatMap(name => [...(doc.lenders.get(name) ?? [])]))];
        if (!revisions.length) {
          diagnostics.push({
            code: 'missing-lender-revision',
            location: address,
            field: 'Lender',
            target: path,
            message: doc.frontMatter ? `Name ${from.names[1]} under lenders in the front matter, with the full Git SHA.`
              : `Declare - Lender: ${from.names[0]} at <full Git SHA> (or ${from.names[1]}) in Estate, Owner or Origin.`,
          });
          continue;
        }
        const now = blobAtRevision(root.repo, root.revision, path, root.revision);
        if (!now.ok) {
          diagnostics.push({
            code: 'missing-target',
            location: address,
            field: 'Lender',
            target: path,
            message: 'The borrowed file does not exist in the indexed snapshot.',
          });
        }
        for (const sha of revisions) {
          const lent = blobAtRevision(root.repo, sha, path, root.revision);
          if (!lent.ok) {
            diagnostics.push({
              code: 'invalid-lender-revision',
              location: address,
              field: 'Lender',
              target: path,
              suppliedRevision: sha,
              message: `${sha}: ${lent.reason}`,
            });
          } else if (now.ok && now.blob !== lent.blob) {
            gaps.push({
              code: 'lender-target-changed',
              location: address,
              field: 'Lender',
              target: path,
              expectedRevision: sha,
              message: `Borrowed file changed since ${sha} (lender blob ${lent.blob}, snapshot blob ${now.blob}).`,
            });
          }
        }
      }
    }
    if (doc.relationProblem) diagnostics.push({ code: 'invalid-declaration', location: address, field: 'frontmatter',
      message: doc.relationProblem });
    const isLoreOne = (meta: unknown) => {
      if (typeof meta !== 'string') return false;
      const parsed = parseDocument(meta, { uniqueKeys: true });
      return !parsed.errors.length && isMap(parsed.contents) && parsed.get('lore') === 1;
    };
    for (const [kind, urls] of [['owner', doc.owners], ['kind', doc.kinds], ['source', doc.sources]] as const) {
      for (const url of urls) attempt(address, kind, () => {
        const target = bind(doc, url, false, address, kind);
        const to = nodeFor(target, 'authored');
        const [file, fragment] = target.address.split('#');
        const found = referenced.get(file);
        const targetMissing = !target.blocked && (!found || (fragment && !found.headings.some(heading => heading.fragment === fragment)));
        if (targetMissing) missing(address, kind, target.address);
        if (kind === 'source' && (fragment !== 'origin' || (found && !isLoreOne(found.metadata)))) throw new Error('source: name a Sourcebook and end with #origin');
        if (kind === 'kind' && !targetMissing && found) {
          // A kind names a more general object of the same type, with or without a heading (#435, section 6).
          if (!found.docType) throw new Error('kind: target has no type');
          if (!doc.docType) throw new Error('kind: declaring file has no type');
          if (doc.docType !== found.docType) {
            throw new Error(`kind: target type "${found.docType}" does not match "${doc.docType}"`);
          }
        }
        noteLenderUrl(doc, url);
        relations.push({ from: 'authored:' + address, to, kind, location: address });
      });
    }
    for (const use of doc.uses) attempt(use.location, 'Uses', () => {
      if (!use.url) throw new Error('expected one direct Markdown link immediately after the Uses label');
      const target = bind(doc, use.url, use.relative, use.location, 'Uses');
      const from = 'authored:' + address + (use.section ? '#' + use.section : '');
      const to = nodeFor(target, 'authored');
      if (!target.blocked && !nodes.has(to)) missing(use.location, 'Uses', target.address);
      const kind = use.optional ? 'uses-optional' : 'uses-required';
      const selection = JSON.stringify([from, to]);
      const kinds = declaredUses.get(selection) ?? new Set<string>();
      if (kinds.size && !kinds.has(kind)) {
        diagnostics.push({ code: 'conflicting-use', location: use.location, field: 'Uses', target: target.address,
          message: 'The same selection is both required and optional.' });
      }
      kinds.add(kind);
      declaredUses.set(selection, kinds);
      const other = kind === 'uses-optional' ? 'uses-required' : 'uses-optional';
      if (doc.frontMatter) {
        const pairKey = JSON.stringify([address, to]);
        if (use.section) {
          const secKinds = sectionUseKinds.get(pairKey) ?? new Set<string>();
          secKinds.add(kind);
          sectionUseKinds.set(pairKey, secKinds);
          if (declaredUses.get(JSON.stringify(['authored:' + address, to]))?.has(other)) {
            diagnostics.push({ code: 'conflicting-use', location: use.location, field: 'Uses', target: target.address,
              message: 'The whole file and one of its sections disagree on required and optional.' });
          }
        } else if (sectionUseKinds.get(pairKey)?.has(other)) {
          diagnostics.push({ code: 'conflicting-use', location: use.location, field: 'Uses', target: target.address,
            message: 'The whole file and one of its sections disagree on required and optional.' });
        }
      }
      noteLenderUrl(doc, use.url);
      edge(from, to, kind, use.location);
      if (!use.section) {
        for (const heading of doc.headings) edge(from + '#' + heading.fragment, to, kind, use.location);
      }
    });

    const header = doc.metadata;
    const loreHeadings = ['line-of-work', 'origin', 'restrictions', 'encoding'];
    const isSourcebook = /(^|\/)sourcebook(?:-[^/]+)?\.md$/i.test(doc.path)
      || loreHeadings.every(fragment => doc.headings.some(heading => heading.fragment === fragment));
    const yaml = typeof header === 'string' ? parseDocument(header, { uniqueKeys: true }) : undefined;
    if (!yaml?.has('lore') && (typeof header !== 'string' || !/(?:^|[{,])\s*['"]?lore['"]?\s*:/m.test(header))) {
      if (isSourcebook) gaps.push({ code: 'legacy-lore', location: address, field: 'lore',
        message: 'Sourcebook has no LORE metadata declaration.' });
      continue;
    }
    attempt(address, 'frontmatter', () => {
      if (!yaml) throw new Error('expected YAML frontmatter');
      if (yaml.errors.length) throw new Error(yaml.errors[0].message);
      const metadata = record(yaml.toJS({ maxAliasCount: 0 }));
      fields(metadata, ['lore', 'language', 'sections', 'researchers', 'publications', 'claims', 'encodings', 'sources', 'owner', 'uses', 'lenders']);
      if (metadata.lore !== 1) throw new Error('expected lore: 1');
      if ('language' in metadata) requiredText(metadata.language);
      if ('sections' in metadata) attempt(address, 'sections', () => { record(metadata.sections); });
      let prior = -1;
      for (const fragment of loreHeadings) {
        const index = doc.headings.findIndex(heading => heading.fragment === fragment);
        if (index <= prior || index < 0) throw new Error('expected Line of Work, Origin, Restrictions and Encoding in order');
        prior = index;
      }
      const ownResearchers = new Map<string, string>();
      const ownPublications = new Set<string>();
      const ownDecisions = new Set<string>();
      function entries(key: string, visit: (entry: Record<string, unknown>, field: string) => void) {
        if (!(key in metadata)) return;
        attempt(address, key, () => list(metadata[key]).forEach((value, index) => {
          const field = `${key}[${index}]`;
          attempt(address, field, () => visit(record(value), field));
        }));
      }
      entries('researchers', (entry, field) => {
        fields(entry, ['orcid', 'name']);
        const key = orcid(requiredText(entry.orcid));
        const name = requiredText(entry.name);
        if (ownResearchers.has(key)) throw new Error(`duplicate researcher ${key}`);
        ownResearchers.set(key, name);
        researchers.push({ key, name, location: address, field });
        nodes.add('researcher:' + key);
      });
      entries('publications', (entry, field) => {
        fields(entry, ['id', 'title', 'year', 'authors']);
        const title = requiredText(entry.title);
        const authors = list(entry.authors).map(value => {
          const author = record(value);
          fields(author, ['name', 'researcher']);
          if ('name' in author && !('researcher' in author)) return { name: requiredText(author.name) };
          if ('name' in author) throw new Error('use either name or researcher in an author credit');
          const key = orcid(requiredText(author.researcher));
          const name = ownResearchers.get(key);
          if (!name) throw new Error(`missing local researcher ${key}`);
          return { name, key };
        });
        const fallback = bibliography(authors.map(author => author.name), title, entry.year);
        const key = 'id' in entry ? publicationKey(requiredText(entry.id)) : fallback;
        if ('id' in entry && key.startsWith('bib:')) throw new Error('omit id to derive a bibliographic fallback');
        if (ownPublications.has(key)) throw new Error(`duplicate publication declaration ${key}`);
        ownPublications.add(key);
        const citation = { key, fallback, title, year: entry.year as number, authors, location: address, field };
        const group = citations.get(key) ?? [];
        group.push(citation);
        citations.set(key, group);
        nodes.add('publication:' + key);
        authors.forEach((author: Author, index) => {
          const credit = `credit:${JSON.stringify([key, index + 1])}`;
          nodes.add('researcher:' + credit);
          researchers.push({ key: credit, name: author.name, location: address, field: `${field}.authors[${index}]` });
          edge('publication:' + key, 'researcher:' + credit, 'author-credit', address);
          if (author.key) edge('researcher:' + credit, 'researcher:' + author.key, 'verified-researcher', address);
        });
      });
      function headingFor(slug: string, chapter: string) {
        if (!doc.headings.some(heading => heading.fragment === slug && heading.parents.includes(chapter))) {
          throw new Error(`missing #${slug} under ${chapter}`);
        }
      }
      entries('sources', (entry, field) => {
        fields(entry, ['section', 'id', 'language', 'edition']);
        headingFor(requiredText(entry.section), 'origin');
        if ('id' in entry) publicationKey(requiredText(entry.id));
        const lang = requiredText(entry.language);
        if (!/^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(lang)) throw new Error('language: expected one BCP 47 tag');
        if (/^(?:und|zxx|mul|mis)$/i.test(lang)) throw new Error('language: declare a specific BCP 47 tag');
        if (!/(?<![\p{L}\p{M}\p{N}\p{Pc}])undated(?![\p{L}\p{M}\p{N}\p{Pc}])|(?<![\p{L}\p{N}])[0-9]{4}(?![\p{L}\p{N}])/iu.test(requiredText(entry.edition))) {
          throw new Error('edition: expected a four-digit year or undated');
        }
      });
      if ('sources' in metadata && list(metadata.sources).length === 0) {
        diagnostics.push({ code: 'invalid-declaration', location: address, field: 'sources',
          message: 'sources: declare at least one source' });
      }
      entries('claims', (entry, field) => {
        fields(entry, ['id', 'evidence', 'depends_on']);
        const slug = localSlug(entry.id);
        headingFor(slug, 'restrictions');
        const from = 'claim:' + address + '#' + slug;
        if (claims.has(from)) throw new Error(`duplicate claim ID ${slug}`);
        const evidence = list(entry.evidence).map(value => publicationKey(requiredText(value)));
        const upstream = ('depends_on' in entry ? list(entry.depends_on) : [])
          .map(value => {
            const raw = requiredText(value);
            noteLenderUrl(doc, raw);
            return bind(doc, raw, false, address, field);
          });
        if (!evidence.length && !upstream.length) throw new Error('declare evidence or upstream claims');
        claims.add(from);
        nodes.add(from);
        for (const publication of evidence) claimedEdges.push({
          from, target: { address: publication }, kind: 'evidence', field, location: address,
        });
        for (const target of upstream) claimedEdges.push({ from, target, kind: 'depends-on', field, location: address });
      });
      entries('encodings', (entry, field) => {
        fields(entry, ['id', 'target', 'basis']);
        const slug = localSlug(entry.id);
        headingFor(slug, 'encoding');
        if (ownDecisions.has(slug)) throw new Error(`duplicate Encoding ID ${slug}`);
        const rawTarget = requiredText(entry.target);
        noteLenderUrl(doc, rawTarget);
        const target = bind(doc, rawTarget, false, address, field);
        const basis = list(entry.basis).map(value => {
          const raw = requiredText(value);
          noteLenderUrl(doc, raw);
          return bind(doc, raw, false, address, field);
        });
        if (!basis.length) throw new Error('declare at least one basis claim');
        ownDecisions.add(slug);
        const decision = 'decision:' + address + '#' + slug;
        nodes.add(decision);
        const authored = nodeFor(target, 'authored');
        if (!target.blocked && !nodes.has(authored)) missing(address, field, target.address);
        edge(authored, decision, 'encoding', address);
        if (nodes.has(authored) && !target.address.includes('#')) {
          for (const heading of documents.get(target.address)!.headings) {
            edge(authored + '#' + heading.fragment, decision, 'encoding', address);
          }
        }
        for (const claim of basis) claimedEdges.push({ from: decision, target: claim, kind: 'basis', field, location: address });
      });
    });
  }

  for (const doc of documents.values()) {
    const used = consumedLenders.get(doc.address);
    for (const name of doc.declaredLenders) {
      if (!used?.has(name)) {
        diagnostics.push({ code: 'unused-lender', location: doc.address, field: 'lenders', target: name,
          message: 'The front matter names a lender and uses nothing from it.' });
      }
    }
  }

  const kindOf = new Map<string, string>();
  for (const doc of referenced.values()) {
    for (const value of doc.kinds) try { kindOf.set(doc.address, targetAddress(doc, value, false).split('#')[0]); } catch { /* reported above */ }
  }
  for (const start of documents.keys()) {
    const seen = new Set<string>();
    let at: string | undefined = start;
    while (at && !seen.has(at)) { seen.add(at); at = kindOf.get(at); }
    if (at === start) diagnostics.push({ code: 'kind-cycle', location: start, field: 'kind', target: kindOf.get(start),
      message: 'The kinds of this file lead back to itself.' });
  }
  for (const cycle of cycles(relations.filter(rel => rel.kind === 'owner' && rel.from !== rel.to))) {
    diagnostics.push({ code: 'owner-cycle', location: cycle.location, field: 'owner',
      target: cycle.to, message: `Cycle reaches ${cycle.to} from ${cycle.from}.` });
  }

  const ambiguous = new Set<string>();
  for (const [key, group] of citations) {
    if (group.length > 1 && (key.startsWith('bib:') ||
        group.some(citation => group.some(other => !compatible(citation, other))))) {
      ambiguous.add(key);
      for (const { location, field } of group) diagnostics.push({
        code: 'ambiguous-publication', location, field, target: key,
        message: 'Resolve conflicting identity or repeated unverified bibliography before relying on this key.',
      });
    }
  }
  for (const { from, target, kind, location, field } of claimedEdges) {
    const to = nodeFor(target, kind === 'evidence' ? 'publication' : 'claim');
    if (!target.blocked && !nodes.has(to)) missing(location, field, target.address);
    if (kind === 'evidence' && ambiguous.has(target.address)) diagnostics.push({
      code: 'ambiguous-reference', location, field, target: target.address, message: 'Publication key has ambiguous declarations.',
    });
    edge(from, to, kind, location);
  }
  for (const [code, kinds] of [
    ['required-use-cycle', ['section', 'uses-required']],
    ['claim-cycle', ['depends-on']],
  ] as const) {
    for (const cycle of cycles(edges.filter(edge => (kinds as readonly string[]).includes(edge.kind)))) {
      diagnostics.push({ code, location: cycle.location, field: cycle.kind,
        target: cycle.to, message: `Cycle reaches ${cycle.to} from ${cycle.from}.` });
    }
  }
  const unique = <T>(items: T[]) => ordered(new Map(items.map(item => [JSON.stringify(item), item])).values(), JSON.stringify);
  return {
    version: 1,
    snapshots: ordered(snapshots.map(({ name, revision, scope }) => ({
      name, revision, scope: scope.length ? scope : defaultScope, defaultScope: !scope.length,
    })), snapshot => snapshot.name),
    documents: ordered(documents.keys(), address => address),
    nodes: ordered(nodes, node => node),
    edges: unique(edges),
    relations: unique(relations),
    publications: unique(Array.from(citations.values()).flat()),
    researchers: unique(researchers),
    diagnostics: unique(diagnostics),
    gaps: unique(gaps),
  };
}

function cycles(edges: Edge[]): Edge[] {
  const outgoing = groupEdges(edges, 'from');
  const active = new Set<string>();
  const finished = new Set<string>();
  const found: Edge[] = [];
  for (const start of ordered(outgoing.keys(), key => key)) {
    if (finished.has(start)) continue;
    active.add(start);
    const pending = [{ node: start, remaining: (outgoing.get(start) ?? [])[Symbol.iterator]() }];
    while (pending.length) {
      const frame = pending.at(-1)!;
      const next = frame.remaining.next();
      if (next.done) {
        active.delete(frame.node);
        finished.add(frame.node);
        pending.pop();
      } else if (active.has(next.value.to)) {
        found.push(next.value);
      } else if (!finished.has(next.value.to)) {
        active.add(next.value.to);
        pending.push({ node: next.value.to, remaining: (outgoing.get(next.value.to) ?? [])[Symbol.iterator]() });
      }
    }
  }
  return found;
}

export function groupEdges(edges: Edge[], direction: 'from' | 'to') {
  const result = new Map<string, Edge[]>();
  for (const edge of edges) {
    const key = edge[direction];
    let matches = result.get(key);
    if (!matches) result.set(key, matches = []);
    matches.push(edge);
  }
  return result;
}

export type Index = ReturnType<typeof buildIndex>;
