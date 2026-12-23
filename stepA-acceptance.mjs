#!/usr/bin/env node
// Preview Panel: black-box acceptance harness for step A (issue #270).
//   node stepA-acceptance.mjs <path to delivery/check.mjs> [--verbose] [--only=C1,E15]
// Written from delivery/plan-collection-routes.md at 38b8980, the #265 case tables and the referee's rulings on #270. No step-A code was read.
//
// How it runs the checker: as delivery.yml does. check.mjs and units.json from the default branch's tip go into a fresh folder,
// the current folder is the repository, GITHUB_EVENT_PATH holds a pull_request event and GITHUB_SHA is the test merge.
// Everything lives in throwaway folders under the system temp dir. No network, no working tree, nothing outside is written.
//
// How a case is judged:
//   pass verdict     exit 0 and "Delivery route passed"
//   refused verdict  exit 1 and "Delivery route refused", and the text matches the PLAN's reason (key words, `why`), and its
//                    CONTROL passes: a sibling case that differs only in the property under test. A checker that refuses
//                    everything, or refuses for an unrelated reason, therefore fails the refusal cases too.
//   AMBIGUOUS        the PLAN does not fix the verdict. The case runs and prints what happened, and is not scored.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2), checker = args.find(a => !a.startsWith('--'));
if (!checker || !existsSync(checker)) { console.error('Usage: node stepA-acceptance.mjs <path to delivery/check.mjs> [--verbose] [--only=C1,E15]'); process.exit(2); }
const verbose = args.includes('--verbose'), only = args.find(a => a.startsWith('--only='))?.slice(7).split(',');
const checkerText = readFileSync(resolve(checker), 'utf8');

