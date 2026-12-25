---
language: en
---

# German readiness evaluation study

This folder is a readiness fixture for #215, the language contract. It is **not a creative commission**. It is a small, newly written test Play in German, *Der Topf am Tisch*, with just enough linked material to exercise the German path end to end: declaration, inheritance through links, a per-file override, a foreign section declared in front matter, alternative titles in front matter, long-paragraph detection, `UNKNOWN` handling and the LORE Sourcebook. It uses only the stop-word motif of the Grimm tale *Der süße Brei* (KHM 103, 1857). No source passage is quoted.

Treat it as modest test material. It is no proof of German authoring quality, of any Persona's language ability or of cultural belonging.

## Contents

| Path | Role |
| --- | --- |
| [`play.md`](play.md) | Positive Play, `language: de`, with `titles: {en: The Pot on the Table}`; the linked walk starts here |
| [`plot/stop-signal.md`](plot/stop-signal.md) | Plot with no `language:`; inherits `de` from the Play; `sections: {Stage: da}` declares its Danish Stage |
| [`persona/liv.md`](persona/liv.md) | Persona with explicit `language: da`, which overrides the Play |
| [`sourcebook.md`](sourcebook.md) | LORE Sourcebook: Origin, the `stop-word` claim and the `test-stop` encoding |
| [`productions/performance/language-line.md`](productions/performance/language-line.md) | HACKS System excerpt, checked on its own (not a full Promptbook) |
| [`negative/`](negative/) | Five isolated negative samples, linked by no positive file |
| [`expected-results.md`](expected-results.md) | Expected structural and detection results and exit codes per file |

## Running the checks

No checker run is recorded here. When the authorized Playwright (P), Dramaturg LORE (G) and language-check (L) wiring is available:

1. **Positive linked walk.** Check `play.md` with link resolution. Do not scan the directory. The Plot must resolve to `de` and Liv must stay `da`. Checked alone, the Plot must report the advisory `LANG_INHERIT_UNRESOLVED`, not a failure.
2. **HACKS excerpt.** Check `productions/performance/language-line.md` separately.
3. **Negatives.** Check each file in `negative/` in its own invocation and assert its expected result. An expected negative failure must never fail the positive study.
4. **Two modes for each invocation:** advisory (the default; exit 0 with the status shown) and `--gate-detection` (`UNKNOWN` exits 2). Structural failures exit 1 in both modes.
5. **LORE index.** Build it with an explicit evaluation scope, because default LORE scanning skips evaluation holdings.
6. Compare the observed statuses, byte offsets and margins with [`expected-results.md`](expected-results.md). Record every mismatch or `UNKNOWN`, and hand the results to the Impresario.

## Reading results

- Bodies are clean Markdown. Language metadata lives only in front matter: `language:`, `titles` and `sections`. Any HTML element in a body is the structural failure `BODY_HTML`.
- Short foreign words stay unmarked; the 15-word floor ignores them.

- Long paragraphs are judged in parts of about 20 words. Any confident mismatching part makes the paragraph a mismatch.
- A file with any undetermined passage above the floor is `UNKNOWN`, never a silent `PASS`.
- A `de` match does not prove standard German. A dialect declared as `de` is accepted, and detection cannot tell it apart.
- Private-use tags follow the corrected contract: `de-x-khm1812` for verbatim 1812 KHM text. `de-1901` and `de-1996` are only for those orthographies. This study uses neither: its short historical-style sample is newly written and declared plain `de`.
- Detection stays advisory until it is calibrated. Scripts surface candidates and the Company decides.
