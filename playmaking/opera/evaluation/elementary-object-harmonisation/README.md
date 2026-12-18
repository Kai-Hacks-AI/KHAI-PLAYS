# Elementary object harmonisation

Persona is embodied. Place is inhabited. Piece is played. Give each object enough for one performer to start from its own file. Links help the Company find related material. The Play and Plot bring the objects together and establish the opening arrangement. Performers choose what to do and manage what changes.

[Persona · TO PAST](persona.md) · [Place · TO SHOW](place.md) · [Piece · TO PLAY](piece.md)

## Material changes

| Reference | What the wording carries forward |
| --- | --- |
| **Shared** | The same Taxonomy wording classifies from general to specific. The same Owner wording names responsibility for an interpretation and distinguishes it from original authorship and provenance. The solo-use sentence gives each object its own practical test. Links stay useful when the objects are composed. |
| **Persona** | Projection includes speech and bearing. Shadow gives the blind spot underneath that presence. Action offers one characteristic deliberate physical move and a cue another performer can pick up in composition. Tell is the involuntary physical signal that can surface under pressure. The performer can embody the Persona alone, use the Action when it fits, and respond to whatever happens. |
| **Place** | Shown and Withheld show the pressure through what a performer senses and what access costs or forecloses. Holds and Offers connect enduring features and ordinary capacity to available action. A Place describes a location under particular starting conditions. The same location can be authored again under different conditions while retaining its Taxonomy. |
| **Piece** | Apparent gives perceptible form and available handling. Load Bearing gives the consequence of use or absence. Place and Yearbook give the Piece a home and a history. Following PR #54, the Place heading names its default home. The composition supplies the actual opening location or holder, and any conditions for disclosing its history. Yearbook keeps the moments that explain the present dependence. |

The workshop candidates supplied the independently playable objects and six headings apiece. The Playbook supplied the thematic lines and the semantic pairs. The Piece's default Place is the practical change from the Playbook's momentary location. Its reciprocal link from Holds helps with navigation while the Play or Plot can place it elsewhere. [Persona candidate PR #53](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/53) · [Piece candidate PR #54](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/54) · [Place candidate PR #55](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/55) · [Architecture Playbook](https://architecture.kaihacks.ai/playbook/)

## Checker assessment

The Persona checker already reads the template's single fenced YAML example and plain level-two headings. The harmonised reference retains the example, `title`, `type: persona`, and the six headings in their current order. The current checker can use this contract as written. [Persona checker](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/000cc59539f33253e9028b7f47cb09cfa69efa4e/playmaking/opera/skills/khai-playwright/scripts/check-persona.ts) · [Checker tests](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/000cc59539f33253e9028b7f47cb09cfa69efa4e/playmaking/opera/skills/khai-playwright/scripts/check-persona.test.ts)

Deterministic checking for Place and Piece would require covering two additional heading contracts. For that coverage, reuse the Persona checker's Markdown parsing and section checks for heading names, order, uniqueness, and non-empty content. Select the intended reference explicitly. Keep Persona's existing metadata rules and CLI behaviour. Check Place and Piece bodies against their headings with their existing file formats, including documents with no front matter. The current references define no required YAML keys for those types. [Current Place reference](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/000cc59539f33253e9028b7f47cb09cfa69efa4e/playmaking/opera/skills/khai-playwright/references/place.md) · [Current Piece reference](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/000cc59539f33253e9028b7f47cb09cfa69efa4e/playmaking/opera/skills/khai-playwright/references/piece.md)

Solo playability, Taxonomy specialisation, legitimacy of ownership claims, and how the facets work together are matters for artistic review. Keep those judgments in the proposed assessments and the Owner's separately commissioned Play. These candidates are for review together.
