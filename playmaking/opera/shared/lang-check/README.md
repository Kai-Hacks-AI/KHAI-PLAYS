# OPERA language checker

The shared checker lives in `playmaking/opera/shared/lang-check/` and implements the #215 language check for Plays and Patterns. Structural lint always gates. Detection uses franc 6.2.0 with three candidates, English, German and Danish. A dialect matching `de` does not prove that the passage is standard German.

## Run

From the shared unit, install the locked dependencies with `npm ci --offline` if the local npm cache already contains them. Otherwise, run `npm ci`.

```sh
npm ci --offline
node lang-check.mjs [--json] [--gate-detection] [--root <folder>] [--registry <file>] [--exemptions <file>] <file>...
npm test
```

| Output | Values |
| --- | --- |
| Window verdict | `match`, `mismatch`, `undetermined`, `exempt`. |
| File structure | `PASS` or `FAIL`. |
| File detection | `FAIL` if any window mismatches. Otherwise `UNKNOWN` if any scored window is uncertain, inheritance is unresolved, or there are no accepted windows or exemptions. Otherwise `PASS`. Below-floor and unsupported streams are advisory. |
| Exit `0` | Structure passed. By default, advisory detection `FAIL` and `UNKNOWN` still appear in the report. With `--gate-detection`, detection must pass or be advisory because inheritance is unresolved. |
| Exit `1` | Structural failure or gated detection `FAIL`. |
| Exit `2` | Usage error or unreadable input, which takes precedence over exit `1`. Otherwise, gated `UNKNOWN` exits `2` if no exit `1` applies and inheritance is resolved. |

## Declarations and linked elements

Plays and Patterns require a valid YAML `language:` declaration. The checker follows relative Markdown links and reference links from their bodies for legacy files. Once a file declares any of `owner`, `kind`, `uses`, `lenders`, or `source`, it is checked in new form: the checker follows only repository-relative paths declared in front-matter `uses:` (both whole-file and nested `sections:` under `uses:`), leaving prose-only links unchecked for language inheritance. Pass `--root <folder>` when running outside a Git checkout; otherwise the checker discovers the repository root by looking upward for `.git`. Missing root or a file outside it exits `2` with `USES_UNRESOLVED`; a missing, escaping, or invalid `uses:` path exits `1` with `USES_UNRESOLVED`. Each recognized element type (Persona, Piece, Place, Plot, Pitch, Plan, Position and Process) uses its own declaration when present and inherits from the supplied Play or Pattern otherwise. Linked files are checked once per run. Pass multiple roots in one invocation to check sharing. Under #215, an element reached from roots with distinct full BCP 47 tags must declare its own language. The comparison ignores case and includes region and private-use subtags. For example, `de-CH` and `de-x-khm1812` each conflict with `de`, and `DE` matches `de`.

Standalone elements without a declaration show advisory `LANG_INHERIT_UNRESOLVED`. Their declared section exceptions can still be judged. Matches, short passages and inconclusive calls leave file detection at advisory `UNKNOWN` with exit `0` when structure passes. A confident mismatch makes detection `FAIL` and exits `1` under `--gate-detection`. An empty or invalid file declaration fails structurally.

A skipped local relative `.md` link gets advisory `LINK_NOT_CHECKED` with its line, target and reason, such as a missing target, missing or broken front matter, an unknown type, an HTML `<a href>` link or a Pattern linked from a Play. Links to a Sourcebook (`lore: 1`) get advisory `SOURCEBOOK_NOT_CHECKED` and a reminder to check it in its own run. Detailed output includes `languageSource`, the path that supplied the resolved declaration.

The pinned IANA snapshot (`language-subtag-registry` 0.4.2, File-Date 2025-08-25) validates language, extlang, script, region and variant subtags. Extlangs and variants must satisfy their registered prefixes. Deprecated subtags and grandfathered tags, unregistered extension singletons, and conflicting variants such as `1901` with `1996` are invalid. Tags are case-insensitive. Use the two-letter code where one exists. Private-use subtags have one to eight alphanumeric characters and need a project entry in `--registry`, a JSON array with `subtag`, `meaning`, `base` and `owner`. The prefix before `-x-` must match the registry `base` or extend it with valid subtags. Detection judges only the base language. Valid tags for unsupported languages yield `undetermined`.

