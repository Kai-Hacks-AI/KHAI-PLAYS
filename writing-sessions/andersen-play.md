# The writing session for the Andersen Play, filled in as far as possible

*For the operator. **Held:** nothing here starts a session, and nobody is asked yet. The author never sees this page.*

One new session writes the whole Play in Danish. It is started by hand from the checklist that the [lens sessions](../lens-evaluation/writing-session-andersen.md) use. **OPEN** marks what is missing today.

## What the operator sets

| Name in the checklist | Value |
|---|---|
| `$SESSION_ID` | `plays-andersen-play-w1` |
| `$REPO` | **OPEN:** the clone on the Windows machine. It never enters the room |
| `$PIN_COMMIT` | **OPEN:** the tip of `rehearsal/plays/andersen-play` when the brief is cast and everything it waits for has reached it by a Sync |
| `$SKILL_NAME` | `khai-playwright` |
| `$ROOM` | `C:\khai-rooms\plays-andersen-play-w1`, a new folder outside the clone and the user's folder |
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
| `plays/andersen-play/commissions/plays-andersen-play/author-brief.md` | `074cd22e64c99615e81b157e2673198af55085279c4c5d1b31a542ea87f048ba` | 21923 bytes, [cast](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/514) at `1db7fd6` on `rehearsal/plays/andersen-play`. **It changes once more,** see condition 5 |
| `patterns/andersen/play.md` | `null` | **OPEN:** the opened lens (#412) |
| `patterns/andersen/position/narrator.md` | `null` | **OPEN:** the opened lens (#412) |
| `patterns/andersen/process/telling.md` | `null` | **OPEN:** the opened lens (#412) |
| `patterns/andersen/pitch/andersen.md` | `null` | **OPEN:** the opened lens (#412) |
| `tale/page-1.jpg` to `page-3.jpg` | `null` | **OPEN:** *Prindsessen paa Ærten*, 1835, first booklet, pp. 42–44, as images of the print. The brief says that the print counts and not a machine reading |
| `.claude/skills/khai-playwright/`, 13 files | see the authorization | **OPEN:** the Skill of today is listed. The wording of `voice` and #512 will change it |

Nothing else goes in: not the issue, not the other files of the commission, no Sourcebook, no findings, no other file of the Pattern, no House, and nothing about the Grimm Play.

**The first message** is [write-andersen-play.txt](write-andersen-play.txt), SHA-256 `4356f7a3e3a4ca77620f66fc5406aff9ee8975a584923c77a63c44d3e8c74ee5`. **Every later message** is the unchanged output of the acceptance commands and nothing else.

The [draft of the authorization](plays/andersen-play/commissions/plays-andersen-play/authorizations/auth-001.md) names the same files. It is filled in and cast last.

## Before the start

| | Condition | State |
|---:|---|---|
| 1 | The Owner has accepted the brief, and it is cast | done, [#514](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/514) |
| 2 | The Andersen lens has been written, tested and opened with its findings (#412, #473) | **OPEN** |
| 3 | Language and Tongues have been tested and opened (#371, #372) | **OPEN** |
| 4 | The Skill's new guidance has opened (#433, #434), with the wording of `voice` after the four BASS runs | **OPEN** |
| 5 | #512 is built. Then [`andersen-play.patch`](../princess-play-briefs) is cast: the line `owner: plays/andersen-play/play.md`, and "an Andersen Play" for "a Andersen Play" | [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/512#issuecomment-8118807619), **OPEN:** not built |
| 6 | A Sync has brought all this to `rehearsal/plays/andersen-play`, and every hash above is filled in again | **OPEN** |
| 7 | The Owner has authorized this one session | **OPEN** |

**It doesn't wait for the Houses.** The Play makes its own people and places.

## After every message

1. Copy the new files to a clean clone outside the room and run the commands of [`acceptance.md`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/1db7fd62da7c21d1db1b53ce8ac011f79f5a2d0e/plays/andersen-play/commissions/plays-andersen-play/acceptance.md) there.
2. If a command fails and fewer than three returns are used, its unchanged output is the next message.
3. If the author says that something is missing, or asks for a loan, stop and ask the Owner.

The receipt is `manual-receipt.json`, as for the lens sessions, with these names and hashes. Nobody uses the text before all checks of the receipt pass, and the operator isn't the one who reads it.
