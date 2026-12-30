// Says in plain sentences what the technical lines and the prose of our finished files show. It reads and never changes a file.
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { posix, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export type Kept = { path: string; type: string; title: string; language: string | null; owner: string | null; guid: string | null; body: string };

const TYPES = ['persona', 'position', 'place', 'piece', 'plot', 'play', 'process', 'plan', 'pitch'];
/** What isn't ours to list: programs, and everything that is only on its way or kept as evidence. */
const NO_STOCK = ['node_modules', '.git', 'commissions', 'rehearsals', 'evaluation', 'fixtures', 'delivery'];
/** Two texts are nearly the same when this share of their groups of three words is common to both. */
const NEARLY = 0.6;

const text = (value: unknown) => typeof value === 'string' && value.trim() ? value.trim() : null;

/** Every Markdown file below the root, by its address in the repository. */
function* pages(root: string, folder = ''): Generator<{ path: string; lines: Record<string, unknown>; body: string }> {
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) {
    const path = posix.join(folder, entry.name);
    if (entry.isDirectory()) { if (!NO_STOCK.includes(entry.name)) yield* pages(root, path); continue; }
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const whole = readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
    const found = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(whole);
    let lines: unknown = {};
    try { if (found) lines = parse(found[1]); } catch (error) { throw new Error(`${path}: its technical lines can't be read. ${(error as Error).message.split('\n')[0]}`); }
    yield { path, lines: lines !== null && typeof lines === 'object' ? lines as Record<string, unknown> : {}, body: found ? found[2] : whole };
  }
}

/** The finished texts: every file that says which khai type it is. */
export const readStock = (root: string): Kept[] => [...pages(root)].flatMap(({ path, lines, body }) => {
  const type = text(lines.type);
  return type && TYPES.includes(type) ? [{ path, type, title: text(lines.title) ?? posix.basename(path, '.md'), language: text(lines.language), owner: text(lines.owner), guid: text(lines.guid), body }] : [];
});

/** The unit a file lies in, such as playhouses/bac. What lies in no such unit belongs to its first folder. */
const unitOf = (path: string) => path.split('/').slice(0, /^(playhouses|plays|patterns|productions)\//.test(path) ? 2 : 1).join('/');
const named = ({ type, title, language }: Kept) => `${type} “${title}”, ${language ? `in ${language}` : 'language unknown'}`;

export const list = (stock: Kept[]) => stock
  .toSorted((a, b) => `${a.type} ${a.path}` < `${b.type} ${b.path}` ? -1 : 1)
  .map(kept => `${named(kept)}, owner ${kept.owner ?? `by its folder ${unitOf(kept.path)}`}, at ${kept.path}.${kept.guid ? '' : ' It has no number of its own.'}`);

/** Letters and digits of any script, in small letters. */
const wordsOf = (prose: string) => prose.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const triples = (prose: string) => { const words = wordsOf(prose); return new Set(words.slice(2).map((_, at) => words.slice(at, at + 3).join(' '))); };

export function doubles(stock: Kept[]): string[] {
  const all = stock.map(kept => ({ ...kept, words: wordsOf(kept.body).join(' '), triples: triples(kept.body) }));
  return all.flatMap((one, at) => all.slice(at + 1).flatMap(other => {
    const common = [...one.triples].filter(three => other.triples.has(three)).length;
    const either = one.triples.size + other.triples.size - common;
    const same = [
      ...(one.guid && one.guid === other.guid ? ['the same number'] : []),
      ...(one.type === other.type && one.title.toLowerCase() === other.title.toLowerCase() ? ['the same type and title'] : []),
      ...(one.words && one.words === other.words ? ['the same prose'] : either && common / either >= NEARLY ? ['nearly the same prose'] : []),
    ];
    return same.length ? [`${one.path} and ${other.path} have ${same.join(', ')}.`] : [];
  }));
}

export function find(stock: Kept[], wanted: string[]): string[] {
  const found = stock.flatMap(kept => {
    const words = new Set(wordsOf(`${kept.title} ${kept.body}`));
    const here = wanted.filter(word => wordsOf(word).length > 0 && wordsOf(word).every(part => words.has(part)));
    return here.length ? [`${named(kept)}, at ${kept.path}: ${here.join(', ')}`] : [];
  });
  return found.length ? found : [`Nothing in ${stock.length} ${stock.length === 1 ? 'file' : 'files'} holds ${wanted.join(' or ')}.`];
}

/** Where each page leads: the owner in its technical lines, and every address in its prose that begins with a folder of ours. Addresses on the web aren't asked. */
const leads = (root: string) => [...pages(root)].map(({ path, lines, body }) => {
  const links = [...body.matchAll(/\]\(([^)\s]+)\)/g)].map(([, to]) => to.split('#')[0]).filter(to => to && !/^[a-z][a-z0-9+.-]*:/i.test(to))
    .map(to => to.startsWith('/') ? to.slice(1) : posix.join(posix.dirname(path), decodeURIComponent(to)));
  const addresses = [...body.matchAll(/`([\w.-]+(?:\/[\w.-]+)+\.md)`/g)].map(([, to]) => to).filter(to => !to.startsWith('../') && existsSync(join(root, to.split('/')[0])));
  return { path, owner: text(lines.owner), to: [...new Set([...links, ...addresses])], stays: path.startsWith('performances/') ? ' It is a record of what was, and stays as it is.' : '' };
});

export const leadsNowhere = (root: string): string[] => leads(root).flatMap(({ path, owner, to, stays }) => {
  const gone = (address: string) => !existsSync(join(root, address));
  return [
    ...(owner && gone(owner) ? [`${path} names ${owner} as its owner, and nothing is there.${stays}`] : []),
    ...to.filter(gone).map(address => `${path} leads to ${address}, and nothing is there.${stays}`),
  ];
});

export function whoNames(root: string, address: string): string[] {
  const found = leads(root).flatMap(({ path, owner, to, stays }) => path === address ? [] : [
    ...(owner === address ? [`${path} names it as its owner.${stays}`] : []),
    ...(to.includes(address) ? [`${path} leads to it.${stays}`] : []),
  ]);
  return found.length ? found : [`Nobody names ${address}.`];
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [root, question, ...words] = process.argv.slice(2);
  const answers: Record<string, () => string[]> = {
    list: () => list(readStock(root)),
    doubles: () => { const found = doubles(readStock(root)); return found.length ? found : ['Nothing stands twice.']; },
    'leads-nowhere': () => { const found = leadsNowhere(root); return found.length ? found : ['Everything leads somewhere.']; },
    find: () => find(readStock(root), words),
    'who-names': () => whoNames(root, words[0]),
  };
  if (!root || !Object.hasOwn(answers, question ?? '') || ['find', 'who-names'].includes(question) !== words.length > 0) {
    console.error('stock.ts <folder> and one of: list, doubles, leads-nowhere, who-names <address>, find <word> ...');
    process.exitCode = 2;
  } else console.log(answers[question]().join('\n'));
}
