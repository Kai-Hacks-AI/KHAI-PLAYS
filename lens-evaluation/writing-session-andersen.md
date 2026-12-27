# The writing session for the Andersen lens, filled in as far as possible

*For the operator. Nothing here starts a session. The author never sees this page.*

This fills in Tech Table's [checklist](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8102631982) and the parts of its [first version](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100479315) that still apply, for the session that writes the Andersen lens. **OPEN** marks what is missing today.

## What the operator sets

| Name in the checklist | Value |
|---|---|
| `$SESSION_ID` | `patterns-andersen-w1` |
| `$REPO` | `C:\src\KHAI-PLAYS`, the clone on the Windows machine. It never enters the room |
| `$PIN_COMMIT` | `04d0d9e374b923f170292e37b046d480ea9b9ea6`, the merge of [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518) on `rehearsal/patterns/andersen`. It holds the brief and the Skill |
| `$SKILL_NAME` | `khai-playwright` |
| `$ROOM` | `C:\khai-rooms\patterns-andersen-w1`, outside the clone and the user's folder |
| `$CLAUDE_CMD` | `C:\khai-bass\claude\node_modules\@anthropic-ai\claude-code\bin\claude.exe`, installed for the BASS runs from [this lock file](../bass-run/claude). That folder has to stay until the lens sessions are over. Not `Get-Command claude`: with npm 12 that may be an empty placeholder |
| `$LOGIN_VAR` | `CLAUDE_CODE_OAUTH_TOKEN`, the subscription token of the BASS runs. No API key, because no metered use is allowed. Its value is never written down |
| `$MAX_MINUTES` | `120` |
| `$TOOLS` | `Read,Write,Edit,Skill` |
| `$TOOLS_SEEN` | `Edit,Read,Skill,Write` |
| `$MAX_TURNS` | `4`: the first message and up to three returns |
| Model, effort | `claude-opus-5-6`, `medium` |

## What goes into the room

