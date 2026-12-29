# For the Owner: may the Grimm Play be written, in one session?

*Don't show this page to an author. It is held until Schauspielhaus Grimm has opened its first texts. The Andersen Play has a question of its own, and one yes doesn't include the other.*

**May one author write the Grimm Play in German, in one model session, with one more only for a technical failure?**

**It is complete but for the values that only the opened house can give:** the names of its texts, their hashes and the commit of its Opening. One command fills them in on the day and prints the finished question. Then it can be asked at once.

**The author may borrow texts of the house: one, several or none.** As it stands today the house offers two: *Herausgeber* and *Von Hand zu Hand*. The author finds the question of the Play first, borrows only what the Play would be poorer without, and leaves the rest. A Play that borrows nothing goes on like any other and owes no reason. So it stands in the brief, in the acceptance and in the commission, as [you asked](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165843962). The offer itself began as [Scene Shop's proposal](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8160550463).

## What is decided

- The author reads the tale as text, from the [transcription of the edition of 1843](https://de.wikisource.org/w/index.php?oldid=3491274). An [intact scan](https://digital.staatsbibliothek-berlin.de/werkansicht/?PPN=PPN1765905230) in Berlin stands behind it.
- Scene Shop's four wordings are [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8158520395). You read the finished German.

**Nothing else is needed from you before the house opens.**

## What is written

| | |
|---|---|
| The author gets | the brief, the text of *Die Erbsenprobe* (1843), the texts that the Grimm Playhouse offers, the thirteen files of the Playwright Skill: 17 in all as it stands today |
| The author never gets | another Play, a Sourcebook, a finding, a criterion, the overview or the Place of the house, any other file |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription |
| Sessions | 1, and 1 in reserve |
| Time | at most 180 minutes |
| What goes back | the unchanged output of the two format checks, at most three times |

## What is fixed today, and what the house still gives

| | |
|---|---|
| The thirteen files of the Playwright Skill | fixed by hash in [the draft](../writing-sessions/plays/grimm-play/commissions/plays-grimm-play/authorizations/auth-001.md), as they opened with the rename |
| Model, program, tools, minutes, reserve, stops | fixed in the draft |
| The words of the brief | fixed. [The change to it](../princess-play-briefs/grimm-playhouse.patch) gives a brief with SHA-256 `d7c25b8d9d5e0acdf71e42ffe91d15e07bce3977478959904df0ff0fb97fb3a8`, in which only the list of the offered texts and the commit of the Opening are open |
| The tale | its hash comes from the operator's machine, where the text stays |
| The texts of the house | **open until it has opened.** Their author names the Process and may leave a text out |

If the house opens more than one text of a kind, a person names the ones that mean something to this Play, and the question shows what is offered and what isn't. If it opens nothing that can be lent, the Play can still be written, and we change its brief and its start script first. If one of the fixed files has changed by then, the command refuses, and this page is renewed first.

## The words of a yes

> Yes to one session that writes the Grimm Play, as in the draft `auth-001` with SHA-256 `<filled in when the house has opened>`, with one in reserve. Writing only. It holds once the brief and the authorization have been cast with my reviews, and only if nothing but the commit has been added to the draft.

**Please don't say it before the value stands there.** Until then nobody can know what the author would get.

## The way there

| | Step | Your approval |
|---:|---|---|
| 1 | Schauspielhaus Grimm opens with its first texts | its own |
| 2 | The command finishes this question | **the yes** |
| 3 | Grimm Play: the brief with what the house offers, in one change | review |
| 4 | Grimm Play: a Sync, so that it has the texts and the Skill as they opened | review |
| 5 | Grimm Play: the authorization, whose only new line is the commit | review |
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

Apart from each other. Nobody sees another's result before handing in their own. A person reads. A reading by a model would need a yes of its own.

| Reading | Who | Gets | Asks |
|---|---|---|---|
| **artistic** | you, and Scene Shop if you want a second voice | the Play, then its Sourcebook | Is there a choice that the tale doesn't pose? What does it cost, and what could bring the Play to a stop? Which lines carry it? |
| **language** | you | the finished Play, without its Sourcebook | What sounds false, translated or like a made-up old German? |
| **technical** | Tech Table | the files and their commit | the commands of `acceptance.md`, and the comparison with the tale at nine words |

## For the operator

**On the day:** [the one command](princess-plays.md#on-the-day-the-house-has-opened). Everything is on [the page for both Plays](princess-plays.md), with the commands, the files and their hashes. **Here:** `rehearsal/plays/grimm-play`, `tale.txt`, `start-grimm-play.ps1`, `room-4`. The room is unused so far.
