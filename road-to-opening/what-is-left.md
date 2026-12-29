# What stands between each house and its Opening

*company/90, for the Impresario. State of 29 December 2026, 22:00 Copenhagen. Nothing here is raised or started. Don't show this page to an author, a reader or the Critic.*

**No text is missing in either house.** What is left are readings, the Owner's decisions about them, and three pull requests per house. No Persona has to be written first.

**Both houses would pass today.** We put each Rehearsal (`c84eb3e3`, `63c77220`) together with today's `repertoire` (`194f6694`) in a copy. The check of the whole house passes for both, and their five records are up to date. In the same copy we closed and opened Andersens Teater and then Schauspielhaus Grimm. The delivery check passed both Closings and both Openings, and nothing conflicted.

## Andersens Teater

| | Step | State | Whose turn |
|---:|---|---|---|
| | The Place, *Fortæller*, *Eftertryk*, *Andersen*, the overview, the records | accepted | |
| | Danish reading with Claude Code, `auth-007` | held. The answer lies with the Owner | |
| 1 | **Danish reading with Codex,** `auth-008` | cast. The Owner allowed it if the local check and the dry run pass | the Impresario checks, **the Owner starts** |
| 2 | Every mark of both readings is checked by hand | the way is decided, see below. It begins after the Codex reading | Preview Panel and Scene Shop, then the Owner |
| 3 | Corrections, if any, and the sentence about the readings in the Sourcebook | the sentence is drafted, its numbers come from step 2. The Sourcebook still says only that no native Danish literary reader has read the texts | Preview Panel prepares, the Owner approves |
| 4 | **The Critic,** `auth-006` | ready as patches since company/92 | **the Owner's yes** and a dry run |
| 5 | The Closing: one line in the registration | not prepared, small | the Impresario raises, the Owner approves |
| 6 | A fresh Sync, then the Opening | the same | the Impresario raises, the Owner approves |
| 7 | The root front page gets its link | the program is ready | the Impresario raises, the Owner approves |

## Schauspielhaus Grimm

| | Step | State | Whose turn |
|---:|---|---|---|
| | The Place, *Herausgeber*, *Von Hand zu Hand*, *Regie*, the overview, the records | accepted. The author left out a Pitch, and the Owner agreed | |
| | German reading with Claude Code, `auth-009` | held and checked by the Owner: one correction | |
| | Scene Shop's reading of the texts side by side (company/91) | accepted by the Owner, nothing changes | |
| 1 | **The correction,** with the sentence in the Sourcebook and the line in the acceptance | three commits, ready (company/93, company/94) | the Impresario raises, **the Owner approves** |
| 2 | **The Critic,** `auth-006` | ready as patches, renewed for the corrected text | **the Owner's yes** and a dry run |
| 3 | The Closing | as with Andersen. It can come before Andersen's Opening | the Impresario raises, the Owner approves |
| 4 | A Sync after Andersen's Opening, then its own | the same | the Impresario raises, the Owner approves |
| 5 | The front page gets the second link | the program is ready | the Impresario raises, the Owner approves |

**If a text is corrected,** the Critic's draft names an old hash. We renew it, and the Owner gets the new words of a yes. A correction to the overview goes into its copy for the readers too.

## The next three for each house, in the order we advise

**Andersens Teater**

1. **The reading with Codex.** The Owner starts the dry run and then the reading. Everything else on this road waits for it, because no text is corrected before it.
2. **The marks of both readings,** passed on as the Owner decided. See below.
3. **The Critic's Casting.** [Ready as patches](../start-request/critic-andersen.md#for-the-impresario) since company/92. It is raised only after the corrections.

**Schauspielhaus Grimm**

1. **The correction.** Ready since company/93. It waits for nothing in the other house.
2. **The Critic,** as soon as the correction is merged. The Owner may hold it before Andersen's: only the Opening has to come second.
3. **The Closing,** after the Critic's letter.

## How the marks reach whoever checks them

**The Owner decided it on 29 December.** After the Codex reading, Preview Panel and Scene Shop get three things for each mark through the post: the number of the passage, the marked words of the house's own text, and the concern in a few words. Which reader made it, and the rest of each answer, stay private. We check each by hand, and every proposed correction goes to the Owner.

## What nobody has prepared yet

- A list to enter the marks in.
- The words for the two Closings, Syncs and Openings.

## The Personas stand beside the road

| | State |
|---|---|
| Henriette Wulff | authorized and tried. The Owner chooses when to start |
| Ludwig Emil Grimm | the Windows trial passed. Waits for the Owner's yes to the session |
| Bettina von Arnim | waits for the second reading of her letters (company/13), which nobody holds |
| Hans Christian Andersen, Jacob and Wilhelm Grimm | briefs written and held. Not commissioned |
| Dortchen Wild | waits for dated passages in her own words |

Each can be written before the house opens. Only its own Closing waits, because the file names the Place as its owner.

## The Andersen Princess Play

**No start file has to change.** Its page has named the current ones since company/76: `write-session.ps1`, `tryout-standin.mjs` and `what-was-sent.ts` are the same files as for Jette. We ran its trial again today, on Linux, with the brief that is cast and today's house: it passed.

**What still has to move:**

| | |
|---|---|
| **On the operator's machine** | `start-andersen-play.ps1` (`722c4af2…`) and `write-andersen-play.txt` (`4356f7a3…`). The record of company/76 lists only Jette's five files there |
| **The trial on Windows** | we found no record that it was run. [Its page](../writing-sessions/trial-andersen-play.md) |
| **One promise on that page** | it gave a fixed hash for the trial's draft. That hash changes whenever the house's Rehearsal moves, as it has since. Corrected today |
| **The three page images** | a person who reads the old print looks at them. This can be done now |
| **After the Opening** | one command fills in the commit and makes the question. Tried on the copy with the opened house: `READY TO ASK`, all three texts offered |

## Keep the way free

**From the Sync to the Opening nothing else should land on `repertoire`.** Each landing makes the Sync old. Three pull requests are open for it now, the fix for the post, the meetings and the registration of the independent Personas. They should land before the Sync or after the Opening. The Sync's branch must be called `sync-` and the first seven characters of the `repertoire` commit it brings, or the delivery check refuses it.

## Not checked

GitHub's own rules, Windows, and the answers of the readings, which we haven't seen. No model was asked.
