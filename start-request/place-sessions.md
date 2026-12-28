# The two Place sessions: from the yes to the text

*For the Impresario. Don't show this page to an author. It names both houses.*

**The Owner has said yes to both, one session each:** [Grimm](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165634063), [Andersen](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165645279). Writing only, with one in reserve for a technical failure. It holds after the reviewed Castings of the brief and the authorization, the trial on Windows, and only if the draft gains nothing but the commit.

| | Grimm | Andersen |
|---|---|---|
| The commission is cast | next, six files | [#608](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/608), merged as `903aed7b5f16efe224276cbb5936a0ddd2e2985f` |
| Draft | `auth-003`, `007b24f56703aaa35c80f231480d74b99b28e93c36d6613cd90ce96442e9c2de` | `auth-002`, `c023f882aaab3725575df6e56845ea7ad43330388fdb7bb9b2ec1a683b9c4060` |
| Commit to add | the merge commit of its commission | `903aed7b5f16efe224276cbb5936a0ddd2e2985f` |
| Stamped file, SHA-256 | step 1 prints it | `41cd7057675f6a262b7b3f4dc774dd50d091a6674c0cfd3c91a454eb12242428` |
| Stamped file, blob | step 1 prints it | `bde4557844e1dc6c85d542c2808a02eb6d6f758b` |
| `<text>` and room | `grimm-place`, `room-6` | `andersen-place`, `room-9` |

**Nothing may be merged into the Rehearsal between the commission and the authorization.** A merge into `repertoire` does no harm here.

## 1. Add the commit

In PowerShell 7. `$Src` is the usual clone, `$Ours` a checkout of our branch at the commit of the letter that brought you here.

```powershell
$House = "andersen"; $Auth = "auth-002"    # or: "grimm" and "auth-003"
$Path = "playhouses/$House/commissions/playhouses-$House/authorizations/$Auth.md"
$New = "C:\khai-auth\$House-place"
git -C $Src fetch origin
$Tip = git -C $Src rev-parse "refs/remotes/origin/rehearsal/playhouses/$House"
New-Item -ItemType Directory $New -Force | Out-Null
node "$Ours/writing-sessions/stamp-authorization.mjs" "$Ours/writing-sessions/$Path" $Src $Tip "$New\$Auth.md"
git hash-object --no-filters "$New\$Auth.md"
git --no-pager diff --no-index "$Ours/writing-sessions/$Path" "$New\$Auth.md"
```

**The last command has to show exactly one changed line,** `commit: null` before and the commit after. For Andersen the two values are those in the table. If the script refuses, a file isn't the one that the Owner said yes to: stop.

## 2. The trial on Windows, without a model

Copy `$Ours\writing-sessions\start` to `%PUBLIC%\khai-plays\start` and compare the files with [the table](playhouses.md#for-the-operator). Claude Code 2.1.358 lies in `%PUBLIC%\khai-plays\programs`, as for the lens tests.

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" "$House-place" check -Draft "$New\$Auth.md"
```

It must end with `CHECK PASSED. No model was called.` Twelve lines before it begin with `ok`. The room of the trial is removed again.

## 3. Cast the authorization

One file, on `workshop/playhouses/<house>/place-authorization`, into `rehearsal/playhouses/<house>`. The Owner reviews it. The description can be:

> Position: Impresario, the authorization for the Place is ready | one file, and its only new line is the commit | for the Owner: review
>
> **This is the draft you said yes to,** SHA-256 `<draft>`, with the commit added. The program that added it compared all 14 files with the draft. The trial on Windows passed without a model.
>
> **It allows one session that writes the Place, and one in reserve for a technical failure.** No reading, no acceptance, no Opening.

## 4. The session

```powershell
pwsh -ExecutionPolicy Bypass -File "$S" "$House-place" setup -AuthCommit <merge commit of step 3>
pwsh -ExecutionPolicy Bypass -File "$S" "$House-place" write
```

`setup` calls no model and compares everything once more. **`write` starts the session.** How the text comes back, what may be returned to the author and when the reserve counts stands on [the operator's page](playhouses.md#the-steps). One session at a time, and no author learns of another.

## Checked

For Andersen, on the real Rehearsal after #608: the script changes one line, the delivery check lets the Casting through, `check` and `setup` pass in the real program with a stand-in for the model, and the room holds 14 files. For Grimm the same was tried on a copy (1637). Linux with PowerShell 7. Windows is step 2.
