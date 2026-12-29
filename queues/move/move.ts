#!/usr/bin/env node
// Moves what waits in the two queues from the old form into the new one. It makes one plain local commit for one queue and
// pushes nothing. The same state always gives the same tree, so anybody can make it again and compare. Run it in a clone of
// the repository where the switch is checked out: it reads and judges the new form with the code that lies there.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export type Which = 'letters' | 'commissions';
type Envelope = Record<string, string | string[]>;
type Letter = { path: string; id: string; from: string; to: string[]; sent: string; subject: string; wants?: string; answers: string[]; replaces: string[]; formerly?: string; body: string };
type Step = { path: string; folder: string; number: number; id: string; commission: string; step: string; from: string; to?: string; partOf?: string; formerly?: string; creation?: string; body: string };
type Standing = { commission: string; folder: string; state: string; commissioner: string; asked?: string; holder?: string; partOf?: string; records: Step[] };
type File = { path: string; blob: string; bytes: Buffer };
export type Names = {
  /** Where each old commission goes. The Impresario confirms them, and no program guesses one. */
  commissions: Record<string, string>;
  /** Where the commission behind each open registration goes, and what it is about. */
  registrations: Record<string, { place: string; subject: string }>;
};
export type Line = { from: string; to?: string; id?: string; note?: string };
export type Result = {
  which: Which; home: string; tip: string; tree: string; message: string;
  moved: Line[]; added: Line[]; left: Line[]; counts: { oldBefore: number; newBefore: number; newAfter: number };
};

const queues = { letters: 'queue/communication', commissions: 'queue/commission' };
const folders = { letters: 'company/post', commissions: 'delivery/items' };
const oldLetter = /^company\/post\/(([a-z-]+)\/(\d{4}-\d\d\/\d\d)-([a-z-]+)-([1-9]\d*))\.md$/;
const oldRecord = /^delivery\/items\/([a-z]+\/[1-9]\d*)\/([1-9]\d*)\.md$/;
const oldForm = { letters: oldLetter, commissions: oldRecord };
const steps: Record<string, string> = { commissioned: 'commissioned', claimed: 'claimed', released: 'released', delivered: 'created', returned: 'returned', closed: 'closed', withdrawn: 'withdrawn' };

/** Why one file can't be moved. It stays where it is, is named, and holds up the landing until somebody has dealt with it. */
class Left extends Error {}
const leave = (why: string): never => { throw new Left(why); };

