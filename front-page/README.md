# The root front page

*Item 1647, on [Scene Shop's text](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8166229008), which [the Owner approved as the basis](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8166494109). Held until the first house has opened.*

**The page grows with the houses.** It links a house only after that house has opened, whichever comes first, and it doesn't mention the other one before. These are the three pages it can be:

| When | The page |
|---|---|
| Andersen has opened | [read it](example/andersen.md) |
| Grimm has opened first | [read it](example/grimm.md) |
| both have opened | [read it](example/both.md), Scene Shop's text word for word |

**What changes from today:** the visitor meets the Company, the houses and their works first. The table of folders and the outdated `main` are gone. The technical ways stand further down in three lines. **The licensing section stays byte for byte.** Beside the invitation it says plainly that one needs an account and that everybody can read along.

**With only one house open** the sentences about the houses are ours, shortened from Scene Shop's. The rest is the same.

## Making the page on the day

Right after an Opening, on a branch `rigging/front-page` from the fresh tip of `repertoire`:

```
git fetch origin
node front-page/front-page.ts <clone> > <worktree>/README.md
```

[`front-page.ts`](front-page.ts) looks at `repertoire` itself to see which houses have opened. **It stops** if none has, if a house stands there only in part, or if its list of works is missing. So no page can promise something that isn't there.

> Rigging: the front page opens to Andersen (#581)
>
> Position: Impresario, the front page raised | visitors find the Company, the first house and its works | for the Owner: approve
>
> **Whoever comes to KHAI PLAYS now meets the theatre first and the folders later.** The links to the house, to its works and to the conversation were tried. The licensing section is unchanged.
>
> **Undoing it:** revert this pull request.
>
> `<packing list>`

## Where the invitations lead

**Three conversations are open, one for each place.** The Postmaster [opened them](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167695186) on 28 December [with your yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167657683), in the category *General* and with the first words of the front pages:

| Place | Conversation | Language |
|---|---|---|
| **KHAI PLAYS** | [622](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions/622) | English |
| **Andersen** | [623](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions/623), *Andersens Teater* | Danish |
| **Grimm** | [624](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/discussions/624), *Schauspielhaus Grimm* | German |

**Visitors write in any language.** What they write carries no authority, and nobody answers by machine in your name.

**The links follow one by one.** The program knows the first number, and [the assembly of the houses](../house-assembly/README.md) knows the other two. A house's link appears when that house opens. The front page of the Company gets its line in its next Casting.

## Checked

Linux, Node 24: 4 of 4 tests, written first, and the strict type check. On `repertoire` as it is today (`21c5208`) the program stops with "No house has opened yet". The licensing section of all three pages is the one of today (SHA-256 `e0bad4d22890b08346876f19e2a4a7c47ab40da87233ecb5523e52a4fcd5bf65`). **Not tried:** the links on GitHub, because no house has opened.
