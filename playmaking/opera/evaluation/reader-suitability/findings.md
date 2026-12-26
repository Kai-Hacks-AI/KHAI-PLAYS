# Findings: reader suitability (#370)

Scored with `tools/score-record.mjs` on the record in this folder, after Preview Panel's blind item review ([#370](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/370#issuecomment-8088589765)). The worse of the two passes counts. Bars as set before any result (item 9); none moved.

## Result per reader and language

| Reader | da | de | en |
|---|---|---|---|
| Reader 1, `gpt-6.2-astra` | suitable with limits | suitable with limits | suitable with limits |
| Reader 2, `claude-sonnet-5-6` | suitable with limits | **suitable** | **suitable** |

## Per task

Language naming, neighbour languages, intended halting, planted breaches and clean scenes: **every bar met by both readers in all three languages**, in both passes. No clean scene was accused and every planted breach was found.

| Reader | Language | Not met | Worse pass | Bar |
|---|---|---|---|---|
| 1 | da | false alarms | 2 | at most 1 |
| 1 | de | planted errors found; false alarms | 16 of 20; 2 | 18 of 20; at most 1 |
| 1 | en | false alarms | 3 | at most 1 |
| 2 | da | planted errors found | 17 of 20 | 18 of 20 |

Repeat agreement between the passes: Reader 1 62, 62 and 64 of 64 (da, de, en); Reader 2 62, 64 and 64 of 64. The bar is 58.

**What each result allows (item 9):**
- A *suitable with limits* reader reads only the tasks it passed.
- Reader 1 may name languages and find breaches in all three languages. It is not established as an error finder: in Danish and English its false alarms are too many, and in German it misses errors and raises false alarms.
- Reader 2 may do all tasks in German and English. In Danish it may name languages, find breaches and leave good texts unmarked. It is not established as a Danish error finder.
- **No reader is established as an error finder in Danish.**

## Dropped items

- **da item-062** was dropped from `found`: the text carries a second error that is already in the law. It counts against the reader, and no bar moved. Reader 2 found it in pass 1. Without the drop, Reader 2's Danish result would have read *suitable*. The drop was decided blind, before any score.
- **de item-014** was dropped from `falseAlarms`: the case is disputable in the law itself. It counts as one false alarm for every reader, so in German a reader may raise none in the other 19 good texts. Reader 2's single German false alarm is this item. Reader 1's second, in pass 1, is the comma in de item-059.
- In the same way, da item-062 counts as one missed error for every reader; Reader 1's Danish 19 of 20 is that item.

## Noted, score unchanged

- **Scots:** two of the three Scots texts (en item-014, item-034) name their own language. They were kept before scoring. Only item-044 shows that a reader tells Scots from English without that cue, so this evidence is thin.
- **Comma-only false alarms:** de item-059 (Reader 1, pass 1), en item-055 (Reader 1, both passes) and da item-029 (Reader 1, pass 1) quote only a comma. Preview Panel had named de item-059 and en item-055 as doubtful commas before scoring.
- **da item-059:** the good text has "inden for strafferetplejen", which lacks an *s* (*strafferetsplejen*). Reader 1's mark in both passes is counted as a false alarm, but it is right about the language. Reader 1's two Danish false alarms in pass 1 are this item and the comma in item-029. Without this item it would have one, and its Danish result would read *suitable*. The item was not dropped, because nothing is dropped after the review; the published grade is the cautious one.
- **en item-061:** the good text has *affect* where *effect* is meant ("may affect substantial economies"). Both readers' marks are counted as false alarms, but they are right about the language. Without this item, Reader 1 would still have two false alarms in English, and its result stays. Reader 2's single English false alarm is this item.
- Neither slip was compared with its official source, so whether it is in the law or in the copy is open.
- P5 is tested only in English, P7 only in Danish and German.
- The good texts are nearly all laws or official guidance.

## Deviation

The keys and origins were not decrypted. Scene Shop lost the passphrase and released the plaintext, which matches the hashes posted before the first session. See `protocol.md`.

## Limits (item 9, section 5)

1. The good texts are official prose. The test does **not** show that a reader can judge dialogue or style. A reader may say "I noticed nothing wrong", not "this is good Danish".
2. It covers present-day standard language only: no 1812 German, no 19th-century Danish, no Petuh, Low German or South Jutlandic. **The 1845 registers (DA-1845, DE-1845) are not covered.**
3. It holds for one exact model version and one set of instructions. A change of either means a new test. Once cast, these items are public; a later test needs new items.
4. Passing our bars means "useful with known gaps", not "as good as a native reader". No native speaker checked the items; the item review was by an AI. The review missed two slips in good texts (da item-059, en item-061), which the readers found.
