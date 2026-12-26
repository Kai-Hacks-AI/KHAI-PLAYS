# A House whose home is a Place: the changes it needs

A proposal for review, on `41a78d0`. Nothing of it is applied. `place-and-self-owner.patch` holds what the Owner's two answers on [#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217) mean for the repository: `house.md` may be a Place, and it names itself as owner.

| File | Change |
|---|---|
| `khai-dramaturg/scripts/lore-index.ts` | a `house.md` or `play.md` may name itself as `owner`, and a borrowed `house.md` counts as a loan with a pinned revision |
| `khai-dramaturg/scripts/lore.test.ts` | one test for both |
| `khai-dramaturg/references/lore-index.md` | the same in words |
| `khai-impresario/SKILL.md`, `references/repertoire.md` | the home may be a Place, and then ownership, loan terms and the Repertoire stand in `repertoire.md` |
