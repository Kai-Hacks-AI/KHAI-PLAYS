# The first writing session, filled in as far as possible

*For the operator. Nothing here starts a session. The author never sees this page.*

This fills in Tech Table's [checklist](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8102631982) and the parts of its [first version](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100479315) that still apply, for the session that writes the Grimm lens. **OPEN** marks what is missing today.

## What the operator sets

| Name in the checklist | Value |
|---|---|
| `$SESSION_ID` | `patterns-grimm-w1` |
| `$REPO` | `C:\src\KHAI-PLAYS`, the clone on the Windows machine. It never enters the room |
| `$PIN_COMMIT` | `6560cf8a7124986d3303498bca46a9a20bfe5e94`, the merge of [#515](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/515) on `rehearsal/patterns/grimm`. It holds the brief and the Skill |
| `$SKILL_NAME` | `khai-playwright` |
| `$ROOM` | `C:\khai-rooms\patterns-grimm-w1`, outside the clone and the user's folder |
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
| `patterns/grimm/commissions/patterns-grimm/author-brief.md` | 25524 | `fd4ad3cbd823bcc78399858fc1fa5bca15190ee24a2b12261bf4fd96567f1b96` | [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/411#issuecomment-8105359870), [cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/510), and [renewed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/515) after the Owner's [clarification](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8115274487) |
| `.claude/skills/khai-playwright/`, 13 files | | see below | in place: all 13 have these hashes on `rehearsal/patterns/grimm` |

Nothing else goes in: not the issue, the other files of the package, the Andersen brief, a Pattern, a tale or this page.

**The first message,** `turn-1-input.txt`, is [write-grimm.txt](messages/write-grimm.txt), SHA-256 `9c5d4e990cdc9ab32907411eab69a98baae770b419e2db03d9d078cea6849bad`. **Every later message** is the unchanged output of the acceptance commands and nothing else.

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
| 1 | The Owner has accepted the new Part 1 of #411, and its supplement | Part 1 [approved](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/411#issuecomment-8102752362); supplement [approved](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/411#issuecomment-8103586619) |
| 2 | Step 2 of #435 and part A of #432 have opened | done. The Skill on `rehearsal/patterns/grimm` is the one listed above |
| 3 | The unit is registered and the briefs are cast | [registered](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/488) and [cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/510), renewed with [#515](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/515) |
| 4 | The [authorization](../lens-briefs/patterns/grimm/commissions/patterns-grimm/authorizations/auth-001.md) is cast and names the commit and every hash | **OPEN.** Our draft names the old brief. Tech Table's renewed file (1002) takes its place |
| 5 | The checklist has been tried once on Windows, with a stand-in and no model: only this Skill loads, the four tools are the right ones, and reading and writing outside the room are refused | **OPEN** on Windows: [`try-start.ps1`](manual-start) does it with one command. On Linux [all three were seen](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100587684), and the command passes there |
| 6 | The five gaps in the checklist are closed: start of the room, check of the login, a command for the hash of the brief, times and message hash in the receipt, deleting `temp` ([623](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8102515297)) | closed in `start-lens.ps1`. `temp` is deleted with step 4 of [923](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8107367348) |
| 7 | Claude Code 2.1.358 is installed on that machine | done with the BASS runs. `start-lens.ps1` checks the version again |
| 8 | The texts for the reader's checks in this language are ready and their hashes are posted. #473 asks for that before the first session, and this is the first one | done: all eight German texts [passed](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/241#issuecomment-8115890813), and their hashes are on #473 |
| 9 | The four BASS runs are finished, because they use the same machine and the same subscription limit | done. Their reading doesn't touch this session |

## After every message

The step `Start-Turn` checks the exit code, the model, the version, the tools and that no connector is there. By hand:

1. Copy the five files to a clean clone outside the room and run the [acceptance commands](../lens-briefs/patterns/grimm/commissions/patterns-grimm/acceptance.md) there. The index and `check-unit` need a commit, so commit them in that clone only.
2. If a command fails and fewer than three returns are used, write its unchanged output to the next `turn-k-input.txt`.
3. If the author says that something is missing, stop. The Owner is asked.

## The receipt

`manual-receipt.json`, with what is known today:

```json
{
  "route": "option-b-manual-interim",
  "session_id": "patterns-grimm-w1",
  "authorization_ref": null,
  "room_path": "C:\\khai-rooms\\patterns-grimm-w1",
  "room_outside_repo_and_profile": null,
  "pin_commit": "6560cf8a7124986d3303498bca46a9a20bfe5e94",
  "skill_name": "khai-playwright",
  "skill_file_hashes": null,
  "input_hashes": {
    "patterns/grimm/commissions/patterns-grimm/author-brief.md": "fd4ad3cbd823bcc78399858fc1fa5bca15190ee24a2b12261bf4fd96567f1b96"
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
