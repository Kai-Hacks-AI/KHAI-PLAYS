# The trial of the move

Copied: `repertoire` at `a78116ca34e4702c52e4cde009ab5b949ec5d0fd`, `queue/communication` at `0f2e722f1b13c990c1ff30faf690e7545fb97e83`, `queue/commission` at `66ed1bb664aaea7e54dc203aaccc8a6326328e8b`. The switch has the tree `e2e0f456e67bfcfa6f591f3c9dbdd9c62b2c3c8f`. Node v24.24.0 on linux.

## 1. The switch lands, and the old form can't

- queue/communication: `Delivery route refused: The letter "company/post/critic/2026-12/29-impresario-1.md" can't be delivered. Its path isn't company/post/<year>/<month>/<day>/<time>-…`
- queue/commission: `Delivery route refused: The record "delivery/items/company/1/1.md" can't be delivered. Its path isn't delivery/items/<scope>/<name>/<number>.md, with a scope th…`

## 2. The letters move, and two late ones come in between

- A letter in the old form was pushed after the program had run. Git refused the moved state, and nothing was overwritten.
- A second run took it in: 445 letters moved, none left.
- An answer in the old form came after the move. A third run moved only that one, and it leads to the letter it answers.
- A fourth run found nothing to do.
- Made again from its parent: `The same tree and the same account, a96ce6cc2dcaa2ce76f9b8c651c5c2361f68185c.`

## 3. The commissions move

- 530 records moved, none left. New, for open registrations: 25.
- Made again from its parent: `The same tree and the same account, a748baf846f13f6a5da2f92721c3a9d88c8d652e.`
- queue/communication: all 444 old texts are there word for word, no other file differs from `repertoire`, and the old commits are still in its history.
- queue/commission: all 530 old texts are there word for word, no other file differs from `repertoire`, and the old commits are still in its history.

## 4. First proof: two registrations with one issue number

