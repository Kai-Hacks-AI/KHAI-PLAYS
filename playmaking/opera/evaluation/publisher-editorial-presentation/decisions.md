# Open architectural decisions

These questions are for Owner discussion. Where the evidence points one way, a provisional lean is given. None of them is settled here.

## D1. Is a dedicated Editor Skill warranted?

| Option | For | Against |
| --- | --- | --- |
| **A · No new artefact.** The Publisher’s commission carries the policy each time. | The Publisher Skill already names the Editor and target-specific capability. Most overhead in the evidence can be removed by phase alone (arm M). | Each commission would need to restate the classification method and the closed operations. A fresh Editor may not infer the boundary between authored invitation and intrusion. |
| **B · An editorial reference owned by the Publisher**, given to whoever is commissioned as Editor | This follows the Sourcebook · LORE pattern: one owner, a convention used by others. It keeps policy with the role that governs publication, and it suits an Editor whose capabilities vary by target. | Unless it is kept tightly scoped, it could grow into a workflow. |
| **C · A dedicated Editor Skill** | It separates duties clearly, as the Director and Playwright are separated. It would give the Editor its own workflow for flagging, recording and returning work. | It risks building a second Director. The current evidence comes from one model and harness, and PR #80 may remove some patterns at the source. |

**Provisional lean: B, tested before deciding.** Experiment VI compares E1 (commission only) with E2 (commission plus candidate policy). Suppose E2 clearly reduces overreach and improves traceability while E1 confuses authored invitation with intrusion. That would support a dedicated artefact. Whether it then becomes a reference or a Skill depends on what the Editors needed: a policy (reference) or a procedure (Skill).

## D2. Editorial source

Should Editors work from the native record or an exact export, or may they work from the archival transcript? The provisional answer is the native record or a verified exact export ([principle 1](principles.md#candidate-editorial-principles)). Experiments I and II have no exact export. Their phase labels survive only in transcript headings. Decide whether those runs can be published, and whether future capture should always produce an exact export.

## D3. Published extent and closure

Fifteen of 25 runs continue past the authored close. Choose the policy for captured editions:

1. Publish the whole record and mark the authored close.
2. Publish to the authored close and list what follows, with a link to the raw record.
3. Treat a cut at the close as a Director decision, a publication counterpart of the Strichfassung, and record it in the TO LOAN card.

In every option, the Director must identify the authored close. The [TO LOAN card](../../skills/khai-director/references/performance.md) has no field for it today. Adding one would be a Director change and is outside this Workshop. A Publisher could also commission a Strichfassung-style extent from the Director instead of deciding it alone.

## D4. Scope of live editing

Should live presentation be limited to phase suppression and rendering ([principle 12](principles.md#candidate-editorial-principles))? Or may a live Editor act on performed text? The main risk is knowledge drift. The participant would see edited text while the Company keeps the original in its context. Experiment VI can test only what an Editor sees message by message. Deciding whether to allow wider live editing would need a separate, live evaluation.

## D5. Where the edition record lives

The edition record could sit beside the edition, inside the Production’s Archive folder next to the TO LOAN card, or in a publication record owned by the Publisher. The TO LOAN card belongs to the Director. Folding publication data into it would mix the two roles’ ownership. The record’s file format and storage belong to the Flyman once the location is agreed.

## D6. Authored invitation lines and house style in captured editions

Should a captured edition keep invitation lines exactly as performed, set them apart as cues, or leave that to each commission? Who owns the house style for speaker labels, headings and stage directions: the Publisher for each target, or a shared OPERA convention? The provisional view is that the Publisher sets it for each target, and meaningful format is always kept.

## D7. Disclosure in editions

What must every audience edition state? Candidates are the edition type, a link to the source and its digest, whether participation was simulated, and whether the Human was the Owner. Navigation after the Performance contains session identifiers and `codex://` links. Decide whether such operational data ever appears outside the raw record.

## D8. Feedback to the source

When an edit category keeps recurring, it is evidence for the source. Examples are preparatory commentary in all 25 runs, and continuation past the cue. Decide how the Publisher returns that evidence to the Director without editing becoming permanent compensation for a failure only the source can fix. PR #80 already proposes source-side remedies for preparation talk and closure. This Workshop does not depend on them.

## D9. Runtime dependence

Separating frame from fiction relies on the runtime tagging `commentary` and `final_answer`. That is a Codex property. Another runtime may mix them. Decide whether the System chapter of a Performance Promptbook should name the channel that carries performed text, as the HACKS link point to external systems. The alternative is for the Flyman to treat that channel as a delivery requirement. Either way, the Publisher should ask which runtime capabilities exist before committing to a target.
