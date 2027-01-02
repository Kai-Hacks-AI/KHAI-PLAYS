// The letters of the Company: the queue queue/communication in check.mjs, and post.mjs, which reads them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { letterProblem, readLetter } from './check.mjs';
import { here, repository } from './queue-fixture.mjs';
import { openLetters } from './post.mjs';

const at = name => `company/post/${name}.md`;
const wish = 'tech-table/2026-12/28-impresario-1';
const answer = 'impresario/2026-12/28-tech-table-1';
const letter = (from, end, body = 'Some words.\n', more = '') => `Position: ${from}, wish | the songs of the cook | ${end}\n${more}\n${body}`;
const asked = letter('Impresario', 'for Tech Table: tell us who could judge them');
const answered = letter('Tech Table', 'for the record', undefined, `Answers: ${wish}\n`);
const queue = 'queue/communication';
const passed = 'Delivery route passed: Post.';

test('letters and their answers go straight from the queue', t => {
  const { commit, base, judge } = repository(t, queue);
  assert.equal(judge(commit({ [at(answer)]: answered }, commit({ [at(wish)]: asked }, base))), 'Delivery route passed: Post.');
});

test('the Writing Wing writes letters and gets them', t => {
  const { commit, base, judge } = repository(t, queue);
  const to = 'writing-wing/2026-12/28-impresario-1';
  const from = 'impresario/2026-12/28-writing-wing-1';
  const asks = commit({ [at(to)]: letter('Impresario', 'for Writing Wing: send us the first act') }, base);
  assert.equal(judge(asks), passed);
  assert.equal(judge(commit({ [at(from)]: letter('Writing Wing', 'for the record', undefined, `Answers: ${to}\n`) }, asks)), passed);
  // The name in the first line belongs to the name in the path, as with every seat.
  assert.match(judge(commit({ [at(from)]: letter('Scene Shop', 'for the record') }, base)), /Writing Wing/);
});

test('references point backwards only', t => {
  const { commit, base, judge } = repository(t, queue);
  const third = 'tech-table/2026-12/28-impresario-2';
  const chain = { [at(wish)]: asked, [at(answer)]: answered, [at(third)]: letter('Impresario', 'for the record', undefined, `Answers: ${answer}\n`) };
  assert.equal(judge(commit(chain, base)), 'Delivery route passed: Post.');
  assert.match(judge(commit({ ...chain, [at(wish)]: letter('Impresario', 'for Tech Table: tell us', undefined, `Answers: ${answer}\n`) }, base)), /refer to each other in a circle/);
});

test('the queue brings letters only, and letters travel in no other way', t => {
  const { commit, base, ref, judge } = repository(t, queue);
  const one = commit({ [at(wish)]: asked }, base);
  for (const path of ['README.md', 'company/critic.md', 'plays/a/play.md', 'company/post/README.md', 'company/post/list.json', 'company/post/tech-table/notes.md', 'Company/Post/tech-table/2026-12/28-impresario-2.md']) {
    const both = commit({ [path]: 'Something else.\n' }, one);
    assert.match(judge(both), /refused/, path);
  }
  for (const from of ['rigging/post', 'commission/post', 'workshop/company/standing/post', 'rehearsal/company/standing', 'box/communication', 'queue', 'queue/communication/more', 'Queue/communication', 'queue/other', 'queue/commission', 'queue/communication-2', 'post/queue', 'post/2026-12-28-1']) {
    assert.match(judge(one, { from }), /refused/, from);
  }
  // Exactly two queues. Whatever such a branch holds, no other name gets anywhere. Into the letter queue a pull request
  // brings new letters of one seat and nothing else (sending.test.mjs); into the others nothing goes by pull request.
  const [readme, empty] = [commit({ 'README.md': 'New.\n' }, base), commit({}, base)];
  for (const content of [one, readme, empty]) {
    for (const to of ['repertoire', 'rehearsal/company/standing']) assert.match(judge(content, { from: 'queue/other', to }), /is no queue[\s\S]*no other queues/, to);
    for (const to of ['queue/commission', 'queue/other']) for (const from of ['rigging/post', 'workshop/company/standing/x', 'repertoire', queue]) assert.match(judge(content, { from, to }), /Nothing goes into/, `${from} into ${to}`);
  }
  for (const from of ['rigging/post', 'workshop/company/standing/x', 'repertoire']) {
    assert.equal(judge(one, { from, to: queue }), 'Delivery route passed: Sending.', from);
    assert.match(judge(readme, { from, to: queue }), /is no letter, and nothing else gets into/, from);
    assert.match(judge(empty, { from, to: queue }), /nothing new/, from);
  }
  assert.match(judge(one, { fork: true }), /of this repository only/);
  assert.match(judge(one, { to: 'rehearsal/company/standing' }), /Target repertoire/);
  assert.match(judge(one, { from: 'rigging/post' }), /is a letter/);
  assert.match(judge(commit({}, base)), /no new letter/);
  ref('repertoire', commit({ 'README.md': 'Newer.\n' }, base));
  assert.match(judge(one), /current default tip/);
});

