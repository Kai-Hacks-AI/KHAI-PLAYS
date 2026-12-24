#!/usr/bin/env node
// Preview Panel: black-box acceptance harness for step A (issue #270).
//   node stepA-acceptance.mjs <path to delivery/check.mjs> [--step=A|B|C|R2] [--verbose] [--only=C1,E15]
// --step names the last step that has landed (default A). Steps B, C and R2 (issue #275) are written from the PLAN at d8fbc93, R2 from PLAN §4.1 at 4fd7519. Rulings on #293 are scored.
// A case for a later step still runs, is printed as LATER and is not scored. A case that a landed step replaces is left out.
// Step B changes the registry only, so --step=B is meant for step A's checker.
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
const steps = ['A', 'B', 'C', 'R2'], step = args.find(a => a.startsWith('--step='))?.slice(7) ?? 'A', at = name => steps.indexOf(name);
if (at(step) < 0) { console.error('--step must be A, B, C or R2'); process.exit(2); }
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
  'README.md': '1\n', 'delivery/check.mjs': checkerText, 'delivery/units.json': at(step) < at('C') ? TODAY : STEP_B, 'delivery/x.md': '1\n',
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
let since = 'A'; // the step from which the cases that follow apply
// add(label, expected, what, pr, { why, control, prints, route, note, until })   label = case id + optional letter
function add(label, expected, what, pr, more = {}) {
  if (probes.has(label)) throw new Error(`duplicate ${label}`);
  const probe = { since, label, id: label.match(/^[A-Z]+\d+/)[0], expected, what, pr, ...more }; probes.set(label, probe); cases.push(probe);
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
add('O11a', 'pass', 'control: before the registry changes', open(vDone, { from: V.rehearsal, tip: vTip }), { until: 'C' });
add('O11b', 'refuse', 'step B removed the registered unit', open(vDone, { from: V.rehearsal, tip: vTipB }), { why: /unit|registry|withdraw/i, control: 'O11a', until: 'C' });
add('O11c', 'pass', 'and the way out: that registration can be withdrawn', record(V.name, { [vFile]: mark(text(V), 'withdrawn') }, { tip: vTipB }), { until: 'C' });
const landed = on(tip, { [aFile]: spentA, [work]: 'work\n', [bFile]: reg(B.rehearsal, A.unit, B.issue) });
add('O12', 'pass', 'a second commission of the same unit, up to date', open(on(landed, { 'plays/alpha/two.md': '1\n', [bFile]: mark(reg(B.rehearsal, A.unit, B.issue), 'spent') }), { from: B.rehearsal, tip: landed }), { prints: { ...B, unit: A.unit } });

// --- N: added by the resolutions
const manifest = { rehearsal: B.rehearsal, manifest: 'delivery/relocations/plays/beta/move.json', issue: B.issue };
badFile('N1a', 'both unit and manifest', json({ ...manifest, unit: B.unit }), /manifest|both|either|key|schema/i); badFile('N1b', 'neither unit nor manifest', json({ rehearsal: B.rehearsal, issue: B.issue }), /manifest|neither|either|unit|key|schema/i);
add('N1c', 'refuse', 'a registration that names a manifest', record(B.name, { [bFile]: json(manifest) }), { why: /manifest/i, control: 'G1', until: 'R2' });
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
add('X1a', 'pass', 'old-form Rehearsal for OPERA', cast(start, { [skill]: '2\n' }, { from: 'work/topic', to: oldOpera }), { until: 'C' }); add('X1b', 'pass', 'old-form Opening for OPERA', open(on(tip, { [skill]: '2\n' }), { from: oldOpera }), { until: 'C' });
add('X2', 'refuse', 'old form for a folder in units.json (a Play)', cast(R0, { [work]: '1\n' }, { from: 'work/topic', to: 'repertoire/alpha/c' }), { why: /regist|rehearsal|old|retired|unit/i, control: 'X1a', until: 'C' });
add('X3', 'pass', 'Rigging as today', rig({ 'delivery/x.md': '2\n' }));
add('X4a', 'pass', 'Rigging: step B\'s registry', rig({ 'delivery/units.json': STEP_B }), { until: 'C' }); add('X4b', 'refuse', 'Rigging: step B with an evidence pattern dropped', rig({ 'delivery/units.json': registry({ opera }, [...evidence.slice(1), ...frozen3]) }), { why: /evidence|pattern/i, control: 'X4a', until: 'C' });
for (const [l, what, pm] of [['a', 'opera beside the four groups', { ...groups4, opera }], ['b', 'opera without company', { opera: { skills: 1, shared: 1, evaluation: 1 } }], ['c', 'a wrong depth', { opera: { ...opera, company: 1 } }], ['d', 'an extra OPERA group', { opera: { ...opera, rehearsals: 1 } }], ['e', 'no groups at all', {}]]) add(`X5${l}`, 'refuse', `Rigging: ${what}`, rig({ 'delivery/units.json': registry(pm, [...evidence, ...frozen3]) }), { why: /units\.json|registry/i, control: 'X4a', until: 'C' });
add('X6', 'refuse', 'after step B, the old form for a path under OPERA', cast(tipB, { [skill]: '2\n' }, { from: 'work/topic', to: oldOpera, tip: tipB }), { why: /regist|rehearsal|old|retired|unit|own/i, control: 'X1a', until: 'C' });
const skillTip = on(tipB, { [bFile]: reg(B.rehearsal, `${O}skills/khai-x`, B.issue) });
add('X7a', 'pass', 'after step B, a Skill as its own unit', cast(skillTip, { [skill]: '2\n' }, { to: B.rehearsal, tip: skillTip })); add('X7b', 'refuse', 'after step B, two Skills', cast(skillTip, { [skill]: '2\n', [`${O}skills/khai-y/SKILL.md`]: '1\n' }, { to: B.rehearsal, tip: skillTip }), { why: scope, control: 'X7a' });
add('X8', 'pass', 'after step B, the intents folder can be registered', record(B.name, { [bFile]: reg(B.rehearsal, `${O}evaluation/10-intent`, B.issue) }, { tip: tipB }));
add('X9', 'refuse', 'a new registration through Rigging', rig({ [bFile]: bText }), { why: /regist|commission/i, control: 'X3' });
add('X10', 'refuse', 'the branch and the file name different commissions', record('green-hill', { [bFile]: bText }), { why: /commission\/|branch|name/i, control: 'G1' });

add('N1d', 'refuse', 'the same, with the manifest already on the tip', record(B.name, { [bFile]: json(manifest) }, { tip: on(tip, { [manifest.manifest]: '{}\n' }) }), { why: /manifest/i, control: 'G1', until: 'R2' });
// X11 (ruling A-3 on #272): the default branch enters a Rehearsal only through a Sync. These heads merge the tip but keep the
// Rehearsal's text ("git merge -s ours"), so the diff shows nothing of it.
const tOut = on(tip, { [pat]: 'moved\n' }), tIn = on(tip, { [same]: 'tip improved\n' }), hidden = 'plays/alpha/m.md';
const ours = (t, own, from = W) => ({ from, to: A.rehearsal, base: R, head: commit({ ...R.tree, ...own }, R, t), merge: { ...R.tree, ...own }, tip: t });
const oursWhy = { why: /sync|merge base|merges|history|default (branch|tip)/i };
add('X11a', 'refuse', 'a Casting hides a merge of the tip; the tip had changed another unit', ours(tOut, { [hidden]: '1\n' }), { ...oursWhy, control: 'C8b' });
add('X11b', 'refuse', 'the same; the tip had changed this unit', ours(tIn, { [hidden]: '1\n' }), { ...oursWhy, control: 'C8b' });
add('X11c', 'refuse', 'a Closing Casting hides it', ours(tIn, { [aFile]: spentA }, CLOSE), { ...oursWhy, control: 'E1' });
add('X11d', 'refuse', 'a Hotfix hides it', ours(tIn, { [f]: 'fixed\n' }, H), { ...oursWhy, control: 'H1' });
add('X11e', 'pass', 'control: a Casting onto a Rehearsal that took the tip by a Sync', cast(RonT2, { [hidden]: '1\n' }, { tip: t2 }));
// X12 (#278): the A-3 rule must not refuse an honest head. A Workshop that started before the Rehearsal took a Sync has an older
// merge base than the Rehearsal, but brings no default-branch commit that the Rehearsal lacks.
const early = { 'plays/alpha/early.md': '1\n' }, late = (from, base, head) => ({ from, to: A.rehearsal, base, head, tip: t2 });
add('X12a', 'pass', 'a Casting from a Workshop older than the last Sync', late(W, RonT2, on(R, early)));
add('X12b', 'pass', 'a Closing Casting from one', late(CLOSE, RonT2, on(R, { [aFile]: spentA })));
add('X12c', 'pass', 'a Hotfix from one', late(H, RonT2, on(R, early)));
add('X12d', 'pass', 'X12a after merging the Rehearsal into the Workshop', late(W, RonT2, on(RonT2, early, on(R, early))), { until: 'C' }); // step C: only a Sync merges (ruling X13)
add('X12e', 'refuse', 'a Workshop started from the tip while the Rehearsal is behind', late(W, R, on(t2, early)), { why: new RegExp(`${oursWhy.why.source}|outside`, 'i'), control: 'X12a' });
add('X12f', 'refuse', 'hides a merge of an older default commit, not the tip', { ...late(W, R, commit({ ...R.tree, ...early }, R, t2)), tip: on(t2, { [pat]: 'later\n' }) }, { ...oursWhy, control: 'C8b' });
// X13 (#278), no ruling: the hidden merge is of a branch that has not landed yet, so no default-branch commit is involved.
{
  const C = { rehearsal: 'rehearsal/north/third', unit: A.unit, issue: 3 }, cFile = file('calm-sea'), t = on(tip, { [cFile]: text(C) });
  const mine = on(t, early), theirs = on(on(t, { [f]: 'approved elsewhere\n' }), { [cFile]: mark(text(C), 'spent') });
  const hiding = commit({ ...mine.tree, 'plays/alpha/z.md': '1\n' }, mine, theirs), landed = commit(theirs.tree, t, theirs);
  add('X13a', 'AMBIGUOUS', 'a Casting hides a merge of another open Rehearsal of the same unit', { from: W, to: A.rehearsal, base: mine, head: hiding, tip: t }, { note: 'Rule A-3 names the default branch only. Should a Casting be allowed to carry any commit that the Rehearsal and the Workshop\'s own work do not need, such as a merge of another open branch?', until: 'C' });
  add('X13b', 'AMBIGUOUS', 'that Rehearsal then lands; an honest Casting', cast(hiding, { 'plays/alpha/q.md': '1\n' }, { tip: landed }), { note: 'Rule A-3 names the default branch only. Should a Casting be allowed to carry any commit that the Rehearsal and the Workshop\'s own work do not need, such as a merge of another open branch?', until: 'C' });
  add('X13c', 'AMBIGUOUS', 'then a Sync as git merges it, without the text approved elsewhere', syncTo(hiding, landed, { ...landed.tree, ...early, 'plays/alpha/z.md': '1\n', [f]: mine.tree[f] }), { note: 'Rule A-3 names the default branch only. Should a Casting be allowed to carry any commit that the Rehearsal and the Workshop\'s own work do not need, such as a merge of another open branch?', until: 'C' });
}
// A-6 (#278): the remedy that the refusal names must work.
const before6 = on(start, { [work]: 'work\n' }), synced6 = commit({ ...tip.tree, [work]: 'work\n' }, before6, tip);
add('X14a', 'refuse', 'closing a Rehearsal that predates its registration', { from: CLOSE, to: A.rehearsal, base: before6, head: on(before6, { [aFile]: spentA }), tip }, { why: /sync/i, control: 'X14c' });
add('X14b', 'pass', 'the Sync that brings the registration in', syncTo(before6, tip, { ...tip.tree, [work]: 'work\n' }));
add('X14c', 'pass', 'closing after that Sync', { from: CLOSE, to: A.rehearsal, base: synced6, head: on(synced6, { [aFile]: spentA }), tip });

// ================================================================ step B: the registry only (#275, PLAN §3.1 and §8 step 6)
since = 'B';
const regs = (label, expected, what, text, more = {}) => add(label, expected, what, rig({ 'delivery/units.json': text }), expected === 'refuse' ? { why: /units\.json|registry|pattern/i, control: 'SB1', until: 'C', ...more } : { until: 'C', ...more });
const allEight = [...evidence, ...frozen3], tree8 = tree => json({ collections: tree, historicalEvidence: allEight }), withPm = pm => tree8({ ...flat, playmaking: pm });
regs('SB1', 'pass', 'exactly the step-B registry', STEP_B, { route: /Rigging/ });
allEight.forEach((dropped, i) => regs(`SB2${'abcdefgh'[i]}`, 'refuse', `without ${dropped}`, registry({ opera }, allEight.filter(x => x !== dropped))));
Object.keys(groups4).forEach((group, i) => regs(`SB3${'abcd'[i]}`, 'refuse', `keeps the empty group ${group}`, withPm({ [group]: groups4[group], opera })));
Object.keys(opera).forEach((group, i) => regs(`SB4${'abcd'[i]}`, 'refuse', `without opera/${group}`, withPm({ opera: Object.fromEntries(Object.entries(opera).filter(([g]) => g !== group)) })));
Object.keys(opera).forEach((group, i) => regs(`SB5${'abcd'[i]}`, 'refuse', `opera/${group} one level deeper`, withPm({ opera: { ...opera, [group]: opera[group] + 1 } })));
['rehearsals', 'material', 'foundations', 'architecture'].forEach((group, i) => regs(`SB6${'abcd'[i]}`, 'refuse', `an extra unit group opera/${group}`, withPm({ opera: { ...opera, [group]: 1 } })));
regs('SB6e', 'refuse', 'an extra package beside opera', withPm({ opera, other: opera })); regs('SB6f', 'refuse', 'an extra collection', tree8({ ...flat, playmaking: { opera }, articles: 1 }));
regs('SB6g', 'refuse', 'a collection is missing', tree8(Object.fromEntries([...Object.entries(flat).filter(([c]) => c !== 'houses'), ['playmaking', { opera }]]))); regs('SB6h', 'refuse', 'another collection changes depth', tree8({ ...flat, plays: 2, playmaking: { opera } }));
regs('SB6i', 'refuse', 'opera as one unit', withPm({ opera: 0 }));
regs('SB7', 'AMBIGUOUS', 'a ninth evidence pattern', registry({ opera }, [...allEight, 'houses/*/records/**']), { note: '§3.1 says patterns only grow; §8 step 6 lists exactly three new ones. Is a further pattern in step B refused?' });
add('SB8a', 'refuse', 'step B with a Solution file', rig({ 'delivery/units.json': STEP_B, [beta]: '2\n' }), { why: /combin|split|separate|alone|mix/i, control: 'SB1', until: 'C' });
add('SB8b', 'refuse', 'step B with a registration', rig({ 'delivery/units.json': STEP_B, [bFile]: bText }), { why: /regist|commission/i, control: 'SB1', until: 'C' });
add('SB8c', 'AMBIGUOUS', 'step B with a change to check.mjs', rig({ 'delivery/units.json': STEP_B, 'delivery/check.mjs': `${checkerText}\n// changed\n` }), { note: '§8 step 6 says "the registry only" and §3 says the checker lands first. Does the checker refuse the combination, or the reviewer?', until: 'C' });
add('SB8d', 'AMBIGUOUS', 'step B with a delivery document', rig({ 'delivery/units.json': STEP_B, 'delivery/x.md': '2\n' }), { note: 'As SB8c: does "the registry only" exclude a document in the same PR?', until: 'C' });
add('SB9a', 'refuse', 'step B from a Workshop', record('', { 'delivery/units.json': STEP_B }, { from: 'workshop/opera/registry/units' }), { why: /rigging|rehearsal/i, control: 'SB1', until: 'C' });
add('SB9b', 'refuse', 'step B from a commission branch', record('units', { 'delivery/units.json': STEP_B }), { why: /regist/i, control: 'SB1', until: 'C' });
add('SB9c', 'refuse', 'step B from a fork', rig({ 'delivery/units.json': STEP_B }, FORK), { why: fork, control: 'SB1', until: 'C' });
add('SB10a', 'AMBIGUOUS', 'step B while an old OPERA collector branch exists', rig({ 'delivery/units.json': STEP_B }, { refs: { [oldOpera]: tip } }), { note: '§8 step 6: "no old OPERA collector is open". Does the checker enforce it, or the reviewer? Is "open" the branch, or a PR into or out of it?', until: 'C' });
const oldHead = on(tipB, { [skill]: '2\n' });
add('SB10b', 'refuse', 'after B, an Opening from an old OPERA collector', open(oldHead, { from: oldOpera, tip: tipB }), { why: /regist|rehearsal|old|unit/i, control: 'X1b', until: 'C' });
const oldBase = on(tip, { [skill]: '2\n' });
add('SB10c', 'refuse', 'after B, a Sync into an old OPERA collector', syncTo(oldBase, tipB, { ...tipB.tree, [skill]: '2\n' }, { from: 'work/sync', to: oldOpera }), { why: /regist|rehearsal|old|unit/i, control: 'X1a', until: 'C' });
add('SB10d', 'refuse', 'after B, the old route for an OPERA folder without a unit', cast(tipB, { [`${O}material/new.md`]: '1\n' }, { from: 'work/topic', to: oldOpera, tip: tipB }), { why: /regist|rehearsal|old|unit|own/i, control: 'X1a', until: 'C' });
add('SB11', 'pass', 'step B while a live commission holds a unit it removes (that commission is refused afterwards, O11)', record('', { 'delivery/units.json': STEP_B }, { from: 'rigging/topic', tip: vTip }), { until: 'C' });
add('SB12a', 'refuse', 'an exact revert of step B: it drops three patterns', rig({ 'delivery/units.json': TODAY }, { tip: tipB }), { why: /evidence|pattern/i, control: 'SB1', until: 'C' });
add('SB12b', 'AMBIGUOUS', 'a revert that keeps all eight patterns', rig({ 'delivery/units.json': registry(groups4, allEight) }, { tip: tipB }), { note: '§9 says each Rigging step reverts. §3.1 makes patterns permanent and §8 step 5 accepts only two registries, "nothing in between". This is the only revert left. Is it accepted?', until: 'C' });
// after step B: OPERA's units
const bUnit = (l, expected, what, unit, why = unitWhy) => add(l, expected, what, record(B.name, { [bFile]: reg(B.rehearsal, O + unit, B.issue) }, { tip: tipB }), expected === 'refuse' ? { why, control: 'SB13a' } : {});
bUnit('SB13a', 'pass', 'registers a Skill', 'skills/khai-x'); bUnit('SB13b', 'pass', 'registers a shared asset', 'shared/lang-check'); bUnit('SB13c', 'pass', 'registers the Company folder', 'company'); bUnit('SB13d', 'pass', 'registers a new study', 'evaluation/preview-panel-new-study');
bUnit('SB14a', 'refuse', 'registers a Skills group', 'skills'); bUnit('SB14b', 'refuse', 'registers a folder in the Company folder', 'company/licences'); bUnit('SB14c', 'refuse', 'registers skills/README.md', 'skills/README.md');
add('SB14d', 'refuse', 'registers opera itself', record(B.name, { [bFile]: reg(B.rehearsal, 'playmaking/opera', B.issue) }, { tip: tipB }), { why: unitWhy, control: 'SB13a' });
add('SB14e', 'refuse', 'registers a unit in a removed group', record(B.name, { [bFile]: reg(B.rehearsal, 'playmaking/skills/voice', B.issue) }, { tip: tipB }), { why: unitWhy, control: 'SB13a' });
const live1 = unit => on(tipB, { [bFile]: reg(B.rehearsal, O + unit, B.issue) }), bCast = (l, expected, what, unit, change, more = {}) => { const t = live1(unit); add(l, expected, what, cast(t, change, { to: B.rehearsal, tip: t }), expected === 'refuse' ? { why: scope, control: 'SB15a', ...more } : more); };
bCast('SB15a', 'pass', 'casts into a Skill', 'skills/khai-x', { [skill]: '2\n' }); bCast('SB15b', 'pass', 'casts into a shared asset', 'shared/lang-check', { [`${O}shared/lang-check/lang.mjs`]: '1\n' }); bCast('SB15c', 'pass', 'casts into the Company folder', 'company', { [`${O}company/AGENTS.md`]: '1\n' });
bCast('SB15d', 'refuse', 'also changes skills/README.md', 'skills/khai-x', { [skill]: '2\n', [`${O}skills/README.md`]: '1\n' }); bCast('SB15e', 'refuse', 'a shared asset as a loose file', 'shared/lang-check', { [`${O}shared/lang-check.mjs`]: '1\n' }); bCast('SB15f', 'refuse', 'a Skill and the shared asset it uses', 'skills/khai-x', { [skill]: '2\n', [`${O}shared/lang-check/lang.mjs`]: '1\n' });
bCast('SB16a', 'pass', 'adds an intent file', 'evaluation/10-intent', { [`${O}evaluation/10-intent/company.md`]: '1\n' }); bCast('SB16b', 'refuse', 'edits an existing intent file', 'evaluation/10-intent', { [`${O}evaluation/10-intent/playwright.md`]: '2\n' }, { why: preserve, control: 'SB16a' });
['material/commons/play.md', 'foundations/f.md', 'architecture/a.md', 'rehearsals/persona/r.md', 'evaluation/playwright-frog-king/r.md'].forEach((path, i) => {
  bCast(`SB17${'abcde'[i]}`, 'refuse', `a Casting edits ${path}`, 'skills/khai-x', { [O + path]: '2\n' }, { why: /unit|scope|outside|protect|evidence|frozen/i });
  add(`SB17${'fghij'[i]}`, 'refuse', `Rigging edits ${path}`, rig({ [O + path]: '2\n' }, { tip: tipB }), { why: /unit|own|evidence|frozen|protect|route|rehearsal/i, control: 'X3' }); });

// ================================================================ step C: old forms retired (#275, PLAN §8 step 7)
since = 'C';
const teach = { why: /rehearsal\/|workshop\/|hotfix\/|commission/i, control: 'SC10a' }, gender = 'playmaking/gender/f.md';
const oldForm = (l, what, pr) => add(l, 'refuse', what, { tip: tipB, ...pr }, teach);
[['a', 'work/topic'], ['b', 'topic'], ['c', W], ['d', 'hotfix/fix'], ['e', H], ['f', 'rigging/topic'], ['g', 'commission/blue-door']].forEach(([l, from]) => oldForm(`SC1${l}`, `${from} into an old OPERA collector`, cast(tipB, { [skill]: '2\n' }, { from, to: oldOpera, tip: tipB })));
oldForm('SC2a', 'an old collector for a Play', cast(tipB, { [beta]: '2\n' }, { from: 'work/topic', to: 'repertoire/beta/c', tip: tipB })); oldForm('SC2b', 'an old collector for a folder outside units.json', cast(tipB, { [gender]: '1\n' }, { from: 'work/topic', to: 'repertoire/playmaking.gender/c', tip: tipB }));
oldForm('SC2c', 'a malformed old collector', cast(tipB, { [skill]: '2\n' }, { from: 'work/topic', to: 'repertoire/opera', tip: tipB })); oldForm('SC2d', 'only delivery files into an old collector', cast(tipB, { 'delivery/x.md': '2\n' }, { from: 'rigging/topic', to: oldOpera, tip: tipB }));
[['a', oldOpera, { [skill]: '2\n' }], ['b', 'repertoire/beta/c', { [beta]: '2\n' }], ['c', 'repertoire/playmaking.gender/c', { [gender]: '1\n' }]].forEach(([l, from, change]) => oldForm(`SC3${l}`, `an Opening from ${from}`, open(on(tipB, change), { from, tip: tipB })));
const newer = on(tipB, { [pat]: 'moved\n' }); oldForm('SC4', 'a Sync into an old collector', syncTo(oldHead, newer, { ...newer.tree, [skill]: '2\n' }, { from: 'work/sync', to: oldOpera }));
const skillLive = live1('skills/khai-x'), sCast = (l, from) => add(l, 'refuse', `${from} into a registered Rehearsal`, cast(skillLive, { [skill]: '2\n' }, { from, to: B.rehearsal, tip: skillLive }), { why: /workshop|hotfix|form|segment|slug/i, control: 'SC10a' });
sCast('SC5a', 'topic'); sCast('SC5b', 'work/topic'); sCast('SC5c', 'hotfix/fix'); sCast('SC5d', 'recovery/x'); sCast('SC5e', oldOpera); sCast('SC5f', 'workshop/playmaking/opera/skills/khai-x/c/topic');
[['a', 'rehearsal/playmaking/opera/skills/khai-x/c'], ['b', 'rehearsal/plays/beta/c']].forEach(([l, to]) => add(`SC6${l}`, 'refuse', `R1's long name ${to}`, cast(skillLive, { [skill]: '2\n' }, { to, tip: skillLive }), { why: form, control: 'SC10a' }));
[['a', 'topic'], ['b', 'recovery/x'], ['c', W], ['d', H]].forEach(([l, from]) => add(`SC7${l}`, 'refuse', `${from} straight into the default branch`, open(on(tipB, { [skill]: '2\n' }), { from, tip: tipB }), { why: /rehearsal|opening|route|rigging/i, control: 'SC10a' }));
add('SC8a', 'refuse', 'a folder outside units.json, by registration', record(B.name, { [bFile]: reg(B.rehearsal, 'playmaking/gender', B.issue) }, { tip: tipB }), { why: unitWhy, control: 'SB13a' });
add('SC8b', 'refuse', 'a folder outside units.json, by Rigging', rig({ [gender]: '1\n' }, { tip: tipB }), { why: /unit|own|route/i, control: 'X3' });
// what still works, end to end, for an OPERA Skill
const sDone = on(skillLive, { [skill]: '2\n' }), sSpent = mark(reg(B.rehearsal, `${O}skills/khai-x`, B.issue), 'spent'), sClosed = on(sDone, { [bFile]: sSpent }), sNew = on(skillLive, { [pat]: 'moved\n' }), S = { ...B, unit: `${O}skills/khai-x` };
add('SC10a', 'pass', 'Casting', cast(skillLive, { [skill]: '2\n' }, { to: B.rehearsal, tip: skillLive }), { prints: S, route: /Casting/ }); add('SC10b', 'pass', 'Hotfix', cast(skillLive, { [skill]: '3\n' }, { from: H, to: B.rehearsal, tip: skillLive }), { prints: S, route: /Hotfix/ });
add('SC10c', 'pass', 'Sync', syncTo(sDone, sNew, { ...sNew.tree, [skill]: '2\n' }, { to: B.rehearsal }), { prints: S, route: /Sync/ }); add('SC10d', 'pass', 'Closing Casting', close(sDone, { [bFile]: sSpent }, { to: B.rehearsal, tip: skillLive }), { prints: S });
add('SC10e', 'pass', 'Opening', open(sClosed, { from: B.rehearsal, tip: skillLive }), { prints: S, route: /Opening/ }); add('SC10f', 'pass', 'registration', record(B.name, { [bFile]: reg(B.rehearsal, S.unit, B.issue) }, { tip: tipB })); add('SC10g', 'pass', 'withdrawal', record(B.name, { [bFile]: mark(reg(B.rehearsal, S.unit, B.issue), 'withdrawn') }, { tip: skillLive }));
add('SC10h', 'pass', 'Rigging', rig({ 'delivery/x.md': '2\n' }, { tip: tipB }), { route: /Rigging/ });
// §5: the later rename. A default branch called `repertoire` is not an old collector.
add('SC11a', 'pass', 'Rigging into a default branch named repertoire', { ...rig({ 'delivery/x.md': '2\n' }, { tip: tipB }), to: 'repertoire', def: 'repertoire' }, { route: /Rigging/ }); add('SC11b', 'pass', 'Opening into a default branch named repertoire', { ...open(sClosed, { from: B.rehearsal, tip: skillLive }), to: 'repertoire', def: 'repertoire' }, { route: /Opening/ });
add('SC11c', 'pass', 'Casting while the default branch is named repertoire', cast(skillLive, { [skill]: '2\n' }, { to: B.rehearsal, tip: skillLive, def: 'repertoire' }), { route: /Casting/ });

// Ruling X13 (#278, #291): a Casting, Closing Casting or Hotfix has linear history; only a Sync merges.
const m9 = 'plays/alpha/linear.md', add9 = { [m9]: '1\n' }, linear = { why: /merge commit|linear|rebase/i, control: 'SC12a' }, W9 = on(R0, add9);
const at9 = (from, base, head, o = {}) => ({ from, to: A.rehearsal, base, head, tip, ...o });
add('SC12a', 'pass', 'the Workshop rebased onto the Rehearsal', at9(W, R, on(R, add9)));
add('SC12b', 'refuse', 'the Workshop merged the Rehearsal ("Update branch")', at9(W, R, on(W9, { ...R.tree, ...add9 }, R)), linear);
add('SC12c', 'refuse', 'the same, with the Rehearsal as first parent', at9(W, R, on(R, add9, W9)), linear);
add('SC12d', 'refuse', 'a merge further back, with a plain commit on top', at9(W, R, on(on(W9, { ...R.tree, ...add9 }, R), { [m9]: '2\n' })), linear);
add('SC12e', 'refuse', 'a Closing Casting that merges', at9(CLOSE, R, on(on(R0, { [aFile]: spentA }), { ...R.tree, [aFile]: spentA }, R)), linear);
add('SC12f', 'refuse', 'a Hotfix that merges', at9(H, R, on(W9, { ...R.tree, ...add9 }, R)), linear);
add('SC12g', 'refuse', 'a Workshop on a fork that merges', at9(W, R, on(W9, { ...R.tree, ...add9 }, R), FORK), linear);
const RM = commit({ ...R.tree, ...add9 }, R, on(R, add9)); // the Rehearsal after a Casting landed by merge commit
add('SC12h', 'pass', 'the Rehearsal itself holds a merge commit from an earlier Casting', at9(W, RM, on(RM, { [m9]: '2\n' })));
add('SC12i', 'pass', 'the Rehearsal itself holds a Sync', at9(W, RonT2, on(RonT2, add9), { tip: t2 }));
{ // another open Rehearsal of the same unit, as in X13
  const C = { rehearsal: 'rehearsal/north/third', unit: A.unit, issue: 3 }, cFile = file('calm-sea'), t = on(tip, { [cFile]: text(C) });
  const mine = on(t, add9), theirs = on(t, { [f]: 'approved elsewhere\n' }), z = { 'plays/alpha/z.md': '1\n' };
  add('SC12j', 'refuse', 'hides a merge of another open Rehearsal', at9(W, mine, commit({ ...mine.tree, ...z }, mine, theirs), { tip: t }), linear);
  add('SC12k', 'pass', 'hides the other Rehearsal in linear history, on a branch without the Rehearsal tip', at9(W, mine, on(theirs, { ...mine.tree, ...z }), { tip: t }), {});
}
// Ruling Q12: a registry change travels alone. At step C the only registry change left in the parser is back to today's groups with all patterns.
const alone12 = registry(groups4, allEight), reg12 = change => rig({ 'delivery/units.json': alone12, ...change }, { tip: tipB }), why12 = { why: /alone|split|registry change/i, control: 'SC13a' };
add('SC13a', 'pass', 'a registry change alone', reg12({}));
[['b', 'check.mjs', { 'delivery/check.mjs': `${checkerText}\n// changed\n` }], ['c', 'a delivery document', { 'delivery/x.md': '2\n' }], ['d', 'a root file', { 'README.md': '2\n' }], ['e', 'a workflow', { '.github/workflows/x.yml': 'x\n' }], ['f', 'a registration', { [bFile]: bText }], ['g', 'a unit file', { [beta]: '2\n' }]].forEach(([l, what, c]) => add(`SC13${l}`, 'refuse', `a registry change with ${what}`, reg12(c), why12));
add('SC13h', 'refuse', 'deletes the registry', rig({ 'delivery/units.json': null }, { tip: tipB }), { why: /registry|units\.json/i, control: 'SC13a' });

// ================================================================ R2: relocation and transition manifests (#275, PLAN §4)
since = 'R2';
// Written from PLAN §4 and §4.1 at 4fd7519 and the referee's rulings on #275. No R2 code was read.
// The manifest formats are §4.1's (Q4). Two things it leaves open are OUR ASSUMPTION: an absent file is `null` in a transition's
// `before` or `after`, and `edits` and `consumers` are written as empty lists when there are none.
const pairs = moves => moves.map(([from, to]) => ({ from, to })), editList = edits => edits.map(([from, prefixes]) => ({ from, prefixes }));
const relocation = ({ name = 'move-alpha', baseline, moves, edits = [], consumers = [], ...extra }) => json({ kind: 'relocation', commission: name, baseline: baseline.sha, moves: pairs(moves), edits: editList(edits), consumers, ...extra });
const reverse = ({ name = 'move-back', reverses = relPath, baseline, moves, edits = [], consumers = [], ...extra }) => json({ kind: 'reverse', commission: name, reverses, baseline: baseline.sha, moves: pairs(moves), edits: editList(edits), consumers, ...extra });
const idOf = c => (c === undefined || c === null ? null : c.oid ?? blob(typeof c === 'string' ? c : c.text));
const transition = (before, change, { name = 'one-sourcebook', units: list, ...extra } = {}) => json({ kind: 'transition', commission: name, units: list ?? unitsOf(change), baseline: before.sha, changes: Object.entries(change).map(([path, c]) => ({ path, before: idOf(before.tree[path]), after: idOf(c) })), ...extra });
const unitsOf = change => [...new Set(Object.keys(change).map(p => p.split('/')).filter(s => s.length > (s[0] === 'playmaking' ? 4 : 2)).map(s => s.slice(0, s[0] === 'playmaking' ? 4 : 2).join('/')))];
const P = 'plays/alpha/', D = `${O}evaluation/alpha-play/`, links = 'links.md', raw = 'raw/x.md', digest = 'raw-sha256.txt', reh = 'rehearsals/r.md', tool = 'tool.sh', consumer = 'houses/inn/list.md';
const relDir = d => `delivery/relocations/${d.slice(0, -1)}`, relPath = `${relDir(D)}/move-alpha.json`, traPath = 'delivery/transitions/one-sourcebook.json';
const oldP = '../../patterns/', newP = '../../../../patterns/', prefixes = [[oldP, newP]];
const { createHash } = await import('node:crypto'), sum = text => createHash('sha256').update(text).digest('hex');
const linkText = 'See ../../patterns/pool/f.md.\n', rawText = 'raw line, ../../patterns/pool/f.md\n';
const playFiles = { 'play.md': 'play\n', [links]: linkText, [raw]: rawText, [digest]: `${sum(rawText)}  ${raw}\n`, [reh]: 'record, ../../patterns/pool/f.md\n', [tool]: { mode: '100755', text: 'run\n' } };
const names = Object.keys(playFiles), under = (dir, o) => Object.fromEntries(Object.entries(o).map(([p, t]) => [dir + p, t])), gone0 = dir => Object.fromEntries(names.map(p => [dir + p, null]));
const none = Object.fromEntries(Object.keys(files).filter(p => p.startsWith(P)).map(p => [p, null]));
const world = commit({ ...files, ...none, 'delivery/units.json': STEP_B, ...under(P, playFiles), [consumer]: 'plays/alpha/play.md\n' });
const MV = { name: 'move-alpha', rehearsal: 'rehearsal/north/move', unit: relPath, issue: 4720 }, TR = { name: 'one-sourcebook', rehearsal: 'rehearsal/north/sourcebook', unit: traPath, issue: 4730 };
const mReg = c => json({ rehearsal: c.rehearsal, manifest: c.unit, issue: c.issue }), withReg = (t, c, m) => on(t, { [file(c.name)]: m ? mark(mReg(c), m) : mReg(c) });
const moves = names.map(p => [P + p, D + p]), edits = [[P + links, prefixes]], full = { baseline: world, moves, edits, consumers: [consumer] };
const edited = linkText.replaceAll(oldP, newP), moved = { ...gone0(P), ...under(D, playFiles), [D + links]: edited };
const setUp = (c, manifestText, w = world, path = c.unit) => withReg(on(w, { [path]: manifestText }), c); // the manifest, then its registration
const mTip = setUp(MV, relocation(full));
const mCast = (l, expected, what, change, o = {}, more = {}) => add(l, expected, what, cast(o.base ?? o.tip ?? mTip, change, { to: MV.rehearsal, tip: o.tip ?? mTip, ...o.pr }), expected === 'refuse' ? { control: 'RL5', ...more } : more);
const exact = /manifest|exact|declared|move|match|identical|differ/i, stale = /stale/i, permanent = /append|immutable|never|permanent|cannot|must not|unchanged/i;
// --- landing by Rigging and registering
const land = (l, expected, what, change, more = {}, t = world) => add(l, expected, what, record('', change, { from: 'rigging/manifest', tip: t }), expected === 'refuse' ? { why: alone, control: 'RL1a', ...more } : more);
land('RL1a', 'pass', 'a relocation manifest lands by Rigging', { [relPath]: relocation(full) }, { route: /Rigging/ });
land('RL1b', 'refuse', 'two manifests in one Rigging PR', { [relPath]: relocation(full), [`${relDir(`${O}evaluation/beta-play/`)}/move-beta.json`]: relocation({ name: 'move-beta', baseline: world, moves: [[beta, `${O}evaluation/beta-play/f.md`]] }) }); land('RL1c', 'refuse', 'a manifest and another delivery file', { [relPath]: relocation(full), 'delivery/x.md': '2\n' });
land('RL1d', 'refuse', 'a manifest together with its moves', { [relPath]: relocation(full), ...moved }, { why: /combin|split|separate|alone|own|mix/i });
const mOnly = on(world, { [relPath]: relocation(full) }), mRegister = (c, t, o) => record(c.name, { [file(c.name)]: mReg(c) }, { tip: t, ...o });
add('RL2a', 'pass', 'registers the manifest', mRegister(MV, mOnly), { prints: MV }); add('RL2b', 'refuse', 'registers a manifest that is not on the tip', mRegister(MV, world), { why: /manifest/i, control: 'RL2a' });
add('RL2c', 'refuse', 'registers a file outside the two manifest folders', mRegister({ ...MV, unit: 'delivery/units.json' }, mOnly), { why: /manifest|relocations|transitions/i, control: 'RL2a' });
// append-only (Q3), whatever the state of the registration
for (const [l, what, t, st] of [['a', 'edits a manifest with a live registration', relocation({ ...full, consumers: [] }), mTip], ['b', 'deletes a manifest with a live registration', null, mTip], ['c', 'edits a manifest without a registration', relocation({ ...full, consumers: [] }), mOnly], ['d', 'deletes a manifest without a registration', null, mOnly]]) land(`RL3${l}`, 'refuse', `Rigging ${what}`, { [relPath]: t }, { why: permanent }, st);
land('RL3e', 'refuse', 'Rigging renames a manifest', { [relPath]: null, [`${relDir(D)}/move-other.json`]: relocation({ ...full, name: 'move-other' }) }, { why: /append|immutable|never|permanent|cannot|must not|unchanged|alone|one|split/i }, mOnly);
// --- the format (Q4): refused at the latest at the Casting that follows the manifest
const shape = (l, what, t, path = relPath, why = /manifest|kind|commission|schema|key|path|folder|relocation|transition/i) => { const c = { ...MV, unit: path }, s = setUp(c, t); mCast(l, 'refuse', what, moved, { tip: s }, { why }); };
shape('RL4a', 'the manifest has no kind', relocation(full).replace('  "kind": "relocation",\n', '')); shape('RL4b', 'an unknown kind', relocation({ ...full, kind: 'move' })); shape('RL4c', 'a relocation filed under transitions/', relocation(full), 'delivery/transitions/move-alpha.json');
shape('RL4d', 'the folder is the source unit, not the destination', relocation(full), `${relDir(P)}/move-alpha.json`); shape('RL4e', '`commission` is not the file name', relocation({ ...full, name: 'move-other' })); shape('RL4f', 'an unknown key', relocation({ ...full, note: 'x' }));
shape('RL4g', 'prefixes as an object, which has no order', relocation(full).replace(/"prefixes": \[\s*\[\s*("[^"]*"),\s*("[^"]*")\s*\]\s*\]/, '"prefixes": { $1: $2 }'), relPath, /manifest|prefix|schema|edit|format/i);
// --- Casting
mCast('RL5', 'pass', 'exactly the moves and the declared edit', moved, {}, { prints: MV, route: /Casting/ });
mCast('RL6a', 'refuse', 'a moved file changes by one byte', { ...moved, [`${D}play.md`]: 'Play\n' }, {}, { why: exact }); mCast('RL6b', 'refuse', 'a moved evidence file changes', { ...moved, [D + reh]: 'record, ../../../../patterns/pool/f.md\n' }, {}, { why: /manifest|exact|evidence|identical|differ|protect/i });
mCast('RL6c', 'refuse', 'the declared edit is not applied', { ...moved, [D + links]: linkText }, {}, { why: exact }); mCast('RL6d', 'refuse', 'the edited file changes beyond the prefix', { ...moved, [D + links]: `${edited}More.\n` }, {}, { why: exact });
mCast('RL7a', 'refuse', 'an extra file in the new folder', { ...moved, [`${D}extra.md`]: '1\n' }, {}, { why: /manifest|exact|declared|outside|match|differ/i }); mCast('RL7b', 'refuse', 'an extra change elsewhere', { ...moved, [beta]: '2\n' }, {}, { why: /manifest|exact|declared|outside|match|differ/i });
mCast('RL7c', 'refuse', 'copies a file but keeps the old one', { ...moved, [`${P}play.md`]: 'play\n' }, {}, { why: exact }); mCast('RL7d', 'refuse', 'moves a file to another name', { ...moved, [`${D}play.md`]: null, [`${D}other.md`]: 'play\n' }, {}, { why: exact });
const some = { [`${P}play.md`]: null, [`${D}play.md`]: 'play\n' }, whole = /manifest|exact|whole|complete|all|missing|match|differ/i;
mCast('RL8a', 'refuse', 'casts only some of the moves (Q5)', some, {}, { why: whole });
const mode = /mode|executable|identical|manifest|exact/i;
mCast('RL9a', 'refuse', 'a moved file becomes executable (Q6)', { ...moved, [`${D}play.md`]: { mode: '100755', text: 'play\n' } }, {}, { why: mode }); mCast('RL9b', 'refuse', 'an executable file loses its mode', { ...moved, [D + tool]: 'run\n' }, {}, { why: mode }); mCast('RL9c', 'refuse', 'the edited file becomes executable', { ...moved, [D + links]: { mode: '100755', text: edited } }, {}, { why: mode });
// what a manifest may not declare: refused at the latest at the Casting that follows it exactly
const other = (l, expected, what, m, change, more, w = world) => { const t = setUp(MV, relocation({ ...full, baseline: w, ...m }), w); mCast(l, expected, what, change, { tip: t }, more); };
const ev = /evidence|raw|protect|frozen|record|edit/i;
other('RL10a', 'refuse', 'the manifest declares an edit in a frozen record', { edits: [...edits, [P + reh, prefixes]] }, { ...moved, [D + reh]: 'record, ../../../../patterns/pool/f.md\n' }, { why: ev });
const rawEdited = rawText.replace(oldP, newP); other('RL10b', 'refuse', 'the manifest declares an edit in a raw record', { edits: [...edits, [P + raw, prefixes]] }, { ...moved, [D + raw]: rawEdited, [D + digest]: playFiles[digest] }, { why: /evidence|raw|protect|frozen|record|edit|digest/i });
const hist = `${O}evaluation/playwright-frog-king/`, into = (l, what, dir, why) => { const c = { ...MV, unit: `${relDir(dir)}/move-alpha.json` }, t = setUp(c, relocation({ ...full, moves: names.map(p => [P + p, dir + p]) })); mCast(l, 'refuse', what, { ...gone0(P), ...under(dir, playFiles), [dir + links]: edited }, { tip: t }, { why }); };
into('RL10c', 'moves into one of the 42 closed studies', `${hist}alpha/`, /histor|closed|frozen|study|evidence|unit/i); into('RL10d', 'moves into rehearsals/, which is closed', `${O}rehearsals/alpha/`, /histor|closed|frozen|evidence|unit/i);
const bothThere = on(world, { [`${D}play.md`]: 'already here\n' }); other('RL11a', 'refuse', 'a `to` path already exists', {}, moved, { why: /exist|absent|present|replay|to\b/i }, bothThere);
other('RL11b', 'refuse', 'a `from` path does not exist', { moves: [...moves, [`${P}ghost.md`, `${D}ghost.md`]] }, moved, { why: /exist|absent|missing|from\b/i });
const badSum = on(world, { [P + digest]: `${sum('other')}  ${raw}\n` }); other('RL12', 'refuse', 'a moved digest does not match its file', {}, { ...moved, [D + digest]: `${sum('other')}  ${raw}\n` }, { why: /digest|sha256|match/i }, badSum);
// Q7
other('RL19a', 'refuse', 'the manifest declares an edit in a file that is not moved', { edits: [...edits, [consumer, [['plays/alpha/', D]]]] }, { ...moved, [consumer]: `${D}play.md\n` }, { why: /edit|moved|moves|consumer|manifest/i });
const sideLine = on(start, world.tree); { const t = setUp(MV, relocation({ ...full, baseline: sideLine })); mCast('RL19b', 'refuse', '`baseline` is not in the default branch\'s history, although its files are the same', moved, { tip: t }, { why: /baseline|history|default/i }); }
// ordered prefix pairs: the second pair acts on the result of the first
const chain = [['one/', 'two/'], ['two/', 'three/']], chainW = on(world, { [P + links]: 'one/f.md\n' }), chainM = { ...full, baseline: chainW, edits: [[P + links, chain]] }, chainTip = setUp(MV, relocation(chainM), chainW), chained = { ...moved, [D + links]: 'three/f.md\n' };
mCast('RL20a', 'pass', 'two prefix pairs, applied in the listed order', chained, { tip: chainTip }); mCast('RL20b', 'refuse', 'the same pairs, applied in the opposite order', { ...moved, [D + links]: 'two/f.md\n' }, { tip: chainTip }, { why: exact, control: 'RL20a' });
// landing: the edit must be invertible (RV11)
const uninvertible = (l, what, body, pre, w = on(world, { [P + links]: body })) => land(l, 'refuse', what, { [relPath]: relocation({ ...full, baseline: w, edits: [[P + links, pre]] }) }, { why: /invert|undo|undone|revers|restore|prefix/i }, w);
uninvertible('RV11a', 'an edited file already contains the new prefix', 'old/f.md new/g.md\n', [['old/', 'new/']]); uninvertible('RV11b', 'two pairs give two old prefixes the same new one', 'one/f.md two/f.md\n', [['one/', 'three/'], ['two/', 'three/']]);
land('RV11c', 'pass', 'control: two pairs that can be undone in the opposite order', { [relPath]: relocation(chainM) }, {}, chainW);
{ const body = 'See ../../../patterns/pool/f.md and ../../patterns/pool/f.md.\n', w = on(world, { [P + links]: body }), m = { ...full, baseline: w }, t = setUp(MV, relocation(m), w);
  mCast('RL21a', 'pass', 'the old prefix inside a longer path is replaced too', { ...moved, [D + links]: body.replaceAll(oldP, newP) }, { tip: t }, {}); mCast('RL21b', 'refuse', 'the old prefix inside a longer path is left alone', { ...moved, [D + links]: 'See ../../../patterns/pool/f.md and ../../../../patterns/pool/f.md.\n' }, { tip: t }, { why: exact, control: 'RL21a' }); }
// stale baseline: the PLAN fixes this word
const drift = change => on(mTip, change);
for (const [l, what, change] of [['a', 'a `from` path', { [`${P}play.md`]: 'newer\n' }], ['b', 'the edit target', { [P + links]: `${linkText}newer\n` }], ['c', 'a consumer', { [consumer]: 'newer\n' }], ['e', 'the mode of a `from` path', { [`${P}play.md`]: { mode: '100755', text: 'play\n' } }]]) mCast(`RL13${l}`, 'refuse', `the tip has changed ${what} since the baseline`, moved, { base: mTip, tip: drift(change) }, { why: l === 'e' ? /stale|mode/i : stale });
mCast('RL13d', 'pass', 'the tip has changed something unrelated', moved, { base: mTip, tip: drift({ [pat]: 'newer\n' }) });
const mR = on(mTip, moved), mSync = (l, expected, what, change, own = {}, why = stale) => { const t = drift(change); add(l, expected, what, syncTo(mR, t, { ...t.tree, ...moved, ...own }, { to: MV.rehearsal }), expected === 'refuse' ? { why, control: 'RL14a' } : { prints: MV }); };
mSync('RL14a', 'pass', 'a Sync with an unrelated tip change', { [pat]: 'newer\n' }); mSync('RL14b', 'refuse', 'a Sync that brings a changed `from` path', { [`${P}play.md`]: 'newer\n' }); mSync('RL14c', 'refuse', 'a Sync that brings a changed consumer', { [consumer]: 'newer\n' }); mSync('RL14d', 'refuse', 'a Sync that changes another path', { [pat]: 'newer\n' }, { [beta]: 'x\n' }, /outside|unchanged|manifest|differ/i);
const mSpent = mark(mReg(MV), 'spent'), mFile = file(MV.name), mClosed = on(mR, { [mFile]: mSpent }), mClose = (l, expected, what, b, more) => add(l, expected, what, close(b, { [mFile]: mSpent }, { to: MV.rehearsal, tip: mTip }), more);
mClose('RL15a', 'pass', 'Closing Casting', mR, { prints: MV }); add('RL15b', 'pass', 'Opening', open(mClosed, { from: MV.rehearsal, tip: mTip }), { prints: MV, route: /Opening/ });
add('RL15c', 'refuse', 'Opening without the mark', open(mR, { from: MV.rehearsal, tip: mTip }), { why: /spent|mark|clos/i, control: 'RL15b' }); add('RL15d', 'refuse', 'Opening with another path', open(on(mClosed, { [beta]: 'x\n' }), { from: MV.rehearsal, tip: mTip }), { why: /outside|manifest|exact|declared|match|differ/i, control: 'RL15b' });
const lateTip = drift({ [`${P}play.md`]: 'newer\n' }); add('RL15e', 'refuse', 'Opening after the tip changed a `from` path', { ...open(mClosed, { from: MV.rehearsal, tip: lateTip }), merge: { ...lateTip.tree, ...moved, [mFile]: mSpent } }, { why: stale, control: 'RL15b' });
mClose('RL8b', 'refuse', 'closing a Rehearsal that holds only some of the moves', on(mTip, some), { why: whole, control: 'RL15a' }); mClose('RL8c', 'refuse', 'closing a Rehearsal that holds one file more', on(mR, { [`${D}extra.md`]: '1\n' }), { why: /outside|manifest|exact|declared|match|differ/i, control: 'RL15a' });
const landedM = on(mTip, { ...moved, [mFile]: mSpent }), again = { ...MV, name: 'move-again', rehearsal: 'rehearsal/north/again' }, tipAgain = withReg(landedM, again), used = /consum|used|spent|replay|exist|absent|stale/i;
add('RL16a', 'refuse', 'after the Opening, the same Rehearsal', cast(landedM, { [beta]: '2\n' }, { to: MV.rehearsal, tip: landedM }), { why: live, control: 'RL5' }); add('RL16b', 'refuse', 'the used manifest under a new registration', cast(tipAgain, { [`${D}play.md`]: 'x\n' }, { to: again.rehearsal, tip: tipAgain }), { why: used, control: 'RL5' });
// --- RV: the reverse manifest (Q1)
const BK = { name: 'move-back', rehearsal: 'rehearsal/north/back', unit: `${relDir(P)}/move-back.json`, issue: 4721 }, flip = m => m.map(([a, b]) => [b, a]), backEdits = [[D + links, flip(prefixes)]];
const back = { ...gone0(D), ...under(P, playFiles) }, rev = (m = {}, w = landedM) => reverse({ baseline: w, moves: flip(moves), edits: backEdits, ...m }), bTip = setUp(BK, rev(), landedM);
const rvCast = (l, expected, what, m, change, o = {}, more = {}) => { const w = o.world ?? landedM, t = o.tip ?? (m ? setUp(o.as ?? BK, rev(m, w), w) : bTip); add(l, expected, what, cast(o.base ?? t, change, { to: (o.as ?? BK).rehearsal, tip: t }), expected === 'refuse' ? { control: 'RV1a', ...more } : more); };
rvCast('RV1a', 'pass', 'the exact reverse: Casting', null, back, {}, { prints: BK, route: /Casting/ }); land('RV1b', 'pass', 'its manifest lands by Rigging', { [BK.unit]: rev() }, { route: /Rigging/ }, landedM); add('RV1c', 'pass', 'its registration', mRegister(BK, on(landedM, { [BK.unit]: rev() })), { prints: BK });
const bDone = on(bTip, back), bFile2 = file(BK.name), bSpent = mark(mReg(BK), 'spent'), bClosed = on(bDone, { [bFile2]: bSpent });
add('RV1d', 'pass', 'its Closing Casting', close(bDone, { [bFile2]: bSpent }, { to: BK.rehearsal, tip: bTip }), { prints: BK }); add('RV1e', 'pass', 'its Opening', open(bClosed, { from: BK.rehearsal, tip: bTip }), { prints: BK, route: /Opening/ });
const inverse = /invers|revers|original|manifest|exact|match/i, twin = `${P}study-r.md`;
rvCast('RV2', 'refuse', 'an extra move', { moves: [...flip(moves), [`${hist}r.md`, twin]] }, { ...back, [`${hist}r.md`]: null, [twin]: files[`${hist}r.md`] ?? '1\n' }, {}, { why: inverse });
rvCast('RV3a', 'refuse', 'a missing move', { moves: flip(moves).filter(([a]) => a !== `${D}play.md`) }, (({ [`${D}play.md`]: x, [`${P}play.md`]: z, ...rest }) => rest)(back), {}, { why: inverse }); rvCast('RV3b', 'refuse', 'the edit is left out, so the file comes back edited', { edits: [] }, { ...back, [P + links]: edited }, {}, { why: inverse });
rvCast('RV4', 'refuse', 'an edit the original did not make', { edits: [...backEdits, [`${D}play.md`, [['play', 'game']]]] }, { ...back, [`${P}play.md`]: 'game\n' }, {}, { why: inverse });
rvCast('RV5a', 'refuse', 'a changed prefix pair', { edits: [[D + links, [[newP, '../patterns/']]]] }, { ...back, [P + links]: 'See ../patterns/pool/f.md.\n' }, {}, { why: inverse });
rvCast('RV6a', 'refuse', 'an edit of a file frozen at its original source', { edits: [...backEdits, [D + reh, [[oldP, '../patterns/']]]] }, { ...back, [P + reh]: 'record, ../patterns/pool/f.md\n' }, {}, { why: /evidence|frozen|protect|record|edit|invers|original|exact/i }); rvCast('RV6b', 'refuse', 'an edit of a raw record', { edits: [...backEdits, [D + raw, [[oldP, '../patterns/']]]] }, { ...back, [P + raw]: 'raw line, ../patterns/pool/f.md\n' }, {}, { why: /evidence|raw|frozen|protect|record|edit|invers|original|exact|digest/i });
const bent = { [`${D}play.md`]: 'corrected\n' }; rvCast('RV7a', 'refuse', 'a target changed after the reverse\'s baseline', null, back, { base: bTip, tip: on(bTip, bent) }, { why: stale });
{ const w = on(landedM, bent); rvCast('RV7b', 'refuse', 'a target changed between the move and the reverse\'s baseline', {}, { ...back, [`${P}play.md`]: 'corrected\n' }, { world: w }, { why: /stale|original|blob|match|produced/i }); rvCast('RV7c', 'refuse', 'the same, restoring the original bytes', {}, back, { world: w }, { why: /stale|original|blob|match|produced/i }); }
rvCast('RV7d', 'pass', 'the tip has changed something unrelated', null, back, { base: bTip, tip: on(bTip, { [pat]: 'newer\n' }) });
rvCast('RV8a', 'refuse', 'a file comes back executable', null, { ...back, [`${P}play.md`]: { mode: '100755', text: 'play\n' } }, {}, { why: mode }); rvCast('RV8b', 'refuse', 'an executable file comes back without its mode', null, { ...back, [P + tool]: 'run\n' }, {}, { why: mode });
const unspent = on(mTip, moved); rvCast('RV9a', 'refuse', 'the original\'s registration is live, not spent', {}, back, { world: unspent }, { why: /consum|spent|live|original/i }); rvCast('RV9b', 'refuse', 'the original was withdrawn, not spent', {}, back, { world: on(unspent, { [mFile]: mark(mReg(MV), 'withdrawn') }) }, { why: /consum|spent|withdrawn|original/i });
rvCast('RV9c', 'refuse', 'the original does not exist', { reverses: `${relDir(D)}/no-such.json` }, back, {}, { why: /original|revers|exist|missing|found|manifest/i });
// after the reversal the Play may move again under a new manifest; the first reverse and the first original stay used
const undone = on(bTip, { ...back, [bFile2]: bSpent }), M2 = { name: 'move-alpha-two', rehearsal: 'rehearsal/north/move-two', unit: `${relDir(D)}/move-alpha-two.json`, issue: 4722 }, second = w => relocation({ ...full, name: M2.name, baseline: w });
const m2Tip = setUp(M2, second(undone), undone), landed2 = on(m2Tip, { ...moved, [file(M2.name)]: mark(mReg(M2), 'spent') }), B2 = { name: 'move-back-two', rehearsal: 'rehearsal/north/back-two', unit: `${relDir(P)}/move-back-two.json`, issue: 4723 };
rvCast('RV10a', 'refuse', 'a second reverse of the same original, after the Play has moved again', { name: B2.name }, back, { world: landed2, as: B2 }, { why: /already|second|consum|used|revers|original/i, control: 'RV10b' }); rvCast('RV10b', 'pass', 'control: the reverse of the second move', { name: B2.name, reverses: M2.unit }, back, { world: landed2, as: B2 });
{ // ordered pairs come back in the opposite order
  const l = on(chainTip, { ...chained, [mFile]: mSpent }), chainBack = { ...back, [P + links]: 'one/f.md\n' }, e = p => ({ edits: [[D + links, p]] });
  rvCast('RV5b', 'pass', 'two pairs, reversed and in the opposite order', e(flip(chain).reverse()), chainBack, { world: l }); rvCast('RV5c', 'refuse', 'two pairs, reversed but in the original order', e(flip(chain)), chainBack, { world: l }, { why: inverse, control: 'RV5b' }); }
const lister = 'houses/inn/after.md', listed = on(landedM, { [lister]: `${D}play.md\n` }), lTip = setUp(BK, rev({ consumers: [lister] }, listed), listed);
rvCast('RV12a', 'pass', 'the reverse lists a consumer written after the move', null, back, { tip: lTip }); rvCast('RV12b', 'refuse', 'the tip has changed that consumer since', null, back, { base: lTip, tip: on(lTip, { [lister]: 'newer\n' }) }, { why: stale, control: 'RV12a' });
// --- MC: consumption is global to the manifest
const twice = withReg(mTip, again), mWhy = { why: /live|one registration|more than one|two|already|concurrent|names/i };
add('MC1', 'refuse', 'a second registration while the first is live', mRegister(again, mTip), { ...mWhy, control: 'RL2a' });
add('MC2a', 'refuse', 'a registration of a consumed manifest, under another commission', mRegister(again, landedM), { why: used, control: 'RL2a' }); add('MC3a', 'refuse', 'the same, after a reversal', mRegister(again, undone), { why: used, control: 'RL2a' });
{ const t = withReg(undone, again); add('MC3b', 'refuse', 'its Casting after a reversal, when every blob matches again', cast(t, moved, { to: again.rehearsal, tip: t }), { why: used, control: 'RL5' }); }
{ const t = on(landedM, { [BK.unit]: rev() }); add('MC4a', 'refuse', 'a reverse without its own registration', cast(t, back, { to: BK.rehearsal, tip: t }), { why: unreg, control: 'RV1a' }); add('MC4b', 'refuse', 'a reverse in the original\'s Rehearsal', cast(t, back, { to: MV.rehearsal, tip: t }), { why: live, control: 'RV1a' }); }
{ const c = { ...BK, unit: relPath }, t = withReg(landedM, c); add('MC4c', 'refuse', 'a reversal registered with the original manifest', cast(t, back, { to: BK.rehearsal, tip: t }), { why: /consum|used|spent|replay|exist|absent|stale|manifest/i, control: 'RV1a' }); }
mCast('MC5a', 'refuse', 'two live registrations: Casting', moved, { tip: twice }, mWhy); mCast('MC5b', 'refuse', 'the same, into the other Rehearsal', moved, { tip: twice, pr: { to: again.rehearsal } }, mWhy);
{ const r = on(twice, moved), t = on(twice, { [pat]: 'newer\n' }); add('MC5c', 'refuse', 'two live registrations: Sync', syncTo(r, t, { ...t.tree, ...moved }, { to: MV.rehearsal }), { ...mWhy, control: 'RL14a' }); add('MC5d', 'refuse', 'two live registrations: Closing Casting', close(r, { [mFile]: mSpent }, { to: MV.rehearsal, tip: twice }), { ...mWhy, control: 'RL15a' });
  add('MC5e', 'refuse', 'two live registrations: Opening', open(on(r, { [mFile]: mSpent }), { from: MV.rehearsal, tip: twice }), { ...mWhy, control: 'RL15b' }); }
{ const t = withReg(twice, again, 'withdrawn'); mCast('MC5f', 'pass', 'one of the two is withdrawn: the other may cast', moved, { tip: t }); }
const withdrawnTip = withReg(mTip, MV, 'withdrawn'); add('MC6a', 'pass', 'a new registration after a withdrawn, never spent one', mRegister(again, withdrawnTip), { prints: again }); { const t = withReg(withdrawnTip, again); mCast('MC6b', 'pass', 'its Casting', moved, { tip: t, pr: { to: again.rehearsal } }, { prints: again }); }
// moving without an authorized scope. Abstract case only: it stands for any Play whose move is not authorized.
const noMan = on(world, { [bFile]: bText }), alphaReg = on(world, { [aFile]: aText });
add('RL18a', 'refuse', 'moves a Play with no registration', cast(world, moved, { to: MV.rehearsal, tip: world }), { why: unreg, control: 'RL5' }); add('RL18b', 'refuse', 'moves it under an ordinary registration of its unit', cast(alphaReg, moved, { tip: alphaReg }), { why: /unit|scope|outside|manifest/i, control: 'RL5' });
add('RL18c', 'refuse', 'brings the manifest and the registration in the candidate', cast(noMan, { ...moved, [relPath]: relocation(full), [mFile]: mReg(MV) }, { to: MV.rehearsal, tip: noMan }), { why: unreg, control: 'RL5' });
const otherPlay = { [beta]: null, [`${O}evaluation/beta-play/f.md`]: files[beta] }; mCast('RL18d', 'refuse', 'moves another Play than the manifest names', otherPlay, {}, { why: /manifest|exact|declared|outside|match|differ/i }); add('RL18e', 'refuse', 'moves it through Rigging', record('', moved, { from: 'rigging/topic', tip: world }), { why: /unit|rigging|rehearsal|route|opening/i, control: 'RL1a' });
// --- N8: a relocated study is closed. Q8: its name is reserved from the moment the manifest lands
const newStudy = `${O}evaluation/preview-panel-new-study`, n8 = (made => unit => made[unit] ??= on(landedM, { [bFile]: reg(B.rehearsal, unit, B.issue) }))({}), study8 = (t, unit = D.slice(0, -1)) => record(B.name, { [bFile]: reg(B.rehearsal, unit, B.issue) }, { tip: t }), reserved = /reserv|histor|frozen|froze|closed|evidence|relocat|not a (registered )?unit|no unit|unit/i;
add('N8a', 'refuse', 'registers the relocated study', study8(landedM), { why: reserved, control: 'N8c' }); add('N8b', 'refuse', 'a Casting adds a file to it, its registration already on the tip', cast(n8(D.slice(0, -1)), { [`${D}more.md`]: '1\n' }, { to: B.rehearsal, tip: n8(D.slice(0, -1)) }), { why: reserved, control: 'N8d' });
add('N8c', 'pass', 'registers a genuinely new study on the same tip', study8(landedM, newStudy)); add('N8d', 'pass', 'a Casting adds a file to the new study', cast(n8(newStudy), { [`${newStudy}/run-1.md`]: '1\n' }, { to: B.rehearsal, tip: n8(newStudy) }));
for (const [l, what, t] of [['e', 'its manifest is registered, not yet moved', mTip], ['f', 'its manifest has only landed', mOnly], ['g', 'its manifest was withdrawn', withdrawnTip], ['h', 'its move was reversed', undone]]) add(`N8${l}`, 'refuse', `registers the reserved study name: ${what}`, study8(t), { why: reserved, control: 'N8c' });
add('N8i', 'pass', 'registers the Play again after the reversal: a Play is not a study', study8(undone, 'plays/alpha'));
{ const t = drift({ [`${P}play.md`]: 'newer\n' }), fresh = withReg(t, MV, 'withdrawn'), text2 = second(fresh); land('N8j', 'pass', 'a new manifest for the same destination, after a stale baseline', { [M2.unit]: text2 }, {}, fresh); const s = setUp(M2, text2, fresh); mCast('N8k', 'pass', 'its Casting', { ...moved, [`${D}play.md`]: 'newer\n' }, { tip: s, pr: { to: M2.rehearsal } }, { prints: M2 }); }
land('N8l', 'pass', 'a new manifest for the same destination, after a reversal', { [M2.unit]: second(undone) }, {}, undone); mCast('N8m', 'pass', 'its Casting', moved, { tip: m2Tip, pr: { to: M2.rehearsal } }, { prints: M2 });
// --- transition: three copies become one shared asset
const skills3 = ['khai-x', 'khai-y', 'khai-z'], copy = s => `${O}skills/${s}/references/sourcebook.md`, meta = s => `${O}skills/${s}/manifest.json`, shared = `${O}shared/sourcebook/sourcebook.md`, readme = `${O}skills/README.md`;
const tWorld = on(world, Object.fromEntries([...skills3.flatMap(s => [[copy(s), 'guide\n'], [meta(s), '{}\n']]), [readme, 'keep three copies\n']]));
const change3 = Object.fromEntries([...skills3.flatMap(s => [[copy(s), null], [meta(s), '{ "shared": ["sourcebook"] }\n']]), [shared, 'guide\n'], [readme, null]]);
const tTip = setUp(TR, transition(tWorld, change3), tWorld), tCast = (l, expected, what, change, o = {}, more = {}) => add(l, expected, what, cast(o.base ?? o.tip ?? tTip, change, { to: (o.as ?? TR).rehearsal, tip: o.tip ?? tTip }), expected === 'refuse' ? { why: /manifest|exact|declared|match|differ|outside/i, control: 'TR2', ...more } : more);
land('TR1', 'pass', 'a transition manifest lands by Rigging', { [traPath]: transition(tWorld, change3) }, { route: /Rigging/ }, tWorld);
tCast('TR2', 'pass', 'exactly the manifest, across four units and skills/README.md', change3, {}, { prints: TR }); tCast('TR3a', 'refuse', 'one file differs by one byte', { ...change3, [shared]: 'Guide\n' }); tCast('TR3b', 'refuse', 'one path more', { ...change3, [`${O}shared/sourcebook/more.md`]: '1\n' }); tCast('TR3c', 'refuse', 'one path is left out', { ...change3, [copy('khai-z')]: 'guide\n' });
tCast('TR4a', 'refuse', 'the tip has changed one of its paths', change3, { base: tTip, tip: on(tTip, { [copy('khai-y')]: 'guide, newer\n' }) }, { why: stale }); tCast('TR4b', 'pass', 'the tip has changed something unrelated', change3, { base: tTip, tip: on(tTip, { [pat]: 'newer\n' }) });
{ const t = on(tWorld, { [bFile]: reg(B.rehearsal, `${O}skills/khai-x`, B.issue) }); add('TR5', 'refuse', 'the same change under one Skill\'s registration', cast(t, change3, { to: B.rehearsal, tip: t }), { why: scope, control: 'TR2' }); }
const tSpent = mark(mReg(TR), 'spent'), tFile = file(TR.name), tDone = on(tTip, change3), tClosed = on(tDone, { [tFile]: tSpent }), tLanded = on(tTip, { ...change3, [tFile]: tSpent });
add('TR6a', 'pass', 'Closing Casting', close(tDone, { [tFile]: tSpent }, { to: TR.rehearsal, tip: tTip }), { prints: TR }); add('TR6b', 'pass', 'Opening', open(tClosed, { from: TR.rehearsal, tip: tTip }), { prints: TR }); add('TR6c', 'refuse', 'Opening without the mark', open(tDone, { from: TR.rehearsal, tip: tTip }), { why: /spent|mark|clos/i, control: 'TR6b' });
const T2 = { ...TR, name: 'sourcebook-again', rehearsal: 'rehearsal/north/again' }, tAgain = withReg(tLanded, T2);
add('TR7a', 'refuse', 'after the Opening, the same Rehearsal', cast(tLanded, { [shared]: 'x\n' }, { to: TR.rehearsal, tip: tLanded }), { why: live, control: 'TR2' }); tCast('TR7b', 'refuse', 'the used manifest under a new registration', { [shared]: 'x\n' }, { as: T2, tip: tAgain }, { why: used });
const own = (l, expected, what, change, more, extra) => { const t = setUp(TR, transition(tWorld, change, extra), tWorld); tCast(l, expected, what, change, { tip: t }, more); }, skillY = `${O}skills/khai-y/notes.md`;
own('TR8a', 'refuse', 'the manifest edits historical evidence', { [`${hist}r.md`]: '2\n', [skill]: '2\n' }, { why: ev }); own('TR8b', 'refuse', 'the manifest edits a frozen folder', { [`${O}material/commons/play.md`]: '2\n', [skill]: '2\n' }, { why: /evidence|protect|frozen|unit/i }); own('TR8c', 'refuse', 'the manifest adds a file to a closed study', { [`${hist}new.md`]: '2\n', [skill]: '2\n' }, { why: /histor|closed|frozen|evidence|study|protect/i });
own('TR9a', 'refuse', 'a transition within one unit (Q10)', { [skill]: '2\n' }, { why: /two|unit|several|ordinary|one/i }); own('TR9b', 'refuse', 'a transition that also changes delivery/ (Q10)', { [skill]: '2\n', [skillY]: '1\n', 'delivery/x.md': '2\n' }, { why: /delivery|rigging/i, control: 'TR9c' }); own('TR9c', 'pass', 'control: two units, without delivery/', { [skill]: '2\n', [skillY]: '1\n' });
{ const c = { ...TR, unit: `${relDir(`${O}shared/sourcebook/`)}/one-sourcebook.json` }, t = setUp(c, transition(tWorld, change3), tWorld); tCast('TR10', 'refuse', 'a transition filed under relocations/', change3, { tip: t }, { why: /relocation|transition|manifest|schema|kind|moves/i }); }
own('TR11a', 'refuse', '`units` leaves out a unit that the changes touch', { [skill]: '2\n', [skillY]: '1\n', [shared]: '1\n' }, { why: /unit/i, control: 'TR9c' }, { units: [`${O}skills/khai-x`, `${O}skills/khai-y`] });
{ const plain = { [skill]: '2\n', [skillY]: '1\n' }, t = setUp(TR, transition(tWorld, plain), tWorld); tCast('TR12', 'refuse', 'a changed file also becomes executable', { ...plain, [skillY]: { mode: '100755', text: '1\n' } }, { tip: t }, { why: mode, control: 'TR9c' }); }
// --- TB: rollback of a transition is a new transition that names the original
const tBack3 = Object.fromEntries(Object.keys(change3).map(p => [p, tWorld.tree[p] ?? null])), TB = { name: 'three-copies', rehearsal: 'rehearsal/north/three', unit: 'delivery/transitions/three-copies.json', issue: 4731 };
const tbTip = (change = tBack3, extra = {}, w = tLanded, c = TB) => setUp(c, transition(w, change, { name: c.name, units: unitsOf(change3), reverses: traPath, ...extra }), w), tbCast = (l, expected, what, change, t, more, as = TB) => tCast(l, expected, what, change, { tip: t, as }, expected === 'refuse' ? { control: 'TB1a', ...more } : more);
tbCast('TB1a', 'pass', 'before and after swapped: Casting', tBack3, tbTip(), { prints: TB }); land('TB1b', 'pass', 'its manifest lands by Rigging', { [TB.unit]: transition(tLanded, tBack3, { name: TB.name, units: unitsOf(change3), reverses: traPath }) }, { route: /Rigging/ }, tLanded);
const partBack = (({ [readme]: x, ...rest }) => rest)(tBack3), otherBack = { ...tBack3, [copy('khai-x')]: 'another guide\n' }, moreBack = { ...tBack3, [skill]: '2\n' };
tbCast('TB2', 'refuse', 'one path of the original is missing', partBack, tbTip(partBack), { why: inverse }); tbCast('TB3', 'refuse', 'one path is restored with other bytes', otherBack, tbTip(otherBack), { why: inverse }); tbCast('TB4', 'refuse', 'one path more than the original', moreBack, tbTip(moreBack), { why: inverse });
{ const w = on(tTip, change3); tbCast('TB5', 'refuse', 'the original is not consumed', tBack3, tbTip(tBack3, {}, w), { why: /consum|spent|live|original/i }); }
const tUndone = on(tbTip(), { ...tBack3, [file(TB.name)]: mark(mReg(TB), 'spent') });
{ const t = withReg(tUndone, T2); tCast('TB6a', 'refuse', 'the original again after its rollback, when every blob matches again (Q9)', change3, { as: T2, tip: t }, { why: used }); add('TB6b', 'refuse', 'its registration', mRegister(T2, tUndone), { why: used, control: 'RL2a' }); }
{ // adopted again under a new manifest: the first rollback cannot name the first original twice
  const N = { name: 'sourcebook-two', rehearsal: 'rehearsal/north/two', unit: 'delivery/transitions/sourcebook-two.json', issue: 4732 }, n = setUp(N, transition(tUndone, change3, { name: N.name }), tUndone), done = on(n, { ...change3, [file(N.name)]: mark(mReg(N), 'spent') }), Z = { name: 'three-copies-two', rehearsal: 'rehearsal/north/three-two', unit: 'delivery/transitions/three-copies-two.json', issue: 4733 };
  tCast('TB7a', 'pass', 'adopted again under a new manifest', change3, { as: N, tip: n }); tbCast('TB7b', 'refuse', 'a second rollback of the first original', tBack3, tbTip(tBack3, {}, done, Z), { why: /already|second|consum|used|revers|original/i, control: 'TB7c' }, Z); tbCast('TB7c', 'pass', 'control: the rollback of the second one', tBack3, tbTip(tBack3, { reverses: N.unit }, done, Z), {}, Z); }
// --- found while breaking rigging/r2-manifests @ 75147cc
{ // RV13: a landed reverse that can no longer be used must not block a correct one
  const R1 = { [BK.unit]: rev({ consumers: [lister] }, listed) }, B3 = { ...BK, name: 'move-back-new', rehearsal: 'rehearsal/north/back-new', unit: `${relDir(P)}/move-back-new.json`, issue: 4724 };
  const unregistered = on(listed, { ...R1, [lister]: `${D}play.md, newer\n` }), withdrawnR = on(withReg(on(listed, R1), BK, 'withdrawn'), { [lister]: `${D}play.md, newer\n` });
  land('RV13a', 'pass', 'the first reverse went stale by a consumer and was never registered: a new reverse lands', { [B3.unit]: rev({ name: B3.name, consumers: [lister] }, unregistered) }, {}, unregistered);
  land('RV13b', 'pass', 'the same, after the first one was registered and withdrawn', { [B3.unit]: rev({ name: B3.name, consumers: [lister] }, withdrawnR) }, {}, withdrawnR);
  rvCast('RV13c', 'pass', 'its Casting', { name: B3.name, consumers: [lister] }, back, { world: withdrawnR, as: B3 });
}
{ // RV14: undone "only by a reverse manifest"
  const c = { name: 'plain-back', rehearsal: 'rehearsal/north/plain', unit: `${relDir(P)}/plain-back.json`, issue: 4725 }, t = setUp(c, relocation({ name: c.name, baseline: landedM, moves: flip(moves) }), landedM);
  add('RV14', 'refuse', 'an ordinary relocation moves the files back, so the edited link stays edited', cast(t, { ...back, [P + links]: edited }, { to: c.rehearsal, tip: t }), { why: /reverse|closed study/i, control: 'RV1a' });
}
land('RL22', 'refuse', 'a consumer that does not exist at the baseline', { [relPath]: relocation({ ...full, consumers: ['houses/inn/lsit.md'] }) }, { why: /consumer|exist|missing|absent/i });
{ const t = drift({ [`${P}new.md`]: 'new\n' }); mCast('RL23a', 'refuse', 'the source folder has gained a file since the baseline', moved, { base: mTip, tip: t }, { why: stale }); }
{ // the whole folder moves, so a file added there is stale; a neighbour in the parent folder is not in it
  const alone1 = on(world, { [beta]: null }), only1 = { ...full, baseline: alone1 }, t = setUp(MV, relocation(only1), alone1), next = on(t, { 'plays/gamma/play.md': 'another play\n' });
  mCast('RL23b', 'pass', 'control: the only Play left in plays/ moves', moved, { tip: t }); mCast('RL23c', 'pass', 'the same, and a new Play has opened since the baseline', moved, { base: t, tip: next }, {});
  const only2 = change => on(t, change);
  mCast('RL23f', 'pass', 'the same, and a new Play whose name starts like the moved one', moved, { base: t, tip: only2({ 'plays/alpha-two/play.md': 'another play\n' }) }); mCast('RL23g', 'refuse', 'the last Play moves, and gains a file itself', moved, { base: t, tip: only2({ [`${P}new/late.md`]: 'late\n' }) }, { why: stale, control: 'RL23b' });
  mCast('RL23h', 'refuse', 'the same file and a new Play together', moved, { base: t, tip: only2({ 'plays/gamma/play.md': 'another play\n', [`${P}late.md`]: 'late\n' }) }, { why: stale, control: 'RL23c' });
  { const gone = on(t, moved), other = only2({ 'plays/gamma/play.md': 'another play\n' }); add('RL23i', 'pass', 'a Sync brings the new Play into the Rehearsal of the last one', syncTo(gone, other, { ...other.tree, ...moved }, { to: MV.rehearsal })); }
  const u = drift({ [`${P}raw/late.md`]: 'late\n' }); mCast('RL23d', 'refuse', 'a file added deeper in the source folder', moved, { base: mTip, tip: u }, { why: stale });
  const part = moves.filter(([a]) => a !== `${P}play.md`), partMoved = (({ [`${P}play.md`]: x, [`${D}play.md`]: y, ...rest }) => rest)(moved), pTip = setUp(MV, relocation({ ...full, moves: part }));
  mCast('RL23e', 'pass', 'only part of the folder moves, and a file is added beside the part that stays', partMoved, { base: pTip, tip: on(pTip, { [`${P}new.md`]: 'new\n' }) });
}
{ // TB8: a transition that lands can be undone
  const study = `${O}evaluation/preview-panel-study/result.md`, raw2 = `${O}skills/khai-y/raw/record.md`;
  for (const [l, what, p] of [['a', 'adds a file to a new study', study], ['b', 'adds a raw record', raw2]]) {
    const change = { [skill]: '2\n', [skillY]: '1\n', [p]: '1\n' }, first = setUp(TR, transition(tWorld, change), tWorld), done = on(first, { ...change, [tFile]: tSpent }), undo = Object.fromEntries(Object.keys(change).map(q => [q, tWorld.tree[q] ?? null]));
    tCast(`TB8${l}1`, 'pass', `a transition ${what}`, change, { tip: first });
    tCast(`TB8${l}2`, 'pass', 'its exact rollback', undo, { as: TB, tip: setUp(TB, transition(done, undo, { name: TB.name, units: unitsOf(change), reverses: traPath }), done) });
  }
}
{ // TB9: the exception for protected paths covers the exact rollback only
  const study = `${O}evaluation/preview-panel-study/result.md`, change = { [skill]: '2\n', [skillY]: '1\n', [study]: '1\n' }, first = setUp(TR, transition(tWorld, change), tWorld), done = on(first, { ...change, [tFile]: tSpent }), undo = { [skill]: tWorld.tree[skill] ?? null, [skillY]: tWorld.tree[skillY] ?? null, [study]: null };
  const go = (l, what, c, extra, w, more) => tCast(l, 'refuse', what, c, { as: TB, tip: setUp(TB, transition(w, c, { name: TB.name, units: unitsOf(c), ...extra }), w) }, { control: 'TB8a2', ...more });
  go('TB9a', 'the same deletion without `reverses`', undo, {}, done, { why: ev }); go('TB9b', 'the rollback also deletes a historical record', { ...undo, [`${hist}r.md`]: null }, { reverses: traPath }, done, { why: /evidence|protect|frozen|invers|swap|exact|original/i });
  go('TB9c', 'the rollback edits the added file instead of deleting it', { ...undo, [study]: '2\n' }, { reverses: traPath }, done, { why: /evidence|protect|frozen|invers|swap|exact|original/i }); go('TB9d', 'the original is not consumed', undo, { reverses: traPath }, on(first, change), { why: /consum|spent|live|original/i });
}

// ---------------------------------------------------------------- running
const checkerDir = new Map();
function dirFor(units) { if (!checkerDir.has(units)) { const d = join(root, `check-${checkerDir.size}`); mkdirSync(d); writeFileSync(join(d, 'check.mjs'), checkerText); writeFileSync(join(d, 'units.json'), units); checkerDir.set(units, d); } return checkerDir.get(units); }
function run(probe, k) {
  const { from, to, base, head, merge, tip: t, fork: isFork, refs = {}, noTip, def = 'main' } = probe.pr, cwd = join(root, `r${k}`), dot = join(cwd, '.git');
  const m = merge ? commit(merge, base, head) : mergeOf(base, head);
  for (const d of ['objects/info', 'refs']) mkdirSync(join(dot, d), { recursive: true });
  writeFileSync(join(dot, 'objects/info/alternates'), [join(store, '.git/objects'), realObjects].filter(Boolean).join('\n') + '\n');
  writeFileSync(join(dot, 'config'), '[core]\n\trepositoryformatversion = 0\n\tbare = false\n'); writeFileSync(join(dot, 'HEAD'), `${base.sha}\n`);
  const all = { ...(noTip ? {} : { [`refs/remotes/origin/${def}`]: t.sha }), ...(to === def ? {} : { [`refs/remotes/origin/${to}`]: base.sha }), ...(isFork ? {} : { [`refs/remotes/origin/${from}`]: head.sha }) };
  for (const [name, c] of Object.entries(refs)) all[name.startsWith('../') ? `refs/remotes/${name.slice(3)}` : `refs/remotes/origin/${name}`] = c.sha;
  writeFileSync(join(dot, 'packed-refs'), Object.entries(all).sort(([a], [b]) => (a < b ? -1 : 1)).map(([name, sha]) => `${sha} ${name}\n`).join(''));
  if (!noTip) { mkdirSync(join(dot, 'refs/remotes/origin'), { recursive: true }); writeFileSync(join(dot, 'refs/remotes/origin/HEAD'), `ref: refs/remotes/origin/${def}\n`); }
  const repo = { id: 1, full_name: 'probe/khai', default_branch: def, fork: false }, event = join(root, `e${k}.json`);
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
const current = cases.filter(p => !p.until || at(p.until) > at(step)), isLater = p => at(p.since) > at(step);
const wanted = !only ? current : current.filter(p => only.includes(p.id) || cases.some(q => only.includes(q.id) && q.control === p.label));
const queue = wanted.map((p, k) => () => run(p, k));
await Promise.all(Array.from({ length: Math.max(2, Math.min(8, availableParallelism())) }, async () => { while (queue.length) await queue.shift()(); }));

// ---------------------------------------------------------------- judging
const reasonText = out => out.replace(/<[^>\n]*>/g, ''); // placeholders such as <unit> are not a reason
const shows = (out, c) => [c.name, c.unit, String(c.issue)].filter(x => !out.includes(x));
for (const p of wanted) {
  if (isLater(p)) { p.result = 'LATER'; continue; }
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
  const passing = wanted.filter(p => p.result === 'ok' && p.expected === 'pass' && named(p)), silent = passing.filter(p => shows(p.out, A).length);
  const add2 = (label, ok, what) => { const p = { label, id: label, expected: 'prints', actual: ok ? 'prints' : 'silent', result: ok ? 'ok' : 'FAIL', what }; wanted.push(p); console.log(line(p)); };
  add2('V1', passing.length > 0 && !silent.length, `every passing verdict prints commission, unit and issue (${passing.length} seen${silent.length ? `, silent: ${silent.map(p => p.label).join(' ')}` : ''})`);
  add2('V2', probes.get('C3').actual === 'refuse' && !shows(probes.get('C3').out, A).length, 'a refusal prints them too (C3)');
}
const ids = [...new Set(wanted.map(p => p.id))], of = id => wanted.filter(p => p.id === id && !['AMBIGUOUS', 'LATER'].includes(p.result)), scored = ids.filter(id => of(id).length), bad = scored.filter(id => of(id).some(p => p.result === 'FAIL'));
const amb = wanted.filter(p => p.result === 'AMBIGUOUS');
console.log(`\n${scored.length} cases scored (${wanted.filter(p => !['AMBIGUOUS', 'LATER'].includes(p.result)).length} checks): ${scored.length - bad.length} pass, ${bad.length} fail. ${amb.length} checks are AMBIGUOUS and not scored.`);
const waiting = wanted.filter(p => p.result === 'LATER');
if (waiting.length) console.log(`${waiting.length} checks are LATER: ${steps.slice(at(step) + 1).map(x => `${waiting.filter(p => p.since === x).length} for ${x}`).join(', ')}. Use --step once that step is under test.`);
if (bad.length) console.log(`Failing cases: ${bad.join(' ')}`);
if (amb.length) console.log(`\nAMBIGUOUS\n${amb.map(p => `${p.label.padEnd(5)} got ${String(p.actual).padEnd(8)} ${p.what}\n        ${p.note}`).join('\n')}`);
process.exitCode = bad.length ? 1 : 0;
