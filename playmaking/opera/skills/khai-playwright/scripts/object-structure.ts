import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Code, Heading, ListItem, Nodes } from 'mdast';
import { isAlias, isMap, isNode, isScalar, isSeq, LineCounter, parseDocument, visit } from 'yaml';

export const objectTypes = ['persona', 'place', 'piece', 'plot', 'plan', 'play', 'position', 'process', 'pitch'] as const;
export type ObjectType = (typeof objectTypes)[number];

type Diagnostic = { line: number; message: string };
/** Whose matter a finding is: the author's prose, or the technical lines above it. */
export type Finding = Diagnostic & { part: 'prose' | 'technical' };
export type Contract = { sections: string[] };
const requiredMetadata = ['title', 'type'] as const;
const planVerdicts = ['[ ]', '[x]', '[F]', '[W]', '[-]'] as const;
const targetVerdict = /^(?:`(\[[^\]\n]*\])`|(\[[^\]\n]*\]))(?=\s|$)/u;
const verdictLike = /^\[(?:[^\[\]\s]|[^\S\n]*)\]$/u;

function splitObject(source: string) {
  const lines = source.replace(/^\uFEFF/u, '').split(/\r?\n/u);
  const delimiter = /^---[ \t]*$/u;
  if (!delimiter.test(lines[0])) {
    return { error: 'Start the file with YAML front matter delimited by ---.' } as const;
  }
  const end = lines.findIndex((line, index) => index > 0 && delimiter.test(line));
  if (end === -1) {
    return { error: 'Close the YAML front matter with --- on its own line.' } as const;
  }

  return {
    yaml: lines.slice(1, end).join('\n'),
    markdown: lines.slice(end + 1).join('\n'),
    bodyOffset: end + 1,
  } as const;
}

function readYaml(source: string) {
  const lineCounter = new LineCounter();
  const document = parseDocument(source, { lineCounter });
  const diagnostics = [...document.errors, ...document.warnings].map(error => ({
    line: (error.linePos?.[0].line ?? 1) + 1,
    message: `YAML front matter: ${error.message.split('\n')[0]}`,
  }));
  visit(document, {
    Alias(_, alias) {
      if (!alias.resolve(document)) {
        diagnostics.push({
          line: lineCounter.linePos(alias.range?.[0] ?? 0).line + 1,
          message: `YAML front matter: Define the anchor "&${alias.source}" before using its alias.`,
        });
      }
    },
  });
  return { document, diagnostics, lineCounter };
}

function sectionName(heading: Heading) {
  return heading.children.length === 1 && heading.children[0].type === 'text'
    ? heading.children[0].value
    : undefined;
}

