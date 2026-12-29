# For the Owner: may a Persona of Henriette Wulff be written, in one session?

*1713. Don't show this page to an author. [You said yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179884518) to putting this package together. This is the separate question about the session.*

**May one author write Jette Wulff in Danish, in one model session, with one more only for a technical failure?** She is wanted for herself. Nothing about a casting is decided by it.

> *Hvad gør Jette med det, hun gerne vil dele, når den anden hverken ser det samme eller vil det samme som hun?*

**That is the question the author gets,** with the rest of what Scene Shop wrote, word for word, at the head of [the brief](../final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas/author-brief-henriette.md). After it come what a Persona of ours is, what is attested about her life, and what three of her own letters show. "If it doesn't carry a person, leave it" is meant: then you get the reasons and no Persona.

| | |
|---|---|
| The author gets | the brief and the thirteen files of the Playwright Skill, 14 in all |
| The author never gets | *Fortæller*, that a casting is considered, the Place or any other text of the house, the other house, *The Meeting*, how candidates were compared, or the web |
| Who writes | Claude Opus 5.6 at medium effort, on your subscription, at most 120 minutes, as for the first texts of the house |
| Sessions | 1, and 1 in reserve |
| What goes back | the unchanged output of the format checks, at most three times |
| What you get | one Persona, which you accept or refuse, and a short English account that keeps apart what is attested, concluded and invented |

## The letters

**The author reads what the letters show and not their wording.** So nothing can be copied, and the voice has to be found. We read all three again beside Scene Shop's notes. They hold, with one small thing: in the first letter we found one German phrase and no longer change between the languages, so the brief says "a German phrase slips into her Danish".

**Her knowledge ends with 26 December 1845.** The brief says nothing about what came later in her life.

## The words of a yes

> Yes to one session that writes the Persona of Henriette Wulff, as in the draft `auth-001` of `playhouses-andersen-personas` with SHA-256 `1dff45758b9f23d6b54fc4983442e4ee57710733faba53af61f54700b8cd324b`, with one in reserve. Writing only. It holds once the package has been cast with my review, and only if nothing but the commit has been added to the draft.

**Merging the second pull request below says the same.** If you want to accept the brief and not the session yet, the authorization is a commit of its own and comes out of it.

## It doesn't hold up the house

The Personas have [a commission of their own](../final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas/commission.md), as you accepted for the first Opening. The house can close and open while she is being written. Only her own Closing waits for the Opening, because her file names the Place as its owner.

## Afterwards

Scene Shop reads her, then you. The two tested readers read the Danish, and each of their sessions needs a yes of its own. *Fortæller* and a casting come after that, as a separate question.

**A weak text is never a reason to run again.** It comes to you as it is.

---

## For the Impresario

**1. The registration,** alone, on `commission/playhouses-andersen-personas` into `repertoire`. One file, `delivery/commissions/playhouses-andersen-personas.json`:

```json
{"rehearsal":"rehearsal/playhouses/andersen-personas","unit":"playhouses/andersen","issue":500}
```

Issue 500 stands there because the check still wants a number. Under 1710 a commission takes its place. After the merge, `rehearsal/playhouses/andersen-personas` is made from the tip of `repertoire`.

**2. The package,** on `workshop/playhouses/andersen-personas/henriette-wulff` into that Rehearsal, in two commits:

- the four files of [the commission](../final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas), under `playhouses/andersen/commissions/playhouses-andersen-personas/`;
- the authorization, stamped with the first of the two commits:

```
node writing-sessions/stamp-authorization.mjs final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas/authorizations/auth-001.md <clone> <first commit> <new file>
```

Merge with a merge commit, so that the commit that it names stays there.

> CAST: the question for a Persona of Henriette Wulff
>
> Position: Impresario, a package for reading | one Danish Persona, asked for by Scene Shop's question | for the Owner: read the brief, and decide whether the session may be held
>
> **The author gets one question and what three of her letters show.** She isn't written for a Position, and the author isn't told of one. **Merging is your yes to one writing session,** with one in reserve for a technical failure. If you want to accept only the brief, say so, and the second commit comes out.
>
> No reading, no casting, no other text.

**3. The session,** once the yes is there. `<text>` is `henriette-wulff`, the room is `%PUBLIC%\khai-plays\room-17`, and the file for `format-checks.mjs` is `playhouses/andersen/personas/henriette-wulff.md`. The steps are those on [the page for the first texts](playhouse-companies.md#for-the-operator). Four start files are new:

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, finds the Rehearsal by the name of the commission, and offers our Skill alone | `155409116c1784d88acf639742c228d11d2e4cfad02af91f26637991da90811b` |
| `tryout-standin.mjs`, writes down which Skills are offered | `e143ba3550cc10cd44d661072dff0e96561bab58e404d0baaf6fed1fd3e8514c` |
| `start-playhouse.ps1`, knows this text | `5197d742157cec6419cf954c3de06fd726815fa005ad18ace8dce7075364bb41` |
| `write-henriette-wulff.txt` | `c6cd82fbe4b94a215c152f181a9eee5739f0de9132d6b13fa272c1ffc95df739` |

Both scripts are the ones you used last night with these changes. They stay PowerShell until the runner can hold a writing session.

**She is offered the Playwright Skill and no other.** For the first texts the program also offered its own bundled Skills (1705). They are switched off now, and the session stops at once if another one appears. [The trial on Windows](../writing-sessions/trial-on-windows.md) comes before the session (company/42).
