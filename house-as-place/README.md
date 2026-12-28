# A House or a Play that owns itself, and loans of every file

A proposal for #512, begun on `41a78d0`. The first two patches for the Dramaturg are in #521. It holds what the Owner's answers on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217) and [#512](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/512) mean for the repository: `house.md` may be a Place, `house.md` and `play.md` name themselves as owner, and every file of a House or a Play can be borrowed.

| Patch | Change |
|---|---|
| `dramaturg.patch` | the index accepts that a `house.md` or `play.md` names itself. Every file of a House counts as a loan with a pinned revision. It still left out `repertoire.md` and `sourcebook.md`; the next patch ends that. A Play lends in the same way. **One rule for links (v3): a link navigates and front matter composes,** for every type of file. Older files declare a loan with a line that begins with `Uses` |
| `playwright.patch` | the object check accepts `owner` on a Play, and the Skill and its Play reference ask for it |
| `impresario.patch` | the home may be a Place, and then ownership, loan terms and the Repertoire stand in `repertoire.md`. The ban on linking the House page is gone |
| `records-follow-the-rule.patch` | on top of `dramaturg.patch`: `repertoire.md` and `sourcebook.md` are no exception any more. **Chosen by the Owner on [#521](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/521#issuecomment-8129220380)** and applied there at `8fade37` |
| `records-by-declaration.patch` | the variant that was not chosen. Kept for the record, not to be applied |
| `dramaturg-must.patch` | **replaced by [`8-require.patch`](../playhouse-rename/8-require.patch) for the name Playhouse.** Last, on `8fade37`: the index reports a `play.md` or `house.md` without an owner, once it keeps its relations in the front matter. That includes the `play.md` of a Pattern, so each of them needs its `owner` line first |
| [`any-home.patch`](../check-unit-source/any-home.patch) | our draft `check-unit.mjs`, on top of `loans-and-paths.patch`: it checks chapters, owner and loans, and no longer the name of the file. It gives a hint, not a failure, when *Arc* or *Company* links a file that `uses:` doesn't name |

The Owner chose option A on [#512](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/512). `impresario.patch` and `playwright.patch` also hold Scene Shop's sentences of 1047, word for word. The rest of the Playwright guidance follows after them, in [`voice-amendments/after-512`](../voice-amendments/after-512).
