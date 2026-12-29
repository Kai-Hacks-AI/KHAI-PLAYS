# The trial of the move

Copied: `repertoire` at `89c8728d483d7bb53e584bd6786169c32e153f85`, `queue/communication` at `5ccc00de0749c91a0a5493f981b4e6fe62b4e257`, `queue/commission` at `f34f020b37f4e6891035bef56fb209714ae2652e`. The switch has the tree `dd26b127c483065f06ec2ff1b4bb599242bfb002`. Node v24.24.0 on linux.

## 1. The switch lands, and the old form can't

- queue/communication: `Delivery route refused: The letter "company/post/critic/2026-12/29-impresario-1.md" can't be delivered. Its path isn't company/post/<year>/<month>/<day>/<time>-…`
- queue/commission: `Delivery route refused: The record "delivery/items/company/1/1.md" can't be delivered. Its path isn't delivery/items/<scope>/<name>/<number>.md, with a scope th…`

## 2. The letters move, and two late ones come in between

- A letter in the old form was pushed after the program had run. Git refused the moved state, and nothing was overwritten.
- A second run took it in: 99 letters moved, none left.
- An answer in the old form came after the move. A third run moved only that one, and it leads to the letter it answers.
- A fourth run found nothing to do.
- Made again from its parent: `The same tree and the same account, 879ab8a3476dc09e942810cbce4df5cfda49aa38.`

## 3. The commissions move

- 127 records moved, none left. New, for open registrations: 13.
- Made again from its parent: `The same tree and the same account, 9994cb8f1b45d8747926216e0d62fec788cc230e.`
- queue/communication: all 98 old texts are there word for word, no other file differs from `repertoire`, and the old commits are still in its history.
- queue/commission: all 127 old texts are there word for word, no other file differs from `repertoire`, and the old commits are still in its history.

## 4. First proof: two registrations with one issue number

| Registration | Issue | Its commission | Identity | formerly |
|---|---:|---|---|---|
| khai-playwright-bass-1 | 363 | `playmaking/opera/skills/khai-playwright/bass-evaluation` | `b95915cd-1e7c-4e88-96b8-1af32cb47c00` | "issue 363, registration khai-playwright-bass-1" |
| patterns-andersen | 412 | `patterns/andersen/registered-work` | `cda33706-b119-4da4-b899-55768e291174` | "issue 412, registration patterns-andersen" |
| patterns-cultures | 373 | `patterns/cultures/registered-work` | `f9aa2987-04ce-42d5-aee3-6f90da0d81c6` | "issue 373, registration patterns-cultures" |
| patterns-grimm | 411 | `patterns/grimm/registered-work` | `ef07dc73-55c8-43ce-9229-5077e3813904` | "issue 411, registration patterns-grimm" |
| patterns-language | 371 | `patterns/language/registered-work` | `7df8a8b2-e6ee-4200-9ed6-17420f70cab5` | "issue 371, registration patterns-language" |
| patterns-tongues | 372 | `patterns/tongues/registered-work` | `e28754a6-e1b7-438e-a433-121ff7529410` | "issue 372, registration patterns-tongues" |
| playhouses-andersen-personas | 500 | `playhouses/andersen/the-personas` | `a6c47b9b-1ff8-4e1f-9ffc-790e269c52c3` | "issue 500, registration playhouses-andersen-personas" |
| playhouses-andersen | 500 | `playhouses/andersen/the-house` | `3ffbdead-794a-44cd-a1ce-d142e373687e` | "issue 500, registration playhouses-andersen" |
| playhouses-grimm | 499 | `playhouses/grimm/the-house` | `d19d341e-2c7c-4e37-9dd2-e71b7edbc537` | "issue 499, registration playhouses-grimm" |
| plays-andersen-play | 504 | `plays/andersen-play/the-play` | `33d15557-4547-4cca-bf3d-37ddc6bc4341` | "issue 504, registration plays-andersen-play" |
| plays-grimm-play | 503 | `plays/grimm-play/the-play` | `ab42a434-4fbc-4c11-9de9-c7c69c7bb5a4` | "issue 503, registration plays-grimm-play" |
| plays-meeting-1845 | 505 | `plays/meeting-1845/the-play` | `c80e443a-3862-4eea-82c9-a0903f8f0792` | "issue 505, registration plays-meeting-1845" |
| session-runner | 613 | `playmaking/opera/skills/khai-flyman/session-runner` | `4a5ed621-f04c-4b54-98cd-7177400aaafc` | "issue 613, registration session-runner" |

13 open registrations, 12 issues, 13 commissions. The two of issue 500 have one commission each, and both keep the number in `formerly`.

## 5. Second proof: the letters land, and the commissions stall

- The check says: `Delivery route passed: Post.`
- The letters have arrived. The commissions still wait. Their queue lacks the newest default branch now, and the ruleset of GitHub asks for that before a merge.
- A letter in the old form came after the landing. It was moved without `formerly`, which the check now refuses, and the commit and the account keep its old name.
- A claim and a new commission in the old form came as well. The claim was moved to its commission. The new one was named and stayed, because nobody had chosen its place:

  `- delivery/items/company/46/1.md: It needs a place. Add "company/46" to the names.`
- With a place for it the program went on where it had stopped, and moved only that one.
- The same step once more, with a number that was taken:

  `- delivery/items/company/41/2.md: company/position-writing-wing has another record 2 already.`
- The check says: `Delivery route passed: Items.`
- The check says: `Delivery route passed: Post.`
- Then the commissions landed, and the late letter after them.

## 6. Everything is accounted for

- letters: 104 texts: 101 moved, 0 still in the old form, 3 changed or taken out before.
- commissions: 131 texts: 129 moved, 0 still in the old form, 2 changed or taken out before.
- The board, twice the same: | Commissioned (19) | Claimed (3) | Created (37) | Closed (0) |
