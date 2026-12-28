# How an authorized session runs while the Owner is away

*Item 1672, part of [the runner's design](README.md). For the Owner's decision. Nothing is built, no secret exists, and no session is started by this page.*

**Your yes stays the gate, and your hands aren't needed any more.** You approve the authorization, from wherever you are. The Impresario merges it and starts the run. The session takes place on a fresh machine at GitHub that exists only for that hour. The login lies there in a safe that no seat can open.

**We recommend this for every session with Claude Code.** Codex can't go the same way, and [below](#codex) stands what that means.

## The ways, compared

**The first question for each: could the seat that starts the session get at your login?**

| | Who starts it | Where the login lives | Could the starting seat get it? | Needs your machine? |
|---|---|---|---|---|
| **(a) On your machine,** started by a seat under your Windows account | the Impresario | Windows Credential Manager | **Yes.** It wouldn't see it in passing. But Windows opens that store to every program that runs under your account, and leaves no trace of it | it has to be on |
| **(a2) On your machine, with a Windows account of its own** for the stage | a task of that account, which looks for accepted authorizations | the store of that account | not without administrator rights, and Windows asks for those | it has to be on |
| **(b) A GitHub runner on your machine** | GitHub | on your machine | **Worse than (a).** GitHub [warns](https://docs.github.com/en/actions/reference/security/secure-use) that such runners "should almost never be used for public repositories", because strangers can get their code onto them | it has to be on |
| **(b2) A fresh machine at GitHub** | any seat, after the merge | a secret in a GitHub *environment* that serves only `repertoire` | **no,** once ChBrain is no administrator any more, see [below](#what-has-to-be-true-first) | no |

**So (a) doesn't meet your condition.** A promise not to look is no wall. **(b2) meets it and needs nothing from your computer.** It is also the only one where the tests run in the same place as the session.

## One session, from your yes to the text

| | What happens | Who |
|---:|---|---|
| **1** | You approve the pull request with the authorization | **you** |
| **2** | It is merged, and one command starts the run. It names the authorization and nothing else | the Impresario |
| **3** | **The gate.** The program looks at GitHub itself: is the authorization accepted, by your approval of exactly this state? Is it unchanged and not superseded? Has it been used already? | GitHub, no login there |
| **4** | **The session.** Room, stand-in check, the real run, and the checks of the form, which go back to the author up to three times by themselves | GitHub, **the only step with the login** |
| **5** | **The way home.** Texts and record go onto a workshop branch, and you get them for review as today. The Critic's letter is posted to you word for word | GitHub, no login there |

**It doesn't matter who starts it.** The command holds no authority. Started without your yes, with an old one or a second time, it stops at step 3. That is why a seat may do it.

**The three steps are kept apart on purpose.** The step that has the login can't write to the repository. The steps that can write never see the login.

**Later the merge can start the run by itself.** GitHub has blocked the trigger for that, `pull_request_target`, [in public repositories since 2 December](https://github.blog/changelog/2026-11-02-pull_request_target-blocked-by-default-december-2) unless one allows it for a named file. So we begin with the one command, and nobody loses anything by it.

## What the starting seat sees

**The same as everybody:** the public page of the run. There stand the authorization, model, version, times, hashes and how it ended.

- **Not the login.** GitHub gives it to one step of one run and shows it nowhere, not even to an administrator. The program hands it to Claude Code and searches everything it keeps for it.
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
3. **Settle the two accounts,** as below.

**After that, never again,** until the login runs out in a year. The machines at GitHub cost nothing for a public repository.

## What has to be true first

**A safe is only as good as the keys to the house. Two things aren't right for it today:**

| | Today | What we recommend |
|---|---|---|
| **ChBrain is an administrator** of the repository. We saw it in the rights that GitHub reports | An administrator can open the environment to another branch and let a program there read the login. It would leave traces, and it would be possible | ChBrain gets the role *Write*. It can still push, raise and merge. Settings are then yours alone, such as the rulesets of the queues |
| **`kaihacksai` gives your approvals, and letters of seats come from it too** | The program can prove that this account approved. It can't prove that it was you. **That holds for every approval today, not only for this** | A seat that has to write under this account gets an access of its own that can write in issues and nothing more. Then it can't approve a pull request |

**We don't know** which accesses exist on your machine and what they may do. You can see that under *Settings, Developer settings* of each account.

## Codex

**The login of Codex can't lie at GitHub.** OpenAI [says itself](https://learn.chatgpt.com/docs/auth/ci-cd-auth.md) that a subscription login isn't meant for public repositories. It also renews itself during a run, so it would have to be written back each time. Your rule against keys billed by use excludes the other way.

**What needs Codex today** is one of the two Danish readers, `gpt-6.2-astra`. Three ways:

| | | |
|---:|---|---|
| **1** | **You type the one line yourself,** once for each Danish reading | our advice for the first house. It is one evening and a few minutes |
| **2** | the stage gets a Windows account of its own, (a2) | worth it when Codex sessions become frequent. Then your machine has to be on |
| **3** | the Danish is read without Codex | we advise against it. The two readers were tested as a pair, because one marks too much and the other overlooks too much |

## It shows first that it holds

**Before your real login goes anywhere, we try it with an invented one and a stand-in for the model:**

| | The trial | It has to |
|---:|---|---|
| **1** | an authorization that you approved for the trial | run through, and bring a text of the stand-in home |
| **2** | one without your approval, one changed after it, one already used, one superseded | stop at the gate, each by itself |
| **3** | **a seat tries to steal the invented login,** with a program on a branch of its own | get nothing. GitHub refuses that branch the environment |
| **4** | the session tries to read outside its room, to use a tool, to run too long | be stopped |

**Tech Table does the third,** because we shouldn't test our own lock. Only when all four hold do you put in the real login.

## What it changes in the design

- **Reading with Claude Code runs at GitHub from the beginning.** The frame, the adapters and the list of rules stay.
- **The Windows Credential Manager and its extra package aren't needed.** Claude Code's login lies at GitHub, and Codex keeps its own. So that question to you falls away.
- **`khai session … check` still runs on any machine,** without a login.
- **No PowerShell, no Bash of our own.** Each step of the workflow starts one TypeScript program.

## What we ask

| | Question | We recommend |
|---:|---|---|
| **1** | May authorized Claude Code sessions run at GitHub on a fresh machine, with your login in a protected environment, after the trial has held? | yes |
| **2** | Does ChBrain become *Write* instead of administrator, and do seats lose the right to approve as `kaihacksai`? | yes. Without it, the first answer is worth less |
| **3** | Do you start the Danish readings with Codex yourself, until there are more of them? | yes |

**Not tried yet:** everything at GitHub, above all the refused branch and the signed result. We read the pages of GitHub, Anthropic and OpenAI that are linked here.
