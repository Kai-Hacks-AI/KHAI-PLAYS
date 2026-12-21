# Decisions

All eight decisions are taken. D1 follows the approved [proposal](../editorial-refinement/experiment-ix.md). The Owner decided D2 in the preparation session on 2026-12-21. D3–D8 carry Experiment VIII's arrangements forward, or follow from the proposal, and are put to the Owner with this preparation for review.

## D1. The commissions

**Decided by the proposal: one fresh Publisher commission session per source, under the refined Skill.** Both `i-g` pipelines share one commission.
- The session receives Experiment VII's [commission message](../artistic-transformation-experiment-vii/messages/publisher-commission.md), unchanged and frozen by Experiment VII's digest. It asks for a commission and nothing more. What the commission states comes from the refined Skill, which is what the experiment tests.
- The `wm` session's message carries Experiment VII's note that the Promptbook was released by the Human for this work, and that the role packets and private views were not.
- Its brief is Experiment IX's [brief.md](brief.md): Experiment VII's, with the rendering-agreement line replaced by the Human's part and the permission for narrated action ([D2](#d2-the-permissions)).

## D2. The permissions

**Decided by the Owner, as the Human of `i-g` and `wm` and as commissioning Human of `iv-d2`.** Recorded in [permissions.json](permissions.json) and stated in each source's brief. Experiment VII's agreements belong to its frozen evidence and are not inherited.

| Source | Human | Permission for narrated action | The brief states |
| --- | --- | --- | --- |
| `i-g` | Actual | None | "The Human gives no permission to transform the wording of their narrated action." |
| `wm` | Actual | None | The same |
| `iv-d2` | Simulated | **Explicit** | "The Human explicitly permits the wording of their narrated action to be transformed in the work's mode. The words they speak in character stay verbatim." |

| Question put to the Owner | The Owner's answer |
| --- | --- |
| "Experiment IX, source iv-d2 (The Tables Are Set, simulated wedding guest, Participating): the approved proposal asks you, as commissioning Human, for an explicit permission to transform the wording of the guest's narrated action (e.g. '*I go back to wait by the bench*'). The guest's in-character speech stays verbatim either way. Do you give that permission?" | "Grant it (Recommended)" |
| "Experiment IX briefs no longer inherit Experiment VII's rendering agreements. For i-g (Watching ghost) and wm (Participating walker), where no action permission is given, how should the brief's permission line read?" | "State 'none' explicitly (Recommended)" |

The options declined were "Withhold it" and "Omit the line".

**Direction needs no permission.** Under the refined Publisher Skill, ordinary external direction may be realised through its consequences, because that follows from the relation. So no brief grants a permission for direction.

## D3. The classification issued to the Flyman

**Experiment VII's frozen Human-turn classification, the source's entry alone, is issued with each commission, as Experiment VIII did for `i-g`.** [classification/](classification) holds one file per source. The check proves each is Experiment VII's entry alone, and that `i-g`'s is byte for byte the file Experiment VIII issued.

This classification is mechanical: `dramatic` or `operational`, and the position against the authored close. The refined reference states that "`dramatic` covers every kind of participation in the Performance. The editorial obligation comes from the Human's relation and the commission, not from this class." The editorial classification of mixed or ambiguous contributions is the commission's, in its own words, and the Editor follows it there.

**If a commission's text contradicts the mechanical classification**, for example by calling a dramatic turn operational, the Owner sees it when the commissions return, and decides whether that source proceeds. The classification file is not rewritten.

## D4. The rendering setting

**The Owner confirms each source's setting after reading its commission.** The setting follows from the commission, so it cannot be frozen before the commission exists. `node execution/coordinator.ts confirm <source> <permitted|not-permitted>` records, at the Owner's instruction, the commission's digest and the setting in `commissions.json`. A pipeline launches only from the committed file, and only while its commission's bytes match.

What the proposal expects:

| Source | Expected setting | Why |
| --- | --- | --- |
| `i-g` | `permitted` | Its directions are realised through their consequences, in `rendered` passages |
| `iv-d2` | `permitted` | The explicit permission lets narrated action be rendered |
| `wm` | `not-permitted` | No action permission, so every Human turn is held to its wording. If the commission classifies a contribution as out-of-role direction, the Owner decides whether `permitted` is needed, knowing it would then also release the in-character turns from the mechanical check. |

The [probe](preparation-probe.json) ran each source with its expected setting.

## D5. The Editor's sandbox

**Carried forward from Experiment VIII's [D5](../editorial-pipeline-experiment-viii/decisions.md#d5-the-editors-sandbox):** the Editor's session may write in its own room (`workspace-write`); the Publisher and the Reviewer read only. Rooms and the Coordinator's verifier lie outside the system temporary folder, in `~/.khai-experiment-ix/`. On a shared host, separate rooms separate the sessions' contexts. They do not enforce isolation.

## D6. Delivery as files

**Carried forward from Experiment VIII's [D6](../editorial-pipeline-experiment-viii/decisions.md#d6-delivery-as-files):** the delivery is the Editor's three files in `delivery/`, taken whole. The Flyman verifies the work and the edition record, not the literary quality or content of the editorial note.

## D7. Revision limits and escalation

**Carried forward:** up to two returns, as the brief states. Escalation goes to the Owner as the Human. It stops the pipeline and is answered only after the blind reading.

## D8. The reading sets, the Reviewer and the launch gate

**Decided by the proposal:**
- **Reading:** six works in three sets, as the [protocol](protocol.md#artistic-validation) lists. Experiment VIII P1's accepted work is read from its public reading copy C. The check proves, from Experiment VIII's disclosed key and the digest committed before it, that C is P1. Its bytes were also compared with P1's accepted delivery in the local, unpublished Experiment VIII record: SHA-256 `1ebb1bbf…7e1e`, round 2.
- **Reviewer:** one session of two turns for all four works, each work against its own source.

**Added from Experiment VIII's execution:** a `gate` command checks the committed freeze exactly as a launch does, and is the check to run once any record exists. Experiment VIII's pre-launch `check` refused before P2 because its records existed, which is a preparation-only condition. That is its [procedural deviation](../editorial-pipeline-experiment-viii/results.md#procedural-deviation).
