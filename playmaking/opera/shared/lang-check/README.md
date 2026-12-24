# lang-check: the Playwright's Skill-local language checker

**Status: calibration stage. Detection is advisory.** The structural lint (S1–S4) always gates. Language detection gates only with `--gate-detection`, and its verdicts are statistical: a PASS means the engine agreed with the declared language, not that the writing is good German, Danish or English. **Artistic fidelity is a matter of judgement, not detection.** This code lives in `workshop/lang-check/`. It is not delivered until its Skill home exists after relocation.

Authorized by #215. Supported languages: exactly `en`, `de`, `da`.

## Use

```
npm ci
node lang-check.mjs [--gate-detection] [--registry <file>] <file>...
npm test
```

Stdout carries one JSON document: `{"files":[{path, language, structural, detection, findings:[{code, line, message}]}]}`.

| Exit code | When |
| --- | --- |
| 1 | any structural FAIL, or any detection FAIL with `--gate-detection` |
| 2 | a usage error (including a missing or malformed registry) or an unreadable file; 2 wins over 1 |
| 0 | otherwise |

`--registry` takes a JSON array of `{"subtag","meaning","base","owner"}`. With no registry there are no private-use subtags. Set `LANG_CHECK_TRACE=1` to print each judged segment's engine scores to stderr. Use it for calibration only; stdout does not change.

## Codes

| Code | Kind | Meaning |
| --- | --- | --- |
| `LANG_MISSING` | structural | no front matter, unclosed or unparseable front matter, or no/empty `language:` |
| `LANG_INVALID` | structural | not a well-formed BCP 47 tag; a 3-letter code where a 2-letter one exists (`deu`, `ger`, `eng`, `dan`); an unregistered variant, or a variant without its registered prefix (`en-1901`) |
| `PRIVATE_USE_UNREGISTERED` | structural | an `-x-` subtag that is not in the registry, or whose `base` does not match the tag |
| `LANG_ATTR_INVALID` | structural | an inline `lang` on `span`/`div` that fails S2 or S3 |
| `DETECT_TOO_SHORT` | info | segment under 15 words or under 24 letters |
| `DETECT_UNSUPPORTED` | info | declared or marked language outside en, de and da |
| `DETECT_AMBIGUOUS` | detection | top two candidates within 0.1 |
| `DETECT_MISMATCH` | detection | reliable top language differs from the expected one |
| `NO_JUDGEABLE_PROSE` | detection | no segment reached the engine; the result is UNKNOWN |
| `FILE_UNREADABLE` | extension | the file could not be read (exit 2). Not in the spec; see below |
| `INTERNAL_ERROR` | structural | the checker hit an unexpected exception on this file. The file still gets its JSON record (structural `FAIL`, detection `UNKNOWN`, line `null`, the exception in the message), other files are still checked, and the run exits 1 (2 still wins). The checker never exits without JSON. Not in the spec |

## Engine and calibration

The engine is franc 6.2.0, restricted to `eng`, `deu` and `dan`, with margin 0.1 (inclusive: a gap of exactly 0.1 or less is ambiguous). Tag data comes from the IANA Language Subtag Registry (`language-subtag-registry` 0.4.2, File-Date 2025-08-25) and ISO 639-2 (`iso-639-2` 3.0.2).

Observed margins on the golden fixtures (written for this checker):

- Paragraphs of 40–50 words in modern prose: 0.13–0.23.
- Closest correct calls: an English lead-in paragraph in `historical-span.md` at 0.109, `en-pass.md`'s last paragraph at 0.113, and the Danish div in `quotes-marked.md` at 0.127. Danish is usually the runner-up for English text.
- Historical German (1812) is called `de` at 0.140–0.238. The closest is the opening paragraph of `historical-de-1812.md`.
- A Danish–German mixed sentence gives 0.029, which is ambiguous (`ambiguous.md`).

Expect `DETECT_AMBIGUOUS` on short or mixed segments. That is the intended UNKNOWN, not a defect.

## Decisions taken where the spec was open

