# The register's first step

*Commission company/85. Built and tested, raised nowhere. It is step 2 of [the way there](README.md#the-way-there-step-by-step), "the register's program and its route". Its landing is the Owner's decision, and today's lines are another one.*

**The commit is [`42f7d859`](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/commit/42f7d85997067ab90df058e687296bed909ff59d),** on the state of 29 December, 23:30 Copenhagen. It takes the place of `c5942d4f`. It adds a program, its tests, a guide and one way in. No letter and no commission is judged by it, and no line of the register exists yet.

## What it stands on

**The post's new tools and the meetings are on `repertoire` now,** in the order that the Postmaster asked for, and the register sits beside both. One small thing is still on its way: the template check has to let the files of a meeting pass (`rigging/meeting-templates`, `cc510a58`). Our commit lies on top of that one, because both add a line in the same place. **Once it has landed, the register can be raised as it is.**

**New against `c5942d4f`:** the template check would have refused every line of the register, as it refused the first meeting. It lets them pass now, with a test. Another test keeps the meetings and the register apart: neither travels with the other.

**The new post doesn't have to be in use for it.** The design puts that first, and for the later steps it stays so. This step only needs the tools.

## What it does

| | |
|---|---|
| `node delivery/company.ts` | the table: who acts for which address, in which of the four forms, for what, with which grants, and what to look at |
| `… write <address> <step>` | makes the next line and fills in identities, hashes, commits and the grants that go on. What couldn't arrive isn't written |
| `… check <file>` | says whether a line can arrive |
| the way `register/<name>` | takes new lines and nothing else into `repertoire`. No other way brings, changes or removes one |

**The Owner sees in a pull request what is decided:** one small file with a sentence, and the grants that go on by name.

## What it showed

- **All eleven steps can be told apart and refused** by the rules of the design. Every rule in the table has a test, written before the program.
- **The form needs no label.** The program works it out from the pages and the lines, in all four forms.
- **It ran on a copy of today's repository,** with invented lines for five addresses. A handover that forgets a grant is refused, and the table shows a page that has changed since.
- **A seat can't retire yet.** The program has to list what is open, and 460 letters and records still have the old form. It says so and refuses.

## Where the design left room

We chose, and each choice is one line to change:

| | We did |
|---|---|
| **Does a casting end the assignment that is open?** The design asks for a younger assignment and says that grants of the old one end | yes. Both lines can come in one pull request |
| **When is a grant of the address withdrawn, if a handover doesn't name it?** The design says in the same pull request | in a line before the handover. So the order of the lines alone shows it, also years later |
| **Which version of a Position's page does an assignment name?** | today's. A casting may name an older one, as the design says |
| **Can a second casting follow the first?** | yes, if it names the one that it replaces |
| **What stops private things?** | addresses for mail, accounts, addresses of sessions and keys are refused by their form. A name in plain words isn't noticed, so people still have to look |

## What meets it on the way

**The switch of the post** will change the delivery check and the delivery's README in the same places. Nothing contradicts. Whoever lands second puts both side by side.

**The Postmaster's one wish** is that a line is judged by what it says and not by the branch it came on. The program works that way: `check <file>` knows no branch, and the way in only makes sure that lines travel alone.

## The second step

**Today's lines, and today's grants with them** (step 3 of the design). Each seat confirms its own by letter: which agent acts, what for, and which grants it believes it has, with the place where the Owner said so. We would draft them with the program as one pull request, and the Owner's approval decides who holds what.

**After it the check can begin to report** (step 4): it names letters and records without a fitting assignment and lets them through. That one needs two more lines in the envelope of the post and the post in its new form. So it goes to the Postmaster first.

## Checked

**All 841 tests of the delivery: 840 passed and none failed. One is for Windows only and was skipped.** 26 of them are new. The delivery check takes the commit as Rigging, and the types hold. The whole run was on the commit before its last small change. After that change we ran again only the three test files that it touches or that belong to it.

On Linux with Node 24. **Windows isn't checked,** and neither is the way in on GitHub itself: the tests run the delivery check as the workflow lays it out, on small repositories.

*Words for a yes: "Owner yes to landing the register's program and its way in, as in commit 42f7d859. No line, no grant and no check of letters comes with it."*
