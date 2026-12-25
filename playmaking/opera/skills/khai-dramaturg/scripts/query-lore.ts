import { readFileSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { bibliography, fields, list, normalizeText, orcid, publicationKey, record, requiredText } from './lore-identity.ts';
import { groupEdges, type Index } from './lore-index.ts';

type Edge = Index['edges'][number];
type Kind = 'researcher' | 'publication' | 'claim' | 'authored';

function walk(start: string[], edges: Edge[], direction: 'from' | 'to') {
  const adjacency = groupEdges(edges, direction);
  const opposite = direction === 'from' ? 'to' : 'from';
  const pending = start.map(node => ({ node, optional: false }));
  const definite = new Set<string>();
  const optional = new Set<string>();
  const reachedEdges = new Set<Edge>();
  for (let cursor = 0; cursor < pending.length; cursor++) {
    const state = pending[cursor];
    const seen = state.optional ? optional : definite;
    if (seen.has(state.node)) continue;
    seen.add(state.node);
    for (const edge of adjacency.get(state.node) ?? []) {
      reachedEdges.add(edge);
      pending.push({ node: edge[opposite], optional: state.optional || edge.kind === 'uses-optional' });
    }
  }
  return {
    definite: Array.from(definite).sort(),
    optional: Array.from(optional).sort(),
    edges: edges.filter(edge => reachedEdges.has(edge)),
  };
}

export function queryIndex(index: Index, request: { kind: Kind; key: string } | { bibliography: unknown }) {
  const kind = 'kind' in request ? request.kind : 'publication';
  let key: string;
  if ('bibliography' in request) {
    const entry = record(request.bibliography);
    fields(entry, ['authors', 'title', 'year', 'id']);
    const fallback = bibliography(list(entry.authors).map(requiredText), requiredText(entry.title), entry.year);
    key = 'id' in entry ? publicationKey(requiredText(entry.id)) : fallback;
    return query(index, kind, key, fallback);
  }
  key = requiredText(request.key);
  if (kind === 'publication') key = publicationKey(key);
  if (kind === 'researcher' && !key.startsWith('credit:')
      && /^(?:orcid:|https?:\/\/orcid\.org\/|\d{4}(?:-?\d{4}){2}-?\d{3}[\dX]$)/i.test(key)) key = orcid(key);
  return query(index, kind, key);
}

function query(index: Index, kind: Kind, key: string, fallback?: string) {
  const node = kind + ':' + key;
  const exact = index.nodes.includes(node);
  const exactPublications = kind === 'publication' ? index.publications.filter(entry => entry.key === key) : [];
  const fallbacks = new Set(exactPublications.map(entry => entry.fallback));
  if (fallback) fallbacks.add(fallback);
  if (key.startsWith('bib:')) fallbacks.add(key);
  const bibliographyLeads = kind === 'publication'
    ? index.publications.filter(entry => entry.key !== key && fallbacks.has(entry.fallback)) : [];
  const exactResearchers = kind === 'researcher' ? index.researchers.filter(entry => entry.key === key) : [];
  const names = new Set(exactResearchers.map(entry => normalizeText(entry.name)));
  if (kind === 'researcher' && !exact && !key.startsWith('orcid:') && !key.startsWith('credit:')) names.add(normalizeText(key));
  const verifiedCredits = new Set(index.edges
    .filter(edge => edge.kind === 'verified-researcher' && edge.to === node).map(edge => edge.from));
  const researcherLeads = kind === 'researcher'
    ? index.researchers.filter(entry => entry.key !== key && names.has(normalizeText(entry.name))
      && !verifiedCredits.has('researcher:' + entry.key)) : [];
  const referenced = exact || index.edges.some(edge => edge.from === node || edge.to === node);
  const start = referenced ? [node] : [];
  const forward = walk(start, index.edges, 'from');
  const reverse = walk(start, index.edges, 'to');
  const scientific = new Set([...forward.definite, ...forward.optional]
    .filter(id => id.startsWith('claim:') || id.startsWith('publication:')));
  const sharedAncestry = walk(Array.from(scientific), index.edges, 'to');
  const indexed = new Set(index.nodes);
  const unresolvedAddresses = Array.from(new Set([
    ...forward.definite, ...forward.optional, ...reverse.definite, ...reverse.optional,
  ].filter(id => !indexed.has(id)))).sort();
  return {
    query: { kind, key, exact }, exactPublications, exactResearchers, bibliographyLeads, researcherLeads,
    forward, reverse, sharedAncestry, unresolvedAddresses,
    snapshots: index.snapshots, diagnostics: index.diagnostics, gaps: index.gaps,
  };
}

function main() {
  const { values } = parseArgs({ options: {
    index: { type: 'string' },
    kind: { type: 'string' },
    key: { type: 'string' },
    record: { type: 'string' },
  } });
  if (!values.index) throw new Error('supply --index <index.json> plus --kind <kind> --key <address>, or --record <bibliography.json>');
  const index = JSON.parse(readFileSync(values.index, 'utf8')) as Index;
  if (index.version !== 1 || !Array.isArray(index.edges) || !Array.isArray(index.nodes)) {
    throw new Error('expected a version 1 LORE index');
  }
  let result: ReturnType<typeof queryIndex>;
  if (values.record && !values.kind && !values.key) {
    result = queryIndex(index, { bibliography: JSON.parse(readFileSync(values.record, 'utf8')) });
  } else if (!values.record && values.key && values.kind
      && ['researcher', 'publication', 'claim', 'authored'].includes(values.kind)) {
    result = queryIndex(index, { kind: values.kind as Kind, key: values.key });
  } else {
    throw new Error('choose --record or one of researcher, publication, claim, authored with --kind and --key');
  }
  console.log(JSON.stringify(result, null, 2));
  if (index.diagnostics.length) process.exitCode = 1;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync.native(resolve(process.argv[1])) === realpathSync.native(fileURLToPath(import.meta.url));
  } catch {
    return resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMainModule()) {
  try { main(); } catch (error) {
    console.error((error as Error).message);
    process.exitCode = 2;
  }
}
