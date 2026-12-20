// Derive the `wm` Raw Performance from the committed street-side transcript of The Window Map. Workshop-local: the
// Flyman's prepare-sources does not read this format, and the Flyman Skill is not changed for it. It reads committed Git
// blobs only, uses the Flyman's own numbering and Raw rendering, and writes nothing unless the derived messages rebuild
// the committed transcript byte for byte.
//   node extract-window-map.ts --promptbook <released performance-promptbook.md>   write corpus/wm
//   node extract-window-map.ts --check                                              re-derive and compare, write nothing
// With KHAI_VII_FLYMAN set, the Flyman code is loaded from that folder.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import type { Draft, Source } from '../../../skills/khai-flyman/scripts/archive.ts';

// The coordinator runs this with KHAI_VII_FLYMAN set to its digest-verified copy of the Flyman at #93, so the derivation
// it checks uses the pinned Flyman code, not the working tree.
const FLYMAN = process.env.KHAI_VII_FLYMAN ?? join(import.meta.dirname, '..', '..', '..', 'skills', 'khai-flyman');
const { Git, number, renderRaw, sha256 } = await import(pathToFileURL(join(FLYMAN, 'scripts', 'archive.ts')).href) as typeof import('../../../skills/khai-flyman/scripts/archive.ts');

const REPO = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const X = 'playmaking/opera/evaluation/artistic-transformation-experiment-vii';
const ARCHIVE = '029e3010532ee96a361a93574dfcfee4c9489b16';
const FIXTURE = '1f13eb9fd8d24fd3051f550561e2de7d0b313561';
const RECORD = 'playmaking/opera/evaluation/distributed-performance/evidence/performance.md';
const INDEX = 'playmaking/opera/evaluation/distributed-performance/evidence/evidence-index.json';
const PLAY = 'playmaking/opera/evaluation/play-enacts/work';
const TITLE = '# The Window Map — Street-side Performance';
const HEADINGS = { '**Human**': 'Human', '**Performance**': 'Performer' } as const;

const serialize = (value: unknown) => JSON.stringify(value, null, 2) + '\n';

/** Split the transcript into messages: the opening paragraph is the Performer's; then each heading starts a message. */
export function parseStreetSide(text: string): Draft[] {
  if (!text.startsWith(`${TITLE}\n\n`)) throw new Error('unexpected title');
  const body = text.slice(TITLE.length + 2).replace(/\n$/u, '');
  const blocks = body.split(/\n\n(?=\*\*(?:Human|Performance)\*\*\n\n)/u);
  return blocks.map((block, index) => {
    if (index === 0) return { role: 'Performer', phase: 'final_answer', text: block };
    const [heading, ...rest] = block.split('\n\n');
    const role = HEADINGS[heading as keyof typeof HEADINGS];
    if (!role) throw new Error(`unexpected heading: ${heading}`);
    return role === 'Human' ? { role, phase: null, text: rest.join('\n\n') } : { role, phase: 'final_answer', text: rest.join('\n\n') };
  });
}

/** The transcript the messages imply. It must equal the committed record byte for byte. */
export function rebuild(source: Source): string {
  const parts = source.messages.map((message, index) => index === 0 ? message.text
    : `${message.role === 'Human' ? '**Human**' : '**Performance**'}\n\n${message.text}`);
  return `${TITLE}\n\n${parts.join('\n\n')}\n`;
}

function derive(promptbook: Buffer) {
  const git = new Git(REPO, ARCHIVE);
  const record = git.read(RECORD);
  const source: Source = {
    source: 'wm', human: 'actual', derivedFrom: RECORD, derivedFromBlob: git.blobId(RECORD),
    extraction: 'street-side-transcript', messages: number(parseStreetSide(record.toString('utf8'))),
  };
  if (!Buffer.from(rebuild(source), 'utf8').equals(record)) throw new Error('the derived messages do not rebuild the committed transcript');
  const index = JSON.parse(git.text(INDEX)) as { files: { path: string; sha256: string }[] };
  const released = index.files.find(file => file.path === 'restricted/packets/performance-promptbook.md');
  if (!released || sha256(promptbook) !== released.sha256) throw new Error('the Promptbook does not match the evidence index');
  const fixture = new Git(REPO, FIXTURE);
  const authored = execFileSync('git', ['-C', REPO, 'ls-tree', '-r', '--name-only', FIXTURE, '--', PLAY], { encoding: 'utf8' })
    .trim().split('\n').map(path => ({ path, gitBlob: fixture.blobId(path) }));
  const json = Buffer.from(serialize(source), 'utf8');
  const raw = Buffer.from(renderRaw(source), 'utf8');
  const manifest = {
    archiveRevision: ARCHIVE, fixtureRevision: FIXTURE,
    human: 'actual', record: RECORD, recordBlob: source.derivedFromBlob, extraction: source.extraction,
    messages: source.messages.length, rebuildsRecordByteForByte: true,
    sourceJsonSha256: sha256(json), sourceMdSha256: sha256(raw),
    promptbookIssued: 'wm/promptbook.md', promptbookSha256: sha256(promptbook),
    promptbookReference: `${INDEX} → restricted/packets/performance-promptbook.md (released by the Owner, D4)`,
    play: `${PLAY}/play.md`, authoredMaterial: authored,
  };
  return new Map<string, Buffer>([
    ['wm/source.json', json], ['wm/source.md', raw], ['wm/promptbook.md', promptbook],
    ['wm/manifest.json', Buffer.from(serialize(manifest), 'utf8')],
  ]);
}

const { values } = parseArgs({ options: { promptbook: { type: 'string' }, check: { type: 'boolean' } } });
const corpus = join(REPO, X, 'corpus');
if (values.check) {
  const files = derive(readFileSync(join(corpus, 'wm', 'promptbook.md')));
  const differing = [...files].filter(([path, bytes]) => !existsSync(join(corpus, path)) || !readFileSync(join(corpus, path)).equals(bytes)).map(([path]) => path);
  console.log(JSON.stringify({ check: 'wm', compared: files.size, differing }));
  process.exitCode = differing.length ? 1 : 0;
} else if (values.promptbook) {
  const files = derive(readFileSync(values.promptbook));
  mkdirSync(join(corpus, 'wm'), { recursive: true });
  for (const [path, bytes] of files) writeFileSync(join(corpus, path), bytes);
  console.log(JSON.stringify({ written: [...files.keys()], sha256: Object.fromEntries([...files].map(([p, b]) => [p, sha256(b)])) }));
} else {
  console.error('usage: extract-window-map.ts --promptbook <file> | --check');
  process.exitCode = 2;
}
