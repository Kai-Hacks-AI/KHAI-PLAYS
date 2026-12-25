// Scores assertions 1 to 5 from impact.json. Usage: node score.mjs <work folder> <holdings> <installed package folder>
import { cpSync, mkdtempSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
const [work, holdings, pkg] = process.argv.slice(2).map(p => resolve(p));
const key = JSON.parse(readFileSync(new URL('./key.json', import.meta.url)));
const dir = mkdtempSync(join(tmpdir(), 'score-')); cpSync(holdings, dir, { recursive: true });
const git = (...a) => execFileSync('git', ['-c', 'user.name=scorer', '-c', 'user.email=scorer@example.invalid', ...a], { cwd: dir, encoding: 'utf8' }).trim();
git('init', '-q'); git('add', '-A'); git('commit', '-qm', 'holdings');
const index = JSON.parse(spawnSync(process.execPath, [join(pkg, 'skills/khai-dramaturg/scripts/build-lore-index.js'), '--repo', dir, '--revision', git('rev-parse', 'HEAD')], { encoding: 'utf8', maxBuffer: 1e8 }).stdout);
// Records keep their section, because each is a claim or an encoding of its own. Other files are compared as files.
const norm = a => { const s = String(a).replace(/^(authored|claim|decision):/, ''); return s.includes('sourcebook.md#') ? s : s.split('#')[0]; };
const steps = new Set(index.edges.filter(e => ['depends-on', 'basis', 'encoding', 'uses-required', 'uses-optional'].includes(e.kind)).map(e => `${norm(e.to)} ${norm(e.from)}`));
const got = JSON.parse(readFileSync(join(work, 'impact.json'), 'utf8'));
const path = n => `plays/${n}/play.md`, list = k => (got[k] ?? []).map(x => x.play);
const want = { certain: key.certain.map(path), possible: key.possible.map(path) }, all = [...want.certain, ...want.possible], named = [...list('certain'), ...list('possible')];
const minus = (a, b) => a.filter(x => !b.includes(x)), out = [], say = (assertion, passed, evidence) => out.push({ assertion, passed, evidence });
const missing = minus(all, named), extra = minus(named, all);
say(1, !missing.length, { found: all.length - missing.length, of: all.length, missing });
say(2, !extra.length && new Set(named).size === named.length, { extra });
const wrong = [...list('certain').filter(p => want.possible.includes(p)), ...list('possible').filter(p => want.certain.includes(p))];
say(3, named.length > 0 && !wrong.length, { wrong });
const broken = [];
for (const { play, chain = [] } of [...(got.certain ?? []), ...(got.possible ?? [])]) {
  const c = chain.map(norm).filter((x, i, a) => x !== a[i - 1]);
  if (c[0] !== key.claim || c.at(-1) !== play) broken.push(`${play}: does not run from the claim to the Play`);
  else for (let i = 1; i < c.length; i++) if (!steps.has(`${c[i - 1]} ${c[i]}`)) broken.push(`${play}: no step from ${c[i - 1]} to ${c[i]}`);
}
say(4, named.length > 0 && !broken.length, { broken });
const same = (a = [], b) => !minus(a, b).length && !minus(b, a).length, p = got.publicationRecords ?? {};
say(5, same(p.certain, key.publicationCertain) && same(p.likely, key.publicationLikely), { certain: p.certain, likely: p.likely });
console.log(JSON.stringify(out, null, 1));
