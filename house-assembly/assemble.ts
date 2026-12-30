// Puts a house together from the texts that are really in it.
//   node assemble.ts <folder of the repository> <house> [--check]
// It writes the overview, the Repertoire, the Sourcebook, the front page and AGENTS.md of playhouses/<house> and touches no
// text of an author. A text that isn't there leaves its lines out, a text that is there gives them its own title.
// Who sits on which chair stands in the plan under "casting", once the Owner has decided it. Only the overview says so.
// With --check it writes nothing and says which records are out of date. It runs no other check and commits nothing.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

type Source = { id: string; language: string; edition: string; publication?: { title: string; year: number; authors: string[] } };
type Part = { section: string; needs?: string };
type Plan = {
  name: string;
  conversation: string;
  texts: string[];
  personas?: string[];
  seats: { vacant: string; held: string };
  casting?: Record<string, string | { persona: string; until: string }>;
  accounts: { file: string; needs?: string; parts?: Record<string, Part> }[];
  evidence: Record<string, { for: string[]; sources: Source[] }>;
};

const chapters = ['Line of Work', 'Origin', 'Restrictions', 'Encoding'];
const stop = (message: string): never => { console.error(`STOP: ${message}`); process.exit(2); };
const { values, positionals: [root, house] } = parseArgs({ allowPositionals: true, options: { check: { type: 'boolean' } } });
const own = join(dirname(fileURLToPath(import.meta.url)), house ?? '');
if (!root || !/^[a-z][a-z0-9-]*$/.test(house ?? '') || !existsSync(join(own, 'plan.json'))) stop('usage: node assemble.ts <folder of the repository> <house> [--check]');

const home = join(root, 'playhouses', house);
const read = (path: string): string => readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
const plan: Plan = JSON.parse(read(join(own, 'plan.json')));
const there = (path: string): boolean => existsSync(join(home, path));
if (!there('playhouse.md')) stop(`playhouses/${house}/playhouse.md isn't there. A house begins with its Place`);

// A Persona comes when she is written, so the house isn't missing her before that. Neither is she part of "all".
const known = [...plan.texts, ...plan.personas ?? []];
// A text of the house that the plan doesn't know would stay without a line, so that is no silent matter.
for (const folder of ['company', 'personas']) {
  const inside = there(folder) ? readdirSync(join(home, folder), { recursive: true }).map(path => `${folder}/${String(path).replaceAll('\\', '/')}`) : [];
  for (const path of inside) if (path.endsWith('.md') && path !== 'company/README.md' && !known.includes(path)) stop(`${path} is in the house and not in the plan`);
}

const titleOf = (path: string): string => /^title:[ \t]*["']?(.+?)["']?[ \t]*$/m.exec(/^---\n(.*?)\n---\n/s.exec(read(join(home, path)))?.[1] ?? '')?.[1] ?? stop(`${path} has no title`);
const holds = (condition: string): boolean => {
  if (condition === 'all') return plan.texts.every(there);
  if (condition !== 'playhouse.md' && !known.includes(condition)) stop(`"${condition}" is no text of the plan`);
  return there(condition);
};
// Nobody is cast who isn't there, and nobody sits where no chair is.
for (const [chair, cast] of Object.entries(plan.casting ?? {})) {
  const persona = typeof cast === 'string' ? cast : cast.persona;
  if (!plan.texts.includes(chair) || !there(chair)) stop(`the plan casts ${persona} into ${chair}, and that Position isn't there`);
  if (!plan.personas?.includes(persona) || !there(persona)) stop(`the plan casts ${persona}, and that Persona isn't there`);
}
const seatOf = (chair: string): string => {
  const cast = plan.casting?.[chair];
  if (!cast) return plan.seats.vacant;
  const { persona, until } = typeof cast === 'string' ? { persona: cast, until: '' } : cast;
  return `${plan.seats.held} [${titleOf(persona)}](${posix.relative('company', persona)})${until && ` ${until}`}`;
};
// Two marks at the beginning of a line: {if <what>} and {unless <what>}. Two inside it: {title <path>} and {seat <Position>}.
const fill = (text: string): string => text.split('\n').flatMap(line => {
  const [, word, condition, rest] = /^\{(if|unless) ([^}]+)\} ?(.*)$/.exec(line) ?? [];
  if (word && holds(condition) !== (word === 'if')) return [];
  return [(word ? rest : line).replace(/\{title ([^}]+)\}/g, (_, path) => titleOf(path)).replace(/\{seat ([^}]+)\}/g, (_, chair) => seatOf(chair)).replaceAll('LINK-TO-THE-CONVERSATION', plan.conversation)];
}).join('\n').replace(/\n{3,}/g, '\n\n');

// The Sourcebook: the frame of this house, then each author's account word for word, then what the witnesses say.
const split = (text: string, mark: string): { before: string; parts: { name: string; text: string }[] } => {
  const [before, ...rest] = text.split(new RegExp(`^${mark} `, 'm'));
  return { before: before.trim(), parts: rest.map(part => ({ name: part.slice(0, part.indexOf('\n')).trim(), text: part.slice(part.indexOf('\n') + 1).trim() })) };
};
const book = new Map(chapters.map(chapter => [chapter, [] as string[]]));
const put = (chapter: string, text: string): void => { (book.get(chapter) ?? stop(`"${chapter}" is no chapter of a Sourcebook`)).push(text); };
const frame = split(fill(read(join(own, 'records', 'sourcebook.md'))), '##');
for (const { name, text } of frame.parts) put(name, text);