| Registration | Issue | Its commission | Identity | formerly |
|---|---:|---|---|---|
| company-dramaturg | 581 | `company/registered-dramaturg` | `5867def1-0922-4741-a469-b8fdaf986d3a` | "issue 581, registration company-dramaturg" |
| company-impresario | 613 | `company/registered-impresario` | `3c2fd5cc-ef8e-487a-b640-547efbc416f2` | "issue 613, registration company-impresario" |
| company-personas | 581 | `company/registered-personas` | `417b4583-3029-47fa-8922-79f7b460b3ff` | "issue 581, registration company-personas" |
| company-positions | 613 | `company/registered-positions` | `8c70e3b5-4862-43e4-9b0e-54783a276575` | "issue 613, registration company-positions" |
| critic-first-look | 613 | `company/registered-first-look` | `99c1be38-ad58-4072-b387-27c6ffe4275f` | "issue 613, registration critic-first-look" |
| khai-director-try-a-file | 613 | `playmaking/opera/skills/khai-director/registered-work` | `34dc4de7-3579-480a-a046-6dc20cc5fd7a` | "issue 613, registration khai-director-try-a-file" |
| khai-dramaturg | 613 | `playmaking/opera/skills/khai-dramaturg/registered-work` | `12f8cd33-aa08-4b10-9cfa-9b87f7e4e001` | "issue 613, registration khai-dramaturg" |
| khai-impresario-steer-a-loop | 613 | `playmaking/opera/skills/khai-impresario/registered-work` | `159ad46b-a0af-4b7b-95da-266efba9761d` | "issue 613, registration khai-impresario-steer-a-loop" |
| khai-playwright-bass-1 | 363 | `playmaking/opera/skills/khai-playwright/bass-evaluation` | `b95915cd-1e7c-4e88-96b8-1af32cb47c00` | "issue 363, registration khai-playwright-bass-1" |
| khai-playwright-cut-a-page | 613 | `playmaking/opera/skills/khai-playwright/registered-cut` | `9b9c687a-2b5f-489b-8791-12b8831d5197` | "issue 613, registration khai-playwright-cut-a-page" |
| khai-playwright-prose | 613 | `playmaking/opera/skills/khai-playwright/registered-prose` | `0afc9211-1f07-49b3-acdd-1c0dae7d6cef` | "issue 613, registration khai-playwright-prose" |
| khai-propsmaster | 613 | `playmaking/opera/skills/khai-propsmaster/registered-work` | `8ecdeec6-1ffa-4ffc-8c7d-9c65ed136c95` | "issue 613, registration khai-propsmaster" |
| patterns-andersen | 412 | `patterns/andersen/registered-work` | `cda33706-b119-4da4-b899-55768e291174` | "issue 412, registration patterns-andersen" |
| patterns-cultures | 373 | `patterns/cultures/registered-work` | `f9aa2987-04ce-42d5-aee3-6f90da0d81c6` | "issue 373, registration patterns-cultures" |
| patterns-grimm | 411 | `patterns/grimm/registered-work` | `ef07dc73-55c8-43ce-9229-5077e3813904` | "issue 411, registration patterns-grimm" |
| patterns-language | 371 | `patterns/language/registered-work` | `7df8a8b2-e6ee-4200-9ed6-17420f70cab5` | "issue 371, registration patterns-language" |
| patterns-tongues | 372 | `patterns/tongues/registered-work` | `e28754a6-e1b7-438e-a433-121ff7529410` | "issue 372, registration patterns-tongues" |
| playhouses-andersen-personas | 500 | `playhouses/andersen/the-personas` | `a6c47b9b-1ff8-4e1f-9ffc-790e269c52c3` | "issue 500, registration playhouses-andersen-personas" |
| playhouses-andersen | 500 | `playhouses/andersen/the-house` | `3ffbdead-794a-44cd-a1ce-d142e373687e` | "issue 500, registration playhouses-andersen" |
| playhouses-grimm-personas | 499 | `playhouses/grimm/the-personas` | `7d047cc9-6d3f-4792-b988-11620e4e70c8` | "issue 499, registration playhouses-grimm-personas" |
| playhouses-grimm | 499 | `playhouses/grimm/the-house` | `d19d341e-2c7c-4e37-9dd2-e71b7edbc537` | "issue 499, registration playhouses-grimm" |
| plays-andersen-play | 504 | `plays/andersen-play/the-play` | `33d15557-4547-4cca-bf3d-37ddc6bc4341` | "issue 504, registration plays-andersen-play" |
| plays-grimm-play | 503 | `plays/grimm-play/the-play` | `ab42a434-4fbc-4c11-9de9-c7c69c7bb5a4` | "issue 503, registration plays-grimm-play" |
| plays-meeting-1845 | 505 | `plays/meeting-1845/the-play` | `c80e443a-3862-4eea-82c9-a0903f8f0792` | "issue 505, registration plays-meeting-1845" |
| session-runner | 613 | `playmaking/opera/skills/khai-flyman/session-runner` | `4a5ed621-f04c-4b54-98cd-7177400aaafc` | "issue 613, registration session-runner" |

25 open registrations, 13 issues, 25 commissions. The two of issue 500 have one commission each, and both keep the number in `formerly`.

## 5. Second proof: the letters land, and the commissions stall

- The check says: `Delivery route passed: Post.`
- The letters have arrived. The commissions still wait. Their queue lacks the newest default branch now, and the ruleset of GitHub asks for that before a merge.
- A letter in the old form came after the landing. It was moved without `formerly`, which the check now refuses, and the commit and the account keep its old name.
- A claim and a new commission in the old form came as well. The claim was moved to its commission. The new one was named and stayed, because nobody had chosen its place:

  `- delivery/items/company/158/1.md: It needs a place. Add "company/158" to the names.`
- With a place for it the program went on where it had stopped, and moved only that one.
- The same step once more, with a number that was taken:

  `- delivery/items/company/59/2.md: delivery/view-of-letters-that-wait has another record 2 already.`
- The check says: `Delivery route passed: Items.`
- The check says: `Delivery route passed: Post.`
- Then the commissions landed, and the late letter after them.

## 6. Everything is accounted for

- letters: 450 texts: 447 moved, 0 still in the old form, 3 changed or taken out before.
- commissions: 534 texts: 532 moved, 0 still in the old form, 2 changed or taken out before.
- The board, twice the same: | Commissioned (27) | Claimed (1) | Created (146) | Closed (7) |
