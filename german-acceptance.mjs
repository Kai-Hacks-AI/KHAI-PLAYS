#!/usr/bin/env node
// Preview Panel: runs german-cases.mjs against the language checker (#215).
//   node german-acceptance.mjs <path to lang-check.mjs> [--verbose] [--margins] [--fixture=<folder>]
// --fixture also runs Scene Shop's German fixture (evaluation/german-readiness) against its table: exit codes and statuses, advisory and gated.
// It uses the checker's command line only: JSON on stdout, exit codes, and its LANG_CHECK_TRACE lines on stderr, which name every judged
// passage. A judged passage without a finding counts as `match`.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { cases, registry } from './german-cases.mjs';

const args = process.argv.slice(2), checker = args.find(a => !a.startsWith('--')), verbose = args.includes('--verbose');
if (!checker) { console.error('Usage: node german-acceptance.mjs <path to lang-check.mjs> [--verbose] [--margins]'); process.exit(2); }
const dir = mkdtempSync(join(tmpdir(), 'german-'));
process.on('exit', () => rmSync(dir, { recursive: true, force: true }));
const verdictOf = { DETECT_MISMATCH: 'mismatch', DETECT_AMBIGUOUS: 'undetermined', DETECT_TOO_SHORT: 'undetermined', DETECT_UNSUPPORTED: 'undetermined' };

