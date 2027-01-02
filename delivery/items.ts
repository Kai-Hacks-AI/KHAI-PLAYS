#!/usr/bin/env node
// The commissions, for the seats: where they stand, and the next record. It writes one file at most, and pushes nothing.
import { parseArgs } from 'node:util';
import { board } from './queue/board.ts';
import { itemFolder, steps, type Standing } from './queue/commissions.ts';
import { isSeat, newId, now, seats, slug, write, type Envelope } from './queue/envelope.ts';
import { byIdentity, collect, git, landing, type Found } from './queue/store.ts';
import { ids, runAsCommand, textFrom, tryFiles, writeNew } from './queue/desk.ts';

const usage = `usage: node delivery/items.ts <seat>                 what this seat can begin, holds, or has to accept
       node delivery/items.ts board [<scope>|<seat>]   where everything stands. It fetches first
       node delivery/items.ts read <commission>        one commission with all its records
       node delivery/items.ts commission --from <seat> --scope <scope> --subject "<what it is>" [--name <name>]
            [--to <seat>] [--part-of <commission>] [--replaces <commission>] --text <file>
       node delivery/items.ts <step> <commission> --from <seat> [--creation <id>] [--answers <id>[,<id>]]
            [--revision <commit>] [--carried <seat>] --text <file>
       node delivery/items.ts queue                    what the next landing brings
       node delivery/items.ts check <file>...          whether records can be delivered
Steps: ${steps.slice(1).join(', ')}. Once something is created, name the creation you looked at.
A note adds a word to an open commission, from whoever commissioned or holds it, and changes nothing else.
A commission is named by its folder, such as playhouses/grimm/casting-regie, or by its identity.
Seats: ${Object.keys(seats).join(', ')}. Fetch first: git fetch --prune`;

const find = (wanted: string, { standings }: Found): Standing => standings.find(({ folder }) => folder === wanted.replace(/^delivery\/items\//, '').replace(/\/$/, ''))
  ?? byIdentity(wanted, standings, ({ commission }) => commission);
const isOpen = ({ state }: Standing) => state !== 'Closed' && state !== 'Withdrawn';
const notes = (one: Standing) => isOpen(one) ? one.notes.map(({ from, sent, body }) => `\n  note by ${seats[from]}, ${sent.slice(0, 10)}: ${body.trim().split('\n')[0]}`).join('') : '';
const line = (one: Standing) => `- ${one.folder}, ${one.state}${one.holder && one.state !== 'Closed' ? `, held by ${seats[one.holder]}` : ''}: ${one.subject}${one.creation ? `\n  creation ${one.creation}, ${one.reviewed}` : ''}${notes(one)}`;

function desk(name: string): string {
  const found = collect();
  const listed = (title: string, which: (one: Standing) => boolean) => {
    const list = found.standings.filter(which);
    return `${title}: ${list.length || 'nothing'}${list.map(one => `\n${line(one)}`).join('')}`;
  };
  return [seats[name],
    listed('You can begin', ({ state, asked }) => state === 'Commissioned' && asked === name),
    listed('You hold', ({ state, holder }) => state === 'Claimed' && holder === name),
    listed('Reviews wait for you', ({ state, holder, unanswered }) => state === 'Created' && holder === name && unanswered.length > 0),
    listed('Waits for your acceptance', ({ state, commissioner }) => state === 'Created' && commissioner === name),
    listed('For any seat', ({ state, asked }) => state === 'Commissioned' && !asked),
    ...found.problems.length ? [`Can't be read: ${found.problems.length}${found.problems.map(({ path, message }) => `\n- ${path}\n  ${message}`).join('')}`] : [],
    ...found.old ? [`In the old form: ${found.old}. They wait to be moved and aren't shown here.`] : [],
  ].join('\n\n');
}

function compose(step: string, args: string[]): string {
  const text = { type: 'string' } as const;
  const { values: v, positionals } = parseArgs({ args, allowPositionals: true, options: { from: text, to: text, scope: text, subject: text, name: text, 'part-of': text, replaces: text,
    creation: text, answers: text, revision: text, carried: text, text } });
  if (!v.from || !v.text) throw new Error(usage);
  const found = collect();
  const envelope: Envelope = { id: newId(), commission: newId(), step, from: v.from, sent: now() };
  const set = (name: string, value?: string | string[]) => { if (value !== undefined) envelope[name] = value; };
  set('carried', v.carried);
  if (step === 'commissioned') {
    if (positionals.length || !v.scope || !v.subject) throw new Error(usage);
    for (const name of ['creation', 'answers', 'revision'] as const) if (v[name]) throw new Error(usage);
    for (const name of ['to', 'scope', 'subject'] as const) set(name, v[name]);
    for (const name of ['part-of', 'replaces'] as const) set(name, v[name] && find(v[name], found).commission);
    const name = v.name ?? slug(v.subject);
    // A name that is taken stops here. A second commission with nearly the same name would only be mistaken for the first.
    return writeNew('commissions', again => again ? undefined : `${itemFolder}/${v.scope}/${name}/1.md`, write('record', envelope, textFrom(v.text)));
  }
  if (positionals.length !== 1 || v.to || v.scope || v.subject || v.name || v['part-of'] || v.replaces) throw new Error(usage);
  const one = find(positionals[0], found);
  const known = one.records.map(({ id }) => id);
  envelope.commission = one.commission;
  set('follows', known.at(-1));
  set('creation', v.creation && ids(v.creation, known, id => id)[0]);
  set('answers', v.answers && ids(v.answers, known, id => id) || undefined);
  set('revision', v.revision && git('rev-parse', '--verify', '--end-of-options', `${v.revision}^{commit}`).trim());
  return writeNew('commissions', again => again ? undefined : `${itemFolder}/${one.folder}/${known.length + 1}.md`, write('record', envelope, textFrom(v.text)));
}

runAsCommand(import.meta.url, ([action, ...rest]) => {
  if (action && isSeat(action) && !rest.length) return desk(action);
  if (action === 'board' && rest.length < 2) {
    git('fetch', '--quiet', '--prune', 'origin');
    return board(collect(), rest[0]);
  }
  if (action === 'read' && rest.length === 1) {
    const one = find(rest[0], collect());
    return `${line(one)}\n\n${one.records.map(({ path, id, step, from, sent, creation, revision, body }) =>
      `${path}\n${id}, ${sent}, ${step} by ${seats[from] ?? 'the Owner'}${creation ? `, about ${creation}` : ''}${revision ? `, revision ${revision}` : ''}\n\n${body.trimEnd()}`).join('\n\n---\n\n')}`;
  }
  if (action === 'commission') return compose('commissioned', rest);
  if (action && steps.slice(1).includes(action)) return compose(action, rest);
  if (action === 'queue' && !rest.length) return landing('commissions');
  if (action === 'check' && rest.length) return tryFiles('commissions', rest);
  throw new Error(usage);
});
