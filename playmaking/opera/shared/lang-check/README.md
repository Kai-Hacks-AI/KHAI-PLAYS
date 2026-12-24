# OPERA language checker

The shared checker lives in `playmaking/opera/shared/lang-check/` and implements the #215 language check for Plays and Patterns. Structural lint always gates. Detection uses franc 6.2.0 with three candidates, English, German and Danish. A dialect matching `de` does not prove that the passage is standard German.

## Run

From the shared unit, install the locked dependencies from the local npm cache if needed.

```sh
npm ci --offline
node lang-check.mjs [--json] [--gate-detection] [--registry <file>] [--exemptions <file>] <file>...
npm test
```

| Exit | Result |
| --- | --- |
| 0 | Structural checks passed. Detection is advisory by default. |
| 1 | At least one structural failure, or a confident mismatch with `--gate-detection`. |
| 2 | Usage error, unreadable input, or gated `UNKNOWN` when no failure took precedence. |

Each file shows separate structural and detection statuses. A confident mismatch makes detection `FAIL`. Otherwise, any undetermined passage that reaches the word and letter floors makes detection `UNKNOWN`. Short passages stay visible and let an otherwise matching file pass. A file with no judged or exempt prose is `UNKNOWN`.

## Declarations and linked elements

Plays and Patterns require a valid YAML `language:` declaration. The checker follows relative Markdown links and reference links from their bodies, including through linked elements. Each recognized element type (Persona, Piece, Place, Plot, Pitch, Plan, Position and Process) uses its own declaration when present and inherits from the supplied Play or Pattern otherwise. Linked files are checked once per run. Pass multiple roots in one invocation to check sharing. An element reached from roots with different base languages must declare its language.

Standalone elements with an absent declaration show advisory `LANG_INHERIT_UNRESOLVED` even with detection gating. An empty or invalid declaration fails structurally. Each skipped local relative `.md` link gets an advisory `LINK_NOT_CHECKED` finding on the linking file. The finding gives the line, target and reason, such as a missing target, missing or broken front matter, an unknown type, an HTML anchor or a Pattern linked from a Play. Detailed output includes the path that supplied each resolved declaration as `languageSource`.

The pinned IANA snapshot (`language-subtag-registry` 0.4.2, File-Date 2025-08-25) validates language, extlang, script, region and variant subtags. Extlangs and variants must satisfy their registered prefixes. Tags are case-insensitive. Use the two-letter code where one exists. Private-use subtags have one to eight alphanumeric characters and need a matching project entry supplied via `--registry`, a JSON array with `subtag`, `meaning`, `base` and `owner`. Use a tag such as `de-x-khm1812` only with a matching registry entry and edition warrant. Registered languages outside the detector's three candidates are structurally valid and yield `undetermined`.

## Name and Estate structure

These checks apply to top-level `## Name` and `## Estate` sections in Plays and Patterns (`type: play` or `type: pattern`).

In Name, put the billed title first as a paragraph or the first title list item. Give alternatives as standalone titles. Wrap the whole title in a language span or start a list item with a parenthesized BCP 47 tag. For example:

```markdown
## Name

The Last Light

- (de) Das letzte Licht
- <span lang="da">Det sidste lys</span>
```

A simple subsequent list entry or a title introduced by `Alternative title:`, `Translation:`, `Alternativtitel:` or `Übersetzung:` fails with `NAME_TITLE_UNTAGGED` when it lacks a tag. Additional content whose role is ambiguous, such as a separate prose paragraph, gets advisory `NAME_TITLE_UNCLEAR`.

In Estate, use a paragraph or list item beginning with `Adapts`, `Adapted from`, `Based on`, `Adaptation of`, `Adaptation:`, `Adaptiert` (optionally with `nach` or `aus`), `Basiert auf` or `Bearbeitung:`. The statement can follow a `Source Work:` or `Quellwerk:` label and a lead-in such as `This Play is` or `Dieses Stück`. Cite the source, then add semicolon-delimited `Language:` and `Edition:` fields (German `Sprache:` and `Ausgabe:`).

