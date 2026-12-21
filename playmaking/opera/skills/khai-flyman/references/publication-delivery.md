# Publication delivery

The Flyman delivers four technical capabilities. Each takes its inputs by path and reports facts. None of them decides what an edition should be.

| Capability | What it does | What it never does |
| --- | --- | --- |
| Source preparation | Derives each raw Performance from a committed archive record. Writes the exact messages, a neutral rendering, the Performer’s exact opening Promptbook and a manifest of digests. Can check frozen sources against a fresh derivation. | Change the archive, or read the working tree instead of Git |
| Mechanical rendering | Applies a Publisher policy that drops messages by runtime phase or archival section. Renders the rest in the house setting. | Edit anything inside a message |
| Live assembly | Places each unchanged Human message between the Performer messages that a live Editor released, in source order | Edit or record Human messages |
| Edition verification | Reports reconstruction, spans, coverage, extent and Human turn facts for a captured or live edition | Judge artistic quality, immersion, overreach or whether a rendered action is faithful |

## Inputs

All inputs are UTF-8 files supplied by the commissioning Workshop.

**Sources configuration.** A JSON file with these fields:

- `archiveRevision`: the Git revision whose committed blobs are read.
- `fixtureRevision`: recorded in the manifest.
- `fixtures`: the path to a JSON map from Play to `entry` and `files` (`path`, `gitBlob`).
- `transcript`: the speaker labels (`performer`, `human`), the archival headings that end a message (`cuts`) and the section name for material after the Performance (`afterPerformanceSection`).
- `sources`: in order. Each entry has `id`, `extraction` (a label recorded as given), `format` (`transcript` or `codex-session`), `record`, `human` (`actual` or `simulated`), `play` and `promptbook`.
  - A `transcript` source may name an `afterPerformanceHeading`.
  - A `codex-session` source names the JSON path to its list of `turns`. The first input is the Promptbook, and each later input is a Human message.

All record paths are relative to the repository root. In a transcript, a message starts at a line `<speaker> · \`<stamp>\`` with an optional ` · <phase>`. An unlabelled Performer message is the final answer.

**Raw Performance source.** `source.json` holds `source`, `human`, `derivedFrom`, `derivedFromBlob`, `extraction` and `messages`. Each message has `id`, `role` (`Performer` or `Human`), `phase` and the exact `text`, followed by its provenance fields.

**Human turn classification.** A JSON file of the form `{ "sources": { "<id>": { "authoredClose", "human", "operationalPerformer" } } }`. Each entry in `human` has:

- `message`;
- `class`, which is `dramatic` for participation in the Performance or `operational` for conversation outside it about the session;
- `position`, which is `before-close` or `after-close`.

`dramatic` covers every kind of participation in the Performance. The editorial obligation comes from the Human's relation and the commission, not from this class. The Publisher, or a Workshop acting under the Publisher, owns this classification. The Flyman only applies it.

**Edition record.** Technical traceability, not an artistic text. A passage is a unit of accounting, not of correspondence: one passage may draw on many messages, in any order, and the work need not follow the source's turns or wording. Its exact shape is the [edition record schema](#edition-record-schema) below.

## Edition record schema

The templates and the key table are the contract. Write the record as one JSON object of exactly this shape. Each `<…>` value stands for your own, and the treatment and kind shown are one of the allowed values. A captured record:

```json
{
  "passages": [
    {
      "edition": "<the exact text of this passage in the work>",
      "treatment": "rendered",
      "from": [ { "message": "m02", "span": "<exact text copied from m02>" } ],
      "labels": ["<a speaker label this passage sets, as written>"],
      "speech": ["<spoken words in a cited Human message that are not in quotation marks>"]
    }
  ],
  "extent": { "decision": "<where the work ends and why>", "excluded": [ { "message": "m09", "reason": "<why>" } ] },
  "omissions": [ { "message": "m01", "span": "<exact text omitted>", "kind": "operational" } ],
  "flags": [ { "message": "m05", "span": "<exact text>", "concern": "<what needs the Publisher>" } ]
}
```

A live record covers one Performer message, names it in `message`, and has no `extent`:

```json
{
  "message": "m04",
  "passages": [ { "edition": "<the exact released text>", "treatment": "kept", "from": [ { "message": "m04", "span": "<exact text of m04>" } ] } ],
  "omissions": [ { "message": "m04", "span": "<exact text omitted>", "kind": "editorial" } ],
  "flags": []
}
```

