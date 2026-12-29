---
title: Operator's brief for the Grimm Play
language: en
unit: plays/grimm-play
commission: plays-grimm-play
author_gets:
  - plays/grimm-play/commissions/plays-grimm-play/author-brief.md
  - the text named under tale in the author's brief
  - playhouses/grimm/company/teller.md
  - playhouses/grimm/company/process/von-hand-zu-hand.md
  - playmaking/opera/skills/khai-playwright/SKILL.md
author_never_gets:
  - playhouses/grimm/sourcebook.md
  - playhouses/grimm/commissions/
  - playhouses/grimm/rehearsals/
  - plays/andersen-play/
  - any other file of this folder
  - any linked web page
tale_source:
  text: "https://de.wikisource.org/w/index.php?oldid=3491274"
  witness: "https://digital.staatsbibliothek-berlin.de/werkansicht/?PPN=PPN1765905230"
  witness_pages: "441–443, scans 0457 to 0459"
  witness_sha256: "none is pinned; the scan is only for the operator's comparison, and the author gets no page of it"
  author_text_sha256: "of tale.txt, made on the operator's machine from the fixed revision, compared with a second seat's, and written only into the authorization"
overlap_check:
  script: overlap-check/overlap.mjs
  commit: f9d825f7c71621e4b46e96e4f427b19abf9bc473
  sha256: "4be4db1525bfe3ce2b485340aa46693f8c59acc43bca8fb9ae0d1e403e340c4e"
source_ids:
  - section: das-märchen-die-erbsenprobe
    id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
  - section: die-herkunft-der-erbsenprobe
    id: "url:https://tekster.kb.dk/text/adl-texts-hcaeventyr07val-shoot-idm139890599979968.pdf"
  - section: gaslicht-unter-den-linden-1826
    id: "url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html"
  - section: mietshäuser-in-der-gartenstraße-1824
    id: "url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html"
  - section: das-museum-am-lustgarten-1830
    id: "url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html"
  - section: eine-maschinenfabrik-in-der-chausseestraße-1837
    id: "url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html"
  - section: die-eisenbahn-von-berlin-nach-potsdam-1838
    id: "url:https://www.berlin.de/en/history/8477225-8619314-the-royal-capital.en.html"
origin_source:
  section: die-herkunft-der-erbsenprobe
  language: da
  edition: "H.C. Andersens Eventyr, kritisk udgave ved Erik Dal, C. A. Reitzel, 1990, bind VII, s. 25 (Kommentar), nach Johannes Bolte und Georg Polívka, Anmerkungen zu den Kinder- und Hausmärchen der Brüder Grimm, Band III, Leipzig 1918, S. 331"
publications:
  - id: "url:https://upload.wikimedia.org/wikipedia/commons/2/29/Kinder_und_Hausm%C3%A4rchen_%28Grimm%29_1843_II_A_001.jpg"
    title: "Kinder und Hausmärchen, Zweiter Band"
    year: 1843
    authors:
      - name: Jacob Grimm
      - name: Wilhelm Grimm
reader_findings: playmaking/opera/evaluation/reader-suitability/findings.md
---

# Operator's brief for the Grimm Play

This text is for the operator and the graders. No author and no reader sees it.

## Before the writing

The writing starts only after the Owner has opened the Grimm Playhouse. The author is offered the texts that have opened, and no others. A text that the house left out is struck from both lists here and in the author's brief before the authorization is made.

If the author stops because no text of the house does anything for the Play, that isn't a failure and doesn't use the reserve. It goes to the Owner, and the commission is looked at again.

## Running the writing

Give the session its brief, the text of the tale, the offered Playhouse texts and the Playwright Skill, in an empty folder outside any repository. The front matter lists them, and nothing else goes in. The Andersen Play is written in another session, and neither session learns that the other exists. The session may get the output of the format checks back up to three times in the same conversation. Say nothing else to it.

The text of the tale is fetched from the link in the front matter onto the operator's machine. It never enters the repository. The authorization names the checksum of this text and of nothing else. The link holds one fixed revision of a web page, which has no checksum of its own here, and the scan of the print is a witness that only the operator opens.

The brief says how the tale of 1843 stands: the princess has chosen the prince, travels to him without an entourage and declares her purpose, so a choice is already in motion when she arrives. In the tale of the other literary Play she comes to the gate, names herself and later tells what the night cost her, and the household holds the test. That difference belongs to the two sources and is no task for either author. The three writers met in Berlin, and that belongs to another Play. The author is told only that no historical writer appears. **Neither author hears of the other's tale,** and the session is told nothing about the comparison.

**Why the tale was left out in 1850 stands only here.** Later commentators suggest that it was dropped because it probably came from a tale by Andersen. The source is the commentary in Erik Dal's critical edition of Andersen's tales, which reports it from the notes by Bolte and Polívka. The front matter names both with their pages, under `origin_source`. Only Dal's commentary was read, not the notes themselves and no page in the hand of the Grimms. Probably is not proved, and neither side is credited with copying from the other. The author reads that the origin is uncertain and that the edition of 1850 leaves the tale out, and no reason. If they ask for one, say that there is nothing to add.

The brief keeps street lighting in the background because Andersen published *Den gamle Gadeløgte* in 1847, a tale about an old street lamp. Don't tell the author this title or the reason.

## After the writing

Add the ids and the publications from the front matter to the Sourcebook. Leave out what the finished Sourcebook no longer uses. If the section on where the tale came from has stayed, its entry gets the language and the edition from `origin_source`, because the author was told only of "a later commentary". The five sections from the Berlin chronicle share one source. It is undated, so it gets no entry under `publications`. The other sections keep the locators they have. If an opened Pattern or Playhouse already declares the same publication, copy its title, year and authors exactly.

Compare the finished Play with the tale by the script named in the front matter, at nine words. Use the same text of the tale that the author got. The script lists marked quotations too. Accept those by hand. Compare the two finished literary Plays with each other in the same way, on your side only.

## What readers judge

A reader who has only the Play and the texts it borrows should be able to quote, for each loan, a line in which it is at work. A Play may have no loan at all. General signs of a tale, such as a crown or the number three, count for nothing. Each literary Play stands on its own. Its question, its forces and its choices come from its own author working from its own authorised inputs, without access to the other Play or its working material. Neither Play takes wording, people, places or things from the other, and neither links to it. The two needn't differ. If the two independently arrive at a similar question or choice, or a reader hears a likeness, that is no failure; it is not permission to share material. When both are finished and their names and titles are removed, a reader may say which manner seems to belong to which, and quote the lines. The answer is recorded and decides nothing.

In the test of the readers, Reader 2 was found suitable for errors in present-day German, and only for those. Reader 1 is suitable with limits. The quoted lines count, not the verdict. The Owner decides.

These readings are not part of the first authorization. They need one of their own when the files exist.