```markdown
- Adapted from [Nachtstücke](https://example.org/source); Language: de; Edition: Berlin, 1817.
- Basiert auf der Londoner Ausgabe von The Last Light von 1812; Sprache: en; Ausgabe: London, 1812.
```

A link, quoted or emphasized citation, or citation text containing `edition`, `Ausgabe` or a four-digit year identifies a source. Plain citation text also qualifies when accompanied by either declaration field. A recognized source with a missing or empty field fails with `ESTATE_SOURCE_UNDECLARED`. An adaptation statement without a recognizable citation gets advisory `ESTATE_SOURCE_UNCLEAR`. Authorship, stewardship and other provenance entries for an original work can remain ordinary prose.

Title tags and source language tags use the same IANA and private-use registry checks as HTML language attributes.

## Passages and reports

The checker judges paragraphs, list and blockquote prose, authored table cells, and passages marked with balanced `span` or `div` elements. The innermost marked language applies. The checker skips headings, table headers, metadata columns (`ID`, `Key`, `Slug`, `Type`, `Status`, `Path`, `URL`, `Language`, `Tag`, `Role`), code and short link-only table labels, front matter, URLs and HTML comments. A Uses declaration's fixed prefix and link and a Lender declaration's name and revision are skipped. Authored prose following those declarations is checked.

The floor is 15 words containing letters and 24 Unicode letters. Paragraphs of 30 words or more are split into balanced parts of about 20 words. Marked spans and blocks are split from 45 words, with preference for paragraph boundaries within marked blocks. The detector requires a margin greater than 0.1 between its first and second candidates. A single confident mismatch determines the passage verdict. Otherwise an undetermined judged part makes the passage undetermined, and all judged parts must match for a match.

Stdout is JSON in both modes. The default contains per-file diagnostic codes and lines. `--json` emits the `result@1` envelope and sorts files by path and findings by byte span. A passage finding includes `file`, `section`, `span`, `declared`, `detected`, `margin` and `verdict`. Split findings also include `parts` in source order. The aggregate's detected language and margin come from the part that determines its verdict. Each undetermined passage or part includes `declared_top`. It is true when the detector ranked the declared base language first and false when it ranked another language first or returned no ranking. This field leaves the verdict undetermined. Spans use zero-based, half-open UTF-8 byte ranges `{start, end}` in the original file, including the effects of a BOM and CRLF line endings. A span encloses the source prose and can include intervening markup. Unavailable fields are null. Set `LANG_CHECK_TRACE=1` for aggregate detector diagnostics on stderr.

`--exemptions` reads a JSON array. Paths are relative to the exemption file unless absolute. Copy the exact span of a passage or part from `--json`, record the reason, and set `text_hash` to the lowercase SHA-256 digest of the original bytes in that span. For the example span below, compute the digest from the directory containing the exemption file.

```sh
node -e "const fs = require('node:fs'); const crypto = require('node:crypto'); console.log(crypto.createHash('sha256').update(fs.readFileSync(process.argv[1]).subarray(112, 269)).digest('hex'))" persona/marta.md
```

```json
[
  {
    "file": "persona/marta.md",
    "span": { "start": 112, "end": 269 },
    "text_hash": "<paste the 64-character digest here>",
    "reason": "Verbatim source excerpt"
  }
]
```

A matching exemption is reported as `exempt`. A changed byte range, changed text, missing hash, missing file or file outside the run fails structurally with `EXEMPTION_UNMATCHED`. The output includes a file record for each exemption file target outside the run.

## Known residuals

- Franc chooses among three languages. Unmarked material in a fourth language or a closely related dialect can match, be undetermined, or be assigned to the wrong candidate. Margins measure separation within those three choices.
- Short dialogue, names and mixed-language material can remain undetermined. Chunk boundaries can affect mixed-language results, and a short switch may be missed.
- Historical spelling uses the same detector settings as current prose. A confident call for another language is a mismatch. The 1812 fixtures cover only the samples supplied.
- Links are resolved from the supplied roots. Sharing with roots outside a run is invisible to the checker.
- Artistic and source fidelity require editorial review.
