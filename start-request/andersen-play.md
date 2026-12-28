# For the Owner: may the Andersen Play be written, in one session?

*Don't show this page to an author. As of 28 December 2026, 18:35 in Copenhagen (1545, 1546).*

**May one author write the Andersen Play in Danish, in one model session, with one more only for a technical failure?**

**On hold since 18:25 on 28 December.** You are [looking again at what belongs in a Pattern and what in a Playhouse](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158459737). Until that is decided, the four lens files on this page, their paths and the steps that open the lens may all change. The tale and the brief can be judged now.

**Not yet: this page shows what the question will be.** Four or five approvals of yours lead to it, and nothing has to be written for it any more. We tried the whole way on a copy with the lens as it is today, and it holds.

## What you can decide today

| | Decision | We recommend |
|---|---|---|
| 1 | **Who looks at the three page images?** Tech Table found all three whole. Somebody who reads the old Danish print looks once more. It takes ten minutes and waits for nothing | you, or a person you name |
| 2 | **Should [Scene Shop's four wordings](../princess-play-briefs/andersen-source.patch) go into the brief first?** They cost one approval. The example with the cold coffee goes out, because pictures in a brief come back in the work | yes |
| 3 | **Who reads the finished Danish?** Wanted before you accept the Play, not before it is written | the two tested models, with every mark checked by hand, unless you know somebody. [Four options](../native-readers/play-reader-options.md) |

## What is written

| | |
|---|---|
| The author gets | the brief, three printed pages of *Prindsessen paa Ærten* (1835), four files of the Andersen lens, the thirteen files of the Playwright Skill: 21 in all |
| The author never gets | another Play, a Sourcebook, a finding, a criterion, a Company, any other file |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription |
| Sessions | 1, and 1 in reserve |
| Time | at most 180 minutes |
| What goes back | the unchanged output of the two format checks, at most three times |

**The brief is pinned** when the authorization is made. On the Rehearsal it stands at `103279000ef1804473cc41e2f0620d52d8a1a48b`. With the four wordings its SHA-256 is `488edea0b6cad4cc9482edc264d790a609f7f915af4440121f67a8ffa66425e2`. [All 21 files with their hashes](andersen-play-authorization-preview.md) are there to read, and we compared them again today: none has changed.

**The Playwright Skill is the one you opened today** (#579). **The Director's Opening doesn't matter to this author,** who gets no file of the Director.

## The words of a yes

The authorization comes to you as a pull request with every hash in it. Your approving review there is the yes, and there is no second one. Its text can be:

> Yes to one session that writes the Andersen Play, as in `auth-001` at `<full SHA of the head>`, with one in reserve for a technical failure. Writing only.

## The way there

| | Step | Your approval |
|---:|---|---|
| 1 | The other Openings that are waiting. One at a time | their own |
| 2 | Andersen lens: Sync, **held** | 1 |
| 3 | Andersen lens: Opening, [its letter](../opening-letters/andersen.md), **held** | 2 |
| 4 | Andersen Play: the four wordings, with the link to the print. Ready and held | 3, if you want them |
| 5 | Andersen Play: Sync, so that it has the lens and the Skill as they opened | 4 |
| 6 | Andersen Play: the authorization | 5, **the yes** |
| 7 | `setup` and the session | |

**From step 5 until step 6 has landed, nothing else should merge into `repertoire`.** Otherwise the Sync comes again. After step 6 other work can move freely.

**Before step 5 of the rename, or after it, and not across it.** That step changes "House" to "Playhouse" in the Playwright Skill. An authorization made before it wouldn't hold for the changed files.

**Does a Company have to exist first?** Not for the writing. No file that the author gets names a Company, a chair or a casting, and neither do the commission and the acceptance. Tech Table maps this independently in 1540.

## The stops

1. **The author says that something is missing, or asks for a loan:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

## Who reads it

Apart from each other. Nobody sees another's result before handing in their own. A person reads. A reading by a model would need a yes of its own.

| Reading | Who | Gets | Asks |
|---|---|---|---|
| **artistic** | you, and Scene Shop if you want a second voice | the Play, then its Sourcebook | Is there a choice that the tale doesn't pose? What does it cost, and what could bring the Play to a stop? Which lines carry it? |
| **language** | a person who grew up with Danish. **Nobody is named yet** | the finished Play, without its Sourcebook | What sounds false, translated or old for the sake of being old? |
| **technical** | Tech Table | the files and their commit | the commands of `acceptance.md`, and the comparison with the tale at nine words |

**The Danish reader is the larger gap of the two.** No reader is established for errors in Danish, neither a person nor a model, and your permission for a second reading by a model covers only the Andersen Playhouse. [A page to send to somebody](../native-readers/danish.md) exists. It is about the Tongue and the lens, and whoever reads the Play should not be told how the lens works.

## For the operator

Everything is on [the page for both Plays](princess-plays.md), with the commands, the files and their hashes. **Here:** `rehearsal/plays/andersen-play`, pages 42 to 44, page 42 cut above the title, `start-andersen-play.ps1`, `room-5`. The room is unused so far.
