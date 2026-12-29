# For the Owner: may a Persona of Ludwig Emil Grimm be written, in one session?

*1726, now company/24. Don't show this page to an author. [You said yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8183168437) to putting this package together. This is the separate question about the session.*

**May one author write Louis in German, in one model session, with one more only for a technical failure?** He is wanted for himself. Nothing about a casting is decided by it.

> *Woran hält Louis fest, wenn etwas, das er gern zeigen würde, sich verändert, sobald ein anderer hinsieht?*

**That is the question the author gets,** with the rest of what Scene Shop wrote for them, word for word, at the head of [the brief](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/author-brief-ludwig.md). After it come what a Persona of ours is, a few facts of his life, what three of his letters show, and the drawing of Dorothea Viehmann. "Wenn die Frage keinen Menschen trägt, lass sie liegen" is meant: then you get the reasons and no Persona.

| | |
|---|---|
| The author gets | the brief and the thirteen files of the Playwright Skill, 14 in all |
| The author never gets | *Regie*, that a casting is considered, the Place or any other text of the house, the other house, *The Meeting*, how candidates were compared, or the web |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription, at most 120 minutes, as for the first texts of the house |
| Sessions | 1, and 1 in reserve |
| What goes back | the unchanged output of the format checks, at most three times |
| What you get | one Persona, which you accept or refuse, and a short English account that keeps apart what is attested, concluded and invented |

## The letters were read in part

**This is the limit you asked to keep in view.** Scene Shop read selected passages in the manuscripts and left out what it couldn't make out for certain. The back of the letter of 1815 is unread. The brief tells the author so, gives what the letters show and not their wording, and draws no temperament from them.

**We have since read the two letters of 1830 ourselves, in the images.** What the brief says about them holds, with one correction. In the letter of 23 February the wood that is too green is a picture of its own, and he finds splendid things in it. He also says that he hasn't had time to look properly yet. The brief had it as part of another sheet and said that he looks as closely as ever. It now says what stands there. The letter of 1815 we couldn't reach, so for that one Scene Shop's reading stands alone. Tech Table has checked that every reference leads to the letter it names, with its date, keeper and folio, and all of them hold (company/16 and company/18). It didn't check the reading itself.

**His knowledge ends with 26 December 1845.** The brief says nothing about what came later in his life. Two letters that may be by Ludwig Hassenpflug stay out.

## The words of a yes

> Yes to one session that writes the Persona of Ludwig Emil Grimm, as in the draft `auth-001` of `playhouses-grimm-personas` with SHA-256 `604ced3654379b33b46e892d0f7d8f0475048f17fbf69b5617dfe19f3cb5b3b0`, with one in reserve. Writing only.

**The brief is cast as you accepted it,** and [the draft](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/authorizations/auth-001.md) now names its commit, `06e1da7d`. Nothing in it is open any more, and this is the question that is left. Merging the pull request with the authorization says the same.

## It doesn't hold up the house

The Personas have [a commission of their own](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/commission.md). The house can close and open while he is being written. Only his own Closing waits for the Opening, because his file names the Place as its owner.

## Afterwards

Scene Shop reads him, then you read the German. If you want a model to look for errors first, one reading by Claude Sonnet is enough, and it needs a yes of its own. *Regie* and a casting come after that, as a separate question.

**A weak text is never a reason to run again.** It comes to you as it is.

---

## For the Impresario

**The registration and the package are merged.** The package is commit `06e1da7d7a5044d744ce982ac456f0da3e85b753` on `rehearsal/playhouses/grimm-personas`, and its four files are the ones we delivered, byte for byte. Nothing starts the session.

**1. The trial on Windows,** against the real Rehearsal and before anything else is cast: [his own page](../writing-sessions/trial-ludwig-emil-grimm.md). It needs no yes, because no model is asked.

**2. The authorization,** only after the Owner's yes to the session: [`3-authorization.patch`](../final-briefs/playhouse-personas/grimm/castings/3-authorization.patch), one file, on a new branch `workshop/playhouses/grimm-personas/ludwig-emil-grimm-session` from the tip of the Rehearsal. In Git Bash:

```text
git fetch origin rehearsal/playhouses/grimm-personas claude/project-thread-rvkaru
git switch -c workshop/playhouses/grimm-personas/ludwig-emil-grimm-session origin/rehearsal/playhouses/grimm-personas
git show origin/claude/project-thread-rvkaru:final-briefs/playhouse-personas/grimm/castings/3-authorization.patch | git am
git show HEAD:playhouses/grimm/commissions/playhouses-grimm-personas/authorizations/auth-001.md | sha256sum
```

The last line must print the hash in the Owner's yes. Merge with a merge commit. `<commit>` for the start is then the commit that `git am` made. The words:

> CAST: the authorization of Ludwig Emil Grimm's writing session (auth-001)
>
> Position: Impresario, an authorization for the Owner's decision | one German Persona, one writing session | for the Owner: may the session be held?
>
> **Merging is the yes to one session,** with one in reserve for a technical failure. The brief and the thirteen files of the Playwright Skill are fixed by their hashes. No reading, no casting, no other text.

**3. The session,** once the yes is there. `<text>` is `ludwig-emil-grimm`, the room is `%PUBLIC%\khai-plays\room-18`, and the file for `format-checks.mjs` is `playhouses/grimm/personas/ludwig-emil-grimm.md`. The steps are those on [the page for the first texts](playhouse-companies.md#for-the-operator).

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, as for Jette Wulff | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `tryout-standin.mjs`, as for Jette Wulff | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `start-playhouse.ps1`, knows this text too | `b6a501b1f28a3ddeed2808c8cf82671eb4bffd05a19c9124f475bdcc70870d7e` |
| `write-ludwig-emil-grimm.txt` | `9785ca42dcef25b4511a19deb443fa009856bc1341073d89aab946a150b2b6b5` |

`start-playhouse.ps1` gained one line and serves both Personas. The number on [Jette Wulff's page](henriette-wulff.md) is renewed. Her brief and her authorization are untouched. Since company/76 the session also stops if anything but the brief and the Skill reaches the author, and the trial shows it.
