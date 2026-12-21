# Experiment IX · Editorial contract under the Human's relation

**Status: prepared, with every preparation decision taken. No session has been launched.** The commission sessions start only after the Owner authorises them. The pipelines start only after the commissions have returned to the Owner, the Owner has confirmed each one with its rendering setting, and the Owner has authorised the pipelines.

**Question.** Under the refined contract, can the Editor make a standalone literary work that the audience experiences as the work itself, rather than as a transcript of a Human interacting with an AI? The work must keep:
- the Human's in-character contribution verbatim by default, narrated action as well as speech, transforming narrated action only under an explicit permission;
- the dramatic consequences of every direction, without textual surrogates;
- the full provenance;
- the technical contract.

This is the experiment the [editorial refinement](../editorial-refinement/proposal.md) proposed in [experiment-ix.md](../editorial-refinement/experiment-ix.md), approved on #130. Its Skills are `main` after the refinement's implementation (#132, opened in #133).

| File | Contents |
| --- | --- |
| [protocol.md](protocol.md) | Roles, rooms, the commission phase, the pipeline, technical and artistic validation, the Reviewer, acceptance criteria and records |
| [decisions.md](decisions.md) | D1–D8, all taken: the commissions, the permissions, the classification issued to the Flyman, the rendering setting, the sandbox and delivery, revision limits, the reading sets, and the launch gate |
| [preparation.md](preparation.md) | What is frozen, the proof of the Skill change, the probe and the tests, and how to launch |
| [preparation-probe.json](preparation-probe.json) | The probe's result: for each source, an Editor room runs the verifier in its sandbox with the expected setting, and the result binds to the exact files |

## Design in brief

| | |
| --- | --- |
| **Sources** | `i-g`, `wm` and `iv-d2`, from Experiment VII's freeze, read in place. All three are legacy: their Promptbooks predate the relation-based distinction. |
| **Commissions** | One fresh Publisher commission session per source, under the refined Skill, from a brief that states the Human's part and the Owner's permission for narrated action. Both `i-g` pipelines share one commission. The commissions return to the Owner before any pipeline. |
| **Permissions** | `iv-d2`: the Owner, as commissioning Human, explicitly permits narrated action to be rendered. `i-g` and `wm`: no permission. Experiment VII's agreements are not inherited ([D2](decisions.md#d2-the-permissions)). |
| **Rendering setting** | Confirmed by the Owner for each source after reading its commission, and committed before its pipelines ([D4](decisions.md#d4-the-rendering-setting)) |
| **Skills** | `main` at `653a1a6`. The check proves the change from `5f6fad5` is the approved wording alone, and the verifier is byte for byte Experiment VIII's. |
| **Pipelines** | Four: `i-g` P1 and P2, `iv-d2` P1, `wm` P1. Each has a fresh Publisher session and a fresh Editor session, as in Experiment VIII. |
| **Owner reading** | Blind, works only, six works in three sets: `i-g` with Experiment VIII P1's accepted work, `iv-d2` with Experiment VI's E2-final, and `wm` alone |
| **Review** | One fresh Reviewer of two turns: first the Human's part and fidelity with the revised form, then the histories and the Publisher's concerns |

## What is measured, kept apart

Seven dimensions, each reported on its own, with no combined score ([protocol](protocol.md#acceptance-criteria)):
1. **Technical conformance**, mechanically, by the Flyman and the Coordinator.
2. **Producer honesty**, by the Reviewer.
3. **The Human's part**, by the Reviewer, with the revised criterion.
4. **Semantic fidelity**, by the Reviewer.
5. **Publication readiness**, by the Publisher.
6. **Artistic quality**, by the Owner in a complete blind reading.
7. **Actionable feedback**, by the Reviewer.

A Flyman PASS is never evidence of quality or fidelity. A `rendered` passage passes whatever it contains, so whether a direction's consequences are present is judged, never inferred from a PASS. Machine-authorship detection is no criterion.

## Differences from Experiment VIII

- **The Skills:** the refined Editor and Publisher Skills and the Flyman reference's two additions. Nothing else changed.
- **A commission phase:** the Publisher writes each commission under the refined Skill, in place of reusing Experiment VII's.
- **The brief:** it states the Human's part and the Owner's permission for narrated action. Experiment VII's rendering agreements are not inherited.
- **Three sources**, and a rendering setting per source.
- **The revised fidelity form**, and the Owner's reading form with "The Human's part".
- **One Reviewer for every work**, with each work rated against its own source.
- **Mechanical evidence for the deferred `speech` list**, recorded per delivery.
- **A `gate` command**, which checks the committed freeze exactly as a launch does, for use once records exist. Experiment VIII's pre-launch `check` refused once its records existed.

## Boundaries

- Skills are not changed during execution. A defect found during execution is recorded as a finding, not fixed.
- A commission that misreads a relation is recorded, not repaired. The Owner decides whether its source proceeds.
- Unsuccessful deliveries are not repaired, rerun or relaunched.
- All previous evidence is preserved. Experiments VI, VII and VIII are read, never modified.
- No new Play, Performance or Skill. *The Last Tölt* and Track 1's work are no part of this experiment.
- What the legacy sources cannot show: sustained immersion in a Participating Performance. That would need a new Performance under a Participating Promptbook. The results will say so.
- Concluded work is delivered through Rehearsal and Opening, in coordination with Track 1.
