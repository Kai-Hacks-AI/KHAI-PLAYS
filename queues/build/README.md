# The new post, built and tried

*Commission company/34. It carries out [the approved plan](../implementation.md), steps 1 to 3. **Nothing is live:** no queue was moved, no ruleset touched, nothing landed. Each of those needs a yes of its own.*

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
