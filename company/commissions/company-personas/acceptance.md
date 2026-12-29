---
title: "Acceptance of the independent Personas"
language: en
unit: company
commission: company-personas
expected_documents: "1 for each accepted Persona, besides the Sourcebook"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts company/personas/<file>.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts company/personas/<file>.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection company/personas/<file>.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope company/personas
---

# Acceptance of the independent Personas

The Casting records each command as it was run, the full commit and the result. If the author found that the question carries no person, there is nothing to check, and the account goes to the Owner as it is.

## What the programs check

- **Format.** The Persona passes the object check and the Persona check, with its six headings in order. It names no file as its owner, because it belongs to no house and no Play.
- **Language.** The Persona passes alone in English. The output must not say `LANG_INHERIT_UNRESOLVED`. Words in another language can disturb the check. If a good sentence fails, the accepted rules for the check settle it before the acceptance, never by passing over it.
- **Index.** It ends without a finding and lists the Persona. Read the list, because a mistyped folder also ends without an error.

## What people judge

**Every finding quotes the passage it stands on.**

- **Is there a person here?** Read the text aloud. Quote the passage in which this one person can be met through the prose alone. If a passage only gives instructions, or explains her from outside, quote that too.
- **Is there something to play?** Action gives an actor something to do. Shadow holds something that she doesn't see. Tell slips out.
- **Does the prose keep to its line `voice`** through all six chapters?
- **Does the text speak about her?** Taxonomy and Owner aren't notices about a file.
- **Does she need nobody?** The text works when it is borrowed alone. It names no chair, no Play, no scene and no evening.
- **Is she there for herself?** If she is nothing but her former profession, or stands for a country or a language, she isn't finished.
- **Does the question show as a question?** It was a way in. She neither has to answer it nor to illustrate it.
- **Is she invented?** No living or historical person can be recognised in her, and what is taken from the world is named in the Sourcebook.
- **Are the words in other languages right?** Somebody who knows the language looks at each one.

**Never a reason to refuse:** a similarity to another Persona, or a trait that nobody expected. Nobody judges her by what she could be used for.

| Who reads | What |
|---|---|
| Tech Table | the programs, and that her name leads to no known interpreter |
| The Owner | whether she is a person, and whether she is accepted |
