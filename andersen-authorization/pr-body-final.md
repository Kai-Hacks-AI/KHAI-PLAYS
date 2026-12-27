**This authorizes one session, which writes the Andersen lens, and one more for a technical failure.** It adds one file: `patterns/andersen/commissions/patterns-andersen/authorizations/auth-001.md`. It is the twin of [#516](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/516), for #412 under the plan of #473.

- **Session:** `W1` with `claude-opus-5-6`, effort `medium`, Claude Code `2.1.358`, at most 120 minutes, with Read, Write, Edit and Skill. The ceiling is 2, and both are part of the 60 sessions approved on #473.
- **Commit:** `rehearsal/patterns/andersen` at `04d0d9e374b923f170292e37b046d480ea9b9ea6`, the merge of [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518).
- **Inputs:** the author's brief (25697 bytes, `67fb8967e15ef39ca7276e683c354fca66ca8330515420c03ef81ea3ea346bdd`) and the 13 files of the Playwright Skill. All 14 have their hashes at that commit. The first message is `write-andersen.txt` (`44bb05fffb5bdf5bb979223cd4c78e9b64a478897ed91753c9802f1ddd659f31`).
- **This file:** `1fdfa0b57af94b12be864c524a75c17d79ba61716ebeec6429cea2658a2373e6`. The patch is `f0fa5198bc9557152cacb8e0b76b4944a0a2974e011286473728b67d0a6fcbd6`.
- **Files for the start,** on the branch of Preview Panel in `lens-evaluation/`:
  - `manual-start-andersen/start-lens.ps1`: `adb406e6938c9b992ca12762c9f6660b19dd4c80e32b245777a1230d3a21b90e`
  - `writing-session-andersen.md`: `30c341e18b645bc5895a96220780c36184c738861bd970f9df69c9cca867f4ca`
  - `manual-start-andersen/try-start.ps1`: `58d2710bd8cae7dfa521015b23bbc44a52389db4d4c37ad132a146a43a550b89`
  - `manual-start-andersen/tryout-standin.mjs`: `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3`

#### Release conditions

1. **This PR is approved and merged:** open. The Owner's [yes for Grimm](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8115727636) kept Andersen separate, so approving this PR is the decision about Andersen.
2. **The test inputs are frozen:** the hashes of the Danish reader texts are [posted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8118394384). `freeze.mjs check andersen with-ten` [passed on Windows](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8129086912), 29 of 29 sessions with stand-ins. Done.
3. **The start by hand was tried on Windows without a model:** open for the values of Andersen. With those of Grimm it [passed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8118878230).
4. **The BASS runs of #427 are finished:** done. `C:\khai-bass` has to stay, because the program lies there.
5. **The Danish reader texts are checked:** done, [all eight](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8118383307).
6. **The wording of the brief is renewed:** done with [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518), merged at `04d0d9e`.

**#504 is no condition.** It asks who reads the Danish of the finished Andersen *Play*. Neither this session nor the tests of the lens wait for it.

**Merging this starts nothing.** The session may start when the Impresario has recorded all six conditions on #473. No other session, no Performance and no Publication is covered.
