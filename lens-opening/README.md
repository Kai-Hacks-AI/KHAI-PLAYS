# From the test of a lens to its Opening (1161)

**28 December: both tests ended as *Not established*, and [the Owner opens both lenses](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144856306) as a separate artistic decision.** The table below shows the order as it was planned. What is left are steps 3 and 4 for each lens, with that comment as `--decision`. Nothing here is cast, and `open-lens.mjs` never pushes, opens or merges anything. No author of a lens or a Play sees this folder.

## Yes, the tests come first

1. **The cast commission says so,** in both lenses: "The Pattern is tested before it opens. The record of the tests lands with a later Casting."
2. **Each Play waits for it.** Its commission names the lens "opened with rehearsals/evaluation-1/findings.md".
3. **An Opening uses up the registration and deletes the Rehearsal.** A record that came later would need a new registration, a Casting, a Closing and an Opening of its own.

The Delivery check doesn't enforce this. It would let an untested lens open. `open-lens.mjs` stops there.

## The order

One Opening at a time.

| | Step | Who decides |
|---:|---|---|
| 1 | The Playwright Skill (`khai-playwright-forces`, #557): Casting, Closing, Sync, Opening. It needs no test, so it can go now | Owner |
| 2 | Start of the lens tests (#473), Grimm first: 21 sessions | Owner |
| 3 | **Grimm:** record and small changes in one Casting | Owner |
| 4 | **Grimm:** Closing, Sync, Opening | Owner. The Impresario merges the Sync |
| 5 | Grimm Play: Sync, then its authorization with [`prepare-authorization.mjs`](../writing-sessions) | Owner |
| 6 | **Andersen:** its 29 sessions, then the same as 3 to 5 | Owner |

Grimm doesn't wait for Andersen. The other way round there is one tie: Andersen's findings compare with Grimm's record.

If a test ends with another result than *Value shown in this test*, the Owner decides before step 4 whether the lens opens at all. Until then `open-lens.mjs` stops, also before the Closing. Afterwards it wants `--decision` with the link to the Owner's comment, and puts it into the text of the Opening. Never is a test repeated because of a weak result.

## Step 3, in one pull request with two commits

1. The record, put in place by `record-casting/cast.mjs`.
2. `git apply` of `grimm.patch` or `andersen.patch` from here.

| In the patch | Why |
|---|---|
| `owner:` in `play.md` | step 8 of the rename requires it (#512) |
| pages 441 to 443 instead of 433 to 435 for *Die Erbsenprobe*, in the Sourcebook | the old pages hold another tale (1159) |
| one sentence with a link to the findings, in the Sourcebook | the commission asks for it. It says that the test ended before any scene was made |
| Andersen only: "Andersen Playhouse" in *Estate* | the new name (#550) |

They wait until the test is over, because the test is pinned to the cast text.

## Step 4

```
git -C <clone> fetch --prune origin
node lens-opening/open-lens.mjs grimm <clone> <folder for the text> --decision https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8144856306
```

It looks where the lens stands and prepares the one step that comes next: a local branch, and the text of its pull request. Push, raise it, have it merged, and run the same command again. After the Opening it says so.

- **Closing** adds only `,"spent":true` to the registration.
- **Sync** takes the newest `repertoire`, and it lands with a merge commit. If `repertoire` moves again before the Opening, the same command makes the next Sync.
- **Opening** comes from the Rehearsal itself. No other Opening may be open, and whoever approves it hasn't merged the last Sync.

## Tried

In a local copy, with an invented record and the real Delivery check at `aceb503`: for both lenses the Casting, Closing, Sync and Opening pass, with the Playwright Skill opened in between and Andersen following Grimm. In the final state the object check, the language check and the index of the Patterns pass for both. Real records and GitHub's own protection rules are untried.
