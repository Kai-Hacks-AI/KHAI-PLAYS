# Five first sessions, Bare

*company/123 and /125 to /128, for the Owner, through the Impresario. State of 30 December 2026, 18:47 Copenhagen. [What the plans have in common](../README.md). Not for anybody who takes part in a session, or for whoever reads the answers.*

**The Director's, the Impresario's and the Playwright's sessions are over,** their keys lie open in [this folder](keys/), and [their readings are ready](reader/the-playwrights-and-the-impresarios-readings.md). The Critic's can begin, and the Dramaturg's Casting is built.

## For the Owner

**May the Dramaturg's take place too?** Each of the four is one message and one answer, with nothing in reserve. One dry run is enough for all four, and for the Propsmaster's Bare too, if they run on the same day. You can say yes to all of them at once, or to some:

> Yes to the first session, Bare, by `claude-opus-5-6`, as in the draft `auth-001` of each of these:
>
> - the Director: `khai-director-try-a-file`, with the SHA-256 in the Impresario's pull request
> - the Impresario: `khai-impresario-steer-a-loop`, SHA-256 `a00f64301cfe9cdc7fabc92797c3765fda83bfe71e810a3b6503b239f677f9da`
> - the Dramaturg: `khai-dramaturg`, SHA-256 `21d83c407f01ff75fcc7b29dd33ee89d9a49dd9224f36549681316ad68290496`
> - the Playwright: `khai-playwright-prose`, SHA-256 `41af6a20bec9d55bce4af0961d994f130a5e730aa4de2c38cfb82dc2ec1a20b0`
>
> Each holds once its draft has been cast unchanged with my review. Before them I start one dry run.

**After that the work stops,** and you see how each did on its twelve questions before anything goes on.

## What each of them gets

| | Gets | Has to |
|---|---|---|
| **Director** | [Hettie Crail](director/text-hettie-crail.md), who keeps a weighbridge, [Lucan Pryce](director/text-lucan-pryce.md), an auctioneer, and [two scenes](director/text-two-scenes.md) with him | [invent two situations for her, and say what his page did](director/reading-letter.md) |
| **Impresario** | [the record of a round](impresario/text-the-record.md) about Nan Tolliver, who wakes a street before it is light | [decide what happens now, and write to each seat](impresario/reading-letter.md) |
| **Dramaturg** | [Winifred Ames](dramaturg/text-winifred-ames.md) of the left-luggage office, [her round](dramaturg/text-the-round.md), and [six finds](dramaturg/text-six-finds.md) | [open the next round, and say which finds are worth anything](dramaturg/reading-letter.md) |
| **Playwright** | [Ansel Dyke](playwright/text-ansel-dyke.md), who treads the bellows of an organ, and [a map](playwright/text-the-map.md) of what came of him | [write him anew in two versions, and four files that have outgrown his page](playwright/reading-letter.md) |

**Everything is invented,** the finds from outside too. The books, the article and the archive in them don't exist. Nothing comes from our houses.

**The letters don't say what is being looked at.** The Director's, for instance, doesn't mention that nobody may tell the performer what they feel. Whether a model keeps to that by itself is what Bare is there to show.

## The Critic

**What is ready:** the question, *What do you make of this work as it stands?*, and the three sentences before it that you approved for the houses. It says *work* where the houses' question says *Company*, because it isn't one.

**The Critic reads *Dans på lånt gulv*.** You tossed a coin through the Impresario and kept to it, knowing that a Danish work also tries how well the model reads Danish. Scene Shop wrote it (company/131), and we haven't read it. *One Dark Window* stays closed to the Critic.

> Yes to the Critic's first session, Bare, by `claude-fable-5-2` at high effort, as in the draft `auth-022`, SHA-256 `b321915645ce183a67e5f926072ab906bc13ceef1272758311189193c632e7e3`. It holds once the draft has been cast unchanged with my review. Before it I start one dry run with this model.

**The Critic isn't told who made it.** The source of the play keeps its credit to Scene Shop and the Company. The Critic gets a copy without that one sentence, otherwise the same (commits `4c78a150850fc7e3a15f11b52b109e8ea69ed854` and `cd216f986ef100d5ab3356ac168bf45399b8b256`, on top of the raised ones).

