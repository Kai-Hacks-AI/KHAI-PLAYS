# The new post, rebuilt on today's default branch

*Commission company/146, 30 December, brought current on 31 December, 18:10 Copenhagen. It replaces the build of company/34, which [stands below](#the-new-post-built-and-tried). **Nothing is live:** no queue was moved, no ruleset touched, nothing landed. Each needs the Owner's yes.*

| What | Where |
|---|---|
| The switch, for `rigging/queue-switch` | commit `4a638aa218c4d4d7077c8d5d2f5e5627153a9265`. It holds the first commit, `0696f51286896415090c50d50d163af3f4f65174`, a merge that takes in `repertoire` at `a78116ca`, and one small rule for a handover. Land it with a merge commit |
| The Postmaster's one-time move | [`../move/move.ts`](../move/move.ts), unchanged since the first trial. It is never delivered to `repertoire` |
| Every place, for the Impresario to confirm | [`../move/names.json`](../move/names.json), 157 commissions and 25 open registrations |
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

## What came in on 31 December

| | How |
|---|---|
| **Sending by pull request** (company/153) | A pull request into the letter queue, from any branch of this repository, brings new letters in the new form, all from one sender, and nothing else. They are judged with the letters that are there: identities, answers, replacements. **A letter of somebody else that can't be read stops nobody from sending.** Who writes down another's words counts as the sender. The queue of engagements asks what it asked before. Its tests moved over with their cases, and a few were added |
| **The watch through files** (company/151) | The fetcher and the inboxes stay as the Postmaster built them, and the guide describes them. The stopgap watch and its mailbox are taken out, because they would go deaf without a word |
| **What the delivery check took over from Tech Table** (company/152) | Untouched, with its tests |
| **A letter from a seat to itself** | New. The outgoing Intendant handed over to the next one that way, and the new post refused it, so the letter queue couldn't have landed. Now such a letter passes if it is a handover: alone, and without a wish, because a wish to oneself could never be answered |

**Every seat reads its post once after the switch.** No inbox names the letters that were moved. The guide says so.

[`watch-after-switch.patch`](watch-after-switch.patch) isn't used. The Owner decided for the watch through files.

## What was checked

| | |
|---|---|
| Delivery tests, Linux, Node 24 | 890 tests, 846 passed, none failed, 44 skipped as before |
| The delivery check on this commit | passes as Rigging |
| The move's own tests, against this switch | 8 of 8 |
| The trial on a copy of both queues | on today's queues. 445 letters and 530 records moved, none left, every text word for word. 25 open registrations got a commission each. A first run stopped at the handover letter, and that is how it was found |
| **Windows** | not checked by us |
| **GitHub itself** | not tried: the page of the board, the ruleset that allows merge commits only, and a letter sent by pull request in the new form |

## Before the live move

1. **The Impresario confirms the names.** The places for company/46 to company/157 and for twelve registrations are new. They are our proposal. A commission that comes after company/157 needs a line, and so does a new registration. The program names each one that has no place, and leaves it where it is.
2. **The registration `khai-playwright-bass-1` is still open** (issue 363). Its holder keeps or withdraws it. If it is withdrawn before the move, it simply gets no commission.
3. **146 commissions stand as Created on the board.** Their work was delivered and nobody has closed or returned them. The move changes nothing about that. Closing them afterwards is one record each, by whoever commissioned them.
4. **The Owner's yes names two values.** The program prints both, and line ends don't count. The second changes with every added name.

| File | SHA-256 |
|---|---|
| `move.ts` | `5a30cd1f5988d5814946c71da013e607c99dbabb4514108fdfe0ac4668a0fd3e` |
| `names.json` | `fd414c85fd553454272dac0a894f99c295447b113d80127679e6e9a16a02f689` |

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
