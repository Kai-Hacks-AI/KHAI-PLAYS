# Edition record contract · proposal

**Status: proposal for Owner review. Nothing in it is implemented.** No Skill, reference or verifier has changed.

## Why

Experiment VII was halted after `i-g` ([findings](../artistic-transformation-experiment-vii/findings.md)). Every delivery failed edition verification because the Editor, Publisher and Flyman do not share an explicit definition of the edition record:
- The Editor Skill writes the record "in the format the Flyman maintains".
- The Flyman reference describes that format only in prose.
- The verifier reads a precise shape that the prose never states.

The Editors wrote six records. None used the span key the verifier reads. The verifier's feedback named effects, such as `empty-span` and `[object Object]`, never the cause, so two returns per pipeline were spent on mechanics. Experiment VI did not meet this, because it staged its own explicit [format](../publisher-editorial-experiment-vi/messages/edition-record-format.md). That template was not carried into the Flyman when #93 made the format the Flyman's.

## Scope

**In scope:** the Flyman only, which owns the format:
- its reference, [`publication-delivery.md`](../../skills/khai-flyman/references/publication-delivery.md);
- its verifier, `scripts/edition.ts` and `scripts/command.ts`;
- its tests.

**Out of scope:**
- **Editor and Publisher Skills.** They already defer to the Flyman's format and are not changed.
- **Verification semantics.** What reconstruction, spans, coverage, extent and Human turns mean is unchanged.

A well-formed record verifies exactly as it does today. Every record that passes now must still pass, and the implementation proves this against the existing tests and Experiment VI's 55 record files that cite source spans.

## The correction

### C1 · The record schema, stated in the reference

Add an **Edition record schema** section to the reference. It gives a complete JSON template for a captured record and one for a live record, with a field table. The template is the contract. The prose that follows only explains it.

```json
{
  "passages": [
    {
      "edition": "<the exact text of this passage in the work>",
      "treatment": "kept | rendered | bridging | <other declared treatment>",
      "from": [ { "message": "m02", "span": "<exact text copied from m02>" } ],
      "labels": ["<speaker label, optional>"],
      "speech": ["<spoken words not in quotation marks, rendered Human passages only>"]
    }
  ],
  "extent": {
    "decision": "<where the work ends and why>",
    "excluded": [ { "message": "m09", "reason": "<optional>" } ]
  },
  "omissions": [ { "message": "m01", "span": "<exact text omitted>", "kind": "operational | editorial" } ],
  "flags": [ { "message": "m05", "span": "<exact text>", "concern": "<what needs the Publisher>" } ]
}
```

The field table states plainly:
- every span is a **string** under the key `span`, beside its `message`;
- `extent.excluded` holds **objects**, not bare message IDs;
- `flags` hold objects;
- which keys are optional: `n`, `note`, `reason`, `treatment` on flags, `source` and `target`;
- treatments other than `kept`, `rendered` and `bridging` are allowed and recorded as declared, but carry no checks of their own.

The reference also says plainly that the Flyman's verification is run on the delivery and its result returned. The commands section is for whoever runs the Flyman, not for the Editor's room. This answers [finding 3](../artistic-transformation-experiment-vii/findings.md#finding-3--the-editor-reads-about-checks-it-cannot-run).

### C2 · A record-shape check, first

`verify-edition` gains a `record-shape` check that runs before the others. It checks the record against the schema in C1. It reports each problem with:
- its JSON path;
- what was expected;
- what was found.

For example:

```text
passages[2].from[0]: expected { "message", "span" } with "span" a string; found keys "message", "exact"
omissions[0].span: expected a string; found an object
extent.excluded[0]: expected { "message" }; found the string "m09"
flags[0]: expected { "message", "span", "concern" }; found a string
```

When the shape fails, the checks that depend on it are reported as `not-run: record-shape` instead of a cascade of effects: spans, coverage, extent and Human turns. Reconstruction, which needs only `passages[].edition`, still runs.

An unknown extra key is reported as a note, not a failure, so that no record that passes today fails.

### C3 · Diagnostics that say what to fix

The diagnostic line for each failed check names the number of problems and the first one in words, in place of `spans failed`. For example: `spans: 9 problems; first: passages[2].from[0] cites m02 with an empty span`.

Values in the detail are rendered as JSON, never as `[object Object]`.

This is the text the Publisher passes on, so it must be actionable for the Editor without the Flyman's code.

### C4 · The contract is executable

A Flyman test extracts the JSON templates from the reference itself, fills them for the test's sample source, and runs them through `verify-edition`, expecting PASS. The documented contract and the verifier can then no longer drift apart unnoticed.

Regression cases add every record shape the Experiment VII Editors actually wrote. Each must give a `record-shape` FAIL naming the path, expected and found:
- spans keyed `quote`, `text` and `exact`;
- nested omission spans;
- bare IDs in the extent;
- string flags.

## Decisions for the Owner

| | Question | Recommendation |
| --- | --- | --- |
| **E1** | Accept bare message IDs in `extent.excluded` as well as objects? | **No.** One shape, stated once. The shape check names the fix. |
| **E2** | Give the Editor's room the verifier to check its own record before delivery? | **No, not in this correction.** It changes the roles and the protocol, not only the Flyman's contract. C2 and C3 make the returned result actionable. Self-checking can be proposed separately if the corrected evaluation still shows rounds lost to mechanics. |
| **E3** | Enumerate the treatment vocabulary? | **No.** Document the three checked treatments and allow others as declared, as the verifier does today. The Editors used `rendered` for transformed Performer passages, which the verifier accepts. |

## The evaluation under the corrected contract

After the correction is merged, a separately identified evaluation runs. It is not a continuation of Experiment VII:
- **Sources and inputs:** the same six sources and the same brief, agreements, messages, forms and Human-turn classification, reused byte for byte from Experiment VII's freeze.
- **Skills:**
  - Editor and Publisher at `8695f8d`, unchanged;
  - the Flyman, its reference included, at the corrected revision;
  - both recorded in a new freeze.
- **Process:** two fresh pipelines per source, including `i-g`, with the same harness, revision limits, blind reading and fidelity review.
- **Coordinator:** Experiment VII's coordinator, copied with only its revision pins and paths changed, so the reviewed code runs.
- **Its test:** the stub Editor writes the reference's own template, so the test exercises the contract and not only the coordinator.
- **Experiment VII's `i-g` runs** stay as evidence of the defect. They are not read blind, reviewed or counted.

The corrected evaluation's preparation is returned for Owner review before any session is launched.

## Beyond this proposal · validate inter-Skill handoff contracts

This defect sat between Skills that each looked sound alone. The verifier's tests passed, the Editor Skill deferred correctly, and the coordinator's test passed, because its stub wrote the shape the verifier expects.

The Owner has added a standing item to the work list: **validate inter-Skill handoff contracts, not merely individual Skills.** C4 is its first instance.

The same check applies wherever one Skill's documented output is another's input. The consumer is run on the producer's documented format, and nothing is written from knowledge of the consumer. Each of these handoffs would need its own case:
- the Playwright's Play to the Director;
- the Raw Performance to the Editor;
- the edition record to the Flyman;
- the Flyman's result to the Publisher;
- the Publisher's returns to the Editor.

That is separate work, listed here so it is not lost.
