# The new post, rebuilt on today's default branch

*Commission company/146, 30 December. It replaces the build of company/34, which [stands below](#the-new-post-built-and-tried). **Nothing is live:** no queue was moved, no ruleset touched, nothing landed. Each needs the Owner's yes.*

| What | Where |
|---|---|
| The switch, for `rigging/queue-switch` | commit `0696f51286896415090c50d50d163af3f4f65174`, one commit on `repertoire` at `587e37c0` |
| The Postmaster's one-time move | [`../move/move.ts`](../move/move.ts), unchanged since the first trial. It is never delivered to `repertoire` |
| Every place, for the Impresario to confirm | [`../move/names.json`](../move/names.json), 147 commissions and 24 open registrations |
| What happened on the copy | [`trial/trial.md`](trial/trial.md), with the account of every old text and the board afterwards |

The tools that the switch turns on have already landed. Its patch from the first build doesn't fit any more, so take the commit.

## What landed since the first trial, and how the switch keeps it

| | How |
|---|---|
| **Meetings** with their route, check and guide | The guide is unchanged. The rules of a meeting's files moved out of the checker into `delivery/queue/meetings.ts`, because the switch takes away what they leaned on. The tests about meetings ask the same as before. The Postmaster's own check of a meeting uses the same rules |
| **Notes on open commissions** | The step `noted` was in the tools already. The guide to commissions now says who may add a note, when, and what is no note |
| **The queue of engagements** | Still the third queue, pushed directly, never landing. The delivery guide says so beside the two that land |
| **A branch brought current by a merge of its base** | Untouched, with its tests |
| The register, standing Rehearsals, the runner's rules | Untouched |

Content in context and the plans for correspondents are not in it.

**The queue check for the merge queue (company/135) isn't on the default branch yet.** Both changes fit together without a conflict. Whichever lands second is brought current by a merge.

## The watch on a mailbox (added on 31 December)

> **Not going in.** The Owner decided on 31 December that the post is watched through files: one fetch for each machine, and every agent waits on its own local inbox. The Postmaster builds that as company/151. The patch below stays here only for its reading of envelopes. What it says about starting every watch again after the switch still holds.

The Postmaster's watch on one seat's mailbox is in review. It looks at a folder for each seat, and the new post has none: letters lie by their day, and whom they are for stands in the envelope. **[`watch-after-switch.patch`](watch-after-switch.patch) adapts it.** It fits on top of the switch and the watch together, as the watch stands at `9849ca3d`. It goes in when the switch is brought current, once the watch has landed.

- The command stays the same: `node delivery/watch.ts critic`.
- It reads the envelope of each new letter, names only those for the seat, and says nothing about the others.
- The letters that the move brings are no news. A refused letter is named once it has been repaired. A look that fails loses nothing.
- **A watch that runs while the switch lands goes deaf without a word,** because its folder disappears. Every seat that waits on one starts it again after the switch.

Checked on Linux: 8 tests of its own, against a stand-in for GitHub. Not checked: GitHub itself, and Windows.

## To carry over when the switch is brought current (31 December)

- **Cloud seats send by pull request** (company/153, from the Postmaster). After the switch such a pull request into the letter queue may bring only new letters, read as the new post reads them, all from one sender, and nothing else. The queue of engagements doesn't change.
- **The file-based watch** (company/151). The seats' command starts it, the stopgap goes out, and the guide describes it.
- **Every seat reads its post once after the switch.** A watch that ran before it names none of the moved letters.

## What was checked

| | |
|---|---|
| Delivery tests, Linux, Node 24 | 860 tests, 816 passed, none failed, 44 skipped as before |
| The delivery check on this commit | passes as Rigging |
| The move's own tests, against this switch | 8 of 8 |
| The trial on a copy of both queues | twice, the same result. 385 letters and 496 records moved, none left, every text word for word. 24 open registrations got a commission each |
| **Windows** | not checked by us |
| **GitHub itself** | not tried: the page of the board, and the ruleset that allows merge commits only |

## Before the live move

1. **The Impresario confirms the names.** The places for company/46 to company/147 and for eleven registrations are new. They are our proposal. A commission that comes after company/147 needs a line, and so does a new registration. The program names each one that has no place, and leaves it where it is.
2. **The registration `khai-playwright-bass-1` is still open** (issue 363). Its holder keeps or withdraws it. If it is withdrawn before the move, it simply gets no commission.
3. **136 commissions stand as Created on the board.** Their work was delivered and nobody has closed or returned them. The move changes nothing about that. Closing them afterwards is one record each, by whoever commissioned them.
4. **The Owner's yes names two values.** The program prints both, and line ends don't count. The second changes with every added name.

| File | SHA-256 |
|---|---|
| `move.ts` | `5a30cd1f5988d5814946c71da013e607c99dbabb4514108fdfe0ac4668a0fd3e` |
| `names.json` | `6b10b38dff3c7619fb8af7ecdf4daa42473267fc807696328ba077feb1df37e1` |

## To repeat it

In a clone with both queues fetched, on Node 24, with the commit above checked out:

```
node --test delivery/*.test.mjs delivery/*.test.ts delivery/queue/*.test.ts
MOVE_CLONE=<this clone> node --test queues/move/move.test.ts
node queues/move/trial.ts <this clone> <the commit> <new folder> <the three commits at the top of trial.md>
```

With those three commits `trial.md` comes out the same, but for the line that names the machine.

---

# The new post, built and tried

*The first build, of 29 December, kept as it was written. Its numbers and hashes are of that day. Commission company/34. It carries out [the approved plan](../implementation.md), steps 1 to 3. **Nothing is live:** no queue was moved, no ruleset touched, nothing landed. Each of those needs a yes of its own.*

| | What | For |
|---:|---|---|
| 1 | [`1-tools.patch`](1-tools.patch) | `rigging/queue-tools`. New code that nobody uses yet |
| 2 | [`2-switch.patch`](2-switch.patch) | `rigging/queue-switch`, on top of the first. From here only the new form counts |
| 3 | [`../move/move.ts`](../move/move.ts) with [`names.json`](../move/names.json) | the Postmaster's one-time move. It is never delivered to `repertoire` |
| | [`trial/`](trial/trial.md) | what happened on the copy, the account of every old text, and the board afterwards |

Both patches are made on `repertoire` at `89c8728d`. The first gives the tree `9f357268…`, both together `dd26b127…`.

## The two proofs

**1. Two registrations, one issue number.** *playhouses-andersen* and *playhouses-andersen-personas* both stand on issue 500. Each gets its own commission, `playhouses/andersen/the-house` and `playhouses/andersen/the-personas`, with its own identity. Both keep the number as history: `formerly: "issue 500, registration playhouses-andersen-personas"`. The same holds for all 13 open registrations on their 12 issues.

**2. The letters land and the commissions stall.** On the copy the letters landed first. Then a letter, a claim and a new commission arrived in the old form. The program went on from there: it moved the letter and the claim, and named the new commission because nobody had chosen a place for it. With a place it moved that one too. A step whose number was already taken was named and left alone. Afterwards both queues landed through the real check, and every text was accounted for.

## How the move keeps its promises

- **Every old text stays word for word** below its new envelope. The program compares all of them again from the bytes before it writes, and also who answers whom, who still waits, and where each commission stands. One difference, and it writes nothing. We broke it on purpose in four ways, and the program or its reader refused each.
- **The same state gives the same result on every machine.** An identity follows from the old name and text. So `node move.ts verify <commit> --names names.json` makes the move again and compares.
- **It can run as often as needed.** What has been moved is left alone, and only what came later is taken.
- **It never pushes.** It makes one local plain commit and prints the command. If somebody was faster, Git refuses, and one runs it again.
- **It guesses nothing.** What can't be moved stays, is named with its reason, and the program ends with an error.
- **After a landing the field `formerly` is closed.** A late old text then comes in without it. Its old name stands in the commit message and in `node move.ts account <letters|commissions>`.

## To repeat it

In a clone with both queues fetched, on Node 24:

```
git switch --detach 89c8728d483d7bb53e584bd6786169c32e153f85
git apply --index 1-tools.patch        # then the tests
git apply --index 2-switch.patch       # then the tests
git commit -m "the switch"
node --test delivery/*.test.mjs delivery/*.test.ts delivery/queue/*.test.ts
MOVE_CLONE=<this clone> node --test queues/move/move.test.ts
node queues/move/trial.ts <this clone> HEAD <new folder> <the three commits at the top of trial.md>
```

With those three commits `trial.md` comes out the same, but for the line that names the machine.

## What differs from the plan

- **The old name of a registration's commission** holds the issue *and* the registration, since one number can stand for two.
- **`delivered` can't follow `delivered`, as today.** The new step for an improved version is `reworked`.
- **The commissions for registrations are written by the Impresario to the Impresario,** carried by the Postmaster, so that nobody else can claim a house by accident. Say if you want another seat there.
- **The board opens from the tools on `repertoire`,** also when a queue starts it. It needs the workflow file on the queue branch, which comes with the first merge of `repertoire` into the queue.

## What was checked, and what wasn't

| | |
|---|---|
| Patch 1 | 793 tests, 752 passed, none failed, 41 skipped as before |
| Patch 2 | 786 tests, 745 passed, none failed, 41 skipped as before |
| The move | 8 tests of its own, and the trial twice with the same result |
| **Windows** | not checked by us |
| **GitHub itself** | not tried: the board's page, and that the ruleset asks for the newest `repertoire`. The copy ran the real delivery check, but no GitHub |

## Before the live move

1. **The Impresario confirms [`names.json`](../move/names.json).** The first seven places are the approved ones, the others are our proposal. A commission that comes after today needs a line there.
2. **The BASS evaluation of the Playwright (issue 363) is still registered as open.** If nobody wants it, its registration is better withdrawn first.
3. **The Owner's yes names two values:** the SHA-256 of the program and of `names.json`. The program prints both, and line ends don't count.

| File | SHA-256 today |
|---|---|
| `move.ts` | `5a30cd1f5988d5814946c71da013e607c99dbabb4514108fdfe0ac4668a0fd3e` |
| `names.json` | `d9141644b54604de5c15e2940bdb854612b1940647c45789a77c1c5161db5c62` |
