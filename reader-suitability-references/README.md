# The reader test names its passages instead of storing them

Item 1556 (b), for the Impresario. **Nine files leave the current tree. In their place stand nine twins that say the same without the passages by others.** The Owner [approved this](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158710567). Every pull request here still needs a review of its own.

**It comes after [part (a)](../literary-sources),** because its patch builds on the patch there.

| | Branch into | What |
|---|---|---|
| 1 | `rigging/reader-suitability-files` into `repertoire` | [the patch](patches/1-nine-files-may-leave.patch), after step 3 of part (a) |
| 2 | `commission/reader-suitability-references` into `repertoire` | [the registration](ready/reader-suitability-references.record.json) |
| 3 | a Casting into `rehearsal/opera/reader-suitability-references` | [the twins, their README and the script](study), under `playmaking/opera/evaluation/reader-suitability/`. It removes nothing |
| 4 | a second Casting | deletes `items`, `origin` and `key` in `da`, `de` and `en`, and nothing else |
| 5 | Closing with [the spent record](ready/reader-suitability-references.record-spent.json), then Opening | |

Steps 2 and 3 can also go before the patch. Then a Sync brings the patch in before step 4.

## What the patch allows

**Nine paths, each with the exact blob that may go, and only as a deletion.** The delivery check still refuses to change one of them, to remove a listed path with other bytes, and to remove any other record of the test. A Sync may keep a removal that a Casting made, and can't make one itself.

**It touches a protection, so the Owner should see that sentence in the pull request.**

## Before step 4

The passages have to be looked for on their pages once, from a machine that can open them:

```
node playmaking/opera/evaluation/reader-suitability/tools/originals.mjs compare
```

It names what it doesn't find by number only. Some of these sites build their pages in the browser, so a passage that isn't found is looked up by hand. It is no proof that the source is wrong.

## How it was made

**By script, and without our reading a text or the key.** We looked at the names of the fields, at counts and at lengths. A second script searched the twins for each of the 198 passages and unchanged versions, and found none, not even a piece of 150 characters.

**What stays readable:** the scenes written for this test, and the few words that show where a text was changed.
