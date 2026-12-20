import { join } from 'node:path';
import { MissingEvidence, readJson, readSource, readText, reportChecks, required, run, UsageError } from './command.ts';
import { checkCaptured, checkLive, type Assembly, type CapturedRecord, type Classification, type LiveRecord } from './edition.ts';

process.exitCode = run({
  command: 'verify-edition',
  purpose: 'report deterministic facts about an edition against its raw source: reconstruction, spans, coverage, extent and Human turns',
  usage: [
    'node scripts/verify-edition.ts captured --source <source.json> --turns <human-turns.json> --edition <edition.md> --record <edition-record.json> [--human-rendering permitted|not-permitted]',
    'node scripts/verify-edition.ts live --source <source.json> --assembled <folder from assemble-live>',
  ],
}, {
  source: { type: 'string' }, turns: { type: 'string' }, edition: { type: 'string' },
  record: { type: 'string' }, assembled: { type: 'string' }, 'human-rendering': { type: 'string' },
}, (values, positionals) => {
  const target = positionals[0];
  const source = readSource(required(values, 'source'));
  if (target === 'captured') {
    const classification = readJson<Classification>(required(values, 'turns'));
    const plan = classification.sources?.[source.source];
    if (!plan) throw new MissingEvidence(`The Human turn classification has no entry for ${source.source}.`);
    const edition = readText(required(values, 'edition'));
    const record = readJson<CapturedRecord>(required(values, 'record'));
    const rendering = values['human-rendering'] ?? 'not-permitted';
    if (rendering !== 'permitted' && rendering !== 'not-permitted') throw new UsageError('--human-rendering is permitted or not-permitted, as the commission records.');
    return reportChecks(checkCaptured(source, plan, edition, record, { humanRendering: rendering === 'permitted' }));
  }
  if (target === 'live') {
    const folder = required(values, 'assembled');
    const assembly = readJson<Assembly>(join(folder, 'assembly.json'));
    const records = readJson<Record<string, LiveRecord>>(join(folder, 'edition-record.json'));
    return reportChecks(checkLive(source, assembly, readText(join(folder, 'edition.md')), records));
  }
  throw new UsageError('Name the target first: captured or live.');
});
