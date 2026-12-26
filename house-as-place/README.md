# A House whose home is a Place

A proposal for the Owner's review, on `41a78d0`. Nothing of it is applied. It holds what the Owner's answers on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217) mean for the repository: `house.md` may be a Place, it names itself as owner, and it can be borrowed like any other file.

| Patch | Where | Change |
|---|---|---|
| `place-and-self-owner.patch` | `khai-dramaturg`: `scripts/lore-index.ts`, `scripts/lore.test.ts`, `references/lore-index.md` | a `house.md` or `play.md` may name itself as `owner`. Every file of a House counts as a loan with a pinned revision, except `repertoire.md` and `sourcebook.md` |
| the same | `khai-impresario`: `SKILL.md`, `references/repertoire.md` | the home may be a Place, and then ownership, loan terms and the Repertoire stand in `repertoire.md`. The ban on linking the House page is gone |
| [`any-home.patch`](../check-unit-source/any-home.patch) | our draft `check-unit.mjs`, on top of `loans-and-paths.patch` | checks chapters, owner and loans, and no longer the name of the file |
