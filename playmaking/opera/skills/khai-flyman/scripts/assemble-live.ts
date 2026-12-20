import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { serialize } from './archive.ts';
import { MissingEvidence, readJson, readSource, readText, required, run } from './command.ts';
import { assembleLive, type LiveRecord, type Released } from './edition.ts';

process.exitCode = run({
  command: 'assemble-live',
  purpose: 'interleave the unchanged Human messages with the Performer messages a live Editor released, in source order',
  usage: ['node scripts/assemble-live.ts --source <source.json> --released <folder of mNN.md and mNN.json> --out <folder>'],
}, {
  source: { type: 'string' }, released: { type: 'string' }, out: { type: 'string' },
}, values => {
  const source = readSource(required(values, 'source'));
  const folder = required(values, 'released');
  const released = new Map<string, Released>();
  for (const message of source.messages.filter(m => m.role === 'Performer')) {
    released.set(message.id, {
      text: readText(join(folder, `${message.id}.md`)),
      record: readJson<LiveRecord>(join(folder, `${message.id}.json`)),
    });
  }
  if (released.size === 0) throw new MissingEvidence('The source has no Performer messages.');
  const { edition, records, assembly } = assembleLive(source, released);
  const out = required(values, 'out');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'edition.md'), edition, 'utf8');
  writeFileSync(join(out, 'edition-record.json'), serialize(records), 'utf8');
  writeFileSync(join(out, 'assembly.json'), serialize(assembly), 'utf8');
  const omitted = assembly.layout.filter(entry => entry.omitted).map(entry => entry.message);
  return { ok: true, diagnostics: [], detail: { source: source.source, out, blocks: assembly.blocks.length, omitted } };
});
