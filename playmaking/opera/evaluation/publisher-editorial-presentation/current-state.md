# Current-state assessment

## What the Skills provide

| Skill | Relevant provision | What it leaves open for presentation |
| --- | --- | --- |
| [Publisher](../../skills/khai-publisher/SKILL.md) | Agrees audience, target, deliverable, permissions and acceptance with the Human. Records provenance and keeps source ownership. Treats the Director’s raw Performance and TO LOAN record as source material. Commissions an Editor “with the capabilities the actual target requires” and an “authorised scope of changes”. Escalates changes to the dramatic record. Keeps editorial changes traceable. | The Skill does not say what the Editor receives, what a commission expresses, what the Editor must keep, or how the Publisher returns an edition for revision. It does not say how the captured and live targets differ. The Editor appears only as someone the Publisher commissions. No Skill or reference describes the Editor’s creative responsibility. |
| [Flyman](../../skills/khai-flyman/SKILL.md) | Governs Rigging, delivery infrastructure, automation and controls under the repository delivery contract and KAAL. | The Skill is framed around repository delivery. It does not yet address publication delivery, such as renderers, live presentation or edition storage. That gap is not a defect at present. |
| [Director](../../skills/khai-director/SKILL.md) | Owns the Production and the raw Performance. Lodges the transcript and a [TO LOAN card](../../skills/khai-director/references/performance.md) when capturing. Returns the Performance with a short note. Puts closure and enactment constraints in the Performance Promptbook’s [System](../../skills/khai-director/references/system.md) chapter. | The TO LOAN card records what the Performance settled and what failed. It has no field for where the authored close fell in the transcript, or for what followed it. A Publisher therefore cannot find an accepted extent without reading the whole transcript. |

The Publisher Skill already contains the governing ideas this Workshop needs. These are source authority, an authorised scope, target-specific capability and traceability. What is missing is an account of the Editor’s craft and its limits. That account needs to cover the authored material the Editor works from, the invariants it keeps, the edition record that makes creative changes traceable, the review-and-return loop with the Publisher, and the rules for each target.

## Three record layers already exist

The archive already separates three renderings of each Performance. Two of them involve editorial acts.

| Layer | Example | Status |
| --- | --- | --- |
| Native runtime record | The Codex session store. For Experiments III and IV, an exact export in [`session.json`](../hacks-experimental-evaluation/runs/experiment-iii/p1-1/session.json) tags each visible message as `commentary` or `final_answer`. For Experiments I and II, the phase label survives only in the transcript headings and the [run record](../hacks-experimental-evaluation/runs/experiment-i/voice/01/run.json). | This is the raw record. For III and IV, the archive verified it against the native session. |
| Archival transcript | [`transcript.md`](../hacks-experimental-evaluation/runs/experiment-i/ghost/01/transcript.md) and [`performance.md`](../hacks-experimental-evaluation/runs/experiment-iv/d2/performance.md) | This layer is a Workshop rendering. It adds descriptive headings, such as “Neri answers” and “Company continues at the slate”. It labels commentary, keeps simulator reflections “outside the Performance”, and adds `Close` sections. These are traceable editorial acts done for review, not for an audience. |
| Publication | None yet | This is the Publisher’s target. |

This Workshop treats the native record, or a verified exact export such as `session.json`, as the editorial source. The archival transcript is an earlier edition with its own purpose. Editing an edition of an edition would compound undeclared changes ([decision D2](decisions.md#d2-editorial-source)).

## Relation to the parallel Director workstream

[PR #80](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/80) proposes source-side remedies. These include beginning from the Promptbook opening, keeping debriefs separate from the enacted passage, and putting the binding end in System. It also classifies assistant-mode behaviour “by effect and phase”. This Workshop does not depend on PR #80 or amend it. The two workstreams meet at one point. Editing cannot compensate for a failure that only the Director can remedy, and recurring editorial removals are useful evidence for the source side. [Principle 7](principles.md#candidate-editorial-principles) (do not silently repair) and [decision D8](decisions.md#d8-feedback-to-the-source) describe that route.

## What the evidence base can and cannot support

All 25 Performances used one model and one harness. Only Experiment I included an actual Human in the role. The remaining turns were simulated. The evidence is enough to classify the kinds of material that occur and to design a comparison. It cannot show how often a pattern occurs in general, how a reader experiences an edition, or whether any category appears in other runtimes. Phase tagging, for example, is a Codex property ([decision D9](decisions.md#d9-runtime-dependence)).
