// Preview Panel (#272): old-form and Rigging behaviour, main's checker against step A.
// node r1b-diff.mjs <checkout of 3259c1b>/delivery/check.mjs <checkout of 7a821ba>/delivery/check.mjs [all]
// The checkers run in-process with git answers cached (the repository never changes); 60 cases are repeated through the real command line.
// Runs both checkers on every scenario x source x target and compares verdicts. Throwaway repo in the temp dir only.
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const checkers = process.argv.slice(2, 4).map(p => resolve(p)), hex = 'a'.repeat(64);
const cwd = mkdtempSync(join(tmpdir(), 'r1b-')), who = Object.fromEntries(['AUTHOR', 'COMMITTER'].flatMap(k => [[`GIT_${k}_NAME`, 'p'], [`GIT_${k}_EMAIL`, 'p@example.invalid']]));
const env = { ...process.env, ...who }, git = (args, input) => execFileSync('git', args, { cwd, env, input, encoding: 'utf8' }).trim();
const commit = (files, ...parents) => { git(['read-tree', '--empty']);
  git(['update-index', '-z', '--index-info'], Object.entries(files).map(([p, c]) => `${c.mode ?? '100644'} ${c.oid ?? git(['hash-object', '-w', '--stdin'], c.text ?? c)}\t${p}\0`).join(''));
  return git(['commit-tree', git(['write-tree']), ...parents.flatMap(p => ['-p', p]), '-m', 'p']); };
git(['init', '-q']);
const units = ['patterns/a', 'plays/a', 'houses/a', 'productions/a', 'performances/a/o', 'publications/a/e', 'playmaking/skills/a', 'playmaking/foundations/a', 'playmaking/evidence/a', 'playmaking/architecture'];
const base = { 'README.md': '1', 'delivery/x.md': '1', 'playmaking/opera/skills/s.md': '1', 'playmaking/opera/raw-sha256.txt': `${hex}  skills/s.md\n` };
for (const u of units) base[`${u}/f.md`] = '1';
Object.assign(base, { 'plays/a/rehearsals/r.md': '1', 'plays/a/raw/x': '1', 'plays/a/log.txt': '1', 'plays/a/raw-sha256.txt': `${hex}  log.txt\n`, 'publications/a/e/ACCEPTANCE.md': '1' });
const edit = (o, drop = []) => { const f = { ...base, ...o }; for (const d of drop) delete f[d]; return f; };
const S = {}; // scenario: head tree, or { head, incoming }
for (const u of units) { S[`add ${u}`] = edit({ [`${u}/new.md`]: '1' }); S[`edit ${u}`] = edit({ [`${u}/f.md`]: '2' }); }
Object.assign(S, { 'edit evidence record': edit({ 'plays/a/rehearsals/r.md': '2' }), 'edit raw': edit({ 'plays/a/raw/x': '2' }), 'edit digest-listed': edit({ 'plays/a/log.txt': '2' }),
  'drop digest entry': edit({ 'plays/a/raw-sha256.txt': '\n' }), 'case collision': edit({ 'plays/a/F.md': '1' }), 'unicode collision': edit({ 'plays/a/\u00e9': '1', 'plays/a/e\u0301': '1' }), 'odd unit name': edit({ 'plays/A/f.md': '1' }),
  'two units': edit({ 'plays/a/n': '1', 'patterns/a/n': '1' }), 'unit and rigging': edit({ 'plays/a/n': '1', 'delivery/x.md': '2' }), rigging: edit({ 'delivery/x.md': '2' }), readme: edit({ 'README.md': '2' }), empty: edit({}), unowned: edit({ 'misc/x': '1' }), 'group file': edit({ 'playmaking/skills/README.md': '1' }),
  OPERA: edit({ 'playmaking/opera/skills/s.md': '2' }), 'new OPERA file': edit({ 'playmaking/opera/n': '1' }), 'OPERA digest': edit({ 'playmaking/opera/raw-sha256.txt': '\n' }), 'other transitional': edit({ 'playmaking/gender/x': '1' }), 'OPERA case': edit({ 'playmaking/Opera/x': '1' }), 'OPERA as file': edit({ 'playmaking/dramaturgy': '1' }), 'OPERA and unit': edit({ 'plays/a/n': '1', 'playmaking/opera/n': '1' }), 'OPERA and rigging': edit({ 'delivery/x.md': '2', 'playmaking/opera/n': '1' }), 'delete OPERA': edit({}, ['playmaking/opera/skills/s.md']) });
