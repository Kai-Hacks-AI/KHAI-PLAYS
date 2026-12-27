# Authorization of the Andersen lens session (1065, 1080)

*For Tech Table and the Impresario. Nothing here starts a session, and the author never sees it.*

**Stamped with `04d0d9e`, the merge of [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518).** Use `auth-001.patch` and `pr-body-final.md`. `pr-body.md` is the form they were made from, and step 1 below is done.

| File | For |
|---|---|
| [`auth-001.md`](../lens-briefs/patterns/andersen/commissions/patterns-andersen/authorizations/auth-001.md) | the authorization. Apart from Andersen's own values it is word for word the file merged with #516 |
| [`manual-start-andersen/`](../lens-evaluation/manual-start-andersen) | the start by hand and its try-out |
| [`writing-session-andersen.md`](../lens-evaluation/writing-session-andersen.md) | the operator's page |
| [`pr-body.md`](pr-body.md) | the text of the PR, with fields that the script fills |
| [`stamp.mjs`](stamp.mjs) | fills in the commit, checks all hashes and writes the patch and the PR text |

## When #518 is merged

1. Preview Panel stamps the commit, tries the start on Linux, pushes, and posts the hashes on #241:

   ```
   node andersen-authorization/stamp.mjs <merge commit> <new folder>
   ```

   The script stops if an input has another hash at that commit, and then changes nothing.
2. Tech Table or the Impresario applies `auth-001.patch` to `rehearsal/patterns/andersen` and opens the PR from `workshop/patterns/andersen/auth-001` with `pr-body.md`.
3. On Windows, in a new PowerShell 7 window without a login and not from Git Bash, with this branch at the commit that step 1 posts:

   ```powershell
   pwsh -NoProfile -ExecutionPolicy Bypass -File lens-evaluation\manual-start-andersen\try-start.ps1
   ```

   The last line has to be `TRY-OUT PASSED`.
4. On Windows, the frozen inputs, with the same room and copies as for Grimm: `node lens-evaluation/freeze.mjs check andersen with-ten`. It has to pass with 29 of 29 sessions.
5. The Impresario records the six conditions on #473. Only then does the Owner start the session.

## A Sync before the session

`rehearsal/patterns/andersen` has the index tool from before #432, as Grimm's Rehearsal had. The index stops there at the title of the brief, which no author can change. After a Sync with `repertoire` it passes: tried on `14dfe29` with `e278006`, 0 diagnostics instead of 1, and no file of the Playwright Skill changes.

So we recommend the Sync, like [#523](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/523) for Grimm, after #518 is merged and before the session. Then the acceptance commands run on the Rehearsal as it is. The authorization names one commit, so a later Sync doesn't change what the session gets.
