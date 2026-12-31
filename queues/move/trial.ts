// The trial of the move on a copy of both queues. It copies one state of the repository into a new folder, moves and lands
// everything there, and lets things go wrong on purpose. It stops at the first thing that isn't as it should be. Nothing
// leaves the folder: the copy has no address of the real repository.
//   node trial.ts <clone with the queues> <commit of the switch> <new folder> [<repertoire> <communication> <commission>]
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [source, switched, target, ...exact] = process.argv.slice(2);
if (!target || existsSync(target)) throw new Error('usage: node trial.ts <clone with the queues> <commit of the switch> <new folder> [<repertoire> <communication> <commission>]');
const root = resolve(target);
const [remote, cwd] = [join(root, 'origin.git'), join(root, 'clone')];
mkdirSync(root, { recursive: true });
// One fixed time for every commit of the trial, so that each machine gets the same trees.
const when = '2026-12-31T23:50:00Z';
const env = { ...process.env, GIT_AUTHOR_DATE: when, GIT_COMMITTER_DATE: when, GIT_AUTHOR_NAME: 'Trial', GIT_AUTHOR_EMAIL: 'trial@example.invalid', GIT_COMMITTER_NAME: 'Trial', GIT_COMMITTER_EMAIL: 'trial@example.invalid' };
const run = (command: string, args: string[], input?: string, at = cwd, more = {}) => {
  const { status, stdout, stderr } = spawnSync(command, args, { cwd: at, input, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...env, ...more } });
  return { status, stdout, stderr };
};
const git = (...args: string[]) => execFileSync('git', args, { cwd, env, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const [post, items, home] = ['queue/communication', 'queue/commission', 'repertoire'];
const old = { [post]: 'refs/remotes/origin/queue/communication', [items]: 'refs/remotes/origin/queue/commission' };
const from = (ref: string) => execFileSync('git', ['-C', source, 'rev-parse', '--verify', `${ref}^{commit}`], { encoding: 'utf8' }).trim();
const [base, letters, commissions] = [exact[0] ?? 'refs/remotes/origin/repertoire', exact[1] ?? old[post], exact[2] ?? old[items]].map(from);

execFileSync('git', ['init', '-q', '--bare', remote]);
execFileSync('git', ['-C', source, '-c', 'push.negotiate=false', 'push', '-q', remote, `${base}:refs/heads/${home}`, `${letters}:refs/heads/${post}`, `${commissions}:refs/heads/${items}`, `${from(switched)}:refs/heads/switch`]);
execFileSync('git', ['-C', remote, 'symbolic-ref', 'HEAD', `refs/heads/${home}`]);
execFileSync('git', ['clone', '-q', '-c', 'core.autocrlf=false', remote, cwd]);

let number = 0;
const pages: string[] = [];
const tell = (what: string) => { pages.push(what); console.log(what); };
const step = (title: string) => tell(`\n## ${++number}. ${title}\n`);
const tip = (branch: string) => git('rev-parse', `refs/remotes/origin/${branch}`);
const fetch = () => git('fetch', '-q', '--prune', 'origin');
const push = (commit: string, branch: string) => { const result = run('git', ['push', '-q', 'origin', `${commit}:refs/heads/${branch}`]); fetch(); return result; };
/** A plain commit on a branch, with files added or taken out. */
const commitOn = (parent: string, files: Record<string, string>) => {
  git('checkout', '-q', '-f', '--detach', parent);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), text);
    git('add', '--', path);
  }
  git('commit', '-qm', 'A late one');
  const made = git('rev-parse', 'HEAD');
  git('checkout', '-q', '-f', '--detach', tip(home));
  return made;
};
const merge = (branch: string, other: string) => {
  git('checkout', '-q', '-f', '--detach', branch);
  git('merge', '-q', '--no-ff', '--no-edit', other);
  const made = git('rev-parse', 'HEAD');
  git('checkout', '-q', '-f', '--detach', tip(home));
  return made;
};
/** Lets the real check judge the pull request of a branch into the default branch, as GitHub does it. */
const judge = (branch: string) => {
  const [into, head] = [tip(home), tip(branch)];
  const test = git('commit-tree', git('merge-tree', '--write-tree', into, head).split('\n')[0], '-p', into, '-p', head, '-m', 'test merge');
  const event = join(root, 'event.json');
  writeFileSync(event, JSON.stringify({ number: 700, repository: { default_branch: home }, pull_request: { base: { ref: home, sha: into, repo: { id: 1 } }, head: { ref: branch, sha: head, repo: { id: 1 } } } }));
  const { status, stdout, stderr } = run('node', ['delivery/check.mjs'], undefined, cwd, { GITHUB_EVENT_PATH: event, GITHUB_SHA: test });
  return { passed: status === 0, said: (status === 0 ? stdout : stderr).trim().split('\n').at(-1)!, test };
};
const land = (branch: string) => {
  const verdict = judge(branch);
  assert.ok(verdict.passed, verdict.said);
  tell(`- The check says: \`${verdict.said}\``);
  assert.equal(push(verdict.test, home).status, 0);
  git('checkout', '-q', '-f', '--detach', tip(home));
};
const names = join(here, 'names.json');
const move = (which: string, file = names) => {
  const { status, stdout, stderr } = run('node', [join(here, 'move.ts'), which, '--names', file]);
  assert.ok(status === 0 || status === 2, stderr);
  return { status, commit: /^Commit: (\w+)$/m.exec(stdout)?.[1], tree: /^Tree: (\w+)$/m.exec(stdout)?.[1], moved: Number(/^Moved: (\d+)$/m.exec(stdout)?.[1] ?? 0), stdout, left: stderr.trim() };
};
const account = (which: string) => run('node', [join(here, 'move.ts'), 'account', which]).stdout.trim();
const lastLine = (text: string) => text.split('\n').at(-1)!;
const list = (branch: string, folder: string) => git('ls-tree', '-r', '--name-only', branch, '--', `${folder}/`).split('\n').filter(Boolean);
const page = (branch: string, path: string) => git('show', `${branch}:${path}`);
/** All texts under a folder at once, byte for byte. */
const textsAt = (commit: string, folder: string): Map<string, string> => {
  const entries = git('ls-tree', '-r', commit, '--', `${folder}/`).split('\n').filter(Boolean).map(line => line.split(/[ \t]/));
  const answer = execFileSync('git', ['cat-file', '--batch'], { cwd, env, input: `${entries.map(([, , blob]) => blob).join('\n')}\n`, maxBuffer: 1 << 28 });
  let at = 0;
  return new Map(entries.map(([, , , path]) => {
    const end = answer.indexOf(10, at);
    const start = end + 1;
    at = start + Number(answer.toString('latin1', at, end).split(' ')[2]) + 1;
    return [path, answer.toString('latin1', start, at - 1)];
  }));
};
const field = (text: string, name: string) => new RegExp(`^${name}: (.*)$`, 'm').exec(text)?.[1];
const isOld = (path: string) => /^company\/post\/[a-z-]+\/\d{4}-/.test(path) || /^delivery\/items\/company\/\d+\//.test(path);