Use plain `de` when no edition distinction is needed. Use a tag such as `de-x-khm1812` only with a matching registry entry and edition warrant. Reserve `de-1901` and `de-1996` for their respective orthographic rules. Use `de` or an edition tag for verbatim 1812 spelling.

## Clean Markdown and language exceptions

Use YAML for language declarations and clean Markdown for the body. Raw HTML, including comments and tags in link or image text, fails with `BODY_HTML`. Markdown code, escaped tags and URL autolinks can contain literal angle brackets.

A Play or Pattern may declare alternative titles as a non-empty `titles:` map. Each key is a valid BCP 47 tag distinct from the file's own language. Each value is an actual title in that language, written as a non-empty YAML string that differs from the billed title. Include existing alternatives and omit placeholders. Invalid maps or entries fail with `TITLES_INVALID`. Titles are validated as metadata and excluded from detection.

Use `sections:` for whole sections in a different language. Each key must exactly match a top-level level-two architecture heading present in the body. The override applies through subsections until the next level-one or level-two heading. Omit the map if there are no exceptions. An empty map, a `Name` key, an invalid tag, an unknown or absent heading, or a tag matching the resolved file tag fails with `SECTIONS_INVALID`. The billed title uses the file language. Tag comparisons ignore case and compare the full tag. Linked elements inherit the file language by the existing link rules. Each file supplies its own `sections:` map.

List a section only when its language really differs. For this decision, treat a longer form of the file's own language, such as `de-DE` in a `de` file, as the same language. A `sections:` entry covers every section with that heading.

~~~markdown
---
type: play
language: de
titles:
  en: The Last Light
sections:
  Arc: da
---

## Name

Das letzte Licht

## Arc

Hun l?fter lampen, f?r d?ren lukkes.

## Estate

This work is original to this example.
~~~

Leave short foreign sayings and loanwords unmarked. Put a longer passage in a section or a file with its own declaration. Outside `## Name`, a paragraph or list item that starts with an inline marker such as `(de)` or `(de-CH)` fails with `BODY_INLINE_TAG`. The rule recognizes the lowercase language codes `en`, `de`, and `da` in valid BCP 47 forms, including region, script, variant, and private-use subtags.

## Name and Estate structure

In a Play or Pattern's `## Name` section, put the billed title in a single paragraph on one line. A section without a billed-title paragraph fails with `NAME_TITLE_MISSING`. A second line or additional blocks such as lists or paragraphs fail with `NAME_TITLE_EXTRA`. Language markers such as `(en-US)` at the start, `(en: The Pot)`, and `[en] The Pot` fail with `NAME_TITLE_TAGGED`. The same supported tags apply here.

On a new-form Play or Pattern, declare `source:` in YAML front matter: either `source: original` or a repository-relative `<sourcebook path>#origin`. Do not add a bare `Source:` line to the body; if both are present and disagree, `lang-check` fails with `ESTATE_SOURCE_UNDECLARED`.

For an adaptation, point `source:` to `#origin` in a local Markdown Sourcebook. Declare the Sourcebook's own prose language with `language:` in its front matter alongside `lore: 1` (a missing declaration fails with `LANG_MISSING` when the Sourcebook is checked directly), and list each consulted source under front-matter `sources:` with `section` (matching a heading anchor under `## Origin`), optional literal `id`, one specific BCP 47 `language` tag (`und`, `zxx`, `mul`, and `mis` are refused), and a quoted `edition` string containing a four-digit year or `undated`. Quote year-only strings such as `"1843"`. Do not add legacy `Language:` / `Edition:` (or German `Sprache:` / `Ausgabe:`, Danish `Sprog:` / `Udgave:`) lines alongside `sources:`; disagreeing legacy Origin lines fail with `ESTATE_SOURCE_UNDECLARED`. An invalid `source:` or `sources:` declaration or unresolved Sourcebook fails with `ESTATE_SOURCE_UNDECLARED`. Existing legacy files without new-form front-matter fields continue to be checked against their body `Source:` and `Language:` / `Edition:` lines until revised.


## Windows and reports

