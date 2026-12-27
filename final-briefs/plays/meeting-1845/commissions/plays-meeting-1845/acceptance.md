---
title: Acceptance of The Meeting
language: en
unit: plays/meeting-1845
commission: plays-meeting-1845
requirements:
  M1: "one question of its own, one sentence, one quoted line"
  M2: "someone in the room decides something, two playable outcomes"
  M3: each of the three has something to want and something to lose; Jacob and Wilhelm do not want the same
  M4: understandable without the sources
  M5: artistic invention is freely made and accounted for in the Sourcebook; historical claims do not misrepresent the witnesses
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts <every file with a type>
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts <every file in plays/meeting-1845/persona>
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection plays/meeting-1845/play.md <every other file with a type>
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . plays/meeting-1845/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope plays/meeting-1845 --scope houses --scope patterns
  unit: node check-unit.mjs plays/meeting-1845 --repo . --revision <full sha> --package-dir <tools> --kind play --allow-new-form --expect-legacy-gaps 1 --no-o10 --no-other-play --lender grimm-house=<grimm lender sha> --lender andersen-house=<andersen lender sha>
  loans:
    - git diff --exit-code <grimm lender sha> HEAD -- houses/grimm/personas/jacob-grimm.md houses/grimm/personas/wilhelm-grimm.md
    - git diff --exit-code <andersen lender sha> HEAD -- houses/andersen/personas/hans-christian-andersen.md
---

# Acceptance of The Meeting

The commands and the requirements stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The Play and each of its objects pass the object check, and each role of the Play also passes the Persona check. The Sourcebook has no type, so these checks do not run on it.

**Language.** The Play and its objects pass the language check. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. Danish titles and sentences are declared as Danish where they stand. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs without an error and lists every file of the Play. It needs the Houses for the three borrowed Personas and the Patterns for the links inside them. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes with this folder in place. It also looks for links to a rehearsal and to this folder. It must run on the full revision in a clean copy. It starts the tools from the source, so no built package is needed. The links to the two literary Plays are searched by hand as soon as their names are final.

**The loans.** Each of the two comparisons shows no difference, so the three Personas are the same as in the versions that the Play names.

**Judgement.** The requirements are judged on quoted lines, and the Owner decides. The points under "What must hold in the end" in the operator's brief are checked one by one. The Casting carries the author's word that nothing was copied from earlier work of the Owner.

**Artistic reading.** Read each newly written file as a text for the theatre in its own right. In the Sourcebook, the author's own passages account for the artistic choices, their origins, grounding in witnesses, restrictions and encoding, and carry no character's voice. Witnesses inform invention without limiting it; a claim presented as historical must not misrepresent its grounding. A borrowed Persona is only checked for being unchanged. Is each file written from within, and does its whole prose keep to what its line `voice` says? Do Taxonomy and Owner speak about the content, with the facts about the file left to the front matter? Then quote one passage each from two files that couldn't change places, and one that only gives instructions or describes from outside, if there is one. The voices don't have to match, and no device is required. This is a person's judgement and not a count. Old spelling and old turns that the author chose are no mistakes, and nobody corrects them to today's language. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

This acceptance covers the finished Play. The Casting that brings in these briefs adds no file of the Play itself, so the acceptance script does not apply to it.
