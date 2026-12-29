# For the Owner: may the Andersen Play be written, in one session?

*Don't show this page to an author. It is held until Andersens Teater has opened its first texts. The Grimm Play has a question of its own, and one yes doesn't include the other.*

**May one author write the Andersen Play in Danish, in one model session, with one more only for a technical failure?**

**It waits for one value from the house: the commit of its Opening.** The three texts are named with their hashes as they stand in its Rehearsal today. If one of them still changes, the new hash comes in with the commit. One command fills everything in on the day and prints the finished question. Then it can be asked at once.

**The author may borrow texts of the house: one, several or none.** The house offers up to three: somebody who tells, a Process and a Pitch. The author finds the question of the Play first, borrows only what the Play would be poorer without, and leaves the rest. A Play that borrows nothing goes on like any other and owes no reason. So it stands in the brief, in the acceptance and in the commission, as [you asked](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165843962). The offer itself began as [Scene Shop's proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8160550463).

## What is decided, and what is open

- Scene Shop's four wordings are [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158588453). You see [how each is applied](../princess-play-briefs/andersen-playhouse.patch) when you review the change to the brief.
- The two tested models read the finished Danish, and a seat checks every finding ([decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158724349)). [How that works](../native-readers/play-reader-options.md). Each of those sessions still needs your yes.

**One thing can be done today: somebody who reads the old Danish print looks at the three page images.** Tech Table found all three whole. It takes ten minutes, and it is you or a person you name.

## What is written

| | |
|---|---|
| The author gets | the brief, three printed pages of *Prindsessen paa Ærten* (1835), up to three texts of the Andersen Playhouse, the thirteen files of the Playwright Skill: 20 in all at most |
| The author never gets | another Play, a Sourcebook, a finding, a criterion, the overview or the Place of the house, any other file |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription |
| Sessions | 1, and 1 in reserve |
| Time | at most 180 minutes |
| What goes back | the unchanged output of the two format checks, at most three times |

## What is fixed today, and what the house still gives

| | |
|---|---|
| The thirteen files of the Playwright Skill | fixed by hash in [the draft](../writing-sessions/plays/andersen-play/commissions/plays-andersen-play/authorizations/auth-001.md), as they opened with the rename |
| Model, program, tools, minutes, reserve, stops | fixed in the draft |
| The words of the brief | fixed. [The change to it](../princess-play-briefs/andersen-playhouse.patch) gives a brief with SHA-256 `01597ed457cdeea49b36c2d732165ea6bacccc0bfa1839c7b6c2232625ff4e3e`, in which only the list of the offered texts and the commit of the Opening are open |
| The tale | its hash comes from the operator's machine, where the three images stay |
| The texts of the house | `narrator.md`, `eftertryk.md` and `andersen.md`, fixed by hash in the draft as they stand today. **The commit of the Opening is open** |
| The setup | tried without a model: the author is offered the Playwright Skill and no other. [The trial for Windows](../writing-sessions/trial-andersen-play.md) |

If the house opens more than one text of a kind, a person names the ones that mean something to this Play, and the question shows what is offered and what isn't. If it opens nothing that can be lent, the Play can still be written, and we change its brief and its start script first. If one of the fixed files has changed by then, the command refuses, and this page is renewed first.

## The words of a yes

> Yes to one session that writes the Andersen Play, as in the draft `auth-001` with SHA-256 `<filled in when the house has opened>`, with one in reserve. Writing only. It holds once the brief and the authorization have been cast with my reviews, and only if nothing but the commit has been added to the draft.

**Please don't say it before the value stands there.** Until then nobody can know what the author would get.

## The way there

| | Step | Your approval |
|---:|---|---|
| 1 | Andersens Teater opens with its first texts | its own |
| 2 | The command finishes this question | **the yes** |
| 3 | Andersen Play: the brief with what the house offers, in one change | review |
| 4 | Andersen Play: a Sync, so that it has the texts and the Skill as they opened | review |
| 5 | Andersen Play: the authorization, whose only new line is the commit | review |
| 6 | `setup` and the session | |

If you prefer to say yes at the end, say it at step 5. The words are the same.

**From step 4 until step 5 has landed, nothing else should merge into `repertoire`.** Otherwise the Sync comes again. After step 5 other work can move freely.

**Does the other Playhouse have to be ready?** No. The two Plays and the two houses don't wait for each other.

## The stops

1. **The author says that something is missing, or asks for a text that isn't offered:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A file has another hash than the draft names:** no start. The authorization is void, and you get a new question.
4. **A weak text is never a reason to run again.** It comes to you as it is.

## Who reads it

Apart from each other. Nobody sees another's result before handing in their own. The artistic reading is done by a person.

| Reading | Who | Gets | Asks |
|---|---|---|---|
| **artistic** | you, and Scene Shop if you want a second voice | the Play, then its Sourcebook | Is there a choice that the tale doesn't pose? What does it cost, and what could bring the Play to a stop? Which lines carry it? |
| **language** | `gpt-6.2-astra` and `claude-sonnet-5-6`, once each. A seat checks every finding | the finished Play, without its Sourcebook | What is wrong in the Danish? |
| **technical** | Tech Table | the files and their commit | the commands of `acceptance.md`, and the comparison with the tale at nine words |

**What the record of the Play has to say,** in these or like words:

> No reader who grew up with Danish has read this Play. Two models looked for errors, and every finding was checked by hand. Whether its historical dialogue and its literary Danish hold is not established.

**A person stays welcome at any time,** also through the README of the Play. Whoever reads it should not be told what the borrowed texts are meant to do.

## For the operator

**On the day:** [the one command](princess-plays.md#on-the-day-the-house-has-opened). Everything is on [the page for both Plays](princess-plays.md), with the commands, the files and their hashes. **Here:** `rehearsal/plays/andersen-play`, pages 42 to 44, page 42 cut above the title, `start-andersen-play.ps1`, `room-5`. The room is unused so far.
