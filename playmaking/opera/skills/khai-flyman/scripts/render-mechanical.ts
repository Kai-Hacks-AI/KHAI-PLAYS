import { writeFileSync } from 'node:fs';
import { list, readSource, required, run } from './command.ts';
import { renderMechanical } from './edition.ts';

process.exitCode = run({
  command: 'render-mechanical',
  purpose: 'apply a mechanical publication rule to a raw Performance source: drop messages by phase or archival section, then render in house setting',
  usage: ['node scripts/render-mechanical.ts --source <source.json> --title <title> --out <edition.md> [--drop-phase <phase>]... [--drop-section <section>]...'],
  examples: ['node scripts/render-mechanical.ts --source corpus/i-g/source.json --title "A Name on the Door" --drop-phase commentary --drop-section "After the Performance" --out runs/i-g/M/edition.md'],
}, {
  source: { type: 'string' }, title: { type: 'string' }, out: { type: 'string' },
  'drop-phase': { type: 'string', multiple: true }, 'drop-section': { type: 'string', multiple: true },
}, values => {
  const source = readSource(required(values, 'source'));
  const { text, dropped } = renderMechanical(source, {
    title: required(values, 'title'), dropPhases: list(values, 'drop-phase'), dropSections: list(values, 'drop-section'),
  });
  const out = required(values, 'out');
  writeFileSync(out, text, 'utf8');
  return { ok: true, diagnostics: [], detail: { source: source.source, out, dropped } };
});
