# The Castings of Schauspielhaus Grimm, prepared

*company/53, for the Impresario. State of 29 December 2026. Nothing here is raised, and nothing starts a reading. Each reading needs the Owner's own yes, and the house waits until its turn comes.*

**Schauspielhaus Grimm now stands where Andersens Teater stood before its reading Castings.** The packets are corrected, the runner is accepted and named in all three drafts, and the Castings only need to be put on a branch.

| | Andersens Teater | Schauspielhaus Grimm |
|---|---|---|
| Runner | accepted, and repaired since: `c764a9b3` for Claude Code | the same |
| Packets without the invitation | corrected | corrected, and rendered again with the accepted runner: the same, to the letter |
| Drafts | `auth-004` to `auth-006` | `auth-006` to `auth-008`, new hashes since today |
| Castings | one accepted, one waiting for the Owner | three prepared here |
| Words of a yes | on the pages | [the German readings](german-grimm.md), [the Critic](critic-grimm.md) |
| Sync | landed | prepared below. The Castings don't need it |

## What changed in the drafts

**One line each:** `harness_commit` names the accepted runner, for the Critic the repaired one, `c764a9b31632d83240ade60eaf7ea9ce79ac9f0a` (company/82), for Codex still `b63d05575451953bed909439810ab73879e68ba6`. So a yes now leaves one value open instead of two, the commit of the package, which exists only when it is cast. No yes had been given to the older hashes.

| Draft | SHA-256 |
|---|---|
| [`auth-006`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/authorizations/auth-006.md), the Critic | `92730f8f2b9ee1d30fe83aa60743e395eb58a7a9aac7571ac838f7ff08aa1cc5` |
| [`auth-007`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/authorizations/auth-007.md), first German reading. **Cast, refused by the runner, and replaced by `auth-009`, which is cast too** | `5185bb8c316010fe3e3564b1329ba1cc63a03a0601ae70668b793e00f601b4c0` |
| [`auth-008`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/authorizations/auth-008.md), second German reading. **Void since the correction of 29 December,** and renewed only if the Owner wants it | `935f2be9fcf2812af5eee87f32acbb641306a2008ba046ebf6f6c19fdcc8009c` |

## The three Castings

| | Patches, in this order | Then the draft |
|---|---|---|
| **First German reading** (done) | [`1-overview`](../final-briefs/playhouse-openings/grimm/castings/1-overview.patch), [`2-german`](../final-briefs/playhouse-openings/grimm/castings/2-german.patch) | `auth-007` |
| **Second German reading** | none, if the first is in | `auth-008` |
| **The Critic** | [`3-critic`](../final-briefs/playhouse-openings/grimm/castings/3-critic.patch), then [`4-critic-authorization`](../final-briefs/playhouse-openings/grimm/castings/4-critic-authorization.patch). **Its steps stand on [its own page](critic-grimm.md#for-the-impresario)** | `auth-006`, in the second patch |

**The draft is a commit of its own,** because it has to name the commit before it. In Git Bash, in a clone of KHAI-PLAYS, for the first German reading:

```text
git fetch origin rehearsal/playhouses/grimm claude/project-thread-rvkaru
git switch -c workshop/playhouses/grimm/german-claude-code origin/rehearsal/playhouses/grimm

O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-openings/grimm
C=playhouses/grimm/commissions/playhouses-grimm
git show $O/castings/1-overview.patch | git am
git show $O/castings/2-german.patch | git am

P=$(git rev-parse HEAD)
git show $O/commissions/playhouses-grimm/authorizations/auth-007.md | sha256sum
git show $O/commissions/playhouses-grimm/authorizations/auth-007.md | sed "s/^  commit: null/  commit: \"$P\"/" > $C/authorizations/auth-007.md
git add $C/authorizations/auth-007.md
git commit -m "CAST: the authorization of the German reading with Claude Code (auth-007)"
```

The hash that `sha256sum` prints must be the one in the Owner's yes. Both patches of the first reading are on the Rehearsal now. For the other two Castings, change the branch, the patches and the number. We suggest the branches `workshop/playhouses/grimm/german-codex` and `workshop/playhouses/grimm/critic`.

**If a German reading leads to a correction,** the house's text changes, and with it the draft for the Critic. Then we renew it and the Owner gets the page again.

## The Sync

**Merging `repertoire` at `89c8728d` into the Rehearsal goes without a conflict and changes no file of the house.** The tree is then `b25b1bebd55d1598ed0b2da3cea9323419957839`. We advise waiting: the Opening of Andersens Teater changes `repertoire` again, so one Sync after it is enough.

## Checked

On Linux with Node 24, no model asked:

- **The delivery check** passes each of the three Castings, on the Rehearsal as it is and after the Sync, and the Sync itself.
- **All three readings with the accepted runner:** check, setup, start and record, with the real programs, an invented login and stand-ins. For this the Castings lay one after the other on the synced Rehearsal.
- **The three messages** are the same as the [rendered ones](../final-briefs/playhouse-openings/grimm/rendered-readings) on the Owner's pages, to the letter, and hold 46 passages.
- **The house as a whole** passes the house check: shape, format, language, links, index and loans.

**Not checked:** Windows, where the readings will run.
