# Six stored texts become references

Item 1556 (a), for the Impresario. **Six copies of four literary texts leave the current tree, and a small study takes their place that names each text and can bring its exact bytes back.** The Owner [approved this](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158700243). Every pull request here still needs a review of its own.

## The route, in seven steps

Every branch, command and expected value stands in [step by step](step-by-step.md).

| | Branch into | What |
|---|---|---|
| 1 | `commission/literary-sources` into `repertoire` | [the registration](ready/literary-sources.record.json) of a new study |
| 2 | Casting, Closing, Opening of `rehearsal/opera/literary-sources` | [the four files of the study](study), under `playmaking/opera/evaluation/literary-sources/`. Closing: [the spent record](ready/literary-sources.record-spent.json) |
| 3 | `rigging/six-copies` into `repertoire` | [the patch](patches/1-six-copies-may-leave.patch): the delivery check lets exactly these six copies go |
| 4 | `rigging/third-party-copies-list` into `repertoire` | [the list](ready/third-party-copies.transition.json), as `delivery/transitions/third-party-copies.json`, alone |
| 5 | `commission/third-party-copies` into `repertoire` | [its registration](ready/third-party-copies.record.json) |
| 6 | Casting into `rehearsal/opera/third-party-copies` | the six files are deleted, nothing else |
| 7 | Closing with [the spent record](ready/third-party-copies.record-spent.json), then Opening | |

**Steps 1 and 2 can go at any time** and remove nothing. Nothing is lost if the rest waits or is refused.

## Why a Casting alone can't do it

All four evaluations are on the closed list of the delivery check. It refuses a registration for them, and it refuses any change to a file in them, on every route. That is right, and it stays.

**The patch adds one exception, and it is as narrow as we could make it:** six paths, each with the exact blob that may go, and only through a transition. The check still refuses to remove any other file of a closed study, to change one of the six, to remove a listed path with other bytes, or to bring a copy back in any way but the reversal of the same list.

**It touches a protection, so the Owner should see that sentence in the pull request** and not only the approval of the removal.

## Before step 6

The page of each text has to be opened once. Our container can't reach `de.wikisource.org`. On a machine that can, in a clone after step 2:

```
node playmaking/opera/evaluation/literary-sources/sources.mjs check
node playmaking/opera/evaluation/literary-sources/sources.mjs compare faust-i-1808
node playmaking/opera/evaluation/literary-sources/sources.mjs compare khm-001-1857
node playmaking/opera/evaluation/literary-sources/sources.mjs compare glocke-1800
node playmaking/opera/evaluation/literary-sources/sources.mjs compare lenz-1879
```

`compare` lists each line that it doesn't find on the page. The two lines on top of *Der Froschkönig* and its page markers were added when the text was prepared, so they are expected there. Anything else is looked at before a copy is removed.

## What stays true for the old runs

- **The hash of each text stands in 20 records** of the five evaluations that used them. None of these records changes, and `check` reads all 20.
- **The exact bytes stay in the history,** which nobody rewrites. `get` fetches them, also in a shallow clone, and refuses bytes with another hash.
- **Some old pages link to a text beside them.** After the removal these links lead nowhere until `get` is run in the clone. The pages are evidence, so they aren't touched.
- **Whoever repeats a check of an old definition** runs `get all .` first and deletes the copies afterwards.
