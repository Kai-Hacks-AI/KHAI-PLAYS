// Checks a frozen corpus supplied by path. Nothing about a particular experiment is built in:
//   FLYMAN_CORPUS       folder holding sources.json, manifest.json and one folder per source
//   FLYMAN_HUMAN_TURNS  the Human turn classification for those sources
// Without both, the suite is skipped and says so.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { Git, prepare, type Source, type SourcesConfig } from './archive.ts';
import {
  assembleLive, checkCaptured, checkLive, renderHuman, renderMechanical, words,
  type CapturedRecord, type Check, type Classification, type Released,
} from './edition.ts';

const corpusDir = process.env.FLYMAN_CORPUS;
const turnsPath = process.env.FLYMAN_HUMAN_TURNS;
const skip = !corpusDir || !turnsPath ? 'set FLYMAN_CORPUS and FLYMAN_HUMAN_TURNS to check a frozen corpus' : false;

const load = () => {
  const dir = resolve(corpusDir!);
  const config = JSON.parse(readFileSync(join(dir, 'sources.json'), 'utf8')) as SourcesConfig;
  const classification = JSON.parse(readFileSync(resolve(turnsPath!), 'utf8')) as Classification;
  const sources = config.sources.map(spec => JSON.parse(readFileSync(join(dir, spec.id, 'source.json'), 'utf8')) as Source);
  return { dir, config, classification, sources };
};

const ok = (checks: Check[]) => checks.every(check => check.ok);
const status = (checks: Check[], id: string) =>
  ((checks.find(c => c.name === 'human-turns')!.detail as { turns: Record<string, { status: string }> }).turns[id]).status;

function identity(source: Source): { edition: string; record: CapturedRecord } {
  const passages = source.messages.map(m => ({
    edition: m.role === 'Human' ? renderHuman(m.text, source.human) : m.text.replace(/^\n+|\n+$/gu, ''),
    treatment: 'kept', from: [{ message: m.id, span: m.text.replace(/^\n+|\n+$/gu, '') }],
  }));
  return { edition: passages.map(p => p.edition).join('\n\n') + '\n', record: { passages, extent: { decision: 'whole record', excluded: [] }, omissions: [], flags: [] } };
}

const rejoin = (record: CapturedRecord) => (record.passages ?? []).map(p => p.edition).join('\n\n') + '\n';

test('regenerates every frozen file byte-identically from the committed archive', { skip }, () => {
  const { dir, config } = load();
  const repo = execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const { files } = prepare(config, new Git(repo, config.archiveRevision));
  assert.equal(files.size, config.sources.length * 3 + 1);
  for (const [path, bytes] of files) assert.ok(readFileSync(join(dir, path)).equals(bytes), `${path} differs`);
});

test('every source: classification, mechanical rendering, captured and live verification behave as frozen', { skip }, async t => {
  const { classification, sources } = load();
  for (const source of sources) {
    await t.test(source.source, () => {
      const plan = classification.sources[source.source];
      assert.ok(plan, 'classified');
      const messages = new Map(source.messages.map(m => [m.id, m]));
      assert.deepEqual(new Set(plan.human.map(h => h.message)), new Set(source.messages.filter(m => m.role === 'Human').map(m => m.id)));

      const mechanical = renderMechanical(source, { title: 'T', dropPhases: ['commentary'], dropSections: ['After the Performance'] }).text;
      for (const turn of plan.human.filter(h => h.class === 'dramatic')) {
        assert.ok(words(mechanical).includes(words(messages.get(turn.message)!.text)), `M keeps ${turn.message}`);
      }

      const { edition, record } = identity(source);
      assert.ok(ok(checkCaptured(source, plan, edition, record)), 'identity captured passes');

      const order = source.messages.map(m => m.id);
      const after = plan.human.find(h => h.class === 'dramatic' && h.position === 'after-close');
      if (after) {
        const text = messages.get(after.message)!.text;
        const word = text.split(/\s+/u).find(w => w.length > 3)!;
        const altered = structuredClone(record);
        for (const p of altered.passages!) if (p.from[0].message === after.message) p.edition = p.edition.replace(word, 'XXXX');
        assert.equal(status(checkCaptured(source, plan, rejoin(altered), altered), after.message), 'FAIL-attributed-wording-altered-or-partial');

        const elsewhere = structuredClone(altered);
        elsewhere.passages!.push({ edition: text, treatment: 'bridging', from: [] });
        assert.equal(status(checkCaptured(source, plan, rejoin(elsewhere), elsewhere), after.message), 'FAIL-attributed-wording-altered-or-partial',
          'words elsewhere do not rescue the attributed span');

        const tail = order.slice(order.indexOf(after.message));
        const cut: CapturedRecord = { ...structuredClone(record), extent: { decision: 'ends at the authored close', excluded: tail.map(message => ({ message })) } };
        cut.passages = cut.passages!.filter(p => !tail.includes(p.from[0].message));
        assert.equal(status(checkCaptured(source, plan, rejoin(cut), cut), after.message), 'FAIL-excluded-without-flag');
        cut.flags = [{ message: after.message, span: text, concern: 'dramatic Human turn excluded by the extent' }];
        assert.ok(ok(checkCaptured(source, plan, rejoin(cut), cut)), 'flagged extent passes');

        const omitted = structuredClone(record);
        omitted.passages = omitted.passages!.filter(p => p.from[0].message !== after.message);
        omitted.omissions = [{ message: after.message, span: text, kind: 'editorial' }];
        assert.equal(status(checkCaptured(source, plan, rejoin(omitted), omitted), after.message), 'FAIL-dramatic-turn-omitted');
      }

      const operational = plan.human.filter(h => h.class === 'operational').map(h => h.message);
      if (operational.length) {
        const ids = [...operational, ...plan.operationalPerformer];
        const declared = structuredClone(record);
        declared.passages = declared.passages!.filter(p => !ids.includes(p.from[0].message));
        declared.omissions = ids.map(message => ({ message, span: messages.get(message)!.text, kind: 'operational' }));
        assert.ok(ok(checkCaptured(source, plan, rejoin(declared), declared)), 'declared operational omission passes');
        const undeclared = { ...declared, omissions: declared.omissions.filter(o => !operational.includes(o.message)) };
        assert.equal(status(checkCaptured(source, plan, rejoin(undeclared), undeclared), operational[0]), 'FAIL-operational-turn-lost');
      }

      const released = new Map<string, Released>();
      for (const m of source.messages.filter(m => m.role === 'Performer')) {
        released.set(m.id, { text: m.text, record: { message: m.id, passages: [{ edition: m.text.replace(/^\n+|\n+$/gu, ''), treatment: 'kept', from: [{ message: m.id, span: m.text }] }], omissions: [], flags: [] } });
      }
      const live = assembleLive(source, released);
      assert.ok(ok(checkLive(source, live.assembly, live.edition, live.records)), 'identity live passes');
      const human = live.assembly.layout.find(e => e.role === 'Human')!;
      const next = live.assembly.layout[live.assembly.layout.indexOf(human) + 1];
      [human.block, next.block] = [next.block, human.block];
      assert.ok(!ok(checkLive(source, live.assembly, live.edition, live.records)), 'displaced Human turn fails');
    });
  }
});
