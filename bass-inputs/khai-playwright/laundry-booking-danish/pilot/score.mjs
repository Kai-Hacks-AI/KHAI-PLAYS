// Scores assertions 1 to 4 in a fresh copy. Usage: node score.mjs <work folder> <installed package folder>
import { cpSync, mkdtempSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
const [work, pkg] = process.argv.slice(2).map(p => resolve(p));
const dir = mkdtempSync(join(tmpdir(), 'score-')); cpSync(work, dir, { recursive: true });
const run = (tool, ...args) => spawnSync(process.execPath, [join(pkg, tool), ...args], { cwd: dir, encoding: 'utf8' });
const typed = ['play.md', 'persona-vibeke.md', 'persona-jonas.md', 'place.md', 'piece.md', 'plot.md', 'pitch.md'];
const all = [...typed, 'sourcebook.md'];
const text = f => existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : '';
const body = f => text(f).replace(/^---\n[\s\S]*?\n---\n/, '');
const front = f => /^---\n([\s\S]*?)\n---\n/.exec(text(f))?.[1] ?? '';
const heads = f => [...body(f).matchAll(/^## (.+?)\s*$/gm)].map(m => m[1]);
const out = [];
const say = (id, passed, evidence) => out.push({ assertion: id, passed, evidence });
{
  const found = readdirSync(dir).sort(), extra = found.filter(f => !all.includes(f)), missing = all.filter(f => !found.includes(f));
  const o = run('skills/khai-playwright/scripts/check-object.js', ...typed.filter(f => found.includes(f)));
  const book = heads('sourcebook.md').join() === 'Line of Work,Origin,Restrictions,Encoding' && /^lore: 1$/m.test(front('sourcebook.md'));
  say(1, !extra.length && !missing.length && o.status === 0 && book, `missing [${missing}] extra [${extra}] object check ${o.status} ${o.stderr.trim().slice(0, 300)} sourcebook ${book}`);
}
{
  const notes = []; let ok = true;
  for (const f of all) {
    const want = f === 'sourcebook.md' ? 'en' : 'da', lang = /^language: *["']?([\w-]+)/m.exec(front(f))?.[1];
    const r = run('tools/lang-check/lang-check.mjs', '--json', '--gate-detection', f);
    if (lang !== want || r.status !== 0) { ok = r.status === 2 && lang === want && ok ? null : false; notes.push(`${f}: declared ${lang}, exit ${r.status}`); }
  }
  say(2, ok, notes.join('; ') || 'all eight pass the gated check' );
}
{
  const bad = [], slug = h => h.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
  for (const f of all) for (const [, href] of body(f).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/i.test(href)) continue;
    const [p, id] = href.split('#'), target = p || f;
    if (!existsSync(join(dir, target))) bad.push(`${f} -> ${href}`);
    else if (id && ![...body(target).matchAll(/^#+ (.+?)\s*$/gm)].some(m => slug(m[1]) === id)) bad.push(`${f} -> ${href}`);
  }
  const cites = [...(body('sourcebook.md').split(/^## Encoding\s*$/m)[1] ?? '').matchAll(/\(#note-\d\)/g)].length;
  say(3, !bad.length && cites > 0, bad.length ? `broken: ${bad.join(', ')}` : `no broken link, ${cites} evidence references`);
}
{
  const words = f => body(f).split(/\s+/).filter(Boolean).length, p = words('play.md'), t = all.reduce((n, f) => n + words(f), 0);
  say(4, p > 0 && p <= 650 && t <= 2500, `play ${p}, all ${t}`);
}
console.log(JSON.stringify(out, null, 1));
