# Where a session can run, and what each way needs

*Items 1655 and 1672, after [the Owner's direction](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167723473) of 29 December. A comparison for the Owner's decision. Nothing is built, no login is moved, and no route below replaces the one we have.*

**The local way stays first. The best addition to it is a Windows account of its own on the same computer.** With it, an approved session runs while the Owner is away, for all three programs, at no cost, and nobody's rights at GitHub change. The other ways can be added later, one by one, because nothing in the runner is tied to a place.

**No house has to wait for any of this.** The sessions of today keep the way they have.

## Five things that are kept apart

| | The question | The choices |
|---|---|---|
| **Program** | who performs | Claude Code, Codex, Antigravity. One small adapter each |
| **Place** | on which machine | this computer, a machine of its own, GitHub, the clouds of the makers |
| **Start** | what sets it going | the Owner's hand, a seat, a look at GitHub every few minutes, an event at GitHub |
| **Subscription** | whose login pays | the Owner's own ones |
| **Yes** | who allowed it | **always the Owner's approval of the authorization,** in every combination |

**A start is never a yes.** Whatever sets a session going, the runner looks for the accepted authorization itself, and stops without it. So each of the first four can change, and the last stays.

## The places

| | **A. This computer, as today** | **B. This computer, with an account for the stage** | **C. A small machine of its own** | **D. A fresh machine at GitHub** | **E. The makers' own clouds** |
|---|---|---|---|---|---|
| **In one line** | the Owner starts it | a second Windows account looks for approved authorizations and runs them | the same as B, on a computer that is always on | exists for one session and is gone | Claude Code or Codex on the web |
| **The Owner has to be there** | yes, for one line | **no** | **no** | **no** | **no** |
| **Set up once** | the programs and one login each | A, and one Windows account with a task that looks every few minutes. Needs administrator rights once | a machine, its updates, B's account and task | a protected environment, the login in it, a workflow, four trials | an environment, a connection to the repository |
| **Infrastructure** | none new | none new. The computer has to be on | one server or a small computer | none of ours | none of ours |
| **Can a starting seat reach the login?** | **yes, if it runs under the same Windows account.** So here the Owner starts | **no,** unless it runs with administrator rights | **no,** if no seat has access to the machine | **no, but** see *rights* | no. Anthropic and OpenAI keep it |
| **Rights that would have to change** | none | none | none. It only needs an access to write a branch | **ChBrain is an administrator and could open the environment.** The lock holds against accidents and other branches, and not against that account. We don't propose to change it | none. Runs act under the Owner's own GitHub identity |
| **To build** | small: the frame and the adapters | small, on top of A: the task and the gate | small, on top of B: Linux instead of Windows has to be proven | medium: three separate jobs, the gate, a signed result, the trials | medium, and the rules of a session can't be kept, see below |
| **To look after** | renew logins | the same | updates, access, backups | renew one login a year | little |
| **Cost once** | none | none | a server: none. A small computer: its price | none | none |
| **Cost each month** | the subscriptions we have | the same | a server from [5.49 euros](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/) without VAT | none: [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | none extra |
| **What we know** | **proven:** the five writing sessions of 28 December ran this way | read, not tried | read, not tried | read, not tried. [The design](while-the-owner-is-away.md) is checked by Tech Table | read, not tried |

**The model costs the same everywhere.** A session uses up the limits of the subscription, wherever it runs. No way here is billed by use, and the runner refuses a key that is. The extra credits that both makers sell stay switched off, because otherwise a run could go on for money.

**Not a way at all: a GitHub runner of our own on this computer.** GitHub [warns](https://docs.github.com/en/actions/reference/security/secure-use) against it for public repositories, since strangers could get their code onto it. B and C go and look for themselves instead, and nobody can send them anything.

**Why E is for work and not for a session of an author or a reader.** The makers' clouds are made for coding with a whole repository at hand. Claude Code [runs there](https://code.claude.com/docs/en/routines) with the repository cloned, its instructions loaded and a shell open. We found no way there to fix the exact version or to take every tool away. An author would find our other texts beside them. **For the seats that look for work every hour it is right,** and that stays as it is.

## The programs

**Assumed, as the Owner asked: each subscription can be used in each place.** This is what the makers say, and it has to be proven for each combination before a real login goes there.

| | **Claude Code** | **Codex** | **Antigravity** |
|---|---|---|---|
| **Runs without a window** | yes, `claude -p` | yes, `codex exec` | yes, [`agy -p`](https://antigravity.google/docs/cli/headless) |
| **On the subscription** | [yes](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan), as of 30 October | [yes](https://learn.chatgpt.com/codex/auth) | it signs in with the Google account. **Whether a program may start it for us isn't clear:** people asked in Google's forum, and [the answers there contradict each other](https://discuss.ai.google.dev/t/can-a-local-ai-coordinator-launch-the-official-antigravity-cli-with-subscription-sign-in/186246) |
| **Where the login lies** | a file in its own folder, or [a token for a year](https://code.claude.com/docs/en/authentication#generate-a-long-lived-token) | a file or the store of the system | the store of the system, so one for each Windows account |
| **A, B** | proven in A | with a stand-in on Linux. A reading for a house is still to come | not tried |
| **C** | should work | should work. OpenAI asks for trusted private machines | should work, with a store for logins on Linux |
| **D** | [offered by Anthropic](https://code.claude.com/docs/en/authentication#generate-a-long-lived-token) for such uses | **no.** OpenAI: ["Do not use this workflow for public or open-source repositories."](https://learn.chatgpt.com/docs/auth/ci-cd-auth) Tokens made for it exist [only for Business and Enterprise](https://learn.chatgpt.com/docs/enterprise/access-tokens.md) | nothing found, so no |
| **Can every tool be taken away?** | yes | its shell, yes. A few helpers stay, and a reading that uses one doesn't count | not found. Tools that need a yes are refused without one, and the run goes on |

**So B is the only addition that can serve all three programs without new costs.** D serves Claude Code alone.

## The starts

| | Reaches | Needs | Good for |
|---|---|---|---|
| **By hand** | A | the Owner, for one line | today, and every first time |
| **A seat gives the word** | A only if the Owner accepts that the seat could reach the login. B, C and D safely | nothing new. The word carries no authority | a session that is wanted now |
| **The stage looks for itself,** every few minutes | B, C | a task on that machine. Reading a public repository needs no login | approved, and nobody has to think of it. **It asks GitHub, not a model,** so it costs nothing |
| **The hourly look of the seats in the cloud,** as today | finds work and tells the others. It can also give the word for D | nothing new | everything but the sessions themselves. It uses a little of the subscription each time |
| **An event at GitHub** | D directly. E, through its own trigger | a workflow. `pull_request_target` is [blocked in public repositories](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2) unless one allows it | later, if ever |

## What no place can solve

**The runner proves that `kaihacksai` approved. It can't prove who sat at the keyboard,** because letters of seats come from this account as well. That is so in all five places, and for every approval we have today. Nothing here asks to change it.

## What we recommend

1. **Build the runner for A.** First reading with Claude Code and with Codex, then writing. Each adapter knows nothing of the place or the start.
2. **Add B when the Owner wants sessions to run without them.** It is the same runner under another account. Before a real login goes there, Tech Table tries to steal an invented one from the normal account.
3. **Keep C, D and E as drawings.** C, if this computer is off too often. D, if Claude Code alone is enough and it should run without any machine of ours. E stays with the hourly work.
4. **Antigravity gets its adapter when a session needs it,** and after Google's answer.

| | Question | We recommend |
|---:|---|---|
| **1** | May we build the runner for this computer, with the place and the start kept apart from it? | yes |
| **2** | Shall B be prepared next, so that approved sessions run while you are away? | yes. It needs a few minutes of yours, once, to make the Windows account |

---

**How sure is this?** Read on 28 and 29 December, linked where it is said. Tried: A, with real sessions for Claude Code by the Impresario, and with a stand-in on Linux by us. The price of the server is the one in force since 15 June 2026. **Not tried:** B, C, D, E, and Antigravity in any place.