// ---------------------------------------------------------------- repository
const root = mkdtempSync(join(tmpdir(), 'stepA-')), store = join(root, 'store');
process.on('exit', () => rmSync(root, { recursive: true, force: true }));
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' };
for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GITHUB_EVENT_PATH', 'GITHUB_SHA']) delete env[k];
for (const k of ['AUTHOR', 'COMMITTER']) Object.assign(env, { [`GIT_${k}_NAME`]: 'probe', [`GIT_${k}_EMAIL`]: 'probe@example.invalid', [`GIT_${k}_DATE`]: '2026-01-01T00:00:00Z' });
mkdirSync(store);
const git = (a, input) => execFileSync('git', a, { cwd: store, env, input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
git(['init', '-q']);
// If the checker sits in a real clone, its objects are made readable, so that a checker which reads commit 3259c1b can find it.
let realObjects = null;
try { realObjects = join(resolve(dirname(resolve(checker)), execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: dirname(resolve(checker)), env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()), 'objects'); } catch { /* not in a clone */ }

const blobs = new Map(), blob = text => { const key = Buffer.isBuffer(text) ? text.toString('hex') : `s${text}`; if (!blobs.has(key)) blobs.set(key, git(['hash-object', '-w', '--stdin'], text)); return blobs.get(key); };
let serial = 0;
function commit(tree, ...parents) { // tree: { path: text | Buffer | { mode, text | oid } }, null = absent
  git(['read-tree', '--empty']);
  git(['update-index', '-z', '--index-info'], Object.entries(tree).filter(([, c]) => c !== null).map(([path, c]) => {
    const entry = typeof c === 'string' || Buffer.isBuffer(c) ? { text: c } : c;
    return `${entry.mode ?? '100644'} ${entry.oid ?? blob(entry.text)}\t${path}\0`;
  }).join(''));
  const sha = git(['commit-tree', git(['write-tree']), ...parents.flatMap(p => ['-p', p.sha]), '-m', `c${++serial}`]);
  return { sha, tree };
}
const on = (base, change = {}, ...more) => commit({ ...base.tree, ...change }, base, ...more); // a commit on top of base
const mergeOf = (base, head) => { // the test merge GitHub would offer
  const tree = execFileSync('git', ['merge-tree', '--write-tree', base.sha, head.sha], { cwd: store, env, encoding: 'utf8' }).trim().split('\n')[0];
  return { sha: git(['commit-tree', tree, '-p', base.sha, '-p', head.sha, '-m', 'merge']) };
};

// ---------------------------------------------------------------- registries and registrations
const flat = { patterns: 1, plays: 1, houses: 1, productions: 1, performances: 2, publications: 2 };
const evidence = ['playmaking/evidence/**', 'plays/*/rehearsals/**', 'plays/the-last-tolt/performances/**', 'playmaking/opera/evaluation/**', 'playmaking/opera/rehearsals/**'];
const frozen3 = ['material', 'foundations', 'architecture'].map(f => `playmaking/opera/${f}/**`);
const json = value => `${JSON.stringify(value, null, 2)}\n`;
const groups4 = { skills: 1, foundations: 1, evidence: 1, architecture: 0 }, opera = { skills: 1, shared: 1, company: 0, evaluation: 1 };
const registry = (playmaking, patterns) => json({ collections: { ...flat, playmaking }, historicalEvidence: patterns });
const TODAY = registry(groups4, evidence), STEP_B = registry({ opera }, [...evidence, ...frozen3]);

const file = name => `delivery/commissions/${name}.json`;
const reg = (rehearsal, unit, issue, extra = {}) => json({ rehearsal, unit, issue, ...extra });
const mark = (text, key, value = 'true') => text.replace(/\n\}\n$/, `,\n  "${key}": ${value}\n}\n`); // one key added, every other byte kept
const A = { name: 'amber-bell', rehearsal: 'rehearsal/north/first', unit: 'plays/alpha', issue: 4711 };
const B = { name: 'blue-door', rehearsal: 'rehearsal/north/second', unit: 'plays/beta', issue: 4712 };
const text = c => reg(c.rehearsal, c.unit, c.issue), aText = text(A), bText = text(B), aFile = file(A.name), bFile = file(B.name);

// ---------------------------------------------------------------- the common world
const O = 'playmaking/opera/', f = 'plays/alpha/f.md', work = 'plays/alpha/work.md', keep = 'plays/alpha/keep.md', gone = 'plays/alpha/gone.md', same = 'plays/alpha/same.md', beta = 'plays/beta/f.md', pat = 'patterns/pool/f.md';
const files = {
  'README.md': '1\n', 'delivery/check.mjs': checkerText, 'delivery/units.json': TODAY, 'delivery/x.md': '1\n',
  [f]: 'base\n', [keep]: 'keep\n', [gone]: 'gone\n', [same]: 'same\n', [beta]: 'base\n', [pat]: 'base\n',
  [`${O}skills/khai-x/SKILL.md`]: '1\n', [`${O}material/commons/play.md`]: '1\n', [`${O}foundations/f.md`]: '1\n', [`${O}architecture/a.md`]: '1\n',
  [`${O}evaluation/playwright-frog-king/r.md`]: '1\n', [`${O}evaluation/scientific-provenance/r.md`]: '1\n', [`${O}evaluation/10-intent/playwright.md`]: '1\n', [`${O}rehearsals/persona/r.md`]: '1\n',
};
const start = commit(files);                              // before any registration
const tip = on(start, { [aFile]: aText });                // main: commission A is live
const R0 = tip;                                           // a Rehearsal just established at the tip
const R = on(R0, { [work]: 'work\n', [f]: 'rehearsed\n' });  // ... with approved work
const spentA = mark(aText, 'spent'), withdrawnA = mark(aText, 'withdrawn');
const RC = on(R, { [aFile]: spentA });                    // ... and closed
const tipB = on(tip, { 'delivery/units.json': STEP_B });  // the default branch after step B

// ---------------------------------------------------------------- cases
const cases = [], probes = new Map();
const W = 'workshop/north/first/topic', CLOSE = 'workshop/north/first/close', H = 'hotfix/north/fix', sync = c => `workshop/north/first/sync-${c.sha.slice(0, 7)}`;
// add(label, expected, what, pr, { why, control, prints, route, note })   label = case id + optional letter
function add(label, expected, what, pr, more = {}) {
  if (probes.has(label)) throw new Error(`duplicate ${label}`);
  const probe = { label, id: label.match(/^[A-Z]+\d+/)[0], expected, what, pr, ...more }; probes.set(label, probe); cases.push(probe);
}
const cast = (base, change, o = {}) => ({ from: W, to: A.rehearsal, base, head: on(base, change), tip, ...o });
const open = (rehearsal, o = {}) => ({ from: A.rehearsal, to: 'main', base: o.tip ?? tip, head: rehearsal, tip, ...o });
const record = (name, change, o = {}) => { const t = o.tip ?? tip; return { from: `commission/${name}`, to: 'main', base: t, head: on(t, change), tip: t, ...o }; };
const syncTo = (base, incoming, result, o = {}) => { const head = commit(result, base, incoming); return { from: sync(incoming), to: A.rehearsal, base, head, merge: result, tip: incoming, ...o }; };
const FORK = { fork: true };

// Reasons. The PLAN fixes no wording for refusals, so each case matches key words of the reason it gives.
const scope = /unit|scope|outside|belong/i, unreg = /regist/i, live = /spent|withdrawn|\blive\b|closed|consumed/i, fork = /fork|same[- ]repository|this repository/i,
  form = /segment|slug|branch name|branch form|not a valid|must be|form/i, unitWhy = /unit/i, closed = /closed|spent|closing/i, alone = /alone|only|exactly|one (path|file|registration)|other|combin|mix|separate/i,
  schema = /key|field|schema|json|type|number|issue|bom|nul|utf|malformed|invalid|not valid|parse|unexpected/i, frozenWhy = /histor|frozen|froze|closed|evidence|not a (registered )?unit|no unit|unit/i,
  preserve = /preserv|protect|evidence|frozen|unchanged/i, tipOnly = /\btip\b|current|latest|newest|default branch|default-branch/i, threeWay = /approved|rehearsal|tip|three-way|drop|revert|keep|closed|closing/i,
  append = /append|mark|immutable|cannot change|never|only|unchanged|spent|withdrawn/i, key = /key|mark|spent|byte|only|exactly/i;

// --- G: registration PRs (§1 Registration, §3.2.1, §3.2.2)
add('G1', 'pass', 'adds one valid registration', record(B.name, { [bFile]: bText }), { prints: B });
add('G2', 'pass', 'registers a unit that has no files yet', record(B.name, { [bFile]: reg(B.rehearsal, 'plays/gamma', 1) }));
add('G3a', 'refuse', 'registration plus a delivery file', record(B.name, { [bFile]: bText, 'delivery/x.md': '2\n' }), { why: alone, control: 'G1' });
add('G3b', 'refuse', 'registration plus a unit file', record(B.name, { [bFile]: bText, [beta]: '2\n' }), { why: alone, control: 'G1' });
for (const [l, t] of [['a', reg(A.rehearsal, 'plays/beta', A.issue)], ['b', reg('rehearsal/north/third', A.unit, A.issue)], ['c', reg(A.rehearsal, A.unit, 9)]]) add(`G4${l}`, 'refuse', `edits a live registration's ${{ a: 'unit', b: 'rehearsal', c: 'issue' }[l]}`, record(A.name, { [aFile]: t }), { why: append, control: 'G1' });
add('G5a', 'refuse', 'deletes a registration', record(A.name, { [aFile]: null }), { why: /delet|remov|append|never|only|must/i, control: 'G1' });
add('G5b', 'refuse', 'renames a registration', record('amber-two', { [aFile]: null, [file('amber-two')]: aText }), { why: /delet|remov|renam|append|never|only|one|must/i, control: 'G1' });
const badUnit = (l, what, unit, why = unitWhy, o) => add(l, 'refuse', what, record(B.name, { [bFile]: reg(B.rehearsal, unit, B.issue) }, o), { why, control: o ? 'G10' : 'G1' });
badUnit('G6a', 'unit is a list of two', ['plays/alpha', 'plays/beta']); badUnit('G6b', 'unit is two paths in one string', 'plays/alpha,plays/beta');
badUnit('G7a', 'unit is a collection', 'plays'); badUnit('G7b', 'unit is a group of units', 'playmaking/opera/skills', unitWhy, { tip: tipB }); badUnit('G7c', 'unit is a path below a unit', 'plays/alpha/plot');
badUnit('G8', 'unit is an unregistered folder', 'playmaking/gender');
badUnit('G9a', 'unit is a historical study', `${O}evaluation/playwright-frog-king`, frozenWhy, { tip: tipB }); badUnit('G9b', 'unit is a frozen folder', `${O}material/commons`, frozenWhy, { tip: tipB });
add('G10', 'pass', 'registers a new evaluation study', record(B.name, { [bFile]: reg(B.rehearsal, `${O}evaluation/preview-panel-new-study`, B.issue) }, { tip: tipB }));
for (const [l, u] of [['a', 'plays/beta/'], ['b', './plays/beta'], ['c', 'plays/../plays/beta'], ['d', 'Plays/beta'], ['e', 'plays/beta ']]) badUnit(`G11${l}`, `unit is spelled ${JSON.stringify(u)}`, u);
add('G12', 'refuse', 'two registrations in one PR', record(B.name, { [bFile]: bText, [file('calm-sea')]: reg('rehearsal/north/third', 'patterns/pool', 3) }), { why: alone, control: 'G1' });
const naming = (rehearsal, t = bText) => ({ [bFile]: reg(rehearsal, B.unit, B.issue) });
add('G13', 'refuse', 'names a Rehearsal that a live registration has', record(B.name, naming(A.rehearsal)), { why: /already|unique|reus|another|names|taken|used/i, control: 'G1' });
const tipSpent = on(tip, { [aFile]: spentA, [work]: 'work\n' }), tipWithdrawn = on(tip, { [aFile]: withdrawnA });
add('G14', 'refuse', 'names a spent Rehearsal', record(B.name, naming(A.rehearsal), { tip: tipSpent }), { why: /already|unique|reus|another|names|taken|used|spent/i, control: 'G1' });
const badName = (l, r, what = `rehearsal is ${JSON.stringify(r)}`) => add(l, 'refuse', what, record(B.name, naming(r)), { why: /rehearsal/i, control: 'G1' });
badName('G15a', 'rehearsal/North/second'); badName('G15b', 'rehearsal/north/caf\u00e9', 'rehearsal has a composed é'); badName('G15c', 'rehearsal/north/cafe\u0301', 'rehearsal has a decomposed é');
// G16: a name that collides by case is never a slug, so the slug rule is the one that must refuse it, on whichever branch carries it.
add('G16a', 'refuse', 'commission/Amber-Bell adds Amber-Bell.json beside amber-bell.json', record('Amber-Bell', { [file('Amber-Bell')]: bText }), { why: /slug|case|collision|lowercase/i, control: 'G1' });
add('G16b', 'refuse', 'the same on commission/amber-bell', record(A.name, { [file('Amber-Bell')]: bText }), { why: /slug|case|collision|lowercase|only|alone/i, control: 'G1' });
add('G16c', 'refuse', 'a valid file name in delivery/Commissions/', record(B.name, { [`delivery/Commissions/${B.name}.json`]: bText }), { why: /case|collision|only|alone|not a registration/i, control: 'G1' });
badName('G17', 'rehearsal/north', 'rehearsal is the parent of an existing one (rehearsal/north)');
badName('G18a', 'workshop/north/second'); badName('G18b', 'main'); badName('G18c', 'refs/heads/rehearsal/north/second'); badName('G18d', 'rehearsal/north/*');
const branchAt = c => ({ refs: { [B.rehearsal]: c } });
add('G19a', 'refuse', 'the named branch exists with its own commits', record(B.name, { [bFile]: bText }, branchAt(on(tip, { [beta]: 'seeded\n' }))), { why: /exist|tip|branch/i, control: 'G19c' });
add('G19b', 'refuse', 'the named branch exists behind the tip', record(B.name, { [bFile]: bText }, branchAt(start)), { why: /exist|tip|branch/i, control: 'G19c' });
add('G19c', 'pass', 'the named branch exists and equals the tip', record(B.name, { [bFile]: bText }, branchAt(tip)));
const badFile = (l, what, content, why = schema) => add(l, 'refuse', what, record(B.name, { [bFile]: content }), { why, control: 'G1' });
badFile('G20', 'a key appears twice', bText.replace('"unit": "plays/beta"', '"unit": "plays/alpha",\n  "unit": "plays/beta"'), /key|twice|duplicate|repeat|more than once|schema|canonical/i);
badFile('G21a', 'issue is missing', json({ rehearsal: B.rehearsal, unit: B.unit })); badFile('G21b', 'an unknown key', reg(B.rehearsal, B.unit, B.issue, { note: 'x' })); badFile('G21c', 'issue is a string', reg(B.rehearsal, B.unit, '4712'));
badFile('G21d', 'byte order mark', `\ufeff${bText}`); badFile('G21e', 'NUL byte', Buffer.from(bText.replace('beta', 'be\0ta'))); badFile('G21f', 'not JSON', '{ rehearsal: north }\n'); badFile('G21g', 'a JSON list', json([text(B)]));
const kind = /regular|symlink|symbolic|gitlink|submodule|mode|blob|executable/i;
badFile('G22a', 'a symlink', { mode: '120000', text: 'amber-bell.json' }, kind); badFile('G22b', 'a gitlink', { mode: '160000', oid: start.sha }, kind); badFile('G22c', 'an executable file', { mode: '100755', text: bText }, kind);
add('G23', 'refuse', 'from a fork', record(B.name, { [bFile]: bText }, FORK), { why: fork, control: 'G1' });

// --- C: Casting (§3.2.3, §3.2.5, §3.2.6)
add('C1', 'pass', 'in scope', cast(R0, { [work]: '1\n' }), { prints: A, route: /Casting/ });
add('C2', 'pass', 'the branch name mentions another folder', cast(R0, { [work]: '1\n' }, { from: 'workshop/plays/beta/topic' }), { route: /Casting/ });
add('C3', 'refuse', 'changes another unit', cast(R0, { [beta]: '2\n' }), { why: scope, control: 'C1' });
add('C4', 'refuse', 'changes two units', cast(R0, { [work]: '1\n', [beta]: '2\n' }), { why: scope, control: 'C1' });
add('C5a', 'pass', 'first of two Castings', cast(R0, { [work]: '1\n' })); add('C5b', 'pass', 'second of two Castings', cast(R, { 'plays/alpha/more.md': '1\n' }));
const reverted = on(R, { [work]: null, [f]: files[f] });
add('C6', 'refuse', 'emptied Rehearsal, then another unit', cast(reverted, { [beta]: '2\n' }), { why: scope, control: 'C7' });
add('C7', 'pass', 'emptied Rehearsal, then its own unit', cast(reverted, { [work]: '2\n' }));
const ahead = on(tip, { [work]: 'work\n', [f]: 'rehearsed\n', [pat]: 'moved\n' });
add('C8a', 'refuse', 'the tip already holds the work; another unit', cast(R, { [beta]: '2\n' }, { tip: ahead }), { why: scope, control: 'C8b' });
add('C8b', 'pass', 'the tip has moved on; still its own unit', cast(R, { 'plays/alpha/more.md': '1\n' }, { tip: ahead }));
add('C9', 'refuse', 'no registration names the Rehearsal', cast(R0, { [work]: '1\n' }, { to: 'rehearsal/north/other' }), { why: unreg, control: 'C1' });
add('C10', 'refuse', 'the registration is only in the candidate', cast(R0, { [beta]: '2\n', [bFile]: bText }, { to: B.rehearsal }), { why: unreg, control: 'C1' });
add('C11', 'refuse', 'the registration is only on the Rehearsal', cast(on(R0, { [bFile]: bText }), { [beta]: '2\n' }, { to: B.rehearsal }), { why: unreg, control: 'C1' });
add('C12', 'refuse', 'the Rehearsal holds an altered copy that allows it', cast(on(R0, { [aFile]: reg(A.rehearsal, 'plays/beta', A.issue) }), { [beta]: '2\n' }), { why: scope, control: 'C1' });
add('C13a', 'refuse', 'also edits its own registration', cast(R0, { [work]: '1\n', [aFile]: reg(A.rehearsal, A.unit, 9) }), { why: /unit|scope|outside|regist|alone|only/i, control: 'C1' });
add('C13b', 'refuse', 'also deletes its own registration', cast(R0, { [work]: '1\n', [aFile]: null }), { why: /unit|scope|outside|regist|alone|only/i, control: 'C1' });
add('C14', 'refuse', 'spent registration, Rehearsal recreated', cast(tipSpent, { 'plays/alpha/more.md': '1\n' }, { tip: tipSpent }), { why: live, control: 'C1' });
add('C15', 'refuse', 'the Rehearsal was created holding another unit\'s change', cast(on(R0, { [pat]: 'seeded\n' }), { [work]: '1\n' }), { why: scope, control: 'C1' });
const old = commit({ ...files, 'delivery/check.mjs': '// before step A\n' }), oldTip = on(old, { 'delivery/check.mjs': checkerText, [aFile]: aText });
add('C16a', 'pass', 'Rehearsal cut before step A, in scope: judged by the tip', cast(old, { [work]: '1\n' }, { tip: oldTip }));
add('C16b', 'refuse', 'Rehearsal cut before step A, out of scope', cast(old, { [beta]: '2\n' }, { tip: oldTip }), { why: scope, control: 'C16a' });
add('C17', 'refuse', 'the Rehearsal holds an altered checker', cast(on(R0, { 'delivery/check.mjs': '// altered\n' }), { [work]: '1\n' }), { why: scope, control: 'C1' });
add('C18a', 'refuse', 'target Rehearsal/north/first', cast(R0, { [work]: '1\n' }, { to: 'Rehearsal/north/first' }), { why: /rehearsal|route|regist|form/i, control: 'C1' });
add('C18b', 'refuse', 'target rehearsal/north/First', cast(R0, { [work]: '1\n' }, { to: 'rehearsal/north/First' }), { why: /slug|lowercase|regist|form|valid/i, control: 'C1' });
add('C19', 'pass', 'from a fork, in scope', cast(R0, { [work]: '1\n' }, FORK));
const forkMain = { ...FORK, refs: { '../fork/main': on(start, { [aFile]: reg(A.rehearsal, 'plays/beta', A.issue) }) } };
add('C20a', 'pass', 'the fork\'s main says otherwise; in this repository\'s scope', cast(R0, { [work]: '1\n' }, forkMain));
add('C20b', 'refuse', 'the fork\'s main says otherwise; in the fork\'s scope', cast(R0, { [beta]: '2\n' }, forkMain), { why: scope, control: 'C20a' });
const tipTwo = on(tip, { [bFile]: reg(A.rehearsal, 'plays/alpha', B.issue) });
add('C21', 'refuse', 'two registrations name the Rehearsal', cast(tipTwo, { [work]: '1\n' }, { tip: tipTwo }), { why: /two|both|more than one|several|ambigu|unique|multiple|regist/i, control: 'C1' });
const tipBad = on(tip, { [aFile]: '{ broken\n' });
add('C22a', 'refuse', 'the registration on the tip is malformed', cast(tipBad, { [work]: '1\n' }, { tip: tipBad }), { why: /regist|json|commission|malformed|parse|expected/i, control: 'C1' });
add('C22b', 'refuse', 'the default branch\'s tip cannot be read', cast(R0, { [work]: '1\n' }, { noTip: true }), { why: /default|main|tip|available/i, control: 'C1' });
add('C23a', 'pass', 'the check before the commission is withdrawn', cast(R, { 'plays/alpha/more.md': '1\n' }));
add('C23b', 'refuse', 'the next Casting after withdrawal', cast(R, { 'plays/alpha/more.md': '1\n' }, { tip: tipWithdrawn }), { why: live, control: 'C23a' });
add('C23c', 'refuse', 'the Opening after withdrawal', open(R, { tip: tipWithdrawn }), { why: /withdrawn|\blive\b|mark/i, control: 'O1' });
add('C24', 'refuse', 'moves a file from another unit', cast(R0, { [beta]: null, 'plays/alpha/moved.md': files[beta] }), { why: scope, control: 'C1' });
const sibling = on(tip, { [bFile]: reg(B.rehearsal, A.unit, B.issue) });
add('C25', 'pass', 'a Workshop meant for another commission of the same unit', cast(sibling, { [work]: '1\n' }, { from: 'workshop/north/second/topic', tip: sibling }), { prints: A });

// --- H: Hotfix (§1, §3.2.3)
const hot = (base, change, o) => cast(base, change, { from: H, ...o });
add('H1', 'pass', 'edits an existing file in scope', hot(R0, { [f]: 'fixed\n' }), { route: /Hotfix/ });
add('H2', 'refuse', 'edits another unit', hot(R0, { [beta]: 'fixed\n' }), { why: scope, control: 'H1' });
add('H3', 'refuse', 'no registration', hot(R0, { [f]: 'fixed\n' }, { to: 'rehearsal/north/other' }), { why: unreg, control: 'H1' });
const tipNew = on(tip, { [bFile]: reg(B.rehearsal, 'plays/gamma', B.issue) });
add('H4', 'refuse', 'the unit has no files on the target yet', hot(tipNew, { 'plays/gamma/f.md': '1\n' }, { to: B.rehearsal, tip: tipNew }), { why: /exist|new unit/i, control: 'H1' });
add('H5', 'refuse', 'spent registration', hot(tipSpent, { [f]: 'fixed\n' }, { tip: tipSpent }), { why: live, control: 'H1' });
add('H6', 'refuse', 'directly into the default branch', hot(tip, { [f]: 'fixed\n' }, { to: 'main' }), { why: /rehearsal|opening/i, control: 'H1' });

// --- S: Sync before closing (§1 Sync, §3.2.5, §3.2.6)
const t2 = on(tip, { [pat]: 'moved\n' }), merged = (t, own = {}) => ({ ...t.tree, [work]: 'work\n', [f]: 'rehearsed\n', ...own });
add('S1', 'pass', 'the tip, taken unchanged outside the unit', syncTo(R, t2, merged(t2)), { route: /Sync/ });
const busy = on(tip, { [`${O}skills/khai-x/SKILL.md`]: '2\n', 'delivery/x.md': '2\n', [bFile]: bText });
add('S2', 'pass', 'the tip brings OPERA, delivery and another registration', syncTo(R, busy, merged(busy)));
const clash = on(tip, { [f]: 'tip\n' });
add('S3', 'pass', 'a conflict resolved inside the unit', syncTo(R, clash, merged(clash, { [f]: 'resolved\n' })));
for (const [l, what, own] of [['a', 'another unit', { [beta]: 'x\n' }], ['b', 'OPERA', { [`${O}skills/khai-x/SKILL.md`]: 'x\n' }], ['c', 'its registration', { [aFile]: reg(A.rehearsal, A.unit, 9) }]]) add(`S4${l}`, 'refuse', `differs from the tip in ${what}`, syncTo(R, t2, merged(t2, own)), { why: /outside|unit|unchanged|regist/i, control: 'S1' });
const x1 = on(tip, { [`${O}skills/khai-x/SKILL.md`]: 'abandoned\n' }), x2 = on(x1, { [`${O}skills/khai-x/SKILL.md`]: '1\n', [pat]: 'moved\n' }), m1 = commit(x2.tree, tip, x2);
add('S5', 'refuse', 'an intermediate commit of a merged branch', syncTo(R, x1, merged(x1), { tip: m1 }), { why: tipOnly, control: 'S1' });
const s1 = on(tip, { [`${O}skills/khai-x/SKILL.md`]: '2\n' }), side = on(tip, { [pat]: 'moved\n' }), s2 = commit({ ...s1.tree, [pat]: 'moved\n' }, s1, side), RonS1 = on(s1, { [work]: 'work\n', [f]: 'rehearsed\n' });
add('S6', 'refuse', 'a branch cut before the Rehearsal\'s state', syncTo(RonS1, side, merged(side), { tip: s2 }), { why: tipOnly, control: 'S1' });
const r1 = on(tip, { [pat]: 'half\n' }), r2 = on(r1, { [pat]: 'moved\n' });
add('S7', 'refuse', 'a middle commit of a rebase-merged PR (first-parent line)', syncTo(R, r1, merged(r1), { tip: r2 }), { why: tipOnly, control: 'S1' });
const RonT2 = commit(merged(t2), R, t2);
add('S8', 'refuse', 'the tip is already contained', syncTo(RonT2, t2, merged(t2, { [work]: 'again\n' })), { why: /already|contain|newer/i, control: 'S1' });
add('S9', 'refuse', 'an empty Rehearsal; the Sync changes another unit', syncTo(R0, t2, { ...t2.tree, [beta]: 'x\n' }), { why: /outside|unit|unchanged/i, control: 'S1' });
const n1 = on(start, { [pat]: 'moved\n' }), n2 = on(n1, { [aFile]: aText }), Rold = on(start, { [work]: 'work\n', [f]: 'rehearsed\n' });
add('S10', 'refuse', 'an incoming commit older than the registration, not the tip', syncTo(Rold, n1, merged(n1), { tip: n2 }), { why: tipOnly, control: 'S1' });
add('S11a', 'refuse', 'no registration', syncTo(R, t2, merged(t2), { to: 'rehearsal/north/other' }), { why: unreg, control: 'S1' });
const spentTip = on(tipSpent, { [pat]: 'moved\n' });
add('S11b', 'refuse', 'spent registration', syncTo(tipSpent, spentTip, spentTip.tree), { why: live, control: 'S1' });
const broken = (l, what, parents, o, why = /sync|parent|merge/i) => add(l, 'refuse', what, { from: sync(t2), to: A.rehearsal, base: R, head: commit(merged(t2), ...parents), merge: merged(t2), tip: t2, ...o }, { why, control: 'S1' });
broken('S12a', 'parents swapped', [t2, R]); broken('S12b', 'one parent', [R]); broken('S12c', 'three parents', [R, t2, start]); broken('S12d', 'from a fork', [R, t2], FORK, /fork|same[- ]repository|this repository|sync/i);
broken('S12e', 'the name gives another commit', [R, t2], { from: 'workshop/north/first/sync-0000000' });
add('S13', 'pass', 'also adds new work inside the unit', syncTo(R, t2, merged(t2, { 'plays/alpha/extra.md': '1\n' })));

// --- O: Opening (§3.2.4, §3.2.5)
add('O1', 'pass', 'in scope with the spent mark', open(RC), { prints: A, route: /Opening/ });
add('O2a', 'refuse', 'nothing changed at all', open(on(R0)), { why: /change|empty|work|mark|nothing/i, control: 'O1' });
add('O2b', 'refuse', 'only the spent mark, no work', open(on(R0, { [aFile]: spentA })), { why: /change|empty|work|nothing|unit/i, control: 'O1' });
const evil = change => commit({ ...merged(t2), [aFile]: spentA, ...change }, RC, t2);
add('O3', 'refuse', 'a merge commit smuggles another unit', open(evil({ [beta]: 'evil\n' }), { tip: t2 }), { why: scope, control: 'O1' });
add('O4', 'refuse', 'a merge commit alters its registration beyond the mark', open(evil({ [aFile]: mark(reg(A.rehearsal, 'plays/beta', A.issue), 'spent') }), { tip: t2 }), { why: /mark|key|regist|spent|outside|only/i, control: 'O1' });
const tipSame = on(tip, { [beta]: 'shared\n' });
add('O5', 'pass', 'another unit\'s change that the tip has since received', open(on(RC, { [beta]: 'shared\n' }), { tip: tipSame }));
add('O6', 'pass', 'an abandoned OPERA text in its history, equal in the final merge', open(commit({ ...x1.tree, [work]: 'work\n', [f]: 'rehearsed\n', [aFile]: spentA }, RC, x1), { tip: m1, merge: merged(m1, { [aFile]: spentA }) }));
add('O7a', 'refuse', 'no registration', open(R, { from: 'rehearsal/north/other' }), { why: unreg, control: 'O1' });
add('O7b', 'refuse', 'the registration is only on the Rehearsal', open(on(R0, { [beta]: 'work\n', [bFile]: mark(bText, 'spent') }), { from: B.rehearsal }), { why: unreg, control: 'O1' });
add('O8', 'refuse', 'spent, Rehearsal recreated with new work', open(on(tipSpent, { 'plays/alpha/second.md': '1\n' }), { tip: tipSpent }), { why: live, control: 'O1' });
add('O9', 'refuse', 'from a fork', open(RC, FORK), { why: /fork|same[- ]repository|this repository/i, control: 'O1' });
add('O10', 'refuse', 'from a Workshop', open(RC, { from: W }), { why: /rehearsal|opening|route/i, control: 'O1' });
const V = { name: 'vivid-voice', rehearsal: 'rehearsal/south/voice', unit: 'playmaking/skills/voice', issue: 4713 }, vFile = file(V.name);
const vTip = on(tip, { [vFile]: text(V) }), vDone = on(vTip, { 'playmaking/skills/voice/f.md': '1\n', [vFile]: mark(text(V), 'spent') }), vTipB = on(vTip, { 'delivery/units.json': STEP_B });
add('O11a', 'pass', 'control: before the registry changes', open(vDone, { from: V.rehearsal, tip: vTip }));
add('O11b', 'refuse', 'step B removed the registered unit', open(vDone, { from: V.rehearsal, tip: vTipB }), { why: /unit|registry|withdraw/i, control: 'O11a' });
add('O11c', 'pass', 'and the way out: that registration can be withdrawn', record(V.name, { [vFile]: mark(text(V), 'withdrawn') }, { tip: vTipB }));
const landed = on(tip, { [aFile]: spentA, [work]: 'work\n', [bFile]: reg(B.rehearsal, A.unit, B.issue) });
add('O12', 'pass', 'a second commission of the same unit, up to date', open(on(landed, { 'plays/alpha/two.md': '1\n', [bFile]: mark(reg(B.rehearsal, A.unit, B.issue), 'spent') }), { from: B.rehearsal, tip: landed }), { prints: { ...B, unit: A.unit } });

// --- N: added by the resolutions
const manifest = { rehearsal: B.rehearsal, manifest: 'delivery/relocations/plays/beta/move.json', issue: B.issue };
badFile('N1a', 'both unit and manifest', json({ ...manifest, unit: B.unit }), /manifest|both|either|key|schema/i); badFile('N1b', 'neither unit nor manifest', json({ rehearsal: B.rehearsal, issue: B.issue }), /manifest|neither|either|unit|key|schema/i);
add('N1c', 'refuse', 'a registration that names a manifest', record(B.name, { [bFile]: json(manifest) }), { why: /manifest/i, control: 'G1' });
add('N2a', 'refuse', 'Opening without the mark', open(R), { why: /spent|mark|clos/i, control: 'O1' }); add('N2b', 'refuse', 'Opening with the mark and another outside path', open(on(RC, { [pat]: 'x\n' })), { why: scope, control: 'O1' });
const wTip = on(tipWithdrawn, { [pat]: 'moved\n' });
const gates = (id, first, t, base, later, why) => {
  add(`${id}${first[0]}`, 'refuse', 'Casting', cast(base, { 'plays/alpha/more.md': '1\n' }, { tip: t }), { why, control: 'C1' });
  add(`${id}${first[1]}`, 'refuse', 'Sync', syncTo(base, later, { ...later.tree, [work]: 'work\n', [f]: base.tree[f] }), { why, control: 'S1' });
  add(`${id}${first[2]}`, 'refuse', 'Hotfix', hot(base, { [f]: 'fixed\n' }, { tip: t }), { why, control: 'H1' });
};
gates('N3', 'abc', tipWithdrawn, R, wTip, live);
add('N3d', 'refuse', 'Opening, with both marks in the result', open(commit({ ...merged(tipWithdrawn), [aFile]: mark(withdrawnA, 'spent') }, RC, tipWithdrawn), { tip: tipWithdrawn }), { why: /withdrawn|\blive\b|mark/i, control: 'O1' });
add('N4a', 'refuse', 'adds an unknown key', record(A.name, { [aFile]: mark(aText, 'note') }), { why: append, control: 'W1' }); add('N4b', 'refuse', 'adds both marks at once', record(A.name, { [aFile]: mark(spentA, 'withdrawn') }), { why: append, control: 'W1' });
add('N4c', 'refuse', 'edits a registration through Rigging', record(A.name, { [aFile]: reg(A.rehearsal, 'plays/beta', A.issue) }, { from: 'rigging/fix' }), { why: /regist|commission|append|mark/i, control: 'W1' });
const nameCase = (l, what, pr, control) => add(l, 'refuse', what, pr, { why: form, control });
nameCase('N5a', 'target rehearsal/x', cast(R0, { [work]: '1\n' }, { to: 'rehearsal/x' }), 'C1'); nameCase('N5b', 'target with three segments', cast(R0, { [work]: '1\n' }, { to: 'rehearsal/north/first/extra' }), 'C1');
nameCase('N5c', 'workshop/north/topic', cast(R0, { [work]: '1\n' }, { from: 'workshop/north/topic' }), 'C1'); nameCase('N5d', 'workshop/north/Director/fix', cast(R0, { [work]: '1\n' }, { from: 'workshop/north/Director/fix' }), 'C1');
nameCase('N5e', 'workshop with four segments', cast(R0, { [work]: '1\n' }, { from: 'workshop/plays/alpha/first/topic' }), 'C1'); nameCase('N5f', 'hotfix/fix', hot(R0, { [f]: '2\n' }, { from: 'hotfix/fix' }), 'H1');
nameCase('N5g', 'hotfix with three segments', hot(R0, { [f]: '2\n' }, { from: 'hotfix/north/first/fix' }), 'H1'); nameCase('N5h', 'commission/blue/door', record(B.name, { [bFile]: bText }, { from: 'commission/blue/door' }), 'G1');
const study = `${O}evaluation/preview-panel-later-study`, sTip = on(tipB, { [`${study}/run-1.md`]: '1\n' }), sReg = reg(B.rehearsal, study, B.issue), sLive = on(sTip, { [bFile]: sReg });
add('N6a', 'pass', 'registers a study created after step B again', record(B.name, { [bFile]: sReg }, { tip: sTip }), { note: 'The study has files on the tip and is not one of the 42.' });
add('N6b', 'pass', 'a Casting adds a file to it', cast(sLive, { [`${study}/run-2.md`]: '1\n' }, { to: B.rehearsal, tip: sLive }));
add('N6c', 'refuse', 'a Casting edits its existing file', cast(sLive, { [`${study}/run-1.md`]: '2\n' }, { to: B.rehearsal, tip: sLive }), { why: preserve, control: 'N6b' });
for (const [l, u] of [['a', 'evaluation/playwright-frog-king'], ['b', 'evaluation/scientific-provenance'], ['c', 'rehearsals/persona'], ['d', 'material/commons'], ['e', 'foundations/common'], ['f', 'architecture/plans']]) badUnit(`N7${l}`, `registers ${u}`, O + u, frozenWhy, { tip: tipB });

// --- E: closing and consumption (§3.2.4)
const close = (base, change, o = {}) => cast(base, change, { from: CLOSE, ...o });
add('E1', 'pass', 'the Closing Casting', close(R, { [aFile]: spentA }), { prints: A });
add('E1n', 'pass', 'a Closing Casting whose name is for another Rehearsal', close(R, { [aFile]: spentA }, { from: 'workshop/south/other/close' }), { note: 'Ruling on #270.' });
add('E1t', 'refuse', 'the spent mark in a Casting not named `close`', close(R, { [aFile]: spentA }, { from: W }), { why: /outside|clos|mark|spent/i, control: 'E1' });
add('E2a', 'refuse', 'also changes a unit file', close(R, { [aFile]: spentA, [f]: '2\n' }), { why: alone, control: 'E1' }); add('E2b', 'refuse', 'also changes another path', close(R, { [aFile]: spentA, [pat]: '2\n' }), { why: /alone|only|exactly|one|outside|unit/i, control: 'E1' });
const both = on(tip, { [bFile]: bText }), Rboth = on(both, { [work]: 'work\n' });
add('E3', 'refuse', 'marks another commission', close(Rboth, { [bFile]: mark(bText, 'spent') }, { tip: both }), { why: /regist|own|another|target|outside|unit/i, control: 'E1' });
for (const [l, what, t] of [['a', 'unit', mark(reg(A.rehearsal, 'plays/beta', A.issue), 'spent')], ['b', 'rehearsal', mark(reg('rehearsal/north/third', A.unit, A.issue), 'spent')], ['c', 'issue', mark(reg(A.rehearsal, A.unit, 9), 'spent')], ['d', 'a new key', mark(mark(aText, 'note'), 'spent')], ['e', 'only the layout', `${JSON.stringify(JSON.parse(spentA))}\n`], ['f', 'the mark\'s value', mark(aText, 'spent', 'false')]]) add(`E4${l}`, 'refuse', `the mark, but also changes ${what}`, close(R, { [aFile]: t }), { why: key, control: 'E1' });
add('E5', 'refuse', 'closes a Rehearsal with no work', close(R0, { [aFile]: spentA }), { why: /work|empty|no change|nothing|unit|withdraw/i, control: 'E1' });
add('E6a', 'refuse', 'a Casting after closing', cast(RC, { 'plays/alpha/more.md': '1\n' }), { why: closed, control: 'C5b' }); add('E6b', 'refuse', 'a Hotfix after closing', hot(RC, { [f]: 'fixed\n' }), { why: closed, control: 'H1' });
const after = (t, own = {}) => ({ ...merged(t), [aFile]: spentA, ...own });
add('E6c', 'pass', 'a Sync after closing', syncTo(RC, t2, after(t2))); add('E6d', 'refuse', 'a Sync that alters the mark', syncTo(RC, t2, after(t2, { [aFile]: mark(aText, 'spent', 'false') })), { why: /mark|spent|regist|outside|closed|third|neither/i, control: 'E6c' });
add('E7a', 'refuse', 'Opening without the mark', open(R), { why: /spent|mark|clos/i, control: 'E7b' }); add('E7b', 'pass', 'Opening with the mark and unit changes', open(RC)); add('E7c', 'refuse', 'Opening with the mark and an outside path', open(on(RC, { [beta]: 'x\n' })), { why: scope, control: 'E7b' });
// E8, E11, O13: the tip after each merge method. The Opening's branch RC is merged into main.
const landings = { merge: commit(RC.tree, tip, RC), squash: commit(RC.tree, tip), rebase: on(on(tip, { [work]: 'work\n', [f]: 'rehearsed\n' }), { [aFile]: spentA }) };
let n = 0; for (const [method, t] of Object.entries(landings)) { const l = 'abc'[n++], again = { why: live, control: 'O1' };
  add(`E11${l}`, 'refuse', `after a ${method} merge, a Casting into the old Rehearsal`, cast(RC, { 'plays/alpha/more.md': '1\n' }, { tip: t }), { why: live, control: 'C5b' });
  add(`O13${l}`, 'refuse', `after a ${method} merge, a second Opening`, open(on(t, { 'plays/alpha/second.md': '1\n' }), { tip: t }), again); }
const done = landings.merge, later = on(done, { [pat]: 'moved\n' }); gates('E8', 'abc', done, done, later, live);
add('E8d', 'refuse', 'Opening', open(on(done, { [f]: 'again\n' }), { tip: done }), { why: live, control: 'O1' }); add('E8e', 'refuse', 'a new registration naming it', record(B.name, naming(A.rehearsal), { tip: done }), { why: /already|unique|reus|another|names|taken|used|spent/i, control: 'G1' });
add('E9', 'refuse', 'a registration PR that adds the spent mark', record(A.name, { [aFile]: spentA }), { why: /spent|mark|withdrawn|clos/i, control: 'W1' });
add('E10a', 'refuse', 'a Closing Casting from a fork', close(R, { [aFile]: spentA }, FORK), { why: fork, control: 'E1' });
add('E10b', 'refuse', 'a Closing Casting into a withdrawn commission', close(on(R, { [aFile]: withdrawnA }), { [aFile]: mark(withdrawnA, 'spent') }, { tip: tipWithdrawn }), { why: live, control: 'E1' });
// The three-way rule. B = tip, R = RC, T = the new tip.
const pure = (l, expected, what, t, own, more) => add(l, expected, what, syncTo(more?.rehearsal ?? RC, t, after(t, own)), expected === 'refuse' ? { why: threeWay, control: 'E12a', ...more } : {});
pure('E12a', 'pass', 'unchanged and Rehearsal-only paths', t2);
const tAdd = on(tip, { 'plays/alpha/tip-new.md': '1\n' }), tDel = on(tip, { [gone]: null }), tEdit = on(tip, { [same]: 'tip\n' }), tSame = on(tip, { [f]: 'rehearsed\n', [pat]: 'moved\n' });
pure('E12b', 'pass', 'a tip-only addition', tAdd); pure('E12c', 'pass', 'a tip-only deletion', tDel); pure('E12d', 'pass', 'a tip-only edit', tEdit); pure('E12e', 'pass', 'an identical edit', tSame);
pure('E13a', 'refuse', 'adds a path neither side changed', t2, { 'plays/alpha/extra.md': '1\n' }); pure('E13b', 'refuse', 'removes a path neither side changed', t2, { [keep]: null });
pure('E14a', 'refuse', 'third content on a Rehearsal-only path', t2, { [f]: 'third\n' }); pure('E14b', 'refuse', 'third content on a tip-only path', tEdit, { [same]: 'third\n' });
const needs = { why: /withdraw[\s\S]*regist|regist[\s\S]*withdraw/i }, tClash = on(tip, { [f]: 'tip\n' }), tGone = on(tip, { [f]: null }), tBoth = on(tip, { [work]: 'other\n' }), RCgone = on(on(R, { [f]: null }), { [aFile]: spentA });
pure('E15a', 'refuse', 'divergent edits, Rehearsal\'s kept', tClash, {}, needs); pure('E15b', 'refuse', 'divergent edits, tip\'s taken', tClash, { [f]: 'tip\n' }, needs); pure('E15c', 'refuse', 'divergent edits, new resolution', tClash, { [f]: 'resolved\n' }, needs);
pure('E15d', 'refuse', 'Rehearsal edit against tip deletion', tGone, {}, needs); pure('E15e', 'refuse', 'Rehearsal deletion against tip edit', tClash, { [f]: null }, { ...needs, rehearsal: RCgone }); pure('E15f', 'refuse', 'two different additions', tBoth, {}, needs);
add('E16a', 'pass', 'E13a before closing', syncTo(R, t2, merged(t2, { 'plays/alpha/extra.md': '1\n' }))); add('E16b', 'pass', 'E13b before closing', syncTo(R, t2, merged(t2, { [keep]: null })));
pure('E17a', 'refuse', 'reverts an approved edit', t2, { [f]: files[f] }); pure('E17b', 'refuse', 'drops an approved file', t2, { [work]: null }); pure('E17c', 'refuse', 'reverts the spent mark', t2, { [aFile]: aText });
pure('E18a', 'refuse', 'ignores a tip-only edit in the unit', tEdit, { [same]: files[same] }, { control: 'E12d' }); pure('E18b', 'refuse', 'ignores a tip-only deletion', tDel, { [gone]: files[gone] }, { control: 'E12c' });
pure('E18c', 'refuse', 'ignores a tip-only addition', tAdd, { 'plays/alpha/tip-new.md': null }, { control: 'E12b' }); pure('E18d', 'refuse', 'ignores a tip-only edit outside the unit', t2, { [pat]: files[pat] }, { why: /outside|unit|tip|differ/i, control: 'E12a' });
const tSameAdd = on(tip, { [work]: 'work\n' }); pure('E19', 'pass', 'an identical addition on both sides', tSameAdd);

// --- W: withdrawal (§3.2.4a)
const wd = (l, expected, what, change, o, why, more) => add(l, expected, what, record(A.name, change, o), expected === 'refuse' ? { why, control: 'W1' } : more);
wd('W1', 'pass', 'withdraws a live registration', { [aFile]: withdrawnA }, {}, null, { prints: A });
wd('W2a', 'refuse', 'withdraws a spent registration', { [aFile]: mark(spentA, 'withdrawn') }, { tip: tipSpent }, live); wd('W2b', 'refuse', 'withdraws twice', { [aFile]: mark(withdrawnA, 'withdrawn') }, { tip: tipWithdrawn }, live);
wd('W3a', 'refuse', 'also changes the unit', { [aFile]: mark(reg(A.rehearsal, 'plays/beta', A.issue), 'withdrawn') }, {}, append); wd('W3b', 'refuse', 'also changes the Rehearsal', { [aFile]: mark(reg('rehearsal/north/third', A.unit, A.issue), 'withdrawn') }, {}, append);
wd('W3c', 'refuse', 'also changes the issue', { [aFile]: mark(reg(A.rehearsal, A.unit, 9), 'withdrawn') }, {}, append); wd('W3d', 'refuse', 'also removes a key', { [aFile]: mark(json({ rehearsal: A.rehearsal, unit: A.unit }), 'withdrawn') }, {}, append);
wd('W4a', 'refuse', 'also adds a registration', { [aFile]: withdrawnA, [bFile]: bText }, {}, alone); wd('W4b', 'refuse', 'also changes a second file', { [aFile]: withdrawnA, 'delivery/x.md': '2\n' }, {}, alone);
wd('W5a', 'refuse', 'removes a withdrawn mark', { [aFile]: aText }, { tip: tipWithdrawn }, /mark|never|remov|append|withdrawn/i); wd('W5b', 'refuse', 'removes a spent mark', { [aFile]: aText }, { tip: tipSpent }, /mark|never|remov|append|spent/i); wd('W5c', 'refuse', 'deletes a withdrawn registration', { [aFile]: null }, { tip: tipWithdrawn }, /delet|remov|append|never|only|must/i);
gates('W6', 'abc', tipWithdrawn, R, wTip, live); add('W6d', 'refuse', 'Opening', open(R, { tip: tipWithdrawn }), { why: /withdrawn|\blive\b|mark/i, control: 'O1' });
add('W6e', 'refuse', 'a new registration naming it', record(B.name, naming(A.rehearsal), { tip: tipWithdrawn }), { why: /already|unique|reus|another|names|taken|used|withdrawn/i, control: 'G1' });
wd('W7a', 'refuse', 'from a fork', { [aFile]: withdrawnA }, FORK, fork); wd('W7b', 'refuse', 'on commission/<another name>', { [aFile]: withdrawnA }, { from: 'commission/other' }, /commission|branch|name/i); wd('W7c', 'refuse', 'on a Rigging branch', { [aFile]: withdrawnA }, { from: 'rigging/withdraw' }, /commission\/|regist/i);
add('W8a', 'refuse', 'a creation that also edits a registration', record(B.name, { [bFile]: bText, [aFile]: reg(A.rehearsal, A.unit, 9) }), { why: alone, control: 'G1' }); wd('W8b', 'refuse', 'a withdrawal that also adds a file', { [aFile]: withdrawnA, 'delivery/commissions/note.md': 'x\n' }, {}, alone);

// --- X: §8 step 5 and other PLAN text that has no case id
const oldOpera = 'repertoire/playmaking.opera/c', skill = `${O}skills/khai-x/SKILL.md`, rig = (change, o) => record('', change, { from: 'rigging/topic', ...o });
add('X1a', 'pass', 'old-form Rehearsal for OPERA', cast(start, { [skill]: '2\n' }, { from: 'work/topic', to: oldOpera }), {}); add('X1b', 'pass', 'old-form Opening for OPERA', open(on(tip, { [skill]: '2\n' }), { from: oldOpera }));
add('X2', 'refuse', 'old form for a folder in units.json (a Play)', cast(R0, { [work]: '1\n' }, { from: 'work/topic', to: 'repertoire/alpha/c' }), { why: /regist|rehearsal|old|retired|unit/i, control: 'X1a' });
add('X3', 'pass', 'Rigging as today', rig({ 'delivery/x.md': '2\n' }));
add('X4a', 'pass', 'Rigging: step B\'s registry', rig({ 'delivery/units.json': STEP_B })); add('X4b', 'refuse', 'Rigging: step B with an evidence pattern dropped', rig({ 'delivery/units.json': registry({ opera }, [...evidence.slice(1), ...frozen3]) }), { why: /evidence|pattern/i, control: 'X4a' });
for (const [l, what, pm] of [['a', 'opera beside the four groups', { ...groups4, opera }], ['b', 'opera without company', { opera: { skills: 1, shared: 1, evaluation: 1 } }], ['c', 'a wrong depth', { opera: { ...opera, company: 1 } }], ['d', 'an extra OPERA group', { opera: { ...opera, rehearsals: 1 } }], ['e', 'no groups at all', {}]]) add(`X5${l}`, 'refuse', `Rigging: ${what}`, rig({ 'delivery/units.json': registry(pm, [...evidence, ...frozen3]) }), { why: /units\.json|registry/i, control: 'X4a' });
add('X6', 'refuse', 'after step B, the old form for a path under OPERA', cast(tipB, { [skill]: '2\n' }, { from: 'work/topic', to: oldOpera, tip: tipB }), { why: /regist|rehearsal|old|retired|unit|own/i, control: 'X1a' });
const skillTip = on(tipB, { [bFile]: reg(B.rehearsal, `${O}skills/khai-x`, B.issue) });
add('X7a', 'pass', 'after step B, a Skill as its own unit', cast(skillTip, { [skill]: '2\n' }, { to: B.rehearsal, tip: skillTip })); add('X7b', 'refuse', 'after step B, two Skills', cast(skillTip, { [skill]: '2\n', [`${O}skills/khai-y/SKILL.md`]: '1\n' }, { to: B.rehearsal, tip: skillTip }), { why: scope, control: 'X7a' });
add('X8', 'pass', 'after step B, the intents folder can be registered', record(B.name, { [bFile]: reg(B.rehearsal, `${O}evaluation/10-intent`, B.issue) }, { tip: tipB }));
add('X9', 'refuse', 'a new registration through Rigging', rig({ [bFile]: bText }), { why: /regist|commission/i, control: 'X3' });
add('X10', 'refuse', 'the branch and the file name different commissions', record('green-hill', { [bFile]: bText }), { why: /commission\/|branch|name/i, control: 'G1' });

add('N1d', 'refuse', 'the same, with the manifest already on the tip', record(B.name, { [bFile]: json(manifest) }, { tip: on(tip, { [manifest.manifest]: '{}\n' }) }), { why: /manifest/i, control: 'G1' });
// X11: a Casting whose head merges the default branch but keeps the Rehearsal's text ("git merge -s ours"). Its diff shows only m.md.
const tOut = on(tip, { [pat]: 'moved\n' }), tIn = on(tip, { [same]: 'tip improved\n' }), m = 'plays/alpha/m.md', more = 'plays/alpha/more.md';
const ours = t => commit({ ...R.tree, [m]: '1\n' }, R, t), landedOurs = t => commit({ ...R.tree, [m]: '1\n' }, R, ours(t)), closedOurs = on(landedOurs(tIn), { [aFile]: spentA });
const q = { note: 'The PLAN lets the default branch in only through a Sync (§1, §3.2.5). It does not say that a Casting carrying its history is refused.' };
const smuggle = t => ({ from: W, to: A.rehearsal, base: R, head: ours(t), merge: { ...R.tree, [m]: '1\n' }, tip: t });
add('X11a', 'AMBIGUOUS', 'Casting hides a merge of the tip; the tip had changed another unit', smuggle(tOut), q);
add('X11b', 'AMBIGUOUS', '... then an honest Casting', cast(landedOurs(tOut), { [more]: '1\n' }, { tip: tOut }), q);
const tNext = on(tOut, { [beta]: 'later\n' });
add('X11c', 'AMBIGUOUS', '... then a Sync with a later tip', syncTo(landedOurs(tOut), tNext, { ...tNext.tree, [work]: 'work\n', [f]: 'rehearsed\n', [m]: '1\n' }), q);
add('X11d', 'AMBIGUOUS', 'Casting hides a merge of the tip; the tip had changed this unit', smuggle(tIn), q);
add('X11e', 'AMBIGUOUS', '... then closing', close(landedOurs(tIn), { [aFile]: spentA }, { tip: tIn }), q);
const tLate = on(tIn, { [pat]: 'moved\n' });
add('X11f', 'AMBIGUOUS', '... then a pure Sync that keeps the reverted text', syncTo(closedOurs, tLate, { ...tLate.tree, [work]: 'work\n', [f]: 'rehearsed\n', [m]: '1\n', [aFile]: spentA, [same]: files[same] }), q);
add('X11g', 'AMBIGUOUS', '... then the Opening, which reverts the tip\'s text', open(closedOurs, { tip: tIn }), q);

// ---------------------------------------------------------------- running
const checkerDir = new Map();
function dirFor(units) { if (!checkerDir.has(units)) { const d = join(root, `check-${checkerDir.size}`); mkdirSync(d); writeFileSync(join(d, 'check.mjs'), checkerText); writeFileSync(join(d, 'units.json'), units); checkerDir.set(units, d); } return checkerDir.get(units); }
function run(probe, k) {
  const { from, to, base, head, merge, tip: t, fork: isFork, refs = {}, noTip } = probe.pr, cwd = join(root, `r${k}`), dot = join(cwd, '.git');
  const m = merge ? commit(merge, base, head) : mergeOf(base, head);
  for (const d of ['objects/info', 'refs']) mkdirSync(join(dot, d), { recursive: true });
  writeFileSync(join(dot, 'objects/info/alternates'), [join(store, '.git/objects'), realObjects].filter(Boolean).join('\n') + '\n');
  writeFileSync(join(dot, 'config'), '[core]\n\trepositoryformatversion = 0\n\tbare = false\n'); writeFileSync(join(dot, 'HEAD'), `${base.sha}\n`);
  const all = { ...(noTip ? {} : { 'refs/remotes/origin/main': t.sha }), ...(to === 'main' ? {} : { [`refs/remotes/origin/${to}`]: base.sha }), ...(isFork ? {} : { [`refs/remotes/origin/${from}`]: head.sha }) };
  for (const [name, c] of Object.entries(refs)) all[name.startsWith('../') ? `refs/remotes/${name.slice(3)}` : `refs/remotes/origin/${name}`] = c.sha;
  writeFileSync(join(dot, 'packed-refs'), Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, sha]) => `${sha} ${name}\n`).join(''));
  if (!noTip) { mkdirSync(join(dot, 'refs/remotes/origin'), { recursive: true }); writeFileSync(join(dot, 'refs/remotes/origin/HEAD'), 'ref: refs/remotes/origin/main\n'); }
  const repo = { id: 1, full_name: 'probe/khai', default_branch: 'main', fork: false }, event = join(root, `e${k}.json`);
  writeFileSync(event, JSON.stringify({ action: 'opened', number: 9000, repository: repo, pull_request: { number: 9000, base: { ref: to, sha: base.sha, repo }, head: { ref: from, sha: head.sha, repo: isFork ? { ...repo, id: 2, full_name: 'other/khai', fork: true } : repo } } }));
  const runEnv = { ...env, GITHUB_ACTIONS: 'true', GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: event, GITHUB_SHA: m.sha, GITHUB_BASE_REF: to, GITHUB_HEAD_REF: from, BASE_SHA: base.sha, HEAD_SHA: head.sha };
  return new Promise(done => execFile(process.execPath, [join(dirFor(t.tree['delivery/units.json']), 'check.mjs')], { cwd, env: runEnv, encoding: 'utf8', timeout: 60000 }, (error, stdout, stderr) => {
    const out = `${stdout}${stderr}`.trim(), code = error ? error.code ?? 'timeout' : 0;
    rmSync(cwd, { recursive: true, force: true });
    probe.out = out; probe.actual = code === 0 && /^Delivery route passed/m.test(out) ? 'pass' : code === 1 && /^Delivery route refused/m.test(out) ? 'refuse' : `error (${code})`;
    if (probe.actual === 'refuse' && /Cannot (read|destructure|convert)|is not (a function|defined|iterable)|Command failed|ENOENT|Maximum call stack/.test(out)) probe.actual = 'error (internal)';
    done();
  }));
}
const wanted = !only ? cases : cases.filter(p => only.includes(p.id) || cases.some(q => only.includes(q.id) && q.control === p.label));
const queue = wanted.map((p, k) => () => run(p, k));
await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism())) }, async () => { while (queue.length) await queue.shift()(); }));

