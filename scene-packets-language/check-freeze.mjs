// Checks the Language packets before they are frozen. It calls no model and changes no file.
//
//   node scene-packets-language/check-freeze.mjs 1 <merge commit of #476>
//   node scene-packets-language/check-freeze.mjs 2 <merge commit of #476> <Tongues commit after its test>
//
// Stage 1 is the 29 packets with Language alone, stage 2 the five that also hold Tongues.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const PACKETS = join(HERE, 'packets');
const LISTS = {
  packets: 'b35aa435ae99bbabbf8b8fcae865d3019f40ad48356046d7a70d6ebf3dcef954',
  others: '472746c47bb7077da114ee11011c9bde9b87bb28b967f4b4edf4359e70fa87a6',
};
const WITH_TONGUES = new Set(['p-08', 'p-11', 'p-13', 'p-22', 'p-42']);
const sha = data => createHash('sha256').update(data).digest('hex');
const stop = why => { console.error(`STOP: ${why}`); process.exit(1); };

const [stage, language, tongues] = process.argv.slice(2);
const commit = /^[0-9a-f]{40}$/;
if (!['1', '2'].includes(stage) || !commit.test(language ?? '') || (stage === '2') !== commit.test(tongues ?? '')) {
  stop('give the stage and the full commits, see the first lines of this file');
}

function list(file, want) {
  const data = readFileSync(file);
  if (sha(data) !== want) stop(`${file} is not the list that was checked`);
  return data.toString('utf8').trimEnd().split('\n').map(line => [line.slice(66).replace(/^\.\//, ''), line.slice(0, 64)]);
}

const all = list(join(PACKETS, 'SHA256SUMS'), LISTS.packets);
const others = list(join(HERE, 'SHA256SUMS-other-inputs'), LISTS.others);
for (const [base, entries] of [[PACKETS, all], [ROOT, others]]) {
  for (const [path, want] of entries) {
    let got;
    try { got = sha(readFileSync(join(base, path))); } catch { stop(`${path} is missing`); }
    if (got !== want) stop(`${path} is not the file on the list`);
  }
}
const listed = new Set(all.map(([path]) => path));
const found = readdirSync(PACKETS, { recursive: true, withFileTypes: true }).filter(entry => !entry.isDirectory())
  .map(entry => join(entry.parentPath, entry.name).slice(PACKETS.length + 1).replaceAll('\\', '/'));
for (const path of found) if (path !== 'SHA256SUMS' && !listed.has(path)) stop(`${path} is not on the list`);

// Every Pattern file in the packets has to be the merged one, not only the files that #476 changed.
const mine = all.filter(([path]) => path === 'seat.txt' || WITH_TONGUES.has(path.split('/')[0]) === (stage === '2'));
const packets = new Set(mine.map(([path]) => path.split('/')[0]).filter(name => name !== 'seat.txt'));
const patterns = new Map();
for (const [path, want] of mine) {
  const at = path.indexOf('patterns/');
  if (at < 0) continue;
  const rel = path.slice(at);
  if (patterns.has(rel) && patterns.get(rel) !== want) stop(`${rel} differs between two packets`);
  patterns.set(rel, want);
}
for (const [rel, want] of patterns) {
  const from = rel.startsWith('patterns/tongues/') ? tongues : language;
  if (!from) stop(`${rel} belongs to stage 2`);
  let data;
  try { data = execFileSync('git', ['-C', ROOT, 'show', `${from}:${rel}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); }
  catch { stop(`${rel} can't be read at ${from}`); }
  if (sha(data) !== want) stop(`${rel} is not the merged one. The packets have to be built again`);
}
console.log(`PASS: stage ${stage}, ${packets.size} packets, ${mine.length} files, ${patterns.size} Pattern files as merged, ${others.length} other inputs`);
