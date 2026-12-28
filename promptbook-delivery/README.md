# One Promptbook for each scene, and what each role gets from it (1200)

A proposal of Preview Panel on the Owner's direction on [#553](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/553#issuecomment-8143300059). No frozen file changes, and nothing here is used in a session before the Owner says yes.

A performer's card held three things in one file: a want, a private fact and an instruction. Each of them has a home already.

| What a card held | Its home |
|---|---|
| what somebody wants, what presses, what somebody knows alone | a **Plot**: Cue, Aim, Stage and Tension |
| who the person is | the **Persona**, as now |
| a note, a slip or a screen with its words | a **Piece** |
| who gets what, how contributions work, events, when the scene ends | the **Performance Promptbook**, in the five chapters of the Director Skill |
| what is varied, what stays fixed and why, who may decide what | the **Production Promptbook**, one for each evaluation, in `productions/`. It never reaches a room |
| what the reader checks, the guarded facts, the form of the answers | the **evaluation instructions**. No performer sees the guarded facts |

`node derive.mjs <scene> <folder>` makes each role's folder from the Promptbook. `### Only Kim` marks what Kim gets alone. The folders are transport: nobody edits them, and `--check` fails if one differs. Outside the rooms lie `run.json`, the schedule for the program that carries the messages, and `derived.json`, which says what each role got and from which sources. The program stops

- if somebody's folder holds six words in a row that only somebody else knows, or a shorter fixed inscription or line. A Pattern that is added for one version goes through the same check,
- if a file comes from outside the scene, by a path or by a link,
- if a chapter is missing or a passage names nobody of the company,
- if words are fixed and `fixed.json` doesn't say who gives them to whom, when and why,
- if the scene could end before both have answered an event.

| Scene | What it shows |
|---|---|
| `scenes/de` | the German scene of evaluation-2, as proposed in 1109. The opening is the same, and every sentence of both private cards arrives with the same person. Only two words of the rules change, because there is no card any more |
| `scenes/W-S` | the speaking scene for the first slice. The fixed questions, the order to explain and the Director's seat are gone |
| `scenes/E-EN` | a scene for Language with a Director, an event and a Piece. No line of speech is fixed any more. It may end one turn earlier than in 1115, as soon as both could answer the alarm |

`node --test derive.test.mjs` runs ten tests. The Plots, the Piece and the Personas pass the checks of the Playwright Skill. The Promptbook has no check yet.

**What no program finds:** a secret told in other words, or in another language. A person reads each role's folder once before a freeze. And these folders only decide what a role is given: that a role can't open anything else is the task of the driver and its check of the host (1233).

**Scene Shop's review (1199) is taken in** for these two scenes. The other two scenes of evaluation-2 and nine of Language follow only after the Owner has chosen a direction, and after a person has read a first slice, if that is the choice.

**The first slice (1235)** is described in [`slice.md`](slice.md), and its start request is [`first-slice.md`](../start-request/first-slice.md). `slice-1/` holds its four frozen rooms. `seat.txt` is the one instruction that every seat gets. It says how to answer, in plain text, and leaves everything about the scene to the Promptbook.