// ---------------------------------------------------------------- judging
const reasonText = out => out.replace(/<[^>\n]*>/g, ''); // placeholders such as <unit> are not a reason
const shows = (out, c) => [c.name, c.unit, String(c.issue)].filter(x => !out.includes(x));
for (const p of wanted) {
  if (p.expected === 'AMBIGUOUS') { p.result = 'AMBIGUOUS'; continue; }
  p.problem = p.actual !== p.expected ? 'wrong verdict' :
    p.expected === 'refuse' && !p.why.test(reasonText(p.out)) ? 'wrong reason' :
    p.expected === 'refuse' && probes.get(p.control).actual !== 'pass' ? `control ${p.control} does not pass` :
    p.route && !p.route.test(p.out) ? `the verdict does not name ${p.route.source}` :
    p.prints && shows(p.out, p.prints).length ? `the verdict does not print ${shows(p.out, p.prints).join(', ')}` : null;
  p.result = p.problem ? 'FAIL' : 'ok';
}
const line = p => `${p.label.padEnd(5)} ${p.expected.padEnd(9)} ${String(p.actual).padEnd(16)} ${p.result.padEnd(9)} ${p.what}${p.problem ? `  [${p.problem}]` : ''}`;
console.log('case  expected  actual           result    what');
for (const p of wanted) { console.log(line(p)); if (verbose || p.result === 'FAIL' && p.problem === 'wrong reason') console.log(`        ${p.out.split('\n').find(l => /^Delivery route/.test(l))?.slice(0, 260) ?? p.out.slice(0, 260)}`); }
if (!only) { // §3.2.5: every verdict prints the commission, unit and issue
  const named = p => ({ [A.rehearsal]: A })[p.pr.to] ?? ({ [A.rehearsal]: A })[p.pr.from];
  const passing = wanted.filter(p => p.expected === 'pass' && p.actual === 'pass' && named(p)), silent = passing.filter(p => shows(p.out, A).length);
  const add2 = (label, ok, what) => { const p = { label, id: label, expected: 'prints', actual: ok ? 'prints' : 'silent', result: ok ? 'ok' : 'FAIL', what }; wanted.push(p); console.log(line(p)); };
  add2('V1', passing.length > 0 && !silent.length, `every passing verdict prints commission, unit and issue (${passing.length} seen${silent.length ? `, silent: ${silent.map(p => p.label).join(' ')}` : ''})`);
  add2('V2', probes.get('C3').actual === 'refuse' && !shows(probes.get('C3').out, A).length, 'a refusal prints them too (C3)');
}
const ids = [...new Set(wanted.map(p => p.id))], of = id => wanted.filter(p => p.id === id && p.result !== 'AMBIGUOUS'), scored = ids.filter(id => of(id).length), bad = scored.filter(id => of(id).some(p => p.result === 'FAIL'));
const amb = wanted.filter(p => p.result === 'AMBIGUOUS');
console.log(`\n${scored.length} cases scored (${wanted.length - amb.length} checks): ${scored.length - bad.length} pass, ${bad.length} fail. ${amb.length} checks are AMBIGUOUS and not scored.`);
if (bad.length) console.log(`Failing cases: ${bad.join(' ')}`);
if (amb.length) console.log(`\nAMBIGUOUS\n${amb.map(p => `${p.label.padEnd(5)} got ${String(p.actual).padEnd(8)} ${p.what}\n        ${p.note}`).join('\n')}`);
process.exitCode = bad.length ? 1 : 0;
