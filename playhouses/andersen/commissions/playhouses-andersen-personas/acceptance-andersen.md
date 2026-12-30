---
title: "Acceptance of the Persona of Hans Christian Andersen"
language: en
unit: playhouses/andersen
commission: playhouses-andersen-personas
expected_documents: "1 if the Persona is accepted, besides the Repertoire and the Sourcebook"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/andersen/personas/hans-christian-andersen.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts playhouses/andersen/personas/hans-christian-andersen.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/personas/hans-christian-andersen.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope playhouses/andersen
---

# Acceptance of the Persona of Hans Christian Andersen

The Casting records each command as it was run, the full commit and the result. If the author found that the question carries no person, there is nothing to check, and the account goes to the Owner as it is.

## What the programs check

- **Format.** The Persona passes the object check and the Persona check, with its six headings in order, and names `playhouses/andersen/playhouse.md` as its owner.
- **Language.** The Persona passes alone in Danish. The output must not say `LANG_INHERIT_UNRESOLVED`. If a good sentence fails, the accepted rules for the check settle it before the acceptance, never by passing over it.
- **Index.** It ends without a finding and lists the Persona. This needs the Place of the house, so it runs in the Rehearsal of the house, where the accepted Persona is cast. Read the list, because a mistyped folder also ends without an error.
- **A loan.** In a scratch copy, a Play in another language borrows the Persona alone, pinned to a full commit, with `andersen-playhouse` as the lender. The index reports nothing. After one changed letter in the borrowed file it reports a changed target. The copy is thrown away.

## What people judge

**Every finding quotes the passage it stands on.**

- **Is there a person here?** Read the text aloud. Quote the passage in which this one person can be met through the prose alone. If a passage only gives instructions, or explains the person from outside, quote that too.
- **Is there something to play?** Action gives an actor something to do. Shadow holds something that the person doesn't see. Tell slips out.
- **Does the prose keep to its line `voice`** through all six chapters?
- **Does the text speak about the person?** Taxonomy and Owner aren't notices about a file.
- **Does the person need nobody?** The text works when it is borrowed alone, without the Place, the Company or another Persona. It names no chair, no Play, no scene and no evening.
- **Is he there for himself?** If he only stands for his tales, his fame, his hurt feelings or his poor childhood, he isn't finished. The same holds if he only looks for a home.
- **Does somebody tell him or play him?** He is met here, and he doesn't only tell others about himself.
- **Does the question show as a question?** It was a way in. He neither has to answer it nor to illustrate it, and the letter it was found in needn't come back.
- **Is an invention presented as history?** Check each historical claim against its witness. An invented accent, dialect or private thought is welcome when the Sourcebook says that it is invented.
- **Does anything later than 26 December 1845 show through?** Look for the honours, the autobiographies and the later books.

**Never a reason to refuse:** a similarity to another Persona, a gesture that comes back, or something that the other Playhouse has and this one hasn't. What Hans Christian Andersen wrote, published or lived through later stays out of both texts.

| Who reads | What |
|---|---|
| Scene Shop | the questions above, and every claim against its witness. No sentence follows the wording of a letter, and nothing is claimed that only an unread part of one could show |
| Tech Table | the programs, and that no sentence comes from a tale |
| The two tested readers, `gpt-6.2-astra` and `claude-sonnet-5-6`, and a seat that checks every mark by hand | the Danish. Each model session needs its own yes |
| The Owner | whether the Persona is accepted |
