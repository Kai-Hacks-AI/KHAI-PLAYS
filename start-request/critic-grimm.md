# For the Owner: may the Critic meet Schauspielhaus Grimm?

*1716 and 1701. The same form as [the page for Andersens Teater](critic-andersen.md). [You approved the opening text](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8180744493) for both houses. What is left is your yes to the session. Don't show this page to the Critic.*

**The Critic gets the finished house, your one question, and three short sentences before it.** One session, one letter, unedited, to you.

**It can wait.** You want Andersens Teater to open first. This page is ready for the day the Grimm house is next.

## 1. The opening text, approved

> You are a reader. Somebody shows you a finished work and asks you one question about it. Answer that person in a letter.

It is the same file as in the other house, with the SHA-256 that you approved, `094c134c…`.

## 2. What the Critic reads

In this order, each text whole, in German, under its title and the one line that describes its voice:

1. [Schauspielhaus Grimm](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/8d42bd9e/playhouses/grimm/playhouse.md), the Place
2. [Die Gesellschaft](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/text-overview.md), the overview, in a copy without the invitation to visitors
3. [Herausgeber](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/8d42bd9e/playhouses/grimm/company/teller.md)
4. [Von Hand zu Hand](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/2fd0c850/playhouses/grimm/company/process/von-hand-zu-hand.md), with the word you corrected on 29 December
5. [Regie](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/8d42bd9e/playhouses/grimm/company/director.md)

Then the question: **What do you make of this Company as it stands?**

**These five are the house's own texts,** in the order of the overview. The front page, the Repertoire, the Sourcebook, the briefs, every earlier reading and the other house stay out, as with Andersen. The Critic isn't told that another house exists.

**The overview asks visitors a question of its own,** as in the other house: what do you notice, and what do you miss? You directed on 29 December that it stays out of the readings here too, because the Critic should meet one question, yours. So the Critic gets a copy in which only that last paragraph is missing. The published overview stays as it is.

**[This is the whole message](../final-briefs/playhouse-openings/grimm/rendered-readings/critic.txt),** to the letter. The opening text stands before it.

## 3. The room

| | |
|---|---|
| Who reads | Claude Fable 5.2 at high effort, in Claude Code 2.1.358, on your subscription, at most 30 minutes |
| Where | a new, empty folder with a settings folder of its own. Nothing of ours lies in it, and nothing from the reading of the other house |
| Tools, web, connectors, memory | none |
| Sessions | 1, and none in reserve. If it fails, you are asked |
| What you get | the letter, unchanged. The question is English, so we expect an English letter |

What we can't take away, and what we know about Fable on your subscription, stands [on the other page](critic-andersen.md#3-the-room). It is the same here.

## 4. When

**The Critic reads only what is finished.** So these come first:

1. **The marks of the German reading** (`auth-009`) are checked, and you have decided on each correction. *Done: one word in* Von Hand zu Hand.
2. **Scene Shop has read the texts side by side** (company/91), and you have decided whether anything in them changes. *Done: nothing changes.*
3. **The correction is cast** (company/93). *This is what is left.* The draft names the corrected text, so it holds only after that.

**If a text changes after your yes, the yes is void,** and you get this page again with the new text. The runner refuses such a reading by itself.

**Nothing else has to be ready,** no Persona and no casting for *Regie*. Andersens Teater opens first, but this reading doesn't have to wait for that.

**Right before the reading you start one dry run,** also if the other house had one: `khai dry-run claude-code 2.1.358 claude-fable-5-2 high`. If it says that a reading wouldn't count, the reading isn't started.

**The two letters shouldn't be compared as if in a contest.** Each comes from a reader who knows one house only, and a second reader of the same house would write a different letter.

## The words of a yes

> Yes to one reading of Schauspielhaus Grimm by the Critic, as in the draft `auth-006` of `playhouses-grimm` with SHA-256 `92730f8f2b9ee1d30fe83aa60743e395eb58a7a9aac7571ac838f7ff08aa1cc5`. It holds once the package has been cast with my review, and only if nothing but the commit of the package has been added to the draft.

---

## For the Impresario

**One Casting in two commits, ready as patches** (company/92). Please raise it when the correction has been merged. One value is open, the commit of the first patch, and the steps fill it in. In Git Bash, in a clone of KHAI-PLAYS:

```text
git fetch origin rehearsal/playhouses/grimm claude/project-thread-rvkaru
git switch -c workshop/playhouses/grimm/critic origin/rehearsal/playhouses/grimm

O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-openings/grimm/castings
A=playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-006.md
git show $O/3-critic.patch | git am
P=$(git rev-parse HEAD)
git show $O/4-critic-authorization.patch | sed "s/^+  commit: null/+  commit: \"$P\"/" | git am

git show HEAD:$A | sed "s/^  commit: \"$P\"/  commit: null/" | sha256sum
```

The last line must print `92730f8f2b9ee1d30fe83aa60743e395eb58a7a9aac7571ac838f7ff08aa1cc5`, the hash in the Owner's yes. It shows that nothing but the commit was added.

| Patch | Brings |
|---|---|
| [`3-critic.patch`](../final-briefs/playhouse-openings/grimm/castings/3-critic.patch) | `critic-opening.md`, the approved text, and `reading-critic.md`, the question |
| [`4-critic-authorization.patch`](../final-briefs/playhouse-openings/grimm/castings/4-critic-authorization.patch) | `auth-006.md`, with the repaired runner `c764a9b31632d83240ade60eaf7ea9ce79ac9f0a` |

**Merge with a merge commit,** so that the commit it names stays there. If the Rehearsal moves before that, run the steps again from its new tip. If a text of the house has changed since today, don't raise it: we renew the draft first.

> CAST: the Critic's reading of Schauspielhaus Grimm (auth-006)
>
> Position: Impresario, an authorization for the Owner's decision | the Critic meets the finished Company, once | for the Owner: may the reading be held?
>
> **Merging is the yes to one reading,** with none in reserve. The opening text is the one you approved. The five texts are fixed by their hashes, and the letter comes to you unedited. A dry run comes first.

**After the merge,** the first line on your own, the others with the Owner:

```text
khai session playhouses/grimm auth-006 check
khai dry-run claude-code 2.1.358 claude-fable-5-2 high
khai session playhouses/grimm auth-006 setup
khai session playhouses/grimm auth-006 start
khai session playhouses/grimm auth-006 record <worktree>
```

Only the dry run and `start` ask a model, once each, and both are the Owner's to start.

**Tried on 29 December,** on a copy with the Rehearsal as it is: the steps above, the delivery check, then check, setup and reading with the real Claude Code 2.1.358, an invented login and a stand-in. The message is [the one on this page](../final-briefs/playhouse-openings/grimm/rendered-readings/critic.txt), to the letter. **Not tried:** Windows, and a real dry run with Fable.
