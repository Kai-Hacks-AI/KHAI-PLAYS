// The engagements: queue/engagement in check.mjs. It is pushed directly and never lands, and nothing else brings an engagement.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { repository } from './queue/fixture.ts';

const line = '| id | sent | step | by | agent | model | effort | line | words |\n|---|---|---|---|---|---|---|---|---|\n';

test('queue/engagement never lands, and no route brings an engagement into content', t => {
  const { cwd, git, commit, base, judge: judgeFrom } = repository(t);
  const judge = (head, more = {}) => judgeFrom(head, { from: 'queue/engagement', ...more });
  const engaged = commit({ 'company/engagements/critic.md': line }, base);
  for (const to of ['repertoire', 'rehearsal/company/standing']) assert.match(judge(engaged, { to }), /queue\/engagement never lands[\s\S]*never land in content/, to);
  for (const from of ['rigging/engagements', 'commission/company-critic']) {
    assert.match(judge(engaged, { from }), /"company\/engagements\/critic\.md" is an engagement/, from);
  }
  assert.match(judge(engaged, { from: 'queue/communication' }), /is no letter/);
  assert.match(judge(commit({ 'playhouses/grimm/engagements/the-wolf.md': line }, base), { from: 'rigging/x' }), /is an engagement/);
  assert.match(judge(commit({ 'company/engagements': 'x\n' }, base), { from: 'rigging/x' }), /is an engagement/);
  // A pull request into it is judged by the rules of sending (sending.test.mjs); other names under queue/ are still no queue.
  assert.match(judge(engaged, { from: 'rigging/x', to: 'queue/commission' }), /Nothing goes into/);
  assert.match(judge(engaged, { from: 'queue/engagements' }), /is no queue[\s\S]*exactly three/);
  // A push to it is told where it goes.
  git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/repertoire');
  const advice = spawnSync(process.execPath, [fileURLToPath(new URL('./check.mjs', import.meta.url)), '--advise', 'origin', 'refs/heads/queue/engagement', engaged], { cwd, encoding: 'utf8' });
  assert.equal(advice.status, 0, advice.stderr + advice.stdout);
  assert.match(advice.stdout, /Delivery guidance: queue\/engagement\. Engagements stay on queue\/engagement, pushed directly/);
});