for (const { file, needs, parts } of plan.accounts) {
  if (needs && !holds(needs)) continue;
  const text = read(join(own, 'accounts', file)).replace(/^---\n.*?\n---\n/s, '');
  const title = /^# (.+?)(?:: text for the Sourcebook)?$/m.exec(text)?.[1] ?? stop(`${file} has no title`);
  const { before, parts: said } = split(text.replace(/^# .+\n/m, ''), '##');
  const all = before ? [{ name: '', text: before }, ...said] : said;
  const named = all.flatMap(one => [one.name, ...split(one.text, '###').parts.map(part => `${one.name} > ${part.name}`)]);
  for (const name of Object.keys(parts ?? {})) if (!named.includes(name)) stop(`${file} has no part "${name}"`);
  const sorted = new Map<string, string[]>();
  for (const { name, text: words } of all) {
    const place = parts?.[name] ?? (chapters.includes(name) ? { section: name } : stop(`${file}: nobody has said where "${name || 'the beginning'}" belongs`));
    if (place.needs && !holds(place.needs)) continue;
    // Inside a part, what speaks of one text goes when that text isn't there.
    const inner = split(words, '###');
    const kept = inner.parts.filter(part => { const need = parts?.[`${name} > ${part.name}`]?.needs; return !need || holds(need); });
    const body = [inner.before, ...kept.map(part => `##### ${part.name}\n\n${part.text}`)].filter(Boolean).join('\n\n');
    sorted.set(place.section, [...sorted.get(place.section) ?? [], name && !chapters.includes(name) ? `#### ${name}\n\n${body}` : body.replace(/^##### /gm, '#### ')]);
  }
  for (const [chapter, words] of sorted) put(chapter, `### ${title}\n\n${words.join('\n\n')}`.replaceAll('](../../company/', '](company/').replaceAll(`](playhouses/${house}/`, ']('));
}

// The Dramaturg's index finds a witness by the heading, so the name in the front matter is made from it.
const slug = (heading: string): string => heading.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').trim().replaceAll(' ', '-');
const witnesses = split(read(join(own, 'records', 'evidence.md')), '##').parts;
for (const name of Object.keys(plan.evidence)) if (!witnesses.some(one => one.name === name)) stop(`the plan names the witness "${name}", and evidence.md doesn't`);
const used: { section: string; source: Source }[] = [];
for (const { name, text } of witnesses) {
  const about = plan.evidence[name] ?? stop(`evidence.md has "${name}", and the plan doesn't`);
  if (about.for.length && !about.for.some(holds)) continue;
  put('Origin', `### ${name}\n\n${text}`);
  used.push(...about.sources.map(source => ({ section: slug(name), source })));
}
const publications = [...new Map(used.filter(({ source }) => source.publication).map(({ source }) => [source.id, source])).values()];
const q = JSON.stringify;
const front = ['---', 'lore: 1', 'language: en',
  ...(used.length ? ['sources:', ...used.flatMap(({ section, source }) => [`  - section: ${q(section)}`, `    id: ${q(source.id)}`, `    language: ${source.language}`, `    edition: ${q(source.edition)}`])] : []),
  ...(publications.length ? ['publications:', ...publications.flatMap(({ id, publication }) => [`  - id: ${q(id)}`, `    title: ${q(publication!.title)}`, `    year: ${publication!.year}`, '    authors:', ...publication!.authors.map(author => `      - name: ${q(author)}`)])] : []),
  '---'].join('\n');

const records = new Map<string, string>([
  ...['company/README.md', 'repertoire.md', 'README.md', 'AGENTS.md'].map(path => [path, `${fill(read(join(own, 'records', path))).trim()}\n`] as [string, string]),
  ['sourcebook.md', `${front}\n\n# ${plan.name}: Sourcebook\n\n${chapters.map(chapter => `## ${chapter}\n\n${book.get(chapter)!.join('\n\n')}`).join('\n\n')}\n`],
]);

// No record leaves with an open mark, or with a link inside the house that leads nowhere.
for (const [path, text] of records) {
  const open = /\{(?:if|unless|title|seat) [^}]*\}|LINK-TO-THE-CONVERSATION/.exec(text);
  if (open) stop(`${path} still says ${open[0]}`);
  for (const [, target] of text.matchAll(/\]\(([^)\s#]+)[^)]*\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    const at = posix.normalize(posix.join(posix.dirname(path), target));
    if (!at.startsWith('..') && !records.has(at) && !there(at) && at !== 'company') stop(`${path} leads to ${at}, which isn't there`);
  }
}

const stale = [...records].filter(([path, text]) => !there(path) || read(join(home, path)) !== text).map(([path]) => path);
const missing = plan.texts.filter(path => !there(path));
console.log(`${plan.name}: ${plan.texts.length - missing.length} of ${plan.texts.length} texts of the Company are there.${missing.length ? ` Not there: ${missing.join(', ')}.` : ''} Personas: ${(plan.personas ?? []).filter(there).map(titleOf).join(', ') || 'none'}. Cast: ${Object.keys(plan.casting ?? {}).length}.`);
if (values.check) {
  console.log(stale.length ? `Out of date: ${stale.join(', ')}` : 'All five records are up to date.');
  process.exitCode = stale.length ? 1 : 0;
} else {
  for (const path of stale) {
    mkdirSync(dirname(join(home, path)), { recursive: true });
    writeFileSync(join(home, path), records.get(path)!);
  }
  console.log(stale.length ? `Written: ${stale.join(', ')}` : 'Nothing had changed.');
}
