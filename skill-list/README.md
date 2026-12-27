# Does the list of built-in Skills hold on the real login?

The isolation check fails every session that shows a Skill which is not in [`builtin-subscription.json`](../tongues-run/builtin-subscription.json). We made that list with stand-ins. The nine harness sessions of BASS are the first ones with a real subscription login and the same program version, so they show whether it holds, without another session.

```powershell
node skill-list\compare-skills.mjs C:\khai-bass\results\harness-check
```

`PASS` means that no session shows anything beyond the list. **A name that is missing does no harm,** because the check only looks for extra ones. With an invented subscription token on Linux, Claude Code 2.1.358 showed 18 of the 19 names, and `claude-approvals` was not among them.

`STOP` means that no Tongues session may start. The list belongs to the frozen inputs, so changing it needs a new commit and the Owner's yes to the new hash.

**Result of 27 December:** with the real login, BASS showed 19 Skills: 18 of our 19 names, without `claude-approvals`, and `eval-builder` beyond them. That name stands in the program of version 2.1.358 itself, so it is one of its own Skills. It is on the list now. The names of the plugins are still to be compared.
