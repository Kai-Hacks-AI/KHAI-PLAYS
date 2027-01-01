import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { repository } from './queue/fixture.ts';

const songs = ['commission', '--from', 'impresario', '--to', 'scene-shop', '--scope', 'playhouses/grimm', '--subject', 'the songs | of the *cook*', '--name', 'songs'];
const folder = 'playhouses/grimm/songs';
const by = (word: string, from: string, ...more: string[]) => [word, folder, '--from', from, ...more];

test('a commission goes through the hands of the seats, and each sees when it is its turn', t => {
  const { run, send, git } = repository(t);
  const wanted = send('items', songs);
  assert.equal(wanted.path, `delivery/items/${folder}/1.md`);
  assert.match(run('items', ['scene-shop']).stdout, /You can begin: 1\n- playhouses\/grimm\/songs, Commissioned: the songs/);
  assert.match(run('items', by('claimed', 'tech-table'), 'Mine.\n').stderr, /written to Scene Shop/);
  const claimed = send('items', by('claimed', 'scene-shop'));
  assert.match(claimed.page, new RegExp(`\\nfollows: ${wanted.id}\\nstep: claimed\\n`));
  assert.match(run('items', ['scene-shop']).stdout, /You hold: 1\n/);
  const made = send('items', by('created', 'scene-shop', '--revision', 'HEAD'));
  assert.match(made.page, new RegExp(`\\nrevision: "${git('rev-parse', 'HEAD~1')}"\\n`));
  assert.match(run('items', ['impresario']).stdout, new RegExp(`Waits for your acceptance: 1\\n[^\\n]*\\n {2}creation ${made.id}, not reviewed`));
  // Whoever accepts says what they looked at. The program doesn't fill it in, because then nobody would have looked.
  assert.match(run('items', by('closed', 'impresario'), 'Good.\n').stderr, /names the current creation/);
  const review = send('items', by('reviewed', 'critic', '--creation', made.id));
  assert.match(run('items', ['scene-shop']).stdout, /Reviews wait for you: 1\n/);
  const reworked = send('items', by('reworked', 'scene-shop', '--creation', made.id.slice(0, 8), '--answers', review.id));
  assert.match(run('items', by('closed', 'impresario', '--creation', made.id), 'Good.\n').stderr, /has been replaced/);
  send('items', by('closed', 'impresario', '--creation', reworked.id));
  assert.match(run('items', ['impresario']).stdout, /Waits for your acceptance: nothing/);
  assert.match(run('items', ['read', folder]).stdout, /1\.md\n[^]*commissioned by Impresario[^]*6\.md\n[^]*closed by Impresario, about/);
  assert.match(run('items', ['read', wanted.page.match(/^commission: (.*)$/m)![1].slice(0, 8)]).stdout, /^- playhouses/);
  assert.match(run('items', ['queue']).stdout, /: commissioned, claimed, created, reviewed, reworked, closed\n {2}delivery\/items\/playhouses\/grimm\/songs\n/);
  assert.match(run('items', songs, 'Again.\n').stderr, /name is taken/);
});

test('two seats that take one step at once: the second is refused before it pushes', t => {
  const { cwd, run, send, git, ref } = repository(t);
  send('items', songs.filter((_, at) => at !== 3 && at !== 4));
  const before = git('rev-parse', 'refs/remotes/origin/queue/commission');
  const first = send('items', by('claimed', 'scene-shop'));
  const after = ref('queue/commission', git('rev-parse', 'HEAD'));
  ref('queue/commission', before);
  git('checkout', '-q', '-f', '--detach', before);
  assert.equal(run('items', by('claimed', 'tech-table'), 'Mine.\n').status, 0);
  ref('queue/commission', after);
  const { status, stdout } = run('items', ['check', first.path]);
  assert.match(stdout, /Somebody was here first/);
  assert.equal(status, 1);
  assert.match(readFileSync(join(cwd, first.path), 'utf8'), /from: tech-table/);
});

