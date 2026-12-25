# OPERA language checker

The shared checker lives in `playmaking/opera/shared/lang-check/` and implements the #215 language check for Plays and Patterns. Structural lint always gates. Detection uses franc 6.2.0 with three candidates, English, German and Danish. A dialect matching `de` does not prove that the passage is standard German.

## Run

From the shared unit, install the locked dependencies with `npm ci --offline` if the local npm cache already contains them. Otherwise, run `npm ci`.

```sh
npm ci --offline
node lang-check.mjs [--json] [--gate-detection] [--registry <file>] [--exemptions <file>] <file>...
npm test
```

| Output | Values |
| --- | --- |
| Passage verdict | `match`, `mismatch`, `undetermined`, `exempt`. |
| File structure | `PASS` or `FAIL`. |
| File detection | `FAIL` if any part mismatches. Otherwise `UNKNOWN` if inheritance is unresolved, if any undetermined part meets both floors, or if no passage matches and no part is exempt. Otherwise `PASS`. Short passages stay visible. |
| Exit `0` | Structure passed. By default, advisory detection `FAIL` and `UNKNOWN` still appear in the report. With `--gate-detection`, detection must pass or be advisory because inheritance is unresolved. |
| Exit `1` | Structural failure or gated detection `FAIL`. |
| Exit `2` | Usage error or unreadable input, which takes precedence over exit `1`. Otherwise, gated `UNKNOWN` exits `2` if no exit `1` applies and inheritance is resolved. |

## Declarations and linked elements

Plays and Patterns require a valid YAML `language:` declaration. The checker follows relative Markdown links and reference links from their bodies, including through linked elements. Each recognized element type (Persona, Piece, Place, Plot, Pitch, Plan, Position and Process) uses its own declaration when present and inherits from the supplied Play or Pattern otherwise. Linked files are checked once per run. Pass multiple roots in one invocation to check sharing. Under #215, an element reached from roots with distinct full BCP 47 tags must declare its own language. The comparison ignores case and includes region and private-use subtags. For example, `de-CH` and `de-x-khm1812` each conflict with `de`, and `DE` matches `de`.

Standalone elements without a declaration show advisory `LANG_INHERIT_UNRESOLVED`. Their declared section exceptions can still be judged. Matches, short passages and inconclusive calls leave file detection at advisory `UNKNOWN` with exit `0` when structure passes. A confident mismatch makes detection `FAIL` and exits `1` under `--gate-detection`. An empty or invalid file declaration fails structurally.

A skipped local relative `.md` link gets advisory `LINK_NOT_CHECKED` with its line, target and reason, such as a missing target, missing or broken front matter, an unknown type, an HTML `<a href>` link or a Pattern linked from a Play. Links to a Sourcebook (`lore: 1`) get advisory `SOURCEBOOK_NOT_CHECKED` and a reminder to check it in its own run. Detailed output includes `languageSource`, the path that supplied the resolved declaration.

The pinned IANA snapshot (`language-subtag-registry` 0.4.2, File-Date 2025-08-25) validates language, extlang, script, region and variant subtags. Extlangs and variants must satisfy their registered prefixes. Deprecated subtags and grandfathered tags, unregistered extension singletons, and conflicting variants such as `1901` with `1996` are invalid. Tags are case-insensitive. Use the two-letter code where one exists. Private-use subtags have one to eight alphanumeric characters and need a project entry in `--registry`, a JSON array with `subtag`, `meaning`, `base` and `owner`. The prefix before `-x-` must match the registry `base` or extend it with valid subtags. Detection judges only the base language. Valid tags for unsupported languages yield `undetermined`.

Use plain `de` when no edition distinction is needed. Use a tag such as `de-x-khm1812` only with a matching registry entry and edition warrant. Reserve `de-1901` and `de-1996` for their respective orthographic rules. Use `de` or an edition tag for verbatim 1812 spelling.

## Clean Markdown and language exceptions

Use YAML for language declarations and clean Markdown for the body. Raw HTML, including comments and tags used for formatting, fails with `BODY_HTML`. Markdown code, escaped tags and URL autolinks can contain literal angle brackets.

A Play or Pattern may declare alternative titles as a `titles:` map. Each key is a valid BCP 47 tag distinct from the file's own language. Each value is an actual title in that language, written as a non-empty YAML string. Include existing alternatives and omit placeholders. Invalid entries fail with `TITLES_INVALID`. The detector treats each title as one passage with the normal floors.

Use `sections:` for whole sections in a different language. Each key must exactly match a top-level level-two architecture heading present in the body. The override applies through subsections until the next level-one or level-two heading. Omit the map if there are no exceptions. An empty map, invalid tag, unknown or absent heading, or tag matching the resolved file tag fails with `SECTIONS_INVALID`. Tag comparisons ignore case and compare the full tag. Linked elements inherit the file language by the existing link rules. Each file supplies its own `sections:` map.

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

Source: original work
~~~

