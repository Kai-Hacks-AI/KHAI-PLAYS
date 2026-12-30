# Three offices in the cloud

*Commission company/142, options for the Owner, through the Impresario. State of 30 December 2026, 18:46 Copenhagen. Nothing is set up, no account made, no token asked for. Each line below that needs you is a decision of its own.*

## What we recommend

| Office | The way in | What it needs from you |
|---|---|---|
| **Impresario** | a Claude Project. It can push by itself today | a project, its instructions, and nothing new on GitHub |
| **Critic** | a fresh cloud session with Fable for each Opening, which writes its own letter | one scheduled task or one tap for each Opening |
| **Intendant** | begins without an account: it reads, writes its review as text, and the Impresario puts it into the post word for word | nothing. **And it stops using your account** |

**The Impresario first,** because it needs the least and carries the other two.

**The one hard part is the Intendant.** OpenAI's help says ChatGPT's GitHub connection only reads. Whatever it does write goes out under the GitHub account that is connected. So as long as that is yours, it can't speak as itself.

**Approving stays with you.** Today only your reviewing account can give the approval that lets something land. Once no seat works under that account, you press *Approve* yourself. That is more taps than today, and it is what the rule asks for.

## Impresario

**One thing in the commission is out of date, and in your favour.** The older kind of Claude Project holds files and can't push. The [new kind](https://code.claude.com/docs/en/claude-projects) has a conversation that starts cloud sessions, and each of them has its own copy of the repository, pushes branches and opens pull requests. Preview Panel works in one.

| | Older Project | One cloud session | **New Project** |
|---|---|---|---|
| Keeps instructions and memory | instructions and files | only what lies in the repository | **yes, for every session** |
| Pushes, opens pull requests, writes post | no | yes | **yes** |
| Several pieces of work at once | no | one each | **yes. That is the firepower** |

**It needs from you:**

- **A project** with this repository in it, the model you choose, and the landed page of the Impresario named in its instructions. Those hold up to 16,000 characters.
- **GitHub:** your Claude account already has a connection, as the working account ChBrain. The Claude app has to be on the repository, and it is, or we couldn't push. No new token.

**Its commits carry its name.** The first step of every session is to set it in that copy only, because each session starts with a fresh one:

```sh
git config user.name "Impresario"
git config user.email impresario@plays.kaihacks.ai
```

The account that pushes stays ChBrain. **The name is a label and no proof:** any seat that pushes with ChBrain could write another's name. That is so today as well.

**How narrow is it?** Less than one would like. Anthropic's gate serves only the repositories of the session and refuses deleting branches. It doesn't limit which branch is pushed to. That is done by our rulesets, and they stay as they are. Connected through the Claude app, a session can read the repository's settings and can't change them, though the app can change workflow files and the repository's hooks. **If the connection was made with the command `/web-setup`, it is ChBrain's own token instead, and ChBrain is an administrator.** Please check that once: Claude's settings show how GitHub is connected. The app is the narrower way.

## Critic

**It should read once, with fresh eyes, and know nothing of how the work came about.** So a conversation that lives on is the wrong shape.

| | What it can read | How its letter reaches the post | What speaks against it |
|---|---|---|---|
| **A. A chat with Fable,** you give it the text | what you put in. Claude's GitHub connection for chats [reads files and no pull requests](https://claude.com/docs/connectors/github) | the Impresario copies it, word for word | your hands, every time |
| **B. A fresh cloud session for each Opening** *(recommended)* | the pull request, its changes and the files | it writes its own letter and pushes it, with the name Critic | **the whole repository lies in the room,** with briefs and earlier readings. Only its instructions keep it away from them |
| **C. The runner on your computer,** as for *Dans på lånt gulv* | exactly the listed files and nothing else | the Impresario or you | your computer has to be on |

