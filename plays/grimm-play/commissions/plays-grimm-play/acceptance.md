---
title: Acceptance of the Grimm Play
language: en
unit: plays/grimm-play
commission: plays-grimm-play
requirements:
  O1: "Die Erbsenprobe adapted under its own title: the forces of the tale are put into the KHAI types, somebody who knows the tale recognises its world at once, and invention makes the forces playable without putting another work in its place; shown on quoted lines"
  O2: "forces and meaningful costs that make consequential choices possible; what can bring the Play to a stop is said; no list of endings"
  O3: "the end stays open: the tale's end may come, another may be found if the forces lead there, and none is laid down"
  O4: understandable without the tale
  O5: each main role has a want and a pressure, outer or inner, in its own file
  O6: "no run of more than 8 words shared with the tale, marked quotations excepted"
  O7: "Encoding accounts for the material borrowed or changed and for the inventions that shape the work, apart from historical claims, and names each quotation from the tale"
  O8: Restrictions leave the end open
  O9: "no historical writer on stage, no line about what Jacob or Wilhelm Grimm meant"
  O10: nothing from earlier work of the Owner
  V7: the choices arise from what matters to a character
  F1: "written in German, not translated"
  F2: "the written form of each file, or of files that belong together, is named and explained in Encoding; quotations and borrowed files keep their own"
  F3: "complete Sourcebook with the exact edition and pages; what the literature says about the origin of the tale, where used, keeps the limits that the brief names; the letter missing in the print is accounted for where the passage is used"
  F4: every role playable from its own file
  F5: "no Publication named, planned or counted"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts <every file with a type>
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts <every file in plays/grimm-play/persona>
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection plays/grimm-play/play.md <every other file with a type>
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . plays/grimm-play/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/grimm-play --scope playhouses/grimm
  unit: node <folder outside the repository>/check-unit.mjs plays/grimm-play --repo . --revision <full sha> --kind play --allow-new-form --expect-legacy-gaps 1 --check-o10 --no-other-play
  overlap: node <folder outside the repository>/overlap.mjs --play <every file of the Play, one --play each> --source <text of the tale, outside the repository> --words 9
---

# Acceptance of the Grimm Play

The commands and the requirements stand in the front matter. The Casting records each command as it was run, the revision and the result. The author brief says where the two scripts come from.

**Format.** The Play and each of its objects pass the object check, and each role also passes the Persona check. Where the Play has no role of its own in `persona/`, the Persona check is not run. The Sourcebook has no type, so these checks do not run on it.

**Language.** The Play and its objects pass the language check. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs without an error and lists every file of the Play. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes on the full revision in a clean copy. It also looks for links to a rehearsal or to a commissions folder, and for names that may not appear in the Play. It starts the tools from the source, so no built package is needed.

**The wording.** The comparison with the tale finds no run of nine words. Every run it lists is a marked quotation that was accepted by hand.

**Loans.** The Play may borrow one of the four offered texts, several or none. A Play without a loan is as good as one with a loan. Where it borrows, each loan does something in the Play, the borrowed file is the same as at `664d642419541d65ca3310777ea1565c4b87d6e3`, the front matter names that commit, and the Encoding says what the loan does here.

**Evidence, inference, invention.** Take each sentence of Origin and Encoding that says something about the tale or the Grimms, and name which of the three it is. Herman's telling rests on a commentary and not on a page that was read.

**Judgement.** The requirements are judged on quoted lines, and the Owner decides. The Casting carries the author's word that nothing was copied from earlier work of the Owner.

**Artistic reading.** Read each newly written file as a text for the theatre in its own right. In the Sourcebook, the author's own passages account for the artistic choices, their origins, grounding in witnesses, restrictions and encoding, and carry no character's voice. Witnesses inform invention without limiting it; a claim presented as historical must not misrepresent its grounding. A borrowed file is only checked for being unchanged. Is each file written from within, and does its whole prose keep to what its line `voice` says? Do Taxonomy and Owner speak about the content, with the facts about the file left to the front matter? Then quote one passage each from two files that couldn't change places, and one that only gives instructions or describes from outside, if there is one. The voices don't have to match, and no device is required. This is a person's judgement and not a count. Old spelling and old turns that the author chose are no mistakes, and nobody corrects them to today's language. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

**A further reading question.** It asks and does not gate. Describe the Play's opening, what bears its pressure, its ending and how it stands to its audience. Quote the wants, the pressures and the choices that the Play makes possible, and say what each force taken from the tale does in it.

This acceptance covers the finished Play.
