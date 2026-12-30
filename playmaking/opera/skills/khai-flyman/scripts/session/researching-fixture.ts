// For the tests only: a house in which a research session waits for a yes, and an authorization that allows it.
import type { TestContext } from 'node:test';
import { commission, folder, page, sha256, stage, unit, type Form } from './fixture.ts';

export const position = 'company/dramaturg.md';
export const assignment = `${folder}/dramaturg-lamps.md`;
export const skillPage = 'playmaking/opera/skills/khai-dramaturg/SKILL.md';
export const added: Record<string, string> = {
  [position]: page('Dramaturg', '## Has\n\nFinished works, side by side.', 'type: position\n'),
  [assignment]: page('Til dramaturgen', 'Find ud af, hvad en lygtetænder brugte i 1846. Nævn hver side, som du bygger på.'),
  [skillPage]: '---\nname: khai-dramaturg\ndescription: Researches.\n---\n\n# Dramaturg\n\nResearch before the first page.\n',
};
export type ResearchingForm = Omit<Form, 'message'> & { paths?: string[]; hashes?: Record<string, string> };
export function researchingAuthorization({ pin, harness, id = 'auth-006', supersedes = 'null', change = text => text, paths = [skillPage, position, assignment], hashes = {} }: ResearchingForm): string {
  return change(`---
title: Authorization of a research session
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
  - id: D1
    role: researching
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: [search, open]
    minutes: 60
    searches: 5
    pages: 4
    instructions: null
    message:
${paths.map(path => `      - path: ${path}\n        sha256: "${hashes[path] ?? sha256(added[path] ?? path)}"`).join('\n')}
reserve:
  researching: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
cost_ceiling: null
---

# Authorization of a research session

One session. Not a content approval.
`);
}

/** The small GitHub of the readings, with the Dramaturg's page, the Skill and what is asked. */
export function researchingStage(t: TestContext, more: Record<string, string> = {}) {
  const one = stage(t);
  const pin = one.put({ ...added, ...more }, 'what the Dramaturg gets');
  const authorizeResearching = (form: Partial<ResearchingForm> = {}) => one.put({ [`${folder}/authorizations/${form.id ?? 'auth-006'}.md`]: researchingAuthorization({ pin, harness: one.harness, ...form }) }, 'authorization');
  return { ...one, pin, authorizeResearching };
}
