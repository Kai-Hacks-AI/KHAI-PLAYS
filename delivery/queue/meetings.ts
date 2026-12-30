// The meetings of the Company: what the files of one meeting have to be. delivery/check.mjs finds the files, and this says
// whether they fit. The Postmaster's Skill asks the same of a meeting that is still open.
import { isSeat, Refused, seats } from './envelope.ts';
import { expectLetterWords, plainText, type IsCommit } from './text.ts';

export const meetingFolder = 'company/meetings';

type Value = string | string[];
export type Fields = { fields: Record<string, Value>; body: string; problem?: undefined } | { problem: string };
export type Wrong = { path: string; problem: string };

/** Reads the lines between the two `---` at the top: `name: word`, `name: "words"` or `name: [word, word]`. */
export function readFields(text: string): Fields {
  const [head, ...rest] = text.split('\n---\n');
  if (!head.startsWith('---\n') || !rest.length) return { problem: 'It doesn\'t begin with its fields between two lines "---".' };
  const fields: Record<string, Value> = {};
  for (const line of head.slice(4).split('\n')) {
    const [, name, value] = /^([a-z]+): (.+)$/.exec(line) ?? [];
    if (!name) return { problem: `The line ${JSON.stringify(line)} isn't "name: value".` };
    if (Object.hasOwn(fields, name)) return { problem: `The field ${JSON.stringify(name)} stands twice.` };
    const list = /^\[([a-z\d-]+(?:, [a-z\d-]+)*)\]$/.exec(value)?.[1];
    const quoted = /^"([^"\\]+)"$/.exec(value)?.[1];
    if (!list && !quoted && !/^[a-z\d-]+$/.test(value)) return { problem: `The value of ${JSON.stringify(name)} is neither a word, nor "words" in quotes, nor [a, list].` };
    fields[name] = list ? list.split(', ') : quoted ?? value;
  }
  return { fields, body: rest.join('\n---\n') };
}

const meetingFields: Record<string, string[]> = {
  question: ['from', 'with', 'subject', 'decides', 'closes'],
  contribution: ['from'],
  conclusion: ['from'],
  apart: ['from'],
};

/** Says what is wrong with the files of one meeting, or returns undefined. */
export function meetingProblem(name: string, files: Map<string, Uint8Array>, isCommit: IsCommit): Wrong | undefined {
  const at = (file: string) => `${meetingFolder}/${name}/${file}`;
  const asked = (problem: string): Wrong => ({ path: at('question.md'), problem });
  const read = new Map<string, Record<string, Value>>();
  for (const [path, bytes] of files) {
    const file = path.slice(at('').length);
    const [, apart, seat] = /^(?:(apart)-)?([a-z]+(?:-[a-z]+)*)\.md$/.exec(file) ?? [];
    const kind = file === 'question.md' ? 'question' : file === 'conclusion.md' ? 'conclusion' : apart ? 'apart' : seat && isSeat(seat) ? 'contribution' : undefined;
    if (!path.startsWith(at('')) || !kind) return { path, problem: `It isn't question.md, conclusion.md, <seat>.md or apart-<seat>.md in ${at('')}.` };
    try {
      const found = readFields(plainText(bytes));
      if (found.problem !== undefined) return { path, problem: found.problem };
      const { fields, body } = found;
      const expected = meetingFields[kind];
      if (Object.keys(fields).join() !== expected.join()) return { path, problem: `Its fields are ${expected.join(', ')}, in this order.` };
      if (typeof fields.from !== 'string' || !isSeat(fields.from)) return { path, problem: `There is no seat ${JSON.stringify(fields.from)}.` };
      if ((kind === 'contribution' || kind === 'apart') && fields.from !== seat) return { path, problem: `It is the file of ${seats[seat] ?? seat}, so it is from ${seat}.` };
      if (!body.trim()) return { path, problem: 'It says nothing.' };
      expectLetterWords([fields.subject, fields.closes, body].filter(Boolean).join('\n\n'), isCommit);
      read.set(kind === 'contribution' ? seat : kind === 'apart' ? `apart-${seat}` : kind, fields);
    } catch (error) {
      if (!(error instanceof Refused)) throw error;
      return { path, problem: error.message };
    }
  }
  const question = read.get('question');
  if (!question) return asked('A meeting begins with its question.');
  const { from, with: taking, decides } = question;
  const convenor = String(from);
  if (!Array.isArray(taking) || !taking.every(isSeat)) return asked('"with" names the seats that take part, as [a, list].');
  if (taking.includes(convenor)) return asked('Whoever opens the meeting takes part anyway, and isn\'t named in "with".');
  if (new Set(taking).size < taking.length) return asked('"with" names each seat once.');
  if (typeof decides !== 'string' || !['together', 'owner', convenor, ...taking].includes(decides)) return asked('"decides" is together, owner, or a seat that takes part.');
  for (const [key, fields] of read) {
    const seat = key.replace(/^apart-/, '');
    if (key !== 'question' && key !== 'conclusion' && !taking.includes(seat)) return { path: at(`${key}.md`), problem: `${seats[seat]} doesn't take part in this meeting.` };
    if (key.startsWith('apart-') && !read.has(seat)) return { path: at(`${key}.md`), problem: 'Only a seat that spoke can stand apart from the conclusion.' };
    if (key === 'conclusion' && fields.from !== convenor) return { path: at('conclusion.md'), problem: `Whoever opens a meeting closes it: the conclusion is from ${convenor}.` };
  }
  if (!read.has('conclusion')) return { path: at('conclusion.md'), problem: `The meeting is still open. ${seats[convenor]}, who opened it, closes it with the conclusion.` };
  return undefined;
}
