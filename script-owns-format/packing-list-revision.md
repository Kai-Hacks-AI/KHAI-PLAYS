# The packing list, revised: held until the Codex trial has run

*1460. For the pull request #580, on its head `4388c047df7507e87b2294cd8ea1af953d543a94`. **Nobody pushes it before the Owner's three readings have been answered,** because each of them reads exactly that head.*

[`1b-packing-list-sturdier.patch`](patches/1b-packing-list-sturdier.patch) answers all eight findings of Tech Table (1443), its note on the setting, and the two of the Intendant.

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

## After the trial

On the branch `rigging/packing-list`, together with whatever Codex has found:

```
git apply --check --index script-owns-format/patches/1b-packing-list-sturdier.patch
git apply --index script-owns-format/patches/1b-packing-list-sturdier.patch
node --test delivery/packing-list.test.mjs
```

It merges without a conflict with `repertoire` `4614441` and with the held patch for the post (1459).

**For the comparison:** the readers should not see this page before they have answered. It names every finding.

**Not tried on Windows.** One test starts `npm` there through `cmd` and is skipped elsewhere.

## The letter for the pull request

It goes as a comment on #580 when the patch and the answers to Codex are pushed. What isn't known yet stands in angle brackets.

> Position: Impresario, #580 revised | the packing list script answers <n> findings of Tech Table, the Intendant and Codex | for the Owner: review the new head
>
> **The head has changed from `4388c047df7507e87b2294cd8ea1af953d543a94` to `<full SHA>`.** An approval of the old head doesn't count for this one.
>
> - **It works from any folder,** and with every file name that Git allows.
> - **It adds up all test runs** instead of showing the last one only.
> - **It looks at the working copy after the command as well,** so a check that changed its own files doesn't count.
> - **A file can't stand under offered and read at once.**
> - **From Codex:** <what was taken, and what wasn't and why>
>
> `<packing list: node delivery/packing-list.mjs --base <base> -- node --test delivery/packing-list.test.mjs>`
>
> Handed over: the same tool with a firmer grip. The Impresario
