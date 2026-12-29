# For the Owner: shall a reader check the German of Schauspielhaus Grimm?

*1724. The same form as [the two Danish readings](danish-andersen.md) of the other house. Don't show this page to a reader.*

**One reading is enough here, we think, and it is a help and no condition.** You read the German yourself and have accepted these texts. What a model can add is the kind of slip that one reads over. **The test covers German, and one of the two readers passed it.** The second reading is ready as well, if you want it.

**It can wait** until the Grimm house is next.

## 1. Who reads

| | First German reading, `auth-007` | Second German reading, `auth-008` |
|---|---|---|
| **Reader** | `claude-sonnet-5-6`, medium effort, in Claude Code 2.1.351 | `gpt-6.2-astra`, medium effort, in Codex 0.179.0 |
| **Planted German errors found, of 20, in two passes** | 18 and 18 | 17 and 16 |
| **False alarms** | 1 and 1, in a passage that is disputable in the law it was taken from | 2 and 1 |
| **What the test says** | **suitable** for German, every bar met | suitable with limits. Not established as a finder of errors in German |
| **We recommend** | **yes** | only if you want a second pair of eyes |
| **Account** | your Claude subscription | your ChatGPT subscription |
| **Can start after** | runner parts 2b and 2c | runner part 3 |

The numbers come from [the test of the readers](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/repertoire/playmaking/opera/evaluation/reader-suitability/findings.md).

**For Danish it is the other way round:** there neither reader passed as a finder of errors, and nobody of us grew up with Danish. That is why the Andersen house needs both.

**What the test doesn't cover,** and it matters for this house: its good texts were official prose of today. It says nothing about literary German, older words or a voice that bends the grammar on purpose. **So expect marks on places that are meant,** such as *„Geliehen, hat eine Frau gesagt“* or a sentence that corrects itself. Nobody who grew up with German checked the test.

## 2. What a reader gets

**One message, and nothing before or after it from us:**

1. **The question,** [`reading-german.md`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/reading-german.md): the instructions of the test word for word, with 46 texts instead of 64.
2. **The five texts in 46 numbered passages,** out of order, each one judged alone. The runner cuts them at the ends of sentences and changes no word.

**The five are** the Place, the overview, *Herausgeber*, *Von Hand zu Hand* and *Regie*, as they stand [on the Rehearsal now](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/8d42bd9e/playhouses/grimm), with the one line that describes each voice.

**What a reader never gets:** the other reader's answer, the fact that the passages belong together, whose they are, the briefs, the Sourcebook, the Repertoire, the front page, earlier readings, authorizations, the other house, and this page.

**The room** is [the same as for the Danish readings](danish-andersen.md#3-the-room): new and empty, no tool, no web, no memory, at most 30 minutes, one session and none in reserve. If it fails, you are asked.

## 3. After the answer

- **Every mark is checked by hand.** Preview Panel checks the language, Scene Shop whether the word is meant as it stands.
- **An error goes to you with a proposed correction.** The texts are accepted, so no word changes without you. What is meant stays, whatever a reader says.
- **The house's record gets this sentence,** with the numbers filled in: *One model read the German for errors. It marked N places, M were errors, and those are corrected. That it found nothing else doesn't show that the German is free of errors. The Owner has read the texts.* With both readings it says two models, and what the test said about the second.

**What the reading can't show:** whether the German is beautiful, or right for this house. A reader quotes one place per passage, so a second error beside it can stay hidden. **22 of the 46 passages are shorter than any text in the test,** which had 60 words or more. The titles aren't sent; Preview Panel reads those by hand.

## The words of a yes

**For the first reading, `auth-007`:**

> Yes to one German reading of Schauspielhaus Grimm by `claude-sonnet-5-6`, as in the draft `auth-007` of `playhouses-grimm` with SHA-256 `1a691abbab6b5d1ebafc9b163d55dc1f4224bc38842a0f039cb1988b815effe5`. It holds once the package has been cast with my review, and only if nothing but the two commits has been added to the draft.

**For the second, `auth-008`, only if you want it:**

> Yes to one German reading of Schauspielhaus Grimm by `gpt-6.2-astra`, as in the draft `auth-008` of `playhouses-grimm` with SHA-256 `fa9d1ccbca5b0198e127ac8ff7a9e41a0e79fd0b697e1c126b4915455aecbe30`. It holds once the package has been cast with my review, and only if nothing but the two commits has been added to the draft.

**Or no reading at all:** "The Owner's own reading of the German is enough." Then the Critic is next.

---

## For the Impresario

**A Casting in two commits** under `playhouses/grimm/commissions/playhouses-grimm/`: first [`reading-german.md`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/reading-german.md), then [`authorizations/auth-007.md`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/authorizations/auth-007.md), and [`auth-008.md`](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/authorizations/auth-008.md) if the Owner wants it, with the first commit and the commit of the accepted runner filled in.

**The order:** the German reading, corrections if the Owner accepts any, then [the Critic](critic-grimm.md) with `auth-006`. The numbers say nothing about the order. If a text changes, the drafts that name it are renewed.

**The Sync before the Opening changes no text of the house,** so it doesn't touch these drafts.
