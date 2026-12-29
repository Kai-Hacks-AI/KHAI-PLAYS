# How a house's Company is cast before its Opening

*company/100, for the Impresario. State of 29 December 2026, 23:00 Copenhagen. Nothing here is raised or started. Don't show this page to an author, a reader or the Critic.*

**An accepted Persona goes into the Rehearsal of her house, as one file and unchanged. No rule and no check has to change for that.** The Place lies there, so the index finds her owner. The Owner's casting is then one line in the overview.

**We walked the whole way in a copy, for both houses.** Grimm with the real Persona of Ludwig Emil Grimm, and Andersen with a stand-in, because no Persona of that house is written yet. Every step passed today's delivery check, from the first Casting to both Openings. The check of the whole house passed as well, the index included.

## Why the Persona's own Rehearsal is the wrong place for her

It was made from the default branch, and the Place arrives there only with the Opening. So she would wait for a house that waits for her. **Both Rehearsals of a house are registered for the same unit,** `playhouses/<house>`. That is why the house's own Rehearsal may take her today.

## The way, the same for both houses

| | Step | Lands on | What it needs | Who decides |
|---:|---|---|---|---|
| 1 | The brief, the authorization, the session, its record | `rehearsal/playhouses/<house>-personas` | as today | the Owner, each by itself |
| 2 | Readings of the new text, and the Owner's acceptance | the same, for authorizations and records | as today. The two Danish readings only in Andersen's house | the Owner |
| 3 | **The accepted Persona comes in,** with the renewed front page, Repertoire and Sourcebook | `rehearsal/playhouses/<house>` | format, language, index and loan pass there. The file is the same blob as in the commit that brought it back from the session | the Owner approves |
| 4 | **She is cast.** One line in `company/README.md`, *ubesat* becomes *besat med* and her name | the same | nothing but this line changes | **the Owner,** and the approval is the casting |
| 5 | The Critic reads the cast Company | the same | [a new authorization](#the-critic-needs-a-new-draft) | the Owner's yes |
| 6 | The Closing, a Sync, the Opening | the same, then `repertoire` | [the page for Andersen](andersen-opening.md) | the Owner, each by itself |

**Steps 3 and 4 are two pull requests,** because accepting a text and giving it a seat are two decisions. If the Owner has made both, one is enough.

**Bringing the file over, exactly:** on a Workshop branch from the tip of the house's Rehearsal

```text
git checkout <commit of the accepted text> -- playhouses/<house>/personas/<name>.md
```

**Not with a merge and not with a cherry-pick.** We tried both. A merge brings the history of the other Rehearsal, and the check refuses it. The cherry-pick of Ludwig's commit stopped with a conflict over the author's account that lies beside the text.

**For Ludwig both commits are ready:** [his own page](ludwig-into-his-house.md), with the words for raising him and the four patches below (company/103).

## What becomes of the Rehearsals for Personas

- **They keep the packages, the authorizations and the records of the sessions,** and take the briefs that come next.
- **The Persona herself isn't merged there.** Lying in two Rehearsals, she could be corrected in one and not in the other, and the later Sync would stop with a conflict.
- **They open after the house.** A Sync brings the house, then only the papers are new: five or six files. That passed too.
- **A Persona accepted after the Opening** goes the ordinary way there, because the Place has arrived by then.
- **Ludwig's branch `…/ludwig-emil-grimm-written` stays unmerged.** His text is taken from its commit `0755bda`, and the author's account is already in [the Sourcebook's sources](../house-assembly/grimm/accounts/ludwig-emil-grimm.md). Please don't delete the branch before both have landed.

## What the rules allow, and what may not be weakened

**Nothing has to be allowed.** Please don't loosen these for the sake of a Persona:

| It stays | Because |
|---|---|
| the index's rule that every text has an owner that is there | it was right about Ludwig: his house wasn't there |
| one registered unit for each Rehearsal, and no merges in a Casting | otherwise work nobody approved comes along unseen |
| what is protected can't be changed, authorizations and records first of all | the Critic's old authorization is replaced and not edited |
| each approval holds for one state of the branch | a casting that came in after the approval would open unseen |

**One thing no program notices: the new order itself.** The delivery check passes a Closing with vacant seats, and it should, because a house may leave a seat vacant. So the order rests on the Owner's approvals and on you. We advise against a check for it.

## What has to be corrected in writing

**Four commissions still say the old order,** that the house opens without its Personas. Each is one small patch, tried on today's tips:

| Patch | For |
|---|---|
| [`order-andersen-house.patch`](patches/order-andersen-house.patch) | `rehearsal/playhouses/andersen` |
| [`order-andersen-personas.patch`](patches/order-andersen-personas.patch) | `rehearsal/playhouses/andersen-personas` |
| [`order-grimm-house.patch`](patches/order-grimm-house.patch) | `rehearsal/playhouses/grimm` |
| [`order-grimm-personas.patch`](patches/order-grimm-personas.patch) | `rehearsal/playhouses/grimm-personas` |

No author's brief is touched, and no authorization names these files by hash.

**The front pages say it too.** They promise three historical Personas *after the first Opening*. [The assembly](../house-assembly/README.md) now writes *the Owner decides* there. It also knows Henriette Wulff and Ludwig Emil Grimm, and writes the casting into the overview once the Owner has decided it. The new words are *besat med* and *besetzt mit*. They stand in a text that the Owner accepted, so the Owner sees them in step 4.

## The Critic needs a new draft

**Both merged authorizations, `auth-006`, must not be used any more, and nothing stops them by itself.** They list the texts by hash. A new Persona changes none of those texts, so the runner would still start and the Critic would meet a house without her.

After the casting we prepare a new one for each house, which names the Persona and the new overview and replaces `auth-006`. From then on the runner refuses the old one. The question and the opening text stay as the Owner approved them.

**Its number has to be free in both commissions of a house,** because the runner names a room after house and number. In Andersen's house Henriette Wulff's session takes `auth-009` and the Critic `auth-010`. In Grimm's the Critic takes `auth-010`.

## Andersen first

| | Now |
|---|---|
| **Seats** | one, *Fortæller* |
| **Personas** | Henriette Wulff: brief accepted, session authorized for the old scripts. Hans Christian Andersen: brief held, being prepared (company/98) |
| **The nearest way** | the runner with writing sessions (company/96) is merged and tried on Windows, then her new authorization, the Owner's yes, her session, the two Danish readings, steps 3 to 6 |

## Then Grimm

| | Now |
|---|---|
| **Seats** | two, *Herausgeber* and *Regie* |
| **Personas** | Ludwig Emil Grimm: written and accepted. Jacob and Wilhelm Grimm: briefs held, being prepared (company/98). Bettina von Arnim waits for the second reading of her letters (company/13) |
| **What can happen now** | **step 3 for Ludwig.** It doesn't wait for Andersen, and it doesn't cast him |

## Two questions for the Owner

1. **When is a house complete?** *Answered on 29 December:* a house may open with a vacant Position, but that is an exception nobody wants. Where one accepted Persona suits two Positions, a double casting is brought forward. The Owner decides each casting separately, and either may end without the other.
2. **Who takes *Fortæller*?** *Answered in part:* Henriette Wulff's writing comes first, and Hans Christian Andersen's brief goes on beside it. She is written for herself, and her author isn't told of *Fortæller*. The Owner reads the finished Persona before any casting.

## Checked

Linux, Node 24, with `repertoire` at `546002c0` and the Rehearsals at `29c74ec6`, `81bd2b63`, `aac714f8`, `85cf416a`. For both houses: the Persona, the casting, the whole house, the Closing, the Sync, the Opening, then Sync, Closing and Opening of the Rehearsal for Personas. The assembly has nine tests, all pass. **Not checked:** GitHub's own rules, Windows, and whether the stand-in says anything about a real Danish Persona. It only took her place. No model was asked.
