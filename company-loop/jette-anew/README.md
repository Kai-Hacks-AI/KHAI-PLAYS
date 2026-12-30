# Jette is written anew, and both versions are played

*company/136, for the Owner, through the Impresario. State of 30 December 2026, 18:06 Copenhagen, after your second review. Nothing is raised or started. Not for anybody who writes, performs or reads in either round, or for the Critic.*

**Two rounds, each with a yes of its own.** The first writes her anew in six sessions, and two of them are plays. The second lets the page of today and the new one tell the same story, and one reader who doesn't know what they are says which gives more to play with.

## For the Owner

**1. May Jette be written anew?** The words of a yes:

> Yes to the round in which Jette is written anew, as its page `round-jette.md` says it, with SHA-256 `0a2e0d94edd74da254fba371c8523c3d03557d4d491256ba78a8ecd9d5705820`. It covers the sessions named there and holds once that page has been cast unchanged with my review. Before the sessions I start one dry run for each kind of session: writing, playing, reading.

**2. Later, when the round is over and you have chosen its page: may both be compared?** It stays a separate exercise.

> Yes to the comparison of both versions of Jette, as its page `round-jette-compared.md` says it, with SHA-256 `46928b7548aafc4725b92b9383c55c9e55d52a31469ad9464e401327df614699`, with the page that I have chosen. It covers the second telling and the reading.

## The first round

| | Who | Does | Model |
|---|---|---|---|
| **1** | a Playwright | writes her once, whole, **and too much of it.** Up to three drafts are welcome | `claude-opus-5-6` |
| **2** | a Director and somebody who plays her | **play the whole version before anything is cut** | both `claude-opus-5-6` |
| **3** | a Dramaturg's eye | reads the version and the scene and draws the map: what the play drew out of her, what stays, what earns a file of its own, what goes | `claude-sonnet-5-6` |
| **4** | another Playwright | cuts to one short page of her, and makes at most four files that the map has named | `claude-opus-5-6` |
| **5** | a Director and somebody who plays her | **play the short page,** from the same first sentences | both `claude-opus-5-6` |
| **6** | another reader | lays both pages and both scenes side by side: what the cut preserved, what it lost, whether the page carries a person | `claude-sonnet-5-6` |
| | **you** | say whether this Jette goes into the comparison, whether a sentence comes back, and which few files stay | |

**Why different Agents.** Whoever has just written too much holds on to it, so somebody else cuts. And whoever reads is of another kind than whoever writes, because it wouldn't hear its own habits.

**One finished Jette is enough, or several drafts,** as you asked. Each step takes what has arrived, and no number stops the round or makes it run again. Only a missing page does: if a session ends without one whole Jette, you hear what the author says about it.

**Research has no session here.** The brief carries what the sources of her first page say, and nothing is added to it.

**What we kept to ourselves.** We once noted what might move out of her page. None of it stands in a brief or a question. If the round finds the same, that counts for something.

## The two plays

**What passes on:** the scene of the whole version goes to the map, and its reader quotes from it what the second author has to know. Both scenes go to the last reader. **The runner takes them from the computer where they were played, and none lies in the repository.** The round's page has the handoffs in one table.

**Only the page differs.** Director, first sentences, models and time are the same both times. A boy stands at her door with a live goose, and it cost him nothing. After that the Director invents freely, without knowing the page or that there are two.

**We chose that scene knowing her page of today and the brief.** So we took something that none of them speaks of.

**With a second or third draft** each is played once as well, before the map. Your yes covers that. With one version there are two plays.

## The second round

**One file differs, and nothing else:** the same story, opening text, Position, model, effort and runner. `auth-012` stays as it landed and is the first of the two tellings.

**The reader reads blind.** The runner takes both answers from the computer where they were given, puts them in the order of their hashes, and calls them *The first* and *The second*. Nobody chooses the order, and no answer goes through the repository. This is new, and it's built: [a reader compares answers of earlier sessions](../../session-runner/build/12-answers-of-earlier-sessions.md).

**The question is about forces:** where does this teller want, refuse or pay for something that the facts didn't ask for, and what could somebody opposite take hold of there? Longer, nicer and better Danish don't count.

**We propose that nobody opens the first telling before you have chosen the new version.** Otherwise the choice could lean on it. The rehearsal itself needn't wait.

## What this can't show

- **One telling each is one case.** It can help you choose. It proves nothing about short pages in general.
- **A good teller finds forces with any page.** So each place that the reader names is laid beside the page afterwards: is it there, or was it made up?
- **We wrote the briefs and the questions,** and we know her page of today.

## What has to land first

| | For | State |
|---|---|---|
| **The Playwright Skill as prose** in the Rehearsal of the house | the first round | accepted, still to be opened into `repertoire` and brought over |
| **The runner** | the whole round | six steps in [the row](../../session-runner/build/12-answers-of-earlier-sessions.md). The sixth is new, and this round is why: [a reader gets scenes](../../session-runner/build/13-scenes-and-several-versions.md) |

**Whoever wants to be quicker** can cast the two pages now. They don't depend on any of this. Only the authorizations do.

## Raising it

| | Branch | Into | Commit |
|---|---|---|---|
| 1 | `workshop/playhouses/andersen/jette-anew` | `rehearsal/playhouses/andersen`, on `21d2c644` | `4b4a6c057d23d4303b866b7275703afd1a656f82` |
| 2 | `workshop/playhouses/andersen/jette-compared` | the same, after 1 | `bee7d02c082a8bfc97065147be80fca3bce7a29b` |

**What your second review changed.** The round has two plays, one before the map and one after the cut. It ends with one short page, `text-jette-short.md`, also when there were several drafts. The last reader is asked first what the cut preserved and lost. The comparison is as it was, with other numbers.

**The authorizations are drafted** in [this folder](authorizations/), `auth-013` to `auth-018` for the round, `auth-019` and `auth-020` for the plays of a second and a third draft, `auth-021` and `auth-022` for the comparison. What is missing in each stands in angle brackets: hashes of files that a session makes, and the commits named above. Tell us when the runner and the Skill are there, and we finish the first one. So are [the second brief](author-brief-jette-2.md) and [its first words](writing-jette-2.md), up to the map.

## Checked

- Both commits pass the delivery check.
- The runner's own code, with its sixth step, reads every authorization, with stand-ins for what is missing, once with one version and once with three. It also builds what the players and the readers would get, in the order given above. `auth-021` differs from `auth-012` in its number, the commit it reads from, one file, and its explanation.
- The language check passes the page of the round, its first brief and the Danish pages. For the question to the last reader and for the comparison it says "undetermined" at a few short English lines.

**Not checked:** how any of it plays. No model was asked.
