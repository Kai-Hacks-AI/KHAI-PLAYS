// For the tests only: a house whose author waits for a yes, and an authorization that lets them write.
import { commission, folder, git, page, sha256, stage, unit, type Form } from './fixture.ts';
import type { TestContext } from 'node:test';

/** One invented Skill: its name, one type of its own, and the technical lines above a text of that type. */
export type Invented = { name: string; type: string; lines: Record<string, { from: string; optional?: boolean }>; gets?: string[] };
export const folderOf = (name: string) => `playmaking/opera/skills/${name}`;
/** The small Skill of most tests. */
export const playwright: Invented = {
  name: 'khai-playwright', type: 'position', gets: ['patterns/', 'playhouses/'],
  lines: { title: { from: 'page' }, voice: { from: 'page', optional: true }, type: { from: 'type' }, language: { from: 'brief' }, owner: { from: 'authorization', optional: true }, guid: { from: 'new' } },
};
export const SKILL_FOLDER = folderOf(playwright.name);
export const brief = `${folder}/author-brief-narrator.md`;
export const target = `${unit}/company/second.md`;
export const first: [string, string] = [`${folder}/writing-narrator.md`, page('Første besked', `Read ${brief} and write the text that it asks for. Use the khai-playwright Skill.`)];

/** What this author reads of a Skill, and what of it stays behind. */
export const readOf = ({ name, type }: Invented): Record<string, string> => ({
  [`${folderOf(name)}/SKILL.md`]: `---\nname: ${name}\ndescription: Writes a text of a house.\nlicense: CC-BY-NC-SA-4.0\n---\n\nRead references/${type}.md first.\n`,
  [`${folderOf(name)}/references/${type}.md`]: `# ${type}\n\nIt is where something happens.\n`,
});
/** The command of an invented Skill. It wants a heading in the first line of a page and quotes the first word that stands there instead. A line with a gap is a matter of the prose, and stony soil is one of the technical lines. */
export const COMMAND = `import { readFileSync } from 'node:fs';
const [word, ...rest] = process.argv.slice(2);
const done = (outcome: string, detail: object) => { console.log(JSON.stringify({ schema: 'kaal-shares/result@1', tool: 'invented', kind: 'deterministic', execution: 'COMPLETED', diagnostics: [], outcome, detail })); process.exitCode = outcome === 'PASS' ? 0 : 1; };
if (word === 'compose') {
  const { type, page, known } = JSON.parse(readFileSync(0, 'utf8'));
  const [head, ...prose] = page.split('\\n');
  const [mark, ...title] = head.split(/\\s/);
  if (mark !== '#') done('FAIL', { findings: [{ line: 1, part: 'prose', message: '"' + mark + '" is no heading.' }] });
  else {
    const above = ['title: ' + title.join(' '), 'type: ' + type, ...Object.entries(known).filter(([, value]) => value !== null).map(([name, value]) => name + ': ' + value)];
    done('PASS', { findings: [], file: ['---', ...above, '---', ...prose].join('\\n'), pageLines: [null, 1, ...above.slice(1).map(() => null), null, ...prose.map((_: string, at: number) => at + 2)] });
  }
} else {
  const findings = rest.flatMap(path => readFileSync(path, 'utf8').split('\\n').flatMap((line, at) => at === 0 && line !== '---' ? [{ path, line: 1, part: 'technical', message: 'It has no technical lines.' }]
    : line.startsWith('GAP') ? [{ path, line: at + 1, part: 'prose', message: 'Here something is missing.' }] : line === 'soil: stone' ? [{ path, line: at + 1, part: 'technical', message: 'Nothing grows on stone.' }] : []));
  done(findings.length ? 'FAIL' : 'PASS', { findings });
}
`;
export const behind = ({ name, type, lines, gets }: Invented): Record<string, string> => ({
  [`${folderOf(name)}/runner.json`]: JSON.stringify({ contract: 1, command: 'scripts/for-the-runner.ts', types: { [type]: { prose: `references/${type}.md`, lines: 'templates/lines.json' }, scroll: { prose: `references/${type}.md` } }, ...(gets ? { author: { gets } } : {}) }),
  [`${folderOf(name)}/templates/lines.json`]: JSON.stringify(lines),
  [`${folderOf(name)}/package.json`]: '{"type":"module"}\n',
  [`${folderOf(name)}/package-lock.json`]: '{"packages":{"node_modules/tool":{"version":"1.0.0","integrity":"sha512-right"}}}\n',
  [`${folderOf(name)}/scripts/for-the-runner.ts`]: COMMAND,
});
/** Everything that this author may see. */
export const inputs: Record<string, string> = {
  [brief]: page('Opgave', `Skriv en fortæller, ${target}.`, 'position_front_matter:\n  language: da\n'),
  ...readOf(playwright),
  'patterns/language/engine.md': page('Engine', 'Words.'),
};
/** Lies in the Skill as well, and no author gets it. */
export const program = behind(playwright);
/** What the Skill says about the page of the author in the tests. */
export const says = (word: string) => `${target}:1: "${word}" is no heading.\n`;

export type WritingForm = Omit<Form, 'message'> & { first?: [string, string]; inputs?: [string, string][]; skill?: string; makes?: Record<string, string | null>[]; /** The text that is there already, for the first of them, or several. */ rewrites?: [string, string] | [string, string][] };
const several = (all: [string, string] | [string, string][]): all is [string, string][] => Array.isArray(all[0]);
export function writingAuthorization({ pin, harness, id = 'auth-006', supersedes = 'null', change = text => text, first: [path, sha] = [first[0], sha256(first[1])], skill = playwright.name, makes = [{ path: target, type: 'position', owner: `${unit}/playhouse.md` }], rewrites, inputs: given = Object.entries(inputs).map(([name, text]) => [name, sha256(text)]) }: WritingForm): string {
  return change(`---
title: Authorization of the session that writes a narrator
language: en
type: run-authorization
id: ${id}
guid: "daef6fee-68d2-5368-9584-138cbc174589"
commission: ${commission}
unit: ${unit}
supersedes: ${supersedes}
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: "${pin}"
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: "${harness}"
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: [Read, Write, Edit, Skill]
    minutes: 60
    skill: ${skill}
    makes:
${makes.map((one, first) => Object.entries(one).map(([name, value], at) => `      ${at ? ' ' : '-'} ${name}: ${value}`).join('\n') + (!rewrites || first ? '' : `\n        rewrites:${several(rewrites) ? rewrites.map(([old, hash]) => `\n          - path: ${old}\n            sha256: "${hash}"`).join('') : `\n          path: ${rewrites[0]}\n          sha256: "${rewrites[1]}"`}`)).join('\n')}
    message:
      path: ${path}
      sha256: "${sha}"
    inputs:
${given.map(([name, hash]) => `      - path: ${name}\n        sha256: "${hash}"`).join('\n')}
reserve:
  writing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
cost_ceiling: null
---

# Authorization of the session that writes a narrator

One session. Not a content approval.
`);
}

/** The small GitHub of the readings, with a brief, a first message and the Skill in it. */
export function writingStage(t: TestContext, more: Record<string, string> = {}) {
  const one = stage(t);
  const pin = one.put({ ...inputs, ...program, ...more, [first[0]]: first[1] }, 'a brief');
  const authorizeWriting = (form: Partial<WritingForm> = {}) => one.put({ [`${folder}/authorizations/${form.id ?? 'auth-006'}.md`]: writingAuthorization({ pin, harness: one.harness, ...form }) }, 'authorization');
  return { ...one, pin, authorizeWriting, head: () => git(one.github, 'rev-parse', 'HEAD') };
}