| File in `$WORK` | Bytes | SHA-256 | State |
|---|---:|---|---|
| `patterns/andersen/commissions/patterns-andersen/author-brief.md` | 25697 | `67fb8967e15ef39ca7276e683c354fca66ca8330515420c03ef81ea3ea346bdd` | [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/412#issuecomment-8105369213) and [cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/511). Renewed with [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518) after the Owner's [clarification](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8115274487), merged at `04d0d9e` |
| `.claude/skills/khai-playwright/`, 13 files | | see below | in place: all 13 have these hashes on `rehearsal/patterns/andersen` |

Nothing else goes in: not the issue, the other files of the package, the Grimm brief, a Pattern, a tale or this page.

**The first message,** `turn-1-input.txt`, is [write-andersen.txt](messages/write-andersen.txt), SHA-256 `44bb05fffb5bdf5bb979223cd4c78e9b64a478897ed91753c9802f1ddd659f31`. **Every later message** is the unchanged output of the acceptance commands and nothing else.

<details><summary>The Skill as step 2 brought it</summary>

Step 2 opened with [#485](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/485), and we compared all 13 files. If a change to the Skill opens before the session (our 560 or Tech Table's 594) and a Sync brings it here, the hashes change and the authorization no longer holds.

| File | SHA-256 |
|---|---|
| `SKILL.md` | `b6e45f30ca3e5395d27cea8ffa1142442bba36fb5e6a64442bf96825cfeff592` |
| `references/choosing-material.md` | `4dde29d8baedb42828c7f406eee52489192035a766d661d11f36b3dde2ffc075` |
| `references/persona.md` | `5e882bbc69cbcadf2d76182c8eaf031fd42955dcda0c94f797420fd96a665c33` |
| `references/piece.md` | `0df7fc69efc844078d072d5e958ee4f76708507744b9865d9c2d44632b74e82c` |
| `references/pitch-defaults.md` | `51da0b465d101573bb13646b93fb95dc02e89f3d4b967a8a409a2391980d1a84` |
| `references/pitch.md` | `4fff7182e49d3e968b1eaadb4dcd2811429b804659ecdf19fb51e0dafc557aeb` |
| `references/place.md` | `dbddf5ecdce8c235cd43eee8beb15456cd9ed9226fe8295bcbf53b2b3a170d48` |
| `references/plan.md` | `a81cee4bab2634effdb2a890c64a0cc65a7c25f577cd0319853edba4985feefc` |
| `references/play.md` | `c5364a24c8b3d4f92cc38ceb5f895e460ffef134d364c4a3801e181c0bc364bc` |
| `references/plot.md` | `4cc940879c9a6d19cb39a37c1130075bd302e84333d23e4365955555eeda04fe` |
| `references/position.md` | `191d4df99b1f718874c5ca7fac0a65e8c809295ca6f4efcf6ed19c4f1606bcaa` |
| `references/process.md` | `4686c21b496f34315bd060751a54fde56293e5c1988cf72a9b185fe51e5c3e25` |
| `references/sourcebook.md` | `6de765109ce9d0bf215c4ba3e7524e4d82653699579ca3d4709938198ac1f91c` |

</details>

## Before the start

| | Condition | State |
|---:|---|---|
| 1 | The Owner has accepted the new Part 1 of #412, and its supplement | Part 1 [approved](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/412#issuecomment-8102766788); supplement [approved](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/412#issuecomment-8103593735) |
| 2 | Step 2 of #435 and part A of #432 have opened | done. The Skill on `rehearsal/patterns/andersen` is the one listed above |
| 3 | The unit is registered and the briefs are cast | [registered](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/491) and [cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/511). renewed with [#518](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/518) |
| 4 | The [authorization](../lens-briefs/patterns/andersen/commissions/patterns-andersen/authorizations/auth-001.md) is cast and names the commit and every hash | **OPEN:** complete, waits for its PR |
| 5 | The checklist has been tried once on Windows, with a stand-in and no model: only this Skill loads, the four tools are the right ones, and reading and writing outside the room are refused | **OPEN:** once with the values for Andersen, with [`try-start.ps1`](manual-start-andersen). With those for Grimm it [passed on Windows](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8118878230) |
| 6 | The five gaps in the checklist are closed: start of the room, check of the login, a command for the hash of the brief, times and message hash in the receipt, deleting `temp` ([623](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8102515297)) | closed in `start-lens.ps1`. `temp` is deleted with step 4 of [923](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8107367348) |
| 7 | Claude Code 2.1.358 is installed on that machine | done with the BASS runs. `start-lens.ps1` checks the version again |
| 8 | The texts for the reader's checks in this language are ready and their hashes are posted | done: all eight Danish texts [passed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8118383307), and their [hashes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8118394384) are on #473 |
| 9 | The four BASS runs are finished, because they use the same machine and the same subscription limit | done. Their reading doesn't touch this session |
| 10 | The test inputs for this lens are frozen: `freeze.mjs check andersen with-ten` has passed on Windows, 29 sessions with stand-ins | [done](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/473#issuecomment-8129086912) |

## After every message

The step `Start-Turn` checks the exit code, the model, the version, the tools and that no connector is there. By hand:

1. Copy the five files to a clean clone outside the room and run the [acceptance commands](../lens-briefs/patterns/andersen/commissions/patterns-andersen/acceptance.md) there. The index and `check-unit` need a commit, so commit them in that clone only.
2. If a command fails and fewer than three returns are used, write its unchanged output to the next `turn-k-input.txt`.
3. If the author says that something is missing, stop. The Owner is asked.

## The receipt

`manual-receipt.json`, with what is known today:

```json
{
  "route": "option-b-manual-interim",
  "session_id": "patterns-andersen-w1",
  "authorization_ref": null,
  "room_path": "C:\\khai-rooms\\patterns-andersen-w1",
  "room_outside_repo_and_profile": null,
  "pin_commit": "04d0d9e374b923f170292e37b046d480ea9b9ea6",
  "skill_name": "khai-playwright",
  "skill_file_hashes": null,
  "input_hashes": {
    "patterns/andersen/commissions/patterns-andersen/author-brief.md": "67fb8967e15ef39ca7276e683c354fca66ca8330515420c03ef81ea3ea346bdd"
  },
  "env_allowlist_names": null,
  "anthropic_base_url_absent": null,
  "model": "claude-opus-5-6",
  "effort": "medium",
  "program_version": "2.1.358",
  "tools": "Read,Write,Edit,Skill",
  "disallowed_tools": "Bash,WebFetch,WebSearch,Agent,Task",
  "strict_mcp_config": true,
  "setting_sources": "project",
  "max_minutes": 120,
  "total_elapsed_minutes": null,
  "turns": [],
  "settings_and_home_deleted": null,
  "failed_property": null,
  "verdict": null
}
```

`null` is filled in during or after the session. Nobody uses the text before all ten checks of the receipt pass, and Tech Table or Preview Panel does that reading, not the operator.
