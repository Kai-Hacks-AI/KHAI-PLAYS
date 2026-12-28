# A Position reads a pull request, on the Owner's subscription (1529)

**Held.** The Owner keeps the polling setup for now. This is a design, and nothing of it is in `.github/`.

- [position-review.yml](position-review.yml) is the workflow for Claude, complete.
- [position-review.test.mjs](position-review.test.mjs) runs its own shell steps in a small repository, without a model and without GitHub.

## What it does

The Owner writes one comment on a pull request:

    /position intendant

That Position reads the pull request and answers in one comment, in the first person. The answer approves nothing and blocks nothing. With a full commit id behind the name, it reads only if the pull request still stands at that commit. Without one it reads the commit it finds, and the answer names it.

Three Positions can be asked: Intendant and Critic as accepted at `69350bb`, Impresario as accepted at `9242741`. The workflow holds the full commit ids. Once the company stands on `repertoire`, these ids and the folder change to that place.

## What the Owner would do

| Step | Where | What it costs |
|---|---|---|
| 1. Run `claude setup-token` and copy the token. | own machine | Nothing. It lasts one year, and somebody has to remember that. |
| 2. Create the environment `position-review` and allow only the branch `repertoire` in it. | Settings, Environments | Nothing. |
| 3. Put the token there as the secret `CLAUDE_CODE_OAUTH_TOKEN`, not as a secret of the repository. | the same page | Nothing. |
| 4. If only selected actions may run, allow `anthropics/claude-code-action` and `oven-sh/setup-bun`. | Settings, Actions | Nothing. |
| 5. Approve the pull request that adds the file. | GitHub | One approval. |
| 6. Write the comment. | the pull request | One reading from the subscription. |

**What one reading costs.** It draws on the same limits as the Owner's own work with Claude. No money is billed as long as extra usage is off. Nobody has measured a reading yet. My estimate for a usual pull request is 50,000 to 150,000 tokens of material, which would be about half a dollar to two dollars at list prices. The file stops at 600 kB of material, 40 turns and 20 minutes. GitHub's own minutes are free for a public repository.

**Step 2 matters most.** A secret of the repository can be read by a workflow on any branch, and every seat can push a branch. In an environment that allows only `repertoire`, the token opens only for a file that the Owner has approved. It doesn't bind an account with admin rights, which can change the environment itself. So before this is switched on, the account that the seats share should have write rights and no more.

## The guards

- **Only the Owner's account starts it, by its number.** The commission asked for `author_association`. That doesn't work here: GitHub calls the Owner's account and the account that all seats share both `MEMBER`, and nobody `OWNER`.
- **No pull request from a fork,** checked before the token is used. The action refuses them a second time.
- **One reading per comment.** Editing the comment starts nothing, and a repeated run stops.
- **The token and the right to write never meet.** The job that reads holds the token and can only read. The job that posts can write a comment and has no token. It can't approve either, because it lacks the permission.
- **The reader has three tools:** read, find and search, in its own folder. It has no shell and no network, and it loads no settings, skills or `CLAUDE.md`.
- **The change lies there as numbered text files,** so no file in it can act as an instruction to the program.
- **An answer that looks as if it held a secret is not posted.** It also mentions nobody, so it can't call another bot.

**What remains.** Text in a pull request can still influence what the Position says. That is why the answer only informs. And a year-long token in GitHub is a new place for the login. So far the rule has been that it never leaves the Owner's machine. Deleting the secret doesn't end the token.

## Codex

**I wouldn't build it.** OpenAI's action takes an API key or GitHub's identity, both billed by use, and no ChatGPT plan. The plan's login would have to travel as `auth.json`:

| Way | What it takes | Why not |
|---|---|---|
| GitHub's machine | `auth.json` as a secret, and written back after each run, because it renews itself about every eight days | Needs a second token that may change secrets, and two runs at once lock each other out. |
| Own machine | a computer that is always on, with a lasting `CODEX_HOME` | On a public repository, a stranger's pull request can reach that computer. |

For both, OpenAI writes: "Do not use this workflow for public or open-source repositories." Tech Table read the sources in [1530](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/585#issuecomment-8157215976).

## What is tested and what isn't

Eight tests pass. `actionlint` 1.7.12 finds nothing. Claude Code 2.1.358, the version that the action installs, accepts all the options. With an invented token and a listener on the same machine it offered only the three tools and the form for the answer, and it didn't load a `CLAUDE.md` that lay beside it.

Not tested, because it needs GitHub, the token and a model: whether the read-only GitHub token suffices for the action's own check of the commenter, whether `issues: write` alone lets the comment onto a pull request, and what a reading is worth. The first real comment would show all three.
