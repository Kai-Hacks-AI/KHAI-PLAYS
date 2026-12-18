import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { fromMarkdown } from 'mdast-util-from-markdown';
import type { Code, Heading, Nodes } from 'mdast';
import { isAlias, isMap, isScalar, LineCounter, parseDocument, visit } from 'yaml';

const objectTypes = ['persona', 'place', 'piece'] as const;
type ObjectType = (typeof objectTypes)[number];

type Diagnostic = { line: number; message: string };
type Contract = { metadata: string[]; objectType: ObjectType; sections: string[] };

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
  if (metadata.length !== 2 || !metadata.includes('title') || !metadata.includes('type')) {
    throw new Error('The reference needs title and type in its YAML example.');
  }
  if (sections.length !== 6 || new Set(sections).size !== sections.length) {
    throw new Error('The reference needs six distinct plain-text level-two headings.');
  }
  const objectType = document.get('type');
  if (objectType !== expectedType) {
    throw new Error(`The reference YAML type should be "${expectedType}".`);
  }
  return { metadata, objectType: expectedType, sections };
}

function checkMetadata(source: string, keys: string[], objectType: string): Diagnostic[] {
  const { document, diagnostics, lineCounter } = readYaml(source);
  if (diagnostics.length) return diagnostics;
  if (!isMap(document.contents)) {
    return [{ line: 2, message: `Use a YAML mapping with required metadata: ${keys.join(', ')}.` }];
  }
  for (const key of keys) {
    const entry = document.contents.items.find(item => isScalar(item.key) && item.key.value === key);
    if (!entry) {
      diagnostics.push({ line: 1, message: `Add required YAML metadata "${key}".` });
      continue;
    }
    const value = isAlias(entry.value) ? entry.value.resolve(document) : entry.value;
    if (!isScalar(value) || typeof value.value !== 'string' || !value.value.trim()) {
      const line = lineCounter.linePos(entry.value?.range?.[0] ?? entry.key?.range?.[0] ?? 0).line + 1;
      diagnostics.push({ line, message: `Set YAML metadata "${key}" to non-empty text.` });
    } else if (key === 'type' && value.value !== objectType) {
      const line = lineCounter.linePos(entry.value?.range?.[0] ?? 0).line + 1;
      diagnostics.push({ line, message: `Set YAML metadata "type" to "${objectType}".` });
    }
  }
  return diagnostics;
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

function checkSections(markdown: string, offset: number, sections: string[], label: string): Diagnostic[] {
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
        message: `Unexpected level-two heading "${lines[bodyLine - 1].trim()}". Use the section names in the ${label} template.`,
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

export function runChecker(defaultType?: ObjectType): number {
  const usage = defaultType
    ? 'Usage: node scripts/check-persona.ts [--] <persona.md> [<persona.md> ...]'
    : 'Usage: node scripts/check-object.ts --type <persona|place|piece> [--] <file.md> [<file.md> ...]';
  let paths: string[];
  let type: ObjectType;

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
        : 'Check elementary object structure against its authoring reference.';
      console.log(`${description}\n${usage}`);
      return 0;
    }
    const selected = objectTypes.find(item => item === (defaultType ?? values.type));
    if (!selected) throw new Error('Set --type to persona, place, or piece.');
    if (!positionals.length) {
      throw new Error(defaultType ? 'Provide at least one Persona file.' : 'Provide at least one object file.');
    }
    type = selected;
    paths = positionals;
  } catch (error) {
    console.error(`${(error as Error).message}\n${usage}`);
    return 3;
  }

  const label = type[0].toUpperCase() + type.slice(1);
  const template = new URL(`../references/${type}.md`, import.meta.url);
  let contract: Contract;
  try {
    contract = readContract(readFileSync(template, 'utf8'), type);
  } catch (error) {
    console.error(`Cannot load the ${label} template at ${template.pathname}. ${(error as Error).message}`);
    return 3;
  }

  let failed = false;
  let unreadable = false;
  for (const path of paths) {
    let source: string;
    try {
      source = readFileSync(path, 'utf8');
    } catch (error) {
      console.error(`${path}: Cannot read ${label}. ${(error as Error).message}`);
      unreadable = true;
      continue;
    }
    const object = splitObject(source);
    const diagnostics = 'error' in object
      ? [{ line: 1, message: object.error }]
      : [
          ...checkMetadata(object.yaml, contract.metadata, contract.objectType),
          ...checkSections(object.markdown, object.bodyOffset, contract.sections, label),
        ];
    if (diagnostics.length) {
      failed = true;
      for (const { line, message } of diagnostics) console.error(`${path}:${line}: ${message}`);
    } else {
      console.log(`${path}: ${label} structure check passed.`);
    }
  }
  if (failed) return 1;
  if (unreadable) return 2;
  if (defaultType) {
    console.log('Before handoff, use references/persona.md (TO PAST) to review each section and check that each Persona can be played alone.');
  }
  return 0;
}
