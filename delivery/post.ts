#!/usr/bin/env node
// The letters of the Company, for the seats: what waits, how to write one, and what belongs together. It writes one file
// at most, and pushes nothing.
import { parseArgs } from 'node:util';
import { isSeat, newId, now, owner, seats, write, type Envelope } from './queue/envelope.ts';
import { byTime, due, letterName, thread, type Letter } from './queue/letters.ts';
import { byIdentity, collect, landing } from './queue/store.ts';
import { ids, runAsCommand, textFrom, tryFiles, writeNew } from './queue/desk.ts';

const usage = `usage: node delivery/post.ts <seat>            what waits for this seat, or for the owner
       node delivery/post.ts write --from <seat> --to <seat>[,<seat>] --subject "<what it is about>"
            [--wants "<what they should do>"] [--answers <id>[,<id>]] [--replaces <id>] [--carried <seat>] --text <file>
       node delivery/post.ts read <id>          one letter, with all that led to it and came of it
       node delivery/post.ts find <words>       letters with these words
       node delivery/post.ts queue              what the next landing brings
       node delivery/post.ts check <file>...    whether letters can be delivered
Without --wants a letter is news and waits for nobody. An identity can be given by its first eight signs.
Seats: ${Object.keys(seats).join(', ')}. Fetch first: git fetch --prune`;

const nameOf = (name: string) => name === owner ? 'the Owner' : seats[name];
const line = ({ id, sent, from, to, subject, wants, path }: Letter) => `- ${id.slice(0, 8)}, ${sent.slice(0, 10)}, ${nameOf(from)} to ${to.map(nameOf).join(', ')}: ${subject}${wants ? `\n  wants: ${wants}` : ''}\n  ${path}`;

function mailbox(name: string): string {
  const found = collect();
  const { letters } = found;
  const since = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const listed = (title: string, list: string[]) => `${title}: ${list.length || 'nothing'}${list.map(one => `\n${one}`).join('')}`;
  return [nameOf(name).replace('the', 'The'),
    listed('Waits for you', letters.filter(letter => due(letter, letters).includes(name)).map(line)),
    listed('You wait for an answer', letters.filter(({ from }) => from === name).map(letter => ({ letter, who: due(letter, letters) })).filter(({ who }) => who.length)
      .map(({ letter, who }) => `${line(letter)}\n  still due from ${who.map(nameOf).join(', ')}`)),
    listed('News for you since yesterday', letters.filter(({ to, wants, sent }) => to.includes(name) && !wants && sent.slice(0, 10) >= since).map(line)),
    ...found.problems.length ? [listed('Can\'t be read', found.problems.map(({ path, message }) => `- ${path}\n  ${message}`))] : [],
    ...found.old ? [`In the old form: ${found.old}. They wait to be moved and aren't shown here.`] : [],
  ].join('\n\n');
}

function show(wanted: string): string {
  const { letters, branch } = collect();
  const { id } = byIdentity(wanted, letters, letter => letter.id);
  return thread(id, letters).map(letter => {
    const who = due(letter, letters);
    const standing = [branch.get(letter.path) === 'repertoire' ? 'archived' : 'waiting in the queue',
      letters.some(({ replaces }) => replaces.includes(letter.id)) ? 'replaced' : who.length ? `answer still due from ${who.map(nameOf).join(', ')}` : letter.wants ? 'answered' : 'news'];
    return `${letter.id === id ? '→ ' : ''}${letter.path} (${standing.join(', ')})\n${letter.id}, ${letter.sent}, ${nameOf(letter.from)} to ${letter.to.map(nameOf).join(', ')}\n${letter.subject}${letter.wants ? `\nwants: ${letter.wants}` : ''}\n\n${letter.body.trimEnd()}`;
  }).join('\n\n---\n\n');
}

function compose(args: string[]): string {
  const text = { type: 'string' } as const;
  const { values: v } = parseArgs({ args, options: { from: text, to: text, subject: text, wants: text, answers: text, replaces: text, carried: text, text } });
  if (!v.from || !v.to || !v.subject || !v.text) throw new Error(usage);
  const { letters } = collect();
  const named = (list?: string) => list ? ids(list, letters, letter => letter.id) : undefined;
  const envelope: Envelope = { id: newId(), from: v.from, to: v.to.split(','), sent: now(), subject: v.subject };
  for (const [name, value] of Object.entries({ wants: v.wants, answers: named(v.answers), replaces: named(v.replaces), carried: v.carried })) if (value !== undefined) envelope[name] = value;
  const page = write('letter', envelope, textFrom(v.text));
  return writeNew('letters', again => letterName(envelope.sent as string, v.subject!, again), page);
}

runAsCommand(import.meta.url, ([action, ...rest]) => {
  if (action && (isSeat(action) || action === owner) && !rest.length) return mailbox(action);
  if (action === 'write') return compose(rest);
  if (action === 'read' && rest.length === 1) return show(rest[0]);
  if (action === 'find' && rest.length) {
    const words = rest.join(' ').toLowerCase().split(/\s+/);
    return collect().letters.filter(letter => words.every(word => `${letter.subject}\n${letter.wants ?? ''}\n${letter.body}\n${letter.sent}\n${letter.from}\n${letter.formerly ?? ''}`.toLowerCase().includes(word)))
      .sort(byTime).map(line).join('\n') || 'Nothing found.';
  }
  if (action === 'queue' && !rest.length) return landing('letters');
  if (action === 'check' && rest.length) return tryFiles('letters', rest);
  throw new Error(usage);
});
