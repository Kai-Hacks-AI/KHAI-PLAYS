# Unblinding

The blind-reading phase was concluded on 2026-12-20 at the Owner's request, in [review 6430005580](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/pull/88#pullrequestreview-6430005580).

## Key verification

- **The key published is the original.** [`reading-key.json`](reading-key.json) is a byte copy of the file the coordinator wrote when it generated the reading copies. It was held outside the repository until now.
- **Its SHA-256 matches the digest recorded in advance.** The SHA-256 is `4dea61ba11f0bffd38ec50398a46639021220903c90491000f361ad136c93c66`, the digest in [`README.md`](README.md). That digest was committed in `a8c99ce` at 2026-12-20T11:15:54Z.
- **Both reading reviews came after the digest was committed.** They were submitted at 11:37:26Z and 11:50:13Z, against head `6f569f8`, which contains the digest.

## Key

| Source | A | B | C | D |
| --- | --- | --- | --- | --- |
| `i-g` | R | E1 | M | E2-final |
| `ii-v2` | E2-final | E1 | R | M |
| `ii-g2` | E2-final | E1 | M | R |
| `iii-4.1` | E2-final | R | M | E1 |
| `iv-d2` | E1 | E2-final | M | R |
| `iv-d3` | E1 | E2-final | R | M |

E2-final is the E2 edition after the Publisher round. For `iii-4.1` it is the revision the Publisher declined; see [results](../results.md#publisher-round).

## Notes lodged before unblinding

- [Independent assistant blind reading notes](notes/assistant-advisor-notes.md). These are AI advisor notes, not the Owner's reading or disposition. The advisor states its own limits: it was familiar with the Plays and the design in advance, and headings and setting disclose some presentation methods.
- [Owner observation after the reading](notes/owner-observation.md). This is a qualitative artistic acceptance concern. It is not a request to revise the frozen experiment.

## The advisor's stated preferences, mapped by the key

This table only translates labels. Each preference is quoted from the advisor's notes, and the coordinator adds no judgement.

| Source | Advisor's preference, as stated | By arm |
| --- | --- | --- |
| `i-g` | “D, close to B. B is a credible alternative where editorial restraint is valued.” | E2-final, close to E1 |
| `ii-v2` | “B for an audience edition, D for a participant-facing record. A also works well.” | E1 for an audience edition; M for a participant-facing record; E2-final also works well |
| `ii-g2` | “A narrowly over B for clarity of the distinct dramatic planes; C has value when preserving the lived interaction is the commission.” | E2-final narrowly over E1; M for the lived interaction |
| `iii-4.1` | “A and D close; A slightly more continuous, D clearer about location.” | E2-final and E1 close |
| `iv-d2` | “A narrowly over B on characterization and clarity, subject to declared extent and the target perspective. C if the purpose is fidelity to the lived interactive experience.” | E1 narrowly over E2-final; M for the lived interaction |
| `iv-d3` | “B narrowly over A for audience reading. D for the participant's own recollection.” | E2-final narrowly over E1; M for the participant's recollection |

In every source, the advisor's audience preference falls on E1 or E2-final, never on R or M. It preferred E2-final outright in three sources (`i-g`, `ii-g2` and `iv-d3`) and E1 outright in two (`ii-v2` and `iv-d2`). It held the two equal in `iii-4.1`. Where it named a second use, a participant-facing record or the lived interaction, it pointed to M in four sources.
