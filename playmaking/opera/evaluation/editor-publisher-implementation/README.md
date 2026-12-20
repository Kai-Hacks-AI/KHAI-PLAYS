# Workshop · Editor and Publisher implementation

**Status: implementation for Owner review, corrected after the [first review](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/93).** This Workshop implements the refinement accepted in PR #91 ([proposal](../editor-publisher-refinement/proposal.md), [decisions R1–R5](../editor-publisher-refinement/decisions.md)) as production Skills. No experiment is run. Experiment VII will be commissioned separately after acceptance.

## What changes

| Skill | Change |
| --- | --- |
| [khai-editor](../../skills/khai-editor/SKILL.md) | **New.** A dedicated creative Skill, installed from the accepted draft. One sentence is added: the Editor declares the speaker labels it sets, and any unquoted spoken words in a rendered action, so the Flyman verifies them instead of guessing. |
| [khai-publisher](../../skills/khai-publisher/SKILL.md) | **Refined** from the accepted draft. It owns the commission, artistic acceptance and the disclosure colophon, and never edits the work. One clause is added: the Human's rendering agreement is given to the Flyman for verification. |
| [khai-flyman](../../skills/khai-flyman/SKILL.md) | **Extended.** Rendered Human actions and declared speaker labels, below. The Skill text states that a PASS covers mechanical properties only. |

Director and HACKS are unchanged, and so are the Dramaturg, Impresario, Playwright and Propsmaster. The Director Skill already hands creative postprocessing to the Editor. The PR #91 drafts stay as the accepted record and are not edited.

## Artistic freedom

Raw Material becomes the Raw Performance, and the Raw Performance becomes the Polished Work.
- **The Raw Performance stays complete**, with Human interaction marked and original words intact.
- **The work may differ radically** in form, length, rhythm, structure and expression. Fidelity is not textual similarity. It is the enacted substance, agency and uncertainty, and protected speech, under the commission.
- **The edition record is technical traceability**, not a third artistic work.

The Editor and Publisher Skills say so. The Flyman reference states that a passage is a unit of accounting, not of correspondence: one passage may draw on many messages, in any order. A regression test proves that a work of radically different form, length, rhythm, structure and order passes when it is properly accounted for. That test is a short poem that opens on the ending, folds six messages into two passages and renders the Human's narration. Changing its one protected spoken line still fails.

## Flyman: what it now verifies

