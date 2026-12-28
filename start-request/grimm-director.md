# For the Owner: may the Director of the Grimm Playhouse be written, in one session?

*Don't show this page to an author.*

**May one author write one Position in German, the Director of the Grimm Playhouse? We ask for one session.**

**Not yet: this page shows what the question will be.** What it still waits for stands below.

## What is written

| Text | Language | The author gets | Time | Reserve |
|---|---|---|---|---|
| the Director of the Grimm Playhouse, a standing with an empty chair | German, today's spelling | [the brief](../final-briefs/playhouses/grimm/commissions/playhouses-grimm/author-brief-director.md) and the Playwright Skill, 14 files in all | 60 minutes | 1 |

Claude Opus 5.6 at medium effort writes, on your subscription. The author also writes a short English text for the Sourcebook.

**What you would get:** the first chair of a Playhouse in its own voice. By it you can judge whether the other nine should be written in the same way.

**What you wouldn't get:** a Director at work. Nobody sits on the chair, nothing is cast, and no evening is played.

**What the author doesn't get,** as [Scene Shop's envelope](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/583#issuecomment-8156842783) asks: any other standing, any Persona or candidate, the root Company, a Play, our touchstones, a source to look things up. The row of the sketch that you [accepted](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8151238686) stands in the brief word for word. The passage about one person on several chairs is left out. The row carries the standing without it, and it could steer the author to a quarrel that nobody asked for.

## The words of a yes

> Yes to one session that writes the Director of the Grimm Playhouse, as in `auth-004` at commit `<full SHA>`, with one in reserve. Writing only.

## The stops

1. **The author says that something is missing:** stop, and you are asked.
2. **Wrong model, wrong tools, a file read outside the room, or the network used:** stop at once. That is what the reserve is for, and the failure is written down before anybody reads the text.
3. **A weak text is never a reason to run again.** It comes to you as it is.

## Who reads it

Your two readings, and Tech Table's apart from them. Nobody sees another's result before handing in their own. A person reads. A reading by a model would need a yes of its own.

| Reading | Who | Gets | Asks |
|---|---|---|---|
| **artistic** | **you** ([your word](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8157732426)). Scene Shop wrote the sketch and can read as well, but not as the independent one | the Position, then the sketch | Is the chair alive while it is empty? Do its pulls really pull against each other, with more than one answer? Is it about the voices in the room now, and not about a page? Would it mean something in another room? |
| **language** | **you,** in the German | the Position only, before you look at the sketch again | What sounds false, translated or like an office? |
| **technical** | Tech Table | the Position and its commit | headings, language, owner, checks, and whether anything of another text shows through |

## What is still missing

| | |
|---|---|
| Your word that `playhouses/grimm` may be registered now | [given](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8157706350) |
| The registration itself, one pull request | [ready](../playhouse-registration) |
| You accept the brief | open |
| The brief is cast into the Rehearsal | then |
| The authorization with every hash is cast | then |
| `check -Draft` has passed on the Windows machine | then |
| Who reads the German | you |

**Now, and not after step 5.** Step 5 changes words in the Playwright Skill, "House" becomes "Playhouse". The session names the Skill by hash, so its authorization is stamped and used before step 5 or after it, and not across it. The brief names the owner itself, so either Skill leads to the same path.

**The template check will report two findings when the text arrives,** about its owner. They don't block, and they go away with step 5 and the Place. [What each state says](../playhouse-registration/README.md#what-the-checks-say-when-the-position-arrives).

**What has to exist before the Closing, and not before the writing:** the Place, `playhouses/grimm/playhouse.md`. The Position names it as its owner, and the index reports a missing target until it is there.

---

# For the operator

| | |
|---|---|
| Unit and Rehearsal | `playhouses/grimm`, `rehearsal/playhouses/grimm` |
| Registration | `commission/playhouses-grimm`, one file: `{"rehearsal":"rehearsal/playhouses/grimm","unit":"playhouses/grimm","issue":499}` |
| The text | `playhouses/grimm/company/director.md`, owner `playhouses/grimm/playhouse.md` |
| Draft of the authorization | [`auth-004.md`](../writing-sessions/playhouses/grimm/commissions/playhouses-grimm/authorizations/auth-004.md) |
| Room | `%PUBLIC%\khai-plays\room-14` |

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, unchanged | `0b3e45f7a431a189fb5e3c2d14de16e06fd916d4ca37dbf865dc2a3c1ea68052` |
| `start-playhouse.ps1`, knows this text now | `ab820c24d2c5dfa8f3e2bca35c8dd78861940785253ff04988525ef351a406d3` |
| `tryout-standin.mjs`, unchanged | `c0047aef3bd23f28ca1de1aaea4cf19def7af3df0b40761e632277ce6bae5ca3` |
| `write-grimm-director.txt` | `dab2fcdc113f7e1270defe196f18b4bbe1f6d21e2297eaced808b92ac01d26a7` |

**The order:** registration, Casting of the brief, then the hashes, `check -Draft`, Casting of the authorization, the Owner's yes with its commit, `setup`, `write`.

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

`check` and `setup` call no model. `write` starts the session and needs the Owner's yes. `return` hands back the one file that `format-checks.mjs` wrote, at most three times. Everything else is as on the page for [the Playhouses](playhouses.md).

**Tell the author nothing about other chairs, readers or this page.**

## The inputs, read against `repertoire`

Scene Shop named two inputs by their blobs at `4614441706b387e810eb87d3fe9679e4a11e9247`. Both are right: the Skill `2718858d328dce65be75aa52697a4da5eff9c37a`, its page on Positions `0080d363090e57a83abb3ae22564bc86f5be4e0a`. The author gets the whole Skill with its twelve pages, as every author does.

| What the envelope names | On `repertoire`? | What we did |
|---|---|---|
| the row of 1379 | no, a letter | it stands in the brief |
| the ownership of the Grimm Playhouse | no. The old registration `houses-grimm` is withdrawn, and the new one isn't there | the brief names the owner, and the registration comes first |
| the page on Positions asks for "the work or project responsible" under Owner | yes | the brief overrules it, as for the Place. The accepted root Positions do the same |
| a Tongue, a Culture, a Sourcebook | no | none is needed |