tell(`# The trial of the move\n\nCopied: \`${home}\` at \`${base}\`, \`${post}\` at \`${letters}\`, \`${items}\` at \`${commissions}\`. The switch has the tree \`${execFileSync('git', ['-C', source, 'rev-parse', `${from(switched)}^{tree}`], { encoding: 'utf8' }).trim()}\`. Node ${process.version} on ${process.platform}.`);

step('The switch lands, and the old form can\'t');
assert.equal(push(merge(tip(home), 'refs/remotes/origin/switch'), home).status, 0);
git('checkout', '-q', '-f', '--detach', tip(home));
for (const branch of [post, items]) {
  assert.equal(push(merge(tip(branch), tip(home)), branch).status, 0);
  const { passed, said } = judge(branch);
  assert.ok(!passed && /can't be delivered/.test(said), said);
  tell(`- ${branch}: \`${said.slice(0, 160)}…\``);
}

step('The letters move, and two late ones come in between');
const before = { [post]: list(tip(post), 'company/post'), [items]: list(tip(items), 'delivery/items') };
const planned = move('letters');
const day = /^company\/post\/[a-z-]+\/(\d{4}-\d\d\/\d\d)-/.exec(before[post].findLast(isOld)!)![1];
const late = (sender: string, title: string, action: string, under = '') => `Position: ${sender}, late | ${title} | ${action}\n${under}\nThis one came late.\n`;
const lateLetter = `company/post/critic/${day}-tech-table-90.md`;
assert.equal(push(commitOn(tip(post), { [lateLetter]: late('Tech Table', 'a late question', 'for Critic: answer it') }), post).status, 0);
const refused = push(planned.commit!, post);
assert.notEqual(refused.status, 0);
tell('- A letter in the old form was pushed after the program had run. Git refused the moved state, and nothing was overwritten.');
const second = move('letters');
assert.equal(second.moved, planned.moved + 1);
assert.equal(push(second.commit!, post).status, 0);
tell(`- A second run took it in: ${second.moved} letters moved, ${second.left || 'none left'}.`);
const lateAnswer = `company/post/tech-table/${day}-critic-90.md`;
assert.equal(push(commitOn(tip(post), { [lateAnswer]: late('Critic', 'a late answer', 'for the record', `Answers: critic/${day}-tech-table-90\n`) }), post).status, 0);
const third = move('letters');
assert.equal(third.moved, 1);
assert.equal(push(third.commit!, post).status, 0);
const [question, answer] = [second, third].map(({ stdout }, at) => page(tip(post), new RegExp(`^${[lateLetter, lateAnswer][at]} -> (\\S+)`, 'm').exec(stdout)![1]));
assert.equal(field(answer, 'answers'), `[${field(question, 'id')}]`);
tell('- An answer in the old form came after the move. A third run moved only that one, and it leads to the letter it answers.');
assert.equal(move('letters').moved, 0);
tell('- A fourth run found nothing to do.');
const verified = run('node', [join(here, 'move.ts'), 'verify', second.commit!, '--names', names]);
assert.equal(verified.status, 0, verified.stderr);
tell(`- Made again from its parent: \`${verified.stdout.trim()}\``);

step('The commissions move');
const first = move('commissions');
assert.equal(first.status, 0, first.left);
assert.equal(push(first.commit!, items).status, 0);
tell(`- ${first.moved} records moved, none left. ${/^New, for open registrations: \d+$/m.exec(first.stdout)![0]}.`);
const again = run('node', [join(here, 'move.ts'), 'verify', first.commit!, '--names', names]);
assert.equal(again.status, 0, again.stderr);
tell(`- Made again from its parent: \`${again.stdout.trim()}\``);
for (const [branch, folder] of [[post, 'company/post'], [items, 'delivery/items']]) {
  const files = textsAt(tip(branch), folder);
  assert.ok(files.size && ![...files.keys()].some(isOld));
  assert.equal(git('diff', '--name-only', tip(home), tip(branch), '--', '.', `:!${folder}`), '');
  assert.equal(git('merge-base', branch === post ? letters : commissions, tip(branch)), branch === post ? letters : commissions);
  // Every old text is found again, byte for byte, at the end of exactly one new file.
  const texts = [...files.values()].map(text => text.replace(/^---\n[^]*?\n---\n\n/, ''));
  for (const [path, was] of textsAt(branch === post ? letters : commissions, folder)) {
    const at = texts.indexOf(was);
    assert.ok(at >= 0, path);
    texts.splice(at, 1);
  }
  tell(`- ${branch}: all ${before[branch].length} old texts are there word for word, no other file differs from \`${home}\`, and the old commits are still in its history.`);
}

step('First proof: two registrations with one issue number');
const registrations = list(tip(home), 'delivery/commissions').filter(path => path.endsWith('.json')).map(path => ({ path, ...JSON.parse(page(tip(home), path)) })).filter(({ spent, withdrawn }) => !spent && !withdrawn);
const taken = list(tip(items), 'delivery/items').length ? [...textsAt(tip(items), 'delivery/items')].filter(([path]) => path.endsWith('/1.md')).map(([path, text]) => ({ path, text })) : [];
const seen = new Set<string>();
tell('| Registration | Issue | Its commission | Identity | formerly |\n|---|---:|---|---|---|');
for (const { path, issue, unit } of registrations) {
  const name = path.slice('delivery/commissions/'.length, -5);
  const mine = taken.filter(({ text }) => field(text, 'formerly') === `"issue ${issue}, registration ${name}"`);
  assert.equal(mine.length, 1, name);
  const id = field(mine[0].text, 'commission')!;
  assert.ok(!seen.has(id));
  seen.add(id);
  assert.equal(field(mine[0].text, 'scope'), unit);
  tell(`| ${name} | ${issue} | \`${mine[0].path.slice('delivery/items/'.length, -5)}\` | \`${id}\` | ${field(mine[0].text, 'formerly')} |`);
}
const shared = registrations.filter(({ issue }) => issue === 500);
assert.equal(shared.length, 2);
tell(`\n${registrations.length} open registrations, ${new Set(registrations.map(({ issue }) => issue)).size} issues, ${seen.size} commissions. The two of issue 500 have one commission each, and both keep the number in \`formerly\`.`);

step('Second proof: the letters land, and the commissions stall');
land(post);
assert.notEqual(git('merge-base', tip(home), tip(items)), tip(home));
tell('- The letters have arrived. The commissions still wait. Their queue lacks the newest default branch now, and the ruleset of GitHub asks for that before a merge.');
const lateAfter = `company/post/impresario/${day}-critic-91.md`;
assert.equal(push(commitOn(merge(tip(post), tip(home)), { [lateAfter]: late('Critic', 'after the landing', 'for the record', `Answers: critic/${day}-tech-table-90\n`) }), post).status, 0);
const fifth = move('letters');
assert.deepEqual([fifth.status, fifth.moved], [0, 1]);
assert.match(fifth.stdout, /without its old name inside, because its kind has already arrived/);
assert.equal(push(fifth.commit!, post).status, 0);
tell('- A letter in the old form came after the landing. It was moved without `formerly`, which the check now refuses, and the commit and the account keep its old name.');
const newest = Math.max(...before[items].map(path => Number(/company\/(\d+)\//.exec(path)?.[1] ?? 0)));
const waiting = taken.find(({ text }) => field(text, 'to') === 'tech-table') && before[items].find(path => path.endsWith('/1.md') && !before[items].includes(path.replace('/1.md', '/2.md')));
assert.ok(waiting, 'a commission that nobody has claimed');
const asked = /\| for (?:the )?([^:]+):/.exec(page(commissions, waiting).split('\n')[0])?.[1] ?? 'Tech Table';
const lateClaim = waiting.replace('/1.md', '/2.md');
const fresh = `delivery/items/company/${newest + 1}/1.md`;
assert.equal(push(commitOn(tip(items), { [lateClaim]: `Position: ${asked}, claimed | a late claim | for the record\n`, [fresh]: 'Position: Impresario, commissioned | a late commission | for Critic: read it\n\nCame late.\n' }), items).status, 0);
const stalled = move('commissions');
assert.deepEqual([stalled.status, stalled.moved], [2, 1]);
tell(`- A claim and a new commission in the old form came as well. The claim was moved to its commission. The new one was named and stayed, because nobody had chosen its place:\n\n  \`${lastLine(stalled.left)}\``);
assert.equal(push(stalled.commit!, items).status, 0);
const longer = join(root, 'names.json');
const chosen = JSON.parse(readFileSync(names, 'utf8'));
chosen.commissions[`company/${newest + 1}`] = 'company/a-late-commission';
writeFileSync(longer, JSON.stringify(chosen));
const resumed = move('commissions', longer);
assert.deepEqual([resumed.status, resumed.moved], [0, 1]);
assert.equal(push(resumed.commit!, items).status, 0);
tell('- With a place for it the program went on where it had stopped, and moved only that one.');
const collision = commitOn(tip(items), { [lateClaim]: `Position: ${asked}, claimed | the same step once more | for the record\n` });
assert.equal(push(collision, items).status, 0);
const twice = move('commissions', longer);
assert.deepEqual([twice.status, twice.moved], [2, 0]);
tell(`- The same step once more, with a number that was taken:\n\n  \`${lastLine(twice.left)}\``);
assert.ok(!judge(items).passed);
git('checkout', '-q', '-f', '--detach', tip(items));
git('rm', '-q', '--', lateClaim);
git('commit', '-qm', 'Taken out, its sender knows');
const cleaned = git('rev-parse', 'HEAD');
git('checkout', '-q', '-f', '--detach', tip(home));
assert.equal(push(cleaned, items).status, 0);
assert.equal(push(merge(tip(items), tip(home)), items).status, 0);
land(items);
assert.equal(push(merge(tip(post), tip(home)), post).status, 0);
land(post);
tell('- Then the commissions landed, and the late letter after them.');

step('Everything is accounted for');
for (const which of ['letters', 'commissions']) {
  const text = account(which);
  writeFileSync(join(root, `account-${which}.txt`), `${text}\n`);
  assert.match(text, / 0 still in the old form/);
  tell(`- ${which}: ${lastLine(text)}`);
}
const board = run('node', ['delivery/items.ts', 'board']);
assert.equal(board.status, 0, board.stderr);
assert.equal(run('node', ['delivery/items.ts', 'board']).stdout, board.stdout);
writeFileSync(join(root, 'board.md'), board.stdout);
tell(`- The board, twice the same: ${board.stdout.split('\n').find(line => line.startsWith('| Commissioned'))}`);
writeFileSync(join(root, 'trial.md'), `${pages.join('\n')}\n`);
