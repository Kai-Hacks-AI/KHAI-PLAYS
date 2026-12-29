import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import { repository } from './queue/fixture.ts';

const here = dirname(fileURLToPath(import.meta.url));
const page = (type: string, words: string) => `---\ntitle: T\ntype: ${type}\nlanguage: en\n---\n\n${words}\n`;
const kit = ['--runs-on', 'Claude Opus 5.6 in Claude Code'];

/** A repository with the page of one Position and of one Persona, in which lines can be written and land. */
function company(t: TestContext) {
  const own = repository(t);
  const { cwd, git, commit, ref } = own;
  let tip = ref('repertoire', commit({ 'company/critic.md': page('position', 'One.'), 'playhouses/x/personas/ear.md': page('persona', 'Hers.') }, own.base));
  const run = (args: string[], text?: string) => {
    if (text !== undefined) {
      writeFileSync(join(cwd, '.git', 'text.md'), text);
      args = [...args, '--text', join(cwd, '.git', 'text.md')];
    }
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(here, 'company.ts'), ...args], { cwd, encoding: 'utf8' });
    return { status, stdout, stderr };
  };
  const line = (args: string[], text = 'Some words.\n') => {
    const done = run(['write', ...args], text);
    assert.equal(done.status, 0, done.stderr);
    const path = done.stdout.split('\n')[0];
    return { path, page: readFileSync(join(cwd, path), 'utf8'), said: done.stdout };
  };
  const land = (files: Record<string, string> = {}) => {
    for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(cwd, path)), { recursive: true }); writeFileSync(join(cwd, path), text); }
    git('add', '-A');
    git('commit', '-q', '-m', 'landed');
    return tip = ref('repertoire', git('rev-parse', 'HEAD'));
  };
  return { ...own, run, line, land, tip: () => tip };
}

test('before any line has arrived, the table says of every address that nothing is written yet', t => {
  const { run } = company(t);
  const { stdout, status } = run([]);
  assert.equal(status, 0);
  assert.match(stdout, /\| critic \| Position \| nothing written yet \| \|/);
  assert.match(stdout, /\| tech-table \| not opened here \| nothing written yet \| \|/);
});

test('the program writes the lines, fills in pages and grants, and the table follows what has arrived', t => {
  const { run, line, land, tip } = company(t);
  const first = line(['critic', 'assigned', '--agent', 'new', ...kit], 'Reads the finished houses.\n');
  assert.equal(first.path, 'company/register/critic/1.md');
  assert.match(first.page, new RegExp(`^---\\nid: [\\da-f-]{36}\\naddress: critic\\nstep: assigned\\nagent: agent-1\\nruns-on: "Claude Opus 5\\.6 in Claude Code"\\nposition-sha256: "[\\da-f]{64}"\\nposition-commit: "${tip()}"\\nsent: [^\\n]+Z\\n---\\n\\nReads the finished houses\\.\\n$`));
  assert.match(run([]).stdout, /\| critic \| Position \| nothing written yet/, 'a line that only lies here counts for nothing');
  // A second line goes on from the one that lies here, so both can arrive together.
  const grant = line(['critic', 'granted', '--goes-with', 'address', '--post', 'closed', '--ends', 'the Owner withdraws it']);
  const own = line(['critic', 'granted', '--post', 'none', '--once', '--ends', 'it is done']);
  assert.match(own.page, /\nassignment: [\da-f-]{36}\npost: \[\]\nonce: true\n/);
  land();
  assert.match(run([]).stdout, /\| critic \| Position \| Work ← Position ← Agent \| agent-1, Claude Opus 5\.6 in Claude Code \| its page \| [\da-f]{8} \(closed\), [\da-f]{8} \(once\) \|/);
  const id = /^id: (.*)$/m.exec(grant.page)![1];
  const next = line(['critic', 'handed-over', '--agent', 'new', ...kit]);
  assert.match(next.page, new RegExp(`\\nagent: agent-2\\n[^]*\\nreplaces: ${/^id: (.*)$/m.exec(first.page)![1]}\\ngrants: \\[${id}\\]\\n`));
  assert.match(next.said, /goes on: [\da-f]{8}, Some words\./);
  land({ 'company/critic.md': page('position', 'Two.') });
  assert.match(run([]).stdout, /agent-2[^\n]*the page of the Position has changed since the assignment/);
});

test('a temporary seat opens, and a Persona works there or is cast into a Position', t => {
  const { line, land, run } = company(t);
  line(['danish-ear', 'opened', '--ends', 'both texts are read']);
  line(['danish-ear', 'assigned', '--agent', 'new', ...kit, '--for', 'company/songs,company/tales', '--through', 'playhouses/x/personas/ear.md']);
  line(['critic', 'cast', '--persona', 'playhouses/x/personas/ear.md']);
  line(['critic', 'assigned', '--agent', 'agent-1', ...kit]);
  land();
  const { stdout } = run([]);
  assert.match(stdout, /\| danish-ear \| temporary seat \| Work ← Persona ← Agent \| agent-1, [^|]* \| company\/songs, company\/tales \|/);
  assert.match(stdout, /\| critic \| Position \| Work ← Position ← Persona ← Agent \|/);
});

test('what can\'t arrive is taken away again, and what has arrived stays as it is', t => {
  const { run, line, land, cwd } = company(t);
  const wrong = run(['write', 'nobody', 'assigned', '--agent', 'new', ...kit, '--for', 'open'], 'Words.\n');
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /no address "nobody"/);
  const { path } = line(['critic', 'assigned', '--agent', 'new', ...kit]);
  assert.equal(path, 'company/register/critic/1.md');
  assert.match(run(['check', path]).stdout, /can be delivered/);
  land();
  writeFileSync(join(cwd, path), readFileSync(join(cwd, path), 'utf8').replace('Some words', 'Other words'));
  const changed = run(['check', path]);
  assert.equal(changed.status, 1);
  assert.match(changed.stdout, /has arrived.*stays as it is/);
  assert.equal(run(['write', 'critic']).status, 2);
});

test('a seat that retires hands on what is open, and the program lists it', t => {
  const { send, line, land, run, git, ref, tip } = company(t);
  line(['critic', 'assigned', '--agent', 'new', ...kit]);
  line(['danish-ear', 'opened', '--ends', 'x']);
  land();
  for (const queue of ['queue/communication', 'queue/commission']) ref(queue, tip());
  // The seats of the letters are a list of their own, so a seat from that list retires here.
  const asked = send('post', ['write', '--from', 'critic', '--to', 'tech-table', '--subject', 'a question', '--wants', 'an answer']);
  git('checkout', '-q', '-f', '--detach', tip());
  line(['tech-table', 'opened', '--ends', 'x']);
  land();
  const without = run(['write', 'tech-table', 'retired'], 'Done.\n');
  assert.equal(without.status, 1);
  assert.match(without.stderr, new RegExp(`${asked.id} is still open`));
  assert.match(line(['tech-table', 'retired', '--hands-on', `${asked.id}=critic`]).page, new RegExp(`\\nhands-on: \\[${asked.id}=critic\\]\\n`));
  land();
  assert.match(run([]).stdout, /\| tech-table \| temporary seat \| retired \|/);
});
