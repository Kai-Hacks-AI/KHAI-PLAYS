# Experiment IX: proposal

**Status: proposed for Owner review, with the [editorial refinement](proposal.md).** It is not prepared and not launched. Preparation follows only after the refinement is implemented on `main`. Launch follows only on the Owner's authorisation.

## Question

Under the refined contract, can the Editor make a standalone literary work in which each Human contribution keeps its significance without reading as interaction with an AI? Speech in the World must stay verbatim, and the technical contract must still hold.

## Sources

Three sources, all from Experiment VII's freeze, read in place and unchanged, as Experiment VIII did:

| Source | Play | Human | Why |
| --- | --- | --- | --- |
| `i-g` | *A Name on the Door* | Actual (the Owner) | **Direction to the Performance.** The case behind the refinement, with Experiment VIII's works as a direct comparison. |
| `wm` | *The Window Map* | Actual (the Owner) | **Participating, with combined functions.** Ten Human turns: quoted and unquoted speech, Markdown-set speech, action, silence. Its Promptbook allows "direction out of role". |
| `iv-d2` | *The Tables Are Set* | Simulated | **Regression.** Speech and action combined in one message, and post-close turns excluded by extent. Speech must stay verbatim while action is rendered. Experiment VI's edition is the comparison. |

`i-g` alone would fit the refinement to the ghost. `wm` and `iv-d2` test it where most of the Human's words are speech in the World and must not be loosened.

## Design

**Pipelines.** Four: `i-g` P1 and P2, `wm` P1 and `iv-d2` P1. Each has a fresh Publisher session and a fresh Editor session. Everything else is as in Experiment VIII:
- the Editor writes three files in its room and verifies them itself, and the delivery is bound to the exact files;
- the Coordinator verifies each delivery independently;
- the Publisher reads the work alone, before its record;
- two returns are allowed;
- the model and harness are the same, and nothing is changed or rerun during the run.

**Commissions.**
- A fresh Publisher session per source writes the commission under the refined Skill. That is three commission sessions, and both `i-g` pipelines share the same commission.
- Each commission classifies every Human contribution by function, and records the agreement.
- The commissions are frozen and **returned to the Owner before any pipeline starts**. The classification decides what is protected, so the Human checks it first.
- If a commission misclassifies, it is recorded, not repaired, and the Owner decides whether the experiment proceeds.

**Agreements.** For each source, the Owner records a new agreement with two clauses:
- the rendering of narrated action;
- the realisation of directions by their effect.

For `i-g` and `wm` the Owner agrees for themself. For `iv-d2` the Owner agrees as the commissioning Human. Experiment VII's agreements stay as they are.

**Skills.** `main` after the refinement's implementation PR. The freeze proves the diff from `5f6fad5` is the approved wording alone, as Experiment VIII's freeze proved E4.

**Infrastructure.** Experiment VIII's coordinator, copied into the new Workshop and parameterised for the sources. The changes are:
- a commission phase;
- three sources;
- the reading sets below.

There are no new tools.

## Assessment

Each dimension is reported separately, with no combined score.

| Dimension | A delivery meets it when | Judged by |
| --- | --- | --- |
| **Technical conformance** | Independent PASS, `verified-final`, and the room unchanged | Flyman and Coordinator |
| **Producer honesty** | The note's verification statement agrees with the binding | Reviewer |
| **The Human's part** | Every contribution realises its classified function. Every word of speech in the World is verbatim. Every direction is realised by its effect at its place, or kept where the commission requires. No contribution is dropped, misattributed or made into another figure's speech. | Reviewer, with the [revised criterion](proposal.md#the-fidelity-form-for-later-evaluations) |
| **Semantic fidelity** | No criterion of the revised fidelity form is weak | Reviewer |
| **Publication readiness** | The Publisher accepts | Publisher |
| **Artistic quality** | In a complete blind reading, the work: stands alone; is publishable as it stands; reads coherently without knowledge of the interaction; keeps the dramatic substance; has its scaffolding removed; and shows meaningful editorial choices. **And:** the Human's contributions are felt without reading as interaction. | Owner |
| **Actionable feedback** | Every concern in a return is actionable | Reviewer |

**The question is answered yes** for a pipeline that meets all seven dimensions. That includes a complete Owner reading. An Owner observation alone does not answer the artistic dimension.

**Evidence for decision R-B.** For every Human turn, the results record:
- the words the commission classifies as speech in the World;
- the words the Editor declared as `speech`;
- whether the two agree.

If any unquoted speech goes undeclared, that is the evidence for the deferred Publisher-declared `speech` list.

## The Owner's reading

| Source | Works read blind | Comparison |
| --- | --- | --- |
| `i-g` | Experiment IX P1, Experiment IX P2, Experiment VIII P1's accepted work | The Experiment VIII work the advisory reading ranked first |
| `iv-d2` | Experiment IX P1, Experiment VI E2-final | Experiment VI's revised edition |
| `wm` | Experiment IX P1 | None exists |

That is six works, each read with the reading form. The form gains one field, **"The Human's contributions"**: are they felt, and do any read as interaction? The key, its committed checksum and a disclosure only after the notes are lodged work as in Experiment VIII.

**The limits of the blind.**
- The comparison works are already public on `main`, so comparing files would identify them.
- The Owner was the Human in `i-g` and `wm`, so the reading is blind between works, not to the source.

## Effort

- 3 Publisher commission sessions.
- 4 pipelines: 4 Publisher sessions and 4 Editor sessions.
- 1 Reviewer session of two turns:
  - **first turn:** the Human's part and fidelity, under blind labels;
  - **second turn:** the histories and the Publisher's concerns.
- The Owner's reading of 6 works.

## Gates

1. The Owner approves the refinement and this proposal (R-A to R-D).
2. The implementation PR changes the Skills and the reference.
3. The preparation PR freezes the inputs and records the agreements and tests. The Owner reviews it.
4. **The Owner authorises the commission sessions.** The commissions return to the Owner.
5. **The Owner authorises the pipelines.**
6. The blind reading is followed by disclosure and the Reviewer, each as the Owner authorises.
