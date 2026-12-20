# Plan · TO DOIT

This Workshop proposes an independent Plan that gives a Play both an undertaking and a point of entry into its progress. The baseline is [PR #58’s production architecture](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/58) and [PR #59’s frozen Plot candidate](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/59), together at [`febe7d2`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/febe7d2d507aeace21e47e8e6300b5e9a359d4cf).

[Proposed reference](references/plan.md) · [Independent Plan](work/the-next-keeper.md) · [Three Play castings](work/instantiations.md) · [Competing Plans and a partial opening](work/progress-and-competition.md)

## Original and current references

The original Playbook calls Plan “the mapping of intent.” Direction carries the artistic or civic purpose. Orders turn it into responsibilities, Implementation sets the boundaries of execution, and Targets make the undertaking answerable to observable results. A Plan is resolved once no target remains open. The Playbook expects concrete assignments to Personas, Positions or roles and situates its constraints in a particular staging environment. [Architecture Playbook · Plan](https://architecture.kaihacks.ai/playbook/#plan)

The production reference was introduced for *The Last Airing*. Its text is identical at the Workshop baseline. It adds Taxonomy and Owner, admits production and in-world Plans, and expressly allows several Plans to compete. Orders already permits an assignment to a role, which is an opening for reuse. Owner asks what the Plan is for and invites a link to that undertaking, duplicating some of Direction. Targets requires every row to start open, so the reference has no direct way to express a Play opening after work has already been done. [Introduction in PR #19](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/19) · [Production reference at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/febe7d2d507aeace21e47e8e6300b5e9a359d4cf/playmaking/opera/skills/khai-playwright/references/plan.md)

In the archived *Last Airing* variants, both Plans sought a complete farewell and used the same target criteria. Preparing the live read and holding for the recording put different duties, equipment and authority in play when the guest’s arrival slipped. The declared approach mattered even when different approaches could satisfy the same broadcast target. A target about the chosen approach would be needed to record that abandoning it had a distinct consequence. These variants were supplied separately to past runs. The new Workshop illustration puts competing Plans into play together. [Read live](../../rehearsals/plan/02-company/plan-read-live.md) · [Hold for the recording](../../rehearsals/plan/02-company/plan-hold-for-recording.md) · [Archived rehearsal observations](../../rehearsals/plan/05-evolution/README.md)

## What the candidate changes

| Chapter | Responsibility in the candidate |
| --- | --- |
| Direction | Give the undertaking a reason and a result worth pursuing even if the setting changes. |
| Orders | Assign commitments to participants by responsibility. Distinguish what someone undertakes for this Plan from duties they hold in every situation. |
| Implementation | State the dependencies, resources, permissions and limits the approach relies on. The Play supplies their concrete form and any external deadline. |
| Targets | Define observable results and any authored starting verdicts. The Play’s casting records which concrete results and verdicts it inherits. |

Taxonomy classifies the undertaking. Owner identifies who is responsible for this interpretation, leaving Direction to say why someone pursues it. The candidate keeps the existing markers. It makes the difference between withdrawal and inapplicability explicit. Withdrawal is a decision to drop a target that applied. Inapplicability means the circumstance the target covers is absent. A result stays open while there is still an opportunity to achieve it. A missed condition becomes a failure when that opportunity closes. Resolution means every target is settled and can include missed or withdrawn results.

[The Next Keeper](work/the-next-keeper.md) gives successors the means to continue an undertaking after an outgoing keeper leaves. The same Orders and five criteria are cast around a kitchen-table card game, a floating market’s stall allocation and a lunar art archive. The [opening illustrations](work/progress-and-competition.md) show how the same Plan can compete for a resource and how a Play can inherit an uneven record of progress.

## Plan, Plot and Play

**Plan** maps what participants intend, undertake and can observe about their progress. **Plot** casts the forces that make their choices dramatic. A Plan can give a participant a reason for an Aim, while people carrying the same Plan can still have different Aims about what to do now. Orders expresses what someone has undertaken. Stage says who can reach or control the means to act when the pressure comes into play. A target can succeed while the Plot turns against the person who wanted it. [Frozen Plot candidate at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/febe7d2d507aeace21e47e8e6300b5e9a359d4cf/playmaking/opera/evaluation/plot-to-cast/references/plot.md)

**Play** casts the participants, Places and Pieces and situates the Plans in its telling. Its existing chapters can show where a Plan is taken up or persists across Plots in **Arc**, who carries it and what they have available in **Company**, and which results and facts the opening or handoff inherits in **Triggers**. **Stakes** can say what a verdict means to the people pursuing the Plan. Carrying work forward can require more than a verdict. The next Plot may need to know who has a Piece, who can still act, or who has learned why a target failed. Once the Play is under way, performers manage whether and how to continue. [Play reference at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/febe7d2d507aeace21e47e8e6300b5e9a359d4cf/playmaking/opera/skills/khai-playwright/references/play.md)

A Plan can begin before the first Plot and outlast the last. Several Plans can share a Direction and compete over means, or pursue different ends with the same scarce resource. An open target may matter in the next Plot even after the existing pressure changes. The Workshop uses prose for these relationships. As performers act, verdicts belong to the progress of that casting. The reusable Plan retains its authored target definitions and any authored starting verdicts.

## Implications for the shared structural checker

The production checker supports only Persona, Place and Piece. It derives type from YAML or challenges it with `--type`, and reads the reference’s ordered section names. The Plan candidate uses the same `title` and `type` metadata and six ordered headings. A later adoption could register `plan` and derive its headings from the approved reference while preserving both invocation modes and legacy Persona compatibility. [Shared checker at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/febe7d2d507aeace21e47e8e6300b5e9a359d4cf/playmaking/opera/skills/khai-playwright/scripts/object-structure.ts)

The shared heading check can require a populated Targets section. A later Plan-specific check could require exactly one verdict marker per target, chosen from `[ ]`, `[x]`, `[F]`, `[W]` and `[-]`, followed by nonempty result text. Reject missing, repeated or unknown markers and blank result text. Accept both mixed and fully settled openings. The generic Markdown task-list syntax cannot represent all five markers on its own.

Reviewers judge whether a verdict is justified by events and whether the undertaking succeeded. Role fit, competing commitments and whether the ending stays open also need a reading of the material. Adoption would need regression coverage for verdict syntax, mixed batches, explicit type mismatches and legacy behavior. This is a checker design note for later discussion.