async function run(c) {
  const file = join(dir, `${c.id}.md`), reg = join(dir, `${c.id}.json`);
  writeFileSync(file, c.text); writeFileSync(reg, JSON.stringify([...registry, ...(c.register ? [c.register] : [])]));
  const r = await new Promise((done, stop) => { const o = { stdout: '', stderr: '' }, p = spawn(process.execPath, [resolve(checker), '--gate-detection', '--registry', reg, file], { env: { ...process.env, LANG_CHECK_TRACE: '1' } }); for (const k of ['stdout', 'stderr']) p[k].setEncoding('utf8').on('data', d => { o[k] += d; }); p.on('error', stop).on('close', status => done({ ...o, status })); });
  if (!r.stdout.trim()) return { usage: r.stderr.trim().split('\n')[0], exit: r.status };
  const out = JSON.parse(r.stdout).files[0], events = out.findings.filter(f => verdictOf[f.code]).map(f => ({ line: f.line, marked: !/^paragraph/.test(f.message), verdict: verdictOf[f.code], message: f.message }));
  for (const m of r.stderr.matchAll(/^trace .*?:(\d+) (.*?) expected (\S+) \((\d+) words\): (.*)$/gm)) {
    const e = { line: +m[1], marked: !/^paragraph/.test(m[2]), verdict: 'match', message: `${m[2]}: ${m[5]}` };
    if (!events.some(x => x.line === e.line && x.marked === e.marked)) events.push(e);
  }
  return { ...out, exit: r.status, events };
}
// The event that covers a passage: the nearest one at or above its line, in the same paragraph or in the marked element around it.
function verdictFor(c, r, find) {
  const lines = c.text.replace(/^\ufeff/, '').split(/\r?\n/), at = lines.findIndex(l => l.includes(find)), before = [...lines.slice(0, at), lines[at].slice(0, lines[at].indexOf(find))].join('\n');
  const opens = [...before.matchAll(/<(\/?)(?:span|div)\b[^>]*>/g)].reduce((s, m) => { m[1] ? s.pop() : s.push(before.slice(0, m.index).split('\n').length); return s; }, []);
  let top = at; while (top && lines[top - 1].trim() && !/^\s*[-|>#]/.test(lines[top])) top--;
  const hits = opens.length ? r.events.filter(e => e.marked && e.line === opens.at(-1)) : r.events.filter(e => !e.marked && e.line - 1 <= at && e.line - 1 >= top);
  return hits.at(-1) ?? { verdict: 'none', message: 'not judged' };
}

let passed = 0; const failed = [], open = [], margins = [];
const results = new Map(), queue = [...cases];
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 1) }, async () => { for (let c; (c = queue.shift());) results.set(c, await run(c)); }));
for (const c of cases) {
  const r = results.get(c), wrong = [], seen = [];
  if (r.usage !== undefined) { if (c.structure !== 'error') wrong.push(`usage error: ${r.usage}`); else seen.push(`usage error: ${r.usage}`); } else {
    const structure = r.structural === 'PASS' ? 'ok' : 'error', file = structure === 'error' ? 'fail' : r.detection.toLowerCase();
    seen.push(`structure ${structure}, file ${file}, exit ${r.exit}`);
    if (r.findings.some(f => /^(?:NAME|ESTATE)_\w*(?:UNTAGGED|UNDECLARED)$/.test(f.code))) wrong.push('a Name or Estate failure, which no case here is about');
    if (structure !== c.structure) wrong.push(`structure: expected ${c.structure}, got ${structure} ${r.findings.map(f => f.code).join(' ')}`);
    if (!c.file.includes(file)) wrong.push(`file: expected ${c.file.join(' or ')}, got ${file}`);
    if (r.exit !== { fail: 1, unknown: 2, pass: 0 }[file] && !r.findings.some(f => f.code === 'LANG_INHERIT_UNRESOLVED')) wrong.push(`exit ${r.exit} does not fit ${file}`);
    for (const [find, allow] of c.segments ?? []) { const v = verdictFor(c, r, find); seen.push(`"${find}" ${v.verdict} (${v.message})`); if (!allow.includes(v.verdict)) wrong.push(`"${find}": expected ${allow.join(' or ')}, got ${v.verdict} (${v.message})`); }
    for (const e of r.events) { const m = /margin (-?[\d.]+)/.exec(e.message); if (m) margins.push([+m[1], c.id, e.verdict, e.message]); }
  }
  const state = c.ruling ? 'RULING' : wrong.length ? 'FAIL' : 'pass';
  if (c.ruling) open.push(c.id); else if (wrong.length) failed.push(c.id); else passed++;
  if (verbose || state !== 'pass') { console.log(`${state.padEnd(7)} ${c.id.padEnd(6)} ${c.what}`); for (const l of state === 'FAIL' ? wrong : seen) console.log(`${' '.repeat(15)}${l}`); if (c.ruling) console.log(`${' '.repeat(15)}? ${c.ruling}`); }
}
if (args.includes('--margins')) for (const [m, id, v, msg] of margins.sort((a, b) => a[0] - b[0])) console.log(m.toFixed(3), id, v, msg);
console.log(`\n${passed + failed.length} cases scored: ${passed} pass, ${failed.length} fail${failed.length ? ` (${failed.join(', ')})` : ''}. ${open.length} wait for a ruling and are not scored.`);
const folder = args.find(a => a.startsWith('--fixture='))?.slice(10);
let fixtureFailed = 0;
if (folder) {
  // [arguments, advisory exit, gated exit, { file: [structural, detection] }], from the fixture's expected-results.md. null: the table names no status.
  const table = [
    ['play.md', 0, 0, { 'play.md': ['PASS', 'PASS', 'de'], 'plot/stop-signal.md': ['PASS', 'PASS', 'de'], 'persona/liv.md': ['PASS', 'PASS', 'da'] }],
    ['plot/stop-signal.md', 0, 0, { 'plot/stop-signal.md': ['PASS', 'UNKNOWN', null, 'LANG_INHERIT_UNRESOLVED'] }],
    ['sourcebook.md', 0, 0, { 'sourcebook.md': ['PASS', 'PASS', 'de'] }],
    ['productions/performance/language-line.md', 0, 0, { 'productions/performance/language-line.md': ['PASS', 'PASS', 'de'] }],
    ['negative/unbalanced-mark.md', 1, 1, { 'negative/unbalanced-mark.md': ['FAIL', null, 'de', 'LANG_TAG_UNBALANCED'] }],
    ['negative/unmarked-english.md', 0, 1, { 'negative/unmarked-english.md': ['PASS', 'FAIL', 'de', 'DETECT_MISMATCH'] }],
    ['negative/invalid-tag.md', 1, 1, { 'negative/invalid-tag.md': ['FAIL', 'UNKNOWN', null, 'LANG_INVALID'] }],
    ['negative/short-historical.md', 0, 2, { 'negative/short-historical.md': ['PASS', 'UNKNOWN', 'de', 'NO_JUDGEABLE_PROSE'] }],
  ];
  for (const [file, advisory, gated, want] of table) for (const gate of [false, true]) {
    const r = spawnSync(process.execPath, [resolve(checker), ...(gate ? ['--gate-detection'] : []), file], { cwd: resolve(folder), encoding: 'utf8' }), wrong = [];
    if (r.status !== (gate ? gated : advisory)) wrong.push(`exit ${r.status}, expected ${gate ? gated : advisory}`);
    const files = r.stdout.trim() ? JSON.parse(r.stdout).files : [];
    if (files.length !== Object.keys(want).length) wrong.push(`${files.length} files reported, expected ${Object.keys(want).length}`);
    for (const [path, [structural, detection, language, code]] of Object.entries(want)) {
      const f = files.find(x => resolve(folder, x.path) === resolve(folder, path));
      if (!f) { wrong.push(`${path} not reported`); continue; }
      if (f.structural !== structural || (detection && f.detection !== detection) || (language && f.language !== language) || (code && !f.findings.some(x => x.code === code))) wrong.push(`${path}: ${f.structural} ${f.detection} ${f.language} ${f.findings.map(x => x.code).join(' ')}`);
    }
    if (wrong.length) { fixtureFailed++; console.log(`FAIL    fixture ${file}${gate ? ' (gated)' : ''}: ${wrong.join('; ')}`); }
  }
  console.log(`German fixture: ${table.length * 2 - fixtureFailed} of ${table.length * 2} runs as its table says.`);
}
process.exitCode = failed.length || fixtureFailed ? 1 : 0;
