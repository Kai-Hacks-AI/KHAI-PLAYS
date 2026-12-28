---
title: "Passages by others in the reader test"
language: en
---

# Passages by others in the reader test

Of the 64 texts in each language, 46 were copied from statutes, official notices and other published pages. They are named here by their source and hash and aren't stored in the current tree. The 18 scenes per language that were written for this test stay readable.

Nine files stood in the folder above, `items`, `origin` and `key` in Danish, German and English. **Each has a twin here with the same name and the same content, except for the passages.** Where a passage stood, there is now its SHA-256 and its length. Title, page, place on the page, rights and the day it was consulted are unchanged in `origin`. Three Low German passages come from Wikipedia under CC BY-SA, and their attribution stands there too.

**These files show which texts were changed for the test, and how.** Nobody who is still to be tested as a reader should open them.

## Bringing the files back

Run this from the root of the repository:

```
node playmaking/opera/evaluation/reader-suitability/tools/originals.mjs check
node playmaking/opera/evaluation/reader-suitability/tools/originals.mjs get playmaking/opera/evaluation/reader-suitability
node playmaking/opera/evaluation/reader-suitability/tools/score-record.mjs playmaking/opera/evaluation/reader-suitability --check
```

- **`check`** shows that the nine exact files can be had, and that each twin says the same as its file without the passages.
- **`get`** writes the nine files back to the place where the test expects them. Delete them afterwards and don't commit them.
- **The last line** checks the whole record of the test and its scores again. It needs the nine files.
- **`originals.mjs compare`** looks for each passage on the page that it came from. Where a text was changed for the test, it looks for the unchanged passage. It names a text by its number only.

**The exact bytes come from this repository's own history,** as listed in [originals.json](originals.json). In a shallow clone the script fetches that commit. The hashes are the ones that [hashes.json](../hashes.json) and [the protocol](../protocol.md) have named since the test.
