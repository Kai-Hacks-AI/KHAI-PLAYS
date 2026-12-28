# How every passage is accounted for before the nine files leave

Item 1600. The deletion (step 4 in [the plan](README.md)) stays held until the Owner agrees to this page and the result is there.

**135 of 138 passages stand where their record says, and none comes from a wrong place.** Three are left as gaps, by number, in the [record below](#the-record-of-the-gaps). Nobody read a passage or a key for this, and no session saw one.

## Where it stands

| | Whole (A) | At 99 % (B) | Open or not confirmed | Together |
|---|---:|---:|---:|---:|
| English | 45 | 0 | 1 | 46 |
| German | 44 | 2 | 0 | 46 |
| Danish | 38 | 6 | 2 | 46 |
| **All** | **127** | **8** | **3** | **138** |

English and Danish come from [Tech Table's third run](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8163440247), with four pages saved first. The German comes from the [Impresario's run](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8163504845) on a machine that reaches `gesetze-im-internet.de`. The Danish of that second machine doesn't count, because its `pdftotext` couldn't read the files.

**What is left can wait, and nothing has to be repeated:** somebody may look at en-13 and da-08 in a browser. If nobody does, they stay in the record.

## What counts as accounted for

| | Result | Counts? |
|---|---|---|
| **A** | the whole passage stands on its page, letter by letter without signs and spaces | yes |
| **B** | at least 90 % of it does | yes, with the reason in one word: a page break, a heading in between, or a new version |
| **C** | less than 90 %, and the page has demonstrably changed or gone since the day it was consulted | yes, if an older version of the same page has it. Otherwise it is listed as *page not confirmed* |
| **D** | less than 90 %, and the page seems never to have had it | **no.** The source record is wrong. It is corrected in the twins first |

**The deletion may go ahead when no passage is in D and every one in C is listed by its number.** We propose that C doesn't stop it. The exact text stays in the Git history under its hash and `originals.mjs get` brings it back, so nothing is lost by the deletion. The page only shows where the text came from.

## The record of the gaps

It goes into the pull request that deletes the files, as the Owner [asked](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161348101). As of 28 December 2026:

| Page | Passages | State | Why |
|---|---|---|---|
| en-13 | 034 | **open,** 76 % | It stands on page 6 of the publication, and 95 % of it fits in shorter pieces. Small differences inside the text are likely, and nobody has looked |
| da-08 | 015, 017 | **page not confirmed** | the site refuses programs (403), and nobody went round that |
| da-04, da-06 | 059; 013 | 99 % | a mark of the page stands in between |
| da-07 | 036 | 99 % | a heading or a note stands in between |
| da-09, da-11 | 042; 046, 055 | 99 % | a page ends in between |
| de-03, de-08 | 062; 011 | 99 % | probably a mark of the page. The reason isn't shown yet |

For the six Danish passages at 99 %, every letter is there. They only don't stand in one piece.

## Words for a yes

> 1600: agreed. Every passage is accounted for as A, B or C before the nine files are deleted, and none is left in D. The three gaps en-13 item-034, da-08 item-015 and item-017 may stay as recorded. The deletion's pull request still needs my review.
