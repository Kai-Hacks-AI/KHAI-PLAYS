import { join } from 'node:path';
import { MissingEvidence, readJson, readSource, readText, reportChecks, required, run, UsageError } from './command.ts';
import { expectedInputs } from './identity.ts';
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
    const editionPath = required(values, 'edition');
    const recordPath = required(values, 'record');
    const edition = readText(editionPath);
    const record = readJson<CapturedRecord>(recordPath);
    const rendering = values['human-rendering'] ?? 'not-permitted';
    if (rendering !== 'permitted' && rendering !== 'not-permitted') throw new UsageError('--human-rendering is permitted or not-permitted, as the commission records.');
    const report = reportChecks(checkCaptured(source, plan, edition, record, { humanRendering: rendering === 'permitted' }));
    // The identity of what was verified, so that a PASS can be bound to the delivery it was made on, and to no other.
    const inputs = expectedInputs({ source: required(values, 'source'), turns: required(values, 'turns'), edition: editionPath, record: recordPath, humanRendering: rendering });
    return { ...report, detail: { ...(report.detail as object), inputs } };
  }
  if (target === 'live') {
    const folder = required(values, 'assembled');
    const assembly = readJson<Assembly>(join(folder, 'assembly.json'));
    const records = readJson<Record<string, LiveRecord>>(join(folder, 'edition-record.json'));
    return reportChecks(checkLive(source, assembly, readText(join(folder, 'edition.md')), records));
  }
  throw new UsageError('Name the target first: captured or live.');
});