- **Private-use subtags** follow BCP 47: each is 1–8 letters or digits (the spec's example is `de-x-khm1812`). A longer subtag, such as `de-x-grimm1812`, is `LANG_INVALID` (`LANG_ATTR_INVALID` inline), and a registry entry with one is a usage error.
- **Variants** must be IANA-registered and follow one of their registered prefixes (`de-1901` and `de-CH-1901` are accepted; `en-1901` is not).
- **When detection runs.** If the file's own tag fails S1–S3, detection does not run, and the result is UNKNOWN with no detection findings. A span whose `lang` is invalid is not judged, and its text is not folded back into the paragraph.
- **What counts as text.** Words are whitespace tokens that contain a letter; letters are Unicode letters. Segments with no letters are ignored.
- **What is never judged:** all pipe tables (they are treated as metadata); headings, both ATX and setext; fenced, indented and inline code; HTML comments; tags and attributes; link and image URLs; autolinks; bare URLs; reference definitions; footnote markers. Link text and image alt text are prose.
- **Segments.** List items and blockquotes are paragraphs. A marked `span`/`div` (only those elements; `lang` on `p` or `q` is not markup for this stage) is one segment across all of its paragraphs. The innermost marked element wins. A segment's line is its paragraph's first text line, or its opening tag's line.
- **No historical-orthography exception (the 1812 guard was removed in referee round 8).** Rounds 1–7 held back a Danish call on a `de` segment that used 1812 spellings. Over three breaker rounds that word list turned real language switches into passes; the last was modern Danish containing *brod* and *Grethel*. In calibration every 1812 paragraph was detected as German, with margins of 0.140–0.238, and no fixture ever triggered the guard. So an 1812 paragraph is judged like any other. The 1812 fixtures (`historical-de-1812.md`, `historical-khm1812.md`, `historical-span.md`) remain as regression tests and must be PASS or UNKNOWN, never FAIL.
  - **Residual.** If the engine reliably detects a historical German paragraph as another language, it gives `DETECT_MISMATCH` and the file FAILs. No such paragraph was seen in calibration.
- **Image alt text** is judged like other inline content. mdast flattens alt text to a string, so a small mdast extension keeps the label's own inline nodes, with their source positions, from the one parse (no re-parse). Inline code in alt text is excluded, as it is everywhere, even beside a link, and HTML there is not markup. All offsets are UTF-16 code units, the parsers' own unit, so astral characters (🎭) do not shift text positions.
- **HTML is tokenized per HTML5 (since breaker round 7).** Every HTML block and inline HTML node goes through `parse5-sax-parser` 8.0.1 on `parse5` 8.1.1 (with `entities` 9.0.0 from parse5, all locked). That tokenizer reports source offsets and applies HTML5's RCDATA/RAWTEXT rules (`textarea`, `title`, `script`, `style`, …). It also handles comments, doctypes, processing instructions, CDATA, multi-line tags and attributes. The checker no longer has its own tag regexes. Text is prose except inside `pre`, the HTML code elements (`code`, `kbd`, `samp`, `var`) and every raw-text element (`textarea`, `title`, `script`, `style`, `xmp`, `iframe`, `noembed`, `noframes`, `noscript`, `plaintext`). Those are excluded up to their closing tag, across blank lines and blocks, and tags inside them are ignored. Raw-text elements never nest. Text after the closing tag, even on the same line (`<pre>…</pre> <p>…`), is processed. `<pre>` ends the paragraph before it. A blockquoted or listed HTML block is read from mdast's value, which has the container markers removed. It is mapped back to source lines through mdast's node offsets, so a `>` in the HTML is never taken for a quote marker.
- **HTML state is document-wide (since referee round 12).** Markdown splits HTML into pieces: blank lines end HTML blocks, and tags sit inside paragraphs. One HTML context runs through all of the pieces and is never reset per block. It holds four things:
  - the tokenizer mode: a raw-text element opened in one piece makes the next piece start in RCDATA or RAWTEXT;
  - the skip state for unjudged elements;
  - the element stack (`span`, `div` and block containers);
  - the paragraph identity.
  Unmarked text belongs to the rendered paragraph it is in. Every block-level tag in HTML and every Markdown block boundary starts a new paragraph, so one `<p>` split by blank lines is one segment, not one per mdast block.
- **Word joins are explicit.** An inline formatting tag (`em`, `b`, `span`, …) and emphasis or link markers join the text on both sides (`un<em>believ</em>ably` is one word). Any other tag is a word break. Whitespace always breaks a join, so `<em>fifteen</em>`, then a line break, then `words` is two words.
- **Entities and escapes are decoded by the parsers.** Paragraph text, link text and alt text are mdast's decoded node values. HTML text and attribute values (including `lang`) are decoded by the HTML5 tokenizer. All named HTML entities are decoded before words are counted, so `&copy;` is not a word.
- **A pinned CommonMark + GFM parser decides every exclusion (since breaker round 4).** Block and inline structure come from `mdast-util-from-markdown` 2.1.0 with `micromark-extension-gfm` 3.0.0 and `mdast-util-gfm` 3.1.0 (micromark 4.0.3, locked in `package-lock.json`). The hand-written parser of rounds 2–3 is gone. The checker maps node types to judgement by source offset: paragraph text, link text and image alt text are prose; headings and GFM tables are read only for `lang` attributes; code, definitions, thematic breaks, autolinks (`<…>` and GFM literal URLs and e-mail addresses), footnote references and comments are never judged. HTML blocks of every kind are tokenized as described above. Bare URLs in other schemes (`ftp://…`) are still blanked.
- **Inline syntax stays inside its block.** Tags are taken from the parser's inline HTML nodes, or from the HTML block they appear in, each tokenized on its own, so nothing (`<a + b`, an unclosed `<!--`) can reach a later paragraph. An unclosed `<span>` ends with its block (a `<div>` may span paragraphs).
- **Registry.** One subtag may be listed for several bases; a tag is valid when any one of them matches.
- Usage errors print to stderr with no JSON.
- **Extension: `FILE_UNREADABLE`.** The spec has no code for a file that cannot be read (missing, a directory, no permission). The checker adds one: the file still gets an entry with structural `FAIL` and `FILE_UNREADABLE`, the other files are still checked, and the run exits 2.
