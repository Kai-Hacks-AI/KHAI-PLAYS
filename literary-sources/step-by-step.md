# The six copies leave, step by step

*For the Impresario, after rename F (#550). The Owner has approved [the plan and its exception](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8161318046). Each pull request still gets its own review. What it is about stands in the [README](README.md).*

**Ten pull requests, one after the other.** The first four only add a study. The last three remove the six copies.

| | Branch | Into | Route | The file, and its blob at the head |
|---|---|---|---|---|
| **1** | `commission/literary-sources` | `repertoire` | Registration | `delivery/commissions/literary-sources.json` `c8b937ce20f494682e5b7c98cc081555d1ce315b` |
| **2a** | `workshop/opera/literary-sources/cast` | `rehearsal/opera/literary-sources` | Casting | four files, see below |
| **2b** | `workshop/opera/literary-sources/close` | the same Rehearsal | Closing | `delivery/commissions/literary-sources.json` `099c1e93ccc7d970add5ca16de61edf552df91bc` |
| **2c** | `rehearsal/opera/literary-sources` | `repertoire` | Opening | as 2a and 2b left them |
| **3** | `rigging/six-copies` | `repertoire` | Rigging | three files, see below |
| **4** | `rigging/third-party-copies-list` | `repertoire` | Rigging | `delivery/transitions/third-party-copies.json` `0d410f155316e6464ddf82282da87c3d4a54aded` |
| **5** | `commission/third-party-copies` | `repertoire` | Registration | `delivery/commissions/third-party-copies.json` `cbb0821b08bbd951947bad33745762323b943735` |
| **6** | `workshop/opera/third-party-copies/cast` | `rehearsal/opera/third-party-copies` | Casting | six files deleted, nothing else |
| **7a** | `workshop/opera/third-party-copies/close` | the same Rehearsal | Closing | `delivery/commissions/third-party-copies.json` `547a5a0bb54b6d31a657d663cdcdeae171a98f0a` |
| **7b** | `rehearsal/opera/third-party-copies` | `repertoire` | Opening | as 6 and 7a left them |

**The four files of 2a,** under `playmaking/opera/evaluation/literary-sources/`:

| File | Blob |
|---|---|
| `README.md` | `905960a2693091045adad2a5b51cfa07e13e9146` |
| `sources.json` | `d93d93fdbbdc93866992fe51f84c3c34d0c6a305` |
| `sources.mjs` | `eeca4ab5d2c0aa8ee17d5388a0a74af0cb3a3893` |
| `sources.test.mjs` | `5646dcc6e23e09aa26e105840017dc6c1b3307bd` |

**The three files of 3,** as long as neither the doors patch nor the Company check has landed before it. If they have, the patch still applies and only these three values differ. [The road after the root Company](../road-after-company/README.md#4-to-13-the-six-copies) has the values for that case:

| File | Blob |
|---|---|
| `delivery/check.mjs` | `41aea05c2c1e8c994ffcd641d798a2abfe50216c` |
| `delivery/commissions.test.mjs` | `8d84392ba758755f00807b715d63025ee4223924` |
| `delivery/README.md` | `8da2373c10c0cfd0c4924a9bba9206b1fd12f686` |

**Two stretches should not be interrupted:** from 1 to 2c, and from 5 to 7b. If something else lands on `repertoire` in between, the open Rehearsal needs a Sync before its Opening. The doors patch and the Company check fit well between 2c and 3, or after 7b.

## Once, before 1

In PowerShell 7. `$Src` is the usual clone, `$Ours` and `$Work` are new folders.

```powershell
git -C $Src fetch --prune origin
# without conversion of line ends, or the patch and the blobs don't fit
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add --detach $Work origin/repertoire
$L = "$Ours/literary-sources"
$Study = "playmaking/opera/evaluation/literary-sources"
$List = "delivery/transitions/third-party-copies.json"
function Start-Branch($Branch, $From) {
  git -C $Src fetch origin
  git -C $Work -c core.autocrlf=false switch -c $Branch "origin/$From" --no-track
}
```

## The ten

**1**

```powershell
Start-Branch commission/literary-sources repertoire
Copy-Item "$L/ready/literary-sources.record.json" "$Work/delivery/commissions/literary-sources.json"
git -C $Work -c core.autocrlf=false add delivery/commissions/literary-sources.json
git -C $Work commit -m "REGISTER: a study that names four literary texts instead of storing them"
git -C $Work rev-parse HEAD:delivery/commissions/literary-sources.json
```

**When 1 has landed,** the Rehearsal is made at that merge:

```powershell
git -C $Src fetch origin
git -C $Src push origin "refs/remotes/origin/repertoire:refs/heads/rehearsal/opera/literary-sources"
```

**2a**

```powershell
Start-Branch workshop/opera/literary-sources/cast rehearsal/opera/literary-sources
New-Item -ItemType Directory "$Work/$Study" | Out-Null
Copy-Item "$L/study/*" "$Work/$Study/"
git -C $Work -c core.autocrlf=false add $Study
git -C $Work commit -m "CAST: four literary texts by name, page and hash"
git -C $Work ls-tree HEAD "$Study/"
Push-Location $Work; node "$Study/sources.mjs" check; node --test "$Study/sources.test.mjs"; Pop-Location
```

`check` names four texts with 6, 3, 4 and 7 records. Four tests pass.

**2b,** and 2c is the Opening of the Rehearsal itself.

```powershell
Start-Branch workshop/opera/literary-sources/close rehearsal/opera/literary-sources
Copy-Item "$L/ready/literary-sources.record-spent.json" "$Work/delivery/commissions/literary-sources.json"
git -C $Work -c core.autocrlf=false add delivery/commissions/literary-sources.json
git -C $Work commit -m "CLOSE: the study of the literary sources is ready to open"
git -C $Work rev-parse HEAD:delivery/commissions/literary-sources.json
```

**3**

```powershell
Start-Branch rigging/six-copies repertoire
git -C $Work -c core.autocrlf=false apply --index "$L/patches/1-six-copies-may-leave.patch"
git -C $Work commit -m "RIG: six copies of texts by others may leave, each with its exact blob"
git -C $Work ls-tree HEAD delivery/check.mjs delivery/commissions.test.mjs delivery/README.md
Push-Location $Work; node --test delivery/commissions.test.mjs; Pop-Location
```

**Say in this pull request that it loosens a protection:** *the delivery check lets exactly six files of four closed studies go, each only with its exact blob, only as a deletion and only through a transition. The Owner approved this exception in #581.*

**4**

```powershell
Start-Branch rigging/third-party-copies-list repertoire
Copy-Item "$L/ready/third-party-copies.transition.json" "$Work/$List"
git -C $Work -c core.autocrlf=false add $List
git -C $Work commit -m "RIG: the list of the six copies that leave"
git -C $Work rev-parse "HEAD:$List"
```

**5**

```powershell
Start-Branch commission/third-party-copies repertoire
Push-Location $Work; node delivery/scripts/manifest.mjs verify $List (git rev-parse HEAD); Pop-Location
Copy-Item "$L/ready/third-party-copies.record.json" "$Work/delivery/commissions/third-party-copies.json"
git -C $Work -c core.autocrlf=false add delivery/commissions/third-party-copies.json
git -C $Work commit -m "REGISTER: six copies of texts by others leave the current tree"
git -C $Work rev-parse HEAD:delivery/commissions/third-party-copies.json
```

It has to say `Manifest verified.` first. **When 5 has landed:**

```powershell
git -C $Src fetch origin
git -C $Src push origin "refs/remotes/origin/repertoire:refs/heads/rehearsal/opera/third-party-copies"
```

**6.** Tech Table has [opened the four pages](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8160706974), so nothing more has to be looked up.

```powershell
Start-Branch workshop/opera/third-party-copies/cast rehearsal/opera/third-party-copies
$Copies = (Get-Content "$Work/$List" -Raw | ConvertFrom-Json).changes.path
git -C $Work rm $Copies
git -C $Work commit -m "CAST: six copies of texts by others leave, their references stay"
git -C $Work show --stat --format= HEAD
Push-Location $Work; node "$Study/sources.mjs" check; Pop-Location
```

Six files are deleted, and `check` still finds the exact bytes of all four texts in the history.

**7a,** and 7b is the Opening of the Rehearsal itself.

```powershell
Start-Branch workshop/opera/third-party-copies/close rehearsal/opera/third-party-copies
Copy-Item "$L/ready/third-party-copies.record-spent.json" "$Work/delivery/commissions/third-party-copies.json"
git -C $Work -c core.autocrlf=false add delivery/commissions/third-party-copies.json
git -C $Work commit -m "CLOSE: the six copies are gone"
git -C $Work rev-parse HEAD:delivery/commissions/third-party-copies.json
```

## What to say about the limits

Two sentences belong into the letters of 6 and 7b, because the Owner asked for them:

- **Nothing is taken out of the history.** The exact bytes stay there, and `sources.mjs get` brings them back and refuses any others.
- **The page shows where a text came from, and the hash shows which bytes the runs used.** Page and bytes aren't the same thing: the texts were prepared, so verse breaks and page markers differ.
