// For the tests only: a house whose author waits for a yes, and an authorization that lets them write.
import { commission, folder, git, page, sha256, stage, unit, type Form } from './fixture.ts';
import type { TestContext } from 'node:test';

export const SKILL_FOLDER = 'playmaking/opera/skills/khai-playwright';
export const brief = `${folder}/author-brief-narrator.md`;
export const first: [string, string] = [`${folder}/writing-narrator.md`, page('Første besked', `Read ${brief} and write the text that it asks for. Use the khai-playwright Skill.`)];
/** Everything that this author may see. */
export const inputs: Record<string, string> = {
  [brief]: page('Opgave', 'Skriv en fortæller, playhouses/andersen/company/second.md.'),
  [`${SKILL_FOLDER}/SKILL.md`]: '---\nname: khai-playwright\ndescription: Writes a text of a house.\n---\n\nRead references/place.md first.\n',
  [`${SKILL_FOLDER}/references/place.md`]: '# Place\n\nA place is where something happens.\n',
  'patterns/language/engine.md': page('Engine', 'Words.'),
};
/** Lies in the Skill as well, and no author gets it. These small checks want a heading in the first line, and they quote the first word that stands there instead. */
export const program: Record<string, string> = {
  [`${SKILL_FOLDER}/package.json`]: '{"type":"module"}\n',
  [`${SKILL_FOLDER}/package-lock.json`]: '{"packages":{"node_modules/tool":{"version":"1.0.0","integrity":"sha512-right"}}}\n',
  [`${SKILL_FOLDER}/scripts/check-object.ts`]: `import { readFileSync } from 'node:fs';
for (const path of process.argv.slice(2) as string[]) {
  const [word] = readFileSync(path, 'utf8').split(/\\s/);
  if (word === '#') console.log(path + ': passed.');
  else { console.error(path + ':1: "' + word + '" is no heading.'); process.exitCode = 1; }
}
`,
  [`${SKILL_FOLDER}/scripts/check-persona.ts`]: 'console.log("Read each Persona once more.");\n',
};
/** What these checks say about the text of the author in the tests. */
export const says = (word: string) => `playhouses/andersen/company/second.md:1: "${word}" is no heading.\n`;

export type WritingForm = Omit<Form, 'message'> & { first?: [string, string]; inputs?: [string, string][] };
export function writingAuthorization({ pin, harness, id = 'auth-006', supersedes = 'null', change = text => text, first: [path, sha] = [first[0], sha256(first[1])], inputs: given = Object.entries(inputs).map(([name, text]) => [name, sha256(text)]) }: WritingForm): string {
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
