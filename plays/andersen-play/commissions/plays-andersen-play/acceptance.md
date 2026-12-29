---
title: Acceptance of the Andersen Play
language: en
unit: plays/andersen-play
commission: plays-andersen-play
requirements:
  O1: "own question, put by the author in one sentence, with a quoted passage that shows how it is present in the Play"
  O2: "opposing forces and meaningful costs that make consequential choices possible beyond the tale, no list of endings"
  O3: the end does not follow from the tale's events alone
  O4: understandable without the tale
  O5: each main role has a want and a pressure, outer or inner, in its own file
  O6: "no run of more than 8 words shared with Prindsessen paa Ærten, marked quotations excepted"
  O7: "Encoding accounts for the material borrowed or changed and for the inventions that shape the work, apart from historical claims"
  O8: Restrictions leave the way of the tale open
  O9: "none of the three writers on stage, no line about what they meant"
  O10: nothing from The Meeting and nothing from earlier work of the Owner; the year 1845 is allowed
  V7: the choices arise from what matters to a character
  F1: "written in Danish, not translated"
  F2: "the written form of each file, or of files that belong together, is named and explained in Encoding; quotations and borrowed files keep their own"
  F3: "complete Sourcebook with the exact edition and pages; the handwritten leaf and Andersen's words of 1835, 1837 and 1862, where used, keep the limits that the brief names"
  F4: every role playable from its own file
  F5: "no Publication named, planned or counted"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts <every file with a type>
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts <every file in plays/andersen-play/persona>
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection plays/andersen-play/play.md <every other file with a type>
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . plays/andersen-play/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/andersen-play --scope playhouses/andersen
  unit: node check-unit.mjs plays/andersen-play --repo . --revision <full sha> --kind play --allow-new-form --expect-legacy-gaps 1 --check-o10 --other-play plays/grimm-play
  overlap: node overlap.mjs --play plays/andersen-play --source <text of the tale pages> --words 9
---

# Acceptance of the Andersen Play

The commands and the requirements stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The Play and each of its objects pass the object check, and each role also passes the Persona check. The Sourcebook has no type, so these checks do not run on it.

**Language.** The Play and its objects pass the language check. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**The Danish itself.** The language check shows that the text is Danish and not that it is good Danish. The two readers of the reader test (#370), `gpt-6.2-astra` and `claude-sonnet-5-6`, read the finished Play once each, in sessions that the Owner authorizes separately. A seat checks every finding against a dictionary or a grammar, and against what the Encoding says about the spelling. The Casting records each finding and what became of it. It also says that no reader who grew up with Danish has read the Play, and that judgement of its historical dialogue and literary Danish is not established. A person may still read it at any time.

**Index.** The index runs without an error and lists every file of the Play. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes with this folder in place. It also looks for links to the other literary Play, to a rehearsal and to this folder, and for the people and places of *The Meeting*. It must run on the full revision in a clean copy. It starts the tools from the source, so no built package is needed.

**The wording.** The comparison with the tale finds no run of nine words. Every run it lists is a marked quotation that was accepted by hand.

**Loans.** The Play may borrow one text of the Andersen Playhouse, several or none. A Play without a loan is as good as one with a loan, and nobody asks it for a reason. Where it borrows, each loan does something in the Play, the index also covers that Playhouse, the borrowed file is the same as at the revision that the Play names, and the Encoding says what it does here.

**Evidence, inference, invention.** Take each sentence of Origin and Encoding that says something about the tale, the leaf or Andersen, and name which of the three it is. The leaf has no date and one reader. What Andersen wrote in 1835, 1837 and 1862 is his word and not proof. That the princess names herself and the household holds the test is how the source stands, and a Play that turns it round is as good as one that keeps it.

**Judgement.** The requirements are judged on quoted lines, and the Owner decides. The Casting carries the author's word that nothing was copied from earlier work of the Owner.

**Artistic reading.** Read each newly written file as a text for the theatre in its own right. In the Sourcebook, the author's own passages account for the artistic choices, their origins, grounding in witnesses, restrictions and encoding, and carry no character's voice. Witnesses inform invention without limiting it; a claim presented as historical must not misrepresent its grounding. Any borrowed Playhouse file is only checked for being unchanged. Is each file written from within, and does its whole prose keep to what its line `voice` says? Do Taxonomy and Owner speak about the content, with the facts about the file left to the front matter? Then quote one passage each from two files that couldn't change places, and one that only gives instructions or describes from outside, if there is one. The voices don't have to match, and no device is required. This is a person's judgement and not a count. Old spelling and old turns that the author chose are no mistakes, and nobody corrects them to today's language. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

**A further reading question.** It asks and does not gate. Quote the wants, the pressures, the choices that the Play makes possible and what may be at stake, and say whether the tale would still run without those choices. Describe the Play's opening, what bears its pressure, its ending and how it stands to its audience on its own terms first, and only then set it beside the other literary Play. Where the two shapes match, quote the match and name what may have caused it: the briefs, the kinship of the tales, the shared headings or what was borrowed. Likeness is no failure, and nothing is ranked.

This acceptance covers the finished Play. The Casting that brings in these briefs adds no file of the Play itself, so the acceptance script does not apply to it.
