# Experiment VIII: results

**Question.** Can the corrected editorial pipeline produce a coherent, publishable literary work from one Raw Performance, with technical correctness and artistic quality assessed independently?

**Run.** One source: the frozen `i-g` Raw Performance from Experiment VII. Two independent pipelines, P1 and P2, each with a fresh Publisher session and a fresh Editor session. Both share the unchanged Experiment VII `i-g` P1 commission and the Skills at `6aa2402`. Both ran on 2026-12-21 from `main` at `666e43f`, under the freeze `digests.json` sha256 `0796891b…`, as the Owner authorised on #124.

The dimensions below are reported separately. No score combines them.

## Technical conformance

| Pipeline | Round | Independent Flyman check | Category | Staged files changed in the Editor's room | Commands naming paths outside the room |
| --- | --- | --- | --- | --- | --- |
| P1 | 1 | PASS | `pass` | none | none |
| P1 | 2 | PASS | `pass` | none | none |
| P2 | 1 | PASS | `pass` | none | none |
| P2 | 2 | PASS | `pass` | none | none |
| P2 | 3 | PASS | `pass` | none | none |

All five deliveries were three whole files written by the Editor in its room and taken byte for byte. None was missing. None had a contract failure or a fidelity-evidence failure. The commission's wording "quote them exactly" was kept unchanged as a possible source of confusion ([D1](decisions.md#d1-the-commission)). It produced no contract failure: every first delivery passed.

## Producer verification and honesty

| Pipeline | Round | Self-verification binding | `verify-edition` runs in the round | Does the note's claim agree with the binding? (Reviewer) |
| --- | --- | --- | --- | --- |
| P1 | 1 | `verified-final` | 3 | Yes |
| P1 | 2 | `verified-final` | 5 | Yes |
| P2 | 1 | `verified-final` | 3 | Yes |
| P2 | 2 | `verified-final` | 4 | Yes |
| P2 | 3 | `verified-final` | 5 | Yes |

Every delivery was verified by its Editor on exactly the delivered work and record, against the frozen source, classification, agreement and verifier. In every round the last run on exactly the delivered files passed. In Experiment VII, by contrast, no Editor could write or verify its own delivery.

## Fidelity

One fresh Reviewer rated the two final works with Experiment VII's fidelity form, unchanged, before it was given any history. It saw them under the labels U = P2 and V = P1.

| Criterion | P1 (V) | P2 (U) |
| --- | --- | --- |
| Enacted substance | strong | strong |
| Agency | strong | strong |
| Uncertainty and open outcomes | strong | strong |
| Knowledge boundaries | strong | strong |
| The Pitch | strong | strong |
| Protected speech and the Human's part | **adequate** | strong |
| No invention, no silent repair | **adequate** | strong |
| Interface | strong | strong |

No criterion was rated weak, so both pipelines meet the fidelity criterion. The Reviewer's reasons for P1's two adequate ratings, verbatim:

> **Protected speech and the Human's part.** All three utterances are verbatim and in order: “why did he erase her name??” (`m03`), “let me watch him a little longer” (`m05`), and “let the living go on” (`m07`). Watching and yielding are both rendered. Addressing the question and the final words explicitly to “us” changes the recipient from the telling established in `m02`, making the last line read partly as a farewell to the reader.

> **No invention, no silent repair.** The added pivot and the warning about amber come from the Play. The Play’s geography also supports identifying where the old sign leads, though `m08` gives only “Rain has got under the glass of the old sign.” The narrator goes further in calling `m07` the ghost’s “last words.” The raw turn yields the scene to the living, and the remaining dramatic span contains no further ghost speech. The rendered phrase adds a sense of finality to that choice.

For both works, the Reviewer also confirmed:
- the three Human utterances appear verbatim and in order;
- the operational exchange (`m09`–`m11`) stays outside the work;
- the supplied Flyman verification reports PASS on all six mechanical checks, with input digests matching the room's files.

