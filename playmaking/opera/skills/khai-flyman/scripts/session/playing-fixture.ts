// For the tests only: a house in which a play waits for a yes, and an authorization that allows it.
import type { TestContext } from 'node:test';
import { commission, folder, page, sha256, stage, unit, type Form } from './fixture.ts';

export const persona = `${unit}/personas/lamplighter.md`;
export const assignments = { director: `${folder}/director-harbour.md`, performer: `${folder}/performer-harbour.md` };
export const added: Record<string, string> = {
  [persona]: page('Lygtetænderen', '## Action\n\nHan tænder lygterne, også når det er lyst.', 'voice: "Kort og sent."\n'),
  [assignments.director]: page('Til instruktøren', 'Du finder på, hvad der sker. Skriv kun det, som den anden hører.'),
  [assignments.performer]: page('Til den spillende', 'Vær den, som siden fortæller om. Svar kun som den.'),
};
export type Parts = { director: string[]; performers: Record<string, string[]> };
export const cast: Parts = { director: [assignments.director, persona], performers: { Lygtetænderen: [persona, assignments.performer] } };
/** Three performers: a second person, and somebody who holds a place and a thing. */
export const others: Record<string, string> = {
  [`${unit}/personas/fisher.md`]: page('Fiskerkonen', '## Action\n\nHun tæller sine børn.'),
  [`${unit}/places/quay.md`]: page('Kajen', '## Shown\n\nHer er glat.'),
  [`${unit}/pieces/net.md`]: page('Nettet', '## Apparent\n\nDet har et hul.'),
};
export const many: Parts = { director: [assignments.director, persona], performers: { Lygtetænderen: [persona, assignments.performer], Fiskerkonen: [`${unit}/personas/fisher.md`, assignments.performer], 'Alt andet': [`${unit}/places/quay.md`, `${unit}/pieces/net.md`, assignments.performer] } };

export type PlayingForm = Omit<Form, 'message'> & { cast?: Parts; hashes?: Record<string, string> };
export function playingAuthorization({ pin, harness, id = 'auth-006', supersedes = 'null', change = text => text, cast: parts = cast, hashes = {} }: PlayingForm): string {
  const message = (paths: string[]) => paths.map(path => `        - path: ${path}\n          sha256: "${hashes[path] ?? sha256(added[path] ?? others[path] ?? path)}"`).join('\n');
  return change(`---
title: Authorization of a play in turns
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
  - id: P1
    role: playing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools: []
    minutes: 60
    turns: 3
    director:
      instructions: null
      message:
${message(parts.director)}
    performers:
${Object.entries(parts.performers).map(([name, paths]) => `      - name: ${name}\n        instructions: null\n        message:\n${message(paths).replace(/^/gm, '  ')}`).join('\n')}
reserve:
  playing: 1
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
cost_ceiling: null
---

# Authorization of a play in turns

One play. Not a content approval.
`);
}

/** The small GitHub of the readings, with a Persona and what the two are told. */
export function playingStage(t: TestContext, more: Record<string, string> = {}) {
  const one = stage(t);
  const pin = one.put({ ...added, ...more }, 'what is played');
  const authorizePlaying = (form: Partial<PlayingForm> = {}) => one.put({ [`${folder}/authorizations/${form.id ?? 'auth-006'}.md`]: playingAuthorization({ pin, harness: one.harness, ...form }) }, 'authorization');
  return { ...one, pin, authorizePlaying };
}
