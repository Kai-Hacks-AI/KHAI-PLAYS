# Experiment VIII · Editorial Pipeline

**Status: prepared, with all decisions taken. No session has been launched.** Sessions start only after the Owner authorises this experiment, independently of any other.

**Question.** With the corrected edition record contract, can the Editor and the Publisher produce a coherent, publishable literary work from a Raw Performance, with technical correctness and artistic quality assessed independently?

This is the separately identified evaluation that the [edition record contract](../edition-record-contract/proposal.md#the-separately-identified-evaluation) called for, scoped by the Owner's Track 2 handover:
- **one source**, the frozen `i-g` Raw Performance from [Experiment VII](../artistic-transformation-experiment-vii/README.md);
- **two independent pipelines**, P1 and P2, with identical source material, commission and Skill revisions.

Experiment VII stays frozen as executed. Its `i-g` runs are evidence of the contract defect. They are not read, reviewed or counted here.

| File | Contents |
| --- | --- |
| [protocol.md](protocol.md) | Roles, rooms, the pipeline, technical and artistic validation, acceptance criteria and records |
| [decisions.md](decisions.md) | D1–D6, all decided: the commission, the blind reading set, the rendering agreement, revision limits, the Editor's sandbox and delivery as files |
| [preparation.md](preparation.md) | What is frozen, the Skill revisions, the probe and the tests, and how to launch |
| [preparation-probe.json](preparation-probe.json) | The probe's result: an Editor room runs the verifier in its sandbox, and the result binds to the exact files |

## Principles

- The Raw Performance stays complete and immutable, with the Human's interaction clearly marked.
- The edited work stands on its own as a literary work. The transformation may be substantial, and fidelity does not require keeping the interaction's format.
- The Editor is a creative partner with access to both the source and its own result.
- The Publisher independently assesses publication readiness and does not rewrite the work.
- The Flyman verifies technical contracts and fidelity evidence, never artistic quality.

## Design in brief

| | |
| --- | --- |
| **Source** | `i-g`, *A Name on the Door* with the Promptbook *The ghost beside the slate*. The Owner was the Human. Reused byte for byte from Experiment VII's freeze. |
| **Commission** | One commission for both pipelines: the one Experiment VII's `i-g` P1 Publisher wrote, reused byte for byte ([D1](decisions.md#d1-the-commission)) |
| **Skills** | `main` at `6aa2402`. The Editor Skill is Experiment VII's plus the E4 sentence. The Publisher Skill is unchanged. The Flyman carries the corrected contract (#116, opened in #122). Each fact is checked, not asserted. |
| **Pipelines** | P1 and P2. Each has a fresh Publisher session and a fresh Editor session. |
| **Producer verification** | The Editor's room holds the frozen verifier and the commission's classification. The Editor writes its delivery as three files and verifies them in its room. |
| **Binding** | Each delivery's self-verification is bound to its exact files by input identity: `verified-final`, `not-verified-final`, `unbound` or `not-run`. |
| **Independent verification** | The Coordinator verifies every delivery with its own frozen copy of the verifier. The Publisher receives that result, as before. |
| **Owner reading** | Blind, works only: the last work of P1 and of P2, and Experiment VI's `i-g` E2-final edition ([D2](decisions.md#d2-the-blind-reading-set)) |
| **Fidelity review** | One fresh Reviewer after the Owner's reading. It rates fidelity first, and only then classifies the Publisher's concerns. |

## What is measured, kept apart

1. **Technical conformance**, per delivery:
   - the independent Flyman result: a contract failure, a failure of fidelity evidence, or a PASS;
   - the self-verification binding;
   - whether the Editor's room stayed as staged.
2. **Semantic fidelity**, judged by the Reviewer with Experiment VII's fidelity form, never inferred from similarity.
3. **Artistic quality**, in the Owner's blind reading against the handover's criteria:
   - the work reads coherently without knowledge of the Human–AI interaction;
   - it retains the Performance's dramatic substance and integrity;
   - it removes unnecessary conversational and procedural scaffolding;
   - it makes meaningful editorial choices, rather than formatting the transcript.

   The Publisher's decisions are reported beside the Owner's reading.
4. **The Publisher's feedback:** whether each concern was contract, fidelity or artistic, whether it was actionable, and whether the next delivery addressed it.

No aggregate score combines these. A Flyman PASS is never evidence of quality or fidelity. Machine-authorship detection is no criterion.

## Differences from Experiment VII

Both changes the contract proposal named are made together, so no difference in the results is attributed to either alone:
- the corrected contract;
- producer pre-delivery verification.

The handover's scoping adds these:
- one source;
- one shared commission;
- a Publisher opening turn that reads the brief, commission and sources, in place of writing a commission.

Two technical changes are needed for producer verification ([D5](decisions.md#d5-the-editors-sandbox), [D6](decisions.md#d6-delivery-as-files)):
- the Editor's sandbox lets it write in its own room;
- the delivery is the Editor's files, whole.

The Reviewer gains a second turn, after its fidelity ratings, to classify the Publisher's concerns.

## Boundaries

- Skills are not changed during execution. A defect found during execution is recorded as a finding, not fixed.
- Unsuccessful deliveries are not repaired, rerun or relaunched.
- All previous evidence is preserved. Experiment VI and VII are read, never modified.
- No new Play, Performance or Skill. *The Last Tölt* and Track 1's work are no part of this experiment.
- Concluded work is delivered through Rehearsal and Opening, in coordination with Track 1.
