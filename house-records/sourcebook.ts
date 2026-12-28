// Puts the authors' accounts of a house together into its Sourcebook. It moves words and writes none of its own.
//   node sourcebook.ts <house> <account.md>... > sourcebook.md
// Each account has the four sections of a Sourcebook. Under each section of the result stand the accounts in the order given,
// each under the title of its text, word for word. It stops when a section is missing, twice there, or unknown.
import { readFileSync } from 'node:fs';

const sections = ['Line of Work', 'Origin', 'Restrictions', 'Encoding'];
const stop = (message: string): never => { console.error(`STOP: ${message}`); process.exit(1); };
const [house, ...files] = process.argv.slice(2);
if (!/^[a-z][a-z0-9-]*$/.test(house ?? '') || !files.length) stop('usage: node sourcebook.ts <house> <account.md>...');

const accounts = files.map(file => {
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').replace(/^---\n.*?\n---\n/s, '');
  const [before, ...parts] = text.split(/^## /m);
  const title = /^# (.+?)(?:: text for the Sourcebook)?$/m.exec(before)?.[1] ?? stop(`${file} has no title`);
  if (before.replace(/^# .+$/m, '').trim()) stop(`${file} has text above its first section`);
  const said = new Map<string, string>();
  for (const part of parts) {
    const end = part.indexOf('\n');
    const name = part.slice(0, end).trim();
    if (!sections.includes(name)) stop(`${file}: "${name}" is no section of a Sourcebook`);
    if (said.has(name)) stop(`${file}: "${name}" stands there twice`);
    said.set(name, part.slice(end + 1).trim().replace(/^(#{3,5}) /gm, '#$1 '));
  }
  for (const name of sections) if (!said.get(name)) stop(`${file}: "${name}" is missing`);
  return { title, said };
});
if (new Set(accounts.map(({ title }) => title)).size !== accounts.length) stop('two accounts have the same title');

const body = sections.map(name => `## ${name}\n\n${accounts.map(({ title, said }) => `### ${title}\n\n${said.get(name)}`).join('\n\n')}`);
process.stdout.write(`---\nlore: 1\nlanguage: en\n---\n\n# ${house[0].toUpperCase()}${house.slice(1)} Playhouse: Sourcebook\n\n${body.join('\n\n')}\n`);
