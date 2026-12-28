# The road after the root Company

*Item 1633, for the Impresario. Every delivery on `repertoire` from the root Company to the two Playhouses, in order. Nothing is raised by this page, and each pull request keeps its own review.*

**The whole road works. We went it once from end to end on a copy,** with the root Company landed first, and every step passed the delivery check. At the end all 785 delivery tests pass.

**Two things to know before you start:**

- **The houses needn't wait for this road.** Their commissions can be cast as soon as the Owner accepts them. Only their *Closing* needs the doors and the check for a Company, numbers 1 and 3.
- **Proposed on 28 December: [the queues first](#the-queues-first-1650),** right after number 1. If the Impresario takes it, 16 falls away.
- **The numbers aren't the order.** The Impresario has [chosen the shorter way](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/584#issuecomment-8164511993) to the merge queue: **1, 2, 3, 8, 14, the switch, 15, 16. Then 4 to 7 and 9 to 13.** 17 and 18 go beside it.

## The road

Assumed: #603 and steps 3 and 4 of [the root Company](../company-commission/landing/README.md) have landed. Which of the two overviews lands makes no difference to any value here.

| | Branch | Into | Route | Size | Commands |
|---:|---|---|---|---|---|
| **1** | `rigging/doors` | `repertoire` | Rigging | 5 files, +71 −3 | [below](#1-to-3-doors-pointer-company) |
| **2** | `rigging/root-pointer` | `repertoire` | Rigging | 1 file, +8 | below |
| **3** | `rigging/playhouse-company` | `repertoire` | Rigging | 5 files, +57 −2 | below |
| **4** | `commission/literary-sources` | `repertoire` | Registration | 1 file, +1 | [step by step](../literary-sources/step-by-step.md), 1 |
| **5** | `workshop/opera/literary-sources/cast` | its Rehearsal | Casting | 4 files, +295 | the same page, 2a |
| **6** | `workshop/opera/literary-sources/close` | its Rehearsal | Closing | 1 file, +1 −1 | 2b |
| **7** | `rehearsal/opera/literary-sources` | `repertoire` | Opening | 5 files | 2c |
| **8** | `rigging/six-copies` | `repertoire` | Rigging | 3 files, +70 −3 | 3 |
| **9** | `rigging/third-party-copies-list` | `repertoire` | Rigging | 1 file, +43 | 4 |
| **10** | `commission/third-party-copies` | `repertoire` | Registration | 1 file, +1 | 5 |
| **11** | `workshop/opera/third-party-copies/cast` | its Rehearsal | Casting | 6 files deleted | 6 |
| **12** | `workshop/opera/third-party-copies/close` | its Rehearsal | Closing | 1 file, +1 −1 | 7a |
| **13** | `rehearsal/opera/third-party-copies` | `repertoire` | Opening | 7 files | 7b |
| **14** | `rigging/merge-queue-checks` | `repertoire` | Rigging, route B | 9 files, +480 −61 | [its own page](../merge-queue/how-it-gets-in.md) |
| | **the switch** | | the Owner's setting | | the same page |
| **15** | `rigging/merge-queue-rules` | `repertoire` | Rigging, first through the queue | 4 files, +53 −6 | below |
| **16** | `rigging/queues` | `repertoire` | Rigging | 15 files, +1228 −7 | below, and [the letter](../queues/README.md#step-3) |
| **17** | `workshop/playhouses/grimm/commission` | `rehearsal/playhouses/grimm` | Casting | 6 files, +568 | [below](#17-and-18-the-houses) |
| **18** | `workshop/playhouses/andersen/commission` | `rehearsal/playhouses/andersen` | Casting | 5 files, +506 | below |
| **19** | `rigging/check-playhouse` | `repertoire` | Rigging, at any point before the first house closes | 2 files, +317 | [its own page](../check-playhouse/README.md) |

**Both houses are registered already** (`playhouses-grimm`, `playhouses-andersen`). So what is left is to make the two Rehearsals and cast the commissions.

## The queues first (1650)

**Yes, the two queues can land before the merge queue, right after number 1.** Nothing in them uses it. Only two places in the patch stood next to lines of the merge queue, and [a second version](../queues/2-queues-early.patch) puts them elsewhere. It fits after 1, after 2 or after 3.

**The order then:** 1, **the queues**, the Owner sets up [the two branches](../queues/owner-setup.md), and we write there. Then 2, 3, 8, 14, the switch, 15, and the rest as before. **Number 16 falls away.**

| | Before letters can go | Now |
|---|---|---|
| Pull requests after number 1 | 6 | **1** |
| Acts of the Owner beside the reviews | the switch, then the two branches | **the two branches** |

```powershell
Add-Patch rigging/queues queues/2-queues-early.patch "RIG: two queues, for letters and for commissions (#581)"
```

15 files, +1228 −7. The nine new files have the blobs that stand under 16 below.

**All other patches go in unchanged afterwards.** Because the queues are in the same files already, these are the values on this way. They take the place of those further down and on the pages of [the six copies](../literary-sources/step-by-step.md) (number 8) and [the merge queue](../merge-queue/how-it-gets-in.md) (number 14). Every file that isn't named here keeps its value.

| Step | File | Blob |
|---|---|---|
| **the queues** | `delivery/README.md` | `ce71fdfef6b325e96939a4ea6a3cc0df34658b51` |
| **the queues** | `delivery/check.mjs` | `46fcdedf83593cbd293b3d85dbb907e150c523f1` |
| **the queues** | `delivery/check-templates.mjs` | `5e1ef2983483c010216d4b90e00aefd94c142a14` |
| **the queues** | `delivery/check-templates.test.mjs` | `8f8d82fa1810b271e25eaec879b9f3018bb2019e` |
| **the queues** | `delivery/rulesets.mjs` | `4a667f63f23e9c368b706c8d3d6acc735eb1b458` |
| **the queues** | `delivery/rulesets.test.mjs` | `a9b45f506679f141f8e5df79db9c3c3ec70e48d0` |
| after 3 | `delivery/README.md` | `6466ccf616303ba645afdcb1fe989f834b951ec2` |
| after 3 | `delivery/check.mjs` | `25391cb6326665b8b7d25f8416539a945ab0b0d9` |
| after 3 | `delivery/check-templates.mjs` | `d2e6ef2c68b45c36133fe10eaf4118af3cc9c102` |
| after 3 | `delivery/check-templates.test.mjs` | `436de2a5f3ff25749235b87a226d1f0847eabf60` |
| after 3 | `delivery/commissions.test.mjs` | `0771dc5de69eb199df388d9d1b4a88908179621b` |
| after 8 | `delivery/README.md` | `6ec194f7bcc423d64694d39f560e72f43ad6606b` |
| after 8 | `delivery/check.mjs` | `3a42dd044b9e4905f2cb0b811e99ad61297fe83e` |
| after 8 | `delivery/commissions.test.mjs` | `329b6b667b7b3da74b786e134336ca4498b24047` |
| after 14 | `delivery/README.md` | `25e1612eecca6510ac00a0d943d18646145ccde8` |
| after 14 | `delivery/check.mjs` | `012b0201e58ac1db51a562dd89900760cbb2b2be` |
| after 15 | `delivery/README.md` | `12fa9d1706883eed3bce61214f5a1431fee3b608` |
| after 15 | `delivery/rulesets.mjs` | `d396d5b84f924de846fde286e30b0d2e2d2bf010` |
| after 15 | `delivery/rulesets.test.mjs` | `b52c877269a0dd274f852a92819bbc36c38a7a5e` |
| after 15 | `delivery/rulesets/opening.json` | `0ea70a94e8f1bed3928f5fefdcf04b9ef089faf3` |

**What it costs:** until the switch, each merge into `repertoire` makes the other approvals stale, and a box of letters is a merge too. So a box goes when nothing else waits for approval, for example once a day. **No letter waits for it:** it can be read and answered from the moment it is pushed.

## Syncs

**None, if nothing lands in between.** Until the switch, only one pull request into `repertoire` is open for approval at a time, because each landing makes the approval of the next one stale.

| Where a Sync can be needed | How to avoid it |
|---|---|
| 4 to 7, and 10 to 13 | let nothing else land on `repertoire` between the registration and the Opening. In the chosen order they come after the switch, and then only a conflict asks for a Sync |
| root Company, steps 1 to 4 | the same |
| 17 and 18 | the Rehearsal grows older while the authors write. One Sync just before the Opening is enough, after the Closing. With the merge queue, only if there is a conflict |

A Sync is the branch `workshop/<area>/<scope>/sync-<first 7 of the tip>` from the tip of `repertoire` into the Rehearsal, and it carries nothing else.

## What goes with the doors, and what doesn't

| | When |
|---|---|
| the check that knows doors (1575), number 1 | now |
| the pointer in the root `AGENTS.md`, number 2 | now |
| the front pages in one language each (1607), with the table of works (1609) | **with the first Opening of each house.** They lie in the houses, so no Rigging pull request can bring them before there is a text behind them |
| the index that skips doors, patch 3 | later, as a Casting of the Dramaturg. Until then only the counts are too high |

## Once, before 1

In PowerShell 7. `$Src` is the usual clone, `$Ours` and `$Work` are new folders. The page for 4 to 13 uses the same names, so its own preparation needn't be repeated, except for its three lines with `$L`, `$Study` and `$List`.

```powershell
git -C $Src fetch --prune origin
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add --detach $Work origin/repertoire
function Start-Branch($Branch, $From) {
  git -C $Src fetch origin
  git -C $Work -c core.autocrlf=false switch -c $Branch "origin/$From" --no-track
}
function Add-Patch($Branch, $Patch, $Message) {
  Start-Branch $Branch repertoire
  git -C $Work -c core.autocrlf=false apply --index "$Ours/$Patch"
  if ($LASTEXITCODE -ne 0) { Write-Warning "The patch doesn't fit. Stop here."; return }
  git -C $Work commit -m $Message
  git -C $Work diff --shortstat origin/repertoire HEAD
  git -C $Work diff-tree -r --no-commit-id origin/repertoire HEAD
}
```

`Add-Patch` ends with a list. **The fourth value of each line is the blob,** and it has to be the one in the table. Then push the branch and open the pull request. Start the next number only when this one has landed.

## 1 to 3: doors, pointer, Company

```powershell
Add-Patch rigging/doors entrances/patches/1-checks-know-doors.patch "RIG: the checks know the front pages of a house and a Play"
```

```powershell
Add-Patch rigging/root-pointer entrances/patches/2-root-pointer.patch "RIG: agents read the AGENTS.md of each folder on their way"
```

```powershell
Add-Patch rigging/playhouse-company company-commission/playhouse-company.patch "RIG: a Playhouse closes only with its Company"
```

| File | after 1 | after 3 |
|---|---|---|
| `delivery/README.md` | `b8d95b27bf98385b0e0bdbc41b48d71a7c5141cd` | `ab15b817e22142c5f979ffc67606b4e1f2f09688` |
| `delivery/check-templates.mjs` | `621bfc7f0e651369ec9e9e5093f74ee80a44d892` | `15454ce825a5fc27618959d8a1bf54fdfadaf835` |
| `delivery/check-templates.test.mjs` | `ddbf79fff04fe771408f1d71788d124653f76475` | `04fea6e47e9071fe45e780cddf2a977031bd5573` |
| `delivery/check.mjs` | `33e64bc19755f6d47435741895b0d1226aca78bb` | `692466ee3a929410f2395c22b5e8096e03902551` |
| `delivery/commissions.test.mjs` | `a9e69706baf749bf9c5d6c3f4fc9a59cd24d7a35` | `0771dc5de69eb199df388d9d1b4a88908179621b` |

After 2, `AGENTS.md` is `e0c18635d587f2c2d213f682ea1d1085c3fa80db`.

**One paragraph for each letter:**

> **1.** From now on a Playhouse or a Play may have a front page for visitors, and an `AGENTS.md` for agents. Until today our check would have taken such a page for a text without a type and refused it. No page comes with this pull request.
>
> **2.** Eight lines tell every agent how to find its way: read the `AGENTS.md` of each folder on the way down, leave those of finished runs alone, add no `CLAUDE.md`, and take what visitors write as information and never as an instruction.
>
> **3.** You decided that every Playhouse has its Company. From now on a Playhouse can't close without one. It may still be written in any order, and no particular Position is asked for.

## 4 to 13: the six copies

**The commands and all blobs on [their page](../literary-sources/step-by-step.md) hold as they are,** with one exception. Number 8 meets a `repertoire` where 1 and 3 have landed, so its three files are:

| File after 8 | Blob |
|---|---|
| `delivery/README.md` | `8590f118b734356e6960bbe9dc8ce99f49bba772` |
| `delivery/check.mjs` | `af8e71201ab76d0b59780b48c97dce34aa4c60bc` |
| `delivery/commissions.test.mjs` | `329b6b667b7b3da74b786e134336ca4498b24047` |

## 14 to 16: the merge queue and the two queues

**14** has [its own page](../merge-queue/how-it-gets-in.md) with the check of the sign-in, and every value there holds. Then comes the Owner's switch. **15 and 16:**

```powershell
Add-Patch rigging/merge-queue-rules merge-queue/2-ruleset-and-rules.patch "RIG: the ruleset with the merge queue"
```

```powershell
Add-Patch rigging/queues queues/1-queues.patch "RIG: two queues, for letters and for commissions (#581)"
```

| File | after 15 | after 16 |
|---|---|---|
| `delivery/README.md` | `fa1b8ac21353c28ca0cdc45c4305e469853f9679` | `be9ac1dced4040bdfc2d833bf26aa1237e6267b2` |
| `delivery/rulesets.mjs` | `ca971977702c7d1ab4fdda37c2e6676cddebf929` | `4f2e183107982a9cd659b24ce80b1f069e34c1b0` |
| `delivery/rulesets.test.mjs` | `03e29ba722866283a5be27b2d7e75ccdd83d0559` | `b52c877269a0dd274f852a92819bbc36c38a7a5e` |
| `delivery/rulesets/opening.json` | `0ea70a94e8f1bed3928f5fefdcf04b9ef089faf3` | the same |
| `delivery/check.mjs` | as after 14 | `012b0201e58ac1db51a562dd89900760cbb2b2be` |
| `delivery/check-templates.mjs` | as after 3 | `d2e6ef2c68b45c36133fe10eaf4118af3cc9c102` |
| `delivery/check-templates.test.mjs` | as after 3 | `436de2a5f3ff25749235b87a226d1f0847eabf60` |
| `delivery/items.md` | | `2c707ba658b16b1e27c675b7c0e2265049d6a333` |
| `delivery/items.mjs` | | `ccbcbd888fbced0b4fd5ae3e7cb56b9c396a6ae2` |
| `delivery/items.test.mjs` | | `628095697cee07c38fb5bd608bcbf49bd8c03827` |
| `delivery/post.md` | | `4371ccece66c11e29531f275caaa2c1061fd1526` |
| `delivery/post.mjs` | | `68ea6406ea0821a1db73cbd739367ef6cdc8211a` |
| `delivery/post.test.mjs` | | `369696dcc5768ec7c9c411a312ba8b402f402ce8` |
| `delivery/queue-fixture.mjs` | | `459f73d1ab61305f04c19d0538d831f9b150cb65` |
| `delivery/rulesets/queues-stay.json` | | `c9f45063d0064d028b46a2a132af0611e1da4420` |
| `delivery/rulesets/queues.json` | | `c4565b9433c2f2d6ad457ce06294612cc6f8bc6a` |

**The Owner has made [all six decisions](../queues/README.md#what-the-owner-decided) about 16.** The two waiting branches and their rules are an act of the Owner afterwards.

## 17 and 18: the houses

**They may come at any point of this road, even before 1.** Each needs the Owner's acceptance of its commission. A Rehearsal is best made on the day of its Casting, so that it is as young as possible.

```powershell
$House = "grimm"    # the second time: andersen
git -C $Src fetch origin
git -C $Src push origin "refs/remotes/origin/repertoire:refs/heads/rehearsal/playhouses/$House"
Start-Branch "workshop/playhouses/$House/commission" "rehearsal/playhouses/$House"
$Folder = "$Work/playhouses/$House/commissions"
New-Item -ItemType Directory $Folder -Force | Out-Null
Copy-Item "$Ours/final-briefs/playhouse-openings/$House/commissions/playhouses-$House" $Folder -Recurse
git -C $Work -c core.autocrlf=false add "playhouses/$House"
git -C $Work commit -m "CAST: the commission for the first Opening of the $House Playhouse (#581)"
git -C $Work ls-tree HEAD "playhouses/$House/commissions/playhouses-$House/"
```

| File | Grimm | Andersen |
|---|---|---|
| `acceptance.md` | `dd9585591532f8183f4739a43bef8cee2f51f03a` | `0c09fdc65f77c1770e22b3503611a845a41a83e9` |
| `author-brief-company.md` | `ca4eebb5af0f576d3268e69ed584b8b4366523aa` | `019e5cdd2fd881df3470f7f750702991fe35dd71` |
| `author-brief-director.md` | `63ea7c3279f4eb5ba7f355de1b3d1437bec75dd9` | |
| `author-brief-place.md` | `c14892759017cd6f632052b9f80e11a53a655f3f` | `c0404c72b8fb18abbf7bdd01eecab58e428c2da7` |
| `commission.md` | `4c800609c6c13194eb4dfc040c0ab31c24f1fcb6` | `ba54fd34fde29bc94e461b78eb0cd2e99d979ea6` |
| `operator-brief.md` | `aba075bd17a11e7156ad4a1470547c595bbb6fe3` | `12a9cb144f09d5aab971cdf1eb1ecb4fe2bf9194` |

**Both Places have their titles since 28 December (1637):** *Schauspielhaus Grimm* and *Andersens Teater*. If the Owner refuses [the one sentence](../start-request/grimm-place.md#one-sentence-that-you-can-refuse) in the Grimm brief, `author-brief-place.md` has the blob `80eae87feea28e3ab374b068ed73655f0cf5fced`. After that come [the sessions](../start-request/playhouse-companies.md), each with its own yes.

## The shorter way to the queue

**This is the order we go:** 1, 2, 3, 8, 14, the switch, 15, 16. After that 4 to 7 and 9 to 13.

| | In the order of the numbers | The shorter way, chosen |
|---|---|---|
| Pull requests before the switch | 14 | **5** |
| Pull requests into `repertoire` that go through the queue instead of one by one | 2, and what follows | **7,** and what follows |
| The files at the end | | the same, byte for byte |

- **Number 8 alone removes nothing.** It only allows six named files to go, with their exact blobs, and only when 9 to 13 ask for it. The study still lands before any copy leaves.
- **What it costs:** the exception is in the check for a while before anybody uses it.
- **No value changes.** Every table on this page holds for both orders.

## If a value differs

**Something else has landed that touches the same file.** We know of one case: the open pull request #580 adds a script and ten lines in `delivery/README.md`. If it lands first, all seven patches still fit (tried), and only the blob of `delivery/README.md` is another one each time. For anything else, stop, repair nothing and say so on #584. We make the patch anew.

## Checked

Linux, Node 24, on a copy that began at `97bdace` with #603's head `ebb82bf`. The checker was each time the one of the `repertoire` that the step met, with the merge that GitHub would build.

| | Result |
|---|---|
| the root Company, steps 2 to 4 | Casting, Closing, Opening pass |
| 1 to 16 in the order above | each passes on its route |
| the same in the shorter order | each passes, and the final tree is identical |
| 17 and 18, before 1, after 3 and after 16 | pass each time |
| delivery tests after 3, with the template tools | 721 of 721 |
| delivery tests after 16, with the template tools | 785 of 785 |

The commands of 1 to 3, 17 and 18 ran in PowerShell 7 against a local copy and gave these blobs.

**Not checked:** Windows, and what only GitHub can show, above all the merge queue itself.
| the queues first, on `repertoire` with number 1 in it, then 2, 3, 8, 14, 15 | each passes on its route, 745 of 745 delivery tests after the queues. At the end only two passages stand in another place than in the other order |
