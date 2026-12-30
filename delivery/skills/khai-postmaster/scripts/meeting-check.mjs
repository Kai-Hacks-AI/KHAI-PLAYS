#!/usr/bin/env node
// Checks one meeting as it stands on its branch, without switching to it. An open meeting passes when everything but its
// conclusion is in order. A closed one passes only the full check, which is the same as the route's when it lands.
// Usage, from the repository: node delivery/skills/khai-postmaster/scripts/meeting-check.mjs <name> [<revision>]
// The revision is origin/meeting/<name> unless you name another. Fetch first.
import { execFileSync } from 'node:child_process';
import { meetingProblem } from '../../../queue/meetings.ts';
import { isCommit } from '../../../queue/store.ts';

const [name, revision = `origin/meeting/${name}`, ...rest] = process.argv.slice(2);
if (!name || rest.length) {
  console.error('usage: node delivery/skills/khai-postmaster/scripts/meeting-check.mjs <name> [<revision>]');
  process.exit(2);
}
const folder = `company/meetings/${name}/`;
const git = (...args) => execFileSync('git', args, { maxBuffer: 1 << 26 });
const paths = git('ls-tree', '-r', '--name-only', '--end-of-options', revision, '--', folder).toString().split('\n').filter(Boolean);
const files = new Map(paths.map(path => [path, git('show', `${revision}:${path}`)]));
const found = meetingProblem(name, files, isCommit);
const closed = files.has(`${folder}conclusion.md`);

if (!found) console.log(`${name}: closed, and it passes the full check. It can be raised.`);
else if (!closed && found.path === `${folder}conclusion.md`) {
  console.log(`${name}: open. The question and ${files.size - 1} other file(s) are in order. ${found.problem} That is expected until then.`);
} else {
  console.log(`${name}: ${found.path}: ${found.problem}`);
  process.exitCode = 1;
}
