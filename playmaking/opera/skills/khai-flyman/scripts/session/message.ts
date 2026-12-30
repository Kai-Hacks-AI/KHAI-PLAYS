// Puts the files of an authorization into one message, in its order. The same files always give the same message.
import { createHash } from 'node:crypto';
import { stringify } from 'yaml';
import type { Accepted, AcceptedFile, AcceptedPlaying, AcceptedResearching } from './accepted.ts';
import { SKILLS, split, Stop, type Part, type Session } from './authorization.ts';

export type Message = { text: string; sha256: string; characters: number; /** What stands in place of the program's own words, or null. */ opening: string | null };

const line = (value: unknown) => typeof value === 'string' && value.trim() !== '' && !value.includes('\n') ? value.trim() : null;

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');
export const asMessage = (text: string, opening: string | null = null): Message => ({ text, sha256: sha256(text), characters: [...text].length, opening });

function open({ path, bytes }: AcceptedFile): { front: Record<string, unknown>; body: string } {
  let decoded: string;
  try { decoded = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); } catch { throw new Stop(`${path}: it is no clean text`); }
  if (/[\0\uFEFF]/.test(decoded)) throw new Stop(`${path}: it is no clean text`);
  const { front, body: below } = split(decoded, path);
  const body = below.replace(/^\n+|\s+$/g, '');
  if (!body.trim()) throw new Stop(`${path}: it is empty below its front matter`);
  return { front, body };
}

/** The first message to an author: the file as it stands, without its front matter. */
export const firstMessage = (file: AcceptedFile): Message => asMessage(`${open(file).body}\n`);

/** A text as somebody reads it: under its title, followed by its voice if it has one. What else stands above it is for our tools. */
function proseOf(front: Record<string, unknown>, body: string): string {
  const title = line(front.title);
  const heading = `# ${title}`;
  const voice = line(front.voice);
  return [...(!title || body.split('\n')[0].trimEnd() === heading ? [] : [heading]), ...(voice ? [voice] : []), body].join('\n\n');
}

/** A file as an author gets it. Of a Skill the name and the description stay, because the program finds it by them. */
export function asProse(file: AcceptedFile): Buffer {
  if (!file.path.endsWith('.md') || !file.bytes.subarray(0, 4).equals(Buffer.from('---\n'))) return file.bytes;
  const { front, body } = open(file);
  if (!file.path.startsWith(`${SKILLS}/`) || !file.path.endsWith('/SKILL.md')) return Buffer.from(`${proseOf(front, body)}\n`);
  const [name, description] = [line(front.name), line(front.description)];
  if (!name || !description) throw new Stop(`${file.path} has no name or no description`);
  return Buffer.from(`---\n${stringify({ name, description }, { lineWidth: 0 })}---\n\n${body}\n`);
}

/** As long as the texts with which the readers were tested, of which the shortest had 51 words. */
const LONG_ENOUGH = 50;
const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/**
 * Cuts a text at its sentences into pieces that can be judged alone. No word is changed. Headings are left out, and of a link its words remain.
 * What is left over at the end of a section joins the piece before it.
 */
export function passagesOf(body: string, language: string): string[] {
  const segmenter = new Intl.Segmenter(language, { granularity: 'sentence' });
  return body.split(/^#{1,6} .*$/m).flatMap(section => {
    const plain = section.replace(/^[-*] +/gm, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
    const pieces = [''];
    for (const { segment } of segmenter.segment(plain)) {
      if (words(pieces.at(-1)!) >= LONG_ENOUGH) pieces.push('');
      pieces[pieces.length - 1] += segment;
    }
    if (pieces.length > 1 && words(pieces.at(-1)!) < LONG_ENOUGH) { const rest = pieces.pop()!; pieces[pieces.length - 1] += rest; }
    return pieces.map(piece => piece.trim()).filter(Boolean);
  });
}