export function readContract(reference: string, expectedType: ObjectType): Contract {
  const { children } = fromMarkdown(reference);
  const examples = children.filter((node): node is Code => node.type === 'code' && node.lang === 'yaml');
  if (examples.length !== 1) {
    throw new Error('Include one fenced YAML front-matter example in the reference.');
  }
  const example = splitObject(examples[0].value);
  if ('error' in example) throw new Error(example.error);
  const { document, diagnostics } = readYaml(example.yaml);
  if (diagnostics.length || !isMap(document.contents)) {
    throw new Error('The reference needs a valid YAML metadata mapping.');
  }
  const mapMetadata = new Set(['titles', 'sections', 'lenders']);
  const metadata = document.contents.items.map(({ key, value }) => {
    if (!isScalar(key) || typeof key.value !== 'string' || !key.value.trim()) {
      throw new Error('Use non-empty text keys and example values in the reference YAML.');
    }
    if (key.value === 'uses') {
      const checkStringList = (node: unknown) => {
        if (!node || typeof node !== 'object' || !('items' in node) || !Array.isArray((node as { items: unknown[] }).items)) {
          throw new Error('Use non-empty lists of paths under "uses" in the reference YAML.');
        }
        const seq = node as { items: unknown[] };
        if (seq.items.length === 0 || seq.items.some(item => !isScalar(item) || typeof item.value !== 'string' || !item.value.trim())) {
          throw new Error('Use non-empty lists of paths under "uses" in the reference YAML.');
        }
      };
      const checkUseGroups = (map: unknown, allowSections: boolean) => {
        if (!isMap(map) || map.items.length === 0) {
          throw new Error('Use a non-empty mapping for "uses" in the reference YAML.');
        }
        const validKeys = allowSections ? new Set(['required', 'optional', 'sections']) : new Set(['required', 'optional']);
        for (const item of map.items) {
          if (!isScalar(item.key) || typeof item.key.value !== 'string' || !validKeys.has(item.key.value)) {
            throw new Error(`Use only ${[...validKeys].join(', ')} inside "uses" in the reference YAML.`);
          }
          if (item.key.value === 'sections') {
            if (!isMap(item.value) || item.value.items.length === 0) {
              throw new Error('Use a non-empty mapping for "uses.sections" in the reference YAML.');
            }
            for (const sec of item.value.items) {
              if (!isScalar(sec.key) || typeof sec.key.value !== 'string' || !sec.key.value.trim()) {
                throw new Error('Use non-empty heading slugs in "uses.sections" in the reference YAML.');
              }
              checkUseGroups(sec.value, false);
            }
          } else {
            checkStringList(item.value);
          }
        }
      };
      checkUseGroups(value, true);
      return key.value;
    }
    if (mapMetadata.has(key.value)) {
      if (!isMap(value) || value.items.length === 0 || value.items.some(item =>
        !isScalar(item.key) || typeof item.key.value !== 'string' || !item.key.value.trim() ||
        !isScalar(item.value) || typeof item.value.value !== 'string' || !item.value.value.trim())) {
        throw new Error('Use non-empty text mappings for titles, sections and lenders in the reference YAML.');
      }
      if (expectedType === 'play' && key.value === 'sections' &&
          value.items.some(item => isScalar(item.key) && item.key.value === 'Name')) {
        throw new Error('Do not list "Name" in "sections" in the Play reference YAML.');
      }
      return key.value;
    }
    if (!isScalar(value) || typeof value.value !== 'string' || !value.value.trim()) {
      throw new Error('Use non-empty text keys and example values in the reference YAML.');
    }
    return key.value;
  });
  const sections = children.filter((node): node is Heading => node.type === 'heading' && node.depth === 2)
    .map(heading => {
      const name = sectionName(heading);
      if (!name) throw new Error('Use plain-text level-two headings in the reference.');
      return name;
    });
  const required = expectedType === 'play' ? [...requiredMetadata, 'description', 'language'] : [...requiredMetadata];
  const allowed = expectedType === 'play'
    ? [...required, 'titles', 'sections', 'source', 'owner', 'uses', 'lenders']
    : [...requiredMetadata, 'language', 'sections', 'owner', 'kind', 'uses', 'lenders'];
  if (required.some(key => !metadata.includes(key)) || metadata.some(key => !allowed.includes(key))) {
    const fields = expectedType === 'play' ? 'title, type, description and language' : 'title and type';
    throw new Error(`The reference needs ${fields} in its YAML example.`);
  }
  if (sections.length !== 6 || new Set(sections).size !== sections.length) {
    throw new Error('The reference needs six distinct plain-text level-two headings.');
  }
  const objectType = document.get('type');
  if (objectType !== expectedType) {
    throw new Error(`The reference YAML type should be "${expectedType}".`);
  }
  return { sections };
}

