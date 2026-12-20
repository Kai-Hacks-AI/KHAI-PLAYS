# Plot · TO CAST

This Workshop proposes a reusable Plot that a Play can cast with concrete Personas, Places and Pieces. The baseline is the elementary object architecture adopted in [PR #58](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/58), merged at [`544886d`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/544886d69f645cab9f6e0a5eccf73e15f6b26535).

[Proposed reference](references/plot.md) · [Abstract Plot](work/the-closing-window.md) · [Three Play castings](work/instantiations.md) · [Plot and Scene illustrations](work/plot-and-scene.md)

## Original and current references

The original Playbook gives Plot its artistic task, “the casting of forces.” Cue gives the pressure already present and Stage gives that pressure a physical arrangement. Action makes the participants’ public drives visible, and Tension makes each drive harder to carry through. The original explains why a Plot needs both pairs. Its examples of deployment and official stances assume the concrete materials are already known. [Architecture Playbook · Plot](https://architecture.kaihacks.ai/playbook/#plot)

The repository’s first TO CAST reference, introduced for *The Wrong Name*, condensed that idea into six ordered chapters and explicitly left the outcome to play. Its text is identical in the PR #58 baseline. Taxonomy attaches the Plot to a larger telling. Cue specifies the starting Place, Action names what each Persona pursues, and Stage places those Personas and their Pieces and permits fixed event order. This gives a Director a legible scene for a particular Play. Reusing the force arrangement entails extracting it from the named objects and event sequence. [Introduction in PR #21](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/21) · [Current reference at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/544886d69f645cab9f6e0a5eccf73e15f6b26535/playmaking/opera/skills/khai-playwright/references/plot.md)

The two archived *Wrong Name* variants show why order can matter. Moving the family’s entrance ahead of the discovery changes who is present when the mistake can be learned and what exposing it costs. The reusable part is the relation between access, knowledge and witnesses. A Play can set that relation at entry or supply a concrete trigger. Having the person at the cloth make an inspection at a specified beat is a different commitment, since it chooses the performer’s move. [Before the entrance](../../rehearsals/plot/02-company/plot-before-entrance.md) · [After the entrance](../../rehearsals/plot/02-company/plot-after-entrance.md) · [Archived rehearsal observations](../../rehearsals/plot/05-evolution/README.md)

## Proposed change

Keep the six chapters and rename Action to Aim. An Aim says what a participant openly wants and where that want meets another. A Persona’s Action remains the characteristic physical move they bring to any encounter. Tension specifies who privately carries the fact, motive or resistance at the opening. It leaves disclosure to play.

Cue and Stage supply the minimum conditions under which those forces meet. Cue says what makes the pressure felt when the Plot opens. Stage says where participants are and what they can perceive, reach or control at that opening, including how they can affect one another across Places. Taxonomy classifies the dramatic situation independently of its host Play. Owner records responsibility for the Plot’s interpretation and relevant provenance.

[The Closing Window](work/the-closing-window.md) holds the same pressure, divided control and private costs across all three [castings](work/instantiations.md). A shadow image is made visible, a seed packet changes physical custody, and a lunar audio forecast is made usable by listeners. Each Play supplies different means of acting and a different cost of delay. The castings are authored illustrations for discussion.

## Plot and Scene

A Plot defines forces that can continue as the staged action shifts in place, time or focus. A Scene is a stretch of that staged action. The Plot’s opening conditions apply when its pressure first comes into play. Later Scenes carry forward what has changed in access, knowledge and stakes. A Scene can also bring several Plots into play at once. Their Aims can compete for the same participant or resources while each Plot keeps its own pressure and private complications. [Plot and Scene illustrations](work/plot-and-scene.md)

## Implications for Play

A Play can use its existing chapters to describe the casting in prose. **Arc** can link the Plots and say where they continue, run in sequence or interweave. **Company** can show which Personas carry each Plot’s Aims and which Places and Pieces make the arrangement possible. **Triggers** can record where a Plot’s pressure comes into play, which external conditions matter, and what any handoff needs to carry forward. **Stakes** can say what changes in this telling if participants act, wait or fail to agree. The casting excerpts use those four headings as an illustration. [Play reference at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/544886d69f645cab9f6e0a5eccf73e15f6b26535/playmaking/opera/skills/khai-playwright/references/play.md)

In reviewing a casting, check the fit against the objects’ own affordances. A Piece’s default home remains in its reference, while the casting can place it in a participant’s hand at the opening. A particular Place can supply a sightline or an access limit. A concrete Persona can carry the assurance required by Tension without revising their characteristic Action. The Play establishes who knows each opening fact. Familiarity with a Piece or a Place can explain that knowledge without spreading it to the whole Company.

When adapting a host-bound Plot, retain any relation or dependency needed to produce the pressure. Put host-specific identity, custody and timing in the casting. Give an independent deadline or arrival to Triggers and material behavior to the relevant Place, Piece or Process. Treat a participant’s chosen move or response as open. Existing authored Plays can continue using their current linked Plots during any future transition.

## Implications for the shared structural checker

The baseline checker derives a type from YAML or challenges it with `--type`. It supports `persona`, `place` and `piece` and reads six distinct level-two headings and a YAML example with `title` and `type` from each reference. This proposal keeps those structural conventions and uses `type: plot` in the candidate. A later adoption could add `plot` to the supported set and derive `Taxonomy`, `Owner`, `Cue`, `Aim`, `Stage` and `Tension` from its reference. The canonical CLI would keep its two modes and the Persona wrapper would retain its current behavior. A later change would need regressions for a mixed batch containing Plot, an explicit type mismatch, and a legacy `Action` heading where `Aim` is required. [Shared checker at the baseline](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/544886d69f645cab9f6e0a5eccf73e15f6b26535/playmaking/opera/skills/khai-playwright/scripts/object-structure.ts)

A structural pass can verify metadata, heading order, uniqueness and content. Whether the Plot survives a change of setting, the cast can enact its arrangement, and the outcome stays open requires a reading against the Plot and its castings. A checker should leave that judgment to review. Compatibility with older Plot files would be an adoption decision. Archived Works are outside this Workshop’s scope.

## For Owner discussion

The review question is whether the Play’s existing chapters can make the casting and the continuity of each Plot legible in prose when the action spans Scenes or shares one.
