# PROPOSAL: let the existing checks run by themselves

**For the Owner's decision. May Tech Table wire the checks we already have into GitHub, first as reports only?** *We recommend yes.* Today people run them by hand on Windows and Linux. A yes covers one Rigging pull request, which comes to you for review. It lets nothing new stop a merge.

**The second step, letting some of them stop a merge, is a separate decision** after ten pull requests with reports.

## What would run

| Check on the pull request | Runs when it touches | What it calls | Our time for it |
|---|---|---|---:|
| **Skill tests** | a Skill with scripts, or the shared language checker | the tests and the type check that each Skill already has: Playwright 124 tests, Dramaturg 25, Flyman 73, language checker 226 | under 20 seconds each |
| **Unit checks** | `patterns`, `plays`, `houses`, `productions` or `performances` | the Playwright's object check, the language check, the Dramaturg's index | 1 to 10 seconds for a Pattern |

**Each script stays where it is and keeps its owner.** The new workflow only calls it. If a Skill changes its check, the workflow needs no change.

We measured this on Linux at `1dc1973`, with Node 24. All tests pass there today, and the cast files of Tongues and Language pass all three unit checks.

## What stops a merge, and what only reports

| | First step | Second step, if you agree later |
|---|---|---|
| Skill tests | report | **stop** at every step of a Skill's route |
| Object check, structure of the language check, index | report | report at a Casting, **stop** at an Opening |
| **Which language a passage seems to be in** | report | **always only a report** |
| Anything about style, voice or quality | not checked | not checked |

**Why a Casting is never stopped by the unit checks:** a Rehearsal may hold unfinished work. An Opening may not.

**Why the language guess never stops anything:** it can be wrong. Today it held up a sound English sentence in the Language Pattern, because Danish came out ahead by 0.004. A person should decide that.

## How it stays safe

- **A pull request can't change its own unit checks.** Those scripts come from the tip of `repertoire`, and the files of the pull request are only read. `delivery.yml` works like this already. It also helps with older Rehearsals: the lens Rehearsals still hold an old index script that would report a false error today.
- **Skill tests have to run the new code,** because that is what they test. So they get no secret and no right to write anything.
- **Both can only read the repository.** They post no comment, and the result stands in the list of checks.
- **A check that couldn't run says so.** It never counts as passed.
- **Fixed versions:** the actions by their full commit, Node 24, and the lock files that each Skill already has, without install scripts.
- **Both always start and say "nothing to check" if no file concerns them.** A check that is skipped by its path would [stay pending and block the merge](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks) once it is required.

## What stays exactly as it is

- `Delivery route` and the policy tests, their files and their rules. The new checks stand beside them.
- The rulesets. In the first step they don't change at all.
- Your approval. A green check never replaces it.
- Checks that need Windows, a login or a person: Windows runs, `gh` commands, the Flyman's live check, and every reading. They stay by hand.
- Commission texts aren't checked. The lens briefs quote German and Danish on purpose.

## What KAAL offers

From Tech Table's [inventory](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/497#issuecomment-8103964523):

- **Use now:** the Skill verifier that we already have, `kaal-guides`, for a third check later. It also needs Python. And KAAL's conventions for workflows, such as fixed names and "unknown" as a result of its own.
- **Nothing to install for the rest.** The package that connected a repository's checks to GitHub is an older line, and its successor isn't published.
- **What we would ask KAAL for,** through #5324: a published way to connect a repository's own checks to GitHub, with the scripts taken from the default branch. If it comes, it replaces our workflow.

## What it costs

- **Money: nothing.** Standard GitHub machines are [free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
- **Work:** one workflow file with its own tests, which belongs to Rigging. It needs care when a Skill gets its first script, when Node changes, or when an action is updated.
- **Attention:** two more lines on each pull request.

## The steps

| | Step | Who | Your decision |
|---:|---|---|---|
| 1 | this proposal | Preview Panel | **now** |
| 2 | one Rigging pull request with the workflow and its tests, reports only | Tech Table. Preview Panel checks it, also with a pull request that should fail | review |
| 3 | ten pull requests with reports. We list every false alarm and everything that was missed | Preview Panel | none |
| 4 | which checks may stop a merge. This changes a ruleset | Tech Table | **a separate yes** |

It stays off the artistic path: no Casting, session or Opening waits for it.

**If you say no,** everything goes on by hand as today.
