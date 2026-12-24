import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Code, Heading, ListItem, Nodes } from 'mdast';
import { isAlias, isMap, isScalar, LineCounter, parseDocument, visit } from 'yaml';

const objectTypes = ['persona', 'place', 'piece', 'plot', 'plan', 'play', 'position', 'process', 'pitch'] as const;
type ObjectType = (typeof objectTypes)[number];

type Diagnostic = { line: number; message: string };
type Contract = { sections: string[] };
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
  const metadata = document.contents.items.map(({ key, value }) => {
    if (!isScalar(key) || typeof key.value !== 'string' || !key.value.trim() ||
        !isScalar(value) || typeof value.value !== 'string' || !value.value.trim()) {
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
  const allowed = expectedType === 'play' ? required : [...requiredMetadata, 'language'];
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

function checkMetadata(source: string, expectedType?: ObjectType): { type?: ObjectType; diagnostics: Diagnostic[] } {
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

  readField('title');
  const declaration = readField('type');
  const type = objectTypes.find(item => item === declaration?.value);
  if (declaration && expectedType && type !== expectedType) {
    diagnostics.push({ line: declaration.line, message: `Set YAML metadata "type" to "${expectedType}".` });
  } else if (declaration && !type) {
    diagnostics.push({ line: declaration.line, message: `Unsupported YAML metadata "type" "${declaration.value}". Use ${objectTypes.join(', ')}.` });
  }
  if ((expectedType ?? type) === 'play') {
    readField('description');
    readField('language');
  } else {
    readField('language', false);
  }
  return { type, diagnostics };
}

const htmlToken = /<!--[\s\S]*?(?:-->|$)|<(script|style)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^"'<>])*?>[\s\S]*?(?:<\/\1\s*>|$)|<\/?[a-z][a-z0-9-]*(?:\s(?:"[^"]*"|'[^']*'|[^"'<>])*)?\/?>/giu;
const allowedTagOpen = /^<(div|span)(\s+(?:"[^"]*"|'[^']*'|[^"'<>])*)>$/iu;
const htmlAttribute = /([a-z_:][a-z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`/]+)))?/giu;
const allowedLangClose = /^<\/(div|span)\s*>$/iu;
const whitespaceEntities = new Set([
  'nbsp', 'tab', 'newline', 'ensp', 'emsp', 'emsp13', 'emsp14', 'numsp', 'puncsp',
  'thinsp', 'hairsp', 'thinspace', 'mediumspace', 'thickspace', 'verythinspace',
  'zerowidthspace', 'zwnj', 'zwj', 'nobreak',
  'negativethinspace', 'negativemediumspace', 'negativethickspace', 'negativeverythinspace',
]);

function openLangTag(tag: string): string | undefined {
  if (tag.endsWith('/>')) return undefined;
  const match = allowedTagOpen.exec(tag);
  if (!match?.[2]) return undefined;
  const attrs = match[2];
  let position = 0;
  let hasLang = false;
  for (const attr of attrs.matchAll(htmlAttribute)) {
    const index = attr.index ?? 0;
    if (attrs.slice(position, index).trim()) return undefined;
    position = index + attr[0].length;
    if (attr[1].toLowerCase() === 'lang') {
      const value = (attr[2] ?? attr[3] ?? attr[4] ?? '').trim();
      if (!value) return undefined;
      hasLang = true;
    }
  }
  if (attrs.slice(position).trim()) return undefined;
  return hasLang ? match[1].toLowerCase() : undefined;
}

function hasVisibleProse(text: string): boolean {
  const decoded = text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z][a-z0-9]*));?/giu, (match, hex, dec, named) => {
    if (hex) {
      const code = Number.parseInt(hex, 16);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    if (dec) {
      const code = Number.parseInt(dec, 10);
      return code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return whitespaceEntities.has(named.toLowerCase()) ? ' ' : match;
  });
  return decoded.replace(/[\s\u200B-\u200D\u2060\uFEFF]+/gu, '').length > 0;
}

function htmlHasLangContent(source: string): boolean {
  const stack: string[] = [];
  let offset = 0;
  for (const match of source.matchAll(htmlToken)) {
    const index = match.index ?? 0;
    if (stack.length > 0 && hasVisibleProse(source.slice(offset, index))) return true;
    offset = index + match[0].length;
    const open = openLangTag(match[0]);
    if (open) {
      stack.push(open);
      continue;
    }
    const close = allowedLangClose.exec(match[0]);
    if (close && stack.at(-1) === close[1].toLowerCase()) stack.pop();
  }
  return stack.length > 0 && hasVisibleProse(source.slice(offset));
}

function hasContent(node: Nodes): boolean {
  switch (node.type) {
    case 'text':
    case 'code':
    case 'inlineCode':
      return Boolean(node.value.trim());
    case 'html':
      return htmlHasLangContent(node.value);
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
  const { children } = fromMarkdown(markdown);
  const lines = markdown.split('\n');
  let latest = -1;
  let section: { name: string; line: number; hasContent: boolean } | undefined;

  function finishSection() {
    if (section && !section.hasContent) {
      diagnostics.push({ line: section.line, message: `Add content under "## ${section.name}".` });
    }
    section = undefined;
  }

  for (const node of children) {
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
      console.error(`Cannot load the ${objectLabel(type)} template at ${template.pathname}. ${(error as Error).message}`);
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

    const object = splitObject(source);
    if ('error' in object) {
      console.error(`${path}:1: ${object.error}`);
      failed = true;
      continue;
    }

    const metadata = checkMetadata(object.yaml, expectedType);
    const type = expectedType ?? metadata.type;
    const contract = type && getContract(type);
    const diagnostics = [...metadata.diagnostics];
    if (type && contract) {
      diagnostics.push(...checkSections(object.markdown, object.bodyOffset, contract.sections, type));
    }

    if (diagnostics.length) {
      failed = true;
      for (const { line, message } of diagnostics) console.error(`${path}:${line}: ${message}`);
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
