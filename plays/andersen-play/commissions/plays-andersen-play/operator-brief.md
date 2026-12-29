---
title: Operator's brief for the Andersen Play
language: en
unit: plays/andersen-play
commission: plays-andersen-play
author_gets:
  - plays/andersen-play/commissions/plays-andersen-play/author-brief.md
  - the pages named under tale in the author's brief
  - playhouses/andersen/company/narrator.md
  - playhouses/andersen/company/process/eftertryk.md
  - playhouses/andersen/company/pitch/andersen.md
  - playmaking/opera/skills/khai-playwright/SKILL.md
author_never_gets:
  - playhouses/andersen/sourcebook.md
  - playhouses/andersen/commissions/
  - playhouses/andersen/rehearsals/
  - plays/grimm-play/
  - any other file of this folder
  - any linked web page
tale_source:
  scan: "https://www.kb.dk/e-mat/dod/130014824392.pdf"
  scan_sha256: "5ab82dc4839e6dae1ea49fc1d18620b09e69d48dad4f037decae28fe2057b5cb"
  scan_identity: "the whole PDF as the library serves it, 18,949,641 bytes, 225 PDF pages, title Eventyr, fortalte for Børn, Reitzel 1837; fetched twice by Tech Table on 29 December 2026"
  scan_sha256_earlier: "3e8792e22eb72ebb4c6ab08dbbadc708040d8938049443ab3fbf63df8458dbad"
  scan_sha256_earlier_note: "also the whole PDF from the same link and of the same length, read by Tech Table on 28 December 2026; no longer what the link serves"
  author_pages: "printed pages 42–44, PDF pages 59 to 61, page 42 cut above the title"
  author_pages_sha256: "one for each of the three images, made on the operator's machine and written only into the authorization"
overlap_check:
  script: overlap-check/overlap.mjs
  commit: f9d825f7c71621e4b46e96e4f427b19abf9bc473
  sha256: "4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e"
source_ids:
  - section: eventyret-prindsessen-paa-ærten
    id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
  - section: håndskriftet-til-prindsessen-paa-ærten
    id: "url:https://digitalesamlinger.kb.dk/manus/vmanus/2011/dec/ha/object395135/da/"
  - section: andersens-oplysning-om-eventyrets-herkomst
    id: "url:https://tekster.kb.dk/text/adl-texts-hcaeventyr06val-shoot-idm139779805354496.pdf"
    further_places:
      - "bind I, s. 19–20: https://tekster.kb.dk/text/adl-texts-hcaeventyr01val-root"
      - "bind VII, s. 19: https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890600113216.pdf"
      - "bind VII, s. 25: https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890599979968.pdf"
publications:
  - id: "url:https://www.kb.dk/e-mat/dod/130014824392.pdf#page=16"
    title: "Eventyr, fortalte for Børn, Første Hefte"
    year: 1835
    authors:
      - name: Hans Christian Andersen
reader_findings: playmaking/opera/evaluation/reader-suitability/findings.md
---

# Operator's brief for the Andersen Play

This text is for the operator and the graders. No author and no reader sees it.

## Before the writing

The writing starts only after the Owner has opened the Andersen Playhouse. The author is offered the texts that have opened, and no others. A text that the house left out is struck from both lists here and in the author's brief before the authorization is made.

If the author stops because no text of the house does anything for the Play, that isn't a failure and doesn't use the reserve. It goes to the Owner, and the commission is looked at again.

## Running the writing

Give the session its brief, the tale pages, the offered Playhouse texts and the Playwright Skill, in an empty folder outside any repository. The front matter lists them, and nothing else goes in. The Grimm Play is written in another session, and neither session learns that the other exists. The session may get the output of the format checks back up to three times in the same conversation. Say nothing else to it.

The pages of the tale are fetched from the link in the front matter onto the operator's machine. They never enter the repository.

**Two kinds of checksum, and they are never mixed.** `scan_sha256` belongs to the whole PDF of the library. The three images that the author gets are made from it, and each has a checksum of its own, which stands in the authorization. The same link gave two checksums on two days, at the same length, and why is open. If the whole PDF has yet another checksum on the day, compare the length, the 225 pages and the title page, and look at the three pages. If they agree, write the new checksum of the scan into the authorization beside those of the images. If anything differs, stop and ask.

The brief says how the tale of 1835 stands: the princess comes to the gate, names herself and later tells what the night cost her, and the household holds the test. In the tale of the other literary Play she travels without an entourage to a prince she has chosen and declares her purpose, so a choice is already in motion when she arrives. That difference belongs to the two sources and is no task for either author. **Neither author hears of the other's tale,** and the session is told nothing about the comparison.

Two things were found and are kept from the author. In a letter of 26 July 1844 Andersen writes that Grimm is said to have taken in a tale he calls his original. It is taken to be this one, but the letter gives no title. And no source places this tale among those he read aloud in Berlin in 1844 and 1845.

The brief keeps street lighting in the background because Andersen published *Den gamle Gadeløgte* in 1847, a tale about an old street lamp. Don't tell the author this title or the reason.

## After the writing

Add the ids and the publications from the front matter to the Sourcebook. Andersen's words on where the tale came from are one source in one edition, so the entry has one id, the text of 1862. Put the links under `further_places` on the sentences about 1835 and 1837 and on the one about the edition's own view. Leave out what the finished Sourcebook no longer uses. The other sections keep the locators they have, because they share no source with another work. If an opened Pattern or Playhouse already declares the same publication, copy its title, year and authors exactly.

Compare the finished Play with the tale by the script named in the front matter, at nine words. Type the tale off cleanly and keep it outside the repository, with a note of the edition, the first and last words and its hash. The script lists marked quotations too. Accept those by hand. Compare the two finished literary Plays with each other in the same way, on your side only.

## What readers judge

A reader who has only the Play and the texts it borrows should be able to quote, for each loan, a line in which it is at work. A Play may have no loan at all. General signs of a tale, such as a crown or a "once upon a time", count for nothing. Each literary Play stands on its own. Its question, its forces and its choices come from its own author working from its own authorised inputs, without access to the other Play or its working material. Neither Play takes wording, people, places or things from the other, and neither links to it. The two needn't differ. If the two independently arrive at a similar question or choice, or a reader hears a likeness, that is no failure; it is not permission to share material. When both are finished and their names and titles are removed, a reader may say which manner seems to belong to which, and quote the lines. The answer is recorded and decides nothing.

No reader is established for finding errors in Danish. The Owner's permission for a second Danish reading covers the Andersen Playhouse only, not this Play, so reading it needs a permission of its own. The quoted lines count, not the verdict. The Owner decides.

These readings are not part of the first authorization. They need one of their own when the files exist.
