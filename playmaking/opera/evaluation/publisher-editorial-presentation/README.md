# Workshop · Publisher · Editorial Presentation

How KHAI PLAYS could turn raw Performance output into an immersive audience experience while the dramatic record stays authoritative. This Workshop starts from `ec827d6` on `repertoire/playmaking.opera` and runs independently of the [Director HACKS refinement](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/80).

- [Current-state assessment](current-state.md) · What the Publisher, Flyman and Director Skills provide now, and the three record layers already in use.
- [Evidence from archived Performances](evidence.md) · All 25 Performances from HACKS Experiments I–IV, classified by provenance and effect.
- [Responsibility boundaries and editorial principles](principles.md) · Director, Publisher, Editor and Flyman. Candidate principles, operations, and how captured and live targets differ.
- [Experiment VI · Editorial Presentation](experiment-vi.md) · Proposed evaluation on archived material, including the difficult cases. Not executed.
- [Open architectural decisions](decisions.md) · Questions for Owner discussion, including whether a dedicated Editor Skill is warranted.

## Main findings

1. **The only intrusion found in all 25 runs is mechanically separable.** Every Performer’s first visible message was a preparatory announcement in the runtime’s `commentary` phase. The performed text arrived separately as `final_answer`. Removing the announcement needs a policy decision, not an editorial judgement.
2. **Most of what reads as out-of-role is authored.** Lines such as “*The voice from the turn is yours.*” and “*There’s room here for the ghost to speak.*” perform the Promptbooks’ own Human and Collaboration wording (“the telling”, “can be yours”, “The ghost can speak to the telling”). Removing them would change the Director’s invitation. That would not count as removing assistant overhead.
3. **The hardest cases carry knowledge.** Some lines look like explanations but state what the Human can perceive, what their words reach, or what remains unknown. One example is “*If you speak, your words go into the telling.*” Another is the ghost reply “Len’s reason is still his to give.” Removing those lines changes the Knowledge boundary.
4. **The most visible semantic failure is closure, and an Editor must not repair it.** In 15 of the 25 runs, the Performer continued beyond the authored close. Eight runs ended with three different closing forms. Cutting the extra material changes what the record shows happened. Deciding what to publish is a governed decision, not a clean-up.
5. **Live presentation is stricter than captured publication.** An edit in a live session changes what the Human sees. The Company still holds the unedited text in its context, so the two sides’ knowledge can drift apart. A live Editor should probably suppress non-performed phases and render typography, and nothing more.

Each edition can be traced if three conditions hold. The source digest is recorded, every operation comes from a closed vocabulary, and the edition can be reproduced from the source plus its edit record.

## Scope and status

This is a Workshop only. It changes no production Skill, Promptbook, HACKS material or archived Performance, and it implements no postprocessing or delivery pipeline. No external historical instruction collection was consulted. Experiment VI is a design only, and no Editor sessions have been opened. The Workshop returns for Owner discussion.
