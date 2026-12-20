# Publication delivery

The Flyman delivers four technical capabilities. Each takes its inputs by path and reports facts. None of them decides what an edition should be.

| Capability | What it does | What it never does |
| --- | --- | --- |
| Source preparation | Derives each raw Performance from a committed archive record. Writes the exact messages, a neutral rendering, the Performer’s exact opening Promptbook and a manifest of digests. Can check frozen sources against a fresh derivation. | Change the archive, or read the working tree instead of Git |
| Mechanical rendering | Applies a Publisher policy that drops messages by runtime phase or archival section. Renders the rest in the house setting. | Edit anything inside a message |
| Live assembly | Places each unchanged Human message between the Performer messages that a live Editor released, in source order | Edit or record Human messages |
| Edition verification | Reports reconstruction, spans, coverage, extent and Human turn facts for a captured or live edition | Judge artistic quality, immersion or overreach |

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

The Publisher, or a Workshop acting under the Publisher, owns this classification. The Flyman only applies it.

**Edition record.** The format the commission attaches:

- `passages`, each with `edition`, `treatment` and the source spans it comes `from`;
- `extent`, with `decision` and the whole messages it `excluded`;
- `omissions`, each with an exact `span` and a `kind` of `operational` or `editorial`;
- `flags`.

A live record covers one Performer message, names it in `message`, and has no `extent`.

## House setting for a Human message

A labelled blockquote with the wording untouched:

- the first line is `> **Participant (<actual|simulated>):**`;
- the second line is `>`;
- each line of the text follows, prefixed `> `, with a blank line set as `>`.

## Verification facts

**Captured:**

- **Reconstruction.** Joining the passages, with a blank line between them, reproduces the edition.
- **Spans.** Every cited span and every omission occurs in its message. A bridging passage cites nothing.
- **Coverage.** Every message is accounted for by spans, omissions or the extent.
- **Extent.** The extent excludes whole messages from after the authored close through to the end of the record. Operational messages may be listed under omissions instead.
- **Human turns.** Wording is checked against the attributed source spans, setting aside only the setting (speaker labels, emphasis, quote and heading marks, line breaks and spacing). Every passage that cites a Human message must be `kept`, and its whole wording must equal the wording of its cited spans in the order cited, so it can add nothing. Taken in passage order, the message’s spans must reproduce its whole wording, so nothing is reordered or left out. A cited message may not also be listed under omissions. Words found elsewhere in the edition do not count. A speaker label is a bold run of at most 40 characters without sentence punctuation at the start of a line. Either text follows it on the same line, or it stands alone and ends in a colon. Any other bold run is wording. Each Human turn gets one of these statuses:
  - `verbatim`;
  - `excluded-by-declared-extent`, for a dramatic turn after the close that is listed in the extent and flagged;
  - `omitted-as-operational`;
  - anything else is a failure.

**Live:**

- **Assembly.** The edition equals the assembled blocks in source order.
- **Human turns.** Each Human block is exactly the house setting of its message. It sits after the preceding Performer message and before the following one.
- **Performer records.** Each record reconstructs its released text and covers it. Its spans, omissions and flags name only its own message, and it has no extent.

## Commands

Run the commands from this Skill’s directory with Node.js 24 or later, after `npm ci --ignore-scripts`. Each command answers `--help`. Each reports one result line under the KAAL SHARES contract, whose help and exit codes the command states.

```sh
node scripts/prepare-sources.ts --config <sources.json> --out <corpus folder> [--check]
node scripts/render-mechanical.ts --source <source.json> --title <title> --out <edition.md> [--drop-phase <phase>]... [--drop-section <section>]...
node scripts/assemble-live.ts --source <source.json> --released <folder of mNN.md and mNN.json> --out <folder>
node scripts/verify-edition.ts captured --source <source.json> --turns <classification.json> --edition <edition.md> --record <record.json>
node scripts/verify-edition.ts live --source <source.json> --assembled <folder from assemble-live>
```

`prepare-sources --check` writes nothing. It fails if any frozen file differs from its derivation.

Run `npm test` for the tests and `npm run typecheck` for strict TypeScript checking. To check a frozen corpus, also set `FLYMAN_CORPUS` to the folder that holds its `sources.json` and `FLYMAN_HUMAN_TURNS` to its classification. That adds a byte-identical regeneration test and the per-source verification cases.