// Line ends don't count, so that the hash is the same in a clone on Windows.
const plainHash = (file: string) => {
  const text = readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  return { text, hash: createHash('sha256').update(text).digest('hex') };
};
const sha256 = (...parts: string[]) => createHash('sha256').update(parts.join('\0')).digest('hex');
/** An identity that follows from the old name and the old text, so that a second run gives the same one. */
export function identity(kind: string, name: string, blob: string): string {
  const hex = sha256('khai-plays queue move', kind, name, blob);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${'89ab'[parseInt(hex[16], 16) & 3]}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

/** The first line of the old form, and the lines under it that lead to something else. */
export function readOld(text: string) {
  const [first, ...rest] = text.split('\n');
  const [, sender, word, subject, action] = /^Position: ([^,|]+), ([^|]*[^|\s]) \| ([^|]*[^|\s]) \| (for [^|]*[^|\s])$/.exec(first) ?? [];
  if (!sender) return leave('Its first line can\'t be read.');
  const [, asked, wants] = /^for (?:the )?([^:]+): (\S.*)$/.exec(action) ?? [];
  if (!asked && action !== 'for the record') return leave('Its first line has no end that can be read.');
  const refers = { Answers: [] as string[], Replaces: [] as string[] };
  for (const line of rest) {
    const [, kind, name] = /^(Answers|Replaces): (\S+)$/.exec(line) ?? [];
    if (kind) refers[kind as 'Answers'].push(name);
    else if (line.trim()) break;
  }
  return { sender, word, subject, asked, wants, refers, partOf: /^Part of: (.*)$/m.exec(text)?.[1] };
}

export async function mover(cwd: string) {
  const git = (args: string[], input?: string | Buffer, env = {}) => execFileSync('git', args, { cwd, input, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env: { ...process.env, ...env } });
  const say = (...args: string[]) => git(args).toString('utf8').trim();
  const code = async (name: string) => await import(pathToFileURL(join(cwd, 'delivery/queue', name)).href);
  const { write, seats } = await code('envelope.ts');
  const { readLetter, letterName, due } = await code('letters.ts');
  const { readRecord, standings } = await code('commissions.ts');
  const { judgeQueue } = await code('check.ts');
  const slugOf = (name: string): string => Object.keys(seats).find(slug => seats[slug] === name) ?? leave(`There is no seat ${JSON.stringify(name)}.`);
  // Whether digits are a commit is left out here: every old text has passed that question when it was sent.
  const noCommit = () => false;

  const filesAt = (commit: string, folder: string): File[] => {
    const entries = say('ls-tree', '-r', '-z', '--full-tree', commit, '--', `${folder}/`).split('\0').filter(Boolean).map(line => {
      const [meta, path] = line.split('\t');
      if (!meta.startsWith('100644 blob ')) throw new Error(`${path} is no plain file.`);
      return { path, blob: meta.split(' ')[2] };
    });
    if (!entries.length) return [];
    const answer = git(['cat-file', '--batch'], `${entries.map(({ blob }) => blob).join('\n')}\n`);
    let at = 0;
    return entries.map(entry => {
      const end = answer.indexOf(10, at);
      const bytes = answer.subarray(end + 1, end + 1 + Number(answer.toString('latin1', at, end).split(' ')[2]));
      at = end + bytes.length + 2;
      return { ...entry, bytes };
    });
  };
  /** Every state in which a file of the old form ever lay on the way to these commits, the newest first. */
  const history = (which: Which, commits: string[]) => {
    const states: { path: string; blob: string; time: number; merge: boolean; status: string }[] = [];
    let at = { time: 0, merge: false };
    for (const line of git(['log', '-m', '--no-renames', '--no-abbrev', '--raw', '--format=commit %at %P', ...commits, '--', `${folders[which]}/`]).toString('utf8').split('\n')) {
      const [, time, parents] = /^commit (\d+) ?(.*)$/.exec(line) ?? [];
      if (time) at = { time: Number(time), merge: parents.includes(' ') };
      const [, before, after, status, path] = /^:\d+ \d+ (\w+) (\w+) ([A-Z])\t(.*)$/.exec(line) ?? [];
      if (path && oldForm[which].test(path)) states.push({ path, blob: status === 'D' ? before : after, status, ...at });
    }
    return states;
  };
  const iso = (time: number) => new Date(time * 1000).toISOString().replace('.000Z', 'Z');

  function plan(which: Which, home: string, tip: string, names: Names, namesHash = ''): Result {
    const folder = folders[which];
    const isOld = (path: string) => oldForm[which].test(path);
    const atHome = filesAt(home, folder);
    const atTip = filesAt(tip, folder);
    const landed = new Set(atHome.map(({ path }) => path));
    if (atHome.some(({ path }) => isOld(path))) throw new Error('Something in the old form has arrived. This program was made for what waits.');
    const kept = [...new Map([...atHome, ...atTip.filter(({ path }) => !isOld(path))].map(file => [file.path, file])).values()];
    const old = atTip.filter(({ path }) => isOld(path));
    const states = history(which, [tip, home]);
    // A merge shows what it takes in as added once more. The time is that of the commit that brought it.
    const sentAt = (path: string) => iso(states.find(state => state.path === path && state.status === 'A' && !state.merge)?.time ?? leave('Git doesn\'t know when it was added.'));
    // Once something of its kind has arrived, nothing new may carry an old name. Then the report and the commit alone tell it.
    const arrived = atHome.length > 0;
    const result: Result = { which, home, tip, tree: '', message: '', moved: [], added: [], left: [], counts: { oldBefore: old.length, newBefore: kept.length, newAfter: 0 } };
    const put = new Map<string, Buffer>();
    const formerNames = new Set<string>();
    const formerly = (name: string) => {
      if (arrived || formerNames.has(name)) return {};
      formerNames.add(name);
      return { formerly: name };
    };
    const noteOf = (envelope: Envelope) => envelope.formerly || envelope.step !== undefined && envelope.step !== 'commissioned' ? undefined
      : arrived ? 'without its old name inside, because its kind has already arrived' : 'without its old name inside, because an earlier one has the same';

    if (which === 'letters') {
      const have = new Map<string, Letter>(kept.map(({ path, bytes }) => { const one = readLetter(path, bytes, noCommit); return [one.id, one]; }));
      for (const { formerly: name } of have.values()) if (name) formerNames.add(name);
      const taken = new Set(kept.map(({ path }) => path));
      const idOf = ({ path, blob }: { path: string; blob: string }) => identity('letter', path, blob);
      const waiting = new Map(old.map(file => [idOf(file), file]));
      const find = (name: string) => {
        const ids = [...new Set(states.filter(({ path }) => path === `${folder}/${name}.md`).map(idOf))].filter(id => have.has(id) || waiting.has(id));
        return ids.length === 1 ? ids[0] : leave(ids.length ? `It leads to ${name}, and two letters have had this name.` : `It leads to ${name}, which isn't there.`);
      };
      const drafts = new Map<string, { file: File; envelope: Envelope; text: string }>();
      const why = new Map<string, string>();
      for (const [id, file] of [...waiting].sort(([, a], [, b]) => a.path < b.path ? -1 : 1)) {
        try {
          const [, name, seat, , sender] = oldLetter.exec(file.path)!;
          const text = file.bytes.toString('utf8');
          const { sender: signed, subject, asked, wants, refers } = readOld(text);
          if (slugOf(signed) !== sender || asked && slugOf(asked) !== seat) leave('Its first line and its place name different seats.');
          const [answers, replaces] = [refers.Answers.map(find), refers.Replaces.map(find)];
          drafts.set(id, { file, text, envelope: { id, from: sender, to: [seat], sent: sentAt(file.path), subject, ...wants && { wants }, ...answers.length && { answers }, ...replaces.length && { replaces }, formerly: name } });
        } catch (error) {
          if (!(error instanceof Left)) throw error;
          why.set(id, error.message);
        }
      }
      // What leads to a letter that stays behind stays behind with it.
      for (let before = Infinity; drafts.size < before;) {
        before = drafts.size;
        for (const [id, { envelope }] of drafts) {
          const lost = [...envelope.answers ?? [], ...envelope.replaces ?? []].find(other => !have.has(other) && !drafts.has(other));
          if (lost) { drafts.delete(id); why.set(id, `It leads to ${waiting.get(lost)!.path}, which can't be moved yet.`); }
        }
      }
      for (const [id, { file, envelope, text }] of drafts) {
        const name = envelope.formerly as string;
        delete envelope.formerly;
        Object.assign(envelope, formerly(name));
        const place = [...Array(99).keys()].map(turn => letterName(envelope.sent, envelope.subject, turn ? `-${turn + 1}` : '') as string).find(path => !taken.has(path))!;
        const bytes = Buffer.from(write('letter', envelope, text));
        try {
          readLetter(place, bytes, noCommit);
        } catch (error) {
          why.set(id, (error as Error).message);
          continue;
        }
        taken.add(place);
        put.set(place, bytes);
        result.moved.push({ from: file.path, to: place, id, note: noteOf(envelope) });
      }
      for (const [id, note] of why) result.left.push({ from: waiting.get(id)!.path, note });
    } else {
      const records: Step[] = kept.map(({ path, bytes }) => readRecord(path, bytes));
      const have = new Map<string, Step[]>();
      for (const one of records.toSorted((a, b) => a.number - b.number)) have.set(one.commission, [...have.get(one.commission) ?? [], one]);
      for (const { formerly: name } of records) if (name) formerNames.add(name);
      const places = new Map([...have].map(([id, [{ folder: place }]]) => [place, id]));
      const idOf = (item: string, blob: string) => identity('commission', item, blob);
      const items = Map.groupBy(old, ({ path }) => oldRecord.exec(path)![1]);
      const numberOf = ({ path }: File) => Number(oldRecord.exec(path)![2]);
      /** The commission that an old name means: the one that waits under it, or the one that has been moved from there. */
      const find = (item: string) => {
        const first = items.get(item)?.find(file => numberOf(file) === 1);
        if (first) return idOf(item, first.blob);
        const ids = [...new Set(states.filter(({ path }) => path === `${folder}/${item}/1.md`).map(({ blob }) => idOf(item, blob)))].filter(id => have.has(id));
        return ids.length === 1 ? ids[0] : leave(ids.length ? `Two commissions have had the name ${item}.` : `There is no commission ${item}.`);
      };
      for (const [item, files] of [...items].sort(([a], [b]) => a < b ? -1 : 1)) {
        files.sort((a, b) => numberOf(a) - numberOf(b));
        let commission = '';
        let place = '';
        let before: Step[] = [];
        let problem = '';
        const [first] = files;
        try {
          commission = find(item);
          before = have.get(commission) ?? [];
          const earlier = states.some(({ path, blob }) => path === `${folder}/${item}/1.md` && blob !== first.blob && have.has(idOf(item, blob)));
          const key = earlier ? `${item} ${first.blob.slice(0, 12)}` : item;
          place = before[0]?.folder ?? names.commissions[key] ?? leave(`It needs a place. Add ${JSON.stringify(key)} to the names.`);
          const other = places.get(place);
          if (other && other !== commission) leave(`Its place ${place} belongs to another commission.`);
          places.set(place, commission);
        } catch (error) {
          if (!(error instanceof Left)) throw error;
          problem = error.message;
        }
        let creation = before.findLast(({ step }) => step === 'created' || step === 'reworked')?.id;
        const done = [...before];
        for (const file of files) {
          try {
            if (problem) leave(problem);
            const number = numberOf(file);
            if (number !== done.length + 1) leave(number <= done.length ? `${place} has another record ${number} already.` : `Record ${done.length + 1} is missing before it.`);
            const text = file.bytes.toString('utf8');
            const { sender, word, subject, asked, partOf } = readOld(text);
            const step = Object.hasOwn(steps, word) ? steps[word] : leave(`There is no step ${JSON.stringify(word)}.`);
            const id = identity('record', file.path, file.blob);
            const envelope: Envelope = { id, commission, step, from: slugOf(sender), sent: sentAt(file.path) };
            if (step === 'commissioned') {
              Object.assign(envelope, { scope: place.slice(0, place.lastIndexOf('/')), subject }, asked && { to: slugOf(asked) }, partOf && { 'part-of': find(partOf) }, formerly(item));
            } else {
              envelope.follows = done.at(-1)!.id;
              if (['returned', 'closed', 'withdrawn'].includes(step) && creation) envelope.creation = creation;
            }
            const path = `${folder}/${place}/${number}.md`;
            const bytes = Buffer.from(write('record', envelope, text));
            const record: Step = readRecord(path, bytes);
            standings([...done, record]);
            if (step === 'created') creation = id;
            done.push(record);
            put.set(path, bytes);
            result.moved.push({ from: file.path, to: path, id, note: noteOf(envelope) });
          } catch (error) {
            if (!(error instanceof Left) && (error as Error).name !== 'Error') throw error;
            problem ||= (error as Error).message;
            result.left.push({ from: file.path, note: problem });
            problem = `It follows ${file.path}, which can't be moved yet.`;
          }
        }
        if (done.length > before.length) have.set(commission, done);
      }
      // A larger commission that stayed behind takes those with it that name it.
      for (const [commission, list] of have) if (list[0].partOf && !have.has(list[0].partOf)) {
        for (const { path } of list) {
          const line = result.moved.find(({ to }) => to === path);
          if (!line) throw new Error(`${path} is part of a commission that isn't there.`);
          put.delete(path);
          result.moved.splice(result.moved.indexOf(line), 1);
          result.left.push({ from: line.from, note: 'The larger commission it belongs to can\'t be moved yet.' });
        }
        have.delete(commission);
      }
      // Each open registration gets a commission of its own, also where two of them share one issue.
      const time = iso(Number(say('show', '-s', '--format=%ct', tip)));
      for (const { path, bytes } of filesAt(home, 'delivery/commissions').filter(({ path }) => path.endsWith('.json'))) {
        const registration = path.slice('delivery/commissions/'.length, -5);
        const { rehearsal, unit, manifest, issue, spent, withdrawn } = JSON.parse(bytes.toString('utf8'));
        if (spent || withdrawn || issue === undefined) continue;
        const name = `issue ${issue}, registration ${registration}`;
        const [commission, id] = [identity('commission', path, String(issue)), identity('record', path, String(issue))];
        if (have.has(commission) || formerNames.has(name)) continue;
        const chosen = names.registrations[registration];
        const target = chosen && `${folder}/${chosen.place}/1.md`;
        const note = !chosen ? `It needs a place. Add ${JSON.stringify(registration)} to the names.` : places.has(chosen.place) ? `Its place ${chosen.place} belongs to another commission.`
          : arrived ? 'Commissions have arrived, so its old number can\'t come in any more. Write its commission by hand.' : '';
        if (note) { result.left.push({ from: path, note }); continue; }
        places.set(chosen.place, commission);
        const text = `This commission takes over the registered work of ${rehearsal}, for ${unit ?? manifest}. It was registered under issue ${issue}, and the registration ${registration} is open.\n\nNothing about the work changes. What was asked for and decided until now stands in that issue. The Postmaster wrote this record when the queues were moved.\n`;
        const page = Buffer.from(write('record', { id, commission, step: 'commissioned', from: 'impresario', to: 'impresario', sent: time, scope: chosen.place.slice(0, chosen.place.lastIndexOf('/')), subject: chosen.subject, carried: 'postmaster', ...formerly(name) }, text));
        readRecord(target, page);
        put.set(target, page);
        result.added.push({ from: path, to: target, id: commission, note: `issue ${issue}` });
      }
    }

    result.left.sort((a, b) => a.from < b.from ? -1 : 1);
    result.counts.newAfter = kept.length + put.size;
    compare(result, atTip, kept, put, landed);

    // The commit takes the moved files out and puts the new ones in. Everything else on the branch stays as it is.
    const scratch = mkdtempSync(join(tmpdir(), 'move-'));
    try {
      const env = { GIT_INDEX_FILE: join(scratch, 'index') };
      git(['read-tree', tip], undefined, env);
      const written = [...put.values()].map((bytes, at) => { writeFileSync(join(scratch, `${at}`), bytes); return join(scratch, `${at}`); });
      const blobs = written.length ? git(['hash-object', '-w', '--no-filters', '--stdin-paths'], `${written.join('\n')}\n`).toString().trim().split('\n') : [];
      const lines = [...result.moved.map(({ from }) => `0 ${'0'.repeat(40)}\t${from}\n`),
        ...[...put.keys()].map((path, at) => `100644 ${blobs[at]}\t${path}\n`)];
      git(['update-index', '--index-info'], lines.join(''), env);
      result.tree = git(['write-tree'], undefined, env).toString().trim();
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
    const list = (title: string, all: Line[]) => all.length ? [`${title}: ${all.length}`, ...all.map(({ from, to, note }) => `${from}${to ? ` -> ${to}` : ''}${note ? ` (${note})` : ''}`), ''] : [];
    result.message = [`Move the ${which} that wait into the new form`, '', 'Every text stays as it was, below its new envelope.', '', `Default branch: ${home}`,
      `Reader: ${say('hash-object', '--', join(cwd, 'delivery/queue/check.ts'))}`, `Program: ${plainHash(fileURLToPath(import.meta.url)).hash}`, ...namesHash ? [`Names: ${namesHash}`] : [], '',
      ...list('Moved', result.moved), ...list('New, for open registrations', result.added), ...list('Left in the old form', result.left)].join('\n').trimEnd() + '\n';
    return result;
  }

  /** Compares the old texts with the new files once more, by a way of its own: from the bytes and not from what was planned. */
  function compare(result: Result, atTip: File[], kept: File[], put: Map<string, Buffer>, landed: Set<string>): void {
    const wrong = (what: string): never => { throw new Error(`The comparison failed, and nothing was written: ${what}`); };
    const oldFiles = new Map(atTip.map(file => [file.path, file]));
    if (result.moved.length + result.left.filter(({ from }) => oldFiles.has(from)).length !== result.counts.oldBefore) wrong('a file is missing from the account');
    if (put.size !== result.moved.length + result.added.length) wrong('there are more new files than named');
    const source = new Map(result.moved.map(({ from, to }) => [to!, from]));
    const files = [...kept.map(({ path, bytes }) => ({ path, bytes })), ...[...put].map(([path, bytes]) => ({ path, bytes }))];
    judgeQueue(result.which, files.map(file => ({ ...file, fresh: !landed.has(file.path) })), noCommit);
    for (const [to, from] of source) {
      const before = oldFiles.get(from)!.bytes;
      const after = put.get(to)!;
      if (Buffer.compare(after.subarray(after.length - before.length), before) || after.subarray(0, after.length - before.length).toString('utf8').split('\n---\n\n').length !== 2) wrong(`the text of ${from}`);
    }
    const text = (path: string) => oldFiles.get(path)!.bytes.toString('utf8');
    if (result.which === 'letters') {
      const letters: Letter[] = files.map(({ path, bytes }) => readLetter(path, bytes, noCommit));
      const moved = letters.filter(({ path }) => source.has(path));
      const oldName = new Map(moved.map(({ id, path }) => [id, oldLetter.exec(source.get(path)!)![1]]));
      for (const { path, answers, replaces } of moved) {
        const { refers } = readOld(text(source.get(path)!));
        for (const [ids, wanted] of [[answers, refers.Answers], [replaces, refers.Replaces]]) {
          if (ids.length !== wanted.length || ids.some((id, at) => oldName.has(id) && oldName.get(id) !== wanted[at])) wrong(`what ${source.get(path)} leads to`);
        }
      }
      // Who waits for whom, once by the old lines alone and once by the new program.
      if (moved.length === letters.length) for (const letter of moved) {
        const name = oldName.get(letter.id)!;
        const { asked, wants } = readOld(text(source.get(letter.path)!));
        const others = moved.map(({ path }) => ({ sender: oldLetter.exec(source.get(path)!)![4], refers: readOld(text(source.get(path)!)).refers }));
        const open = wants && !others.some(({ sender, refers }) => refers.Replaces.includes(name) || refers.Answers.includes(name) && seats[sender] === asked && seats[sender] !== seats[letter.from]);
        if (Boolean(open) !== due(letter, letters).length > 0) wrong(`whether ${name} still waits`);
      }
      return;
    }
    const all: Standing[] = standings(files.map(({ path, bytes }) => readRecord(path, bytes)));
    const states: Record<string, string> = { commissioned: 'Commissioned', claimed: 'Claimed', released: 'Commissioned', delivered: 'Created', returned: 'Claimed', closed: 'Closed', withdrawn: 'Withdrawn' };
    for (const { records, state, commissioner, holder } of all) {
      const last = source.get(records.at(-1)!.path);
      if (!last) continue;
      const { word, sender } = readOld(text(last));
      if (states[word] !== state) wrong(`where ${last} leaves its commission`);
      if ((['returned', 'closed', 'withdrawn', 'commissioned'].includes(word) ? commissioner : word === 'released' ? records.at(-1)!.from : holder) !== slugOf(sender)) wrong(`who holds the commission of ${last}`);
    }
  }

  /** What became of every text that ever lay in the queue in the old form. Nothing is left out. */
  function account(which: Which, home: string, tip: string): Line[] {
    const places = new Map<string, string>();
    for (const [commit, where] of [[tip, 'waits'], [home, 'has arrived']]) for (const { path, bytes } of filesAt(commit, folders[which]).filter(({ path }) => !oldForm[which].test(path))) {
      const { id } = which === 'letters' ? readLetter(path, bytes, noCommit) : readRecord(path, bytes);
      places.set(id, `${path} (${where})`);
    }
    const old = new Map(filesAt(tip, folders[which]).map(({ path, blob }) => [path, blob]));
    const lines = new Map<string, Line>();
    for (const { path, blob } of history(which, [tip, home])) {
      const id = identity(which === 'letters' ? 'letter' : 'record', path, blob);
      lines.set(`${path} ${blob}`, { from: `${path} ${blob.slice(0, 12)}`, ...places.has(id) ? { id, to: places.get(id) } : { note: old.get(path) === blob ? 'still in the old form' : 'changed or taken out before it was moved' } });
    }
    return [...lines.values()].sort((a, b) => a.from < b.from ? -1 : 1);
  }
  const commit = ({ tree, tip, message }: Result) => git(['commit-tree', tree, '-p', tip], message).toString().trim();
  return { git, say, plan, commit, account };
}

const usage = `usage: node move.ts <letters|commissions> --names <file>    makes the local commit and says how to push it
       node move.ts verify <commit> --names <file>          makes it again and compares
       node move.ts account <letters|commissions>           what became of every old text
Run it in a clone where the switch is checked out, after git fetch. It never pushes.`;

async function main(args: string[]): Promise<void> {
  const at = args.indexOf('--names');
  const file = at < 0 ? undefined : args.splice(at, 2)[1];
  const cwd = realpathSync.native(execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trimEnd());
  const { say, plan, commit, account } = await mover(cwd);
  const tipOf = (branch: string) => say('rev-parse', '--verify', `refs/remotes/origin/${branch}^{commit}`);
  const [action, wanted] = args;
  const isWhich = (name?: string): name is Which => name === 'letters' || name === 'commissions';
  if (action === 'account' && isWhich(wanted)) {
    const lines = account(wanted, tipOf('repertoire'), tipOf(queues[wanted]));
    for (const { from, to, note } of lines) console.log(`${from}: ${to ?? note}`);
    console.log(`\n${lines.length} texts: ${lines.filter(({ to }) => to).length} moved, ${lines.filter(({ note }) => note?.startsWith('still')).length} still in the old form, ${lines.filter(({ note }) => note?.startsWith('changed')).length} changed or taken out before.`);
    return;
  }
  if (!file) throw new Error(usage);
  const { text, hash } = plainHash(file);
  const names: Names = JSON.parse(text);
  if (action === 'verify' && wanted) {
    const message = say('show', '-s', '--format=%B', wanted);
    const which: Which = message.startsWith('Move the letters') ? 'letters' : 'commissions';
    const [, home] = /^Default branch: (\w{40})$/m.exec(message) ?? [];
    if (!home) throw new Error('This is no commit of this program.');
    const again = plan(which, home, say('rev-parse', '--verify', `${wanted}^`), names, hash);
    if (say('rev-parse', `${wanted}^{tree}`) !== again.tree || message !== again.message.trim()) throw new Error(`Not the same. Made again, its tree is ${again.tree}.`);
    console.log(`The same tree and the same account, ${again.tree}.`);
    return;
  }
  if (!isWhich(action) || wanted) throw new Error(usage);
  const result = plan(action, tipOf('repertoire'), tipOf(queues[action]), names, hash);
  if (!result.moved.length && !result.added.length) console.log('Nothing to move.');
  else {
    const made = commit(result);
    console.log(`${result.message}\nCommit: ${made}\nTree: ${result.tree}\n${result.counts.oldBefore} in the old form before, ${result.counts.newBefore} in the new form. Afterwards ${result.counts.newAfter} in the new form.\n\nTo send it:\ngit push origin ${made}:refs/heads/${queues[action]}`);
  }
  if (result.left.length) {
    console.error(`\nNot moved: ${result.left.length}. The queue can't land until each of them is settled.${result.left.map(({ from, note }) => `\n- ${from}: ${note}`).join('')}`);
    process.exitCode = 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  await main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
