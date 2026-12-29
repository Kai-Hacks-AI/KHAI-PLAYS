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

1. [Andersens Teater](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/38a20f84/playhouses/andersen/playhouse.md), the Place, with the word you corrected on 29 December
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

**The Critic reads only what is finished.** So these come first:

1. **The Danish reading with Codex** (`auth-008`) is held and on record. *Done.*
2. **Every mark of both Danish readings is checked,** and you have decided on each correction. *Done: one word in the Place.*
3. **Scene Shop has read the texts side by side** (company/91), and you have decided whether anything in them changes. *Done: nothing changes.*
4. **The correction is cast** (company/95). *This is what is left.* The draft names the corrected text, so it holds only after that.

**If a text changes after your yes, the yes is void,** and you get this page again with the new text. The runner refuses such a reading by itself.

**Nothing else has to be ready.** The house can be judged as a whole without a Persona, and the Sourcebook, the Closing and the Opening come afterwards or don't reach the Critic.

**Right before the reading you start one dry run:** `khai dry-run claude-code 2.1.358 claude-fable-5-2 high`. It is one neutral message through your real login, tells the Critic nothing, and says whether a reading would count. If not, the reading isn't started.

## The words of a yes

**For the session (1716):**

> Yes to one reading of Andersens Teater by the Critic, as in the draft `auth-006` of `playhouses-andersen` with SHA-256 `02debe71a862fb4f4deb1811bdb4ececa8f73f2ee7f4def7e2697773e879ba94`. It holds once the package has been cast with my review, and only if nothing but the commit of the package has been added to the draft.

## Schauspielhaus Grimm

**The same form:** the same question, the same opening text, that house's own texts in German. [Its page](critic-grimm.md) is ready.

---

## For the Impresario

**One Casting in two commits, ready as patches** (company/92). Please raise it when the correction has been merged. One value is open, the commit of the first patch, and the steps fill it in. In Git Bash, in a clone of KHAI-PLAYS:

```text
git fetch origin rehearsal/playhouses/andersen claude/project-thread-rvkaru
git switch -c workshop/playhouses/andersen/critic origin/rehearsal/playhouses/andersen

O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-openings/andersen/castings
A=playhouses/andersen/commissions/playhouses-andersen/authorizations/auth-006.md
git show $O/1-critic.patch | git am
P=$(git rev-parse HEAD)
git show $O/2-critic-authorization.patch | sed "s/^+  commit: null/+  commit: \"$P\"/" | git am

git show HEAD:$A | sed "s/^  commit: \"$P\"/  commit: null/" | sha256sum
```

The last line must print `02debe71a862fb4f4deb1811bdb4ececa8f73f2ee7f4def7e2697773e879ba94`, the hash in the Owner's yes. It shows that nothing but the commit was added.

| Patch | Brings |
|---|---|
| [`1-critic.patch`](../final-briefs/playhouse-openings/andersen/castings/1-critic.patch) | `critic-opening.md`, the approved text, and `reading-critic.md`, the question |
| [`2-critic-authorization.patch`](../final-briefs/playhouse-openings/andersen/castings/2-critic-authorization.patch) | `auth-006.md`, with the repaired runner `c764a9b31632d83240ade60eaf7ea9ce79ac9f0a` |

**Merge with a merge commit,** so that the commit it names stays there. If the Rehearsal moves before that, run the steps again from its new tip. If a text of the house has changed since today, don't raise it: we renew the draft first.

> CAST: the Critic's reading of Andersens Teater (auth-006)
>
> Position: Impresario, an authorization for the Owner's decision | the Critic meets the finished Company, once | for the Owner: may the reading be held?
>
> **Merging is the yes to one reading,** with none in reserve. The opening text is the one you approved. The five texts are fixed by their hashes, and the letter comes to you unedited. A dry run comes first.

**After the merge,** the first line on your own, the others with the Owner:

```text
khai session playhouses/andersen auth-006 check
khai dry-run claude-code 2.1.358 claude-fable-5-2 high
khai session playhouses/andersen auth-006 setup
khai session playhouses/andersen auth-006 start
khai session playhouses/andersen auth-006 record <worktree>
```

Only the dry run and `start` ask a model, once each, and both are the Owner's to start.

**Tried on 29 December,** on a copy with the Rehearsal as it is: the steps above, the delivery check, then check, setup and reading with the real Claude Code 2.1.358, an invented login and a stand-in. The message is [the one on this page](../final-briefs/playhouse-openings/andersen/rendered-readings/critic.txt), to the letter. With one text changed, the runner refused. **Not tried:** Windows, and a real dry run with Fable.