function checkMetadata(source: string, expectedType?: ObjectType): {
  type?: ObjectType;
  sections?: Array<{ key: string; value: string; line: number }>;
  diagnostics: Diagnostic[];
} {
  const { document, diagnostics, lineCounter } = readYaml(source);
  if (diagnostics.length) return { diagnostics };
  const metadata = document.contents;
  if (!isMap(metadata)) {
    const fields = expectedType === 'play' ? 'title, type, description, language' : requiredMetadata.join(', ');
    return { diagnostics: [{ line: 2, message: `Use a YAML mapping with required metadata: ${fields}.` }] };
  }
  const entries = metadata.items;
  function readField(key: string, required = true) {
    const entry = entries.find(item => isScalar(item.key) && item.key.value === key);
    if (!entry) {
      if (required) diagnostics.push({ line: 1, message: `Add required YAML metadata "${key}".` });
      return;
    }
    const value = isAlias(entry.value) ? entry.value.resolve(document) : entry.value;
    const line = lineCounter.linePos(entry.value?.range?.[0] ?? entry.key?.range?.[0] ?? 0).line + 1;
    if (!isScalar(value) || typeof value.value !== 'string' || !value.value.trim()) {
      diagnostics.push({ line, message: `Set YAML metadata "${key}" to non-empty text.` });
      return;
    }
    return { value: value.value, line };
  }

  function readTextMap(key: string) {
    const entry = entries.find(item => isScalar(item.key) && item.key.value === key);
    if (!entry) return undefined;
    const value = isAlias(entry.value) ? entry.value.resolve(document) : entry.value;
    const line = lineCounter.linePos(entry.value?.range?.[0] ?? entry.key?.range?.[0] ?? 0).line + 1;
    if (!isMap(value) || value.items.length === 0) {
      diagnostics.push({ line, message: `Set YAML metadata "${key}" to a non-empty mapping of text values.` });
      return undefined;
    }
    const pairs: Array<{ key: string; value: string; line: number }> = [];
    for (const pair of value.items) {
      const k = isAlias(pair.key) ? pair.key.resolve(document) : pair.key;
      const v = isAlias(pair.value) ? pair.value.resolve(document) : pair.value;
      const itemOffset = (isNode(pair.value) ? pair.value.range?.[0] : undefined)
        ?? (isNode(pair.key) ? pair.key.range?.[0] : undefined)
        ?? 0;
      const itemLine = lineCounter.linePos(itemOffset).line + 1;
      if (!isScalar(k) || typeof k.value !== 'string' || !k.value.trim() ||
          !isScalar(v) || typeof v.value !== 'string' || !v.value.trim()) {
        diagnostics.push({ line: itemLine, message: `Set each "${key}" entry to non-empty text.` });
        continue;
      }
      pairs.push({ key: k.value, value: v.value, line: itemLine });
    }
    return pairs;
  }

  readField('title');
  const declaration = readField('type');
  const type = objectTypes.find(item => item === declaration?.value);
  if (declaration && expectedType && type !== expectedType) {
    diagnostics.push({ line: declaration.line, message: `Set YAML metadata "type" to "${expectedType}".` });
  } else if (declaration && !type) {
    diagnostics.push({ line: declaration.line, message: `Unsupported YAML metadata "type" "${declaration.value}". Use ${objectTypes.join(', ')}.` });
  }
  const nodeLine = (node: unknown) =>
    lineCounter.linePos((isNode(node) ? node.range?.[0] : undefined) ?? 0).line + 1;

  const checkPathList = (node: unknown, label: string) => {
    const resolved = isAlias(node) ? node.resolve(document) : node;
    const line = nodeLine(node);
    if (!isSeq(resolved) || resolved.items.length === 0) {
      diagnostics.push({ line, message: `Set YAML metadata "${label}" to a non-empty list of paths.` });
      return;
    }
    for (const item of resolved.items) {
      const val = isAlias(item) ? item.resolve(document) : item;
      if (!isScalar(val) || typeof val.value !== 'string' || !val.value.trim()) {
        diagnostics.push({ line: nodeLine(item), message: `Set each "${label}" entry to non-empty text.` });
      }
    }
  };

  const checkUseGroups = (node: unknown, allowSections: boolean, label: string) => {
    const resolved = isAlias(node) ? node.resolve(document) : node;
    const line = nodeLine(node);
    const validKeys = allowSections ? new Set(['required', 'optional', 'sections']) : new Set(['required', 'optional']);
    if (!isMap(resolved) || resolved.items.length === 0) {
      diagnostics.push({ line, message: `Set YAML metadata "${label}" to a non-empty mapping.` });
      return;
    }
    for (const pair of resolved.items) {
      const k = isAlias(pair.key) ? pair.key.resolve(document) : pair.key;
      const keyLine = nodeLine(pair.key);
      if (!isScalar(k) || typeof k.value !== 'string' || !validKeys.has(k.value)) {
        diagnostics.push({ line: keyLine, message: `Use only ${[...validKeys].join(', ')} inside YAML metadata "${label}".` });
        continue;
      }
      if (k.value === 'sections') {
        const secMap = isAlias(pair.value) ? pair.value.resolve(document) : pair.value;
        if (!isMap(secMap) || secMap.items.length === 0) {
          diagnostics.push({ line: nodeLine(pair.value), message: 'Set YAML metadata "uses.sections" to a non-empty mapping.' });
          continue;
        }
        for (const sec of secMap.items) {
          const sk = isAlias(sec.key) ? sec.key.resolve(document) : sec.key;
          if (!isScalar(sk) || typeof sk.value !== 'string' || !sk.value.trim()) {
            diagnostics.push({ line: nodeLine(sec.key), message: 'Use non-empty heading slugs in YAML metadata "uses.sections".' });
            continue;
          }
          checkUseGroups(sec.value, false, `uses.sections.${sk.value}`);
        }
      } else {
        checkPathList(pair.value, `${label}.${k.value}`);
      }
    }
  };

  const forbidField = (key: string, message: string) => {
    const entry = entries.find(item => isScalar(item.key) && item.key.value === key);
    if (entry) diagnostics.push({ line: nodeLine(entry.key), message });
  };

  if ((expectedType ?? type) === 'play') {
    readField('description');
    readField('language');
    readField('source', false);
    readField('owner', false);
    forbidField('kind', 'Do not use YAML metadata "kind" on a Play.');
    readTextMap('titles');
  } else {
    readField('language', false);
    readField('owner', false);
    readField('kind', false);
    forbidField('source', 'Use YAML metadata "source" only on a Play.');
    forbidField('titles', 'Use YAML metadata "titles" only on a Play.');
  }
  const usesEntry = entries.find(item => isScalar(item.key) && item.key.value === 'uses');
  if (usesEntry) checkUseGroups(usesEntry.value, true, 'uses');
  // Shape only: Git/SHA validation of lenders belongs to the Dramaturg LORE index.
  readTextMap('lenders');
  const declaredSections = readTextMap('sections');
  return { type, sections: declaredSections, diagnostics };
}