test('a letter that comes during a review is part of it, and the next round begins where the last one ended', t => {
  const { git, commit, base, ref, judge } = repository(t, queue);
  const land = (head, tip) => { const sha = git('commit-tree', `${head}^{tree}`, '-p', tip, '-p', head, '-m', 'landed'); ref('repertoire', sha); return sha; };
  const seen = commit({ [at(wish)]: asked }, base);
  assert.equal(judge(seen), passed);
  // The check of the new state is a new one. The approval of `seen` doesn't cover it, which is GitHub's part.
  const later = commit({ [at(answer)]: answered }, seen);
  assert.equal(judge(later), passed);
  const landed = land(later, base);
  // Without the newest default tip nothing goes. A plain push of that tip, or of a merge with it, is enough.
  const third = 'tech-table/2026-12/28-impresario-2';
  const next = { [at(third)]: letter('Impresario', 'for the record', undefined, `Answers: ${answer}\n`) };
  const behind = commit(next, later);
  assert.match(judge(behind, { tip: base }), /current default tip[\s\S]*by a plain push/);
  assert.equal(judge(commit(next, landed), { tip: landed }), passed);
  git('checkout', '-q', '--detach', behind);
  git('merge', '-q', '--no-edit', landed);
  assert.equal(judge(git('rev-parse', 'HEAD'), { tip: landed }), passed);
  assert.match(judge(commit({}, landed), { tip: landed }), /no new letter/);
});

