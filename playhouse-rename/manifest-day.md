# The manifest of the rename, on the day (1522)

*For the Impresario. This is pull request B of the [six](README.md#steps-4-and-5-on-todays-repertoire-1444), its letter stands in [`letters.md`](letters.md). Tech Table ran the same way independently in [1519](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8156955385).*

## Is it the day?

All four have to be true. **Changed on the evening of 28 December (1573):** the authorizations of the Princess Plays no longer come first. The Plays now borrow from their Playhouses, and a Playhouse can only close after the rename. So the rename goes first, and the Plays are authorized with the renamed Skill.

- [ ] The Director has opened (#587).
- [ ] The Intendant Skill has opened, **or the rename goes without it:** then take `5-skills.patch` below, expect `5 units, 20 files`, say five Skills in the letters, and let the Intendant arrive with the new words.
- [ ] Pull request A has merged. It may go long before, best right after #587, together with the registration of the Intendant.
- [ ] No Opening is open.

From B until D has landed, no other change may reach the six Skills. Other work is free.

## The steps

In PowerShell 7. `$Src` is the usual clone, `$Work` a new folder, and `$Ours` a new folder for our branch.

```powershell
git -C $Src fetch --prune origin
$Tip = git -C $Src rev-parse origin/repertoire
# both without conversion of line ends, or the patch doesn't apply
git -C $Src -c core.autocrlf=false worktree add --detach $Ours <commit of the letter that brought you here>
git -C $Src -c core.autocrlf=false worktree add -b rigging/playhouse-rename-manifest $Work $Tip

$Rename = "$Ours\playhouse-rename"
$File = "$Work\delivery\transitions\playhouse-rename.json"
node "$Rename\make-transition.mjs" $Work $Tip $File "$Rename\5-skills-with-intendant.patch"
```

It has to answer **`6 units, 25 files`**. If it stops, one of the 25 files isn't as the patch expects. Then nothing is written, and we renew the patch.

```powershell
git -C $Work add delivery/transitions/playhouse-rename.json
git -C $Work status --short        # exactly one line, with an A
git -C $Work commit -m "RIG: the list of files for the rename of six Skills (#550)"
Get-FileHash $File                 # for the packing list
```

Push it and raise it with letter B. In the letter the baseline is `$Tip`.

## When it has merged

1. **C, the registration.** This one line in `delivery/commissions/playhouse-rename.json`:

   ```json
   {"rehearsal":"rehearsal/opera/playhouse-rename","manifest":"delivery/transitions/playhouse-rename.json","issue":550}
   ```

   Then the Rehearsal is made at that merge.
2. **D, the Casting.** On the Rehearsal: `git -c core.autocrlf=false apply --index "$Rename\5-skills-with-intendant.patch"`, commit, and then `node delivery/scripts/manifest.mjs verify delivery/transitions/playhouse-rename.json <commit>`. It answers `Manifest verified.`
3. **E, the Closing.** Put `,"spent":true` before the last `}` and change nothing else in the line. A reformatted file is refused. `manifest.mjs verify` no longer passes after this mark, and that is right.
4. **F, the Opening.** It needs a Sync only if `repertoire` has moved since C.

## If something changes

| | Then |
|---|---|
| One of the 25 files changes after B, before D has landed | the list is stale. A new one through the same steps, and a new approval |
| The Intendant opens later after all | `5-skills.patch` instead: `5 units, 20 files`. Its five files follow by themselves |
| The Intendant opens with the new words already ([way A](../intendant-delivery/README.md#if-step-5-of-the-rename-comes-first)) | also `5-skills.patch` |
