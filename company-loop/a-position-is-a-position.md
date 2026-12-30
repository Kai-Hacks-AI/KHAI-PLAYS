# A Position is a Position

*company/147 and the Critic's marks, for the Owner, through the Impresario. State of 30 December 2026, 23:13 Copenhagen. Nothing is raised or started by us. Not for anybody who performs, writes or reads in a round, or for the Critic.*

**Every question and round that hasn't been played now calls a Position a Position.** Nothing else in them has changed. What has run keeps its words.

## For the Owner

> Yes to the marks for the Critic's third visit, `auth-048` of `company-positions`, with SHA-256 `baa0b4bddc57826162dc9d81d181616b19cd5201e21ac8e68bf9442e6509ebdb`. It covers one session and holds once it has been cast unchanged with my review.

> Yes to the round of the Position Intendant, as `round-intendant-standing.md` of `company-positions` says it, with SHA-256 `a62f55f45009debf16e2121b68c8284fe3bf956d0a2543d8bcada5377d5a56dd`. It covers the four sessions named there and holds once that round has been cast unchanged with my review.

> Yes to the round of the Position Impresario, as `round-impresario-standing.md` of `company-positions` says it, with SHA-256 `bdb2bf153be389bb495f2c3db31920050be98d83ad6c2c40262fbbe349b6a722`. It covers the four sessions named there and holds once that round has been cast unchanged with my review.

These replace every earlier yes to the same sessions. A dry run comes before each of them, as before.

## File by file

**The questions get new files.** The old ones have already been put to the Critic's first two visits, so they stay as they ran.

| New file | In place of | What changed |
|---|---|---|
| `reading-position-two-visitors.md` | `reading-two-visitors-from-the-work.md` | "a page about a standing" is "a Position, a standing". "page" is "Position" in three more places |
| `reading-position-in-the-chair.md` | `reading-in-the-chair.md` | "The first page above is a standing" is "The first text above is a Position, a standing". "Don't explain the page" is "Don't explain the Position" |
| `reading-position-marks.md` | `reading-marks.md` | "a page about a standing" is "a Position, a standing". "page" is "Position" everywhere else |
| `reading-position-marks-one-visit.md` | `reading-marks-one-visit.md`, never used | the same |

**The two rounds change in place,** because nothing of them has run.

| File | What changed |
|---|---|
| `round-intendant-standing.md`, `round-impresario-standing.md` | "page" is "Position" where it meant one. Where it meant the file itself, it now says "round" or "description". The names and hashes of the three questions and the numbers of the authorizations are new |
| `auth-057`, replaces `auth-049` | the same words, the new first question |
| `auth-061`, replaces `auth-053` | the same words, the new first question |
| `auth-048` | new. It gives the marks the corrected question and says so |

**The three Positions themselves are unchanged,** and so are the visits and answers.

**Left as it is:** `round-critic-one-more-visit.md` still says "page", because two of its three sessions have run under it. That is why the marks need a yes of their own.

## What this means for comparing

**The Critic's third marks are asked with a slightly different question than the first two.** The task is the same and only the name of the thing has changed. Still, if the third marks sound different, this small change is one of the possible reasons.

## Raising it

All on `rehearsal/company/positions`.

| | Built on | Questions and round | Authorization |
|---|---|---|---|
| **Critic, the marks** | the record of the answer, `cb26234d` | `12b89e50f042cc9535c0d699aaf8f96708b66f05` | `007c9525aca164d6e828051a7c51c584e5536f6e`, `auth-048` |
| **Intendant** | `31f2d1cf` | `63a4dc7ea87fb33e7c7d018248a3189a5b4c56e6` | `11ed7fc46d59b97e8ae91afb1f505dd11ea76053`, `auth-057` |
| **Impresario** | `31f2d1cf` | `7508d642cc9420b108cee24e6ac1a6488228f14f` | `9bf5f05bb9e866e7113b233b5ade2aa2d29013d6`, `auth-061` |

The later numbers are 058 to 060 and 062 to 064. The three are independent. Until the new ones land, `auth-049` and `auth-053` could still be started, so please don't start them.

## Checked

The delivery check passes for all three as Castings. The runner's own code reads the three authorizations and puts the messages together, and "page" stands in no question any more. The language check passes. No model was asked, and we haven't seen any marks.

## Added on 31 December, 00:15 Copenhagen: the Intendant's chair

The two visits of `auth-057` can be used as they are. To raise from `workshop/company/positions/intendant-chair`, on top of the record of that session:

| | Commit | SHA-256 of the authorization |
|---|---|---|
| `auth-058`, the first visitor | `1ad3e31ac8ad7d7fb43b170788e1d157fcf12863` | `ac30d0cec183a7dd6bde239e888b38b7a67d432d320bdce9936d036571dfdd8b` |
| `auth-059`, the second visitor | `d7f48a595af99c6636ee90cef22414a9d21e4dee` | `1bf9f30ef8a8c38253b93f52d27c005eef8d6f686ea3df0d6afee9e7ca6632b3` |

Both fall under the one yes to the round and need no new one. They pin the commit of the record, `0aace4b4a5d08c28147dadb86d72a5e09644fa98`. Land them with a merge commit.

## Added on 31 December, 00:50 Copenhagen: the Intendant's marks

`auth-060`, commit `e497c76a95a6a8caef3ca1c83a9b1528f1d3ade4`, SHA-256 `2aed5b63a232754dbab1e73891d394eba95176c23eb997f1d3d51276cb1acd70`. To raise from `workshop/company/positions/intendant-marks`, on top of the record of `auth-058` and `auth-059`, whose commit `d02fc23f` it pins. Land both with a merge commit. After this session the round stops.
