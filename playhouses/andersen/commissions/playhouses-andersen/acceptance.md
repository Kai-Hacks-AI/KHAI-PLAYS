---
title: "Acceptance of the Andersen Playhouse, first Opening"
language: en
unit: playhouses/andersen
commission: playhouses-andersen
expected_documents: "4, and 1 for each accepted candidate"
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/andersen/playhouse.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/andersen/company/narrator.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/andersen/company/process/<name>.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts playhouses/andersen/company/pitch/andersen.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/playhouse.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/company/narrator.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/company/process/<name>.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/company/pitch/andersen.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection playhouses/andersen/company/README.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . playhouses/andersen/repertoire.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . playhouses/andersen/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope playhouses/andersen
---

# Acceptance of the Andersen Playhouse, first Opening

The Casting records each command as it was run, the full commit and the result. The lines of a candidate that wasn't accepted are left out, and the Casting says which one and why.

## What the programs check

- **Format.** The Place and each accepted object pass the object check, with the six headings of their kind in order. Each names `playhouses/andersen/playhouse.md` as its owner, the Place included.
- **Language.** Each artistic text and the overview pass on their own in Danish. The output must not say `LANG_INHERIT_UNRESOLVED`. If a good sentence fails, that is settled by the accepted rules for the check before the acceptance, never by passing over it.
- **Index.** It ends without a finding and lists the Place, the overview, the Repertoire, the Sourcebook and each accepted candidate. Read the list, because a mistyped folder also ends without an error. Until the Dramaturg leaves out doors, it lists the README.md and the AGENTS.md of the house as well.
- **The Company is there.** The delivery check refuses a Closing without `company/README.md`.
- **A loan.** In a scratch copy, a Play in German borrows each accepted object alone, pinned to a full commit, with `andersen-playhouse` as the lender. The index reports nothing. After one changed letter in the borrowed file it reports a changed target. The copy is thrown away.

## What people judge

**One finding for each text. One can pass while another doesn't.** Every finding quotes the passage it stands on.

| Question | For |
|---|---|
| What here belongs to this house and could belong to no other? If you find nothing, say so | every text |
| Which force pulls, and what does it cost? | every text |
| Does it say again what another text of the house already does? Then one of them has to give way | every text, once they lie side by side |
| Does it make a rule for everything that is ever played in this house? It shouldn't | every text |
| Can somebody borrow this one text alone, and does it still work? | every text |
| Does it need two people, a scene or an ending that it doesn't name? | the Position, the Process |
| Is there something to do here, and something at stake, without anybody being told what to feel? | the Place |
| Is an invention presented as history? | every text and the Sourcebook |

A similarity between two texts is no fault in itself, and neither is an old turn that the author chose. **Matching the other house is never a reason to accept, and missing something that the other house has is never a reason to refuse.**

| Who reads | What |
|---|---|
| Scene Shop | the questions above |
| The Critic's seat | **the finished Company as a whole,** once: the Place, every accepted text and the overview, side by side, at one pinned commit. No text goes there singly or as a draft |
| Tech Table | the programs, and that no sentence comes from a tale |
| The two tested readers, `gpt-6.2-astra` and `claude-sonnet-5-6`, and a seat that checks every mark by hand | the Danish of the finished texts and the overview together. Neither reader sees the marks of the other or anything from the author's session. **The record says that no native Danish literary reader has read these texts.** The Owner chose [this way](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159766382) for the time being. Each model session needs its own yes |
| The Owner | whether each text is accepted |

**How the Critic reads** ([decided by the Owner](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165269376)): once, after the last Casting and before the Closing. The seat meets the Company as it is about to open: the overview, the Place and every accepted text, at their paths and in their language. What is missing is missing. It gets one question and nothing else:

> What do you make of this Company as it stands?

It never gets a brief, a checklist, this acceptance, an earlier reading, the Sourcebook, an authorization or another house. Its letter goes to the Owner unedited. It is no gate, and it accepts or refuses no text. **The session needs a yes of its own, and so does every fresh reading.** A changed text doesn't start one by itself.

## Read side by side

**Does a text say again what another already does?** Scene Shop has read the Place, the three objects of the Company and the overview side by side, at `c84eb3e3` ([company/91](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/3295ad5a501b34b0134e8c607a934f74bc99d00b/delivery/items/company/91/3.md)). On 29 December 2026 the Owner accepted this reading as evidence for the acceptance.

- **The overview repeats premises of the house.** That orients somebody who comes in through the Company's door.
- **The objects echo each other,** and each gives the echo a consequence of its own. No two do the same work throughout.

No text is rewritten because of it. The reading came before the one word that the Owner corrected in the Place.

This acceptance is for the finished house. The Casting that brings in these briefs adds none of its texts, so nothing here applies to it.
