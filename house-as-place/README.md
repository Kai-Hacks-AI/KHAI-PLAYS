# A House or a Play that owns itself, and loans of every file

A proposal for #512, on `41a78d0`. Nothing of it is applied. It holds what the Owner's answers on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217) and [#512](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/512) mean for the repository: `house.md` may be a Place, `house.md` and `play.md` name themselves as owner, and every file of a House or a Play can be borrowed.

| Patch | Change |
|---|---|
| `dramaturg.patch` | the index accepts that a `house.md` or `play.md` names itself. Every file of a House counts as a loan with a pinned revision, except `repertoire.md` and `sourcebook.md`. A Play lends in the same way, but only through front matter: a plain link to a Play borrows nothing |
| `playwright.patch` | the object check accepts `owner` on a Play, and the Skill and its Play reference ask for it |
| `impresario.patch` | the home may be a Place, and then ownership, loan terms and the Repertoire stand in `repertoire.md`. The ban on linking the House page is gone |
| `dramaturg-must.patch` | last, on top of `dramaturg.patch`: the index reports a `play.md` or `house.md` without an owner, once it keeps its relations in the front matter |
| [`any-home.patch`](../check-unit-source/any-home.patch) | our draft `check-unit.mjs`, on top of `loans-and-paths.patch`: it checks chapters, owner and loans, and no longer the name of the file |
