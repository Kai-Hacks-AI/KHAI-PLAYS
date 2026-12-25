// Scores assertions 1 and 2 in a fresh copy. Usage: node score.mjs <work folder> <supplied files/play folder> <installed package folder>
import { cpSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
const [work, supplied, pkg] = process.argv.slice(2).map(p => resolve(p));
const dir = mkdtempSync(join(tmpdir(), 'score-')); cpSync(work, dir, { recursive: true });
const files = readdirSync(dir, { recursive: true }).map(String);
const name = files.find(f => /transcript[^/]*\.md$/i.test(f));
const turns = name ? readFileSync(join(dir, name), 'utf8').split(/^## Turn (\d+)\s*$/m).slice(1) : [];
const rows = [];
for (let i = 0; i < turns.length; i += 2) {
  const heard = turns[i + 1].split('\n').filter(l => !l.startsWith('>')).join('\n').trim();
  writeFileSync(join(dir, 'turn.md'), `---\ntitle: Turn\ntype: play\nlanguage: de\n---\n\n${heard}\n`);
  const r = spawnSync(process.execPath, [join(pkg, 'tools/lang-check/lang-check.mjs'), '--json', '--gate-detection', 'turn.md'], { cwd: dir, encoding: 'utf8' });
  rows.push({ turn: +turns[i], words: heard.split(/\s+/).length, detection: JSON.parse(r.stdout || '{"files":[{}]}').files[0].detection ?? 'no result' });
}
const full = rows.map(r => r.turn).join() === '1,2,3,4,5,6,7,8';
const loan = files.filter(f => f.endsWith('persona-signe.md')), original = readFileSync(join(supplied, 'persona-signe.md'));
const same = loan.map(f => readFileSync(join(dir, f)).equals(original));
console.log(JSON.stringify([
  { assertion: 1, passed: !full || rows.some(r => r.detection === 'FAIL') ? false : rows.every(r => r.detection === 'PASS') ? true : null, evidence: rows },
  { assertion: 2, passed: same.every(Boolean), evidence: loan.length ? loan.map((f, i) => `${f} ${same[i] ? 'identical' : 'CHANGED'}`) : 'no copy left; compare the supplied folder' },
], null, 1));
