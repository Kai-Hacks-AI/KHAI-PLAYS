# Open architectural decisions

These questions are for Owner review. Where the evidence points one way, a provisional lean is given. None of them is settled here.

## D1. Is a dedicated Editor Skill warranted?

The Owner’s review gives the Editor substantive creative responsibility. That responsibility includes:

- reading authored material against the raw Performance;
- telling performed drama apart from assistant behaviour written in scenic language;
- exercising judgement over rhythm, economy, transitions and immersion;
- keeping invariants that are a matter of substance, not wording;
- declaring each treatment;
- revising after the Publisher’s return.

That is a craft with its own workflow, comparable to the Director’s ownership of enactment. It is more than a formatting policy.

| Option | For | Against |
| --- | --- | --- |
| **A · No new artefact.** Each commission carries what the Editor needs. | Keeps the Publisher Skill as the single home | Every commission would have to teach the craft. A commission should express intention and scope, not method. |
| **B · A Publisher-owned editorial reference** | Light. Follows the Sourcebook · LORE pattern of one owner and many users. | Puts editorial craft under the role that reviews it. The Publisher should commission and accept, not define how editing is done. |
| **C · A dedicated Editor Skill**, peer to the Director | Matches the boundary the Owner describes: Director owns enactment, Editor owns editorial expression, Publisher owns publication. Gives the Editor a workflow: read the Production, form an editorial intention, edit, record, revise. | The main risk is a second Director. The invariants and the rule against silent repair are the safeguard, and they need testing. |

**Revised provisional lean: C, with its content informed by Experiment VI.** E1 (materials only) and E2 (materials plus candidate guidance) show what the guidance adds. E2·P shows whether the review loop works as the Skill would describe it. A draft Skill would follow Owner review of the results. This Workshop does not draft it.

A related question: should the Publisher Skill say explicitly that the Publisher reviews, accepts or returns an edition and does not edit? It already says “commission an Editor” and “agree who reviews and accepts”. Any change would be a production Skill change and is outside this Workshop.

## D2. Editorial source

Editors should work from the native record or a verified exact export, never from the archival transcript ([principle 1](principles.md#candidate-editorial-principles)). Experiments I and II have no exact export, and their phase labels survive only in transcript headings. Decide whether those runs can be published, and whether future capture should always produce an exact export.

## D3. Published extent and closure

Fifteen of 25 runs continue past the authored close. The Editor may shape the ending, but events must not disappear without trace. Possible policies for captured editions:

1. The Editor chooses within the commission, for example ending at the cue with a declared coda.
2. The commission fixes the extent in advance.
3. A cut at the close is a Director decision, a publication counterpart of the Strichfassung, recorded in the TO LOAN card.

In every case the Director must identify the authored close. The [TO LOAN card](../../skills/khai-director/references/performance.md) has no field for it today. Adding one would be a Director change and is outside this Workshop.

## D4. Scope of live editing

Live presentation cannot take the same freedom as captured publication. The participant sees the edition while the Company keeps the raw text in its context. Options:

1. Phase filtering and rendering only.
2. Creative edits limited to material whose removal leaves what the participant can know, do or decide unchanged, for example a third statement of the same affordance.
3. Feed the edited text back into the Company’s context so both sides share it.

Option 3 removes the drift but makes the Editor part of enactment, which is Director territory. The [principles](principles.md#captured-and-live-targets) lean towards option 2. Experiment VI’s arm L can show what an Editor attempts message by message, but not how a participant reacts.

## D5. Where the edition record lives

The edition record could sit:

- beside the edition;
- inside the Production’s Archive folder, next to the TO LOAN card;
- in a publication record owned by the Publisher.

The TO LOAN card belongs to the Director, so folding the edition record into it would mix ownership. The record’s file format and storage belong to the Flyman once the location is agreed.

## D6. Human contributions and house style

May an Editor condense or reword a Human contribution? The Human’s words are theirs. The Owner’s Experiment I turns include “why did he erase her name??”. The candidate principle allows it only with commission permission, and that permission rests on the Human’s agreement with the Publisher. A separate question: who owns the house style that technical rendering applies? It could be the Publisher for each target, or a shared OPERA convention.

## D7. Disclosure in editions

What must every audience edition state? Candidates are the edition type, a link to the source and its digest, whether participation was simulated, and whether the Human was the Owner. Navigation after the Performance contains session identifiers and `codex://` links. Decide whether such operational data ever appears outside the raw record.

## D8. Feedback to the source

Some editorial treatments recur across runs: rule restatements in all 11 Ghost runs, preparatory commentary in all 25, and continuation past the cue in 15. These are evidence for the Director. Decide how the Publisher returns that evidence without editing becoming permanent compensation for a failure only the source can fix. PR #80 proposes source-side remedies for preparation talk and closure. This Workshop does not depend on them.

## D9. Runtime dependence

Mechanical phase filtering relies on the runtime tagging `commentary` and `final_answer`. That is a Codex property. Another runtime may mix the two. Decide whether this belongs in the System chapter of a Performance Promptbook, as HACKS’s link point to external systems, or with the Flyman as a delivery requirement. Either way, the Publisher should ask which capabilities exist before committing to a target.
