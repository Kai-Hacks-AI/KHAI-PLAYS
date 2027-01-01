import assert from 'node:assert/strict';
import { test } from 'node:test';
import { watchMailbox, type Api } from './mailbox.ts';

// A fake of GitHub's interface: the folder company/post on the letter queue, and the trees under it by their hash.
function github(states: Record<string, string[]>[]) {
  let now = 0;
  const asked: string[] = [];
  const hash = (files: string[]) => `t${files.join('|').length}-${files.length}`;
  const api: Api = async path => {
    asked.push(path);
    const state = states[Math.min(now, states.length - 1)];
    if (state === undefined) throw new Error('offline');
    if (path === 'contents/company/post?ref=queue%2Fcommunication') return Object.entries(state).map(([seat, files]) => ({ name: seat, type: 'dir', sha: hash(files) }));
    const tree = /^git\/trees\/([^?]+)\?recursive=1$/.exec(path)?.[1];
    const found = Object.entries(state).find(([, files]) => hash(files) === tree);
    if (!found) throw new Error(`no tree ${tree}`);
    return { tree: found[1].map(path => ({ path, type: 'blob' })), truncated: false };
  };
  return { api, asked, next: () => { now += 1; } };
}

const letters = (...names: string[]) => names.map(name => `2026-12/${name}.md`);

test('it is silent while nothing comes, names each new letter once, and never looks into another seat\'s folder', async () => {
  const states = [
    { critic: letters('30-impresario-1'), postmaster: letters('30-impresario-2') },
    { critic: letters('30-impresario-1'), postmaster: letters('30-impresario-2', '30-intendant-1') },
    { critic: letters('30-impresario-1', '31-impresario-2'), postmaster: letters('30-impresario-2', '30-intendant-1') },
    { critic: letters('30-impresario-1', '31-impresario-2', '31-intendant-1', '31-owner-1'), postmaster: letters('30-impresario-2') },
  ];
  const { api, asked, next } = github(states);
  const said: string[][] = [];
  for await (const { arrived: found } of watchMailbox(api, 'critic', { rounds: 4, wait: async () => next() })) if (found.length) said.push(found);
  assert.deepEqual(said, [['company/post/critic/2026-12/31-impresario-2.md'], ['company/post/critic/2026-12/31-intendant-1.md', 'company/post/critic/2026-12/31-owner-1.md']]);
  // It reads the list of folders, and the trees of the critic's folder only, and only when that changed.
  const trees = asked.filter(path => path.startsWith('git/trees/'));
  assert.equal(trees.length, 3, asked.join('\n'));
  const criticHashes = new Set(states.map(state => `t${state.critic.join('|').length}-${state.critic.length}`));
  for (const path of trees) assert.ok(criticHashes.has(/git\/trees\/([^?]+)/.exec(path)![1]), path);
});

test('an empty or missing mailbox is no letter, and the first letter in it is named', async () => {
  const { api, next } = github([{ postmaster: letters('30-x-1') }, { postmaster: letters('30-x-1'), critic: letters('31-impresario-1') }]);
  const said: string[][] = [];
  for await (const { arrived: found } of watchMailbox(api, 'critic', { rounds: 2, wait: async () => next() })) if (found.length) said.push(found);
  assert.deepEqual(said, [['company/post/critic/2026-12/31-impresario-1.md']]);
});

test('a round that can\'t reach GitHub says nothing and changes nothing; the letter is named when it can again', async () => {
  const before = { critic: letters('30-a-1') };
  const after = { critic: letters('30-a-1', '31-b-1') };
  let round = 0;
  const { api: real } = github([after]);
  const { api: start } = github([before]);
  const api: Api = async path => {
    if (round === 0) return start(path);
    if (round === 1) throw new Error('offline');
    return real(path);
  };
  const said: string[][] = [];
  const failures: string[] = [];
  for await (const { arrived: found } of watchMailbox(api, 'critic', { rounds: 3, wait: async () => { round += 1; }, failed: message => failures.push(message) })) if (found.length) said.push(found);
  assert.deepEqual(said, [['company/post/critic/2026-12/31-b-1.md']]);
  assert.deepEqual(failures, ['offline']);
});

test('only a seat of the post has a mailbox to watch', async () => {
  const { api } = github([{}]);
  await assert.rejects(async () => { for await (const _ of watchMailbox(api, 'colombina', { rounds: 1, wait: async () => {} })) { /* nothing */ } }, /no seat "colombina"/);
});

test('started again with the letters already named, the first look names those that came meanwhile, and no others', async () => {
  const { api } = github([{ critic: letters('30-a-1', '31-b-1', '31-c-1') }]);
  const looks = [];
  for await (const look of watchMailbox(api, 'critic', { rounds: 1, wait: async () => {}, seen: ['company/post/critic/2026-12/30-a-1.md'] })) looks.push(look);
  assert.deepEqual(looks, [{ arrived: ['company/post/critic/2026-12/31-b-1.md', 'company/post/critic/2026-12/31-c-1.md'], mailbox: ['company/post/critic/2026-12/30-a-1.md', 'company/post/critic/2026-12/31-b-1.md', 'company/post/critic/2026-12/31-c-1.md'] }]);
});

test('with no letters known, --since names those of that day and later; without it the first look names none but still tells the mailbox', async () => {
  const state = { critic: ['2026-11/30-a-1.md', '2026-12/30-b-1.md', '2026-12/31-c-1.md'] };
  const since = [];
  for await (const look of watchMailbox(github([state]).api, 'critic', { rounds: 1, wait: async () => {}, since: '2026-12-30' })) since.push(look.arrived);
  assert.deepEqual(since, [['company/post/critic/2026-12/30-b-1.md', 'company/post/critic/2026-12/31-c-1.md']]);
  const plain = [];
  for await (const look of watchMailbox(github([state]).api, 'critic', { rounds: 1, wait: async () => {} })) plain.push(look);
  assert.deepEqual(plain.map(look => [look.arrived.length, look.mailbox.length]), [[0, 3]]);
  await assert.rejects(async () => { for await (const _ of watchMailbox(github([state]).api, 'critic', { rounds: 1, wait: async () => {}, since: '30.12.2026' })) { /* nothing */ } }, /yyyy-mm-dd/);
});
