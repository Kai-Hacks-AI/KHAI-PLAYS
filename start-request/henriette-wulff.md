# For the Owner: may a Persona of Henriette Wulff be written, in one session?

*1713. Don't show this page to an author. [You said yes](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8179884518) to putting this package together. This is the separate question about the session.*

**The state of 29 December, 23:40 Copenhagen: the session now runs with `khai-plays`, and needs a new authorization, `auth-009`.** You asked for it first ([your word](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/48de122/company/post/impresario/2026-12/29-intendant-70.md)). It takes the place of `auth-001`, which you confirmed and which was never used. **For the author nothing changes:** the same question, brief, Skill, model, time and first message, word for word.

| New in `auth-009` | |
|---|---|
| The runner is fixed | `48a1a414`, the commit that is tried on Windows. It is valid as long as it is merged unchanged |
| The first message is fixed | it is a file beside the brief now, so you accept it too |
| No token is pasted | the runner uses the login of the readings |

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

> Yes to one session that writes the Persona of Henriette Wulff, as in the draft `auth-009` of `playhouses-andersen-personas` with SHA-256 `b2b6889f66c4cb518ef3ab366126868f99e9b1a11ecfb04800f2f36348ee24dd`, with one in reserve. Writing only, no casting. It holds once the runner that it names is merged unchanged and has passed its trial on Windows.

**Merging the pull request below says the same for the authorization.** When the session starts is a word of its own, as you asked.

## It doesn't hold up the house

The Personas have [a commission of their own](../final-briefs/playhouse-personas/andersen/commissions/playhouses-andersen-personas/commission.md), as you accepted for the first Opening. The house can close and open while she is being written. Only her own Closing waits for the Opening, because her file names the Place as its owner.

## Afterwards

Scene Shop reads her, then you. The two tested readers read the Danish, and each of their sessions needs a yes of its own. *Fortæller* and a casting come after that, as a separate question.

**A weak text is never a reason to run again.** It comes to you as it is.

---

## For the Impresario

**The brief is in its Rehearsal already.** New is one Casting in two commits, `dc9380c9` and `2aeb8ef9`, on the Rehearsal as it is (`aac714f8`). It can be raised as it stands:

```text
git fetch origin
git push origin 2aeb8ef970fc916d0d12b6b3c9700bd02b87d59c:refs/heads/workshop/playhouses/andersen-personas/henriette-wulff-session-2
```

| Commit | Brings |
|---|---|
| `dc9380c9` | `writing-henriette.md`, the first message |
| `2aeb8ef9` | `authorizations/auth-009.md`, stamped with the first commit |

> CAST: Henriette Wulff's writing session, for the new runner (auth-009)
>
> Position: Impresario, an authorization for the Owner's decision | the same session as in auth-001, started by khai-plays | for the Owner: may it be held?
>
> **For the author nothing changes.** New are the runner, fixed by its commit, and the first message, which is a file now. auth-001 was never used and is replaced.
>
> **Merging is the yes to one writing session,** with one in reserve for a technical failure. When it starts, the Owner says separately. No reading, no casting, no other text.

**Merge with a merge commit,** so that the commit it names stays there. **If the Rehearsal moves first,** for example because the package for Hans Christian Andersen lands, make both commits again on its new tip:

```text
git switch -c workshop/playhouses/andersen-personas/henriette-wulff-session-2 origin/rehearsal/playhouses/andersen-personas
O=origin/claude/project-thread-rvkaru:final-briefs/playhouse-personas/castings
A=playhouses/andersen/commissions/playhouses-andersen-personas/authorizations/auth-009.md
git show $O/henriette-1-message.patch | git am
P=$(git rev-parse HEAD)
git show $O/henriette-2-authorization.patch | sed "s/^+  commit: null/+  commit: \"$P\"/" | git am
git show HEAD:$A | sed "s/^  commit: \"$P\"/  commit: null/" | sha256sum
```

The last line must print `b2b6889f66c4cb518ef3ab366126868f99e9b1a11ecfb04800f2f36348ee24dd`.

**The order:**

1. The trial on Windows ([part 5 of the runner](../session-runner/build/5-writing-sessions.md#what-the-windows-trial-should-show)) with `48a1a414`. **Its result is the evidence that the Owner asked for, and nobody but you can bring it.** If something has to be repaired, the runner gets a new commit and this authorization a new hash. We renew it then.
2. The runner merged with a merge commit, unchanged.
3. This Casting, reviewed by the Owner.
4. Then the session. The first line and `setup` on your own, the others with the Owner:

```text
khai-plays session playhouses/andersen auth-009 check
khai-plays dry-run claude-code 2.1.358 claude-opus-5-6 medium writing
khai-plays session playhouses/andersen auth-009 setup
khai-plays session playhouses/andersen auth-009 start
khai-plays session playhouses/andersen auth-009 return <output of the format checks>
khai-plays session playhouses/andersen auth-009 record <worktree>
```

The dry run, `start` and `return` ask a model. The file for [`format-checks.mjs`](../writing-sessions/format-checks.mjs) is `playhouses/andersen/personas/henriette-wulff.md`. **The PowerShell start files aren't used for her any more.**

**Tried on Linux on 29 December,** on a copy with both Castings merged as they would be: check, setup, start, one return and the record, with the real Claude Code 2.1.358, an invented login and a stand-in in place of the model. The first message was the one listed on this page before, SHA-256 `c6cd82fb…`. The delivery check takes the commit as a Casting. **Not tried:** Windows, and a real dry run.
