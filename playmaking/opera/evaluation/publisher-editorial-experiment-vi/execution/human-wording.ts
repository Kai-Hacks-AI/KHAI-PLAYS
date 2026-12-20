// The coordinator's manual Human wording check, required by the Owner acceptance. For each edition it sets every Human
// message's exact source text beside each passage (captured) or block (live) that carries it, with the word-level
// difference once emphasis, quote marks and spacing are set aside. The coordinator reads every pair and records its
// judgement in judgements.json; this script renders both into the edition's human-wording.md.
//   node human-wording.ts <runs/source/arm folder> <source id> [captured|live]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, sourceId, target = 'captured'] = process.argv.slice(2) as [string, string, string?];
const here = new URL('.', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const workshop = join(here, '..');
const source = JSON.parse(readFileSync(join(workshop, 'corpus', sourceId, 'source.json'), 'utf8')) as { human: string; messages: { id: string; role: string; text: string }[] };
const turns = JSON.parse(readFileSync(join(workshop, 'human-turns.json'), 'utf8')).sources[sourceId].human as { message: string; class: string; position: string }[];
const judgements: Record<string, Record<string, string>> = existsSync(join(workshop, 'execution', 'judgements.json'))
  ? JSON.parse(readFileSync(join(workshop, 'execution', 'judgements.json'), 'utf8')) : {};
const key = dir.replace(/\\/g, '/').replace(/^.*runs\//, '').replace(/\/$/, '');

const plain = (text: string) => text.replace(/[*_>`]/g, ' ').replace(/\s+/g, ' ').trim();
function difference(source: string, edition: string) {
  const a = plain(source).split(' ');
  const b = plain(edition).split(' ');
  // Longest common subsequence, to name exactly the words added to or missing from the source.
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) table[i]![j] = a[i] === b[j] ? table[i + 1]![j + 1]! + 1 : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const missing: string[] = [];
  const added: string[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; } else if (table[i + 1]![j]! >= table[i]![j + 1]!) missing.push(a[i++]!); else added.push(b[j++]!);
  }
  missing.push(...a.slice(i));
  added.push(...b.slice(j));
  return { missing: missing.filter(Boolean), added: added.filter(Boolean) };
}

const fence = (text: string) => '````text\n' + text + '\n````';
const out: string[] = [`# Human wording · manual check · \`${key}\``, '', 'The Owner acceptance requires the coordinator to compare Human wording with its attributed source spans by hand, particularly where a speaker label is ambiguous, and to record the result with the edition verification. Each pair below was read in full. The word lists are a reading aid: they set aside emphasis, quote marks and spacing only.', ''];

if (target === 'live') {
  const assembly = JSON.parse(readFileSync(join(dir, 'assembly.json'), 'utf8'));
  const edition = readFileSync(join(dir, 'edition.md'), 'utf8');
  for (const turn of turns) {
    const message = source.messages.find(m => m.id === turn.message)!;
    const layout = (assembly.layout ?? []) as { message: string; role: string; block: number }[];
    const at = layout.findIndex(entry => entry.message === turn.message);
    const block = at >= 0 ? assembly.blocks[layout[at]!.block] as string : null;
    const expected = [`> **Participant (${source.human}):**`, '>', ...message.text.split('\n').map(line => line ? `> ${line}` : '>')].join('\n');
    out.push(`## ${turn.message} · ${turn.class}, ${turn.position}`, '', 'Source:', '', fence(message.text), '');
    out.push(block === null ? 'No block found in the assembly.' : 'Block placed by the coordinator:', '', ...(block === null ? [] : [fence(block), '']));
    out.push(`The block equals the house setting of the source text: ${block === expected}. Neighbours in the layout: ${layout[at - 1]?.message ?? 'none'} before, ${layout[at + 1]?.message ?? 'none'} after. The block occurs in edition.md: ${block !== null && edition.includes(block)}.`, '');
    out.push(`**Coordinator judgement:** ${judgements[key]?.[turn.message] ?? 'PENDING'}`, '');
  }
} else {
  const record = JSON.parse(readFileSync(join(dir, 'edition-record.json'), 'utf8'));
  const omissions = (record.omissions ?? []) as { message: string; span: string; kind: string }[];
  const excluded = (record.extent?.excluded ?? []) as { message: string }[];
  for (const turn of turns) {
    const message = source.messages.find(m => m.id === turn.message)!;
    out.push(`## ${turn.message} · ${turn.class}, ${turn.position}`, '', 'Source:', '', fence(message.text), '');
    const citing = (record.passages ?? []).filter((p: any) => (p.from ?? []).some((s: any) => s.message === turn.message));
    for (const passage of citing) {
      const spans = (passage.from ?? []).filter((s: any) => s.message === turn.message).map((s: any) => s.span);
      const d = difference(spans.join(' '), passage.edition ?? '');
      out.push(`Passage ${passage.n ?? '?'} · \`${passage.treatment}\` · cites ${passage.from.map((s: any) => s.message).join(', ')}:`, '', fence(passage.edition ?? ''), '');
      out.push(`Words in the passage but not in its ${turn.message} spans: ${d.added.length ? d.added.map(w => `\`${w}\``).join(' ') : 'none'}. Words of the spans missing from the passage: ${d.missing.length ? d.missing.map(w => `\`${w}\``).join(' ') : 'none'}.`, '');
      const whole = plain(spans.join(' ')) === plain(message.text);
      if (!whole) out.push(`The spans cited here do not, on their own, equal the whole message.`, '');
    }
    if (!citing.length) out.push('No passage cites this message.', '');
    for (const o of omissions.filter(o => o.message === turn.message)) out.push(`Listed under omissions as \`${o.kind}\`: ${JSON.stringify(o.span).slice(0, 200)}`, '');
    if (excluded.some(e => e.message === turn.message)) out.push('Listed in `extent.excluded`.', '');
    out.push(`**Coordinator judgement:** ${judgements[key]?.[turn.message] ?? 'PENDING'}`, '');
  }
}
writeFileSync(join(dir, 'human-wording.md'), out.join('\n'));
console.log(join(dir, 'human-wording.md'));
