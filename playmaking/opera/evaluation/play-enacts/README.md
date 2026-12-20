# Play · ENACTS

This Workshop aligns Play with the [adopted elementary references](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/58), the [frozen Plot candidate](../plot-to-cast/references/plot.md), and the [frozen Plan candidate](../plan-to-doit/references/plan.md) at [`7a3dcc2`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/7a3dcc21efd57082a2d656c64b67d936329bb47c).

[Proposed reference](references/play.md) · [The Window Map, an illustrative composition](work/play.md)

## Original and current references

The original Playbook calls Play “the staging of tales.” Estate and Name establish identity, Company and Triggers give the telling its participants and conditions, and Arc and Stakes give it shape and pressure. Arc already allows interweaving. Triggers and the closing formula describe Plots as firing in turn, with the close of one cueing the next. That works for a chain. A recurring or concurrent Plot needs its own entry or continuation even when another Plot is active. [Architecture Playbook · Play](https://architecture.kaihacks.ai/playbook/#play)

The production ENACTS reference keeps the six chapters and a title and English description for discovery. Its Estate distinguishes the Play's ownership and sources from the stewardship of borrowed material. Company already serves as a linked inventory and distinguishes required material from material the Director or performers may choose. Arc asks what order changes, and Triggers asks for handoffs while explicitly leaving decisions open. Those are useful authoring instructions. The reference leaves the casting of a reusable Plot or Plan implicit and gives no specific place to record a Plan's inherited progress. [First ENACTS reference in PR #22](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/22) · [Production reference at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/7a3dcc21efd57082a2d656c64b67d936329bb47c/playmaking/opera/skills/khai-playwright/references/play.md)

The archived ENACTS rehearsal already needed to carry a Piece's actual location forward when it depended on an earlier decision. The same distinction applies here. A reusable Piece supplies its usual home, a Play supplies its location and custody at opening, and performers carry forward any change. An authored Plan supplies criteria and any starting verdicts given in its definition. The Play supplies the facts and progress of this casting. [Archived ENACTS observations](../../rehearsals/play/05-evolution/README.md) · [Frozen Plan candidate](../plan-to-doit/references/plan.md)

## What the candidate changes

| Chapter | Responsibility in the candidate |
| --- | --- |
| Estate | Keep stewardship, authorship, heritage, and source or loan provenance legible. |
| Name | Give the telling a title under which its Plots can play. |
| Arc | Link the dramatic forces and show the shape their order, overlap, return or persistence can make. |
| Company | Link the inventory and cast who and what answers each Plot's or Plan's requirements. |
| Triggers | Set inherited facts and verdicts, the conditions under which pressures come into play, and what subsequent passages carry forward. |
| Stakes | Make choices matter across the telling, including when a Plan stays open after the last Plot. |

The original pairings still organize the work. Estate and Name identify the telling. Company and Triggers put it within performers' reach. Arc and Stakes explain why these particular pressures belong together.

[The Window Map](work/play.md) casts three linked Plots and two linked Plans with three Personas, one Place and one Piece. It starts with a dispute over use of the board. The first bell activates a second Plot while the first pressure can still be active. At the second bell, the walkers' window closes and a third Plot takes up the handover. It inherits whoever has the board, what was shown, who knows why and which Plan targets are still open. One Plan arrives partly executed. Both can compete for the same board. The bells establish timing, while their consequences depend on the performers.

## Implications for the shared structural checker

The baseline checker derives a type from YAML or challenges it with `--type`. It accepts Persona, Place and Piece, preserves a Persona-only compatibility wrapper, and reads six plain, distinct level-two headings and an example with exactly `title` and `type` from each reference. A later Workshop extension could register Plot, Plan and Play and use type-specific metadata requirements while keeping the common section checks and both CLI modes. [Shared checker at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/7a3dcc21efd57082a2d656c64b67d936329bb47c/playmaking/opera/skills/khai-playwright/scripts/object-structure.ts)

| Type | Ordered chapters | Metadata and structural considerations |
| --- | --- | --- |
| Persona | Taxonomy, Owner, Projection, Action, Shadow, Tell | Preserve `title`, `type: persona`, and the legacy CLI behavior. |
| Place | Taxonomy, Owner, Shown, Holds, Offers, Withheld | Preserve `title`, `type: place`, and the adopted reference. |
| Piece | Taxonomy, Owner, Place, Load Bearing, Apparent, Yearbook | Preserve `title`, `type: piece`, and the adopted reference. |
| Plot | Taxonomy, Owner, Cue, Aim, Stage, Tension | Require `title` and `type: plot` for the candidate. `Aim` belongs to Plot and `Action` remains in Persona. |
| Plan | Taxonomy, Owner, Direction, Orders, Implementation, Targets | Require `title` and `type: plan`. A Plan-specific rule can require one permitted verdict marker and nonempty result text per target, including mixed or fully settled openings. |
| Play | Estate, Name, Arc, Company, Triggers, Stakes | The candidate adds `type: play` and retains `title` and `description`. Check that the description is nonempty text. English and the one-sentence guidance remain editorial. Preserve optional file-level `voice`. |

Regression coverage should include a mixed batch of all six, an explicit type mismatch, preserved Persona diagnostics, and unchanged validation of the adopted three types. Exercise the Plan marker cases and a Play with the required description and optional voice. Existing Plays may have a title and description with no type. A future adoption needs a deliberate compatibility or migration decision for those files.

The six ordered chapters, metadata and Plan marker syntax can be checked deterministically. Reading establishes whether the Company can enact the casting, when a Plot is active, whether a verdict has evidence and whether the Stakes stay open. Prose and navigational links are sufficient for this proposal. The checker implications remain a design note for the later Workshop.