The checker strips YAML front matter and Markdown headings before detection. It starts a separate word stream at the start and end of each section covered by `sections:`. Paragraphs, short dialogue lines, lists, blockquotes and table cells contribute in source order. Table header cells contribute too. Code, URLs, and (for legacy files) the fixed Estate `Source:` line, the fixed Uses prefix and link, the Lender declaration's name and revision, and fixed Origin `Language:` / `Edition:` lines are excluded. In new-form files those declarations live in YAML front matter, which is already stripped before detection, so the entire Markdown body is checked as authored prose. Authored prose after fixed dependency declarations contributes to the stream.

The calibration constants `WINDOW_WORDS` and `WINDOW_STEP_WORDS` set the window to 20 words and the step to 5. A stream of 15 to 20 words is scored once. Streams below 15 words are reported as too short. Longer streams use full windows at regular steps. If the last regular window ends before the stream does, one extra window covers the final 20 words so that every word is covered. Below about 12 words language detection is unreliable. A future calibration may use 25 words if false mismatches matter more than catching short switches.

A window is accepted whenever the declared base language ranks first, at any margin. When another language ranks first, a lead over the runner-up greater than 0.1 is a mismatch. A lead of 0.1 or less is uncertain. A mismatch determines file detection even if other windows are uncertain. Detection stays advisory unless `--gate-detection` is set.

Every flagged window reports the declared and detected language, margin and source span. Overlapping windows of the same verdict in the same stream merge into a single finding. The merged finding carries the strongest member's score, and its `windows` list retains the span, detected language and margin of each member. `--json` emits the `result@1` envelope with files sorted by path and findings by byte span, including accepted windows and exemptions.

Stdout is JSON in both modes. Structural failure codes are `LANG_MISSING`, `LANG_INVALID`, `PRIVATE_USE_UNREGISTERED`, `LANG_INHERIT_CONFLICT`, `BODY_HTML`, `BODY_INLINE_TAG`, `TITLES_INVALID`, `SECTIONS_INVALID`, `NAME_TITLE_MISSING`, `NAME_TITLE_EXTRA`, `NAME_TITLE_TAGGED`, `ESTATE_SOURCE_UNDECLARED`, `USES_UNRESOLVED` and `EXEMPTION_UNMATCHED`. File read errors use `FILE_UNREADABLE` and unexpected checker errors use `INTERNAL_ERROR`. If file collection fails unexpectedly, the report includes an `INTERNAL_ERROR` record for each supplied file.

Spans are zero-based, half-open UTF-8 byte ranges `{start, end}` in the original file, including any BOM and CRLF line endings. Each window begins at its first word and ends immediately after its last word. Spans may include Markdown markup and other skipped text within a stream. The start or end of a declared section splits spans. Unavailable fields are null. Set `LANG_CHECK_TRACE=1` for per-window scores on stderr.

Reserve `--exemptions` for reviewed false positives. For a foreign or historical excerpt that needs a distinct tag, use a section or file declaration. The JSON array uses paths relative to the exemption file unless absolute. Copy a window or merged finding span from `--json`, record the reason and set `text_hash` to the lowercase SHA-256 digest of the original span bytes. A verified word span exempts windows wholly within it in that stream. Run the example from the directory containing the exemption file.

```sh
node -e "const fs = require('node:fs'); const crypto = require('node:crypto'); console.log(crypto.createHash('sha256').update(fs.readFileSync(process.argv[1]).subarray(112, 269)).digest('hex'))" persona/marta.md
```

```json
[
  {
    "file": "persona/marta.md",
    "span": { "start": 112, "end": 269 },
    "text_hash": "<paste the 64-character digest here>",
    "reason": "Reviewed false positive in German dialogue with several names"
  }
]
```

A matching exemption is reported as `exempt`. A changed byte range, changed text, missing hash, missing file or file outside the run fails structurally with `EXEMPTION_UNMATCHED`. The output includes a file record for each exemption file target outside the run.

### Tests updated for round 24