const htmlComment = /<!--[\s\S]*?(?:-->|$)/gu;
const htmlElement = /<\/?[a-z][a-z0-9-]*(?:[\s/>]|$)/iu;

function hasHtmlElement(raw: string): boolean {
  return htmlElement.test(raw.replace(htmlComment, ''));
}

function checkHtmlElements(node: Nodes, offset: number, reportedLines: Set<number>, diagnostics: Diagnostic[]): void {
  if (node.type === 'html') {
    if (hasHtmlElement(node.value)) {
      const line = offset + (node.position?.start.line ?? 1);
      if (!reportedLines.has(line)) {
        reportedLines.add(line);
        diagnostics.push({
          line,
          message: 'Do not use HTML elements in the Markdown body.',
        });
      }
    }
    return;
  }
  if ('children' in node) {
    for (const child of node.children) {
      checkHtmlElements(child, offset, reportedLines, diagnostics);
    }
  }
}

function hasContent(node: Nodes): boolean {
  switch (node.type) {
    case 'text':
    case 'code':
    case 'inlineCode':
      return Boolean(node.value.trim());
    case 'image':
    case 'imageReference':
      return Boolean(node.alt?.trim());
    case 'heading':
      return false;
    default:
      return 'children' in node && node.children.some(hasContent);
  }
}

