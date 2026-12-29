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

**3. The session,** once the yes is there. `<text>` is `henriette-wulff`, the room is `%PUBLIC%\khai-plays\room-17`, and the file for `format-checks.mjs` is `playhouses/andersen/personas/henriette-wulff.md`. The steps are those on [the page for the first texts](playhouse-companies.md#for-the-operator). Five start files are new:

| File in [`start`](../writing-sessions/start) | SHA-256 |
|---|---|
| `write-session.ps1`, finds the Rehearsal by the name of the commission, offers our Skill alone, and stops if anything else reaches the author | `61c74a8653f4bb4362ed00f4888f3377b69b5666cd9140aadeae3da80f0315b2` |
| `tryout-standin.mjs`, writes down which Skills are offered | `13baf6fe152e0f35231864e3f49e223399e0393908c3b286736cb2d4166a25c9` |
| `what-was-sent.ts`, new: compares what the model got | `2d9c0c19683282976277333068031f645e4a51f783508965dd5b1e08fd25f4cd` |
| `start-playhouse.ps1`, knows this text | `b6a501b1f28a3ddeed2808c8cf82671eb4bffd05a19c9124f475bdcc70870d7e` |
| `write-henriette-wulff.txt` | `c6cd82fbe4b94a215c152f181a9eee5739f0de9132d6b13fa272c1ffc95df739` |

Both scripts are the ones you used last night with these changes. They stay PowerShell until the runner can hold a writing session.

**She is offered the Playwright Skill and no other.** For the first texts the program also offered its own bundled Skills (1705). They are switched off now, and the session stops at once if another one appears. [The trial on Windows](../writing-sessions/trial-on-windows.md) comes before the session, once more with the new files (company/76).

**The authorization that was cast stays valid.** It fixes the brief, the Skill, the model, the program, the tools and the minutes, and none of them changed. The first message is the same too. It doesn't name the start files, so no new yes is needed for them. What it says of the room, "without web, connectors, memory", is now true of the memory as well.