test('the board shows four columns, the same for the same commits, and names what it can\'t read', t => {
  const { cwd, run, send, git, commit, ref } = repository(t);
  // The command fetches first, from this very repository.
  git('config', 'remote.origin.url', cwd);
  git('config', 'remote.origin.fetch', '+refs/remotes/origin/*:refs/remotes/origin/*');
  send('items', songs);
  send('items', by('claimed', 'scene-shop'));
  const made = send('items', by('created', 'scene-shop'));
  send('items', ['commission', '--from', 'tech-table', '--scope', 'delivery', '--subject', 'the switch']);
  send('items', ['commission', '--from', 'critic', '--scope', 'plays/tea', '--subject', 'the tea', '--part-of', folder]);
  send('items', ['withdrawn', 'plays/tea/the-tea', '--from', 'owner', '--carried', 'intendant']);
  send('post', ['write', '--from', 'intendant', '--to', 'owner', '--subject', 'Two houses', '--wants', 'choose one']);
  const { stdout } = run('items', ['board']);
  assert.equal(run('items', ['board']).stdout, stdout);
  assert.match(stdout, /\n\| Commissioned \(1\) \| Claimed \(0\) \| Created \(1\) \| Closed \(0\) \|\n\| --- \| --- \| --- \| --- \|\n/);
  assert.match(stdout, /\| \*\*delivery\/the-switch\*\*<br>the switch<br>for any seat \|  \| \*\*playhouses\/grimm\/songs\*\*<br>the songs \\\| of the \\\*cook\\\*<br>held by Scene Shop<br>last: created<br>not reviewed \|/);
  assert.match(stdout, /Withdrawn: 1\.\n- plays\/tea\/the-tea, by \*\*the Owner\*\* on /);
  assert.match(stdout, /wait for the Owner\n\n- \*\*Two houses\*\*, from Intendant, [\d-]+: choose one\n/);
  for (const branch of ['repertoire', 'queue/communication', 'queue/commission']) assert.ok(stdout.includes(`\`${branch}\` at \`${git('rev-parse', `refs/remotes/origin/${branch}`)}\``));
  assert.match(run('items', ['board', 'playhouses/grimm']).stdout, /# The board: playhouses\/grimm\n[^]*Commissioned \(0\)[^]*Created \(1\)/);
  assert.match(run('items', ['board', 'tech-table']).stdout, /# The board: Tech Table\n[^]*Commissioned \(1\)[^]*Created \(0\)/);
  assert.match(run('items', ['board', 'nowhere']).stderr, /no seat and no scope/);

  // What has arrived and still lies in the queue counts once. A record that can't be read is named.
  const tip = git('rev-parse', 'refs/remotes/origin/queue/commission');
  ref('repertoire', tip);
  assert.equal(run('items', ['board']).stdout.replace(/\nMade from .*\n/, ''), stdout.replace(/\nMade from .*\n/, ''));
  const wrong = made.page.replace(/^step: created$/m, 'step: closed');
  ref('queue/commission', commit({ [`delivery/items/${folder}/4.md`]: wrong.replace(made.id, '36f88860-5df2-4906-b85c-9a6a5082f339'), 'delivery/items/company/9/1.md': 'Position: …\n' }, tip));
  const broken = run('items', ['board']).stdout;
  assert.match(broken, /Created \(1\)[^]*## What can't be read\n\n- delivery\/items\/playhouses\/grimm\/songs\/4\.md: [^\n]*follows[^]*\nIn the old form: 1/);
  // One identity with two meanings stops everything, because nobody could say which is right.
  ref('queue/commission', commit({ [made.path]: made.page.replace('Some words', 'Other words') }, tip));
  assert.match(run('items', ['board']).stderr, /one identity and say different things/);
});

test('a note waits where the holder looks first, and leaves the turn where it was', t => {
  const { cwd, run, send, git } = repository(t);
  git('config', 'remote.origin.url', cwd);
  git('config', 'remote.origin.fetch', '+refs/remotes/origin/*:refs/remotes/origin/*');
  send('items', songs);
  send('items', by('claimed', 'scene-shop'));
  assert.match(run('items', by('noted', 'critic'), 'A word.\n').stderr, /Only Impresario or Scene Shop can say "noted"/);
  send('items', by('noted', 'scene-shop'), 'Low or High German?\nThe commission leaves it open.\n');
  send('items', by('noted', 'impresario'), 'Low German, as in the first act.\n');
  assert.match(run('items', ['scene-shop']).stdout,
    /You hold: 1\n- playhouses\/grimm\/songs, Claimed, held by Scene Shop: [^\n]*\n {2}note by Scene Shop, \d{4}-\d\d-\d\d: Low or High German\?\n {2}note by Impresario, \d{4}-\d\d-\d\d: Low German, as in the first act\.\n/);
  assert.match(run('items', ['impresario']).stdout, /Waits for your acceptance: nothing/);
  assert.match(run('items', ['read', folder]).stdout, /3\.md\n[^\n]*noted by Scene Shop\n\nLow or High German\?\nThe commission leaves it open\.\n[^]*4\.md\n[^\n]*noted by Impresario/);
  assert.match(run('items', ['board']).stdout, /held by Scene Shop<br>2 notes/);
  const made = send('items', by('created', 'scene-shop', '--revision', 'HEAD'));
  send('items', by('closed', 'impresario', '--creation', made.id));
  assert.doesNotMatch(run('items', ['read', folder]).stdout.split('\n')[0] + run('items', ['impresario']).stdout, /note by/);
});
