---
title: "Acceptance of the Grimm Playhouse"
language: en
unit: playhouses/grimm
commission: playhouses-grimm
expected_documents: 5
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/playhouse.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/grimm/personas/wilhelm-grimm.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/repertoire.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/playhouse.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . playhouses/grimm/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope playhouses/grimm --scope patterns
  unit: >-
    node check-unit.mjs playhouses/grimm --repo . --revision <full sha> --kind playhouse
    --allow-new-form --expect-legacy-gaps 1 --expect-file playhouses/grimm/playhouse.md --expect-file playhouses/grimm/personas/jacob-grimm.md --expect-file playhouses/grimm/personas/wilhelm-grimm.md --expect-file playhouses/grimm/sourcebook.md --expect-file playhouses/grimm/repertoire.md
  loan: git diff --exit-code <lender sha> HEAD -- <selected Playhouse file>
---

# Acceptance of the Grimm Playhouse

The commands stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The Place and each Persona pass the object check. The Place has type place, language, voice, its self owner playhouses/grimm/playhouse.md and all six Place chapters in order. Each Persona also passes the Persona check and names the same Playhouse as owner. This is an ownership relation, not a uses edge. The Repertoire and Sourcebook are records, not dramatic objects.

**Language.** The Place, each Persona and the Repertoire pass the language check on their own. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs without an error, lists all five files of the Playhouse and identifies playhouse.md as both the unit root and a Place. The root's permitted self-ownership is neither a composition dependency nor an owner-cycle. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes with this folder in place. It must run on the full revision in a clean copy. It starts the tools from the source, so no built package is needed.

**A loan.** In scratch copies, a Play in Danish borrows the Place alone, one Persona alone, and then both through explicit separate selections. In each case its Estate says in the Play's own voice what it borrows and whose work it is. Its front matter names the lender, pinned full revision and precise selections, and its Sourcebook records the loan terms. Each selected file stays the same Git blob and its original language and voice remain. Check the loan and language on the Play. No Persona or Place is inserted because of ownership, and neither record is a loan. The check must reject a modified selected file, wrong or missing owner and unresolved link where the approved contract requires them, not refuse the Place because it is a root. These are scratch checks, not new Play or Performance commissions.

**Reading.** The readings follow the operator's brief and an authorization of their own. Every quoted error has been settled by hand, and the Casting says what stays unknown.

**Facts and invention.** For each Persona, read the artistic choices alongside the Sourcebook's account of their origins, grounding, restrictions and encoding. Witnesses inform invention without limiting it; reject a claim presented as historical if it misrepresents the witnesses. An invented mother tongue, dialect or accent is acceptable where its artistic status is recorded in the Sourcebook. Review any asserted historical claim against the witness, not invented speech against an unattested sound. Check that the Persona's agency survives the operational instructions. Review the Projection and any invented motives alongside Action, Shadow and Tell.

**Artistic reading.** Read each Persona aloud. Which passage makes this one Persona perceptible through its own prose? Quote it. Does the whole prose keep to what the line `voice` says? Do Taxonomy and Owner speak about the person, with the facts about the file left to the front matter? Does Owner name the work that is responsible for the Persona without making it the limit of the person's life? Can this Persona be borrowed independently with only its authorized selections, without requiring the Place or another Persona? Could a Company or Playhouse cast it in a standing, and a Play in a dramatic role, without rewriting the person, and does it name no required production, standing, scene or evening? The work that casts it supplies the standing and the circumstance, and no casting gives operational authority. If a passage only gives instructions or describes the person from outside, quote it and say why it falls short. Otherwise say that you found none. Then read the brothers side by side: is each voice the person's own? No difference between them is required, and a similarity is not in itself a fault. That is an artistic judgement and no proof of who wrote or said something. Then name what in the written form is attested and what is the Playhouse's own choice. This is a person's judgement and not a count, and no device is required. A recurrent gesture, phrase or manner may belong to the person; neither its recurrence nor its appearance on cue is required. Old spelling and old turns that the author chose are no mistakes, and nobody corrects them to today's language. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

Read the Place aloud on its own. Quote where its own voice makes a spatial relation, pressure or actual possibility palpable. Does Taxonomy make a kind of place present and Owner a relation within the Place, rather than a file notice? Do Shown and Holds give bearings and material conditions, Offers an available action and Withheld a boundary or conditional cost? Are there choices without a required visitor, a preassigned feeling or a forced act? Quote an exception, or say none. Read it beside each Persona without making either speak like the other. In a hypothetical Village made from twenty borrowed Places, read two selected Places side by side or describe the independent borrowing from the actual available Place file; do not invent a second result. The host chooses their relation, and the borrowed prose remains the same. What in this Place is about the Brothers Grimm and could not belong to any other house? Quote it, or say that you found nothing. No image from a tale is needed for that. A Place may deliberately resemble a literary style but need not. Check every claim made as historical against the named witness and every inference or invented detail against its recorded status in the Sourcebook. Invention is not a fault for want of a witness; presenting it as obtained history is. This is a person's judgement, not a score; no model, new authoring or performance test is required by this paragraph.

This acceptance covers the finished Playhouse. The Casting that brings in these briefs adds no file of the Playhouse itself, so the acceptance script does not apply to it.