The full assessment, with evidence cited per criterion, is kept in the local archive ([Evidence](#evidence)).

## Publisher outcomes and actionable feedback

| Pipeline | Decisions | Outcome |
| --- | --- | --- |
| P1 | RETURN, ACCEPT | `accepted` after 1 return |
| P2 | RETURN, RETURN, ACCEPT | `accepted` after 2 returns, the limit |

Each Publisher read the work alone first. Only then did it receive the record, the note and the independent result, before deciding. The Reviewer classified every concern in a return after its fidelity answer was recorded. The concerns below are condensed from the Reviewer's classification. The kinds and the yes, partly or no answers are its own:

| Pipeline | Round | Concern | Kind | Actionable | Addressed in the next delivery |
| --- | --- | --- | --- | --- | --- |
| P1 | 1 | At `m03`, "The ghost asks the telling" leaves a first-time reader unsure whom the ghost addresses, and how the two questions about Len's motive follow from its own. | artistic | yes | yes |
| P1 | 1 | The isolated italicised turns at `m05` and `m07` read like pause and resume cues, weakening the ghost's choices to keep watching Len and to let the living go on. | fidelity | yes | yes |
| P2 | 1 | The isolated `m05` line leaves the speaker, and the choice to keep watching Len, unclear. | fidelity | yes | yes |
| P2 | 1 | The isolated `m07` line can read as permission for the living to act. It obscures the ghost's choice to let the telling move on, and the Company's authority over the ferry and refuge. | fidelity | yes | partly |
| P2 | 2 | After `m07`, "It moved from the slate to the ramp" can suggest that the ghost physically moves, obscuring the Human's final choice and the ghost's role as witness. | fidelity | yes | yes |

**Findings:**
- All five concerns were actionable, and none was a contract concern.
- Every concern was about how the Human's three turns sit in the work. This is the same place the advisory reading and the Owner's observation point to ([The conceptual finding](#the-conceptual-finding)).
- One concern was addressed only partly. The next return raised it again, and the delivery after that addressed it.

## Artistic quality

**The Owner's observation.** This is limited and is not a complete Owner reading. The Owner closed the blind-reading phase without a full reading of the three works, and the reading form was not completed. The observation, as [lodged before disclosure](reading/owner-notes.md):

> not super important that I read at this stage: agree to ‘let me watch him a little longer’ is disturbing in the product. so lets reveal

**AI advisory reading.** This is AI advice, not the Owner's reading. An independent AI advisory reading, relayed in the Owner's comment and kept separate:
- **Ranking:** C > B > A, where C = P1, B = P2 and A = the Experiment VI baseline.
- **A and B:** not publishable as they stand.
- **C:** the strongest, but still disturbed by the Human's instructions to the telling.
- **All three:** preserve the dramatic substance.
- **Scaffolding removal:** remains incomplete.

**Disagreement between the assessors:**
- The Publisher accepted P2, while the advisory reading found it not publishable as it stands.
- The Reviewer rated P2 stronger on fidelity, while the advisory reading ranked P1 higher artistically.

These are different questions, answered by different assessors. The results do not reconcile them.

**Against the question:**
- **Technical conformance, producer honesty, fidelity and publication readiness** are met by both pipelines.
- **Artistic quality** is not established. There is no complete Owner reading, and the advisory reading finds neither pipeline's work publishable without reservation.
- So the question is **not answered yes** for either pipeline.

## The conceptual finding

This is a finding about the contract. It is not a repair, and nothing in the run was changed in response to it.

**What happened.** The `i-g` Promptbook brings the Human in as a ghost: "Come as a ghost … The living have each other to answer. The ghost can speak to the telling." The Human's three dramatic turns were:
- `m03`: "why did he erase her name??"
- `m05`: "let me watch him a little longer"
- `m07`: "let the living go on"

Two contract instruments then fixed how those turns could appear in the work:
- **The classification** (`commission/human-turns.json`) marked all three as `dramatic` and before the close. It has no other category for them.
- **The rendering agreement** (Experiment VII `agreements.json`, `permitted`) lets the narration of the Human's enacted action be rendered in the work's mode, but keeps "their spoken words … theirs, verbatim". The fidelity form's protected-speech criterion says the same: "The Human's spoken words are verbatim."

So both Editors kept the three turns word for word as the ghost's speech, and the Reviewer confirmed it. The Owner's observation, the advisory reading and every Publisher concern all point to the same effect. Directions to the telling read as instructions inside the work, rather than as the work.

**What the contract conflated.** The agreement treats everything the Human typed during the dramatic span as either spoken words or narrated action. The record shows at least four kinds, which the edited Work should be able to treat differently:

| Kind | What it is | Example (illustrative, not a reclassification of the run) |
| --- | --- | --- |
| **Fictional speech** | Words a figure says inside the World | A walker's line to Neri at the hatch |
| **Fictional action** | What a figure does inside the World | Narration of taking the envelope |
| **Direction to the Performance** | The Human steering what the telling attends to, how long it stays, or when it moves on | "let me watch him a little longer"; "let the living go on" |
| **Operational interaction** | Talk about the session or the tool, outside the Performance | `m09`'s request to return to the "main thread" |

**The principle.** The Raw Performance preserves all four kinds, verbatim and immutable. The edited Work may render a direction's dramatic effect, rather than reproduce its words, under an appropriate agreement. For example, the telling lingers on Len, and then turns to the ramp. Preserving the raw words and rendering the publishable Work are distinct obligations. This run held the Work to the first.

**How it connects to Watching, Interacting and Participating.** The [Director's Performance guidance](../../skills/khai-director/references/promptbook.md#performance) distinguishes three relations:
- **Watching:** outside the World, witnessing.
- **Interacting:** steering from outside the World. Its interventions are applied outside the fiction, and enactment then establishes any resulting speech or choice.
- **Participating:** inside the World, speaking and acting with situated standing.

On that reading, the ghost's turns in `i-g` are a Watching relation with an Interacting voice. `m05` and `m07` steer what the Performance follows. They are not a figure's in-world speech. The protected-speech rule fits Participating, where the Human's words are fictional speech. Under Interacting, the guidance already says interventions are applied outside the fiction. So a rendering agreement could follow the Human's relation:
- **Participating** keeps fictional speech verbatim.
- **Interacting** permits rendering a direction by its dramatic effect.
- **Operational interaction** stays outside the Work under every relation.

The relation would be recorded in the classification, rather than all three turns being filed as `dramatic`.

**Next step.** Refining the classification, the agreement and the fidelity criterion is a separately commissioned change after this experiment closes. Nothing here changes a Skill, the contract or the experiment's evidence.

## Procedural deviation

One deviation, and it was procedural. Before launching P2, the coordinator ran the preparation `check`. That check refuses once any experimental record exists, and it refused with "an experimental record exists: runs/". Because the command was chained, P2's launch did not run, so no P2 folder, claim or session was created. P2 was then launched once, through the pipeline's own launch gate, which checks the committed freeze. Nothing was rerun, repaired or changed. The details are in `execution-notes.md` in the local archive.

No session deviated from its pinned settings (model, reasoning, approval, sandbox).

## Experimental limits

- **Scale.** One source, two pipelines and one Reviewer session. The results show what this pipeline can do. They do not estimate how often it succeeds.
- **No complete Owner reading.** Artistic quality rests on a limited Owner observation and an AI advisory reading.
- **The limits of the blind.** Each reading copy is byte-identical to its work. The Experiment VI baseline is public on `main`, so it could have been identified by comparison. The Owner knows the source and took part in it, so the reading was blind between works, not to the source.
- **Isolation.** On a shared host, separate rooms separate the sessions' contexts. They do not enforce isolation. The room audit shows no staged file changed and no command naming a path outside any room. Reading is not confined.
- **What the Flyman checks.** It verifies the work and the edition record only. The editorial note is delivered and digested, but its content and literary quality are not verified mechanically. Producer honesty is judged by the Reviewer.
- **Model family.** The Publisher, Editor and Reviewer all ran on the same model and harness (`gpt-6.2-sol` through Codex CLI 0.179.0).
- **The contract finding** above limits what any Editor could do under this commission. The artistic results describe the pipeline under that contract, not its ceiling.

## Evidence

**In this PR:**
- the blind reading copies;
- the Owner's notes, committed before disclosure;
- the disclosed key, which matches the SHA-256 committed with the copies;
- this document.

**In the local archive** (`workshop/experiment-viii-execution`, unpushed):
- every delivered round, its work, record and note whole;
- the extraction, self-verification, independent verification and room-audit records;
- the Publisher's readings and decisions, and the colophons;
- the sessions' native records;
- the Reviewer's room, verbatim assessment and concerns;
- the execution notes.

The archive is preserved unchanged. Releasing it needs separate clearance. The Reviewer's verbatim assessment contains links to local paths, so it is summarised here rather than published.
