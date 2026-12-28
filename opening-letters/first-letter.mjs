#!/usr/bin/env node
// Writes the first letter of an Opening: the body of its pull request, in the form of #572. Reads the clone only. It never pushes and calls no model.
//   node first-letter.mjs <clone of KHAI-PLAYS> <playwright|director|grimm|andersen|all> <folder for the letters>
// Fetch in the clone first. Before the Sync the head, the base and the checks stay open as <…>. After it, run it again: only the checks are left to fill in.
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS';
const lens = (name, title, issue, record, closing, teller, use) => ({
  title: `OPEN: the ${title} lens (#${issue})`, item: `${title} lens Opening`, rehearsal: `patterns/${name}`, unit: `patterns/${name}`,
  registration: `delivery/commissions/patterns-${name}.json`, approved: record, closing,
  line: `the lens and its test record (Not established), opened as your artistic decision`,
  main: ['play.md', `position/${teller}.md`, 'process/telling.md', `pitch/${name}.md`, 'sourcebook.md', 'rehearsals/evaluation-1/findings.md', 'rehearsals/evaluation-1/SHA256SUMS-results'],
  text: files => `**With your approval any Play may tell in this way. ${use}**

You decided on 28 December to open both lenses as an artistic decision, apart from their tests: [*"'Yes' to artistic Opening of both Grimm and Andersen lenses independently of technical qualification verdicts."*](${repo}/issues/473#issuecomment-8144856306) This is one of the two.

**What the test says:** *Not established*. It ended at the first check of its reader, before any scene was made. So it says nothing for or against the lens, and this Opening doesn't change that record.

**What lands,** ${files.length} files: the five files of the lens, its briefs and authorization, the record of the test, and the mark that the registration is used up. The lens is as you approved it in ${record.link}, and nothing in it has changed since.`,
  close: `For the Owner, a way of telling that waits for its first story.`,
});
const letters = {
  playwright: {
    title: 'OPEN: the Playwright Skill composes forces, not outcomes (#553)', item: 'Playwright Skill Opening', rehearsal: 'opera/khai-playwright-forces',
    unit: 'playmaking/opera/skills/khai-playwright', registration: 'delivery/commissions/khai-playwright-forces.json',
    approved: { head: '96c82d9775d3d46f1ab523deb1cb866a49be32a8', link: `[#558](${repo}/pull/558)` }, closing: 564, line: 'eight files as you approved them in #558, unchanged since',
    text: files => `**With your approval every Playwright works with this wording from here on.** It says: *"Compose conditions and forces rather than outcomes."* Personas have *"feelings and agency of their own"*, and nobody lists the endings.

**What lands,** ${files.length} files: eight of the Skill, as you approved them in [#558](${repo}/pull/558), and the mark that the registration is used up.

- **Voice:** each file sounds like its own subject and is written from within.
- **Sourcebook:** the artistic files embody their choices, and the Sourcebook explains them. *"Evidence informs artistic choices without delimiting invention."*
- **Owner in a Persona:** the ties of the person, in the person's own voice. Who owns the file stands in its front matter.
- **Handing over:** the author checks each file against its template and reads it for its voice.

**What waits for it:** the Princess Plays and the Playhouses. Their authorizations name these files by hash, so they are made after this Opening. Finished work and the records of tests stay as they are.

**What nobody knows yet:** no model has written with this wording. The first Princess Play will be the first look.`,
    close: 'For the Owner, a Skill that leaves the ending to the people on the stage.',
  },
  director: {
    title: 'OPEN: the Director protects what pulls at a Persona (#553)', item: 'Director Skill Opening', rehearsal: 'opera/khai-director-forces',
    unit: 'playmaking/opera/skills/khai-director', registration: 'delivery/commissions/khai-director-forces.json',
    approved: { head: 'f6af35a5d8582333ebdf8897ee71b92ad0f13488', link: `[#561](${repo}/pull/561)` }, closing: 571, line: 'three files as you approved them in #561, unchanged since',
    text: files => `**With your approval every Director protects what pulls at a Persona and doesn't decide how it ends.** The new sentence for the Agent says it best: *"Leave the Persona their response; do not require consent, sympathy, forgiveness or a change of feeling merely to advance the Production."*

**What lands,** ${files.length} files: three of the Skill, as you approved them in [#561](${repo}/pull/561), and the mark that the registration is used up.

- **Promptbook:** no instruction works against a Shadow, a Tension or a Drive, or asks for one on cue. If a fact and a force collide, the question goes back to the Human.
- **Handing over:** the Director compares each Promptbook with its template. No automatic check reads Promptbooks yet, so this is done by hand.

**What isn't in it:** the wording that makes the Promptbook the one source of who gets what. It came after this work was closed and would be a commission of its own.

**What nobody knows yet:** no model has directed with this wording.`,
    close: 'For the Owner, a Director who keeps the pull and lets the Persona answer it.',
  },
  grimm: lens('grimm', 'Grimm', 411, { head: 'c0728f59d1c5893b0064300059f101bf488b8bb6', link: `[#562](${repo}/pull/562)` }, 568, 'teller',
    'The Grimm Play is the first to wait for it.'),
  andersen: lens('andersen', 'Andersen', 412, { head: 'ba4a4b1a697733e09cfe260082f6165603bfed8a', link: `[#563](${repo}/pull/563)` }, 569, 'narrator',
    'The Andersen Play is the first to wait for it.'),
};

