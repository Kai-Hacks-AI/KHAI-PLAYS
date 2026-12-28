# The rename, step by step (1577)

*For the Impresario. Brought to today on 28 December 2026: `repertoire` at `b85118e`, five Skills, 20 files, without the Intendant Skill. The Owner has unheld it ([#581](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159668408)). Each pull request still gets its own review. The letters are in [`letters.md`](letters.md).*

**Six pull requests, one after the other.** Each waits until the one before has landed.

| | Branch | Into | Route | The file, and its blob at the head |
|---|---|---|---|---|
| **A** | `rigging/playhouse-template-test` | `repertoire` | Rigging | `delivery/check-templates.test.mjs` `77c28604c412988b972da5939810f1c483471333` |
| **B** | `rigging/playhouse-rename-manifest` | `repertoire` | Rigging | `delivery/transitions/playhouse-rename.json` `c5e7524d425c1a4880473b2724afaeff27865d18` |
| **C** | `commission/playhouse-rename` | `repertoire` | Registration | `delivery/commissions/playhouse-rename.json` `a5e864ba03cca038f645700b531968526fa01a54` |
| **D** | `workshop/opera/playhouse-rename/cast` | `rehearsal/opera/playhouse-rename` | Casting | 20 files. The tree of `playmaking/opera/skills` is `6938873fa2ef9d9e0de166930871edf08bb3d2c7` |
| **E** | `workshop/opera/playhouse-rename/close` | the same Rehearsal | Closing | `delivery/commissions/playhouse-rename.json` `fc1c7e76ea5b330b038a1b13d81d0cf6e0fa11c6` |
| **F** | `rehearsal/opera/playhouse-rename` | `repertoire` | Opening | the 20 files and the record, as D and E left them |

**These values hold whatever else lands in between,** as long as nobody touches these files. That is why they stand here instead of the tree of the whole repository. The withdrawal of the two lenses and the registration of the Andersen Playhouse change none of them.

**From B until F has landed, nothing else may reach the five Skills:** Playwright, Director, Dramaturg, Impresario and Propsmaster. Other work is free. If a landing in between moves `repertoire` after C, F needs a Sync first.

## Once, before A

In PowerShell 7. `$Src` is the usual clone, and `$Ours` and `$Work` are new folders.

```powershell
git -C $Src fetch --prune origin
# without conversion of line ends, or the patches don't apply
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add --detach $Work origin/repertoire
$Rename = "$Ours/playhouse-rename"
$Record = "$Work/delivery/commissions/playhouse-rename.json"
$List = "delivery/transitions/playhouse-rename.json"
```

## The six

**A**

```powershell
git -C $Src fetch origin
git -C $Work -c core.autocrlf=false switch -c rigging/playhouse-template-test origin/repertoire --no-track
git -C $Work -c core.autocrlf=false apply --index "$Rename/4-template-test.patch"
git -C $Work commit -m "RIG: the template test follows the Dramaturg into the new name (#550)"
git -C $Work rev-parse HEAD:delivery/check-templates.test.mjs
```

**B,** when A has landed. The list is ready and is only copied.

```powershell
git -C $Src fetch origin
git -C $Work -c core.autocrlf=false switch -c rigging/playhouse-rename-manifest origin/repertoire --no-track
Copy-Item "$Rename/ready/playhouse-rename.transition.json" "$Work/$List"
git -C $Work -c core.autocrlf=false add $List
git -C $Work commit -m "RIG: the list of files for the rename of five Skills (#550)"
git -C $Work rev-parse "HEAD:$List"
```

**C,** when B has landed. First see that the list still fits, then register.

```powershell
git -C $Src fetch origin
git -C $Work -c core.autocrlf=false switch -c commission/playhouse-rename origin/repertoire --no-track
Push-Location $Work; node delivery/scripts/manifest.mjs verify $List (git rev-parse HEAD); Pop-Location
Copy-Item "$Rename/ready/playhouse-rename.record.json" $Record
git -C $Work -c core.autocrlf=false add delivery/commissions/playhouse-rename.json
git -C $Work commit -m "REGISTER: House becomes Playhouse in five Skills (#550)"
git -C $Work rev-parse HEAD:delivery/commissions/playhouse-rename.json
```

It has to say `Manifest verified.` before anything is registered. **When C has landed,** the Rehearsal is made at that merge:

```powershell
git -C $Src fetch origin
git -C $Src push origin "refs/remotes/origin/repertoire:refs/heads/rehearsal/opera/playhouse-rename"
```

**D**

```powershell
git -C $Src fetch origin
git -C $Work -c core.autocrlf=false switch -c workshop/opera/playhouse-rename/cast origin/rehearsal/opera/playhouse-rename --no-track
git -C $Work -c core.autocrlf=false apply --index "$Rename/5-skills.patch"
git -C $Work commit -m "CAST: House becomes Playhouse in five Skills (#550)"
Push-Location $Work; node delivery/scripts/manifest.mjs verify $List (git rev-parse HEAD~1) (git rev-parse HEAD); Pop-Location
git -C $Work rev-parse HEAD:playmaking/opera/skills
```

**E,** when D has landed

```powershell
git -C $Src fetch origin
git -C $Work -c core.autocrlf=false switch -c workshop/opera/playhouse-rename/close origin/rehearsal/opera/playhouse-rename --no-track
Copy-Item "$Rename/ready/playhouse-rename.record-spent.json" $Record -Force
git -C $Work -c core.autocrlf=false add delivery/commissions/playhouse-rename.json
git -C $Work commit -m "CLOSE: the rename is ready to open (#550)"
git -C $Work rev-parse HEAD:delivery/commissions/playhouse-rename.json
```

**F,** when E has landed: the pull request from the Rehearsal into `repertoire`. If `repertoire` has moved since C, the Sync `workshop/opera/playhouse-rename/sync-<first seven of repertoire>` comes first.

Each push goes to the branch of the same name: `git -C $Work push origin HEAD`.

## If a value differs

Stop, and don't raise it. Either a line end was converted on the way, or somebody changed one of the files.

| | Then |
|---|---|
| `verify` names a stale baseline | one of the 20 files has changed. We renew the patch and the list |
| A patch doesn't apply | look at the line ends first: `git -C $Work ls-files --eol <file>` has to say `w/lf` |
| A's value differs | somebody else changed the template test. The checks patch of 1575 does that, so it goes after A |

## Afterwards

- [ ] The Skill packages that sessions pin are taken again from the Opening's merge.
- [ ] The Intendant Skill comes with the new words already ([way A](../intendant-delivery/README.md#if-step-5-of-the-rename-comes-first)).
- [ ] `5-skills-with-intendant.patch` stays unused.
