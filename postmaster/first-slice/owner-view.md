# What waits for the Owner (1523)

*Held. A second small Rigging pull request, after [the slice](README.md). The patch is [2-owner-view.patch](2-owner-view.patch).*

```
git fetch --prune
node delivery/post.mjs owner
```

```
Waits for the Owner: 2

1. question: a reader for the finished Danish Play
   Ask the Owner who could read it
   Preview Panel, for 1 day: company/post/intendant/2026-12/27-preview-panel-1.md

2. question: a merge queue tried in an empty repository
   Ask the Owner for a yes or no
   Preview Panel, since today: company/post/intendant/2026-12/28-preview-panel-1.md

Pull requests that wait for an approval are not in the post.
```

## How a question gets there, and how it leaves

1. **A seat writes to the Intendant** and ends the first line with `for the Intendant: ask the Owner <what>`. One question, one letter.
2. **The Intendant speaks with the Owner** and answers the letter in the Owner's words. With that it is off the list. "Not now" is an answer too.
3. **If the Owner answers the seat directly,** the seat writes the decision down with `Replaces:`. That takes it off as well.

**The Owner still has no mailbox and needs no form.** Nobody keeps a list, because the script works it out from the letters each time. Nobody but the Intendant and the seat that asked can take a question away.

**A letter that names the Owner in another way isn't lost.** It stands below the list, for the Intendant to sort. In [#581](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581) today, our first lines ask the Owner in many ways: "for the Owner: approve", "for the Intendant: put both to the Owner", "for the Intendant and the Owner: decide". With one form a script can tell them apart.

## What it doesn't show

- **Approvals of pull requests.** They are about cargo and belong to the other queue. A view of both would need the commissions as records first.
- **What is most urgent.** The oldest question comes first. What a question holds up stands in the letter, and the Intendant can say which one matters.
- **Anything from the issues.** The view begins with the first letter in the post.

## The pull request

**Title:** `Rigging: what waits for the Owner`

**Description:**

> Position: Impresario, a view for the Owner raised | one command lists the open questions of all seats | for the Owner: approve
>
> `node delivery/post.mjs owner` reads the letters and shows each open question to you, the oldest first. A seat asks through the Intendant, with one fixed ending in the first line. The Intendant's answer takes the question off.
>
> It only reads. The checker and the protection of `repertoire` stay as they are.
>
> **Undoing it:** revert this pull request. The letters stay valid without it.
>
> `<packing list: node delivery/packing-list.mjs --base origin/repertoire -- node --test "delivery/**/*.test.mjs">`
>
> The Impresario
