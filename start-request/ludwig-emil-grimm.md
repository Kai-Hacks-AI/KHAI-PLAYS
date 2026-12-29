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

> Yes to one session that writes the Persona of Ludwig Emil Grimm, as in the draft `auth-001` of `playhouses-grimm-personas` with SHA-256 `33febabad46884540ec75e5007bda99847b4d3d0a6352b0040b4fcbf797c3912`, with one in reserve. Writing only. It holds once the package has been cast with my review, and only if nothing but the commit has been added to the draft.

**You have accepted the brief,** and this is the question that is left. Merging the pull request with the authorization says the same.

## It doesn't hold up the house

The Personas have [a commission of their own](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas/commission.md). The house can close and open while he is being written. Only his own Closing waits for the Opening, because his file names the Place as its owner.

## Afterwards

Scene Shop reads him, then you read the German. If you want a model to look for errors first, one reading by Claude Sonnet is enough, and it needs a yes of its own. *Regie* and a casting come after that, as a separate question.

**A weak text is never a reason to run again.** It comes to you as it is.

---

## For the Impresario

**Everything is prepared as patches** (company/83). The brief is the one that the Owner accepted, unchanged since `72b558fc`. Nothing is raised, and nothing starts the session.

**1. The registration,** alone, on `commission/playhouses-grimm-personas` into `repertoire`: [`1-registration.patch`](../final-briefs/playhouse-personas/grimm/castings/1-registration.patch). It is one file, `delivery/commissions/playhouses-grimm-personas.json`:

```json
{"rehearsal":"rehearsal/playhouses/grimm-personas","unit":"playhouses/grimm","issue":499}
```

Issue 499 stands there because the check still wants a number. After the merge, `rehearsal/playhouses/grimm-personas` is made from the tip of `repertoire`.

**2. The package,** on `workshop/playhouses/grimm-personas/ludwig-emil-grimm` into that Rehearsal: [`2-package.patch`](../final-briefs/playhouse-personas/grimm/castings/2-package.patch), the four files of [the commission](../final-briefs/playhouse-personas/grimm/commissions/playhouses-grimm-personas).

**3. The authorization,** only after the Owner's yes to the session, as with Jette Wulff. It has to name the commit of the package, which exists only when that is cast. **So that one value is still open, and every other one is stamped.** In Git Bash, in a clone:

```text
git fetch origin rehearsal/playhouses/grimm-personas claude/project-thread-rvkaru
git switch -c workshop/playhouses/grimm-personas/ludwig-emil-grimm origin/rehearsal/playhouses/grimm-personas

O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-personas/grimm
C=playhouses/grimm/commissions/playhouses-grimm-personas
git show $O/castings/2-package.patch | git am
P=$(git rev-parse HEAD)

mkdir -p $C/authorizations
git show $O/commissions/playhouses-grimm-personas/authorizations/auth-001.md | sha256sum
git show $O/commissions/playhouses-grimm-personas/authorizations/auth-001.md | sed "s/^  commit: null/  commit: \"$P\"/" > $C/authorizations/auth-001.md
git add $C/authorizations/auth-001.md
git commit -m "CAST: the authorization of Ludwig Emil Grimm's writing session (auth-001)"
```

The hash that `sha256sum` prints must be the one in the Owner's yes. **If the package goes first and alone,** stop after `P=…` and note that commit. The authorization then comes from a new branch on the Rehearsal, with `P` set to the same commit.

Merge with a merge commit, so that the commit that it names stays there. The words for the package:

> CAST: the question for a Persona of Ludwig Emil Grimm
>
> Position: Impresario, a package for reading | one German Persona, asked for by Scene Shop's question | for the Owner: read the brief, and decide whether the session may be held
>
> **The author gets one question, what three of his letters show, and one drawing.** The letters were read in part, and the brief says so. He isn't written for a Position, and the author isn't told of one. This is the brief you accepted. It allows no session: that is a question of its own.
>
> No reading, no casting, no other text.

**4. The session,** once the yes is there. `<text>` is `ludwig-emil-grimm`, the room is `%PUBLIC%\khai-plays\room-18`, and the file for `format-checks.mjs` is `playhouses/grimm/personas/ludwig-emil-grimm.md`. The steps are those on [the page for the first texts](playhouse-companies.md#for-the-operator).

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, as for Jette Wulff | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `tryout-standin.mjs`, as for Jette Wulff | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `start-playhouse.ps1`, knows this text too | `b6a501b1f28a3ddeed2808c8cf82671eb4bffd05a19c9124f475bdcc70870d7e` |
| `write-ludwig-emil-grimm.txt` | `9785ca42dcef25b4511a19deb443fa009856bc1341073d89aab946a150b2b6b5` |

`start-playhouse.ps1` gained one line and serves both Personas. The number on [Jette Wulff's page](henriette-wulff.md) is renewed. Her brief and her authorization are untouched. Since company/76 the session also stops if anything but the brief and the Skill reaches the author, and [his own trial for Windows](../writing-sessions/trial-ludwig-emil-grimm.md) shows it before anything is raised.
