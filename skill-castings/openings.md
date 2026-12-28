# The Playwright and Director Skills: the way to their Openings (1241)

Each `<…>` is filled in on the day. The files and counts are from a dry run on `repertoire` at `f924fd4` with the real route checker, in which every step passed.

## The order

| | Pull request | Into | Whose approval |
|---|---|---|---|
| 1 | the two withdrawals #566 and #567, in either order | `repertoire` | the Owner |
| 2 | Playwright: Closing #564 | its Rehearsal | the Owner |
| 3 | Playwright: Sync | its Rehearsal | the Owner |
| 4 | **Playwright: Opening** | `repertoire` | the Owner |
| 5 | Director: Casting #561 | its Rehearsal | the Owner |
| 6 | Director: the answer on Promptbooks (1200). After a yes, `director-promptbook-authority.patch` as a second Casting. After a no or a "later", nothing | its Rehearsal | the Owner |
| 7 | Director: Closing | its Rehearsal | the Owner |
| 8 | Director: Sync | its Rehearsal | the Owner |
| 9 | **Director: Opening** | `repertoire` | the Owner |

- **The Playwright Skill goes first,** because the Grimm Play waits for it and not for the Director Skill. The Opening of the Grimm lens can come between 4 and 7.
- **A Sync comes last before its Opening.** Every merge into `repertoire` makes it stale. So #566, #567 and #554 go before a Sync or after the Opening, and never between them.
- **One Opening is open at a time,** lenses included. Someone else than its approver merges the Sync.
- **Step 6 saves a whole round.** After the Closing, a Promptbook change needs a new registration, Casting, Closing, Sync and Opening.
- **Rename step 5 waits for both Openings.** The Rehearsal branches are deleted after their Opening.
- `playwright-558-other-owners.patch` and `playwright-no-card.patch` come too late for this commission once #564 is merged. They fit into the next change of the Playwright Skill.

**The two Openings have their final letters in [`opening-letters/`](../opening-letters). They replace texts 4 and 9 below.**

## The texts

### 3. Playwright, Sync

`workshop/opera/khai-playwright-forces/sync-<sha7>` into `rehearsal/opera/khai-playwright-forces`

> SYNC: khai-playwright-forces with repertoire `<sha7>`
>
> **Sync** of the closed Rehearsal with `repertoire` at `<sha7>`. The merge commit is `<…>`. Its first parent is the Rehearsal and its second is `repertoire`.
>
> It changes no file of the Playwright Skill. Everything outside the Skill is as on `repertoire`, except the used-up mark of the registration. The Opening follows. Land it with a merge commit.

### 4. Playwright, Opening

`rehearsal/opera/khai-playwright-forces` into `repertoire`

> OPEN: the Playwright Skill composes forces, not outcomes (#553)
>
> **From here on, every Playwright works with this wording.** A Play names forces, costs and what can bring it to a stop, and lists no endings. A Persona has agency and feelings of its own.
>
> **What lands:** eight files of the Skill, as you approved them in #558 at `96c82d9`, and the used-up mark of the registration. Nothing has changed since.
>
> **What it changes for work under way:** the authorizations of the Princess Plays and Playhouses name the files of this Skill with their hashes. They are stamped only after this Opening. Finished work and records of tests stay as they are.
>
> **Checks:** <Playwright tests …, type check …, route check: Opening>. No model has tried this wording.
>
> Your approval opens the Skill. It authorizes no session, no Performance and no Publication.

### 6. Director, second Casting, only after the Owner's yes to 1200

`workshop/opera/khai-director-forces/promptbooks` into `rehearsal/opera/khai-director-forces`

> CAST: the Promptbook is the one source of who gets what (#553)
>
> **Casting** of your decision on 1200 (<link>). The exact words are new and yours to judge.
>
> | File | What is new |
> |---|---|
> | `references/promptbook.md` | who receives what stands in the Promptbook alone, and each participant's part is taken from it and never edited. Participants have their own words, and a fixed line needs a written reason. The criteria of a test stay out of the Performance |
> | `SKILL.md`, `references/performance.md` | "card" goes. It was never a type |
>
> The patch is `skill-castings/director-promptbook-authority.patch`, SHA-256 `<…>`. <Checks>. No model has tried this wording. Closing and Opening come separately.

### 7. Director, Closing

`workshop/opera/khai-director-forces/close` into `rehearsal/opera/khai-director-forces`

> CLOSE: khai-director-forces (#553)
>
> **Closing Casting.** It adds only `,"spent":true` to `delivery/commissions/khai-director-forces.json`. The work was cast in #561 <and #…>, which the Owner approved at `<…>`. The Sync and the Opening follow.

### 8. Director, Sync

As the Sync of the Playwright Skill, with `khai-director-forces`.

### 9. Director, Opening

`rehearsal/opera/khai-director-forces` into `repertoire`

> OPEN: the Director protects what pulls at a Persona (#553)
>
> **From here on, a Director protects what pulls at a Persona and doesn't decide how it ends.** <With the second Casting: The Promptbook is the one source of who gets what, and performers have their own words.>
>
> **What lands:** `SKILL.md`, `references/agent.md`, `references/promptbook.md` <and `references/performance.md`>, as you approved them in #561 <and #…>, and the used-up mark of the registration.
>
> **Two things to know:** no check reads a Promptbook yet, so a Director compares with the template by hand (#565). And no model has tried this wording. Performances directed before keep their record as it is.
>
> **Checks:** <the route check: Opening; `shared.json` and its copy untouched>.
>
> Your approval opens the Skill. It authorizes no session, no Performance and no Publication.
