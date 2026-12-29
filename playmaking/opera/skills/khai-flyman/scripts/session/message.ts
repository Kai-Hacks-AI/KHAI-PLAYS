// Puts the files of an authorization into one message, in its order. The same files always give the same message.
import { createHash } from 'node:crypto';
import type { Accepted } from './accepted.ts';
import { split, Stop } from './authorization.ts';

export type Message = { text: string; sha256: string; characters: number };

const line = (value: unknown) => typeof value === 'string' && value.trim() !== '' && !value.includes('\n') ? value.trim() : null;

export const asMessage = (text: string): Message => ({ text, sha256: createHash('sha256').update(text).digest('hex'), characters: [...text].length });

/**
 * The question arrives without a heading. Each text stands under its title, followed by its voice if it has one, as the author wrote them.
 * The rest of the front matter stays out, because it tells the reader how our folders are built.
 */
export function layOut({ commissionFolder, files }: Pick<Accepted, 'commissionFolder' | 'files'>): Message {
  const parts = files.map(({ path, bytes }) => {
    let decoded: string;
    try { decoded = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); } catch { throw new Stop(`${path}: it is no clean text`); }
    if (/[\0\uFEFF]/.test(decoded)) throw new Stop(`${path}: it is no clean text`);
    const { front, body: below } = split(decoded, path);
    const body = below.replace(/^\n+|\s+$/g, '');
    if (!body.trim()) throw new Stop(`${path}: it is empty below its front matter`);
    if (path.startsWith(`${commissionFolder}/`)) return body;
    const title = line(front.title);
    if (!title) throw new Stop(`${path}: it has no title`);
    const heading = `# ${title}`;
    const voice = line(front.voice);
    return [...(body.split('\n')[0].trimEnd() === heading ? [] : [heading]), ...(voice ? [voice] : []), body].join('\n\n');
  });
  return asMessage(`${parts.join('\n\n')}\n`);
}