/**
 * The question arrives without a heading. Each text stands under its title, followed by its voice if it has one, as the author wrote them.
 * The rest of the front matter stays out, because it tells the reader how our folders are built.
 */
export function layOut({ commissionFolder, files, opening, authorization, answers = [], scenes = [] }: Pick<Accepted, 'commissionFolder' | 'files' | 'answers' | 'scenes'> & Partial<Pick<Accepted, 'opening'>> & { authorization?: { id: string; session: Pick<Session, 'layout'> } }): Message {
  const before = opening ? open(opening).body : null;
  if (authorization?.session.layout === 'passages') return asMessage(inPassages(files, authorization.id), before);
  const asks = `${commissionFolder}/reading-`;
  const earlier = [...answers, ...scenes];
  if (!earlier.length) return asMessage(asTexts(files, asks), before);
  // The question stands first or last, and the answers and scenes beside it.
  const given = `${earlier.map(({ under, text }) => `# ${under}\n\n${text.trim()}`).join('\n\n')}\n`;
  const last = files.length > 0 && files.at(-1)!.path.startsWith(asks) ? files.length - 1 : files.length;
  return asMessage([files.slice(0, last), null, files.slice(last)].flatMap(part => part === null ? [given] : part.length ? [asTexts(part, asks)] : []).join('\n'), before);
}

/** One text under the other. Only the page that begins with `asks` stands without its title. */
const asTexts = (files: AcceptedFile[], asks: string): string => `${files.map(file => {
  const { front, body } = open(file);
  // A Skill begins with a heading of its own, and what stands above it is for the program that offers it. A text of a commission that serves a Skill is a text like any other.
  if (file.path.startsWith(asks) || file.path.startsWith(`${SKILLS}/`) && !file.path.includes('/commissions/')) return body;
  if (!line(front.title)) throw new Stop(`${file.path}: it has no title`);
  return proseOf(front, body);
}).join('\n\n')}\n`;

/** The page of the Position, its Skill, texts and what to look for, as one message. */
export const layOutResearch = ({ commissionFolder, files, opening }: Pick<AcceptedResearching, 'commissionFolder' | 'files' | 'opening'>): Message => asMessage(asTexts(files, `${commissionFolder}/dramaturg-`), opening && open(opening).body);

/** What somebody in a play hears first, as far as it is known before the play. For a performer the first scene comes after it. */
export function layOutPart({ commissionFolder, parts }: Pick<AcceptedPlaying, 'commissionFolder' | 'parts'>, part: Part): Message {
  const { files, opening } = parts[part];
  return asMessage(asTexts(files, `${commissionFolder}/${part.split('-')[0]}-`), opening && open(opening).body);
}
/** The words of the one as the other hears them: as they are, alone or after what stands in the first message. */
export const handedOn = (words: string, before: Message | null = null): Message => asMessage(`${before ? `${before.text}\n` : ''}${words.trimEnd()}\n`, before?.opening ?? null);

/** The form in which the readers of a language were tested: the question, then numbered pieces that don't follow each other. The order comes from the authorization and is always the same. */
function inPassages([question, ...files]: AcceptedFile[], id: string): string {
  const asked = open(question).body;
  const pieces = files.flatMap(file => {
    const { front, body } = open(file);
    const voice = line(front.voice);
    return [...(voice ? [voice] : []), ...passagesOf(body, typeof front.language === 'string' ? front.language : 'und')];
  });
  if (/\d+/.exec(asked.split('\n')[0])?.[0] !== String(pieces.length)) throw new Stop(`the texts make ${pieces.length} passages, and the first line of ${question.path} speaks of another number`);
  const inOrder = pieces.map(text => ({ text, at: sha256(`${id}\n${text}`) })).sort((a, b) => a.at < b.at ? -1 : 1);
  return `${asked}\n\n${JSON.stringify(inOrder.map(({ text }, index) => ({ n: index + 1, text })), null, 2)}\n`;
}
