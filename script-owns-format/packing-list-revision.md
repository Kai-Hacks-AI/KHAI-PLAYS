# The packing list, revised: ready for #580

*1460. For the pull request #580, on its head `4388c047df7507e87b2294cd8ea1af953d543a94`. The Codex trial is over ([evaluation](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8157007695)), so nothing stands in its way but the Impresario's push and a new approval.*

[`1b-packing-list-sturdier.patch`](patches/1b-packing-list-sturdier.patch) answers all eight findings of Tech Table (1443), its note on the setting, the two of the Intendant, all three of Codex, and what Tech Table found in 1505.

| Finding | Now |
|---|---|
| 1. fails in a subfolder | works anywhere. Paths always start at the root of the repository |
| 2. the last test summary hides the earlier ones | all are added up: "6 tests in 2 runs". If one is incomplete, no numbers are given |
| 3. brackets, line breaks and outer spaces in file names | brackets are encoded in the link, a line break is shown as `\n`, and spaces stay |
| 4. a colon in the name after `--read` | what stands before the colon counts as a revision only if Git knows it |
| 5. `npm` on Windows | the script says what to write: `-- cmd /c npm test`. It builds no command line for a shell by itself |
| 6. hashes files only to count them | counts names |
| 7. no warning when the base or a file that was read isn't pushed | warns for each commit on the list |
| 8. `--` without a command | is refused |
| `PACKING_LIST_SITE` is explained nowhere | removed, nobody needs it |
| the working copy is checked only before the command | also afterwards, and whether the same commit is still checked out |
| a file can stand under offered and read | refused if it is the same content. The older version of a changed file may still be named as read |
| **Codex A:** in a subfolder, the hash and the link can name two different files | closed by the first row. We repeated it: the old script gives the hash of `sub/README.md` under a link to `README.md` |
| **Codex C, first:** a command that checks out something else still speaks for the head | closed. The old script recorded exit code 0 for a commit that it hadn't tested. The new one refuses |
| **Codex C, second:** no warning for a commit that was read and isn't pushed | closed by row 7 |
| **1505:** if the base has moved on, its new files look removed | **new.** The list compares with the commit where the head left the base, and names both |
| the drive letter on Windows, as in 1518 | **new.** `c:` and `C:` are the same path |

**The three findings of Codex were closed already** when it made them, by the version it couldn't see. The last two rows are new.

## Putting it in

On the branch `rigging/packing-list`:

```
git apply --check --index script-owns-format/patches/1b-packing-list-sturdier.patch
git apply --index script-owns-format/patches/1b-packing-list-sturdier.patch
node --test delivery/packing-list.test.mjs
```

It merges without a conflict with `repertoire` `4614441` and with the held patch for the post (1459).

**Not tried on Windows.** One of the 14 tests starts `npm` there through `cmd` and is skipped elsewhere.

## The letter for the pull request

It goes as a comment on #580 when the patch is pushed. What isn't known yet stands in angle brackets.

> Position: Impresario, #580 revised | the packing list script answers every finding of Tech Table, the Intendant and Codex | for the Owner: review the new head
>
> **The head has changed from `4388c047df7507e87b2294cd8ea1af953d543a94` to `<full SHA>`.** An approval of the old head doesn't count for this one.
>
> - **It works from any folder,** and with every file name that Git allows.
> - **It adds up all test runs** instead of showing the last one only.
> - **It looks at the working copy after the command as well,** so a check that changed its own files doesn't count.
> - **A file can't stand under offered and read at once.**
> - **From Codex, all three:** the right hash in a subfolder, a second look after the command, and a warning for every commit that isn't pushed.
> - **If `repertoire` has moved on,** its new files no longer look as if this work had removed them.
>
> `<packing list: node delivery/packing-list.mjs --base <base> -- node --test delivery/packing-list.test.mjs>`
>
> Handed over: the same tool with a firmer grip. The Impresario