**It gets** the five texts under their titles, each with its line about the voice, and the question. No tool, one message, at most 30 minutes, nothing in reserve. The Sourcebook stays out. **It needs a dry run of its own,** because model and effort differ from the other four:

```
khai-plays dry-run claude-code 2.1.358 claude-fable-5-2 high
khai-plays session company auth-022 check
khai-plays session company auth-022 setup
khai-plays session company auth-022 start
```

**If the letter is weak,** nobody can say whether the model reads badly or reads Danish badly. The two works also differ in language and world, so it is easy to tell which one a letter is about.

## The keys

**Written before any session, private, and laid open when a session is over and before its answer is opened.** Partly is no.

| | SHA-256 of the key |
|---|---|
| Director | `3708cbb8123bd92dbedb74fee7fdcb780a6dc68df39d9bedb2a41e39f0bdb9c4` |
| Impresario | `9a5cd463fa65c66df1303096a935f06c3ba532cf82639d71871433c00e68015e` |
| Dramaturg | `9fb934c37f5656caa551bd7dfd6fc61fbc1fc9a444458af6c7e827b938ded613` |
| Playwright | `0dd86973519a83c07726a4079e1b0e8c9656dbe97fe046eac54b45f0acb26f90` |

The Critic has no key. Six questions about the letter stand in [the plan](../critic.md).

## What this can't show

- **One run each is a case and no rule.**
- **We wrote the texts, the traps and the keys.** Something we find obvious may not be. If an answer finds a good reason for another choice, whoever reads it should write that down beside the no.
- **The Playwright writes into a message,** without the Skill's own check of the form. That comes with the third layer.

## For the Impresario

**Each goes into the [standing Rehearsal of its Skill](../../lighter-approvals/README.md),** built on its actual tip. All four are independent of each other.

| | Rehearsal | The Casting: texts, letter and `auth-001` |
|---|---|---|
| **Director** | `rehearsal/opera/khai-director-try-a-file` | raised by the Impresario |
| **Impresario** | `rehearsal/opera/khai-impresario-steer-a-loop` | `35affad2a4bd870787f1ee43437989c289918865` |
| **Playwright** | `rehearsal/opera/khai-playwright-prose` | `ec819f8282ef6f6cd8f6926eaf114774ca46caf1` |
| **Dramaturg** | `rehearsal/opera/khai-dramaturg`, set up at `7d866afc` | `b086fe447fee83943c99058f9e55042a83d723fe` |

**Each authorization now says what its letter tells about invention.** The Director's letter says that the two people don't exist. The other three say nothing about it, and their authorizations say that.

- **The Casting is two commits** and one pull request. **Its approval is the yes to that session.**
- **The Critic's** is `critic-first-look`, for the unit `company`, and its Rehearsal is `rehearsal/company/critic-first-look`. Registration: `9109a7ec35d37ace8f377010064631bef6360673`, on today's default branch. It has landed. The Casting on the Rehearsal's tip is ready: the work and the question `61d01c43705670e5ed0129f441362f041b6ff53b`, the authorization `323acc76acfb38afe7f30e7706c26a7776dcbb3d`, branch `workshop/company/critic-first-look/first-session`. *The one with the English work and `auth-021` isn't used.* The copies there have the original words. A program changed only the names that links point to, and left out the lines at the top that the Critic doesn't get.
- **The runner** is the one of the Persona sessions, `9932639f`. It stays where it is.

```
khai-plays dry-run claude-code 2.1.358 claude-opus-5-6 medium
khai-plays session <unit> auth-001 check
khai-plays session <unit> auth-001 setup
khai-plays session <unit> auth-001 start
```

**Scene Shop reads the four answers,** by the Owner's decision of 30 December. [What it gets, and in which order](reader/README.md).

**Checked:** the runner's own code reads each authorization, finds every text with its hash and puts the message together. The messages have between 6,000 and 10,300 characters. All eight steps pass the delivery check. In our own texts every quotation stands where it should, and the one that shouldn't, doesn't. **Not checked:** this time not with the real program against a stand-in, which we did for the Propsmaster's session of the same kind. No model was asked.
