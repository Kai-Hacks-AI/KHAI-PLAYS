# For the Owner: may the Andersen Play be written, in one session?

*Don't show this page to an author. As of 28 December 2026, 21:00 in Copenhagen (1598).*

**May one author write the Andersen Play in Danish, in one model session, with one more only for a technical failure?**

**It waits for the Andersen Playhouse.** You decided that [the Companies come first](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581), so this Play is written when the first texts of its house have opened. Everything on this page is ready until then (1598).

**What is new: the author may borrow single texts of the house, and no lens comes as a bundle.** The house offers up to three: somebody who tells, a Process and a Pitch. Each is offered on its own. The author finds the question of the Play first, takes what the Play would be poorer without, and leaves the rest. One is enough. If none of them helps, the author stops and says why, and you look at the commission again. This is [Scene Shop's proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8160550463).

## What you can decide today

| | Decision | We recommend |
|---|---|---|
| 1 | **Who looks at the three page images?** Tech Table found all three whole. Somebody who reads the old Danish print looks once more. It takes ten minutes and waits for nothing | you, or a person you name |
| 2 | Scene Shop's four wordings for the brief | [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158588453), subject to your look at [how each is applied](../princess-play-briefs/andersen-playhouse.patch) |
| 3 | Who reads the finished Danish | [decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158724349): the two tested models, and a seat checks every finding. [How that works](../native-readers/play-reader-options.md). Each session still needs your yes |

## What is written

| | |
|---|---|
| The author gets | the brief, three printed pages of *Prindsessen paa Ærten* (1835), up to three texts of the Andersen Playhouse, the thirteen files of the Playwright Skill: 20 in all at most |
| The author never gets | another Play, a Sourcebook, a finding, a criterion, the overview or the Place of the house, any other file |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription |
| Sessions | 1, and 1 in reserve |
| Time | at most 180 minutes |
| What goes back | the unchanged output of the two format checks, at most three times |

**The brief is pinned** when the authorization is made. [The change to it](../princess-play-briefs/andersen-playhouse.patch) is ready. Its hash follows when the name of the Process is known, because the brief names every file that is offered.

**The Playwright Skill is the one that opens with the rename** (#601). **The Director's Opening doesn't matter to this author,** who gets no file of the Director.

## The words of a yes

The authorization comes to you as a pull request with every hash in it. Your approving review there is the yes, and there is no second one. Its text can be:

> Yes to one session that writes the Andersen Play, as in `auth-001` at `<full SHA of the head>`, with one in reserve for a technical failure. Writing only.

## The way there

| | Step | Your approval |
|---:|---|---|
| 1 | The rename of the Skills, F | 1, #601 |
| 2 | The Andersen Playhouse opens with its first texts | its own |
| 3 | Andersen Play: the brief with what the house offers, [the source of the tale and the four wordings](../princess-play-briefs/andersen-playhouse.patch), in one change | 2 |
| 4 | Andersen Play: a Sync, so that it has the texts and the Skill as they opened | 3 |
| 5 | Andersen Play: the authorization | 4, **the yes** |
| 6 | `setup` and the session | |

**From step 4 until step 5 has landed, nothing else should merge into `repertoire`.** Otherwise the Sync comes again. After step 5 other work can move freely.

**Does the other Playhouse have to be ready?** No. The two Plays and the two houses don't wait for each other.

## The stops

1. **The author says that something is missing, or asks for a loan:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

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

Everything is on [the page for both Plays](princess-plays.md), with the commands, the files and their hashes. **Here:** `rehearsal/plays/andersen-play`, pages 42 to 44, page 42 cut above the title, `start-andersen-play.ps1`, `room-5`. The room is unused so far.