test('a wrong push is put right by a plain commit, and nothing has to be rewritten', t => {
  const { commit, base, judge } = repository(t, queue);
  const second = at('critic/2026-12/28-impresario-1');
  const good = commit({ [at(wish)]: asked }, base);
  const bad = commit({ [second]: 'Dear all,\n' }, good);
  assert.match(judge(bad), /can't be delivered[\s\S]*first line[\s\S]*repairs it with a plain commit[\s\S]*anybody takes it out/);
  assert.equal(judge(commit({ [second]: letter('Impresario', 'for Critic: read it') }, bad)), passed, 'repaired by its sender');
  assert.equal(judge(commit({ [second]: null }, bad)), passed, 'taken out, and the others go');
  const foreign = commit({ 'notes.txt': 'A slip.\n', 'README.md': 'Another one.\n' }, good);
  assert.match(judge(foreign), /is no letter[\s\S]*Put the file back/);
  assert.equal(judge(commit({ 'notes.txt': null, 'README.md': 'KHAI PLAYS\n' }, foreign)), passed);
  assert.match(judge(commit({ [at(answer)]: answered }, base)), /there is no letter/, 'an answer never arrives before its question');
});

test('a letter that has arrived stays as it is, on every route', t => {
  const { commit, base, ref, judge } = repository(t, queue);
  const sent = commit({ [at(wish)]: asked }, base);
  ref('repertoire', sent);
  for (const text of [`${asked}More.\n`, null]) {
    const head = commit({ [at(wish)]: text, [at(answer)]: answered }, sent);
    assert.match(judge(head, { tip: sent }), /was changed, moved or removed/);
    for (const [from, to] of [['rigging/x', 'repertoire'], ['rehearsal/company/standing', 'repertoire'], ['workshop/company/standing/x', 'rehearsal/company/standing']]) {
      assert.match(judge(commit({ [at(wish)]: text }, sent), { from, to, tip: sent }), /is a letter/, `${from} into ${to}`);
    }
  }
  // A Sync that brings what has arrived is not stopped for its letters.
  assert.doesNotMatch(judge(sent, { from: 'workshop/company/standing/sync', to: 'rehearsal/company/standing' }), /is a letter/);
  assert.equal(judge(commit({ [at(answer)]: answered }, sent), { tip: sent }), passed);
});

test('a letter is a plain file with one matter in the agreed form', () => {
  const known = path => path === at(wish);
  const problem = (name, text) => letterProblem(at(name), Buffer.from(text), known);
  assert.equal(problem(wish, asked), undefined);
  assert.equal(problem(wish, asked.replace('for Tech Table', 'for the Tech Table')), undefined);
  assert.equal(problem(answer, answered), undefined);
  assert.equal(problem('tech-table/2026-12/28-impresario-2', letter('Impresario', 'for the record', undefined, `Settles: ${wish}\nSettles: ${wish}\n`)), undefined, 'a sender settles its own letter to the same seat');
  for (const [name, text, why] of [
    ['tech-table/2026-12/32-impresario-1', asked, /day/],
    ['tech-table/2026-12/28-impresario-01', asked, /path/],
    ['tech-table/2026-12/28-somebody-1', asked, /path/],
    ['owner/2026-12/28-impresario-1', asked, /its folder belongs to "Owner"/],
    [wish, asked.replaceAll('\n', '\r\n'), /Windows/],
    [wish, `\ufeff${asked}`, /hidden/],
    [wish, `${asked}\u202eabc\n`, /hidden/],
    [wish, asked.trimEnd(), /last line/],
    [wish, asked + 'x'.repeat(16384), /larger/],
    [wish, 'Dear all,\n', /first line/],
    [wish, asked.replace('for Tech Table: tell us who could judge them', 'for Tech Table'), /first line/],
    [wish, letter('Critic', 'for Tech Table: answer'), /names "Critic"/],
    [wish, letter('Impresario', 'for Critic: answer'), /is for "Critic"/],
    [answer, answered.replace(wish, 'tech-table/2026-12/28-impresario-9'), /no letter/],
    ['critic/2026-12/28-scene-shop-1', letter('Scene Shop', 'for the record', undefined, `Answers: ${wish}\n`), /neither written/],
    [answer, answered.replace('Answers', 'Replaces'), /Only its sender/],
    [answer, answered.replace('Answers', 'Settles'), /Only its sender/],
    ['critic/2026-12/28-impresario-2', letter('Impresario', 'for the record', undefined, `Settles: ${wish}\n`), /only a letter to the same seat/],
    ['tech-table/2026-12/28-impresario-2', letter('Impresario', 'for the record', undefined, `Settles: tech-table/2026-12/28-impresario-9\n`), /no letter/],
    [answer, answered.replace('Some words.', `Some words.\nSettles: ${wish}`), /is not read there/],
    [answer, answered.replace('Some words.', `Some words.\nAnswers: ${wish}`), /is not read there/],
    [answer, answered.replace('Answers: ', 'Answers:'), /is not read there/],
    [answer, answered.replace('Answers: ', '**Answers:** '), /is not read there/],
  ]) assert.match(problem(name, text) ?? 'passed', why, `${name}: ${text.slice(0, 80)}`);
  assert.match(letterProblem(at(wish), Buffer.from([0xff, 0xfe, 0x0a]), known), /UTF-8/);
});

test('what a letter answers is read with and without a blank line before it', () => {
  const [first, ...rest] = answered.split('\n');
  for (const text of [answered, [first, '', ...rest].join('\n')]) assert.deepEqual(readLetter(text).refers, [{ kind: 'Answers', name: wish }]);
  assert.match(letterProblem(at(answer), Buffer.from([first, '', ...rest].join('\n')), () => false), /no letter/);
});

test('no letter points at a pull request, and ordinary words pass', () => {
  const problem = body => letterProblem(at(wish), Buffer.from(letter('Impresario', 'for the record', `${body}\n`)), () => true);
  for (const body of [
    'See https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/579.', 'raw.githubusercontent.com/Kai-Hacks-AI/KHAI-PLAYS/main/README.md',
    'See https://github.com/Kai-Hacks-AI/KHAI%2DPLAYS/pull/579.', 'See https://github.com/Kai-Hacks-AI/KHAI%2525252DPLAYS/pull/579.', 'See https://example.org/?to=https%3A%2F%2Fgithub.com%2FKai-Hacks-AI%2FKHAI-PLAYS.', 'github.com/Kai-Hacks-AI/KHAI&#45;PLAYS',
    'It is in #579.', 'It is in &#35;579.', 'It is in GH-579.', 'It is in PR 7.', 'It is in pull request #7.', 'It is in issue #7.', 'It is in ../pull/579.', 'See /actions/runs/123456.', 'Look at 4614441a.', 'Run check.js.', 'Run start.sh.', `Look at ${'ab12'.repeat(10)}.`,
    'On rehearsal/patterns/andersen now.', 'On workshop/a/b/c now.', 'On rigging/post now.', 'On rehearsal/foo now.', 'On workshop/cloud/foo now.', 'On claude/project-thread-abc now.', 'On queue/communication now.', 'On queue/commission now.', 'On origin/repertoire now.',
    'Read patterns/language/play.md.', 'Read delivery/check.mjs.', 'Read delivery/foo.sha256.', 'Read README.md.', 'Read units.json.', '[here](../../../delivery/README.md)', '[here](28-impresario-2.md)', '[here]\n\n[here]: ../x',
  ]) assert.match(problem(body) ?? 'passed', /^It (?:names|links)/, body);
  for (const body of [
    'The Andersen lens has opened, and plays/ has a new neighbour.', 'In 1845, on page 9350, with 1234567 or 12345678 words.', 'The facade was defaced.', 'Item #1 is ready, and #12 too.', 'The colour is #123456.', 'It is 123e4567-e89b-12d3-a456-426614174000.', 'Node.js counts 3 issues.',
    'See https://de.wikipedia.org/wiki/Knud_%28K%C3%B6nig%29#1234 and https://github.com/Kai-Hacks-AI/KAAL/pull/5.', 'See https://andersen.sdu.dk/liv/index.html#1845 and [the map](https://example.org/a1b2c3d4).', 'In the workshop/rehearsal of today.', 'Tea &#38; rum.', `As I wrote in ${wish}.`,
  ]) assert.equal(problem(body), undefined, body);
});

test('digits alone are a commit only if this repository has one', t => {
  const { git, commit, base, judge } = repository(t, queue);
  let sha;
  for (let turn = 0; !/^\d{7}/.test(sha ?? ''); turn += 1) sha = git('commit-tree', `${base}^{tree}`, '-m', `turn ${turn}`);
  const named = number => judge(commit({ [at(wish)]: letter('Impresario', 'for the record', `Look at ${number}.\n`) }, base));
  const digits = /^\d{7,}/.exec(sha)[0];
  assert.match(named(digits), /names a commit/);
  assert.equal(named(String(Number(digits.slice(0, 7)) + 1).padStart(7, '0')), passed);
});

test('post.mjs shows a seat what waits, from what has arrived and from the queue', t => {
  const { cwd, commit, base, ref, git } = repository(t, queue);
  const today = new Date().toISOString().slice(0, 10);
  const name = (seat, sender, number) => `${seat}/${today.slice(0, 7)}/${today.slice(8)}-${sender}-${number}`;
  const asks = (number, what) => ({ [at(name('tech-table', 'impresario', number))]: letter('Impresario', `for Tech Table: ${what}`) });
  const arrived = commit({ ...asks(1, 'find a dictionary'), ...asks(2, 'count the pages'), ...asks(3, 'weigh the paper') }, base);
  ref('repertoire', arrived);
  mkdirSync(join(cwd, 'delivery'));
  for (const file of ['check.mjs', 'post.mjs']) cpSync(join(here, file), join(cwd, 'delivery', file));
  writeFileSync(join(cwd, '.git/info/exclude'), '/delivery/\n');
  const run = (args, folder = cwd) => spawnSync(process.execPath, [join(cwd, 'delivery/post.mjs'), ...args], { cwd: folder, encoding: 'utf8' });
  assert.match(run(['tech-table']).stderr, /origin\/queue\/communication is unknown here/);
  // The queue began before the first letters arrived and never took them in.
  const waiting = commit({ ...asks(10, 'come to dinner'),
    [at(name('impresario', 'tech-table', 1))]: letter('Tech Table', 'for the record', undefined, `Answers: ${name('tech-table', 'impresario', 1)}\n`),
    [at(name('tech-table', 'impresario', 11))]: letter('Impresario', 'for the record', undefined, `Answers: ${name('impresario', 'tech-table', 1)}\nReplaces: ${name('tech-table', 'impresario', 10)}\n`),
    [at(name('critic', 'impresario', 1))]: letter('Impresario', 'for the record', undefined, `Replaces: ${name('tech-table', 'impresario', 3)}\n`),
    // Settling: its own letters that wait, and one that is answered already. Another sender's letter stays open.
    ...asks(4, 'sort the letters'), ...asks(5, 'file the letters'),
    [at(name('tech-table', 'critic', 1))]: letter('Critic', 'for Tech Table: look at this'),
    [at(name('tech-table', 'impresario', 6))]: letter('Impresario', 'for the record', undefined, `Settles: ${name('tech-table', 'impresario', 4)}\nSettles: ${name('tech-table', 'impresario', 5)}\nSettles: ${name('tech-table', 'impresario', 1)}\n`) }, base);
  ref(queue, waiting);
  const seen = run(['tech-table'], join(cwd, 'delivery')).stdout;
  assert.match(seen, /^Tech Table\n\nWaits for you: 2\n/);
  assert.match(seen, /count the pages/);
  assert.match(seen, /look at this/, 'a letter of another sender stays open');
  assert.doesNotMatch(seen, /find a dictionary|weigh the paper|come to dinner|sort the letters|file the letters|taken back/);
  assert.match(run(['queue']).stdout, new RegExp(`^${queue} at ${waiting}\nNot ready: it lacks the newest repertoire`));
  assert.match(run(['impresario']).stdout, /Waits for you: nothing\n\nYou wait for an answer: 1\n[\s\S]*News for you since yesterday: 1/);
  assert.equal(run(['next', 'impresario', 'tech-table']).stdout.trim(), at(name('tech-table', 'impresario', 12)));
  assert.match(run(['read', name('tech-table', 'impresario', 4)]).stdout, /Answered, replaced or settled by:\n- company\/post\/tech-table\/\S+-impresario-6\.md/);
  // A letter that was written here and isn't pushed yet has its number, committed or not.
  const letterHere = (seat, number) => [at(name(seat, 'impresario', number)), letter('Impresario', 'for the record')];
  const [path, text] = letterHere('tech-table', 12);
  commit({ [path]: text }, waiting);
  assert.equal(run(['next', 'impresario', 'tech-table'], join(cwd, 'delivery')).stdout.trim(), at(name('tech-table', 'impresario', 13)), 'committed');
  git('rm', '-q', path);
  assert.equal(run(['next', 'impresario', 'tech-table']).stdout.trim(), at(name('tech-table', 'impresario', 13)), 'taken out again, and not committed');
  git('checkout', '-q', '-f', '--detach', waiting);
  const [lying, words] = letterHere('scene-shop', 1);
  mkdirSync(dirname(join(cwd, lying)), { recursive: true });
  writeFileSync(join(cwd, lying), words);
  assert.equal(run(['next', 'impresario', 'scene-shop'], join(cwd, 'delivery')).stdout.trim(), at(name('scene-shop', 'impresario', 2)), 'only written');
  git('add', lying);
  assert.equal(run(['next', 'impresario', 'scene-shop']).stdout.trim(), at(name('scene-shop', 'impresario', 2)), 'staged');
  assert.equal(run(['next', 'tech-table', 'scene-shop']).stdout.trim(), at(name('scene-shop', 'tech-table', 1)), 'of another sender');
  // It waits for nobody before it is sent.
  assert.match(run(['scene-shop']).stdout, /Waits for you: nothing[\s\S]*yesterday: nothing/);
  git('rm', '-q', '-f', lying);
  assert.equal(run(['queue']).stdout.match(/^- Position: /gm).length, 8);
  assert.doesNotMatch(run(['queue']).stdout, /count the pages|Can't be/);

  // One letter comes after those that led to it, however it is named, and nothing else comes along.
  const paths = text => [...text.matchAll(/^company\/post\/(\S+)\.md$/gm)].map(([, found]) => found);
  const last = name('tech-table', 'impresario', 11);
  for (const wanted of [last, at(last), `./${at(last)}`]) {
    assert.deepEqual(paths(run(['read', wanted]).stdout),
      [name('tech-table', 'impresario', 1), name('impresario', 'tech-table', 1), name('tech-table', 'impresario', 10), last], wanted);
  }
  assert.match(run(['read', name('tech-table', 'impresario', 1)]).stdout, /Answered, replaced or settled by:\n- company\/post\/impresario\//);
  assert.equal(run(['read', name('critic', 'impresario', 9)]).status, 2);
  ref('repertoire', base);
  assert.match(run(['read', name('impresario', 'tech-table', 1)]).stdout, /^Not found here: tech-table\/\S+-impresario-1\./);
  ref('repertoire', arrived);

  git('checkout', '-q', '--detach', waiting);
  const mine = at(name('tech-table', 'impresario', 12));
  mkdirSync(dirname(join(cwd, mine)), { recursive: true });
  writeFileSync(join(cwd, mine), letter('Impresario', 'for Tech Table: read this'));
  for (const [file, folder] of [[mine, cwd], [`./${mine}`, cwd], [join(cwd, mine), cwd], [`../${mine}`, join(cwd, 'delivery')]]) {
    const tried = run(['check', file], folder);
    assert.equal(tried.stdout.trim(), `${mine}: can be delivered.`, tried.stderr);
  }
  // Written on Windows: what counts is what Git would keep.
  writeFileSync(join(cwd, mine), letter('Impresario', 'for Tech Table: read this').replaceAll('\n', '\r\n'));
  assert.match(run(['check', mine]).stdout, /Windows line ends/);
  git('config', 'core.autocrlf', 'true');
  assert.match(run(['check', mine]).stdout, /can be delivered/);
  git('add', mine);
  assert.doesNotMatch(git('cat-file', 'blob', `:${mine}`), /\r/);
  git('config', 'core.autocrlf', 'false');
  writeFileSync(join(cwd, at(name('tech-table', 'impresario', 10))), letter('Impresario', 'for Tech Table: stay at home'));
  assert.match(run(['check', at(name('tech-table', 'impresario', 10))]).stdout, /another letter of this name on queue\/communication/);
  assert.match(run(['owner']).stdout, /^Owner\n/, 'the Owner has a mailbox to read');
  assert.equal(run(['nobody']).status, 2);

  // What disappears from the queue is named. A letter that was no use to anybody may be repaired there.
  git('reset', '-q', '--hard');
  const bad = commit({ [mine]: 'Dear all,\n', ...asks(2, 'count the pages twice') }, waiting);
  ref(queue, bad);
  assert.match(run(['queue']).stdout, /Can't be delivered: Its first line/);
  assert.match(run(['tech-table']).stdout, /Two letters with one name: 1\.[^\n]*\n- [^\n]*-impresario-2\.md$/m);
  ref(queue, commit({ ...asks(12, 'read this'), [at(name('critic', 'impresario', 1))]: null }, bad));
  const after = run(['tech-table']).stdout;
  assert.match(after, /Changed or taken back in the queue: 1\.[^\n]*\n- company\/post\/critic\/[^\n]*-impresario-1\.md$/m);
  assert.match(after, /read this/);
});

test('the Stage Manager has a mailbox and sends letters', () => {
  const known = () => true;
  const to = 'company/post/stage-manager/2026-12/31-impresario-1.md';
  const from = 'company/post/impresario/2026-12/31-stage-manager-1.md';
  assert.equal(letterProblem(to, Buffer.from('Position: Impresario, news | the round has begun | for the record\n\nIt has begun.\n\nThe Impresario\n'), known), undefined);
  assert.equal(letterProblem(from, Buffer.from('Position: Stage Manager, news | the cue is held | for the record\n\nOne file is missing.\n\nThe Stage Manager\n'), known), undefined);
});

test('Colombina is a correspondent: she has a mailbox and writes letters, as no seat', () => {
  const known = () => true;
  const to = 'company/post/colombina/2026-12/31-postmaster-1.md';
  const from = 'company/post/postmaster/2026-12/31-colombina-1.md';
  assert.equal(letterProblem(to, Buffer.from('Position: Postmaster, news | your letters are brought in | for Colombina: write when you like\n\nThey arrive as you wrote them.\n\nThe Postmaster\n'), known), undefined);
  assert.equal(letterProblem(from, Buffer.from('Position: Colombina, news | I would like to take part | for the record\n\nI read along.\n\nColombina\n'), known), undefined);
  assert.match(letterProblem(from, Buffer.from('Position: Impresario, news | not hers | for the record\n\nWords.\n\nThe Impresario\n'), known), /names "Impresario", its path "Colombina"/);
});

test('the Fly Floor has a mailbox and sends letters', () => {
  const known = () => true;
  assert.equal(letterProblem('company/post/fly-floor/2026-12/31-impresario-1.md', Buffer.from('Position: Impresario, news | the floor is open | for the record\n\nIt is open.\n\nThe Impresario\n'), known), undefined);
  assert.equal(letterProblem('company/post/postmaster/2026-12/31-fly-floor-1.md', Buffer.from('Position: Fly Floor, news | the rigging is checked | for the record\n\nAll routes pass.\n\nThe Fly Floor\n'), known), undefined);
});

test('a question for the Owner is a letter to the Owner, and any seat that hears the answer writes it down', () => {
  const known = () => true;
  const asked = 'company/post/owner/2026-12/31-impresario-1.md';
  assert.equal(letterProblem(asked, Buffer.from('Position: Impresario, question | the Flyman in one round or two | for Owner: decide\n\nOne round seems enough to me.\n\nThe Impresario\n'), known), undefined);
  assert.match(letterProblem(asked, Buffer.from('Position: Impresario, question | the Flyman | for Critic: read it\n\nWords.\n\nThe Impresario\n'), known), /is for "Critic", its folder belongs to "Owner"/);
  assert.match(letterProblem('company/post/impresario/2026-12/31-owner-1.md', Buffer.from('Position: Owner, decision | yes | for the record\n\nYes.\n\nThe Owner\n'), known), /path/, 'the Owner writes no letter');
  const answer = 'Position: Intendant, Owner\'s decision | the Flyman in one round | for Impresario: go ahead\nAnswers: owner/2026-12/31-impresario-1\n\nThe Owner said: one round.\n\nThe Intendant\n';
  assert.equal(letterProblem('company/post/impresario/2026-12/31-intendant-1.md', Buffer.from(answer), known), undefined, 'another seat may write down the Owner\'s answer');
  assert.equal(letterProblem('company/post/impresario/2026-12/31-colombina-1.md', Buffer.from(answer.replace('Intendant, Owner', 'Colombina, Owner').replace('The Intendant', 'Colombina')), known), undefined, 'a correspondent may write it down as well');
  assert.equal(letterProblem('company/post/impresario/2026-12/31-impresario-2.md', Buffer.from(answer.replace('Intendant, Owner', 'Impresario, Owner').replace('The Intendant', 'The Impresario').replace('for Impresario: go ahead', 'for the record')), known), undefined, 'or the one who asked');
});

test('the Dramaturg has a mailbox and sends letters', () => {
  const known = () => true;
  assert.equal(letterProblem('company/post/dramaturg/2026-12/31-impresario-1.md', Buffer.from('Position: Impresario, news | the reading thread is open | for the record\n\nIt is open.\n\nThe Impresario\n'), known), undefined);
  assert.equal(letterProblem('company/post/postmaster/2026-12/31-dramaturg-1.md', Buffer.from('Position: Dramaturg, news | the thread holds | for the record\n\nAll notes are kept.\n\nThe Dramaturg\n'), known), undefined);
});

test('the count settles only what the check would let settle, even if a wrong line got into the queue', () => {
  const one = (name, seat, sender, asks, refers = []) => [name, { name, seat, sender, asks, refers, day: '2026-12-28', number: 1 }];
  const letters = new Map([
    one('tech-table/2026-12/28-impresario-1', 'tech-table', 'impresario', 'Tech Table'),
    one('tech-table/2026-12/28-critic-1', 'tech-table', 'critic', 'Tech Table'),
    // To another seat, and of another sender: neither settles anything.
    one('critic/2026-12/28-impresario-2', 'critic', 'impresario', undefined, [{ kind: 'Settles', name: 'tech-table/2026-12/28-impresario-1' }]),
    one('tech-table/2026-12/28-impresario-3', 'tech-table', 'impresario', undefined, [{ kind: 'Settles', name: 'tech-table/2026-12/28-critic-1' }]),
  ]);
  assert.deepEqual(openLetters(letters).map(({ name }) => name).sort(), ['tech-table/2026-12/28-critic-1', 'tech-table/2026-12/28-impresario-1']);
  letters.set(...one('tech-table/2026-12/28-impresario-4', 'tech-table', 'impresario', undefined, [{ kind: 'Settles', name: 'tech-table/2026-12/28-impresario-1' }]));
  assert.deepEqual(openLetters(letters).map(({ name }) => name), ['tech-table/2026-12/28-critic-1'], 'its own, to the same seat');
});
