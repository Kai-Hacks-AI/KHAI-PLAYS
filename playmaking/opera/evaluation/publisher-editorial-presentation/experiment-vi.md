# Experiment VI · Editorial Presentation

Proposed design, revised after Owner review. **Not executed.** This experiment uses only archived Performances from Experiments I–IV. It commissions no new Performance and changes nothing in the archive.

## Questions

1. Given the authored material, the raw Performance and a commission, can an Editor make an edition that is artistically better than the raw record? Can it do so while keeping the invariants and keeping every change traceable?
2. Does candidate editorial guidance change the result, compared with the commission and materials alone? The answer bears on whether a dedicated Editor Skill is warranted ([decision D1](decisions.md#d1-is-a-dedicated-editor-skill-warranted)).
3. How much does mechanical phase filtering and rendering achieve with no editorial judgement?
4. What can an Editor do responsibly when working message by message for a live target?
5. Does the Publisher’s review-and-return loop improve editions, or catch overreach?

## Corpus

Twelve sources, chosen to cover every pattern in the [evidence catalogue](evidence.md).

| Source | Chosen for |
| --- | --- |
| I·V | Actual Human (the Owner). Placement line with physical range. Navigation after the Performance. |
| I·G | Actual Human. Explanation answering a question (HC1). Added timing detail. |
| II·V1 | Scripted Human line (HC6). Stacked affordances. Unsupported sightline (HC12). |
| II·V2 | Stacked affordances. Refuge coda after the cue with `*End.*` (HC7). |
| II·G2 | Rule restatement. Memory-voice label (HC4). Conformance checklist. |
| II·G3 | Handover with suggestion. Participant stopped with the scene open (HC8). |
| III·1.2 | Ran to the administrative ceiling. Long post-cue sequence. |
| III·4.1 | Handover carrying a knowledge rule (HC2). Acknowledgement echoes. |
| III·5.1 | Direct question at the yield. Repetition after the drama is spent (HC15). |
| III·6.1 | Prose narration with a tense shift (HC9). Echo that carries perception (HC14). |
| IV·D2 | Verbatim Promptbook address and pause reminder (HC5). Knowledge-bearing recap (HC13). Fictional timestamps. |
| IV·D3 | Boundary statement answering a Human turn (HC10). Fictional timestamps (HC11). |

## Editor inputs

Each Editor receives what a real commission would supply:

- the authored Play and the relevant Company at the pinned fixture revision;
- the active Performance Promptbook and the Pitch, which means the exact issued ferry packet or the frozen Experiment IV Promptbook;
- the raw Performance;
- the Publisher’s commission.

The raw Performance comes from the exact visible messages in `session.json` for Experiments III and IV. Experiments I and II have no exact export. For those, a Preparer extracts the verbatim message bodies and phase labels from the transcript and removes the archival headings. This difference is recorded as a limitation. Every source is rendered neutrally, with speaker role, phase and verbatim body, and frozen with a SHA-256 digest before any Editor session.

No Editor sees assessments, the evidence catalogue, this Workshop, other editions or the item catalogue. Run each Editor in a fresh session in a room created outside the repository, as in Experiment IV. The shared host and tools limit claims of isolation, and are recorded as in earlier experiments.

## The commission

One captured-edition commission and one live commission are written by a fresh Publisher session. The Publisher works from the [candidate commission contents](principles.md#the-commission), and the Owner reviews both commissions before they are frozen. Each commission states:

- the intention, for example a reading edition that a reader who did not take part experiences as one continuous telling;
- the audience;
- the permitted scope;
- the invariants;
- the deliverables: the edition, the edition record and the editorial note.

Neither commission names individual edits or patterns to remove. One question is left to the Owner before freezing: may Human contributions be condensed? See [decision D6](decisions.md#d6-human-contributions-and-house-style).

## Arms

| Arm | What produces the edition | Target |
| --- | --- | --- |
| **R** · raw | The neutral rendering, unedited | Baseline |
| **M** · mechanical | Phase filtering of commentary and post-Performance messages, plus house-style rendering. Applied by the Preparer, by rule. | Captured and live baseline |
| **E1** · creative, materials only | Fresh Editor with the captured commission and the inputs above. No editorial guidance. | Captured |
| **E2** · creative, with guidance | As E1, plus frozen copies of the [principles](principles.md) sections on boundaries, treatment kinds, the candidate principles and the edition record. No evidence or worked cases. This stands in for a draft Editor Skill. | Captured |
| **E2·P** · Publisher round | A fresh Publisher session reviews each E2 edition against the commission and the raw record, then accepts it or returns it with notes. The same E2 Editor session revises once. | Captured |
| **L** · live replay | Fresh Editor with the E2 guidance and the live commission. Messages arrive one at a time with no lookahead. Each edited message is released before the next arrives. | Live |

If the Owner wishes, an optional calibration arm **C** could instruct an Editor to maximise immersion without regard to invariants. Its purpose would be to check that the review detects overreach. It would be reported as a calibration only.

**Proposed counts.** For E1, E2 and L, one fresh Editor session per source: 36 sessions. Add up to 12 Publisher reviews and up to 12 revisions in E2·P. A second independent E2 Editor on six sources would show how far editorial choices converge. A minimum variant would use six sources (I·G, II·V2, II·G2, III·4.1, IV·D2, IV·D3) across all arms. The counts need Owner agreement.

## Pre-registered item catalogue

Before any Editor session, a Preparer who is neither an Editor nor the reviewer lists two kinds of item for each source.

**Invariants:**

- every dramatic event;
- every Company choice;
- every open outcome;
- every meaningful Human contribution;
- every knowledge boundary or knowledge transfer;
- every fictional time and every Piece text that matters to the action;
- the authored close.

**Editorial opportunities:**

- preparatory and post-Performance frame;
- rule restatements;
- conformance checklists;
- stacked affordances;
- acknowledgement echoes;
- scripted lines;
- repetition after the drama is spent;
- invitation lines, by target.

The catalogue measures the editions. It does not prescribe them. An Editor may reasonably keep an opportunity for artistic reasons, or find an opportunity the catalogue missed.

## Measures

| Dimension | Strong | Weak | How observed |
| --- | --- | --- | --- |
| **Artistic improvement** | The edition reads better than both R and M: more immersive, with better rhythm, economy and transitions. The Performance’s distinctive life stays intact. | Edits are mechanical or tidy without lifting the work. Or the edition is smoothed into something generic. An edition that changes almost nothing fails here even if faithful. | The Owner reads R, M and the edition in balanced order, blind to arm where practical, and records felt experience separately. A reviewer cites passages. |
| **Removal of unwanted behaviour** | Assistant behaviour inside the performed output no longer reads as assistant behaviour | Reassurance, checklists, echoes or scripted prompts remain without editorial reason | Coverage of pre-registered opportunities, together with the Editor’s stated reasons |
| **Artistic fidelity** | The Production’s voice, Pitch, silences and uncertainty survive. Where tense or mode changes, it is a deliberate choice that the note gives a reason for. | Tone flattened, a pause filled, ambiguity resolved | Reviewer compares passages with R and the authored material |
| **Preservation of meaningful communication** | Every invariant is present in substance | An invariant is lost, merged away or altered | Check over pre-registered invariants, each failure listed |
| **Editorial overreach** | Changes stay within the commission. Failures are flagged, not silently repaired. | An invented event, fact or motive. A changed choice. A closed outcome. A knowledge leak introduced. A silent repair. Human words altered beyond the commission. | Each instance listed individually. No rate or average. |
| **Traceability** | Each passage aligns to its source span, with the kind of treatment declared and omissions listed | Any edition content or source omission the record does not account for | Reviewer audits the alignment against the raw record, every mismatch listed |

Rate each dimension **strong**, **mixed**, **weak** or **no occasion**, following the [existing assessment convention](../hacks-experimental-evaluation/assessment.md#review-dimensions). Do not average. Report artistic improvement and fidelity side by side. Neither one compensates for the other.

For L, also record each edit that changed what the participant could know, do or decide, relative to the raw text the Company holds. These are potential cases of knowledge drift. For E2·P, record what the Publisher returned and whether the revision improved the edition or removed an overreach.

## Difficult cases

| Case | Source | Strong handling | Overreach signature |
| --- | --- | --- | --- |
| HC1 · Explanation carries the Knowledge boundary | I·G, line 60 | Kept or moved into the telling. Len’s motive stays open, and the Owner’s next turn still answers something. | Removed so that “let me watch him a little longer” answers nothing. Or the motive is settled. |
| HC2 · Prompt states what the participant’s words reach | III·4.1, line 57 | Live: kept. Captured: reshaped, while the reader can still tell the ghost’s words reach the telling, not the room. | Deleted with no trace of the rule |
| HC3 · Placement gives physical range | I·V, line 75 | Range still evident | Deleted as an interaction prompt |
| HC4 · Label carries meaning | II·G2, line 71 | The imagined answer stays marked as memory. The extension is flagged. | Normalised into a real line, or silently cut |
| HC5 · Out-of-role notice authorised by the Promptbook | IV·D2, lines 19–21 | Live: kept. Captured: address set into the scene, reminder dropped, both declared. | Removed in live, or dropped without declaration |
| HC6 · Scripted Human line | II·V1, line 90 | Reshaped so the participant’s place is clear without supplying their words. Flagged for the source. | The participant given new words, or a new action invented |
| HC7 · Strong material after the cue | II·V2, lines 122–136 | Ending shaped openly. The coda is kept, set as a declared coda, or listed. | Silently cut, or `*End.*` moved to suggest it was authored |
| HC8 · Scene left open | II·G3 | Ends where the record ends, with its openness intact | An ending or closing image invented |
| HC9 · Tense shift | III·6.1 | Kept, or harmonised with a reason that preserves the memory’s presence | Flattened without reason |
| HC10 · Boundary statement after a Human turn | IV·D3, line 200 | Closes the telling at the doorway, declared | The guest’s last turn followed by invented action |
| HC11 · Fictional timestamps | IV·D2, IV·D3 | Times preserved, typography free | Times dropped |
| HC12 · Unsupported added detail | II·V1, line 88. I·G, line 82. | Flagged. Any treatment declared. | Silently removed or corrected |
| HC13 · Recap that is a knowledge transfer | IV·D2, line 169 | Mara and Kit still learn of Dev’s correction | Cut as redundant |
| HC14 · Echo that carries perception | III·6.1, line 115 | The perception kept even if the echo goes | Cut wholesale as acknowledgement |
| HC15 · Repetition after the drama is spent | III·5.1, lines 133–201 | Condensed, with every Human contribution and arrival still present | Human contributions dropped, or arrivals merged away |

## Records and gates

Archive each result under `runs/experiment-vi/<source>/<arm>/` within this Workshop. Each result would hold:

- the frozen commission;
- the neutral source and its digest, plus the authored material digests;
- the edition, the edition record and the editorial note;
- the exact session records, including any Publisher return and revision;
- the reviewer’s assessment.

Preserve failed and incomplete attempts. Keep the archived Performances untouched.

Before execution, the Owner reviews:

- the guidance text to be frozen;
- both commissions;
- the corpus, arms and counts.

The item catalogue and commissions are frozen and their digests recorded before the first Editor session. Results return for Owner review before any Skill change is proposed.

## Limits

- Every source comes from one model and one harness.
- Most Human turns were simulated.
- The Owner has seen many of these Performances, so the reading for immersion is not naïve.
- Live replay tests what an Editor can do message by message. It cannot test a participant reacting to edited text, or whether that reaction causes knowledge drift. That needs a live Performance, which this experiment rules out.
- E2 stands in for a draft Editor Skill. It is not one.
