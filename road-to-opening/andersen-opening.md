# The Closing, the Sync and the Opening of Andersens Teater

*company/97, for the Impresario. State of 30 December 2026, 00:20 Copenhagen. Nothing here is raised or started. Don't show this page to an author, a reader or the Critic.*

**Three pull requests, in this order, and each needs the Owner's approval.** They come after the casting and after the Critic's letter, as [the Owner decided](cast-before-opening.md). The new order changes when they come and how many files the Opening brings. It changes nothing in how they are done.

## 1. The Closing

| | |
|---|---|
| **Branch** | `workshop/playhouses/andersen/close` into `rehearsal/playhouses/andersen` |
| **Changes** | one line in `delivery/commissions/playhouses-andersen.json`: `"spent":true` is added |
| **What must hold** | the Persona is accepted, in, and cast. The Critic's letter has reached the Owner, and the Owner has said that nothing changes because of it. `node house-assembly/assemble.ts <worktree> andersen --check` says that all five records are up to date, and `node delivery/check-playhouse.mjs playhouses/andersen` passes |
| **Afterwards** | the Rehearsal takes nothing more except a Sync. **So a word that somebody still wants to change has to come before** |

```text
git fetch origin
git switch -c workshop/playhouses/andersen/close origin/rehearsal/playhouses/andersen
git show origin/claude/project-thread-rvkaru:road-to-opening/patches/close-andersen.patch | git am
```

> CLOSE: Andersens Teater is finished
>
> Position: Impresario, the house closed | no text changes any more before the Opening | for the Owner: approve
>
> **This says that the house is ready as it stands.** The Place, its Company with who holds which seat, and the records are all in. The Critic has read it, and the Owner has the letter. One line is added in the registration, and no text is touched.
>
> **Undoing it:** the mark stays. If something has to change afterwards, the commission is withdrawn and the work goes on under a new name.
>
> `<packing list>`

## 2. The Sync

| | |
|---|---|
| **Branch** | `workshop/playhouses/andersen/sync-<first seven characters of the tip of repertoire>` into `rehearsal/playhouses/andersen` |
| **Changes** | what has come to `repertoire` since the last Sync, today 34 files, and nothing under `playhouses/andersen/` |
| **What must hold** | the Closing is merged. Nothing else is about to land on `repertoire` ([below](#keeping-repertoire-still)) |
| **Merge** | with a merge commit |

```text
git fetch origin
T=$(git rev-parse origin/repertoire)
git switch -c workshop/playhouses/andersen/sync-${T:0:7} origin/rehearsal/playhouses/andersen
git merge --no-ff -m "SYNC: playhouses/andersen with repertoire ${T:0:7}" $T
git diff --stat origin/rehearsal/playhouses/andersen HEAD -- playhouses/andersen
```

The last line must print nothing. If the merge stops with a conflict, stop too.

> SYNC: playhouses/andersen with repertoire `<seven characters>`
>
> Position: Impresario, the house stands on today's repertoire | the Opening follows at once | for the Owner: approve, and then the Opening
>
> **It brings only what was approved already,** and no file of the house changes.
>
> `<packing list>`

## 3. The Opening

| | |
|---|---|
| **Branch** | `rehearsal/playhouses/andersen` itself into `repertoire` |
| **Changes** | the whole house comes in, about 30 files and the Persona, with the mark in the registration. Nothing outside |
| **What must hold** | the Sync is merged and `repertoire` hasn't moved since. No other Opening is open. **Raise it only after the Sync is merged,** or GitHub may keep an earlier last pusher and refuse the Owner's approval |
| **Merge** | **with a merge commit, never squash or rebase.** The authorizations name commits of this Rehearsal, and those have to stay reachable. GitHub offers all three buttons there |
| **Afterwards** | GitHub deletes the Rehearsal's branch. That is meant to be |

> OPENING: Andersens Teater
>
> Position: Impresario, the first house opens | whoever comes to KHAI PLAYS can enter it | for the Owner: approve
>
> **Andersens Teater opens with its Company:** the Place, *Fortæller*, held by `<Persona>`, *Eftertryk* and *Andersen*, all in Danish. Visitors are invited to write in the house's own conversation.
>
> **What stands there was accepted text by text,** read for errors by two models and read as a whole by the Critic. No native Danish literary reader has read it, and the Sourcebook says so.
>
> **Undoing it:** revert the merge. The texts stay in the history, and the house would need a new commission to open again.
>
> `<packing list>`

**Look at it before you tell anybody:** the front page of the house, each link in it, the overview with its casting, and the conversation. The links could never be tried before.

## Keeping repertoire still

**From the Sync to the Opening nothing else may land there. No program holds it still.** Each landing makes the Sync old, and then the Sync, its approval and the Opening's checks begin again.

**Only you and the Postmaster merge there, and the Owner approves all of it.** So a letter and one sitting are enough:

1. **Before the Sync** you land what is ready, the queues last.
2. **You write to the Postmaster and to the Intendant** that nothing is raised for `repertoire` until you write again.
3. **You ask the Owner for half an hour in one piece.** Two approvals in it, the Sync and the Opening, with the checks between them.
4. **If something does land,** make a new Sync with its new name. The Closing stays.
5. **Then you write again** that the way is free.

**Letters and records may go on being sent.** They go to the queues, and those only wait.

> Position: Impresario, asked | repertoire stays still until the house has opened | for Postmaster: raise and merge nothing for it until I write again
>
> The Sync of Andersens Teater comes next, and its Opening right after it. Each landing between the two would send us back to the beginning. Letters and records may be sent as always, they only aren't taken home meanwhile. I write as soon as the house is open.

## Right after it

1. **The root front page** gets its link to the house, from [its program](../front-page/README.md). Tried behind the Opening in the copy: it names Andersen and says nothing of Grimm.
2. **The Rehearsal for Andersen's Personas** may take its Sync. No hurry.
3. **Schauspielhaus Grimm** may take its own Sync. Its Closing can come before, and [its patch](patches/close-grimm.patch) is ready. The words are the same with *Grimm*, *German* and its own Company. One model read the German, and the Owner did.
4. **The Andersen Princess Play** can be asked for. Its start needs the commit of this Opening.

## What still changes in this preparation

The number of files, the name of the Persona, and the tip of `repertoire`. The commands work these out themselves, and the patch stays good as long as nobody touches the registration. **If the Owner lets the house open with a vacant seat after all,** only the sentence about *Fortæller* changes.

## Checked

Linux, on a copy with `repertoire` at `546002c0` and the Rehearsal at `29c74ec6`: the patch, all three steps by today's delivery check, the check of the whole house and the root front page afterwards. A stand-in took the place of the Persona. **Not checked:** GitHub's own rules, Windows, and the links on GitHub.
