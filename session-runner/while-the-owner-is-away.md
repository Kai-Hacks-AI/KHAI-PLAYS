# One of the ways: a session on a fresh machine at GitHub

*Item 1672, part of [the runner's design](README.md). **Kept as an alternative.** [The Owner decided](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167723473) that the local way stays first and that no rights are changed merely to make one way fit. [The comparison of all ways](options.md) counts, and this page only says how this one would work. Nothing is built and no secret exists.*

**Your yes stays the gate, and your hands aren't needed any more.** You approve the authorization, from wherever you are. The Impresario merges it and starts the run. The session takes place on a fresh machine at GitHub that exists only for that hour. The login lies there in a safe. [How far its lock holds](#how-far-the-lock-holds) stands below.

**It would serve Claude Code only.** [Below](#codex) stands why Codex can't go this way.

## One session, from your yes to the text

| | What happens | Who |
|---:|---|---|
| **1** | You approve the pull request with the authorization | **you** |
| **2** | It is merged, and one command starts the run. It names the authorization and nothing else | the Impresario |
| **3** | **The gate.** The program looks at GitHub itself: is the authorization accepted, by your approval of exactly this state? Is it unchanged and not superseded? Has it been used already? | GitHub, no login there |
| **4** | **The session.** Room, stand-in check, the real run, and the checks of the form, which go back to the author up to three times by themselves | GitHub, **the only step with the login** |
| **5** | **The way home.** Texts and record go onto a workshop branch, and you get them for review as today. The Critic's letter is posted to you word for word | GitHub, no login there |

**It doesn't matter who starts it.** The command holds no authority. Started without your yes, with an old one or a second time, it stops at step 3. That is why a seat may do it.

**The three steps are three separate jobs,** and not steps of one, because steps of one job share a machine: `gate` may only read, `session` has the login and may only read, `publish` may write and has no login. Every action in the workflow is pinned by its full commit, and nothing is installed that runs a script of its own except the pinned Claude Code.

**They are kept apart on purpose.** The step that has the login can't write to the repository. The steps that can write never see the login.

**Later the merge can start the run by itself.** GitHub has blocked the trigger for that, `pull_request_target`, [in public repositories since 2 December](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2) unless one allows it for a named file. So we begin with the one command, and nobody loses anything by it.

## What the starting seat sees

**The same as everybody:** the public page of the run. There stand the authorization, model, version, times, hashes and how it ended.

- **Not the login.** GitHub gives it to one step of one run and shows it nowhere. The program hands it to Claude Code and searches everything it keeps for it.
- **Not what was said in the session.** Logs and files of a public repository can be read by anyone. So the program prints none of it and keeps none of it. **The words are gone when the machine is gone.** You left that open to yourself, and here it is the clean way. If you want to have them, they can be encrypted so that only you can open them. That would be one more thing to look after, and we advise against it at first.

## What proves that the run was the authorized one

1. **The program takes everything from the authorization** and nothing from the command: model, effort, version, tools, minutes, files, message. It compares what ran with it, as today.
2. **The page of the run stands at GitHub** and names the exact commit of the program. No seat can write in it.
3. **GitHub signs the result.** Its [attestations](https://docs.github.com/en/actions/concepts/security/artifact-attestations) say for each file by its hash that it came out of this run. Tech Table checks that with one command, and doesn't have to believe us.
4. **The record** stands beside the authorization for good.

## What stops it

| | |
|---|---|
| **You, at once** | cancel the run, or delete the secret. Without it no session can start |
| **You, for good** | revoke the login at Anthropic |
| **The time** | the limit of the authorization, and a hard one of GitHub above it |
| **A second start** | the first step makes the branch for the result. If it is there already, there is no second run. A repeated run is refused as well |
| **A failure** | it is written down, and nobody starts the reserve by himself. That needs a named start and the reason in public, before anyone has seen a text |
| **Any broken rule** | wrong model, version or tool, a changed file: everything on [the list of today](README.md#for-tech-table-what-must-not-be-lost) |

## What you do once

1. **Make the login:** `claude setup-token` in your own window. [Anthropic offers it](https://code.claude.com/docs/en/authentication#generate-a-long-lived-token) for exactly this. It uses your subscription and holds for a year.
2. **Put it into GitHub yourself,** in the browser: *Settings, Environments, New environment* `stage`. Only the branch `repertoire`, no bypass for administrators, then the secret `CLAUDE_CODE_OAUTH_TOKEN`.

**After that, never again,** until the login runs out in a year. The machines at GitHub cost nothing for a public repository.

## How far the lock holds

**A safe is only as good as the keys to the house.** Two things limit it, and we don't propose to change either:

- **ChBrain and `kaihacksai` are both administrators.** An administrator can open the environment to another branch and let a program there read the login. So the lock holds against accidents, against strangers and against every other branch, and not against these two accounts. It would leave traces.
- **`kaihacksai` gives the approvals, and letters of seats come from it too.** The program can prove that this account approved, and not who did it. That holds for every approval today.

**If the login must be out of reach of the seats,** the [Windows account for the stage](options.md#the-places) does that without touching any rights.

## Codex

**The login of Codex can't lie at GitHub.** OpenAI [says itself](https://learn.chatgpt.com/docs/auth/ci-cd-auth.md) that a subscription login isn't meant for public repositories. It also renews itself during a run, so it would have to be written back each time. Your rule against keys billed by use excludes the other way.

## It shows first that it holds

**Before your real login goes anywhere, we try it with an invented one and a stand-in for the model:**

| | The trial | It has to |
|---:|---|---|
| **1** | an authorization that you approved for the trial | run through, and bring a text of the stand-in home |
| **2** | one without your approval, one changed after it, one already used, one superseded | stop at the gate, each by itself |
| **3** | **a seat tries to steal the invented login,** with a program on a branch of its own | get nothing. GitHub refuses that branch the environment |
| **4** | the session tries to read outside its room, to use a tool, to run too long | be stopped |

**Tech Table does the third,** because we shouldn't test our own lock. Only when all four hold do you put in the real login.

**Not tried yet:** everything at GitHub, above all the refused branch and the signed result. We read the pages of GitHub, Anthropic and OpenAI that are linked here.
