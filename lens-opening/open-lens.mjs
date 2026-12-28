#!/usr/bin/env node
// Prepares the next step on the way of a tested lens to its Opening. It works in the clone only: it never pushes, opens or merges anything, and calls no model.
//   node lens-opening/open-lens.mjs <grimm|andersen> <clone> [<folder for the pull request text>] [--decision <link>]
// --decision: only if the test didn't end with "Value shown in this test". The link leads to the Owner's comment that says the lens may still open.
// Fetch in the clone first. It looks where the lens stands and prepares one step: Closing, Sync or Opening. Run it again after each merge.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const LENSES = { grimm: { title: 'Grimm', brief: 411, play: 'grimm-play' }, andersen: { title: 'Andersen', brief: 412, play: 'andersen-play' } };
const args = process.argv.slice(2);
const at = args.indexOf('--decision');
const decision = at < 0 ? null : args.splice(at, 2)[1] ?? '';
const [name, clone, out = '.'] = args;
if (!Object.hasOwn(LENSES, name ?? '') || !clone) { console.error('usage: open-lens.mjs <grimm|andersen> <clone> [<folder>] [--decision <link>]'); process.exit(2); }
const lens = LENSES[name];
const stop = text => { console.error(`STOP: ${text}`); process.exit(1); };
const run = (args, cwd = clone) => spawnSync('git', ['-C', cwd, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const git = (args, cwd) => { const done = run(args, cwd); if (done.status) stop(`git ${args.join(' ')}: ${(done.stderr || done.stdout).trim()}`); return done.stdout.trim(); };

const unit = `patterns/${name}`;
const rehearsal = `rehearsal/patterns/${name}`;
const registration = `delivery/commissions/patterns-${name}.json`;
const evaluation = `${unit}/rehearsals/evaluation-1`;
const main = git(['rev-parse', 'refs/remotes/origin/repertoire']);
const show = (commit, path) => { const done = run(['show', `${commit}:${path}`]); return done.status ? null : done.stdout; };
if (JSON.parse(show(main, registration)).spent === true) { console.log(`The ${lens.title} lens has opened. Next: a Sync of rehearsal/plays/${lens.play}, then writing-sessions/prepare-authorization.mjs.`); process.exit(0); }
const tip = git(['rev-parse', `refs/remotes/origin/${rehearsal}`]);

for (const file of ['findings.md', 'protocol.md', 'SHA256SUMS-results']) if (!show(tip, `${evaluation}/${file}`)) stop(`the test comes first: ${evaluation}/${file} isn't on ${rehearsal}`);
const playText = show(tip, `${unit}/play.md`);
const bookText = show(tip, `${unit}/sourcebook.md`);
const missing = [
  [playText.includes(`\nowner: ${unit}/play.md\n`), 'the owner line in play.md'],
  [bookText.includes('S. 441–443') && !bookText.includes('433–435'), 'the right pages of Die Erbsenprobe in the Sourcebook'],
  [bookText.includes('(rehearsals/evaluation-1/findings.md)'), 'the link to the findings in the Sourcebook'],
  [!playText.includes('Andersen House'), '"Andersen Playhouse" in play.md'],
].filter(([good]) => !good).map(([, text]) => text);
if (missing.length) stop(`lens-opening/${name}.patch isn't cast as a whole. Missing: ${missing.join('; ')}`);
const verdict = show(tip, `${evaluation}/findings.md`).split('\n').find(line => line.startsWith('**Result under the plan'));
if (!verdict) stop('findings.md names no result');
if (!/^\*\*Result under the plan of #473: Value shown in this test\.\*\*/.test(verdict) && !/^https:\/\/github\.com\/Kai-Hacks-AI\/KHAI-PLAYS\/(issues|pull)\/\d+#\S+$/i.test(decision ?? '')) stop(`the test didn't show a value, so the Owner decides before the Closing whether this lens opens. Then add --decision <link to that comment>.\n${verdict}`);
const outside = git(['diff', '--name-only', `${git(['merge-base', main, tip])}`, tip]).split('\n').filter(path => !path.startsWith(`${unit}/`) && path !== registration);
if (outside.length) stop(`the Rehearsal changes files outside the lens: ${outside.join(', ')}`);

const say = (step, head, base, title, body) => {
  writeFileSync(join(out, `pr-${name}-${step}.md`), `${title}\n\n${body}\n`);
  console.log(`NEXT: ${title}\n${head} → ${base}\ntext: ${join(out, `pr-${name}-${step}.md`)}`);
};
const branch = (ref, make) => {
  if (!run(['rev-parse', '--verify', '--quiet', `refs/heads/${ref}`]).status) stop(`${ref} exists in the clone already. Remove it if it's an old try`);
  const room = mkdtempSync(join(tmpdir(), 'lens-'));
  git(['worktree', 'add', '-q', '--detach', room, tip]);
  let made;
  try { make(room); made = git(['rev-parse', 'HEAD'], room); } finally { run(['worktree', 'remove', '--force', room]); rmSync(room, { recursive: true, force: true }); }
  git(['branch', ref, made]);
  console.log(`made ${ref} at ${made}. Push it yourself.`);
};

const before = show(tip, registration);
const synced = run(['merge-base', '--is-ancestor', main, tip]).status === 0;
if (JSON.parse(before).spent !== true) {
  const head = `workshop/patterns/${name}/close`;
  branch(head, room => {
    const at = before.lastIndexOf('}');
    writeFileSync(join(room, registration), `${before.slice(0, at)},"spent":true${before.slice(at)}`);
    git(['-c', 'core.autocrlf=false', 'commit', '-qam', `CLOSE: patterns/${name} (#${lens.brief})`], room);
  });
  say('close', head, rehearsal, `CLOSE: the ${lens.title} lens, patterns/${name} (#${lens.brief})`, `**Closing Casting** of the ${lens.title} lens. It adds only \`,"spent":true\` to \`${registration}\`. After it the Rehearsal takes nothing but a Sync, so the text and its test record stand as they are at \`${tip.slice(0, 7)}\`.${/: Not established\./.test(verdict) ? ` The test ended as *Not established*. The Owner opens the lens by a separate [artistic decision](${decision}).` : ''}

**It isn't the Opening.** That comes to the Owner on its own, after a Sync.`);
} else if (!synced) {
  const head = `workshop/patterns/${name}/sync-${main.slice(0, 7)}`;
  branch(head, room => git(['merge', '-q', '--no-ff', '-m', `SYNC: patterns/${name} with repertoire ${main.slice(0, 7)}`, main], room));
  say('sync', head, rehearsal, `SYNC: patterns/${name} with repertoire ${main.slice(0, 7)}`, `**Sync** of the closed Rehearsal with \`repertoire\` at \`${main.slice(0, 7)}\`. It changes no file of the lens. **Land it with a merge commit,** and let someone merge it who doesn't approve the Opening.`);
} else {
  const files = git(['diff', '--name-only', main, tip]).split('\n');
  say('open', rehearsal, 'repertoire', `OPEN: the ${lens.title} lens (#${lens.brief})`, `**The ${lens.title} lens opens in \`repertoire\`.** Any Play may then use it, and the ${lens.title} Play is the first to wait for it.

${verdict}
The whole record is in [\`findings.md\`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/${tip}/${evaluation}/findings.md). ${/: Not established\./.test(verdict) ? 'The test ended at the check of its reader, before any scene was made. It therefore establishes no effect of the lens in a scene; the test record stands as it is.' : 'Every condition was played once.'}${decision ? `\n\n**Why the lens opens:** the Owner's [artistic decision](${decision}) makes this way of telling available to the repertoire. Its artistic use remains open to the work that follows; this is not a finding of the test.` : ''}

**What lands,** ${files.length} files:
- the five files of the lens,
- the briefs and the authorization under \`commissions/\`,
- the record of the test under \`rehearsals/evaluation-1/\`,
- the mark that the registration is used up.

**Changed since the test:** what [\`${name}.patch\`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/claude/project-thread-rvkaru/lens-opening) holds, and nothing that tells a performer how to tell.

**Your approval opens the lens.** It authorizes no session, no Performance and no Publication.`);
  console.log('Before you raise it: no other Opening may be open, and the last Sync was merged by someone who will not approve this.');
}
