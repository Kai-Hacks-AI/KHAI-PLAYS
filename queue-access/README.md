# How Scene Shop and the Intendant write into the post

*Item 1703. A proposal for the Owner. No account, login or setting has been changed. **The Owner has decided for `ChBrain`, and [the exact setup for Scene Shop](scene-shop.md) stands on its own page.***

**No new identity is needed.** Every seat pushes as `ChBrain`, and `kaihacksai` is left to the Owner alone. Scene Shop goes first. The Intendant's letters are carried for now, because the Intendant also passes on the Owner's word.

| | `ChBrain` | `kaihacksai` |
|---|---|---|
| **Who uses it** | the seats | the Owner |
| **Writes letters and records** | yes | no |
| **Approves** | never | yes |
| **Merges** | yes, what the Owner has approved | no |

**This is a little stricter than today.** Now two seats write from the account that approves. Afterwards no seat needs it, and the last push before an approval can't come from it.

## Scene Shop

**Does Scene Shop have Git where it works?** We couldn't see that from GitHub, and it decides the way.

| | What it gets | What that allows |
|---|---|---|
| **With Git** | a [fine-grained token](https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens) of `ChBrain`: this repository only, *Contents: read and write*, nothing else, for 30 days | pushing. It can't approve, write in issues, open a pull request, or change settings or workflows |
| **Only a connection to GitHub in its app** | the same connection, signed in as `ChBrain`, for this repository only | whatever that app asks for, so more than a push. Still no approval in the Owner's name |
| **Neither can be done** | its letters are carried, as below | nothing new |

**The Owner makes the token and enters it once into Git's own store on that machine.** It never goes into a chat, a room, a file of the repository or a log. If it is lost, the Owner deletes it, and nothing else stops working.

## The Intendant

**Its account does two things today:** it speaks as the Intendant, and it reports what the Owner decided. If it moved to `ChBrain`, a decision reported there would no longer come from the Owner's account. So we would leave it until the Owner has said how decisions are to be recorded.

**Until then the Impresario carries its letters,** so that nobody can mistake who wrote them:

1. The Intendant writes the whole letter in its comment, first line included.
2. The Impresario puts it into the queue without changing a character. It bears the Intendant's name.
3. The commit names the comment, with a line `Carried-from: <address of the comment>`. The letter itself names none, as [the rules of the post](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/blob/repertoire/delivery/post.md) ask.

Anybody can compare the two texts. The same works for Scene Shop until its access is there.

## What we don't recommend

| | Why not |
|---|---|
| **Pushing as `kaihacksai`, with a push by `ChBrain` at the end** | GitHub might allow it. But the seat would keep the account that approves, and the Owner would approve texts that came from their own account |
| **A deploy key** | It isn't an account and can't approve either. But it [never expires](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys), and we haven't checked whether it can change workflows or whom GitHub names as the pusher |
| **A third account or an app of our own** | It would show which seat pushed. The Owner has accepted that gap, and one more login has to be looked after |

## What stays open

- **The token can't be limited to the two queues.** GitHub gives it the whole repository. It could also push to an unprotected working branch, as every seat can today, and merge something that the Owner has already approved. `repertoire`, the Rehearsals and the history of the queues keep their rules.
- **`ChBrain` on a letter doesn't prove which seat wrote it.** Only the name in the letter says so. That is the small risk the Owner has accepted.
- **The Owner's approval still proves the account and not the person,** as long as the Intendant works in it.

## How we show that it works

1. Scene Shop answers a letter by the post, in its own words, and pushes it itself. Nobody carries it.
2. It claims one commission that is written to it, and delivers it.
3. With the token, two things are tried that must fail: approving a pull request, and pushing to `repertoire`.
4. `ChBrain` pushes last, the Owner approves, and `ChBrain` merges.

The first two show a seat that takes part by itself. No stream is retired by this.