| Object | Required | Optional | What each holds |
| --- | --- | --- | --- |
| Captured record | `passages` | `extent`, `omissions`, `flags`, `source`, `target` | Lists, and strings for the source and target. A missing list is empty. |
| Live record | `message`, `passages` | `omissions`, `flags`, `source`, `target` | The message it covers. No extent. |
| Passage | `edition`, `treatment`, `from` | `n`, `note`, `labels`, `speech` | `edition` is the passage's exact text. `treatment` is a declared treatment. `from` lists its spans, and is empty for a `bridging` passage and only for it. `n` is a number, `note` a string, and `labels` and `speech` lists of strings. Whether declared speech is spoken is a Human-turn fact. |
| Span | `message`, `span` | none | Each source span is an object: the message ID and the exact text, as a string. |
| Extent | `decision` | `excluded` | The decision as a string, and the excluded messages as a list of objects |
| Exclusion | `message` | `reason` | An object naming a whole message, never a bare message ID |
| Omission | `message`, `span`, `kind` | `reason` | `kind` is `operational` or `editorial`. |
| Flag | `message`, `span`, `concern` | `treatment` | An object, never a bare string |

Any other key, a missing required key or a value of another kind fails the record shape, in every record and every passage. That includes a `from` that is empty when the treatment is not `bridging`, or not empty when it is. The failure names its path, what was expected and what was found.

**Treatments.** `kept` and `rendered` carry the Human-turn checks below, and `bridging` cites nothing. Any other treatment you declare, such as `reshaped` or `trimmed`, is recorded as declared and carries no check of its own.

## House setting for a Human message

A labelled blockquote with the wording untouched:

- the first line is `> **Participant (<actual|simulated>):**`;
- the second line is `>`;
- each line of the text follows, prefixed `> `, with a blank line set as `>`.

## Verification facts

Every fact is mechanical. A PASS is not evidence of semantic fidelity or artistic quality.

**Captured:**

