// What holds for the words of letters and records alike. The rules are those both queues had from the beginning.
import { Refused } from './envelope.ts';

const limit = 16 * 1024;
const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

/** Whether these signs are the beginning of a commit of this repository. Only Git knows. */
export type IsCommit = (digits: string) => boolean;

/** The text of a file, if it is plain text that every machine shows alike. */
export function plainText(bytes: Uint8Array): string {
  if (bytes.length > limit) throw new Refused(`It is larger than ${limit} bytes.`);
  let text: string;
  try {
    text = decoder.decode(bytes);
  } catch {
    throw new Refused('It is not UTF-8 text.');
  }
  if (text.includes('\r')) throw new Refused('It has Windows line ends. Save it with simple ones.');
  if (/[^\P{Cc}\n\t]|[\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/u.test(text)) throw new Refused('It holds hidden characters.');
  if (!text.endsWith('\n')) throw new Refused('Its last line has no end.');
  return text;
}

// A pull request may name a letter or a commission, and never the other way round. This catches habits and slips.
// Whoever wants to get around it in plain words will manage.
const repositoryLink = /kai-hacks-ai\/khai-plays/iu;
const pullRequest = /#\d{3,5}(?!\w)|\bGH-\d+\b|\bPRs?\s*#?\d+\b|\bpull[ -]requests?\s+#?\d+\b|\bpulls?\/\d+/iu;
const wrongWay: [RegExp, string][] = [
  [repositoryLink, 'a link into this repository'],
  [pullRequest, 'a pull request or an issue'],
  [/\bissues?\s+#\d+\b|\b(?:issues|discussions|actions\/runs)\/\d+/iu, 'an issue or a run'],
  [/\b(?=[\da-f]*\d)(?=[\da-f]*[a-f])[\da-f]{7,40}\b/iu, 'a commit'],
  [/(?<![\w./-])(?:(?:refs\/heads|origin|claude)\/\S|(?:rehearsal|hotfix|rigging|commission)\/\w|workshop\/[\w-]+\/\w|queue\/(?:communication|commission)\b)/iu, 'a branch'],
  [/(?<![\w.-])(?:\.github|\.kaal|delivery|kaal|company|patterns|plays|playhouses|productions|performances|publications|playmaking)\/(?:[\w.-]+\/)*[\w-]+\.[a-z][a-z\d]*\b/iu, 'a file of the repository'],
  [/(?<![\w./-])[\w-]+(?:\.[\w-]+)*\.(?:md|mjs|cjs|(?<!\bnode\.)js|ts|py|sh|json|ya?ml|ps1|patch|sha256)\b/iu, 'a file'],
];
const abroad = /\bhttps?:\/\/[^\s<>()\]]+/giu;
const uuid = /\b[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\b/giu;

/** Undoes percent signs and character numbers, which show a reader one thing and a search another. */
function plain(text: string): string {
  // Each round makes the text shorter, so this comes to an end.
  for (;;) {
    const next = text
      .replace(/&#(?:x([\da-f]{1,6})|(\d{1,7}));/giu, (all, hex, decimal) => {
        const point = hex ? parseInt(hex, 16) : Number(decimal);
        return point <= 0x10ffff ? String.fromCodePoint(point) : all;
      })
      .replace(/(?:%[\da-f]{2})+/giu, all => {
        try { return decodeURIComponent(all); } catch { return all; }
      });
    if (next === text) return text;
    text = next;
  }
}

/** The text without links to elsewhere. What they contain is no reference to this repository. */
const ownWords = (text: string) => text.replace(abroad, link => repositoryLink.test(plain(link)) ? link : ' ');

/** A letter names no pull request, issue, branch, commit or file of the repository. */
export function expectLetterWords(text: string, isCommit: IsCommit): void {
  const own = ownWords(text);
  const prose = plain(own).replace(uuid, ' ');
  for (const [pattern, what] of wrongWay) {
    const found = pattern.exec(prose)?.[0];
    if (found) throw new Refused(`It names ${what}: ${JSON.stringify(found)}.`);
  }
  // Digits alone are a number, unless a commit of this repository begins with them.
  const commit = prose.match(/(?<![\w.,-])\d{7,40}(?![\w]|[.,-]\d)/gu)?.find(isCommit);
  if (commit) throw new Refused(`It names a commit: ${JSON.stringify(commit)}.`);
  for (const [, inline, defined] of own.matchAll(/\]\(\s*<?([^\s)>]*)|^ {0,3}\[[^\]]+\]:\s*<?([^\s>]+)/gmu)) {
    const target = inline ?? defined;
    if (target && !target.startsWith('#')) throw new Refused(`It links to ${JSON.stringify(target)}, which is neither a web page elsewhere nor a place in the letter.`);
  }
}

/** A record may name a commit and a file. It names no pull request. */
export function expectRecordWords(text: string): void {
  const pull = pullRequest.exec(plain(ownWords(text)))?.[0];
  if (pull) throw new Refused(`It names a pull request or an issue by its number: ${JSON.stringify(pull)}. Name the commit, or the commission.`);
}
