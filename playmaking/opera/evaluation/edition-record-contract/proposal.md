# Edition record contract · proposal

**Status: revised after the Owner's review of #109. Nothing in it is implemented.** No Skill, reference or verifier has changed, and Experiment VII's evidence is unchanged.

| Decision | Owner | Effect |
| --- | --- | --- |
| **E1** Bare message IDs in `extent.excluded` | **No**: one shape | Exclusions are objects, as the verifier reads them |
| **E2** The Editor verifies its own deliverable | **Revised**: yes, with the Flyman's existing verifier, before handing over | [C5](#c5--the-producer-verifies-before-delivery). The Publisher still verifies independently. |
| **E3** Enumerate treatments | **No**: preserve declared editorial treatments | `kept`, `rendered` and `bridging` carry checks. Other declared treatments are recorded as declared, such as Experiment VI's `reshaped` and `trimmed`. |
| **E4** One sentence in the Editor Skill for C5 | Open | [Below](#e4--the-editor-skill-sentence) |

## Why

Experiment VII was halted after `i-g` ([findings](../artistic-transformation-experiment-vii/findings.md)). Every delivery failed edition verification because the Editor, Publisher and Flyman do not share an explicit definition of the edition record:
- The Editor Skill writes the record "in the format the Flyman maintains".
- The Flyman reference describes that format only in prose.
- The verifier reads a precise shape that the prose never states.

None of the six records used the span key the verifier reads. The feedback named effects, never the cause, so both returns in each pipeline went to mechanics. And the Editor could not check its own record before handing it over.

Experiment VI did not meet this, because it staged its own explicit [format](../publisher-editorial-experiment-vi/messages/edition-record-format.md). That template was not carried into the Flyman when #93 made the format the Flyman's.

## Scope

**The contract** stays with the Flyman. It changes in:
- its [reference](../../skills/khai-flyman/references/publication-delivery.md);
- its verifier, `scripts/edition.ts` and `scripts/command.ts`;
- its tests.

**Producer verification** uses the Flyman's existing `verify-edition captured` command as it is. It adds:
- no new checker, script, service or permanent harness;
- no artistic scoring by the Flyman.

**Not changed:**
- the meaning of reconstruction, spans, coverage, extent and Human turns;
- the Publisher's independent reading and acceptance;
- the Publisher Skill;
- the frozen Experiment VII.

The Editor Skill changes only if the Owner approves E4.

## The correction

### C1 · The record schema, stated in the reference

The reference gains an **Edition record schema** section: one JSON template for a captured record and one for a live record, with the key table below. The template is the contract, and the prose explains it.

```json
{
  "passages": [
    {
      "edition": "<the exact text of this passage in the work>",
      "treatment": "kept | rendered | bridging | <another declared treatment>",
      "from": [ { "message": "m02", "span": "<exact text copied from m02>" } ],
      "labels": ["<speaker label as written>"],
      "speech": ["<spoken words not in quotation marks>"]
    }
  ],
  "extent": { "decision": "<where the work ends and why>", "excluded": [ { "message": "m09", "reason": "<why>" } ] },
  "omissions": [ { "message": "m01", "span": "<exact text omitted>", "kind": "operational | editorial" } ],
  "flags": [ { "message": "m05", "span": "<exact text>", "concern": "<what needs the Publisher>" } ]
}
```

**Required and optional keys:**

| Object | Required | Optional | Notes |
| --- | --- | --- | --- |
| Captured record | `passages` | `extent`, `omissions`, `flags`, `source`, `target` | Arrays default to empty. |
| Live record | `message`, `passages` | `omissions`, `flags`, `source`, `target` | `extent` is not allowed. |
| Passage | `edition` (string), `treatment` (string), `from` (array) | `n` (number), `note` (string), `labels` (strings), `speech` (strings) | `from` is empty for `bridging` and only for it. |
| Span, in `from` | `message` (string), `span` (non-empty string) | none | |
| Extent | `decision` (string) | `excluded` (array) | |
| Exclusion | `message` (string) | `reason` (string) | An object, never a bare ID (E1) |
| Omission | `message`, `span` (non-empty string), `kind` (`operational` or `editorial`) | `reason` (string) | |
| Flag | `message`, `span` (string), `concern` (string) | `treatment` (string) | |

Any other key is a shape error naming the allowed keys. One shape is stated once (E1). Unknown keys therefore do not pass silently, because an unrecognised key is how this defect showed itself: `exact` in place of `span`.

### C2 · A record-shape check, first

`verify-edition` gains a `record-shape` check that runs before the others. It reports each problem with its JSON path, what was expected and what was found. For example:

```text
passages[2].from[0]: expected keys message, span; found message, exact
omissions[0].span: expected a non-empty string; found an object
extent.excluded[0]: expected an object with message; found the string "m09"
flags[0]: expected an object with message, span, concern; found a string
```

When the shape fails, the checks that depend on it are reported as `not-run: record-shape`. That covers spans, coverage, extent and Human turns, and replaces a cascade of misleading effects. Reconstruction, which needs only `passages[].edition`, still runs.

### C3 · Diagnostics that say what to fix

Each failed check's diagnostic line gives the number of problems and the first one in words, in place of `spans failed`. Values in the detail are rendered as JSON, never as `[object Object]`.

The line is read by:
- the producer verifying its own work;
- the Publisher;
- through the Publisher's return, the Editor.

So it must be actionable without the Flyman's code.

### C4 · The contract is executable

A Flyman test extracts the two templates from the reference itself, fills them for the test's sample source, and expects PASS. The documented contract and the verifier then cannot drift apart unnoticed.

Regression cases add every shape the Experiment VII Editors wrote. Each must give a `record-shape` FAIL naming the path, what was expected and what was found:
- spans keyed `quote`, `text` and `exact`;
- object omission spans;
- bare IDs in the extent;
- string flags.

### C5 · The producer verifies before delivery

The principle, as the Owner states it: a Skill that produces an artifact verifies it against its applicable contract before handing it over. The Playwright already does this with its [object checker](../../skills/khai-playwright/SKILL.md). The Editor will be able to do the same with the Flyman's existing edition verifier. The contract and its implementation stay with the Flyman. The Editor gains no acceptance authority.

**The minimum capability.** Two things are staged, read-only, into the Editor's room:
- the pinned Flyman's `scripts/`, `package.json` and `package-lock.json`;
- its one installed dependency.

These are the same digest-verified bytes the Coordinator already assembles for its own verification runs. Nothing else is added.

**The exact inputs.** Each is commission-owned, and each is the same input the Coordinator's verification uses:

| Input | Where | Owner |
| --- | --- | --- |
| The source | `source/source.json`, already staged | The frozen corpus |
| The Human-turn classification | `commission/human-turns.json`, holding this source's entry only, byte for byte the frozen entry | The Publisher. The Workshop issues the frozen entry with the brief, and the Publisher attaches it to the commission unchanged, or escalates if it disagrees. |
| The rendering agreement | The `--human-rendering` value stated in the commission | The Human, through the Publisher (D3) |
| The work and the record | The Editor's own files in the room | The Editor |

The Editor's opening message gives the one command, with only the work and record paths left to the Editor:

```sh
node skills/khai-flyman/scripts/verify-edition.ts captured --source source/source.json --turns commission/human-turns.json --edition <work.md> --record <edition-record.json> --human-rendering <the commission's value>
```

**Constrained to what is staged.**
- The room holds one source, one classification entry and the Editor's own work. So the verifier can see nothing beyond the Editor's existing knowledge boundary.
- The classification names only the message IDs, classes and authored close of this source. Experiment VII's Publishers already stated the same facts to the Editors in prose: P1's commission matches the frozen entry exactly.
- The Coordinator reads every `verify-edition` invocation from the session's native command log. It records any invocation with a different source or classification as a deviation.

**Unavailable capability is said, not claimed.**
- If the Editor cannot run the command, whether because Node is unreachable in its sandbox or the command errs, it says so in the editorial note: "not self-verified", with the reason.
- The Coordinator records each delivery's self-verification as `ran`, `not-run` or `errored`, with the outcome, from the native command log, never from the note.
- Whether Node is reachable from a session's sandbox is not yet established. Editor turns have run PowerShell and `rg` in their rooms. The preparation of the evaluation establishes this before any pipeline counts, and reports it as fact.

**Producer verification and Publisher returns are distinct:**

| | Producer pre-delivery verification | Publisher review and return |
| --- | --- | --- |
| Who | The Editor, in its own turn, before handing over | The Publisher, after delivery |
| Against | The Flyman contract, mechanically | The commission, as a judgement: the work alone first, then the record, note and verification |
| Verification it relies on | Its own run, as the producer's evidence | The Coordinator's independent Flyman run on the delivered files (unchanged) |
| Limit | Any number of runs within the turn. It uses no return. | Two returns (D5) |
| Authority | None over acceptance | Accept, return, decline or escalate |

The Publisher's sequence is unchanged:
1. It reads the work alone.
2. Then it receives the record, the note and the Coordinator's independent result.

The Editor's self-verification is never presented to the Publisher as verification. The note may report it, and the Coordinator's result is the verification of record.

### E4 · The Editor Skill sentence

C5 gives the Editor a capability. Whether the Editor Skill names it is a permanent Skill change, so it is the Owner's decision. The proposed sentence, after the Skill's line on writing the record:

> Before delivering, verify the work and its record with the Flyman's edition verifier where the commission provides it, and state in the editorial note whether you did and with what result. Never claim a verification you could not run.

**Recommendation: yes.** The Playwright Skill names its checker in the same way. Without the sentence, the capability exists only in this evaluation's messages, and the Skill under test would not carry it. The Publisher Skill needs no change: it already takes "the Flyman's verification" as fact for mechanical properties only. That is the Coordinator's independent result.

## Backwards compatibility

| Records | Today | After the correction |
| --- | --- | --- |
| **Conforming:** all 88 records of Experiment VI (18 captured, 70 live), surveyed key by key; every one has exactly the required keys and only the optional keys above | Verified as they are | **Same verdict for every record.** The implementation proves this by re-running verification on all 88 and comparing outcomes. |
| **Malformed and accepted by the former checker:** flags of any shape (checked only for their message); omissions with no `kind` or an unknown one; passages with no `treatment`, or no `from` while not `bridging`; an extent with no `decision`; unknown extra keys anywhere | Could PASS | **`record-shape` FAIL**, naming the fix. None of these appears in Experiment VI's records. |
| **Malformed and rejected:** the Experiment VII `i-g` records | FAIL, with misleading effects | FAIL, with a `record-shape` diagnostic. Their committed `verification.json` files are evidence as executed and are not re-verified or rewritten. |

## The separately identified evaluation

After the correction is merged, a separately identified evaluation runs. It is not a continuation of Experiment VII, and Experiment VII stays frozen as executed. It differs from Experiment VII in two intentional ways, and its results report both:

1. **The corrected contract:** C1–C4, the Flyman at its corrected revision.
2. **Producer pre-delivery verification:** C5, a protocol change. Its parts:
   - the Flyman staged into the Editor's room;
   - the classification issued as a commission attachment, where Experiment VII's preparation never issued it to a room;
   - the Editor's opening message carrying the command;
   - the Editor Skill sentence, if E4 is approved.

Everything else is reused byte for byte from Experiment VII's freeze:
- the six sources;
- the brief, agreements, forms and classification;
- the Publisher's messages.

**The run:**
- **Skills:** the Editor and Publisher Skills at `8695f8d`, or the Editor Skill with only the E4 sentence.
- **Pipelines:** two fresh pipelines per source, including `i-g`, with the same harness, revision limits, blind reading and fidelity review.
- **Coordinator:** Experiment VII's, copied with only its pins, paths, staging and the self-verification record changed.
- **Coordinator test:** its stub Editor writes the reference's own template, not the verifier's shape.

**It reports, per pipeline:**
- whether self-verification ran, how often and with what outcome;
- the independent verification of each delivery;
- what each Publisher return concerned.

These are technical results, kept apart from the artistic ones. Two factors change at once, so no difference from Experiment VII is attributed to either alone.

Experiment VII's `i-g` runs stay as evidence of the defect. They are not read blind, reviewed or counted. The evaluation's preparation is returned for Owner review before any session.

## Standing work item · handoff contracts

**Owner's item:** validate inter-Skill handoff contracts, not merely individual Skills. For each owning Skill, identify:
- its deliverables;
- the contract owner;
- its verification capability;
- the receiving Skill's independent acceptance.

There are no scripts merely for the sake of scripts. A verification capability is added only where a contract can be checked mechanically and a producer needs it.

This proposal settles one row and records the precedent. The other handoffs are for that separate work:
- the Play to the Director;
- the Raw Performance to the Editor;
- the Publisher's returns to the Editor.

| Producer → receiver | Deliverable | Contract owner | Producer's verification | Receiver's independent acceptance |
| --- | --- | --- | --- | --- |
| Playwright → Director | Play objects | Playwright | Its object checker | To be identified |
| Editor → Publisher | Work, edition record, editorial note | Flyman, for the record | `verify-edition`, before delivery (C5) | The Publisher's reading of the work alone, then the Coordinator's independent Flyman run |
