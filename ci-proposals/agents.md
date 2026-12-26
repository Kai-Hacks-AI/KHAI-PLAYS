# PROPOSAL: agents that work through GitHub on a subscription

**For the Owner's decision. A yes sets nothing up and starts no session.** There are two different things here, and we recommend them in this order:

1. **A review that the provider runs itself,** asked for with a comment such as `@codex review`. *We recommend one trial.* It needs no password in our repository and no workflow of ours.
2. **An agent that runs in GitHub Actions.** *We recommend not yet.* It is possible with Claude, in the closed design below. But it puts a login for a subscription into a public repository's settings, and the trial may show that we don't need it.

**Two questions for you:**

- **Whose subscription may it use?** The rule says that no seat may ever use or switch to your account. Every way below uses the subscription of the person who connects it. *We recommend that you connect it yourself, and that you alone start each review during the trial.* Then no seat touches your account. The other way is a separate account that belongs to the project.
- **May we prepare one trial of `@codex review` on one Casting?** It would count as one model session and gets its own authorization.

## Which providers fit

From Tech Table's [research](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/498#issuecomment-8104005789) of today. "Yes" means that it runs on a subscription and that metered use can be ruled out.

| | Review by the provider | In GitHub Actions | On a machine of our own |
|---|---|---|---|
| **Codex** | **yes,** within the ChatGPT plan. Extra credits have to stay at 0 | no, API only | no. OpenAI rules it out for public repositories |
| **GitHub Copilot** | **yes,** if there is a paid plan. A budget of 0 dollars stops extra cost | possible, not looked at closely | the same |
| **Claude** | no. It is billed by use, apart from the plan | **yes,** with a token from `claude setup-token` | possible, but a public repository shouldn't run on a private machine |
| **Antigravity** | none exists | no, API only | no |
| **Gemini Code Assist** | free up to a limit, then billed. It needs a billing account | none | none |

## 1. The trial with a review by the provider

- **What for:** a second, independent look at one Casting, with one narrow question. For example, whether the files match the approved commission and whether any reference leads nowhere. It isn't asked about style.
- **What it can't do:** approve, merge or replace your review. Its findings are comments, and we check each one before anybody acts on it.
- **Before the start:** you look at the rights that the app asks for when it is connected. If it wants to write workflows, or more than the review needs, we stop. Automatic reviews stay off, so nothing runs without a comment.
- **What we want to find out:** what it finds that our own checks miss, how many false alarms there are, and how much of the plan it uses. **Its documentation doesn't say who may start a review and whose plan then pays.** We have to know that before a second one.
- **An agent reads what is in the pull request.** Text in there could try to steer it. So its answer is information and never an instruction.

## 2. The closed design for GitHub Actions

If you want it later, these are the conditions. Each one is there because something could go wrong without it.

| Your condition | How it is met |
|---|---|
| **Explicit authorization for every session** | the login lies in a [protected environment](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) that needs your approval for each run. Until you approve, the job can't read it. Bypassing is switched off for administrators too |
| **It refuses without one** | the first step looks on `repertoire` for the authorization. It names the pull request, its exact commit, the model, the question and "one session". If something is missing, different or already used, the run ends before the model is called |
| **No metered use** | no API key exists in the repository, the organization or the environment. The run stops if it finds one, or a switch to another provider. **Usage credits are off** in the account. Without that last point the other three aren't enough |
| **The login stays secret** | only the one job that calls the model gets it. That job can't write to the repository. The answer is searched for the login before it is kept |
| **Isolation** | the agent may only read and search. It has no command line, no web, no connectors and no memory. The files of the pull request are given to it as material, so its own instructions and settings don't count |
| **It can't change our protections** | a second job, without the login, posts the answer as one comment. Neither job may write files, workflows or approvals |
| **No workflow rights** | we don't install the Claude app for GitHub, because it asks for the right to write workflows. The job starts the pinned Claude Code program directly, with a lock file, as for BASS |
| **Only from our side** | it is started by hand from `repertoire`. A pull request or a comment can't start it, and forks can't either |

**What remains:** the token is valid for a year, and deleting it in GitHub doesn't end it. It has to be withdrawn in the account. The logs of a public repository are public. And if the plan reaches its limit, the run stops in the middle.

## What KAAL offers

Nothing that runs an agent or handles a subscription, according to Tech Table. Two of its ideas are in the design: the rules come from the default branch and never from the pull request, and every action is fixed to a commit. If KAAL later has a way to authorize a run, we would use that and drop ours.

## What it is for, and what not

**First use:** checking a Casting against its commission. **Never:** writing, performing or judging artistic work, the formal tests and their blind readings, and anything that would approve or merge. Those stay on their own routes. No Casting or Opening waits for this.

## The steps

| | Step | Your decision |
|---:|---|---|
| 1 | this proposal | **now:** the two questions above |
| 2 | we write the question for the trial and name the Casting | an authorization for one review |
| 3 | you connect the app, look at its rights and start the review | you can stop here |
| 4 | we report what it found, what was wrong and what it used | whether it goes on |
| 5 | only then: whether GitHub Actions is still worth building | **a separate yes** |

**If you say no,** the teams go on reviewing as today.
