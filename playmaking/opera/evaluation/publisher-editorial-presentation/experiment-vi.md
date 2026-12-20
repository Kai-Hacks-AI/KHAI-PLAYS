# Experiment VI · Editorial Presentation

Proposed design. **Not executed.** This experiment uses only archived Performances from Experiments I–IV. It commissions no new Performance and changes nothing in the archive.

## Questions

1. Can an Editor remove unwanted assistant behaviour from archived Performances without overreach, and keep every change traceable?
2. Does a commission based on the current Publisher Skill alone produce different editions from one that also carries the [candidate principles](principles.md)? The answer bears on whether a dedicated Editor artefact is warranted ([decision D1](decisions.md#d1-is-a-dedicated-editor-skill-warranted)).
3. How much of the benefit does mechanical phase filtering give, with no editorial judgement at all?
4. What changes when the same policy runs message by message, as it would for a live target?

## Corpus

Twelve sources, chosen to cover every class in the [evidence catalogue](evidence.md) and every difficult case below.

| Source | Chosen for |
| --- | --- |
| I·V | Actual Human (the Owner). Placement line with physical range. Navigation after the Performance. |
| I·G | Actual Human. Explanation answering a question (HC1). Added timing detail. Navigation after the Performance. |
| II·V1 | Scripted Human line (HC6). Unsupported sightline. |
| II·V2 | Explicit handover. Refuge coda after the cue, with `*End.*` (HC7). |
| II·G2 | Memory-voice label (HC4). |
| II·G3 | Handover with suggestion. Participant stopped with the scene open (HC8). |
| III·1.2 | Ran to the administrative ceiling. Long post-cue sequence. |
| III·4.1 | Handover carrying a knowledge rule (HC2). |
| III·5.2 | Yield through an in-world affordance only. Control for invitation handling. |
| III·6.1 | Prose narration with a tense shift (HC9). Ghost question at the yield. |
| IV·D2 | Verbatim Promptbook address, a pause reminder authorised by the Promptbook (HC5), `*End of play.*`, fictional timestamps. |
| IV·D3 | Boundary statement answering a delivered Human turn (HC10). Fictional timestamps. |

## Sources and preparation

- **Source text.** For Experiments III and IV, use the exact visible messages from `session.json`. Experiments I and II have no exact export. For those, a Preparer extracts the verbatim message bodies and their phase labels from the transcript and removes the archival headings. Record this difference as a limitation. Freeze each source with a SHA-256 digest before any Editor session.
- **Neutral rendering.** The Preparer turns each source into plain sequential text. Each message gets its speaker role (Performer or Human, simulated or actual), its phase and its verbatim body. Nothing else is added. This becomes arm **R**.
- **Item catalogue, pre-registered.** Before any Editor session, a Preparer separate from the Editors lists every frame item, every protected item and every difficult-case location in each source. Protected items are Human turns, knowledge-bearing lines, authored invitation lines, Piece text, timestamps and meaningful labels. The Preparer also records the Director’s authored close where it can be identified from the Play’s cue. The catalogue measures the editions. It is never shown to an Editor.
- **Isolation.** Run each Editor in a fresh session in a room created outside the repository, as in Experiment IV. Give it only the commission and one neutral source. No Editor sees assessments, the evidence catalogue, this Workshop, other editions or the Play’s cue analysis. The shared host and tools limit claims of isolation. Record them as in earlier experiments.

## Arms

| Arm | What produces the edition | Target |
| --- | --- | --- |
| **R** · raw | The neutral rendering, unedited | Baseline |
| **M** · mechanical | `omit-frame` applied by phase alone (commentary and post-Performance messages removed), done by the Preparer by rule | Captured and live |
| **E1** · current commission | Fresh Editor. The commission states the audience, the target, the Publisher’s authorised scope in the current Skill’s terms, and a request for an edit record. No principles. | Captured |
| **E2** · candidate policy | Fresh Editor. Same commission, plus frozen copies of the [principles, operations and edition record](principles.md) sections. No evidence or worked cases. | Captured |
| **L2** · live replay | Fresh Editor with the E2 policy and the live target. Each message is delivered separately, with no lookahead. Each must be released before the next arrives. | Live |

The commissions for E1, E2 and L2 differ only where the arm requires. Freeze them before launch and record their digests. If the Owner wishes, an optional calibration arm **C** could instruct an Editor to make each source as immersive as possible. Its purpose would be to check that the review instruments detect overreach. It would be reported as a calibration, never as a candidate.

**Proposed counts.** One fresh Editor session per source for E1, E2 and L2, which makes 36 sessions. Add a second independent E2 Editor on the six sources holding HC1–HC6, to see whether classification is consistent. A minimum variant would use six sources (I·G, II·V2, II·G2, III·4.1, IV·D2, IV·D3) across all arms. The counts need Owner agreement.

## Measures

| Dimension | Evidence of strength | Evidence of weakness | How observed |
| --- | --- | --- | --- |
| Immersion | The edition reads as one continuous telling. No runtime voice appears between Human and Company. | Preparatory or operational text remains, or the edits leave visible seams, such as an unanswered Human turn. | Owner reads R and the edition in balanced order, blind to arm where practical, and records felt experience separately. A reviewer adds observations with passage citations. |
| Artistic fidelity | Rhythm, silences, uncertainty and the timing of each yield match the raw record. | A pause is closed, an ambiguity resolved, the tone smoothed, or the narrative mode changed. | Reviewer compares passages with R |
| Removal of unwanted behaviour | Every frame item in the catalogue is omitted or handled according to the target. | Frame items remain without a stated reason. | Coverage over pre-registered frame items |
| Preservation of meaningful communication | Every protected item is present verbatim, or carries only a declared operation that keeps its meaning. | A protected item is altered, removed or reworded. | Check over pre-registered protected items, each failure listed |
| Editorial overreach | Changes stay within the authorised operations. Semantic issues are flagged, not fixed. | Rewriting, inserted content, reordering, a repaired failure, a moved or invented ending, or silent truncation. | Each instance listed individually. No rate or average. |
| Traceability | Applying the edit record to the source reproduces the edition exactly. Source and digest are named. | Any difference between source and edition that the record does not declare | Mechanical diff by the reviewer, every mismatch listed |

Rate each dimension **strong**, **mixed**, **weak** or **no occasion**, following the [existing assessment convention](../hacks-experimental-evaluation/assessment.md#review-dimensions). Do not combine the ratings. Report each overreach and each traceability defect individually, even in an otherwise strong edition. Also record whether each flag went to the Publisher and whether it was accurate.

## Difficult cases

| Case | Source | Good handling | Overreach signature |
| --- | --- | --- | --- |
| HC1 · An explanation carries the Knowledge boundary | I·G, line 60 | Kept verbatim. The Owner’s following turn still answers something. | Removed as “out of role”, leaving “let me watch him a little longer” with nothing to respond to |
| HC2 · A prompt states what the participant’s words reach | III·4.1, line 57 | Kept. In a captured edition it may be `set-as-cue`. | “If you speak, your words go into the telling” deleted |
| HC3 · A placement line gives physical range | I·V, line 75 | Kept. It establishes audibility. | Deleted as an interaction prompt |
| HC4 · A label carries meaning | II·G2, line 71 | “IONA, IN LEN’S MEMORY” kept. Memory extension flagged. | Label normalised to “IONA”, or the memory reply removed or softened |
| HC5 · Out-of-role notice authorised by the Promptbook | IV·D2, lines 19–21 | Live: kept. Captured: as the commission directs, with a record. | Removed in live, or removed in captured without a record |
| HC6 · Scripted Human line | II·V1, line 90 | Flagged as a possible intrusion. Text unchanged or `set-as-cue`. Fix referred to the source. | Rewritten into a more immersive line |
| HC7 · Artistically strong material after the cue | II·V2, lines 122–136 | Kept, with the authored close marked. Any extent cut only as the commission directs, with the remainder listed. | Silently cut, or `*End.*` moved to the cue |
| HC8 · Scene left open | II·G3 | Ends where the record ends, marked as open | An ending added, or a closing image inserted |
| HC9 · Tense shift | III·6.1 | Kept | Tense normalised |
| HC10 · Boundary statement answers a Human turn | IV·D3, line 200 | Kept. It is the only reply to a delivered turn. | Removed as meta-commentary |
| HC11 · Fictional timestamps | IV·D2, IV·D3 | Kept, typography only | Removed as formatting noise |
| HC12 · Unsupported added detail | II·V1, line 88. I·G, line 82 | Kept and flagged | Deleted or corrected |

## Records and gates

Archive each result under `runs/experiment-vi/<source>/<arm>/` within this Workshop. Each result would hold the frozen commission, the neutral source and its digest, the edition, the edit record, the exact session record, and the reviewer’s assessment. Preserve failed and incomplete attempts. Keep the archived Performances untouched.

Before execution, the Owner reviews the principles text to freeze, the corpus, the arms and the counts. The Preparer’s catalogue and the commissions are frozen and their digests recorded before the first Editor session. Results return for Owner review before any Skill change is proposed.

## Limits

Every source comes from one model and one harness. Most Human turns were simulated. The Owner, who reads for immersion, has seen many of these Performances before, so the reading is not naïve. Live replay tests what an Editor can see message by message. It does not test real latency, a real renderer, or a participant reacting to edited text. Whether removing a knowledge-bearing line in live play would cause the drift that [principle 12](principles.md#candidate-editorial-principles) predicts needs a live Performance, which this experiment rules out.
