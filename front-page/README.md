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
node front-page/front-page.ts <clone> <address of the conversation> > <worktree>/README.md
```

[`front-page.ts`](front-page.ts) looks at `repertoire` itself to see which houses have opened. **It stops** if none has, if a house stands there only in part, if its list of works is missing, or if the address is no conversation of ours. So no page can promise something that isn't there.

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

**We recommend three conversations and no new category.** You decided to link directly to the relevant Discussion. So there is one for each place, and all three stand in the category *General*, which GitHub makes by itself:

| Place | Title | First words |
|---|---|---|
| **KHAI PLAYS** | *KHAI PLAYS* | What do you find here, and what would you like to see? Write in any language you like. Everybody can read what you write. |
| **Andersen** | *Andersens Teater* | Her er et teater ved at finde sin form. Hvad lægger du mærke til, og hvad savner du? Skriv på det sprog, du helst vil bruge. Alle kan læse det, du skriver. |
| **Grimm** | *Schauspielhaus Grimm* | Hier nimmt ein Schauspielhaus Gestalt an. Was fällt Ihnen an seinen Stimmen auf? Was fehlt Ihnen? Schreiben Sie gern in Ihrer eigenen Sprache. Was Sie schreiben, können alle lesen. |

The words are those of the front pages. **You open them yourself,** because people write to you there: *Discussions, New discussion, General*.

**A category for each house** would sort many conversations. Today there are none. It can come later, when a house has more than one, and the links stay right even then.

**When?** The one for a house just before its front page is put together, because the page needs the number. The one for the root before the first Opening. The front page of the Company then gets its line too, in its next Casting.

## Checked

Linux, Node 24: 4 of 4 tests, written first, and the strict type check. On `repertoire` as it is today (`21c5208`) the program stops with "No house has opened yet". The licensing section of all three pages is the one of today (SHA-256 `e0bad4d22890b08346876f19e2a4a7c47ab40da87233ecb5523e52a4fcd5bf65`). **Not tried:** the links on GitHub, because no house has opened.
