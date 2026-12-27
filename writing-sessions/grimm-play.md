# The writing session for the Grimm Play, filled in as far as possible

*For the operator. **Held:** nothing here starts a session, and nobody is asked yet. The author never sees this page.*

One new session writes the whole Play in German. It is started by hand from the checklist that the [lens sessions](../lens-evaluation/writing-session-grimm.md) use. **OPEN** marks what is missing today.

## What the operator sets

| Name in the checklist | Value |
|---|---|
| `$SESSION_ID` | `plays-grimm-play-w1` |
| `$REPO` | **OPEN:** the clone on the Windows machine. It never enters the room |
| `$PIN_COMMIT` | **OPEN:** the tip of `rehearsal/plays/grimm-play` when the brief is cast and everything it waits for has reached it by a Sync |
| `$SKILL_NAME` | `khai-playwright` |
| `$ROOM` | `C:\khai-rooms\plays-grimm-play-w1`, a new folder outside the clone and the user's folder |
| `$LOGIN_VAR` | **OPEN:** the name of the one login variable. Its value is never written down |
| `$MAX_MINUTES` | `180` |
| `$TOOLS` | `Read,Write,Edit,Skill` |
| `$TOOLS_SEEN` | `Edit,Read,Skill,Write` |
| `$MAX_TURNS` | `4`: the first message and up to three returns |
| Model, effort, program | `claude-opus-5-6`, `medium`, Claude Code 2.1.358 |
| Sessions | 1, and 1 in reserve for a technical failure that is written down before anyone reads the text. Never for a weak text |

## What goes into the room

| File in `$WORK` | SHA-256 | State |
|---|---|---|
| `plays/grimm-play/commissions/plays-grimm-play/author-brief.md` | `bfb222c9b13773ae93a861a36c5d44773a897e872e00ff473ca6ecd961a638ab` | 17857 bytes, from [`final-briefs`](../final-briefs/plays/grimm-play/commissions/plays-grimm-play). [Cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/513) at `291c930`. **It changes once more,** see condition 5 |
| `patterns/grimm/play.md` | `null` | **OPEN:** the opened lens (#411) |
| `patterns/grimm/process/telling.md` | `null` | **OPEN:** the opened lens (#411) |
| `patterns/grimm/position/teller.md` | `null` | **OPEN:** the opened lens (#411) |
| `patterns/grimm/pitch/grimm.md` | `null` | **OPEN:** the opened lens (#411) |
| `tale/page-1.jpg` to `page-3.jpg` | `null` | **OPEN:** *Die Erbsenprobe*, 1843, volume II, pp. 433–435, as images of the print. The brief says that the print counts and not a machine reading |
| `.claude/skills/khai-playwright/`, 13 files | see the authorization | **OPEN:** the Skill of today is listed. #433, the wording of `voice` after BASS and #512 will change it |

Nothing else goes in: not the issue, not the other files of the commission, no Sourcebook, no findings, no other file of the Pattern, no House, and nothing about the Andersen Play.

**The first message** is [write-grimm-play.txt](write-grimm-play.txt), SHA-256 `91cbf80b40d77e3dfcef75c0fade65fb3e86c0779411ef94f2d7d183b8910ba7`. **Every later message** is the unchanged output of the acceptance commands and nothing else.

The [draft of the authorization](plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md) names the same files. It is filled in and cast last.

## Before the start

| | Condition | State |
|---:|---|---|
| 1 | The Owner has accepted the brief, and it is cast | accepted on [#503](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/503#issuecomment-8105381988) with one correction, and cast with [#513](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/513) |
| 2 | The Grimm lens has been written, tested and opened with its findings (#411, #473) | **OPEN** |
| 3 | Language and Tongues have been tested and opened (#371, #372) | **OPEN** |
| 4 | The Skill's new guidance has opened (#433, #434), with the wording of `voice` after the four BASS runs | **OPEN** |
| 5 | #512 is built. Then [`grimm-play.patch`](../princess-play-briefs) is cast: the line `owner: plays/grimm-play/play.md` and the Owner's clarification of #217 | [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/512#issuecomment-8118807619), **OPEN:** not built |
| 6 | A Sync has brought all this to `rehearsal/plays/grimm-play`, and every hash above is filled in again | **OPEN** |
| 7 | The Owner has authorized this one session | **OPEN** |

**It doesn't wait for the Houses.** The Play makes its own people and places.

## After every message

1. Copy the new files to a clean clone outside the room and run the commands of [`acceptance.md`](../final-briefs/plays/grimm-play/commissions/plays-grimm-play/acceptance.md) there.
2. If a command fails and fewer than three returns are used, its unchanged output is the next message.
3. If the author says that something is missing, or asks for a loan, stop and ask the Owner.

The receipt is `manual-receipt.json`, as for the lens sessions, with these names and hashes. Nobody uses the text before all checks of the receipt pass, and the operator isn't the one who reads it.
