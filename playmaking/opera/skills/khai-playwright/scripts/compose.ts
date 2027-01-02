// Makes a file out of an author's page and of what the runner knows. It asks nobody, and the same page with the same knowledge always makes the same file.
import { stringify } from 'yaml';
import type { Finding } from './object-structure.ts';

/** What stands above the prose, line by line, and where each value comes from. */
export type Template = Record<string, { from: 'page' | 'type' | 'brief' | 'authorization' | 'new'; optional?: boolean }>;
export type Asked = { type: string; page: string; known: Record<string, unknown> };
/** `pageLines` holds for each line of the file its line on the page, and null for a technical one. */
export type Made = { file: string; pageLines: (number | null)[] } | { findings: Finding[] };

type Value = { value: string; line: number | null };
type Page = { title: Value; voice: Value | null; prose: string[]; proseAt: number };

const about = (line: number, message: string): { findings: Finding[] } => ({ findings: [{ line, message, part: 'prose' }] });

/** A page has a title, one line on the voice if the author wants it, and then the chapters. */
function readPage(text: string): Page | { findings: Finding[] } {
  const lines = text.replace(/^\uFEFF/u, '').split(/\r?\n/u);
  const written = lines.flatMap((line, at) => line.trim() ? [at] : []);
  const first = written[0] ?? 0;
  if (/^---\s*$/u.test(lines[first])) return about(first + 1, 'Begin with the title. The technical lines above it are not yours to write.');
  const title = /^# +(.*\S)\s*$/u.exec(lines[first])?.[1];
  if (!title) return about(first + 1, 'Begin the page with its title: one "#", a space, and the name.');
  const proseAt = lines.findIndex((line, at) => at > first && /^## /u.test(line));
  if (proseAt === -1) return about(first + 1, 'Write the chapters below the title, each under its heading with "##".');
  const between = written.filter(at => at > first && at < proseAt);
  if (between.length > 1) return about(between[1] + 1, 'Between the title and the first chapter there is room for one line on the voice of the text, and for no more.');
  return { title: { value: title, line: first }, voice: between.length ? { value: lines[between[0]].trim(), line: between[0] } : null, prose: lines.slice(proseAt), proseAt };
}

const goodValue: Record<string, (value: string) => boolean> = {
  language: value => /^[a-z]{2,8}(-[a-z0-9]{1,8})*$/iu.test(value),
  owner: value => /^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*\.md$/iu.test(value),
  guid: value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u.test(value),
};

/** What the runner says is taken only if it is said. Nothing is guessed, and an optional value is left out only by a null. */
function known(template: Template, given: Record<string, unknown>): Map<string, string> {
  const names = Object.keys(template).filter(name => !['page', 'type'].includes(template[name].from));
  for (const name of Object.keys(given)) if (!names.includes(name)) throw new Error(`"${name}" has no place in this template`);
  return new Map(names.flatMap((name): [string, string][] => {
    const value = given[name];
    if (value === null && template[name].optional) return [];
    if (typeof value !== 'string' || !goodValue[name]?.(value)) throw new Error(`${name}, which comes from the ${template[name].from === 'new' ? 'runner' : template[name].from}, is missing or has no good form: ${JSON.stringify(value)}`);
    return [[name, value]];
  }));
}

export function compose({ type, page: text, known: given }: Asked, template: Template): Made {
  const values = known(template, given);
  const page = readPage(text);
  if ('findings' in page) return page;

  const above = Object.entries(template).flatMap(([name, { from }]): { name: string; value: string; line: number | null }[] => {
    if (from === 'type') return [{ name, value: type, line: null }];
    const own = from === 'page' ? page[name as 'title' | 'voice'] : values.has(name) ? { value: values.get(name)!, line: null } : null;
    return own ? [{ name, ...own }] : [];
  });
  const top = above.map(({ name, value }) => stringify({ [name]: value }, { lineWidth: 0 }).trimEnd());
  return {
    file: ['---', ...top, '---', '', ...page.prose].join('\n'),
    pageLines: [null, ...above.map(({ line }) => line === null ? null : line + 1), null, null, ...page.prose.map((_, at) => page.proseAt + at + 1)],
  };
}
