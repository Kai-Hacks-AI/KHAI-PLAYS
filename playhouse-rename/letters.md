# The letters of steps 4 and 5 (1444)

One for each pull request, in this order. What isn't known yet stands in angle brackets and is filled in on the day. The packing list comes from `delivery/packing-list.mjs`, or by hand until #580 has merged. The order and the commands are in [`manifest-day.md`](manifest-day.md).

## A. `rigging/playhouse-template-test`

> RIG: the template test follows the Dramaturg into the new name (#550)
>
> Position: Impresario, template test for the rename proposed | one test changes, no rule does | for the Owner: approve
>
> **With this approved, the rename of the Skills can't turn the policy tests red.** Test 8 expects today that the Dramaturg doesn't know `playhouse.md` yet. After step 5 it does. The test now asks the Dramaturg which of the two is true and holds it to that.
>
> It passes before and after step 5, 23 of 23 on both sides. Without it, one of the 23 fails after step 5.
>
> <packing list: `delivery/check-templates.test.mjs`, +6 / −4, patch `4-template-test.patch` with SHA-256 `6525a736ed3140ccf8e3ffc5c56af336d293a4c1e25a5e2d0624a4e368984f2d`; base and head; checks at this head>
>
> For the Owner, one test that keeps its eyes open. The Impresario

## B. `rigging/playhouse-rename-manifest`

> RIG: the list of files for the rename of five Skills (#550)
>
> Position: Impresario, manifest for rename step 5 proposed | 5 Skills, 20 files, each with its content before and after | for the Owner: approve the list
>
> **With your approval it is fixed which files the rename may touch, and what each will hold afterwards.** Nothing changes yet. The checker refuses a Casting that differs from this list in one byte.
>
> - **The five:** Playwright, Director, Dramaturg, Impresario and Propsmaster. The Intendant Skill follows later and brings the new words with it.
> - **The words:** Scene Shop's of 1105, which you approved with the order of #550.
> - **It goes stale** if one of these 20 files changes on `repertoire` before the Casting. Then a new list is made.
>
> <packing list: `delivery/transitions/playhouse-rename.json`, copied from `ready/playhouse-rename.transition.json`, which `make-transition.mjs` made from `5-skills.patch` on `f068512`; blob `c5e7524d425c1a4880473b2724afaeff27865d18`; base and head; `manifest.mjs verify` at this head>
>
> For the Owner, the list before the paint. The Impresario

## C. `commission/playhouse-rename`

> REGISTER: House becomes Playhouse in five Skills (#550, step 4)
>
> Position: Impresario, rename registered | one record that names the list | for the Owner: approve
>
> **With your approval the rename has its commission, and its Rehearsal can begin** at `rehearsal/opera/playhouse-rename`. The record names the list of step B and nothing else.
>
> <packing list: `delivery/commissions/playhouse-rename.json`; base and head>
>
> For the Owner, one line in the book. The Impresario

## D. `workshop/opera/playhouse-rename/cast`

> CAST: House becomes Playhouse in five Skills (#550, step 5)
>
> Position: Impresario, rename of five Skills proposed | 20 files, exactly as listed | for the Owner: review the words
>
> **With this approved, all five Skills say Playhouse, look for `playhouses/` and know `playhouse.md`.** An author who asks the Playwright for a place in a Playhouse gets the right folder, and the Dramaturg finds it.
>
> **What keeps the word "house":** an audience, a theatre building, a family home, and a historical title such as *Haus Savigny*. Frozen evidence and old commissions keep their names.
>
> **What stops working:** `houses/` and `house.md`. Nothing was ever written there.
>
> Dramaturg 26 of 26 tests and Playwright 124 of 124, typechecks clean.
>
> <packing list: 20 files; base and head; checks at this head>
>
> For the Owner, a P on every door. The Impresario

## E. `workshop/opera/playhouse-rename/close`

> CLOSE: the rename is ready to open (#550)
>
> Position: Impresario, rename closed | the spent mark, nothing else | for the Owner: approve
>
> **With this approved, nothing can be added to the rename any more before it opens.** The 20 files stay as you approved them in <PR of D>.
>
> <packing list: `delivery/commissions/playhouse-rename.json`; base and head>
>
> For the Owner, the paint is dry. The Impresario

## F. The Opening

> OPEN: House becomes Playhouse in five Skills (#550)
>
> Position: Impresario, Opening of the rename proposed | the 20 files as you approved them in <PR of D> | for the Owner: approve, or say what is missing
>
> **With your approval the name is in the repertoire, and every new session works with it.** Nothing has changed since the Casting. The checker compared all 20 files with the list.
>
> **Behind it stand** the first Openings of both Playhouse Companies, the Princess Plays and the new names in *The Meeting*. Each comes to you on its own.
>
> <packing list: 20 files and the record; base and head; checks at this head>
>
> For the Owner, a house with your letter on it. The Impresario
