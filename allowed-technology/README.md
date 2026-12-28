# Allowed technology: the Flyman's list and its check

*Item 1667. [Approved in principle by the Owner](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8167642942) on 28 December, with programs, configuration and artistic material told apart. Held: the check by Tech Table, the pull request and making it required are steps of their own. It lands as one Rigging pull request, after [the queues](../queues/README.md) and [the check for a finished house](../check-playhouse/README.md).*

**From the day this lands, a new program that isn't TypeScript doesn't get in unnoticed.** Today nothing would stop one. The patch is [`1-allowed-technology.patch`](1-allowed-technology.patch), and it is itself TypeScript with its tests written first.

## 1. Where the list lives

**We propose a delivery rule: `delivery/technology.json`.** The Flyman decides what goes on it, and a pull request that changes it needs your approval like every rule of the delivery.

| | The list as a delivery rule | The list in the Flyman's Skill |
|---|---|---|
| **Who can be stopped by it** | every pull request, whoever raises it | whoever happens to read the Skill |
| **What a change costs** | one small pull request | a whole Opening of OPERA |
| **Where the Flyman's judgement stands** | as a named decision on the list | in the Skill itself |

**The Skill gets one sentence that points to the list,** the next time OPERA is worked on anyway. The judgement stays with the Flyman, and the machine only keeps what was decided.

**What the list says at first:**

- **TypeScript on Node, with the test first.** Everything else is refused.
- **Another language needs a decision of the Flyman,** one file at a time. It names the file, the language, where it was decided, why TypeScript doesn't do, which tools come with it, and until when it stays.
- **No decision stands on it yet.**

## 2. What it judges, and what it refuses

**It tells four kinds of file apart, and only programs have to be TypeScript.** The list names what belongs to each, and every run says how many of each it saw.

| Kind | What it is | What the check wants |
|---|---|---|
| **Program** | it runs, wherever it lies | TypeScript |
| **Configuration** | it says what is set, and when something runs: workflows, `.json`, `CODEOWNERS` | that no program hides in it |
| **Artistic material** | whatever lies in the Company, the Playhouses, Patterns, Plays and their Productions, and doesn't run | nothing. It never judges a text, its language or its form |
| **Text** | all other words, the Skills too | nothing. It may show a command |

**What runs is a program even in the folder of a Play,** and a Play that only speaks of a script stays a Play. Both are tested.


| Somebody brings | What happens |
|---|---|
| a new `.ps1`, `.py` or `.sh`, in any folder | refused |
| the same without an ending, or with another one | refused, by its first line or its right to run |
| new JavaScript | refused |
| a new workflow with a script inside | refused. The workflow is configuration, and its step may start one program |
| a file of an unknown kind outside the artistic folders | refused, until the Flyman adds its ending to the list |
| a change to a program that is here already | passes |
| a program in the record of a finished run, under `playmaking/opera/evaluation/` or in a unit's `rehearsals/` | passes and is named. We keep such records and don't use them |

**No pull request can allow something for itself.** The check reads the list on `repertoire`, so a decision has to land before the program it allows.

**What is here already is named, one by one, with its way out.** There are 24 such programs, and none of them is PowerShell or Python: 23 in JavaScript, and the small hook that Git starts before a push. A test compares the list with the repository, so it can only get shorter. **Every `.ps1`, `.py` and `.sh` of the last weeks lies only on our working branch** and has never reached `repertoire`.

**At first it only reports.** A red check is visible on the pull request, and the merge isn't blocked. Making it required is a change in the ruleset and your act. We'd do it once it has judged a few real pull requests.

## 3. What becomes of today's `.mjs` checks

**We recommend: into TypeScript, one file at a time, whenever a file is worked on anyway.** There are 11 programs with about 5,400 lines and 12 test files with about 7,000.

| | Stay JavaScript | All at once | **One at a time** |
|---|---|---|---|
| **Cost now** | none | a pull request of over 12,000 lines that nobody can really review, while the houses wait | none |
| **Cost later** | two languages for good, and a wrong type shows only when it runs | none | a little more with each change, and two languages for some months |
| **Risk** | none new | every gate changes on the same day | one gate at a time, and its old test tells whether it still does the same |

**The rule for each move:** the test stays as it is and passes before and after. Only then may the test move too.

**`delivery/check.mjs` goes last.** Every pull request depends on it, and the workflow takes this one file out of `repertoire` and runs it alone. So it can't simply load a second file. When its turn comes, the workflow changes with it, in a pull request of its own.

**One patch that is ready would be refused by the new check:** the merge queue brings a new test, `delivery/merge-queue.test.mjs` (step 14). We write it again in TypeScript before that step is raised. The packing-list script of #580 is JavaScript as well and needs the same, or a named decision.

## What it can't do

**It doesn't see commands inside a text,** such as a line of PowerShell in a guide, nor a command under `scripts` in a `package.json`, nor shell lines in a workflow that is here already. Three of today's workflows have some. People read those. And it can't tell whether a test was really written first.

## How it lands

> Rigging: the list of allowed technology and its check (#581)
>
> Position: Impresario, allowed technology raised | new programs are TypeScript, and another language needs a decision of the Flyman | for the Owner: approve
>
> **A new program in another language is now refused in the open.** The check reports and blocks nothing yet. What is here already stands on the list by name, with its way out.
>
> **Undoing it:** revert this pull request.
>
> `<packing list>`

**It brings a file under `.github/workflows/`,** so it is pushed the way you chose for the merge queue (route B, by the Impresario). It asks for no secret and has only the right to read.

| File | Blob |
|---|---|
| `.github/workflows/delivery-policy.yml` | `17d399a85d3a827936f717b90023a93c4f53e8cf` |
| `.github/workflows/technology.yml` | `0edd23fed2269bffe9d73f8d6fca411e1309be1d` |
| `delivery/README.md` | `e61df549039406704069a2630cac9ab7175c3884` |
| `delivery/technology.json` | `b7bc9db3850245336264e11cb93c147cf171e3d4` |
| `delivery/technology.md` | `2c3e89b7ee505984fac9db84f2ef3ebcb2a308d5` |
| `delivery/technology.test.ts` | `099b740b1600f8e8ffa581d3eb6d069f59e525cf` |
| `delivery/technology.ts` | `fc3cfb08dd080ad7913e34ac6bc8d83a68fb05ea` |
| `delivery/workflow.test.mjs` | `bc6db089ab99db9be9c21523788192485e5f71fe` |

## What is still open

**Making it required,** once it has judged a few real pull requests. That is a change in the ruleset and the Owner's act.
