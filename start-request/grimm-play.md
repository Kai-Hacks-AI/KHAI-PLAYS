# For the Owner: may the Grimm Play be written, in one session?

*Don't show this page to an author. As of 28 December 2026, 17:55 in Copenhagen (1541).*

**May one author write the Grimm Play in German, in one model session, with one more only for a technical failure?**

**Not yet: this page shows what the question will be.** Four or five approvals of yours lead to it, and nothing has to be written for it any more. We tried the whole way on a copy, and it holds.

## What you can decide today

| | Decision | We recommend |
|---|---|---|
| 1 | **Who looks at the three page images?** Somebody who reads Fraktur. It takes ten minutes and waits for nothing | you, or a person you name |
| 2 | **Should [Scene Shop's four wordings](../princess-play-briefs/grimm-1278.patch) go into the brief first?** They cost one approval. The example with the cold coffee goes out, because pictures in a brief come back in the work | yes |
| 3 | **Who reads the finished German?** Wanted before you accept the Play, not before it is written | name somebody, or say that you judge it alone |

## What is written

| | |
|---|---|
| The author gets | the brief, three printed pages of *Die Erbsenprobe* (1843), four files of the Grimm lens, the thirteen files of the Playwright Skill: 21 in all |
| The author never gets | another Play, a Sourcebook, a finding, a criterion, a Company, any other file |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription |
| Sessions | 1, and 1 in reserve |
| Time | at most 180 minutes |
| What goes back | the unchanged output of the two format checks, at most three times |

**The brief is pinned** when the authorization is made. On the Rehearsal it stands at `f9e027cacf4ff86f09802d45afec45175fe59516`. With the four wordings its SHA-256 is `d01b1900f7f988bad7b4b3a8c45e75d6480ab20a7faca375415bbbc0b368d3dc`. [All 21 files with their hashes](grimm-play-authorization-preview.md) are there to read, and we compared them again today: none has changed.

**The Playwright Skill is the one you opened today** (#579). **The Director's Opening doesn't matter to this author,** who gets no file of the Director.

## The words of a yes

The authorization comes to you as a pull request with every hash in it. Your approving review there is the yes, and there is no second one. Its text can be:

> Yes to one session that writes the Grimm Play, as in `auth-001` at `<full SHA of the head>`, with one in reserve for a technical failure. Writing only.

## The way there

| | Step | Your approval |
|---:|---|---|
| 1 | The Director's Opening, #587, because it is open and only one Opening may be | already on your list |
| 2 | Grimm lens: Sync | 1 |
| 3 | Grimm lens: Opening, [its letter](../opening-letters/grimm.md) | 2 |
| 4 | Grimm Play: the four wordings. Possible today | 3, if you want them |
| 5 | Grimm Play: Sync, so that it has the lens and the Skill as they opened | 4 |
| 6 | Grimm Play: the authorization | 5, **the yes** |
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
| **language** | a person who grew up with German. **Nobody is named yet** | the finished Play, without its Sourcebook | What sounds false, translated or like a made-up old German? |
| **technical** | Tech Table | the files and their commit | the commands of `acceptance.md`, and the comparison with the tale at nine words |

## For the operator

Everything is on [the page for both Plays](princess-plays.md), with the commands, the files and their hashes. **Here:** `rehearsal/plays/grimm-play`, pages 441 to 443, `start-grimm-play.ps1`, `room-4`. The room is unused so far.
