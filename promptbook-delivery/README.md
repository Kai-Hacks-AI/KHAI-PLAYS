# One Promptbook for each scene, and what each role gets from it (1200)

A proposal of Preview Panel on the Owner's direction on [#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8143300059). No frozen file changes, and nothing here is used in a session before the Owner says yes.

A performer's card held three things in one file: a want, a private fact and an instruction. Each of them has a home already.

| What a card held | Its home |
|---|---|
| what somebody wants, what presses, what somebody knows alone | a **Plot**: Cue, Aim, Stage and Tension |
| who the person is | the **Persona**, as now |
| a note, a slip or a screen with its words | a **Piece** |
| who gets what, how contributions work, events, when the scene ends | the **Performance Promptbook**, in the five chapters of the Director Skill |
| what the reader checks, the guarded facts, the form of the answers | the **evaluation instructions**. No performer sees the guarded facts |

`node derive.mjs <scene> <folder>` makes each role's folder from the Promptbook. `### Only Kim` marks what Kim gets alone. The folders are transport: `derived.json` holds the hashes, nobody edits them, and `--check` fails if one differs. The program stops

- if somebody's folder holds six words in a row that only somebody else knows,
- if a chapter is missing or a passage names nobody of the company,
- if words are fixed and `fixed.json` gives no reason for them.

| Scene | What it shows |
|---|---|
| `scenes/de` | the German scene of evaluation-2, as proposed in 1109. The opening is the same, and every sentence of both private cards arrives with the same person. Only two words of the rules change, because there is no card any more |
| `scenes/E-EN` | a scene for Language with a Director, an event and a Piece. No line of speech is fixed any more |

`node --test derive.test.mjs` runs five tests. The Plots, the Piece and the Personas pass the checks of the Playwright Skill. The Promptbook has no check yet.
