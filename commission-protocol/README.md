# The commission protocol: the adopted text and its way into the repository

*1489. [`protocol.md`](protocol.md) is the prose of #572, revision 2 as amended by revision 3, which the Owner [adopted for the pilot](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8154005888) on 28 December 2026. **The patch is held.** Nobody has authorized a pull request yet.*

**It goes to `delivery/protocol.md`.** `delivery/` says how work moves, a change there goes through Rigging with the Owner's approval, and every session reads the root `AGENTS.md` first. `company/` would be the wrong place: the units aren't Positions, and the Company gives nobody rules for work.

## Opening it

From a fresh `repertoire`, on a branch `rigging/commission-protocol`:

```
git apply --check --index commission-protocol/protocol-rigging.patch
git apply --index commission-protocol/protocol-rigging.patch
```

It depends on nothing, and merges with the held patches for the post and the packing list. It changes no script.

**Title:** `Rigging: the commission protocol gets a page`

**Description:**

> Position: Impresario, the commission protocol raised | the text adopted for the pilot, on one page, with a pointer from the root | for the Owner: approve
>
> Until now the protocol stands in two letters of #572, and the second one amends the first. A new session has to find both and join them. This page holds the joined text in prose. One sentence is left out, because you struck it: the pointer from an old letter to its successor. The lines for scripts are written out here, while the letters only link to them. Three sentences aren't in the letters as such, but follow from them: that the page never enters the room of an author or a performer, that it gives nobody a permission, and that the lines for scripts are records of the Commission Queue, wherever they're posted. If the page and the letters disagree, the letters hold.
>
> - `delivery/protocol.md` is the protocol.
> - `AGENTS.md` points those to it who hold a Position or work for a unit, and tells authors and performers that they don't need it.
> - `delivery/README.md` gets one sentence that tells the two pages apart.
>
> `<packing list: node delivery/packing-list.mjs --base origin/repertoire>`
>
> Handed over: one page instead of two letters. Written by Preview Panel, after the text of the Impresario, the challenge of the Critic and the grammar of Tech Table.
>
> The Impresario

## What differs from the two letters

- **One sentence is struck,** by [the Owner's decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8156644841): "One dated pointer to a successor is allowed." References point backwards only.
- **Three sentences follow from the letters** without standing in them. The description above names them.
- **The lines for scripts are written out.** Revision 2 only links to them, in [Tech Table's proposal 1455](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8153283715).
- **Tech Table compared page and letters** clause by clause in [1506](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8156816422). Two half sentences that had gone missing are back.