Leave short foreign sayings and loanwords unmarked. Put a longer passage in a section or a file with its own declaration.

## Name and Estate structure

In a Play or Pattern's `## Name` section, put the billed title in a single paragraph. A section without a billed-title paragraph fails with `NAME_TITLE_MISSING`. Additional blocks such as lists or paragraphs fail with `NAME_TITLE_EXTRA`. A leading parenthesized language marker fails with `NAME_TITLE_TAGGED`.

Estate requires exactly one fixed `Source:` line. The checker ignores trailing punctuation after the declaration. For an original work, use this declaration.

~~~markdown
## Estate

Source: original work
~~~

For an adaptation, link to `#origin` in a local Markdown Sourcebook. The Sourcebook declares `lore: 1` in its front matter. Its level-two Origin section may describe several sources. Give each source exactly one language field and one edition field, and finish each pair before starting the next. All three languages use the fixed `Source:` label.

| | Estate in the Play or Pattern | Fields under `## Origin` in the Sourcebook |
| --- | --- | --- |
| German | `Source: [The Last Light](the-last-light.md#origin)` | `Sprache: en; Ausgabe: London, 1812.` |
| English | `Source: [Nachtstücke](nachtstuecke.md#origin)` | `Language: de; Edition: Berlin, 1817.` |
| Danish | `Source: [Nachtstücke](nachtstuecke.md#origin)` | `Sprog: de; Udgave: Göttingen, 1857.` |

Origin can put each pair on one line or split its fields across lines or list items. Use angle brackets around a link destination that contains spaces. Each edition must contain a four-digit year or the word `undated`. The match ignores case and allows surrounding punctuation and edition text, as in `Ausgabe: Undated, Göttingen.`. Titles, sections and source language tags use the same IANA and private-use registry checks. Source languages also exclude `und`, `zxx`, `mul` and `mis`. An invalid declaration or unresolved Sourcebook fails with `ESTATE_SOURCE_UNDECLARED`.


## Passages and reports

The checker considers paragraphs, list and blockquote prose, authored table cells and alternative titles. The same detection floor applies to cells in every column. It skips headings, table headers, link-only labels below the word floor, code, YAML outside `titles:` and URLs. It skips a Uses declaration's fixed prefix and link and a Lender declaration's name and revision. Authored prose following those declarations is checked.

The detector judges non-exempt prose in a supported language when it contains at least 15 words with letters and 24 Unicode letters. Paragraphs split from 30 words into balanced parts of about 20 words. A confident call requires a margin greater than 0.1 between the top two candidates. A mismatch determines the passage verdict, followed in precedence by an undetermined part (even below the floor), a match, or an exemption. An exempt part counts as neither a match nor a mismatch. A passage with only exempt and matching parts matches if at least one part matches. A wholly exempt passage is `exempt`.

Stdout is JSON in both modes. The default gives per-file diagnostics with codes and lines. Structural failure codes are `LANG_MISSING`, `LANG_INVALID`, `PRIVATE_USE_UNREGISTERED`, `LANG_INHERIT_CONFLICT`, `BODY_HTML`, `TITLES_INVALID`, `SECTIONS_INVALID`, `NAME_TITLE_MISSING`, `NAME_TITLE_EXTRA`, `NAME_TITLE_TAGGED`, `ESTATE_SOURCE_UNDECLARED` and `EXEMPTION_UNMATCHED`. File read errors use `FILE_UNREADABLE` and unexpected checker errors use `INTERNAL_ERROR`. If file collection fails unexpectedly, the report includes an `INTERNAL_ERROR` record for each supplied file.

A sample finding from `fixtures/unmarked-switch.md` is `{"code":"DETECT_MISMATCH","line":10,"message":"paragraph: expected en, detected de (scores de 1.000, da 0.700, en 0.644; margin 0.300)"}`.

`--json` emits the `result@1` envelope with files sorted by path and findings by byte span. A passage finding includes `file`, `section`, `span`, `declared`, `detected`, `margin` and `verdict`. Split findings include `parts` in source order. The part that determines the verdict supplies the aggregate language and margin. Undetermined passages and parts include `declared_top`, which is true if the declared base language ranked first and false otherwise.

Spans are zero-based, half-open UTF-8 byte ranges `{start, end}` in the original file, including any BOM and CRLF line endings. A span can include Markdown markup between words. An alternative title span covers its YAML scalar, including quote delimiters when present. Unavailable report fields are null. Set `LANG_CHECK_TRACE=1` for aggregate detector diagnostics on stderr.

Reserve `--exemptions` for reviewed false positives. For a foreign or historical excerpt that needs a distinct tag, use a section or file declaration. The JSON array uses paths relative to the exemption file unless absolute. Copy the exact passage or part span from `--json`, record the reason and set `text_hash` to the lowercase SHA-256 digest of the original span bytes. Run the example from the directory containing the exemption file.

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

## Known residuals

- Short dialogue, names and mixed-language material can remain undetermined. Chunk boundaries can affect results, and a short switch may be missed.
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