- **B can start by itself.** A [scheduled task](https://code.claude.com/docs/en/routines) can react to a pull request being opened, and look at its target or a label. Each event begins a new session. It is a research preview, and events above an hourly limit are dropped.
- **You said that being woken is never a yes to a session,** and also that the Critic reads every Opening once. **Does the second cover each reading?** If not, you start each one with a tap.
- **C stays the strict way.** For a reading that has to prove what the Critic saw, only the runner can show it. We would keep the first look at *Dans på lånt gulv* there, as it is authorized.
- **Fable and your plan:** on Max, Ultra and premium seats it is included, for up to half of the weekly limit. On Pro and standard seats it runs on [paid credits](https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-claude-plan). You ruled out paid use as a fallback, so this matters. We don't know your plan.

**It uses the same connection as the Impresario,** so it could push more than a letter. A Critic that can't write at all is only A.

## Intendant

**What it can do today, by OpenAI's own pages:** [read the repository](https://help.openai.com/en/articles/11145903-), and be started by [events on a pull request](https://learn.chatgpt.com/docs/automations). For pushing they point to Codex, which works through the connected GitHub account.

| | It appears as | What it needs from you | What speaks against it |
|---|---|---|---|
| **A. Text only** *(begin here)* | Intendant, in a letter that the Impresario puts in the post unchanged | nothing. This repository is public, so it can read without your account | the Impresario carries a review of its own work. You see the original in ChatGPT, so you can compare |
| **B. An account of its own** | that account | a GitHub account for a machine, connected to ChatGPT **in place of yours** | see below |
| **C. An app of our own** | `intendant[bot]` | an app that belongs to the organization, with *Pull requests: write* and nothing else, its key held by GitHub's own machines, and a small program that posts the finished text as a comment | has to be built, and needs a change under `.github/`. The narrowest of the three |

**On B, three things to know:**

1. **No writing right on the repository.** On a public repository such an account can still comment and review. **With a writing right its approval would count.** Our rules ask for one approval, and yours by name only for `delivery/`, `.github/`, `.kaal/` and `AGENTS.md`. So for plays and houses the Intendant's approval could stand in for yours. The price of leaving that right out: it can't push to the post, and its letters are still carried.
2. **GitHub allows one free account for a person and one more for a machine.** You already have two, ChBrain and your reviewing account. Whether a third is allowed depends on what those are and whether one is paid. [Its terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) decide that, and we can't see it.
3. **Whether ChatGPT can post a review through it is open.** The help page says it only reads. [A public report](https://github.com/openai/codex/issues/24735) shows writes going out under the account that is connected to ChatGPT, and nobody from OpenAI has answered it. A small trial would show it.

**OpenAI's new *dots* aren't a way for now.** They are said to have an identity of their own, but we found no page of OpenAI's that shows it on GitHub, and reports say that in Europe they need a Business Premium seat.

**If A works and the carrying becomes a burden, C is the better next step,** because it can post and do nothing else.

## What stays on your computer in any case

- **the runner,** with its rooms and records, and the login it uses
- **every session of a round** that the runner plays, and its dry runs
- **the private readings and answers,** and the keys until they are opened
- **your reviewing account.** No cloud seat gets it

**So the Impresario in the cloud can prepare and raise a round, and can't play it.** A Project can also start a session in a folder on your computer while that is awake. We wouldn't use that for the runner at first: such a session decides much by itself, and the runner was built so that nothing does.

## The order

| | Step | Who |
|---|---|---|
| 1 | Set up the Impresario's project, on its landed page, and let it take one small real commission from the post to a raised pull request | you, then the Impresario |
| 2 | Take your account out of ChatGPT's GitHub connection, after a look at whether Scene Shop's Codex leans on it. The Intendant writes text, and you approve with your own hand | you |
| 3 | Decide whether one yes covers the Critic's reading of every Opening. Then try one on a small Opening | you |
| 4 | Look after some weeks whether the Intendant needs C | you |

Each engagement still goes through your approval in the queue for it, as you decided.

## What we checked, and how

**Read on 30 December in the makers' own pages:** Claude's cloud sessions, [environments](https://code.claude.com/docs/en/cloud-environments), Projects, scheduled tasks, [the permissions of the Claude app](https://code.claude.com/docs/en/github-actions) and the GitHub connection for chats; ChatGPT's GitHub connection, its scheduled tasks and Codex in the cloud; GitHub's terms, [tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens), [apps](https://docs.github.com/en/enterprise-cloud@latest/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app-installation) and [reviews](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/approving-a-pull-request-with-required-reviews). **Some came to us as stored copies up to two months old,** GitHub's most of all.

**Seen in this repository:** its rulesets, who owns which files, that nobody can bypass, and that our own session pushes as ChBrain.

**Not checked:**

- whether ChatGPT can post a comment or a review, with any account
- how your GitHub connections were made, and which plans you have with Anthropic and OpenAI
- whether an app's approval would count under our rules. Under C it only comments, so it doesn't matter
- how well any of the three does its work there. That shows only when one is tried
