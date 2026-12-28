# For the Owner: may the Director of the Grimm Playhouse be written, in one session?

*Don't show this page to an author. Renewed with 1620.*

**May one author write one Position in German, the Director of the Grimm Playhouse, in one model session, with one more only for a technical failure?** Everything the session gets is fixed, and the start has been tried out without a model.

## What is written

**A chair and nobody on it.** The Director stands where a written thing meets living people in a room: these voices, this evening, and what it costs to make something visible.

| | |
|---|---|
| The author gets | [the brief](../final-briefs/playhouse-openings/grimm/commissions/playhouses-grimm/author-brief-director.md) and the thirteen files of the Playwright Skill, 14 in all |
| The author never gets | another chair or text of the house, a Persona, the Company in the root, a Play, this page, or the web |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription, at most 60 minutes |
| Sessions | 1, and 1 in reserve |
| What goes back | the unchanged output of the format checks, at most three times |
| What you get | one Position, which you accept or refuse, and a short English account for the Sourcebook |

The sketch that you [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8151238686) stands in the brief word for word, as a seed. The author may leave any of its images behind.

**What you don't get:** a Director at work, a casting, or a pattern for other chairs. If the text isn't accepted, the house can open without this chair.

## The words of a yes

> Yes to one session that writes the Director of the Grimm Playhouse, as in the draft `auth-004` with SHA-256 `1b926ef81493bd8c6dc1591b220d3f463980c5fc884790ad6fd7115996b36d09`, with one in reserve. Writing only. It holds once the brief and the authorization have been cast with my reviews, and only if nothing but the commit has been added to the draft.

**Why you can say it now:** the draft already names all 14 files by their hash. A script adds the commit of the Rehearsal and refuses if any file differs.

## What happens after your yes

1. The commission of the house is cast with its three briefs. **You review that pull request.** It is the same one as for [the first texts of the house](house-grimm.md), so it comes only once.
2. The commit is added, and the trial without a model runs on the Windows machine.
3. The authorization is cast. **You review it.** If you have said yes to both sessions, both authorizations can come in one pull request.
4. The session starts. It doesn't matter which of the two sessions is first, and neither author learns of the other.

## The stops

1. **The author says that something is missing:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A file has another hash than the draft names:** no start. The authorization is void, and you get a new question.
4. **A weak text is never a reason to run again.** It comes to you as it is.

## Who reads it

Nobody sees another's result before handing in their own. A reading by a model would need a yes of its own.

| Reading | Who | Gets | Asks |
|---|---|---|---|
| **language** | **you,** in the German | the Position only, before you look at the sketch again | What sounds false, translated or like an office? |
| **artistic** | **you** ([your word](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8157732426)). Scene Shop wrote the sketch and can read as well, but not as the independent one | the Position, then the sketch | Is the chair alive while it is empty? Do its pulls really pull against each other, with more than one answer? Is it about the voices in the room now, and not about a page? Would it mean something in another room? |
| **form** | Tech Table | the Position and its commit | headings, language, owner, checks, and whether anything of another text shows through |

The Critic's seat reads it later, with the finished Company as a whole and never alone. [One open question, no brief, and a yes of its own](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8165269376).

## The brief against your decisions of 28 December

| Your decision | The brief |
|---|---|
| Position names have no article | asks for it since the first Openings were prepared |
| A Company holds any number of each kind | promises no other chair and names none |
| Each place speaks its own language | asks for German from the first words, in today's spelling |
| A Position stands even when nobody is cast in it | *"It has to be alive while the chair is empty"* |
| Holders and chairs are kept apart | asks for a standing that fits more than one kind of person, and for no name |
| Every text has a meaning of its own in this house | asks for a sentence that is only true in the room and not for the one who writes the page. **It doesn't say what else the house is about,** and that is on purpose: [Scene Shop's envelope](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8156842783) keeps the author free of the other texts |

**Nothing in the brief has to change.** An older copy without the line about the article still lies in [`final-briefs/playhouses`](../final-briefs/playhouses). It is not the one that is cast.

---

# For the operator

| | |
|---|---|
| Rehearsal | `rehearsal/playhouses/grimm`, made from the tip of `repertoire` when the commission is cast |
| The text | `playhouses/grimm/company/director.md`, owner `playhouses/grimm/playhouse.md` |
| Draft of the authorization | [`auth-004.md`](../writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-004.md) |
| Its inputs | the brief, SHA-256 `ede9126d6958d64c0e89963e850a7254a8ad6d77447046aad35bbfdb6cd89c0e`, and the Skill at `9c44c4c04b19f77e59f7d4498ab938a6deb1a755` |
| Room | `%PUBLIC%\khai-plays\room-14` |

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1` | `39f238b7219a691dfaf85fc08b26ee2778b6790f91944db291c53c9a42cdd6e7` |
| `start-playhouse.ps1` | `6a131c88b01fe29f6c28a3b9b3c199ccf31b3f4d7f99e7ad68a33673c95c43a7` |
| `tryout-standin.mjs` | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |
| `write-grimm-director.txt` | `dab2fcdc113f7e1270defe196f18b4bbe1f6d21e2297eaced808b92ac01d26a7` |

```
node writing-sessions/stamp-authorization.mjs writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-004.md <clone> <tip of rehearsal/playhouses/grimm> <new file>
```

```powershell
$S = "$env:PUBLIC\khai-plays\start\start-playhouse.ps1"
pwsh -ExecutionPolicy Bypass -File "$S" grimm-director check  -Draft <stamped file>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-director setup  -AuthCommit <commit that cast the authorization>
pwsh -ExecutionPolicy Bypass -File "$S" grimm-director write
node writing-sessions/format-checks.mjs playhouses/grimm <clean clone> <new file> playhouses/grimm/company/director.md
pwsh -ExecutionPolicy Bypass -File "$S" grimm-director return -Output <that new file>
```

`check` and `setup` call no model. `write` starts the session and needs the Owner's yes and the cast authorization. `return` hands back the one file that `format-checks.mjs` wrote, at most three times. Everything else is as on the page for [the Playhouses](playhouses.md).

**The Place has to exist before the Closing, and not before the writing.** The Position names `playhouses/grimm/playhouse.md` as its owner, and the index reports a missing target until it is there.
