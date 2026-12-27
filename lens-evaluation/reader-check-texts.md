# The sixteen texts for the reader's two checks before run 0

*For the operator and the two teams. This page never goes to a lens author. It names tales that the author must not hear about.*

**All sixteen are chosen, and none is ready.** Eight are needed for each language: four from the lens's own writer and four by others. For each one a copy for the reader and its hash are missing. The choice of text and edition stays as it was recorded in #411 and #412, and nobody looks at how "typical" a text is.

## The list

| Check | Text | Print that counts | Where it is |
|---|---|---|---|
| **German 1**, own | *Frau Holle*, KHM 24 | 1843, volume I, pp. 155–158 | [transcription](https://de.wikisource.org/wiki/Frau_Holle_%281843%29) |
| own | *Rapunzel*, KHM 12 | 1843, volume I, pp. 74–78 | [volume](https://de.wikisource.org/wiki/Kinder-_und_Haus-M%C3%A4rchen_Band_1_%281843%29) |
| control | Hebel, *Kannitverstan* | 1811, pp. 154–157 | [version 3790917](https://de.wikisource.org/w/index.php?title=Kannitverstan&oldid=3790917) |
| control | Hauff, *Die Geschichte von Kalif Storch* | Mendheim II, pp. 72–83 | [version 2365372](https://de.wikisource.org/w/index.php?title=Die_Geschichte_von_Kalif_Storch&oldid=2365372) |
| **German 2**, own | *Die Bremer Stadtmusikanten*, KHM 27 | 1843, volume I, pp. 168–172 | [transcription](https://de.wikisource.org/wiki/Die_Bremer_Stadtmusikanten_%281843%29) |
| own | *Die Wichtelmänner*, KHM 39, **first tale only** | 1843, volume I, pp. 238–240, up to the heading of the second tale | [transcription](https://de.wikisource.org/wiki/Die_Wichtelm%C3%A4nner_%281843%29) |
| control | Hebel, *Unverhoftes Wiedersehen* | 1811, pp. 292–294 | [version 3790800](https://de.wikisource.org/w/index.php?title=Unverhoftes_Wiedersehen&oldid=3790800) |
| control | Hauff, *Die Geschichte von dem kleinen Muck* | Mendheim II, pp. 131–148 | [version 2365387](https://de.wikisource.org/w/index.php?title=Die_Geschichte_von_dem_kleinen_Muck&oldid=2365387) |
| **Danish 1**, own | *Lille Claus og store Claus* | first booklet 1835, pp. 17–42, only up to the next tale | [KB scan](https://www.kb.dk/e-mat/dod/130014824392.pdf) |
| own | *Den lille Idas Blomster* | first booklet 1835, pp. 45–61 | same scan |
| control | Blicher, *Hosekræmmeren* | *Samlede Noveller* 1, 1833, pp. 213–235 | [KB scan](https://www.kb.dk/e-mat/dod/130020705702.pdf) |
| control | Winther, *Skriftestolen* | *Fire Noveller*, 1843, pp. 1–12 | [KB scan](https://www.kb.dk/e-mat/dod/130019427251.pdf) |
| **Danish 2**, own | *Tommelise* | second booklet 1835, pp. 5–28 | same scan as Danish 1 |
| own | *Reisekammeraten* | second booklet 1835, pp. 34–76 | same scan |
| control | Blicher, *Sildig Opvaagnen* | *Samlede Noveller* 2, 1833, pp. 85–116 | [KB scan](https://www.kb.dk/e-mat/dod/130020705699.pdf) |
| control | Thiele, *Jung og hans Frue* | *Danske Folkesagn*, **1818**, pp. 86–87 | [KB scan](https://www.kb.dk/e-mat/dod/130022039459-bw.pdf) |

The first list of the controls ([8076481839](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8076481839)) still names Winther's *Flugten til Amerika* and the Thiele of 1843. Both were replaced later, and #412 holds the newer choice. **This table follows #412.**

## What is missing

1. ~~Two page ranges and one end in German~~: found by Scene Shop in [921](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8114066726). A page on Wikisource can change without a new version of the text that shows it, so only the comparison with the print counts.
2. **Eight Danish transcriptions.** None has been proofread against its scan. This is most of the work. [`prepare-danish-scans.mjs`](prepare-danish-scans.mjs) (Tech Table 941, with our corrections of 950) gets the page images and the text layer ready.
3. **A look at the print for the eight German texts.** The transcriptions exist and most were proofread on Wikisource, but nobody of ours has compared the lines the reader gets.
4. **The sixteen reader's copies with their hashes,** and one line of record for each.

## The way there

| Step | Who | What |
|---:|---|---|
| 1 | Scene Shop | fills the three gaps in the German pages: **done** |
| 2 | a local seat on the operator's machine, as the [Owner decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8114537099) | writes each text out from its print, in the print's own spelling: no title, no author, no heading, no caption, no note, no page number and no hyphen from a line break. For a long text only two stretches need the full care, see below |
| 3 | a second person or a fresh session, never the one that made the copy | compares every line the reader will get with the page image |
| 4 | the operator | runs [`cut-text.mjs`](cut-text.mjs) once for each text. It keeps a text of up to 1,200 words whole. From a longer one it keeps the first 700 and the last 500 words, cut at a full sentence. It prints both hashes, the word counts and both edges |
| 5 | the operator | runs [`verify-copy.mjs`](verify-copy.mjs) once for each text, against a source file saved separately. It compares every word and prints only counts and places |
| 6 | the operator | puts four copies in one folder for each check, with neutral names, and records source, pages, both hashes and counts |
| 7 | Preview Panel | checks the sixteen records, without seeing a text |
| 8 | the Impresario | posts the sixteen hashes, **without titles**, before the first session of that lens. `sessions.mjs check` then shuffles each four and keeps the key |

**Saving work in step 2:** from a long text the reader gets about 1,200 words. Its beginning and its end need the comparison with the page. The middle only has to be complete enough for the count to be above 1,200, so an uncorrected scan text will do there. That helps with *Hosekræmmeren*, *Sildig Opvaagnen*, *Reisekammeraten*, *Lille Claus og store Claus*, *Kalif Storch* and *Der kleine Muck*.

**The German texts can go first.** The Grimm lens is tested first, and the Danish texts aren't needed before the second lens.

## The record of one text

The operator posts one record for each text, **with a letter from A to P instead of the title**. Which letter is which text stays on the operator's machine.

| Field | From |
|---|---|
| language, day the source was saved | the operator |
| everything that `verify-copy.mjs` prints | the program. It holds no word of the text |
| `compared_with_print_by`: another session than the one that made the copy, yes or no | the operator |
| `corrected_against_print`: how many words | the session that compared |

**When a record passes:** `cut_is_right` is true, all `traces` are 0, and every place where the copy differs from the source has been looked at in the print. **German:** the source is the saved page of Wikisource, so the differences are exactly the corrections, usually very few. **Danish:** the source is the text layer of the scan, which is full of reading errors. There the number says little, and each place in the two stretches has to be looked up.

The sources and pages are the ones in the table above. They are posted as one list and not beside the hashes.

## What stays closed

- The texts themselves stay out of the repository and out of the issues until both lenses are finished. Only hashes are posted. The names stand in public issues already, but no author gets an issue.
- Nobody chooses again after seeing a text. A text is replaced only if its print can't be had, and that is decided before its check.
- A copy that was used in the first check is never used in the second.
- The eight own tales are on the list of excluded tales. The four in the first checks partly appear in the lens authors' sources (*Den lille Idas Blomster* does). That is allowed, since the first check asks only whether the reader finds the moves. **None of the four tales in the second checks appears in a lens author's brief.** We searched both briefs.
