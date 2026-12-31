// The letters of the Company: company/post/<year>/<month>/<day>/<time>-<name>.md, one letter each. Who waits for whom is
// worked out from the letters themselves. Nobody keeps a list.
import { read, Refused, slug, type Envelope } from './envelope.ts';
import { expectLetterWords, plainText, type IsCommit } from './text.ts';

export const letterFolder = 'company/post';
const letterPath = new RegExp(`^${letterFolder}/(\\d\\d/\\d\\d/\\d\\d)/(\\d{4})-[a-z\\d]+(?:-[a-z\\d]+)*\\.md(?![\\s\\S])`);

export type Letter = {
  path: string; id: string; from: string; to: string[]; sent: string; subject: string; wants?: string;
  answers: string[]; replaces: string[]; carried?: string; formerly?: string; body: string;
};

const folderOf = (sent: string) => sent.slice(2, 10).replaceAll('-', '/');
const minuteOf = (sent: string) => sent.slice(11, 13) + sent.slice(14, 16);
export const letterName = (sent: string, subject: string, again = ''): string => `${letterFolder}/${folderOf(sent)}/${minuteOf(sent)}-${slug(subject)}${again}.md`;

/** Reads one letter, or refuses it. What it refers to is judged with all the others, by `expectReferences`. */
export function readLetter(path: string, bytes: Uint8Array, isCommit: IsCommit): Letter {
  try {
    const [, folder, minute] = letterPath.exec(path) ?? [];
    if (!folder) throw new Refused(`Its path isn't ${letterFolder}/<year>/<month>/<day>/<time>-<name>.md, with small letters from a to z, digits and hyphens.`);
    const { envelope, body } = read('letter', plainText(bytes));
    const { id, from, to, sent, subject, wants, answers = [], replaces = [], carried, formerly } = envelope as Envelope & Letter;
    if (folder !== folderOf(sent) || minute !== minuteOf(sent)) throw new Refused(`It was sent at ${sent}, so its path begins with ${letterFolder}/${folderOf(sent)}/${minuteOf(sent)}-.`);
    // Whoever leaves a seat may hand it over to the next one there. Nothing else goes from a seat to itself, because it could never be answered.
    if (to.includes(from) && (wants || to.length > 1)) throw new Refused(`It is from ${JSON.stringify(from)} and to the same seat. Only a handover to the next holder goes there, alone and without a wish.`);
    expectLetterWords([subject, wants, body].filter(Boolean).join('\n\n'), isCommit);
    return { path, id, from, to, sent, subject, wants, answers, replaces, carried, formerly, body };
  } catch (error) {
    if (error instanceof Refused) error.path ??= path;
    throw error;
  }
}

/** Each letter leads only to letters that are there, and only to those that its sender may answer or replace. */
export function expectReferences(letters: Letter[]): void {
  const byId = new Map(letters.map(letter => [letter.id, letter]));
  for (const { path, id, from, answers, replaces } of letters) {
    for (const [name, wanted] of [['answers', answers], ['replaces', replaces]] as const) for (const other of wanted) {
      const target = byId.get(other);
      if (!target) throw new Refused(`${JSON.stringify(name)}: there is no letter ${other}.`, path);
      if (other === id) throw new Refused('It leads back to itself in a circle.', path);
      if (name === 'replaces' && target.from !== from) throw new Refused(`Only its sender can replace the letter ${other}.`, path);
      if (target.from !== from && !target.to.includes(from)) throw new Refused(`The seat ${JSON.stringify(from)} neither wrote nor got the letter ${other}, so it can't answer it.`, path);
    }
  }
  const open = new Map(byId);
  for (let before = Infinity; open.size && open.size < before;) {
    before = open.size;
    for (const [id, { answers, replaces }] of open) if (![...answers, ...replaces].some(other => open.has(other))) open.delete(id);
  }
  const [first] = open.values();
  if (first) throw new Refused('It leads back to itself in a circle. An answer names the earlier letter, and the earlier letter stays as it is.', first.path);
}

/** Those who were asked and haven't answered. A letter that was replaced waits for nobody. */
export function due(letter: Letter, letters: Letter[]): string[] {
  if (!letter.wants || letters.some(({ replaces }) => replaces.includes(letter.id))) return [];
  return letter.to.filter(name => !letters.some(({ from, answers }) => from === name && name !== letter.from && answers.includes(letter.id)));
}
export const settled = (letter: Letter, letters: Letter[]): boolean => !due(letter, letters).length;

export const byTime = (a: { sent: string; id: string }, b: { sent: string; id: string }): number =>
  a.sent < b.sent ? -1 : a.sent > b.sent ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

/** All that led to a letter and all that came of it, the oldest first. */
export function thread(id: string, letters: Letter[]): Letter[] {
  const found = new Set([id]);
  for (let before = 0; before < found.size;) {
    before = found.size;
    for (const letter of letters) {
      const others = [...letter.answers, ...letter.replaces];
      if (found.has(letter.id)) others.forEach(other => found.add(other));
      else if (others.some(other => found.has(other))) found.add(letter.id);
    }
  }
  return inOrder(letters.filter(letter => found.has(letter.id)));
}

/**
 * The oldest first, and a letter always after those it answers or replaces. Letters of the same second would otherwise
 * stand in the order of their identities, which says nothing about which came first.
 */
export function inOrder(letters: Letter[]): Letter[] {
  const waiting = letters.toSorted(byTime);
  const placed: Letter[] = [];
  const ids = new Set(waiting.map(({ id }) => id));
  const done = new Set<string>();
  while (waiting.length) {
    // References never form a circle (expectReferences), so one of the letters is always free to come next.
    const next = waiting.findIndex(({ answers, replaces }) => [...answers, ...replaces].every(other => !ids.has(other) || done.has(other)));
    const [letter] = waiting.splice(next < 0 ? 0 : next, 1);
    placed.push(letter);
    done.add(letter.id);
  }
  return placed;
}
