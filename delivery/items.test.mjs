// The records of commissions: the queue queue/commission in check.mjs, and items.mjs, which reads them.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { itemStanding } from './check.mjs';
import { here, repository } from './queue-fixture.mjs';

const queue = 'queue/commission';
const passed = 'Delivery route passed: Items.';
const at = (item, number) => `delivery/items/company/${item}/${number}.md`;
const say = (seat, step, end = 'for the record', more = '') => `Position: ${seat}, ${step} | the songs of the cook | ${end}\n${more}\nSome words.\n`;
const wanted = say('Impresario', 'commissioned', 'for Scene Shop: write them');
const whole = [wanted, say('Scene Shop', 'claimed'), say('Scene Shop', 'delivered', 'for Impresario: read them'),
  say('Impresario', 'returned', 'for Scene Shop: the third verse is missing'), say('Scene Shop', 'delivered', 'for Impresario: read them again'), say('Impresario', 'closed')];
const files = (item, records) => Object.fromEntries(records.map((text, index) => [at(item, index + 1), text]));

test('an item goes from the commission to its end, in one round or in several', t => {
  const { commit, base, ref, judge } = repository(t, queue);
  assert.equal(judge(commit(files(7, whole), base)), passed);
  const begun = commit(files(7, whole.slice(0, 2)), base);
  ref('repertoire', begun);
  assert.equal(judge(commit(files(7, whole), begun), { tip: begun }), passed);
});