Implemented in TypeScript under the Flyman Skill ([`edition.ts`](../../skills/khai-flyman/scripts/edition.ts), [`verify-edition.ts`](../../skills/khai-flyman/scripts/verify-edition.ts)), and described in its [publication delivery reference](../../skills/khai-flyman/references/publication-delivery.md#verification-facts). The reference states every fact in prose, so it can be applied with the Skill alone. The scripts make that application deterministic, which is the BASS `skill` to `script` step.

**Rendered Human actions (R1).**
- A passage citing a Human message may be `rendered` only when the commission records the Human's agreement. On the command line that is `--human-rendering permitted`. Without it, a rendered passage fails.
- Spoken words are protected per message, not per passage. That is every quoted run in the whole Human message, and every unquoted string the Editor declares in `speech`. Each must stand whole and verbatim inside one of the passages that cite the message, in source order, with each occurrence serving one utterance. A quotation split over passages therefore fails. Malformed `speech` entries fail at once. Quotation marks pair in order, so speech with nested quotes must be declared.
- The whole message must still be cited, in order, and may not also be omitted or excluded by the extent. Empty spans are rejected. A `rendered` turn passes as `rendered`, with a note that its fidelity is not verified mechanically.
- Any other treatment of a Human passage still fails.

**Speaker labels.**
- *The weakness.* Experiment VI's check recognised labels by typography. It misread correct labels: a bold name alone on its line, `**Guest.**`, and `**ARRIVAL**`. It could also have treated any short bold run ending in a colon as a label, so added words could pass as setting.
- *The fix.* Labels are no longer inferred. Only the house label and the labels a passage declares in `labels` are setting, in any of the forms the Editors used. Any other bold run is wording.
- Declared labels are reported with each turn, because a declaration is trusted and the Publisher reviews it.

## Verification evidence

| Check | Result |
| --- | --- |
| `npm run typecheck` (strict) | Clean |
| `npm test` | 54 pass, 0 fail. 2 skipped: the corpus suite, run below. |
| Corpus suite on the frozen Experiment VI corpus | 8 pass, 0 fail |
| `prepare-sources --check` on the frozen corpus | PASS: the frozen sources still match the archive byte for byte |
| `agentskills validate` (upstream `skills-ref` 0.1.1, from the KAAL consumer's `.kaal/.venv`) | Valid skill: `khai-editor`, `khai-publisher`, `khai-flyman` |
| `kaal-guides verify skill` | ERROR `VALIDATOR_UNAVAILABLE` on Windows even with the validator on `PATH`, and `verify self` fails 2 cases: the open reporter bug [KAAL#5272](https://github.com/Kai-Hacks-AI/KAAL/issues/5272). The first submission wrongly said the validator was not installed; it was installed but not on `PATH`. |
| Independent adversarial review of the verifier | 7 false PASSes reproduced and fixed, below |
| Experiment VI archive | Unchanged: no file under it is in the diff |

New tests cover:
- rendering with and without agreement;
- altered, missing and reordered speech;
- declared unquoted speech;
- partial citation of a rendered message;
- an undeclared label, which is now wording;
- each label form the old check misread;
- a smuggled `**I consent:**`;
- the reporting of declared labels;
- the command-line flag, including a misused value.

**Adversarial review.** A separate reviewer was given the code and the rules, not my conclusions, and asked for reproduced false PASSes. It found seven, each now a regression test that fails as it should:
- a repeated or contained quoted line required only once;
- a quote split across two spans;
- speech matched inside a longer word (`no` in `nothing`);
- two Human messages sharing one occurrence;
- an empty span that bypassed the extent-flag rule;
- a message both cited and excluded by the extent;
- a curly quote closed by a straight one.

**Owner review.** Two more reproduced defects are fixed, each with a regression test:
- a quotation split across passages, whose speech was lost while the check passed;
- an empty `speech` declaration, which hung the check.

A third test covers the general freedom, under [Artistic freedom](#artistic-freedom).

Two false FAILs were also removed: declared speech inside a quoted run, and a label equal to a Human line. Two limits remain by design. Speech with nested straight quotes must be declared. A declared label is trusted, which is why labels are reported for the Publisher.

### Re-verifying Experiment VI's editions

[`reverify.ts`](reverify.ts) re-verifies Experiment VI's 18 captured editions (E1, E2 and E2 revised for six sources) with the new verifier. It reads the archive and writes nothing. For each Human turn it compares the result with the manual "Coordinator judgement" recorded in that run's `human-wording.md`.

Experiment VI's records predate label declarations. [`labels.json`](labels.json) therefore declares, per edition, the one speaker label its Human passages carry, as the manual checks identified them. It is applied in memory only.

| Run | Human turns verbatim | Human turns FAIL | Agreement with the manual check |
| --- | --- | --- | --- |
| [Without declarations](reverify-undeclared.md) | 7 | 50 | Expected: labels are no longer guessed |
| [With declared labels](reverify-declared.md) | 50 | 7 | Every turn agrees |

The manual check found the Human's words unchanged in all 57 turns. It also judged 7 deterministic FAILs "correct in substance", because those passages carry editorial text no span accounts for: `*(to the telling)*` in `i-g` E2 and its revision, and the heading `### Beside the slate` in `iii-4.1` E1. With declared labels, the new verifier fails exactly those 7 turns and passes the other 50. Experiment VI recorded the label misreadings that this removes as needing a manual comparison.

No Experiment VI edition used `rendered`, so those checks are evidenced by the tests alone. Experiment VII will exercise them.

## Boundaries

- R1–R5 as accepted. The Skills name kinds of material, not Experiment VI passages.
- The archived Performances and the experimental evidence are preserved and unmodified.
- Director and HACKS responsibilities are unchanged.
- Experiment VII is not run.
