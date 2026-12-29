# For the Owner: may the Critic meet Andersens Teater?

*1716 and 1701. [You said yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180368752) to preparing the reading. [You approved the opening text](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180744493) as it stands here. What is left is your yes to the session. Don't show it to the Critic.*

**The Critic gets the finished house, your one question, and three short sentences before it.** One session, one letter, unedited, to you.

## 1. The opening text, approved

A program speaks to the model before we do. These three sentences take the place of about 11,000 characters that Claude Code would otherwise say about being an agent and working with software:

> You are a reader. Somebody shows you a finished work and asks you one question about it. Answer that person in a letter.

**It says that somebody reads, and nothing about how.** No role, no praise or severity asked for, no hint that the work comes from a model.

**One choice in it, which you confirmed.** You called the Critic [the final review, from the hip](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158967153), and the commission adds "challenges only". You also decided on [one question and nothing else](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165269376). We followed the question and put neither phrase into the text. A reader who is told to challenge will find something to challenge, and you wouldn't know whether the house gave cause for it. From the hip it is anyway: one sitting, no preparation, no second round.

## 2. What the Critic reads

In this order, each text whole, in Danish, under its title and the one line that describes its voice:

1. [Andersens Teater](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/cdc1b8b092d557a92fcee40997cb434c6bc84e1b/playhouses/andersen/playhouse.md), the Place
2. [Selskabet](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/text-overview.md), the overview, in a copy without the invitation to visitors
3. [Fortæller](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/cdc1b8b092d557a92fcee40997cb434c6bc84e1b/playhouses/andersen/company/narrator.md)
4. [Eftertryk](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/cdc1b8b092d557a92fcee40997cb434c6bc84e1b/playhouses/andersen/company/process/eftertryk.md)
5. [Andersen](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/cdc1b8b092d557a92fcee40997cb434c6bc84e1b/playhouses/andersen/company/pitch/andersen.md)

Then the question: **What do you make of this Company as it stands?**

**These five are the house's own texts, and that is what we take "the whole house" to mean.** The front page and the Repertoire stay out: they list works, states and terms of lending, and a reader would start judging our administration. The Sourcebook, the briefs, every earlier reading and the other house stay out by your decision.

**The overview asks visitors a question of its own:** what do you notice, and what do you miss? You directed on 29 December that it stays out, because the Critic should meet one question, yours. So the Critic gets a copy in which only that last paragraph is missing. The published overview stays as it is.

**[This is the whole message](../final-briefs/playhouse-openings/andersen/rendered-readings/critic.txt),** to the letter. The opening text stands before it.

## 3. The room

| | |
|---|---|
| Who reads | Claude Fable 5.2 at high effort, in Claude Code 2.1.358, on your subscription, at most 30 minutes |
| Where | a new, empty folder with a settings folder of its own. Nothing of ours lies in it. The texts arrive as one message |
| Tools, web, connectors, memory | none |
| Sessions | 1, and none in reserve. If it fails, you are asked |
| What goes back to the Critic | nothing. There is no second message |
| What you get | the letter, unchanged. The question is English, so we expect an English letter |

**What we can't take away:** one line saying that it is a Claude agent, and about 1,100 characters with the date, the folder, the system, the name of the model and two pieces of advice about files and commands. No word of it concerns the house.

**About Fable on your subscription:** Anthropic says that on Max [up to half of the weekly limits](https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan) can be used on Fable, and that Pro pays for it with usage credits. This is one short reading. If another model answers in its place, the reading doesn't count and you are asked.

## 4. When

**After the two Danish readings, if you follow the order of [the road](../road-to-opening/README.md#the-road).** Then a correction to the Danish is already in, and the Critic meets what will open. If a text changes after your yes, the yes is void and you get this page again with the new text.

**The runner is there and repaired,** and the draft names it (company/82). **Right before the reading you start one dry run:** `khai dry-run claude-code 2.1.358 claude-fable-5-2 high`. It is one neutral message through your real login, tells the Critic nothing, and says whether a reading would count. If not, the reading isn't started.

## The words of a yes

**For the session (1716):**

> Yes to one reading of Andersens Teater by the Critic, as in the draft `auth-006` of `playhouses-andersen` with SHA-256 `eabb3dec96375b8c718c8e9cf751b05f20f2feccc4a09da047db0956a2a4f233`. It holds once the package has been cast with my review, and only if nothing but the commit of the package has been added to the draft.

## Schauspielhaus Grimm

**The same form:** the same question, the same opening text, that house's own texts in German. [Its page](critic-grimm.md) is ready.

---

## For the Impresario

Three files go under `playhouses/andersen/commissions/playhouses-andersen/`, as a Casting in two commits:

1. [`critic-opening.md`](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/critic-opening.md) and [`reading-critic.md`](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/reading-critic.md), the question
2. [`authorizations/auth-006.md`](../final-briefs/playhouse-openings/andersen/commissions/playhouses-andersen/authorizations/auth-006.md), with the first commit filled in. The runner stands in it already: `c764a9b31632d83240ade60eaf7ea9ce79ac9f0a`

`text-overview.md` is on the Rehearsal already. Please raise this only when the Danish readings are done. The numbers 004, 005 and 007 belong to those.

**Tried with this draft and the repaired runner,** the commit filled in: the real Claude Code 2.1.358 from setup to answer against a stand-in, no model asked, an invented login. The approved text arrives in the place of the program's own, and the texts and the question sign for sign.
