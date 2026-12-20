# Execution findings · halted after `i-g`

**Status: halted by the Owner after 2 of 12 pipelines.** Experiment VII was authorised after the OPERA Opening (#104). It ran from an LF checkout of `main` at `c77b382`, under the committed freeze (`digests.json` SHA-256 `bc3dade5…a1d51d`, Skills at `8695f8d`).

Both `i-g` pipelines ran to their end and were declined. Every delivery failed edition verification. The cause is a contract defect between the Skills, not an artistic failure: the Editor, Publisher and Flyman do not share an explicit definition of the edition record. The Owner halted the experiment after `i-g` P2, to avoid spending further revision rounds on mechanical problems.

Both pipelines are preserved exactly as executed in [`runs/i-g/`](runs/i-g). Nothing in them has been repaired. No other pipeline started:
- `ii-g2` P1's coordinator was stopped in its launch gate, before it claimed the pipeline;
- no `runs/` entry exists for it or for any later pipeline;
- no reading, key or Reviewer session exists.

## What ran

| Pipeline | Started | Ended | Rounds | Publisher decisions | Flyman | Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| `i-g` P1 | 17:47:28Z | 17:54:49Z | 3 | RETURN, RETURN, DECLINE | FAIL, FAIL, FAIL | `declined` |
| `i-g` P2 | 17:54:54Z | 18:01:39Z | 3 | RETURN, RETURN, DECLINE | FAIL, FAIL, FAIL | `declined` |

Times are UTC on 2026-12-20. Every turn's native record matched the pinned settings: `gpt-6.2-sol`, medium reasoning, `on-request`. No settings deviation was recorded.

## Finding 1 · The edition record contract is not shared

The verifier reads a span as `{ "message", "span" }`, an omission as `{ "message", "span", "kind" }`, an extent exclusion as `{ "message", "reason" }`, and a flag as `{ "message", "span", "concern" }`. The frozen [Flyman reference](../../skills/khai-flyman/references/publication-delivery.md) describes the record only in prose:
- it names `span` for omissions;
- it says passages cite "the source spans it comes `from`", without naming a key;
- it describes the extent as "the whole messages it `excluded`", which reads naturally as a list of message IDs;
- it gives `flags` no shape.

The Editor Skill says to write the record "in the format the Flyman maintains". The Publisher's commission points to the same reference. So the reference is the whole contract, and it is not explicit enough to write a record that verifies.

**What the Editors wrote**, six deliveries in all:

| Delivery | Passage span | Omission | `extent.excluded` | Flags |
| --- | --- | --- | --- | --- |
| P1 r1 | `{message, quote}` | `{span: {…}, kind}` | `["m09", "m10", "m11"]` | none |
| P1 r2 | `{message, text}` | `{span: {…}, kind}` | empty | none |
| P1 r3 | `{message, exact}` | `{span: {…}, kind}` | empty | none |
| P2 r1 | `{message, text}` | `{span: {…}, kind}` | empty | strings |
| P2 r2 | `{message, quote}` | `{span: {…}, kind}` | empty | strings |
| P2 r3 | no passages: the work is a hold notice, and the record is a status object (`status`, `source`, `flymanResult`) | | | |

No delivery used the key the verifier reads. The verifier reported:
- every cited message as an `empty-span`;
- every omission as `omission-span-not-found`, printed as `[object Object]`;
- the extent's IDs as `unknown-message` with `null` values;
- coverage and Human-turn failures that follow from these.

The same works might have verified if the spans had been keyed `span`. That has not been tested, because the original evidence is not repaired.

**How it was lost.** Experiment VI staged an explicit format into every Editor room, [`edition-record-format.md`](../publisher-editorial-experiment-vi/messages/edition-record-format.md), with a JSON template. All 55 of its record files that cite source spans use `{message, span}`. The [Editor and Publisher refinement](../editor-publisher-refinement/proposal.md) (#93) moved ownership of the format to the Flyman, but the Flyman reference never carried the template. No revision of the reference has named the span key.

This preparation staged only the reference, and its test did not catch the gap. The stub Editor in [`stub-codex.mjs`](execution/test/stub-codex.mjs) writes records in the verifier's shape, so the test exercised the coordinator, not the handoff between the Skills.

## Finding 2 · The feedback could not lead to a repair

The verifier's diagnostics say only `spans failed`, `coverage failed` and so on. Its detail lists the effects, such as empty spans and spans not found. It never names the expected key or the key it found. The Publisher passed these concerns on accurately. Each Editor then changed the key between rounds (`quote`, `text`, `exact`), but never to `span`.

In P1 round 1, the Editor's extent decision was also lost: it excluded `m09`–`m11` as IDs. After the return, the Editor abandoned the extent and accounted for those messages as omissions instead. That is an editorial decision driven by a mechanical defect.

## Finding 3 · The Editor reads about checks it cannot run

The reference documents `verify-edition` and its commands. The Editor's room holds only the reference, not the scripts, because the protocol has the Coordinator run the Flyman. After two failed rounds, P2's Editor delivered no work. In its place it delivered a hold notice for "a fresh Flyman result", noting that "the documented Flyman verifier … is absent from the room". So P2's last delivery is not a literary work.

## What these pipelines do and do not show

**Technical verification:** all six deliveries FAIL, for the contract reasons above. No FAIL bears on fidelity or quality.

**The Publisher's judgement:**
- Before any verification result, the Publisher read the work alone in all five rounds that delivered one. Each time it found that the work stands on its own: "stands on its own as a short story", "works as a standalone story".
- Both declines rest on verification. P1's says: "The literary work meets the audience brief. The edition record still fails verification after both permitted returns."
- This is the Publisher's reading, recorded as executed. It is not the Owner's blind reading or a fidelity review, and neither has taken place.

**Not shown:**
- No artistic finding of Experiment VII is drawn from these pipelines.
- They are not read blind, not reviewed, and not counted in any later evaluation.
- They remain evidence of the contract defect and of how the pipeline behaves under it.

## Deviations

| Deviation | Record |
| --- | --- |
| Halted by the Owner after 2 of 12 pipelines | This file |
| `ii-g2` P1 stopped in the launch gate, before claiming | No `runs/ii-g2/` exists. Nothing ran. |
| Reading, disclosure and Reviewer sessions not run | They depend on all twelve pipelines |

No Skill, reference, frozen file or run record was changed. The proposed correction is in [Edition record contract](../edition-record-contract/proposal.md), for Owner review. It would be evaluated separately, never as a continuation of these runs.
