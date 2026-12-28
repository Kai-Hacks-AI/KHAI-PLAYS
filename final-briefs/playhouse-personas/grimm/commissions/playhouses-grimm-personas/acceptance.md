---
title: "Acceptance of the Personas of the Grimm Playhouse"
language: en
unit: playhouses/grimm
commission: playhouses-grimm-personas
expected_documents: "1 for each accepted Persona, besides the Repertoire and the Sourcebook"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/grimm/personas/dortchen-wild.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/grimm/personas/dortchen-wild.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/grimm/personas/dortchen-wild.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope playhouses/grimm
---

# Acceptance of the Personas of the Grimm Playhouse

The Casting records each command as it was run, the full commit and the result. The lines of a Persona that wasn't accepted are left out, and the Casting says which one and why.

## What the programs check

- **Format.** Each Persona passes the object check and the Persona check, with its six headings in order, and names `playhouses/grimm/playhouse.md` as its owner.
- **Language.** Each Persona passes alone in German. The output must not say `LANG_INHERIT_UNRESOLVED`. If a good sentence fails, the accepted rules for the check settle it before the acceptance, never by passing over it.
- **Index.** It ends without a finding and lists each accepted Persona. Read the list, because a mistyped folder also ends without an error.
- **A loan.** In a scratch copy, a Play in another language borrows each Persona alone, pinned to a full commit, with `grimm-playhouse` as the lender. The index reports nothing. After one changed letter in the borrowed file it reports a changed target. The copy is thrown away.

## What people judge

**One finding for each Persona. One can pass while another doesn't.** Every finding quotes the passage it stands on.

- **Is there a person here?** Read the text aloud. Quote the passage in which this one person can be met through the prose alone. If a passage only gives instructions, or explains the person from outside, quote that too.
- **Is there something to play?** Action gives an actor something to do. Shadow holds something that the person doesn't see. Tell slips out.
- **Does the prose keep to its line `voice`** through all six chapters?
- **Does the text speak about the person?** Taxonomy and Owner aren't notices about a file, and Owner doesn't make the house the limit of a life.
- **Does the person need nobody?** The text works when it is borrowed alone, without the Place, the Company or another Persona. It names no chair, no Play, no scene and no evening.
- **Does the person merely serve the theme of the house?** Then it isn't finished. Somebody may resist what the house is about.
- **Is an invention presented as history?** Check each historical claim against its witness. An invented accent, dialect or private thought is welcome when the Sourcebook says that it is invented.
- **Does anything later than 26 December 1845 show through?**

**Never a reason to refuse:** a similarity to another Persona, a gesture that comes back, or something that the other Playhouse has and this one hasn't. The two brothers are never credited with each other's work. Jacob gave the prepared Danish lecture, and Wilhelm translated the old Danish ballads. Tales aren't credited to Dortchen Wild beyond what the witness says.

| Who reads | What |
|---|---|
| Scene Shop | the questions above, and every claim against its witness |
| Tech Table | the programs, and that no sentence comes from a tale |
| The Owner | the German, and whether each Persona is accepted |