export function firstLetter(clone, name) {
  const run = args => spawnSync('git', args, { cwd: clone, encoding: 'utf8', windowsHide: true });
  const git = args => execFileSync('git', args, { cwd: clone, encoding: 'utf8', maxBuffer: 1 << 28, windowsHide: true }).trim();
  const it = letters[name];
  const stop = text => { throw new Error(`${name}: ${text}`); };
  const main = git(['rev-parse', 'origin/repertoire']);
  const tip = git(['rev-parse', `origin/rehearsal/${it.rehearsal}`]);
  if (JSON.parse(git(['show', `${tip}:${it.registration}`])).spent !== true) stop('the Closing comes first');
  const synced = run(['merge-base', '--is-ancestor', main, tip]).status === 0;
  const files = git(['diff', '--name-only', git(['merge-base', main, tip]), tip]).split('\n').filter(Boolean);
  const strange = files.filter(path => !path.startsWith(`${it.unit}/`) && path !== it.registration);
  if (strange.length) stop(`files outside the unit: ${strange.join(', ')}`);
  if (run(['cat-file', '-e', `${it.approved.head}^{commit}`]).status) stop(`fetch the approved commit first: git fetch origin ${it.approved.head}`);
  if (run(['diff', '--quiet', it.approved.head, tip, '--', it.unit]).status) stop(`the unit isn't as it was approved at ${it.approved.head}`);
  const shown = it.main ? it.main.map(path => `${it.unit}/${path}`) : files.filter(path => path !== it.registration);
  const hash = path => createHash('sha256').update(execFileSync('git', ['cat-file', 'blob', `${tip}:${path}`], { cwd: clone, maxBuffer: 1 << 28, windowsHide: true })).digest('hex');
  const body = `Position: Impresario, ${it.item} proposed | ${it.line} | for the Owner: approve, or say what is missing

${it.text(files)}

It opens the text only. Sessions, Performances and Publications are questions of their own.

<details><summary>Packing list</summary>

- **Head:** \`${synced ? tip : '<full SHA after the Sync>'}\`, on \`repertoire\` at \`${synced ? main : '<full SHA>'}\`
- **Approved:** the content in ${it.approved.link} at \`${it.approved.head}\`, compared with this head: no difference. The Closing in [#${it.closing}](${repo}/pull/${it.closing})
- **Checks:** <route check, tests with counts, tool and version, operating system>

| File | SHA-256 |
|---|---|
${shown.map(path => `| \`${path.slice(it.unit.length + 1)}\` | \`${hash(path)}\` |`).join('\n')}
${shown.length < files.length - 1 ? `\nThe other ${files.length - 1 - shown.length} files are briefs, the authorization and the rest of the test record, which \`SHA256SUMS-results\` and its two companions list.\n` : ''}
</details>

${it.close}

The Impresario`;
  return { title: it.title, body, synced, files };
}

// The real paths are compared, because Windows may write the same drive as c: and as C:.
if (process.argv[1] && realpathSync.native(process.argv[1]) === realpathSync.native(fileURLToPath(import.meta.url))) {
  const [, , clone, which, out] = process.argv;
  if (!out || !(which === 'all' || Object.hasOwn(letters, which))) {
    console.error(`usage: first-letter.mjs <clone> <${Object.keys(letters).join('|')}|all> <folder for the letters>`);
    process.exit(2);
  }
  mkdirSync(out, { recursive: true });
  for (const name of which === 'all' ? Object.keys(letters) : [which]) {
    const letter = firstLetter(clone, name);
    writeFileSync(join(out, `${name}.md`), `${letter.title}\n\n${letter.body}\n`);
    console.log(`${name}: ${letter.files.length} files, ${letter.synced ? 'ready but for the checks' : 'waits for its Sync'}`);
  }
}
