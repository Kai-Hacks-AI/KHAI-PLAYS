# Three writing sessions, drafted: Hans Christian Andersen, Jacob Grimm, Wilhelm Grimm

*company/104, renewed with the corrected briefs of company/106, for the Impresario. State of 30 December 2026, 00:55 Copenhagen. Drafts only: nothing is raised, started or asked of the Owner yet. Don't show this page to an author.*

**Each man has a draft of his own, and none waits for another.** Each names the Personas commission of its house, and its author gets fourteen files: the man's own brief and the Playwright Skill. No author hears of a Position, a casting, the other house or another Persona.

| | Authorization | First message | SHA-256 of the draft, both commits null |
|---|---|---|---|
| **Hans Christian Andersen** | [`auth-011`](playhouses/andersen/commissions/playhouses-andersen-personas/authorizations/auth-011.md) of `playhouses-andersen-personas` | [`writing-andersen.md`](playhouses/andersen/commissions/playhouses-andersen-personas/writing-andersen.md) | `5afe6d6c18951937d4d009c947df422ed7a9387f677338a8d40bc0ed1b0e81c2` |
| **Jacob Grimm** | [`auth-011`](playhouses/grimm/commissions/playhouses-grimm-personas/authorizations/auth-011.md) of `playhouses-grimm-personas` | [`writing-jacob.md`](playhouses/grimm/commissions/playhouses-grimm-personas/writing-jacob.md) | `e1b8ff6397cf78769c95660891ead56b2c487163c0c2726bb3d13e5bb8c7673e` |
| **Wilhelm Grimm** | [`auth-012`](playhouses/grimm/commissions/playhouses-grimm-personas/authorizations/auth-012.md) of `playhouses-grimm-personas` | [`writing-wilhelm.md`](playhouses/grimm/commissions/playhouses-grimm-personas/writing-wilhelm.md) | `c7a7b9c583acb0b045db49b1a142818018c28d9e3df119e518da8471d566d79c` |

**The same for all three:** Claude Opus 5.6 at medium effort in Claude Code 2.1.358, at most 120 minutes, one session and one in reserve for a technical failure only. The output of the format checks goes back at most three times, and the runner sends it itself. These are the terms of Jette's session. The Owner may want others for one man, and then only his draft changes.

The numbers are free in both open commissions of each house. `auth-010` stays reserved for the Critic.

## What has to be there before one is raised

1. **The brief is accepted** and merged into the Personas Rehearsal of its house, after the Owner's decision. Scene Shop has read the three letters (company/102), and the briefs follow that reading.
2. **The runner is merged,** after its trial on Windows. Its commit goes into the draft.

**If a brief changes on the way,** its hash in the draft changes, and with it the hash of the draft. The first message stays. The check at the end shows it, because another hash comes out. Tell us, and we renew the draft.

## Raising one

For Andersen. For the brothers, take the lines from the table below.

```text
git fetch origin
git switch -c workshop/playhouses/andersen-personas/hans-christian-andersen-session origin/rehearsal/playhouses/andersen-personas
O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-personas/sessions/patches
A=playhouses/andersen/commissions/playhouses-andersen-personas/authorizations/auth-011.md
N=andersen
R=<the full commit of the merged runner>
git show $O/$N-1-message.patch | git am
P=$(git rev-parse HEAD)
git show $O/$N-2-authorization.patch | sed "s/^+  commit: null/+  commit: \"$P\"/; s/^+  harness_commit: null/+  harness_commit: \"$R\"/" | git am
git show HEAD:$A | sed "s/^  commit: \"$P\"/  commit: null/; s/^  harness_commit: \"$R\"/  harness_commit: null/" | sha256sum
sha256sum playhouses/andersen/commissions/playhouses-andersen-personas/author-brief-andersen.md
```

The first hash must be the one in the table at the top. The second must stand in the draft beside the brief.

| | Branch, from the Personas Rehearsal of its house | `N` | `A` |
|---|---|---|---|
| **Jacob** | `workshop/playhouses/grimm-personas/jacob-grimm-session` | `jacob` | `playhouses/grimm/commissions/playhouses-grimm-personas/authorizations/auth-011.md` |
| **Wilhelm** | `workshop/playhouses/grimm-personas/wilhelm-grimm-session` | `wilhelm` | `playhouses/grimm/commissions/playhouses-grimm-personas/authorizations/auth-012.md` |

**Merge with a merge commit,** so that the commit named in the authorization stays there.

`R` is the runner's own commit, `9932639f` as delivered today, if it is merged unchanged. A merge commit on top of it does as well, as long as the runner's files are the same.

## The words of a yes, once both are there

> Yes to one session that writes the Persona of Hans Christian Andersen, as in the draft `auth-011` of `playhouses-andersen-personas` with SHA-256 `5afe6d6c18951937d4d009c947df422ed7a9387f677338a8d40bc0ed1b0e81c2`, with one in reserve. The runner is `<commit>`. Writing only, no casting.

For Jacob and Wilhelm the name, the number, the commission and the hash change. **When each session starts is a word of its own.**

## Checked

On Linux, on a copy of the repository with the three packages, the drafts and the runner `9932639f` merged as they would be:

- Each draft was raised with the lines above, and the hash came out.
- Each passes the delivery check as a Casting, two files.
- For each the runner ran check, setup, start, one return and the record, with the real Claude Code 2.1.358, an invented login and a stand-in in place of the model. All twenty points of the trial held. That was with the briefs before company/106. Since then only the briefs and their hashes changed, and it wasn't run again.

**Not checked:** Windows. No model was asked to write anything.