- **Record shape.** First, the record matches the [schema](#edition-record-schema). If it does not, spans, extent, coverage and Human turns are not run, because their results would be effects of the shape and not findings. Reconstruction still runs.
- **Reconstruction.** Joining the passages, with a blank line between them, reproduces the edition exactly. Only transport is normalised, as for the [input identity](#verifying-before-delivery): indentation and blank lines at either end of the work count.
- **Spans.** Every cited span and every omission is non-empty and occurs in its message. A bridging passage cites nothing.
- **Coverage.** Every message is accounted for by spans, omissions or the extent.
- **Extent.** The extent excludes whole messages from after the authored close through to the end of the record. Operational messages may be listed under omissions instead.
- **Human turns.** Only the passages that cite a Human message count; words found elsewhere in the edition do not. Taken in passage order, the message's spans must reproduce its whole wording, so nothing is reordered or left out, and a cited message may not also be listed under omissions or excluded by the extent. Each citing passage is either:
  - `kept`: its whole wording equals the wording of its cited spans in the order cited, so it adds nothing. Only the setting is set aside: speaker labels, emphasis, blockquote and heading marks, line breaks and spacing;
  - `rendered`: allowed only where the commission records the Human's agreement. Protected speech belongs to the message, not the passage. That is every quoted run in the whole message, and every declared `speech` string it contains, at each occurrence. Each must stand whole and verbatim, as whole words, inside one of the passages that cite the message, in source order. Each occurrence in a passage serves one utterance only. A quotation split over two passages therefore fails, because it cannot be checked whole. A `speech` entry must be a string containing a letter or digit, and one that is not fails. A quotation opened by “ or " closes at the next ” or "; quotation marks pair in order, so speech that nests quotes must be declared. Nothing else about the rendering is checked: its fidelity is reported as a matter for judgement.

  Speaker labels are never inferred. Only the house label and the labels a passage declares are setting, at the start of a line as `**Name**`, `**Name:**`, `**Name.**`, `**Name**:` or `Name:`, or alone as the first line of the passage. Any other bold run is wording. The declared labels are reported with each turn, because a declaration is trusted and the Publisher reviews it. Each Human turn gets one of these statuses:
  - `verbatim`;
  - `rendered`, which passes mechanically and still needs judgement;
  - `excluded-by-declared-extent`, for a dramatic turn after the close that is listed in the extent and flagged;
  - `omitted-as-operational`;
  - anything else is a failure.

**What the Human-turn check guarantees, and what it does not.** The verifier guarantees that every Human message is accounted for: each dramatic turn is cited whole and in order, or excluded by a declared extent after the close, and each operational turn is omitted as operational or excluded. It guarantees that quoted runs and declared `speech` stand verbatim, and that a `rendered` passage appears only where the commission's setting permits it. It does not classify a contribution, and it does not know the Human's relation. Words that are not quoted are protected only if the record declares them, so whether in-character speech is complete is the Publisher's review against the commission. The rendering setting is one switch for the whole delivery: `not-permitted` holds every Human contribution to its wording, while `permitted` cannot distinguish an in-character action from an external direction. A `rendered` passage passes whatever it contains: whether a direction's consequences are present, or an action is faithfully rendered, is a matter for judgement.

**Live:**

- **Assembly.** The edition equals the assembled blocks in source order.
- **Human turns.** Each Human block is exactly the house setting of its message. It sits after the preceding Performer message and before the following one.
- **Performer records.** Each record matches the live schema, reconstructs its released text and covers it. Its spans, omissions and flags name only its own message, and it has no extent.

**Diagnostics.** Each failed check gives one diagnostic line, naming how many problems it found and the first, for example `spans: 1 problem; first: passages[1].from[0] cites m02 with an empty span`. The detail lists every problem.

## Verifying before delivery

Whoever produces an edition verifies it before handing it over: the Editor, with this verifier, where the commission provides it. The command, its inputs and the result are the same as in any other verification. The commission supplies the source, the Human-turn classification for that source and the rendering agreement. The producer supplies the work and the record exactly as they will be delivered.

A producer's verification is the producer's own evidence. It gives no authority over acceptance. The receiving side verifies the delivered files independently, and judges the work itself.

**The result names its inputs.** A captured result reports `detail.inputs`:

| Input | Identity |
| --- | --- |
| `source`, `turns` | SHA-256 of the file's bytes |
| `edition`, `record` | SHA-256 of the file's bytes after transport normalisation only: CRLF line endings become LF, and a final newline is added if there is none |
| `humanRendering` | `permitted` or `not-permitted`, as given |
| `verifier` | SHA-256 of each script the command loads, and the version of its one dependency |

**Only transport is normalised.** Indentation, blank lines and spaces are content wherever they occur, including at either end of the work. A paragraph and the same words indented as a code block are different deliveries. The identity reported is that of the bytes the command read and verified, each file read once.

**The extraction boundary.** A delivered file is identified whole, from its first byte to its last. Where a delivery is taken from a response rather than from a file, the extraction must give the file exactly: inside a fence, every line between the opening and closing fence lines, with nothing dropped or trimmed. A delivery that cannot be extracted exactly cannot bind.

**A verification binds only to the exact delivery.** The receiving side computes the same identity for the delivered files and compares it with each result. A PASS on an earlier draft verifies nothing about a changed delivery, so after any change, verify again. `scripts/identity.ts` gives the comparison. For each delivery it reports one of:
- `verified-final`: the last run on exactly the delivered inputs passed;
- `not-verified-final`: the last run on exactly those inputs did not pass;
- `unbound`: runs were made, but none on exactly these inputs, or none whose identity can be read;
- `not-run`: no run.

A run that errs before reading its inputs carries no identity. Only `verified-final` is self-verification. If the verifier cannot be run, say so rather than claim it.

## Commands

Run the commands from this Skill’s directory with Node.js 24 or later, after `npm ci --ignore-scripts`. Each command answers `--help`. Each reports one result line under the KAAL SHARES contract, whose help and exit codes the command states.

```sh
node scripts/prepare-sources.ts --config <sources.json> --out <corpus folder> [--check]
node scripts/render-mechanical.ts --source <source.json> --title <title> --out <edition.md> [--drop-phase <phase>]... [--drop-section <section>]...
node scripts/assemble-live.ts --source <source.json> --released <folder of mNN.md and mNN.json> --out <folder>
node scripts/verify-edition.ts captured --source <source.json> --turns <classification.json> --edition <edition.md> --record <record.json> [--human-rendering permitted|not-permitted]
node scripts/verify-edition.ts live --source <source.json> --assembled <folder from assemble-live>
```

`--human-rendering` states the agreement the commission records; without it, a `rendered` Human passage fails. `prepare-sources --check` writes nothing. It fails if any frozen file differs from its derivation.

Run `npm test` for the tests and `npm run typecheck` for strict TypeScript checking. To check a frozen corpus, also set `FLYMAN_CORPUS` to the folder that holds its `sources.json` and `FLYMAN_HUMAN_TURNS` to its classification. That adds a byte-identical regeneration test and the per-source verification cases.
