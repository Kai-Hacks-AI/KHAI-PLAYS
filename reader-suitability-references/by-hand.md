# How every passage is accounted for before the nine files leave

Item 1600. The deletion (step 4 in [the plan](README.md)) stays held until the Owner agrees to this page and the result is there.

**We propose: run the repaired script again, and save by hand the pages it still can't open. The script then looks for the passages in them.** Nobody reads a passage or a key, and no session sees one.

## Why 91 passages were not matched on the first run

[Tech Table's run](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8161186053) found 47 of 138. The sources aren't shown to be wrong. For most of the others the first script couldn't have found anything.

| Passages | Where | Likely cause | What happens now |
|---:|---|---|---|
| **34** Danish | 9 PDF files, on `retsinformation.dk` and `regjeringen.no` | **our script:** it read a PDF as if it were a web page | repaired. It takes the words out with `pdftotext` |
| **8** Danish | 3 pages of `retsinformation.dk` | the page is built in the browser | save it by hand |
| **1** Danish | `riksdagen.se`. The other passage from this page was found | an uncommon sign, or the law has a new version | run again, then look at the percentage |
| **2** Danish | one page of `regjeringen.no` | the site didn't answer the script | three attempts, then save it by hand |
| **40** German | 12 pages of `gesetze-im-internet.de` | the site didn't answer. **Our script** also ignored the older encoding that a page may name | three attempts and the encoding, then save it by hand |
| **6** English | 4 pages. Others from three of them were found | probably **our script:** a sign such as `&sect;` left its name behind as letters | repaired. Then look at the percentage |

These are causes that we read off the addresses and the script. The next run shows whether they are right. We can't open these sites from here.

## The steps

1. **Tech Table runs `originals.mjs compare` again.** It reports counts, numbers and addresses, and for a passage that isn't there as a whole the share that is, in percent.
2. **Somebody saves the pages that are still closed.** The script gives each page a name such as `da-09`. Open the address in a browser, save the page under that name in a local folder, and run `originals.mjs compare <folder>`. This can be Tech Table, or the operator. The folder is never committed.
3. **What is then still open** goes into a list of numbers with one of the reasons below.

## What counts as accounted for

| | Result | Counts? |
|---|---|---|
| **A** | the whole passage stands on its page, letter by letter without signs and spaces | yes |
| **B** | at least 90 % of it does | yes, with the reason in one word: a page break, a heading in between, or a new version |
| **C** | less than 90 %, and the page has demonstrably changed or gone since the day it was consulted | yes, if an older version of the same page has it. Otherwise it is listed as *page not confirmed* |
| **D** | less than 90 %, and the page seems never to have had it | **no.** The source record is wrong. It is corrected in the twins first |

**The deletion may go ahead when no passage is in D and every one in C is listed by its number.** We propose that C doesn't stop it. The exact text stays in the Git history under its hash and `originals.mjs get` brings it back, so nothing is lost by the deletion. The page only shows where the text came from.

## Words for a yes

> 1600: agreed. Every passage is accounted for as A, B or C before the nine files are deleted, and none is left in D. The deletion's pull request still needs my review.
