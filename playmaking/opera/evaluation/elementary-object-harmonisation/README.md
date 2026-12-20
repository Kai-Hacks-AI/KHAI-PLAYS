# Elementary object harmonisation

Persona is embodied. Place is inhabited. Piece is played. Give each object enough for one performer to start from its own file. Links help the Company find related material. The Play and Plot bring the objects together and establish the opening arrangement. Performers choose what to do and manage what changes.

[Persona · TO PAST](references/persona.md) · [Place · TO SHOW](references/place.md) · [Piece · TO PLAY](references/piece.md)

## Material changes

| Reference | What the wording carries forward |
| --- | --- |
| **Shared** | The same Taxonomy wording classifies from general to specific. The same Owner wording names responsibility for an interpretation and distinguishes it from original authorship and provenance. The solo-use sentence gives each object its own practical test. Links stay useful when the objects are composed. |
| **Persona** | Projection includes speech and bearing. Shadow names what the Persona does not know about itself. Action gives the performer one characteristic, deliberate physical move. Tell is a distinct, involuntary physical signal under pressure. |
| **Place** | Shown and Withheld show the pressure through what a performer senses and what access costs or forecloses. Holds names what belongs or is normally accommodated. Offers gives the actions available in the space. A Place describes a location under particular starting conditions. The same location can be authored again under different conditions while retaining its Taxonomy. |
| **Piece** | Apparent gives perceptible form and available handling. Load Bearing gives the consequence of use or absence. Place and Yearbook give the Piece a home and a history. Following PR #54, the Place heading names its default home. The composition supplies the actual opening location or holder, and any conditions for disclosing its history. Yearbook keeps the moments that explain the present dependence. |

The workshop candidates supplied the independently playable objects and six headings apiece. The Playbook supplied the thematic lines and the semantic pairs. The Piece's default Place is the practical change from the Playbook's momentary location. Its reciprocal link from Holds helps with navigation while the Play or Plot can place it elsewhere. [Persona candidate PR #53](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/53) · [Piece candidate PR #54](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/54) · [Place candidate PR #55](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/55) · [Architecture Playbook](https://architecture.kaihacks.ai/playbook/)

## Deterministic checker contract

All three candidates provide a reference YAML example with a non-empty `title` and their literal `type`. The [shared checker](scripts/object-structure.ts) reads the required headings and their order from each file's selected reference, verifies that the reference defines six distinct headings, and checks each authored file for the required metadata and six ordered, unique, non-empty headings. Place and Piece documents without these fields would need the two YAML entries at adoption.

The [object CLI](scripts/check-object.ts) uses each file's declared YAML type to select its reference, so one batch can contain Personas, Places and Pieces. With `--type`, every file must declare the expected type and meet that reference's contract. Missing, invalid and unsupported declarations fail validation. The [Persona CLI](scripts/check-persona.ts) remains as a compatibility wrapper around the same engine, with its path-only arguments, help, status codes, diagnostics and post-batch reminder. The checker uses the same Markdown and YAML parser dependencies as the current Persona CLI. The canonical CLI checks structure. Exit codes remain `0` for success, `1` for invalid input, `2` for unreadable files, and `3` for usage or reference errors. A batch continues through input errors and reports validation errors ahead of unreadable files. The references communicate how the objects play. Solo usability, correct Taxonomy, ownership, artistic choices and relationships between objects are review judgments.

## Verification

Run the following from this review directory with Node.js 24 or later.

```sh
npm ci --ignore-scripts
npm test
npm run typecheck
node scripts/check-object.ts persona.md place.md piece.md
node scripts/check-object.ts --type place place.md
node scripts/check-persona.ts persona.md
```

All 78 tests passed on Node.js 24.20.0. Strict TypeScript checking passed. The [legacy tests](scripts/check-persona.test.ts) are copied unchanged from the production checker suite. The [new tests](scripts/check-object.test.ts) exercise all three types with automatic selection, mixed batches, explicit type challenges, invalid metadata and sections, and malformed or changed reference contracts. These are structural checks on test fixtures. The package and candidate references live in this workshop directory for Owner review.