test('each step follows the one before it, from the seat that may take it', () => {
  const stand = (...records) => itemStanding('company/7', records.map((text, index) => ({ number: index + 1, bytes: Buffer.from(text) })), item => item === 'company/3');
  const { state, commissioner, holder } = stand(...whole.slice(0, 4));
  assert.deepEqual([state, commissioner, holder], ['returned', 'Impresario', 'Scene Shop']);
  assert.equal(stand(wanted, whole[1], say('Scene Shop', 'released'), say('Tech Table', 'claimed')).holder, 'Tech Table');
  // Written to nobody, or given back by the seat it was written to: any seat may take it.
  assert.equal(stand(say('Impresario', 'commissioned'), say('Tech Table', 'claimed')).holder, 'Tech Table');
  assert.equal(stand(wanted, whole[1], say('Scene Shop', 'released')).asked, undefined);
  assert.equal(stand(wanted, say('Impresario', 'withdrawn')).state, 'withdrawn');
  assert.equal(stand(say('Impresario', 'commissioned', 'for Scene Shop: write them', 'Part of: company/3\n')).partOf, 'company/3');
  for (const [records, number, why] of [
    [[whole[1]], 1, /can't follow nothing/],
    [[wanted, wanted], 2, /can't follow "commissioned"/],
    [[wanted, whole[1], say('Tech Table', 'claimed')], 3, /can't follow "claimed"/],
    [[wanted, say('Tech Table', 'claimed')], 2, /written to Scene Shop/],
    [[wanted, say('Impresario', 'claimed')], 2, /written to Scene Shop/],
    [[wanted, whole[2]], 2, /can't follow "commissioned"/],
    [[wanted, whole[1], say('Tech Table', 'delivered')], 3, /Only Scene Shop/],
    [[...whole.slice(0, 3), say('Scene Shop', 'closed')], 4, /Only Impresario/],
    [[wanted, say('Scene Shop', 'withdrawn')], 2, /Only Impresario/],
    [[...whole, whole[1]], 7, /can't follow "closed"/],
    [[wanted, say('Somebody', 'claimed')], 2, /no seat "Somebody"/],
    [[say('Impresario', 'commissioned', 'for Somebody: write them')], 1, /no seat "Somebody"/],
    [[wanted, say('Scene Shop', 'began')], 2, /first line/],
    [['Dear all,\n'], 1, /first line/],
    [[wanted.replaceAll('\n', '\r\n')], 1, /Windows/],
    [[wanted, `${whole[1]}Part of: company/3\n`], 2, /first record only/],
    ...['company/7', 'company/9', 'somewhere'].map(other => [[`${wanted}Part of: ${other}\n`], 1, /names one other item/]),
  ]) {
    const { problem } = stand(...records);
    assert.equal(problem?.number, number, why.source);
    assert.match(problem.text, why);
  }
  assert.match(itemStanding('company/7', [{ number: 1, bytes: Buffer.from(wanted) }, { number: 3, bytes: Buffer.from(whole[1]) }], () => true).problem.text, /Record 2 is missing/);
});

test('a commission written to the Writing Wing is its own to claim', t => {
  const { commit, base, judge } = repository(t, queue);
  const asked = say('Impresario', 'commissioned', 'for Writing Wing: write them');
  assert.equal(judge(commit(files(7, [asked, say('Writing Wing', 'claimed'), say('Writing Wing', 'delivered', 'for Impresario: read them')]), base)), passed);
  assert.match(judge(commit(files(7, [asked, say('Scene Shop', 'claimed')]), base)), /written to Writing Wing/);
});

test('a record names the commit of the work, and never a pull request', () => {
  const stand = more => itemStanding('company/7', [...whole.slice(0, 2), say('Scene Shop', 'delivered', 'for Impresario: read them', `\n${more}\n`)]
    .map((text, index) => ({ number: index + 1, bytes: Buffer.from(text) })), () => true);
  const home = 'https://github.com/Kai-Hacks-AI/KHAI-PLAYS';
  for (const good of ['It lies at 9c44c4c04b19f77e59f7d4498ab938a6deb1a755.', 'It lies at 9c44c4c, in plays/songs/cook.md.', `See ${home}/commit/9c44c4c.`,
    `The Owner decided it in ${home}/issues/581#issuecomment-8163264340.`, 'See https://github.com/nodejs/node/pull/12345.', 'It serves company/1610.', 'It went through a pull request.']) {
    assert.equal(stand(good).problem, undefined, good);
  }
  for (const bad of ['It is in #579.', 'It is in PR 7.', 'It is in pull request #7.', 'It is in GH-579.', `See ${home}/pull/579.`, `See ${home}/%70ull/579/files.`, 'See ../pull/579.', 'It is in &#35;579.']) {
    const { problem } = stand(bad);
    assert.equal(problem?.number, 3, bad);
    assert.match(problem.text, /names a pull request/, bad);
  }
});

test('the queue brings records only, and they travel in no other way', t => {
  const { commit, base, judge } = repository(t, queue);
  const one = commit(files(7, [wanted]), base);
  for (const path of ['README.md', 'delivery/check.mjs', 'delivery/commissions/a.json', 'delivery/items/README.md', 'delivery/items/company/7/notes.md', 'delivery/items/company/07/1.md', 'delivery/items/nowhere/1/1.md', 'Delivery/Items/company/8/1.md', 'company/post/critic/2026-12/28-impresario-1.md']) {
    const both = commit({ [path]: wanted }, one);
    assert.match(judge(both), /refused/, path);
  }
  for (const from of ['rigging/x', 'commission/x', 'rehearsal/company/standing', 'box/commission', 'queue/communication', 'queue/other', 'item/2026-12-28-1']) {
    assert.match(judge(one, { from }), /refused/, from);
  }
  assert.match(judge(one, { from: 'rigging/x' }), /is a record of a commission/);
  assert.match(judge(one, { from: 'rigging/x', to: queue }), /Nothing goes into/);
  assert.match(judge(one, { fork: true }), /of this repository only/);
});

test('what has arrived stays, and a record that breaks the order is refused until it is out', t => {
  const { commit, base, ref, judge } = repository(t, queue);
  const arrived = commit({ ...files(7, whole.slice(0, 2)), ...files(8, [`${wanted}Part of: company/7\n`]) }, base);
  ref('repertoire', arrived);
  for (const text of [`${wanted}More.\n`, null]) {
    const head = commit({ [at(7, 1)]: text }, arrived);
    assert.match(judge(head, { tip: arrived }), /was changed, moved or removed/);
    assert.match(judge(head, { tip: arrived, from: 'rigging/x' }), /is a record of a commission/);
  }
  assert.match(judge(commit({ [at(7, 3)]: say('Tech Table', 'claimed') }, arrived), { tip: arrived }), /can't be delivered[\s\S]*can't follow "claimed"/);
  const second = commit({ [at(7, 3)]: say('Tech Table', 'claimed'), [at(8, 2)]: whole[1] }, arrived);
  assert.match(judge(second, { tip: arrived }), /with those after it/);
  assert.equal(judge(commit({ [at(7, 3)]: null }, second), { tip: arrived }), passed);
  assert.match(judge(commit({ [at(7, 4)]: whole[2] }, arrived), { tip: arrived }), /Record 3 is missing/);
  assert.match(judge(commit({ ...files(9, [`${wanted}Part of: company/10\n`]), ...files(10, [`${wanted}Part of: company/9\n`]) }, arrived), { tip: arrived }), /part of itself/);
  assert.doesNotMatch(judge(arrived, { from: 'workshop/company/standing/sync', to: 'rehearsal/company/standing' }), /is a record/);
});

test('items.mjs shows a seat its work, and the first claim counts', t => {
  const { cwd, commit, base, ref, git } = repository(t, queue);
  const arrived = commit({ ...files(7, whole.slice(0, 1)), ...files(8, whole.slice(0, 3)), ...files(9, whole), ...files(10, [`${wanted}Part of: company/8\n`]) }, base);
  ref('repertoire', arrived);
  mkdirSync(join(cwd, 'delivery'), { recursive: true });
  for (const file of ['check.mjs', 'post.mjs', 'items.mjs']) cpSync(join(here, file), join(cwd, '.git', file));
  const run = (...args) => spawnSync(process.execPath, [join(cwd, '.git/items.mjs'), ...args], { cwd, encoding: 'utf8' });
  assert.match(run('scene-shop').stderr, /origin\/queue\/commission is unknown here/);
  const waiting = commit({ [at(7, 2)]: whole[1] }, arrived);
  ref(queue, waiting);
  assert.match(run('scene-shop').stdout, /^Scene Shop\n\nYou can begin: 1\n- company\/10, commissioned, part of company\/8\n[\s\S]*You hold: 1\n- company\/7, claimed, held by Scene Shop\n[\s\S]*acceptance: nothing/);
  assert.match(run('impresario').stdout, /You can begin: nothing[\s\S]*Waits for your acceptance: 1\n- company\/8, delivered/);
  assert.deepEqual([...run('open').stdout.matchAll(/^- company\/(\d+)/gm)].map(match => match[1]), ['7', '8', '10']);
  assert.equal(run('read', 'company/9').stdout.match(/^Position: /gm).length, 6);
  assert.equal(run('next', 'company').stdout.trim(), at(11, 1));
  assert.equal(run('next', 'company/7').stdout.trim(), at(7, 3));
  // A record that was written here and isn't pushed yet has its number too, committed or not.
  commit({ [at(7, 3)]: whole[2], [at(11, 1)]: wanted }, waiting);
  assert.equal(run('next', 'company/7').stdout.trim(), at(7, 4));
  assert.equal(run('next', 'company').stdout.trim(), at(12, 1));
  assert.equal(run('next', 'company/11').stdout.trim(), at(11, 2), 'an item that nobody else knows yet');
  mkdirSync(dirname(join(cwd, at(12, 1))), { recursive: true });
  writeFileSync(join(cwd, at(12, 1)), wanted);
  assert.equal(run('next', 'company').stdout.trim(), at(13, 1), 'only written');
  assert.match(run('open').stdout, /^Open: 3\n/, 'nothing is shown before it is sent');
  git('clean', '-q', '-f', '-d', 'delivery/items');
  git('checkout', '-q', '-f', '--detach', waiting);
  assert.match(run('queue').stdout, /^queue\/commission at [\da-f]{40}\n\n- Position: Scene Shop, claimed [^\n]*\n {2}delivery\/items\/company\/7\/2\.md\n$/);
  // What was put right before it arrived is named in the pull request, and forgotten once it has arrived.
  const repaired = commit({ [at(7, 2)]: `${whole[1]}More.\n` }, waiting);
  ref(queue, repaired);
  assert.match(run('queue').stdout, /7\/2\.md\n- Changed or taken back before it arrived: delivery\/items\/company\/7\/2\.md\n$/);
  ref('repertoire', repaired);
  assert.match(run('queue').stdout, /\n\nNothing waits\.\n$/);
  ref('repertoire', arrived);
  ref(queue, waiting);

  // Once the seat it was written to has given it back, the item is shown to every seat.
  ref('repertoire', commit(files(12, [...whole.slice(0, 2), say('Scene Shop', 'released')]), arrived));
  for (const seat of ['scene-shop', 'tech-table']) assert.match(run(seat).stdout, /For any seat: 1\n- company\/12, released/);
  ref('repertoire', arrived);

  // Somebody else has claimed meanwhile. Their record has the name that the second one wants.
  const mine = at(7, 2);
  writeFileSync(join(cwd, mine), say('Tech Table', 'claimed'));
  assert.match(run('check', mine).stdout, /Somebody was here first/);
  mkdirSync(dirname(join(cwd, at(11, 1))), { recursive: true });
  writeFileSync(join(cwd, at(11, 1)), wanted);
  writeFileSync(join(cwd, at(8, 4)), say('Scene Shop', 'closed'));
  const tried = run('check', at(11, 1), at(8, 4));
  assert.match(tried.stdout, /11\/1\.md: can be delivered\.\n.*8\/4\.md: Only Impresario/);
  assert.equal(tried.status, 1);
  assert.equal(run('read', 'company/99').status, 2);
  assert.equal(run('nothing').status, 2);
});

test('a correspondent commissions nothing and is commissioned nothing', () => {
  const stand = text => itemStanding('company/7', [{ number: 1, bytes: Buffer.from(text) }], () => true);
  assert.match(stand('Position: Colombina, commissioned | a song | for Writing Wing: write it\n\nWords.\n\nColombina\n').problem.text, /There is no seat "Colombina"/);
  assert.match(stand('Position: Impresario, commissioned | a song | for Colombina: write it\n\nWords.\n\nThe Impresario\n').problem.text, /There is no seat "Colombina"/);
});

test('the Fly Floor commissions and is commissioned, as a seat', () => {
  const stand = text => itemStanding('company/7', [{ number: 1, bytes: Buffer.from(text) }], () => true);
  assert.equal(stand('Position: Impresario, commissioned | a route | for Fly Floor: build it\n\nWords.\n\nThe Impresario\n').problem, undefined);
  assert.equal(stand('Position: Fly Floor, commissioned | a word | for Postmaster: say it\n\nWords.\n\nThe Fly Floor\n').problem, undefined);
});

test('the Dramaturg commissions and is commissioned, as a seat', () => {
  const stand = text => itemStanding('company/7', [{ number: 1, bytes: Buffer.from(text) }], () => true);
  assert.equal(stand('Position: Impresario, commissioned | a reading | for Dramaturg: keep it\n\nWords.\n\nThe Impresario\n').problem, undefined);
  assert.equal(stand('Position: Dramaturg, commissioned | a reading | for Critic: judge it\n\nWords.\n\nThe Dramaturg\n').problem, undefined);
});
