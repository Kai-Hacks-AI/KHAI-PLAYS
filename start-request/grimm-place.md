# For the Owner: may the Place of the Grimm Playhouse be written, in one session?

*Don't show this page to an author. Renewed with 1637. The Andersen Playhouse has a [question of its own](andersen-place.md), and one yes doesn't include the other.*

**May one author write the Place of the Grimm Playhouse in German, in one model session, with one more only for a technical failure?** Everything the session gets is fixed, and the start has been tried out without a model.

**Why this text is needed:** the house can't close without it. `playhouses/grimm/playhouse.md` is the page on which the house shows itself, and every other file names it as its owner. It is the only one of the texts asked for that can't be left out.

## What is written

**The brief begins with the weight of a shared household, and of work that has accumulated over years.** Two facts stand behind it. The title page of the tales says *gesammelt*: it calls them gathered by the brothers. And the edition of 1843 calls itself much enlarged and improved. So the voices of others were taken in, and what was kept went on changing. What that does to a place is the author's to find.

| | |
|---|---|
| The author gets | [the brief](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/author-brief-place.md) and the thirteen files of the Playwright Skill, 14 in all |
| The author never gets | another text of the house, the other house, a Persona, a Play, this page, or the web |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription, at most 60 minutes |
| Sessions | 1, and 1 in reserve |
| What goes back | the unchanged output of the format checks, at most three times |
| What you get | one Place, which you accept or refuse, and a short English account for the Sourcebook that keeps the attested and the invented apart |

**What the brief doesn't ask for:** fairy-tale scenery, a tale, or a reconstruction of the dwelling in Lennéstraße. What is attested about it stands at the end of the brief, and the author may leave all of it out.

**The Place is called *Schauspielhaus Grimm*,** as [you decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8164798035). It stands in the brief as the title of the file. Folders and technical names stay as they are.

## One sentence that you can refuse

Scene Shop [suggests one more precision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8164958593) in the brief. The old sentence could be read as if the brothers had never rewritten a tale.

| | In the brief | In German, for you |
|---|---|---|
| before | The title page of the tales says *gesammelt*, gathered, by the brothers, and not written by them. | Das Titelblatt der Märchen sagt *gesammelt*, von den Brüdern gesammelt und nicht von ihnen geschrieben. |
| **now** | The title page of the tales says *gesammelt*: it calls them gathered by the brothers. | Das Titelblatt der Märchen sagt *gesammelt*: Es nennt sie von den Brüdern gesammelt. |

**It is in the draft below.** If you would rather keep the old sentence, say yes to the draft with SHA-256 `e380ad828cbe06c74e74f33a19d72d66c85de4b54d56d39157d3c3653a4c4552` instead. The title stays either way. [One patch](grimm-place-old-sentence.patch) then puts the sentence back.

## The words of a yes

> Yes to one session that writes the Place of the Grimm Playhouse, as in the draft `auth-003` with SHA-256 `007b24f56703aaa35c80f231480d74b99b28e93c36d6613cd90ce96442e9c2de`, with one in reserve. Writing only. It holds once the brief and the authorization have been cast with my reviews, and only if nothing but the commit has been added to the draft.

**Why you can say it now:** the draft already names all 14 files by their hash. A script adds the commit of the Rehearsal and refuses if any file differs.

## What happens after your yes

1. The commission of the house is cast with all its briefs. **You review that pull request.** It is the same one as for [the first texts of the house](house-grimm.md), so it comes only once.
2. The commit is added, and the trial without a model runs on the Windows machine.
3. The authorization is cast. **You review it.** The authorizations of the house that you have said yes to can come in one pull request.
4. The session starts. The order among the sessions of the house doesn't matter, and no author learns of another.

## The stops

1. **The author says that something is missing:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A file has another hash than the draft names:** no start. The authorization is void, and you get a new question.
4. **A weak text is never a reason to run again.** It comes to you as it is. If you refuse it, the house waits, and a new text would be a new question.

## Who reads it

| | |
|---|---|
| The German | **you** |
| Artistic | Scene Shop, then you |
| The finished Company as a whole, with the Place, once, before the Closing | the Critic's seat, asked only "What do you make of this Company as it stands?" Its letter comes to you unedited, and [the session needs a yes of its own](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165269376) |
| The form | Tech Table |

**What to judge it by:** What in this Place is about the Brothers Grimm and could not belong to any other house? Can a performer do something there at once? Does anything still happen when nobody is home?

---

**For the operator:** `<text>` is `grimm-place`, the room is `%PUBLIC%\khai-plays\room-6`, the draft is [`auth-003`](../writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-003.md), and the brief has the SHA-256 `e581a52e38739545e9a18862ca5db873472fe523e4b743965037625be9f4cde5`. The message is `write-grimm-place.txt`, `3fcd33712a20f9a44213c5d06f1958a3ded96d916f573451e5fa9957d351d7c4`. The other start files and the steps are those on [the page for the first texts](playhouse-companies.md#for-the-operator), with `grimm-place` as `<text>` and `playhouses/grimm/playhouse.md` as the only file for `format-checks.mjs`.
