# How every passage is accounted for before the nine files leave

Item 1600. The deletion (step 4 in [the plan](README.md)) stays held until the Owner agrees to this page and the result is there.

**After the second run, 82 of 138 passages are there whole, and five more to 99 %. The other 51 stand on 17 pages: 16 have to be saved by hand, and one needs a second look.** Nobody reads a passage or a key, and no session sees one.

## Where it stands

[Tech Table's second run](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8162151213), with the repaired script:

| Passages | Result | What it means |
|---:|---|---|
| **82** | the whole passage stands on its page | **A,** accounted for. It was 47 on the first run |
| **5** | 99 % of it does: da-04 item-059, da-06 item-013, da-07 item-036, da-11 item-046 and item-055 | **B,** if the Owner agrees to the rule below and the reason is written down in one word |
| **1** | 76 %: en-13 item-034 | open. The source is one numbered part of a longer publication, so the passage may run into the next part |
| **8** | 0 %: da-09 (six), da-12 (one), da-13 (one) | open. These three pages of `retsinformation.dk` are built in the browser, so the script saw an empty frame. **0 % here says nothing about the source** |
| **42** | the page didn't open: 40 passages on 12 pages of `gesetze-im-internet.de`, two on da-08 | open. The first site didn't answer in time, the second refused the script (403) |

English is done except for one passage, Danish except for ten and the five short reasons. German is almost wholly open, 40 of 46, and hangs on one site.

## The steps that are left

1. **Save 16 pages.** They are de-01, de-02, de-03, de-05, de-06, de-07, de-08, de-11, de-12, de-13, de-14 and de-16, then da-08, da-09, da-12 and da-13. Open each address from the [run](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8162151213) in a normal browser and save the page under its name, such as `da-09`, in one local folder. For the three pages of `retsinformation.dk`, save the PDF that the page offers if there is one, because the script reads those well. The folder is never committed. This takes a connection that reaches the sites, so it is Tech Table's if a browser gets through there, and otherwise the operator's.
2. **Run `originals.mjs compare <folder>`.** It looks for the 50 passages in the saved pages and prints counts, numbers and percentages.
3. **For en-13, save the part before and the part after** and join them with it in one file, `en-13`. If the passage is whole then, it is B with the reason *page break*, and the record names both parts.
4. **Write one word for each of the five at 99 %.** Compare the share again after the signs of the PDF, such as a page number or a hyphen, are looked at by script. The passage itself isn't printed.
5. **Write down the gaps** in the table below. It is part of the pull request that deletes the files, as the Owner [asked](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161348101).

## What counts as accounted for

| | Result | Counts? |
|---|---|---|
| **A** | the whole passage stands on its page, letter by letter without signs and spaces | yes |
| **B** | at least 90 % of it does | yes, with the reason in one word: a page break, a heading in between, or a new version |
| **C** | less than 90 %, and the page has demonstrably changed or gone since the day it was consulted | yes, if an older version of the same page has it. Otherwise it is listed as *page not confirmed* |
| **D** | less than 90 %, and the page seems never to have had it | **no.** The source record is wrong. It is corrected in the twins first |

**The deletion may go ahead when no passage is in D and every one in C is listed by its number.** We propose that C doesn't stop it. The exact text stays in the Git history under its hash and `originals.mjs get` brings it back, so nothing is lost by the deletion. The page only shows where the text came from.

## The record of the gaps

It names every passage that isn't A, by its number. Today it would read:

| Page | Passages | State |
|---|---|---|
| da-04, da-06, da-07, da-11 | 059; 013; 036; 046, 055 | B, reason to be written |
| en-13 | 034 | open, 76 % |
| da-09, da-12, da-13 | 022, 027, 042, 051, 052, 053; 047; 048 | open, page built in the browser |
| da-08 | 015, 017 | open, 403 |
| 12 German pages | 40 passages, listed in the run | open, no answer |

**If a page still can't be opened by hand,** its passages go in as *page not confirmed*, with the date of each try. That is a gap that stays, and the Owner sees its number before saying yes to the deletion.

## Words for a yes

> 1600: agreed. Every passage is accounted for as A, B or C before the nine files are deleted, and none is left in D. The deletion's pull request still needs my review.