function checkTarget(item: ListItem, markdown: string, offset: number): Diagnostic | undefined {
  const line = offset + (item.position?.start.line ?? 1);
  const [first, ...rest] = item.children;
  const paragraph = first?.type === 'paragraph' ? first : undefined;
  const end = paragraph?.position?.end.offset;
  const text = paragraph ? markdown.slice(paragraph.position?.start.offset, end) : '';
  const marker = targetVerdict.exec(text);
  if (!marker || !planVerdicts.some(verdict => verdict === (marker[1] ?? marker[2]))) {
    return { line, message: `Start each Plan target with one verdict: ${planVerdicts.join(', ')}.` };
  }

  const result = text.slice(marker[0].length).trimStart();
  const resultParagraph = result ? paragraph : rest[0]?.type === 'paragraph' ? rest[0] : undefined;
  const resultStart = result && end !== undefined ? end - result.length : resultParagraph?.position?.start.offset;
  const opening = result || (resultParagraph ? markdown.slice(resultStart, resultParagraph.position?.end.offset) : '');
  const next = targetVerdict.exec(opening);
  const nextVerdict = next?.[1] ?? next?.[2];
  if (nextVerdict && verdictLike.test(nextVerdict)) {
    // A reference link may look like a bare marker until the full document is parsed.
    const isLink = resultParagraph?.children.some(node =>
      (node.type === 'link' || node.type === 'linkReference') && node.position?.start.offset === resultStart);
    if (!isLink) {
      const message = planVerdicts.some(verdict => verdict === nextVerdict)
        ? 'Keep only one verdict marker on each Plan target.'
        : `Unknown Plan target verdict marker "${nextVerdict}" after the leading verdict.`;
      return { line, message };
    }
  }
  if (rest.some(node => node.type === 'list')) {
    return { line, message: 'List Plan targets without nested target lists.' };
  }
  if (!fromMarkdown(result).children.some(hasContent) && !rest.some(hasContent)) {
    return { line, message: 'Add non-empty result text after the Plan target verdict.' };
  }
}

function checkSections(markdown: string, offset: number, sections: string[], type: ObjectType): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const order = new Map(sections.map((name, index) => [name, index]));
  const seen = new Set<string>();
  const tree = fromMarkdown(markdown);
  checkHtmlElements(tree, offset, new Set(), diagnostics);
  const lines = markdown.split('\n');
  let latest = -1;
  let section: { name: string; line: number; hasContent: boolean } | undefined;

  function finishSection() {
    if (section && !section.hasContent) {
      diagnostics.push({ line: section.line, message: `Add content under "## ${section.name}".` });
    }
    section = undefined;
  }

  for (const node of tree.children) {
    if (node.type !== 'heading' || node.depth > 2) {
      if (section && hasContent(node)) section.hasContent = true;
      if (type === 'plan' && section?.name === 'Targets') {
        if (node.type === 'list') {
          for (const item of node.children) {
            const diagnostic = checkTarget(item, markdown, offset);
            if (diagnostic) diagnostics.push(diagnostic);
          }
        } else if (node.type !== 'definition') {
          const line = offset + (node.position?.start.line ?? 1);
          diagnostics.push({ line, message: 'Put each Plan target in a Markdown list item.' });
        }
      }
      continue;
    }
    finishSection();
    if (node.depth === 1) continue;

    const bodyLine = node.position?.start.line ?? 1;
    const line = offset + bodyLine;
    const name = sectionName(node);
    const index = name === undefined ? undefined : order.get(name);
    if (name === undefined || index === undefined) {
      diagnostics.push({
        line,
        message: `Unexpected level-two heading "${lines[bodyLine - 1].trim()}". Use the section names in the ${objectLabel(type)} template.`,
      });
      continue;
    }
    if (seen.has(name)) {
      diagnostics.push({ line, message: `Keep only one "## ${name}" section.` });
    } else if (index < latest) {
      diagnostics.push({ line, message: `Move "## ${name}" before "## ${sections[latest]}".` });
    }
    seen.add(name);
    latest = Math.max(latest, index);
    section = { name, line, hasContent: false };
  }
  finishSection();

  for (const name of sections) {
    if (!seen.has(name)) {
      diagnostics.push({ line: offset + 1, message: `Add the required "## ${name}" section in template order.` });
    }
  }
  return diagnostics.sort((left, right) => left.line - right.line);
}

function objectLabel(type: ObjectType) {
  return type[0].toUpperCase() + type.slice(1);
}

