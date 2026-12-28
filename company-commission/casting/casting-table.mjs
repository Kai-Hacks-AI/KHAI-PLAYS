// A trial for the design in structure.md. Nothing calls it.
// node casting-table.mjs <repository>            prints the casting table that the front matter of company/README.md stands for
// node casting-table.mjs <repository> --check    exit 1 if the table in the file is another one, or missing
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, posix, resolve } from 'node:path';

const [repo, mode] = process.argv.slice(2);
const { parse } = createRequire(join(resolve(repo), 'playmaking/opera/skills/khai-dramaturg/package.json'))('yaml');
const read = path => {
  const [, head, body] = readFileSync(join(repo, path), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error(`${path} has no front matter`);
  return { data: parse(head), body: body.replaceAll('\r\n', '\n') };
};
const at = 'company/README.md';
const { data, body } = read(at);
const link = path => `[${read(path).data.title}](${posix.relative(posix.dirname(at), path)})`;
const pin = path => {
  const [area, slug] = path.split('/');
  return data.lenders?.[path] ?? data.lenders?.[slug] ?? data.lenders?.[`${slug}-${area === 'plays' ? 'play' : 'playhouse'}`];
};
const rows = Object.values(data.uses.sections).map(({ required }) => {
  const of = type => required.find(path => read(path).data.type === type);
  const [position, persona] = [of('position'), of('persona')];
  return `| ${link(position)} | ${persona ? `${link(persona)} | \`${pin(persona)}\`` : 'Vacant | —'} |`;
});
const table = ['| Position | Persona | Source revision |', '|---|---|---|', ...rows].join('\n');
if (mode === '--check') {
  const found = body.split(/\n{2,}/).map(block => block.trim()).filter(block => block.startsWith('| Position | Persona |'));
  if (found.length !== 1 || found[0] !== table) { console.error(`The casting table differs from the front matter. It should be:\n${table}`); process.exit(1); }
  console.log('The casting table and the front matter agree.');
} else console.log(table);