const root = commit({ s: '1' }), b = commit(base, root), sc = [];
for (const [name, files] of Object.entries(S)) sc.push({ name, base: b, head: commit(files, b), tree: files });
// Syncs: a Rehearsal at b holds plays/a/mine; the default branch moved on with `inc`.
const reh = { ...base, 'plays/a/mine': '1' }, r = commit(reh, b);
let tip = b; const syncs = { 'Sync unit': { 'plays/a/theirs': '1' }, 'Sync other unit': { 'patterns/a/theirs': '1' }, 'Sync rigging': { 'delivery/x.md': '3' }, 'Sync evidence': { 'playmaking/evidence/a/n': '1' }, 'Sync carrying OPERA': { 'playmaking/opera/new.md': '1' } };
let acc = { ...base }; for (const [name, inc] of Object.entries(syncs)) { const files = { ...base, ...inc }, i = commit(files, b), h = commit({ ...reh, ...inc }, r, i); sc.push({ name, base: r, head: h, sync: i.slice(0, 7), main: i }); sc.push({ name: name + ' + stray', base: r, head: commit({ ...reh, ...inc, 'patterns/a/stray': '1' }, r, i), sync: i.slice(0, 7), main: i }); }
tip = commit(base, b, ...sc.filter(x => x.main).map(x => x.main).filter((x, k, a) => a.indexOf(x) === k)); git(['update-ref', 'refs/remotes/origin/main', tip]);
const F = [], T = ['main', 'other', 'rigging/x', 'workshop/plays/a/c/t', 'rehearsal', 'rehearsal/x', 'Rehearsal/plays/a/c', 'rehearsal/plays/a/c/extra', 'refs/heads/rehearsal/plays/a/c', 'rehearsal/plays/a/C', 'rehearsal/plays/a/c\u0301'];
for (const u of units) T.push(`rehearsal/${u}/c`);
T.push('rehearsal/playmaking/opera/c');
const old = ['repertoire/a/c', 'repertoire/plays/a/c', 'repertoire/a', 'repertoire/', 'repertoire/playmaking.opera/c', 'repertoire/playmaking.skills/c', 'hotfix/x', 'refs/heads/repertoire/a/c', 'refs/heads/repertoire/playmaking.opera/c', 'Repertoire/playmaking.opera/c', 'REPERTOIRE/a/c', 'repertoire/a/c/d', 'repertoire', 'Hotfix/x', 'hotfix', 'refs/heads/hotfix/x', 'repertoire\u200b/a/c'];
const isOld = x => /^repertoire\//.test(x) || /^hotfix\/[^/]*$/.test(x);
const jobs = [];
for (const s of sc) {
  const own = units.find(u => s.name.endsWith(' ' + u)) ?? (/transitional|OPERA/.test(s.name) && !/Sync/.test(s.name) ? 'playmaking/opera' : 'plays/a'), topic = s.sync ? `sync-${s.sync}` : 't';
  const from = [`workshop/${own}/c/${topic}`, `workshop/${own}/d/${topic}`, `workshop/plays/z/c/${topic}`, `workshop/${own}/c`, `workshop/${own}/c/${topic}/x`, `Workshop/${own}/c/${topic}`, `rehearsal/${own}/c`, `rehearsal/${own}/c/x`, `hotfix/${own}/x`, `hotfix/plays/z/x`, `hotfix/${own}/x/y`, 'rigging/x', 'rigging/x/y', 'main', 'feature', 'recovery/x', `refs/heads/workshop/${own}/c/${topic}`, `refs/heads/rehearsal/${own}/c`, ...(s.sync ? ['workshop/plays/a/c/sync-0000000', 'rigging/sync'] : [])];
  const to = ['main', `rehearsal/${own}/c`, 'rehearsal/plays/a/c', 'rehearsal/plays/a/C', 'rehearsal/plays/a/c/extra', 'refs/heads/rehearsal/plays/a/c', 'other', 'rehearsal/x'];
  for (const f of from) for (const t of new Set(to)) jobs.push({ s, f, t });
  for (const t of old) for (const f of [from[0], `hotfix/${own}/x`, 'feature', 'hotfix/x']) jobs.push({ s, f, t });
  for (const f of old) for (const t of ['main', `rehearsal/${own}/c`]) jobs.push({ s, f, t });
}
for (const s of sc.filter(x => /^(add plays|OPERA$|Sync carrying)/.test(x.name))) for (const f of [`workshop/plays/a/c/${s.sync ? 'sync-' + s.sync : 't'}`, 'rehearsal/plays/a/c']) jobs.push({ s, f, t: f[0] === 'w' ? 'rehearsal/plays/a/c' : 'main', fork: true }, { s, f, t: 'repertoire', def: 'repertoire' });
let n = 0; for (const j of jobs) { j.n = n++; j.merge = j.s.merge ??= git(['commit-tree', `${j.s.head}^{tree}`, '-p', j.s.base, '-p', j.s.head, '-m', 'm']); }
const event = j => ({ number: 2, pull_request: { base: { ref: j.t, sha: j.s.base, repo: { id: 1 } }, head: { ref: j.f, sha: j.s.head, repo: { id: j.fork ? 2 : 1 } } }, repository: { default_branch: j.def ?? 'main' } });
const tidy = out => out.trim().replace(/\s+/g, ' ').replace('Delivery route ', '');
const cli = (checker, j) => new Promise(done => { const ev = join(cwd, '.git', `ev${j.n}.json`); writeFileSync(ev, JSON.stringify(event(j)));
  let out = ''; const p = spawn(process.execPath, [checker], { cwd, env: { ...env, GITHUB_EVENT_PATH: ev, GITHUB_SHA: j.merge } }); p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', () => done(tidy(out))); });
const cache = new Map(); globalThis.cachedGit = (cmd, args, options) => { const { encoding, input } = options ?? {}, key = JSON.stringify([args, encoding, input]);
  if (!cache.has(key)) { try { cache.set(key, { ok: execFileSync(cmd, args, { ...options, cwd, stdio: ['pipe', 'pipe', 'ignore'] }) }); } catch (error) { cache.set(key, { error }); } }
  const hit = cache.get(key); if (hit.error) throw hit.error; return hit.ok; };
const load = async (checker, k) => { const dir = join(cwd, '.git', `c${k}`); mkdirSync(dir); let code = readFileSync(checker, 'utf8');
  const swap = (from, to) => { if (!code.includes(from)) throw new Error(`cannot adapt: ${from}`); code = code.replace(from, to); };
  swap("import { execFileSync } from 'node:child_process';", 'const execFileSync = globalThis.cachedGit;');
  if (code.includes('let reportedRegistration = false;\ntry {')) swap('let reportedRegistration = false;\ntry {', 'let reportedRegistration = false;\nexport function run(event, sha) {\nreportedRegistration = true;\ntry {'); else swap('let registry;\ntry {', 'let registry;\nexport function run(event, sha) {\ntry {'); swap("if (process.argv[2] === '--advise') {\n    advise", "if (false) {\n    advise");
  swap("const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));", ''); swap('check(event, process.env.GITHUB_SHA)', 'check(event, sha)');
  swap('console.log(`Delivery route passed: ${route}.`);', 'return `passed: ${route}.`;'); swap('console.error(`Delivery route refused: ${error.message}`);', 'return `refused: ${error.message}`;');
  writeFileSync(join(dir, 'check.mjs'), code + '\n}\n'); writeFileSync(join(dir, 'units.json'), readFileSync(join(dirname(checker), 'units.json'))); return (await import(pathToFileURL(join(dir, 'check.mjs')))).run; };
const runs = []; for (const [k, c] of checkers.entries()) runs.push(await load(c, k));
const mine = jobs; for (const j of jobs) j.r = runs.map(run => tidy(run(event(j), j.merge)));
const step = Math.floor(jobs.length / 60); let differs = 0; const sample = jobs.filter((_, i) => i % step === 0).slice(0, 60);
for (let i = 0; i < sample.length; i += 4) await Promise.all(sample.slice(i, i + 4).map(async j => { for (const k of [0, 1]) { const x = (await cli(checkers[k], j)).replace(/^Delivery commission=\S+ unit=\S+ manifest=\S+ issue=\S+ (Delivery route )?/, ''); if (!x.startsWith(j.r[k])) { differs++; console.log('HARNESS MISMATCH', x.slice(0, 150), '|', j.r[k].slice(0, 150)); } } }));
console.log(`command-line sample: ${sample.length * 2} runs, ${differs} differ`);
const pass = x => x.startsWith('passed'), count = {}, groups = {};
for (const j of mine) { const [x, y] = j.r, k = pass(x) ? pass(y) ? x === y ? 'both pass, same route' : 'both pass, route differs' : 'only main passes' : pass(y) ? 'only step A passes' : 'both refuse';
  count[k] = (count[k] ?? 0) + 1; if (/only|differs/.test(k)) { const opera = /OPERA|transitional/.test(j.s.name) ? 'OPERA/unregistered' : 'registered or delivery'; const kind = `${k} | ${opera} | ${j.f.split('/')[0]} -> ${j.t.split('/')[0]} | ${x.slice(0, 60)} => ${y.slice(0, 110)}`; (groups[kind] ??= []).push(`${j.s.name}: ${j.f} -> ${j.t}`); } }
console.log(count); for (const [g, l] of Object.entries(groups)) console.log(l.length, g, '\n     e.g.', l[0]);
rmSync(cwd, { recursive: true, force: true });
