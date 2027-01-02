---
title: Acceptance of the Andersen Play
language: en
unit: plays/andersen-play
commission: plays-andersen-play
requirements:
  O1: "the question of the Play, put by the author in one sentence, with a quoted passage that shows how it is present in the Play"
  O2: "opposing forces and meaningful costs that make consequential choices possible; what can bring the Play to a stop is named; no ending is laid down and none are listed"
  O4: understandable without the tale
  O5: each main role has a want and a pressure, outer or inner, in its own file
  O6: "no run of more than 8 words shared with Prindsessen paa Ærten, marked quotations excepted"
  O7: "Encoding accounts for the material borrowed or changed and for the inventions that shape the work, apart from historical claims"
  O8: Restrictions leave the way of the tale open
  O9: "no historical writer on stage, no line about what any of them meant"
  O10: nothing from earlier work of the Owner
  O11: "the forces of the tale stand in the KHAI types, and somebody who knows the tale recognises its world at once"
  V7: the choices arise from what matters to a character
  F1: "written in Danish, not translated"
  F2: "the written form of each file, or of files that belong together, is named and explained in Encoding; quotations and borrowed files keep their own"
  F3: "complete Sourcebook with the exact edition and pages; the handwritten leaf and Andersen's words of 1835, 1837 and 1862, where used, keep the limits that the brief names"
  F4: every role playable from its own file
  F5: "no Publication named, planned or counted"
  F6: "the title is Prindsessen paa Ærten; each quotation from the tale is marked and named in Encoding"
commands:
  setup:
    - npm ci --ignore-scripts, once each in playmaking/opera/skills/khai-playwright, playmaking/opera/skills/khai-dramaturg and playmaking/opera/shared/lang-check
    - git fetch origin claude/project-thread-rvkaru
    - git show 9b7a9f7805771cfd9d6e5e04d5a0d1a046df02a5:check-unit-source/check-unit.mjs > <folder outside the repository>/check-unit.mjs
    - git show f9d825f7c71621e4b46e96e4f427b19abf9bc473:overlap-check/overlap.mjs > <folder outside the repository>/overlap.mjs
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts <every file with a type>
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts <every file in plays/andersen-play/persona>
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection plays/andersen-play/play.md <every other file with a type>
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . plays/andersen-play/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/andersen-play --scope playhouses/andersen
  unit: node <folder outside the repository>/check-unit.mjs plays/andersen-play --repo . --revision <full sha> --kind play --allow-new-form --expect-legacy-gaps 1 --no-o10 --no-other-play
  overlap: node <folder outside the repository>/overlap.mjs --play plays/andersen-play --source <text of the tale pages> --words 9
---

# Acceptance of the Andersen Play

The commands and the requirements stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The Play and each of its objects pass the object check, and each role also passes the Persona check. The Sourcebook has no type, so these checks do not run on it.

**Language.** The Play and its objects pass the language check. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**The Danish itself.** The language check shows that the text is Danish and not that it is good Danish. The two readers of the reader test (#370), `gpt-6.2-astra` and `claude-sonnet-5-6`, read the finished Play once each, in sessions that the Owner authorizes separately. The author does not start them. A seat checks every finding against a dictionary or a grammar, and against what the Encoding says about the spelling. The Casting records each finding and what became of it, or says that the readings have not run. It also says that no reader who grew up with Danish has read the Play, and that judgement of its historical dialogue and literary Danish is not established. A person may still read it at any time.

**Index.** The index runs without an error and lists every file of the Play. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The unit script passes, run on the full revision in a clean copy. Run it without reading it. It starts the tools from the source, so no built package is needed. It is told to leave out two of its comparisons, and these are judged by reading: no file of the Play links outside what the Play uses, its Sourcebook and the witnesses' web addresses, and nothing in it comes from earlier work of the Owner (O10).

**The wording.** The comparison with the tale finds no run of nine words. Every run it lists is a marked quotation that was accepted by hand. The typed text of the tale stays outside the repository.

**Loans.** The Play may borrow one of the offered texts of the Andersen Playhouse, several or none. A Play without a loan is as good as one with a loan, and nobody asks it for a reason. Where it borrows, each loan does something in the Play, the borrowed file is the same as at the revision that the Play names, and the Encoding says what it does here.

**Evidence, inference, invention.** Take each sentence of Origin and Encoding that says something about the tale, the leaf or Andersen, and name which of the three it is. The leaf has no date and one reader. What Andersen wrote in 1835, 1837 and 1862 is his word and not proof. That the princess names herself and the household holds the test is how the source stands, and a Play that turns it round is as good as one that keeps it.

**Judgement.** The requirements are judged on quoted lines, and the Owner decides. The Casting carries the author's word that nothing was copied from earlier work of the Owner.

**Artistic reading.** Read each newly written file as a text for the theatre in its own right. In the Sourcebook, the author's own passages account for the artistic choices, their origins, grounding in witnesses, restrictions and encoding, and carry no character's voice. Witnesses inform invention without limiting it; a claim presented as historical must not misrepresent its grounding. Any borrowed Playhouse file is only checked for being unchanged. Is each file written from within, and does its whole prose keep to what its line `voice` says? Do Taxonomy and Owner speak about the content, with the facts about the file left to the front matter? Then quote one passage each from two files that couldn't change places, and one that only gives instructions or describes from outside, if there is one. The voices don't have to match, and no device is required. This is a person's judgement and not a count. Old spelling and old turns that the author chose are no mistakes, and nobody corrects them to today's language. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

**A further reading question.** It asks and does not gate. Quote the wants, the pressures, the choices that the Play makes possible and what may be at stake. Describe the Play's opening, what bears its pressure, its ending and how it stands to its audience on its own terms.

The Casting that brings the Play also brings this acceptance and the author's brief into the commissions folder, both unchanged.