- Titles and section tests now check YAML exclusion, the standalone section's windows and their source positions.
- Golden fixtures updated for window scoring are `en-pass.md`, `unmarked-switch.md`, `short-only.md`, `no-prose.md`, `unsupported-section.md`, `ambiguous.md` and `ambiguous-old.md`. The gated UNKNOWN test uses `en-pass.md`. The end-anchored window in `ambiguous-old.md` flags a mismatch.
- Detection tests now cover table headers and cells, list and quote switches, short dialogue across paragraphs, and the 15-word floor.
- Breaker expectations updated for window start lines and verdicts are rounds 1 (cases 2 and 8), 2 (cases 1, 3 and 4 and the list and quote control), 3 (case 1 and its controls, case 2 control and case 3), 4 (case 1), 5 (case 2), 6 (case 1, case 3 controls and case 4) and 7 (case 2 control).
- CLI report tests replace paragraph aggregation, undetermined parts and the 30-word split boundary with merged UTF-8 window spans, uncertainty precedence, low-margin top-guess acceptance and five-word stepping. Exemption, table and fixed dependency label tests use the new window spans.

## Known residuals

- Short dialogue, names and mixed-language material can remain undetermined. Window alignment can affect whether the checker catches a short switch.
- Historical spelling uses the same detector settings as current prose. The 1812 fixtures cover only the samples supplied.
- Detection never establishes source or translation fidelity, Persona competence (Language Engine) or cultural belonging. Artistic and fidelity decisions require editorial review.

## Round 23 removed tests

- `Scene Shop Name probe with English language span`
- `Name accepts tagged alternatives containing commas, connecting words and years`
- `Name requires a parenthesized tag or full span coverage for every alternative title`
- `inline lang is checked with its line, on span and div`
- `lang attribute in single quotes, unquoted, upper case`
- `HTML comments are not judged`
- `a marked span is removed from its paragraph and judged on its own`
- `a div spanning several paragraphs is one marked segment`
- `nested spans: the innermost lang wins`
- `case 1: an unclosed <span> does not swallow later paragraphs`
- `case 4: a fence marker inside an HTML comment does not open a fence`
- `case 4: consecutive <p> lines are separate segments with their own lines`
- `case 1: a span tag split across blockquote lines is a lang span; the German text is de`
- `case 3: a bare URL in an HTML block is never judged`
- `case 2: a <pre> nested in a <div> HTML block is never judged`
- `case 2 controls: nested script, style, textarea, attributes, unclosed; text around them is still prose`
- `case 1: a multi-line <div> tag in a blockquote keeps its ">"; its lang is read`
- `case 1 control: the same div nested two quotes deep, with German inside, passes`
- `case 3: markup and prose after </pre> on the same line are processed`
- `case 3 controls: after </script> text is prose; inside <pre> it is not`
- `case 4: "<!--" inside <textarea> (RCDATA) does not start a comment`
- `case 4 controls: "<!--" in <style> (RAWTEXT) is not a comment; a real comment is still excluded`
- `case 5 controls: entities in an HTML block and in a lang attribute are decoded too`
- `case 1: HTML <code> is code and is never judged`
- `case 1 controls: <kbd>, <samp>, <var> and inline <code> are excluded; prose around them is judged`
- `case 4: a span split over HTML blocks of one element still marks its text`
- `case 4 controls: a span ends with its containing element, and with its Markdown paragraph`
- `case 2: an unjudged element stays open across a blank line`
- `case 2 controls: skip persists from a paragraph into an HTML block, and prose after the close is judged`
- `case 1: a raw-text element resumes its tokenizer mode across blank-line HTML blocks and never nests`
- `case 1 controls: script, style, title and xmp do not nest; inline <textarea> in a paragraph does not either`
- `case 2: whitespace after a joining tag breaks the join`
- `case 2 controls: a join holds only across the tag; any whitespace on either side breaks it`
- `case 3: one <p> split across blank-line HTML blocks is one segment`
- `case 3 controls: block-level tags and Markdown blocks still end the paragraph`
- `case 1: an inline <ins><blockquote> is on the stack, so its HTML-block </blockquote> does not unwind <div lang>`
- `case 2: unmarked English after the inner </blockquote></ins> is still inside <div lang="de">`
- `controls: inline and HTML-block tags update the stack the same way`
- `controls: a stray end tag is ignored and never unwinds past other elements`
- `case 1: a mid-line </p><p> splits the Markdown paragraph into two 8-word segments`
- `case 2: a newline inside an intraword <a …> is a join, so 14 words`
- `case 3: an intraword comment is a join, so 14 words`
- `controls rule 1: every block-level tag splits, inline or in a block; a joining tag does not`
- `unclosed, stray and misnested span or div tags fail structurally`
- `case 2: a one-line HTML comment interrupts the paragraph, so "---" is a thematic break`