/** Everything that is wrong with one file, in the order of its lines. `contract` is missing where the type is unknown or its template can't be read. */
export function inspect(source: string, contractOf: (type: ObjectType) => Contract | undefined, expectedType?: ObjectType): { type?: ObjectType; contract?: Contract; findings: Finding[] } {
  const object = splitObject(source);
  if ('error' in object) return { findings: [{ line: 1, message: object.error!, part: 'technical' }] };

  const metadata = checkMetadata(object.yaml, expectedType);
  const type = expectedType ?? metadata.type;
  const contract = type && contractOf(type);
  const technical = [...metadata.diagnostics];
  if (!type || !contract) return { type, findings: technical.map(one => ({ ...one, part: 'technical' })) };
  for (const { key, line } of metadata.sections ?? []) {
    if (type === 'play' && key === 'Name') {
      technical.push({
        line,
        message: 'Do not list "Name" in YAML metadata "sections". The billed title stays in the Play\'s declared language; put alternative titles in "titles".',
      });
    } else if (!contract.sections.includes(key)) {
      technical.push({
        line,
        message: `Unknown section "${key}" in YAML metadata "sections". Use the section names in the ${objectLabel(type)} template.`,
      });
    }
  }
  const prose = checkSections(object.markdown, object.bodyOffset, contract.sections, type);
  const findings: Finding[] = [...technical.map(one => ({ ...one, part: 'technical' as const })), ...prose.map(one => ({ ...one, part: 'prose' as const }))];
  return { type, contract, findings: findings.sort((left, right) => left.line - right.line) };
}

export function runChecker(defaultType?: ObjectType): number {
  const usage = defaultType
    ? 'Usage: node scripts/check-persona.ts [--] <persona.md> [<persona.md> ...]'
    : `Usage: node scripts/check-object.ts [--type <${objectTypes.join('|')}>] [--] <file.md> [<file.md> ...]`;
  let paths: string[];
  let expectedType: ObjectType | undefined;

  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        ...(!defaultType ? { type: { type: 'string' } } as const : {}),
      },
    });
    if (values.help || (positionals.length === 1 && positionals[0] === 'help')) {
      const description = defaultType
        ? 'Check Persona files against the Playwright Skill template.'
        : 'Check authored object structure. Without --type, each file selects its reference through YAML type.';
      console.log(`${description}\n${usage}`);
      return 0;
    }
    const requestedType = defaultType ?? values.type;
    if (requestedType !== undefined) {
      expectedType = objectTypes.find(type => type === requestedType);
      if (!expectedType) throw new Error(`Set --type to one of: ${objectTypes.join(', ')}.`);
    }
    if (!positionals.length) {
      throw new Error(defaultType ? 'Provide at least one Persona file.' : 'Provide at least one object file.');
    }
    paths = positionals;
  } catch (error) {
    console.error(`${(error as Error).message}\n${usage}`);
    return 3;
  }

  const contracts = new Map<ObjectType, Contract | undefined>();
  let contractFailed = false;

  function getContract(type: ObjectType) {
    if (contracts.has(type)) return contracts.get(type);

    const template = new URL(`../references/${type}.md`, import.meta.url);
    try {
      const contract = readContract(readFileSync(template, 'utf8'), type);
      contracts.set(type, contract);
      return contract;
    } catch (error) {
      console.error(`Cannot load the ${objectLabel(type)} template at ${fileURLToPath(template)}. ${(error as Error).message}`);
      contracts.set(type, undefined);
      contractFailed = true;
      return undefined;
    }
  }

  if (expectedType && !getContract(expectedType)) return 3;

  let failed = false;
  let unreadable = false;
  for (const path of paths) {
    let source: string;
    try {
      source = readFileSync(path, 'utf8');
    } catch (error) {
      const label = expectedType ? objectLabel(expectedType) : 'object';
      console.error(`${path}: Cannot read ${label}. ${(error as Error).message}`);
      unreadable = true;
      continue;
    }

    const { type, contract, findings } = inspect(source, getContract, expectedType);
    if (findings.length) {
      failed = true;
      for (const { line, message } of findings) console.error(`${path}:${line}: ${message}`);
    } else if (type && contract) {
      console.log(`${path}: ${objectLabel(type)} structure check passed.`);
    }
  }
  if (contractFailed) return 3;
  if (failed) return 1;
  if (unreadable) return 2;
  if (defaultType) {
    console.log('Before handoff, use references/persona.md (TO PAST) to review each section and check that each Persona can be played alone.');
  }
  return 0;
}
