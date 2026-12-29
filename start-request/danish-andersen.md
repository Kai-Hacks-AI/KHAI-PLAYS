# For the Owner: may two readers check the Danish of Andersens Teater?

*1721. [You asked for it](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180759941), and [your rule for the house's Danish](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159766382) is two models, every mark checked by hand, and an open word that no Danish literary reader has read it. Don't show this page to a reader.*

**Two sessions, one by each of the two tested readers, and a yes of its own for each.** They look for language errors in the five artistic texts of the house. They don't judge the house, and they change nothing.

**State of 29 December, evening:** both authorizations were cast. The one with Codex, `auth-004`, stays as it is. **The one with Claude Code has to be given anew, as `auth-007`** (company/82), because it names the runner of before the repair. That is the only question left here: [the words](#the-words-of-a-yes).

## 1. Who reads

| | First Danish reading, `auth-004` | Second Danish reading, `auth-007` |
|---|---|---|
| **Reader** | `gpt-6.2-astra`, medium effort, in Codex 0.179.0 | `claude-sonnet-5-6`, medium effort, in Claude Code 2.1.351 |
| **In the test, with 20 planted Danish errors** | found 19, raised 2 false alarms | found 17, raised none |
| **Account** | your ChatGPT subscription | your Claude subscription |
| **State** | cast, with the runner `b63d0557` | needs a new yes, with the repaired runner `c764a9b3`. `auth-005` was never used |

The numbers come from [the test of the readers](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/repertoire/playmaking/opera/evaluation/reader-suitability/findings.md). It still didn't prove either of them a dependable finder of Danish errors. So a mark is a hint, and silence is no proof.

## 2. What a reader gets

**One message, and nothing before or after it from us:**

1. **The question,** [`reading-danish.md`](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/reading-danish.md). These are the instructions of the test, word for word. One number is different: 42 texts instead of 64. For each text the reader says whether it is fine or has an error, and quotes the exact words.
2. **The five texts in 42 numbered passages,** out of order, each one judged alone. That is how the readers were tested, too. The runner cuts them at the ends of sentences and changes no word.

**The five are** the Place, the overview, *Fortæller*, *Eftertryk* and *Andersen*, as they stand [on the Rehearsal now](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/tree/008dd46e949b7b0cddfecf3c7afbac000a77313f/playhouses/andersen). The one line that describes each voice is among the passages, too.

**The overview comes without its last paragraph,** the invitation to visitors, as you directed on 29 December. A question to the reader would stand beside the task. The readers get [a copy of the overview](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/text-overview.md) in which only that paragraph is missing. The published overview stays as it is. So nobody checks the Danish of the invitation here; Preview Panel reads it by hand with the titles. There are still 42 passages.

**This is what each reader would get,** to the letter: [the first](../final-briefs/playhouse-openings/andersen/rendered-readings/danish-1.txt), [the second](../final-briefs/playhouse-openings/andersen/rendered-readings/danish-2.txt). They differ only in the order, and the second one has another order than under `auth-005`, because the runner draws it from the number.

**What a reader never gets:** the other reader's answer, the fact that the passages belong together, whose they are, the briefs, the checklist, the Sourcebook, the Repertoire, the front page, earlier readings, authorizations, the other house, and this page.

## 3. The room

| | |
|---|---|
| **Where** | a new, empty folder for each reader, with a settings folder of its own. The message comes in directly, so there is nothing to open |
| **Tools, web, connectors, memory** | none that works. Codex always offers four small helpers. Two do nothing any more, two only write to the person, and if one is used the reading doesn't count |
| **What your accounts bring along** | nothing. Your apps, plugins and connectors are switched off, and the runner checks afterwards that they stayed off |
| **Time** | at most 30 minutes each |
| **Sessions** | one each, none in reserve. If one fails, you are asked |
| **What the program says before us** | its own words, unchanged, because the readers were tested with them |
| **Claude Code's own Skills** (1705) | switched off. Without a tool their names never reached this reader anyway: the request is the same with and without them, so it is still the reader that was tested. If another Skill turns up, the reading doesn't count (1723) |

**Not with today's scripts.** They know only authors who write, with tools and a folder of files. A reader put into them would be another reader than the tested one, and teaching them would mean new PowerShell. The runner is built for exactly this.

**One difference from the test:** there the first reader ran in the ordinary Codex, with its shell and Skills on offer, and it used none of them. Now they are switched off. The model, the effort, the instructions and Codex's own words are the same.

## 4. After the answers

- **Every mark is checked by hand,** without saying which reader made it. Preview Panel checks the language, Scene Shop checks whether the word is meant as it stands.
- **An error goes to you with a proposed correction.** The texts are accepted, so no word changes without you.
- **The house's record gets this sentence,** with the numbers filled in: *Two models read the Danish. They marked N places, M were errors, and those are corrected. That they found nothing else doesn't show that the Danish is free of errors. No Danish literary reader has read it.*

**What the readings can't show:** whether the Danish is beautiful, or in the right tone. A reader quotes one place per passage, so a second error beside it can stay hidden. Five passages have fewer than 50 words, shorter than anything in the test. The titles aren't sent; Preview Panel reads those by hand. **And we mix in no planted errors this time:** the runner takes only files of the commission, and a planted text would then lie in public.

## The words of a yes

**For the second reading, `auth-007`:**

> Yes to one Danish reading of Andersens Teater by `claude-sonnet-5-6`, as in the draft `auth-007` of `playhouses-andersen` with SHA-256 `e0f992c5042d6879e73718d8c829ae5bcb7dbcf4e23c6ef6904abf510e687c3c`. It takes the place of `auth-005`. It holds once the draft has been cast unchanged with my review. Before it I start one dry run.

**For the first reading, `auth-004`, already cast:**

> Yes to one Danish reading of Andersens Teater by `gpt-6.2-astra`, as in the draft `auth-004` of `playhouses-andersen` with SHA-256 `9c6c93cf1d869412d8be42ef86918577a4d32174ccc1e5725e72e0bd275a8587`. It holds once the package has been cast with my review, and only if nothing but the two commits has been added to the draft.

**The dry run** is one neutral message through your real login: `khai dry-run claude-code 2.1.351 claude-sonnet-5-6 medium`. It says whether a reading would count. If not, the reading isn't started.

---

## For the Impresario

**A Casting in one commit** (company/82): [`auth-007.md`](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/authorizations/auth-007.md) goes unchanged to `playhouses/andersen/commissions/playhouses-andersen/authorizations/`. Nothing in it is open any more: the package has been on the Rehearsal since `62ac4338`, and the runner is `c764a9b31632d83240ade60eaf7ea9ce79ac9f0a`. So its SHA-256 is the one in the Owner's yes.

> CAST: the new authorization of the Danish reading with Claude Code (auth-007)

**How `auth-005` is retired:** by the line `supersedes: auth-005` in the new one. As soon as `auth-007` is on the Rehearsal, the runner refuses the old one: "auth-007 has replaced auth-005". We tried that. The old file stays where it is and isn't edited, because what was accepted stays on record. It gets no record page of its own, as no session was held.

**Until then please don't start `auth-005`.** With the runner that it names it could still be started.

**The order to the Opening:** both readings, corrections if you and the Owner accept any, then the Critic. If a text changes, its hash changes, and the authorizations that name it have to be renewed. A correction to the overview goes into the text and the copy alike. So let the two readings meet the same texts, and correct only after both.

```
khai dry-run claude-code 2.1.351 claude-sonnet-5-6 medium
khai session playhouses/andersen auth-007 check
khai session playhouses/andersen auth-007 setup
khai session playhouses/andersen auth-007 start
khai session playhouses/andersen auth-007 record <worktree>
```

Only the dry run and `start` ask a model, once each, and both are the Owner's to start. The answer names passages by number; the message in the room shows which is which.
