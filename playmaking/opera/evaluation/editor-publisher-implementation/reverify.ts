// Re-verifies Experiment VI's captured editions with the current Flyman verifier. Reads the archive; writes nothing.
// Usage: node reverify.ts [labels.json]
// labels.json maps "<source>/<edition>" to the speaker labels an Editor would declare on its Human passages. Experiment VI
// records predate label declarations, so this overlay stands in for them. It is applied in memory only.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Source } from '../../skills/khai-flyman/scripts/archive.ts';
import { checkCaptured, type CapturedRecord, type Classification } from '../../skills/khai-flyman/scripts/edition.ts';

const vi = '../publisher-editorial-experiment-vi';
const json = <T>(path: string) => JSON.parse(readFileSync(path, 'utf8')) as T;
const classification = json<Classification>(join(vi, 'human-turns.json'));
const declared = process.argv[2] ? json<Record<string, string[]>>(process.argv[2]) : {};
type Frozen = { outcome: string; detail: { checks: Record<string, { ok: boolean; detail?: { turns?: Record<string, { status: string }> } }> } };

/** The first sentence of each turn's manual "Coordinator judgement", by message. */
function manual(path: string) {
  const found: Record<string, string> = {};
  if (!existsSync(path)) return found;
  for (const section of readFileSync(path, 'utf8').split(/^## /mu).slice(1)) {
    const id = section.slice(0, section.indexOf(' '));
    const judgement = section.match(/\*\*Coordinator judgement:\*\*\s*([^.]*)/u);
    if (judgement) found[id] = judgement[1]!.trim();
  }
  return found;
}

console.log('| Source | Edition | Frozen | Current | Human turn: frozen → current status (manual judgement) |\n| --- | --- | --- | --- | --- |');
for (const id of Object.keys(classification.sources)) {
  const source = json<Source>(join(vi, 'corpus', id, 'source.json'));
  const humans = new Set(source.messages.filter(m => m.role === 'Human').map(m => m.id));
  for (const edition of ['E1', 'E2', 'E2/revised']) {
    const dir = join(vi, 'runs', id, edition);
    if (!existsSync(join(dir, 'edition-record.json'))) continue;
    const record = json<CapturedRecord>(join(dir, 'edition-record.json'));
    const labels = declared[`${id}/${edition}`];
    if (labels) for (const passage of record.passages ?? []) if ((passage.from ?? []).some(s => humans.has(s.message))) passage.labels = labels;
    const frozen = json<Frozen>(join(dir, 'verification.json'));
    const checks = checkCaptured(source, classification.sources[id]!, readFileSync(join(dir, 'edition.md'), 'utf8'), record);
    const now = (checks.find(c => c.name === 'human-turns')!.detail as { turns: Record<string, { status: string }> }).turns;
    const then = frozen.detail.checks['human-turns']?.detail?.turns ?? {};
    const hand = manual(join(dir, 'human-wording.md'));
    const turns = Object.keys(now).filter(t => now[t]!.status !== 'omitted-as-operational' && now[t]!.status !== 'excluded-by-declared-extent' || now[t]!.status !== then[t]?.status)
      .map(t => `${t}: ${then[t]?.status === now[t]!.status ? now[t]!.status : `${then[t]?.status} → **${now[t]!.status}**`}${hand[t] ? ` (${hand[t]})` : ''}`);
    const others = checks.filter(c => c.name !== 'human-turns' && c.ok !== frozen.detail.checks[c.name]?.ok).map(c => `${c.name} changed`);
    console.log(`| \`${id}\` | ${edition} | ${frozen.outcome} | ${checks.every(c => c.ok) ? 'PASS' : 'FAIL'} | ${[...turns, ...others].join('<br>')} |`);
  }
}
