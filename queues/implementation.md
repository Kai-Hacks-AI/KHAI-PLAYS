# Building the new queues, and moving into them

*Item 1718, for the Owner's review, through the Impresario. A proposal: nothing is built, moved or switched. It carries out [the approved design](redesign.md) (1710, commit `4ac8ee9d`). Facts are those of `repertoire` at `42a591ba` on 29 December.*

**Four pull requests, one move and two landings, and each needs its own yes.** The Owner can stop after any of them, and what stands then still works. Today only the building of the first two is asked for.

**Content goes first.** We build beside the houses' work and land in the gaps. Every landing on `repertoire` makes an open Opening ask for a fresh Sync and a new approval, so **nothing of this lands between the Closing and the Opening of a house.**

## The steps

| | Step | What it is | What it changes for us | Whose yes |
|---:|---|---|---|---|
| 1 | **The tools** | Rigging pull request | nothing. The code is there and nobody uses it yet | Owner, on the pull request |
| 2 | **The switch** | Rigging pull request | the check, the guides and the board know only the new form | Owner, on the pull request |
| 3 | **The move** | one plain commit on each queue, by the Postmaster | what waits gets its envelope and its new place | **Owner, a yes of its own** |
| 4 | **The first landings** | the letters, then the commissions (#631 with new content) | both queues have arrived for the first time | Owner, on each pull request |
| 5 | **Registrations by identity** | Rigging pull request | a new registration names a commission and no issue | Owner, on the pull request |
| 6 | **The exchange** | pull request with the open registrations and nothing else | the last issue numbers that do any work are gone | Owner, on the pull request |
| 7 | **The issues end** | [in this order](#how-the-issues-end) | | Owner, each stream by itself |

**Steps 2 to 4 belong to one sitting.** From the switch to the move a landing isn't possible, and an old record gets a warning before the push. Reading, writing and claiming go on. If the Owner has an hour for all three, nobody notices the change.

**One thing differs from the approved design:** it had the tools and the switch in one pull request. We propose two, so that the Owner reads the large part, new code, at a moment when it can't disturb anything. The second is then short.

## 1. The tools

Branch `rigging/queue-tools`. All of it is TypeScript, each file with its test written first, without any package.

| File | What it does |
|---|---|
| `delivery/queue/envelope.ts` | reads and writes the lines at the top |
| `delivery/queue/letters.ts` | the letters, what they answer, who still waits for whom |
| `delivery/queue/commissions.ts` | which step may follow which, who may say it, and where a commission stands |
| `delivery/queue/board.ts` | the board, always the same for the same commits |
| `delivery/post.ts`, `delivery/items.ts` | the commands for the seats. They make every identity, time and file name |
| `.github/workflows/delivery.yml` | hands the check the folder `delivery/queue` along with `check.mjs`, both from the tip of `repertoire` |
| `.github/workflows/delivery-policy.yml` | also runs the `.test.ts` files |

**Two of Tech Table's safeguards are in here:**

- **Names.** Folders and files have small letters from a to z, digits and hyphens only. Two that differ in nothing but capitals are refused, and so are names that Windows reserves, such as `con` or `aux`. A file made on one machine opens on all.
- **One way to write an envelope.** The program reads exactly what it writes: fixed order of the fields, fixed quotation marks, line ends as LF. Anything else is refused with a sentence that says what to change, and nothing is guessed or quietly repaired.

**The workflow file is the delicate part.** A pull request into a Rehearsal runs the workflow of that Rehearsal, and an old one doesn't hand over the new folder. So the check asks for the folder only on the ways into `repertoire`, where the workflow is always the current one. We tried this loading in Node 24: a check that doesn't need the folder runs without it. The reviewers' tool `verify-verdict.mjs` compares the workflow files, so a Rehearsal needs a Sync before that tool can confirm it again. It needs that Sync before its Opening anyway.

**Checked before it is raised:** all tests on Linux and Windows; every line of the table of steps in the design, allowed and refused; two claims at once; the board twice from the same commits; and all letters and commissions that wait on that day, converted on a copy.

## 2. The switch

Branch `rigging/queue-switch`.

- `delivery/check.mjs` lets only the new form through and compares identities over letters, records and commissions together.
- `delivery/post.mjs`, `delivery/items.mjs` and their tests go.
- `delivery/post.md` and `delivery/items.md` describe the new form, in fewer words, because the program writes the envelope.
- The route for moving something that has arrived comes in: the same identities with the same bytes, and nothing else in that pull request.
- **The page with the board,** `.github/workflows/board.yml`: on request, and after each push to a queue. It may read and nothing more, holds no secret and stores nothing.
- **`formerly`** is allowed only as long as `repertoire` holds no letter, or no commission. Each old name may occur once. After the first landing the field is refused, without anybody having to remember to switch it off.
- `delivery/rulesets/opening.json` allows merge commits only, see below.

**The third safeguard needs the Owner's hand.** The old wording of what was moved lives on only in the history of the queue. A squash would drop that history. Our check can't prevent it, because it runs before the merge. GitHub can: in the ruleset `opening`, *Allowed merge methods* gets **Merge** alone. Squash and rebase are allowed today, and nobody has used them on `repertoire` since 24 December. **The Owner changes this setting after step 2 and before step 4.** `node delivery/rulesets.mjs` then says whether GitHub and our file agree.

No other ruleset changes. No token, no right and no secret is added.

## 3. The move

**This is the one step that touches what others wrote, so it has its own yes.**

- The Postmaster runs a small program once. It isn't delivered to `repertoire`. It stays on our branch, and the Owner's yes names its SHA-256.
- **The yes is for the program and its rule, and not for a list,** because the queues grow every day. The program converts what is there at that moment. The seven commissions of this morning are eleven by now, with 31 records and 12 letters.
- **One plain commit on each queue.** Each text stays as it is, byte for byte, below its new envelope. The commit message lists old and new place. No force push, and the old commits stay.
- **Where each commission goes** is its scope, by the table in the design. The program proposes, and the Impresario, who wrote them, confirms the names before the run. No program guesses a scope.
- **The same commit writes one commission for each issue behind an open registration,** with `formerly: issue 499`. There are 13 open registrations and 12 issues, because both of the Andersen house stand on #500.
- Before the push the program compares all texts and all references with the old ones. If one differs, it stops and writes nothing.

**One question comes up here:** #363, the BASS evaluations of the Playwright, still has an open registration. If nobody wants them any more, its registration is better withdrawn before the move.

**If somebody pushes the old form a minute later,** the Postmaster converts that one too, as long as nothing has landed.

**The way back:** a plain commit that restores the old files, and step 2 taken back by a pull request. After the first landing we only go forward. Every file then says for itself what it is.

## 4. The first landings

1. **The letters,** `queue/communication` into `repertoire`.
2. **The commissions,** `queue/commission` into `repertoire`, after it has taken in the new tip. This is #631 with new content.

Both as merge commits. **Accepting a landing accepts no work in it.** It says that the records are complete and in order.

**From here nothing that arrived is edited or removed.** Further landings come when something needs them, as now.

## 5. Registrations by identity

Branch `rigging/registrations`. The check reads `commission` where it read `issue`:

| A registration | What the check asks |
|---|---|
| **new** | its commission has arrived, is neither closed nor withdrawn, and is for the same unit. `issue` is refused |
| **open, with an issue number** | stays as it is until the exchange, not one byte changed |
| **finished or withdrawn** | keeps its number for ever. It is history |

**The exchange is allowed in one form only:** the number goes, the identity takes its place, and the commission with that identity says `formerly: issue` with the same number. Nothing else in the file changes. When no open registration has a number any more, this rule has nothing left to match.

The line that the check prints for each delivery names the commission. The guides send nobody to an issue any more.

**This can't travel together with step 6,** because GitHub judges each pull request by the check that is already on `repertoire`.

## 6. The exchange

Branch `rigging/registrations-exchange`: all open registrations at once, and nothing else. **It waits until no house is between its Closing and its Opening.** Each Rehearsal takes it in with its next Sync.

## How the issues end

**Each one ends when its work has a new place. No date is set.**

| | What | When | Who closes |
|---:|---|---|---|
| 1 | issues whose work is done | now already. It needs none of these steps | the Impresario proposes the list, the Owner agrees once |
| 2 | the issues behind the open registrations | after step 6. The last comment names the commission | the Impresario |
| 3 | open proposals | after step 4. What is still wanted becomes a commission or a letter, and the rest ends with one sentence | the Impresario proposes, the Owner decides |
| 4 | the stream of Scene Shop, #583 | after step 4 and one commission taken, delivered and accepted in the new form | the Owner |
| 5 | Tech Table, #585, then Preview Panel, #584 | the same, and the list of open work was equal in both places that day | the Owner, each by itself |
| 6 | the Owner's stream, #581 | the Intendant pushes its own letters, and the Owner finds everything that waits on the board | the Owner |

**Issues stay switched on in the settings,** closed and locked, so that old links and the numbers in finished registrations still lead somewhere. **From step 4 on nobody opens a new one,** and the guides say so. That ends the time with two systems for new work, and the streams follow one by one.

## What we leave alone

- **#639,** the trigger for Scene Shop, reads today's form. If the Owner takes it up again, it comes after step 4 and uses the tools of step 1.
- **The merge queue** isn't needed for any step. Its held patch changes the same workflow file and is renewed after step 1, if it is wanted.
- Artistic files, authorizations, records of sessions.

## Who does what

| | |
|---|---|
| **Preview Panel** | builds steps 1, 2, 5 and 6 and the program of step 3 as patches |
| **Tech Table** | checks each on Linux and Windows, and the program of step 3 on a copy of the queues |
| **The Impresario** | raises them and merges after the Owner's approval, and confirms the names for step 3 |
| **The Postmaster,** ChBrain for now | makes the move and brings the landings |
| **The Owner** | approves each pull request, says yes to the move, changes the one setting |

## Words for a yes

**Now,** for the building alone:

> Owner yes to building steps 1 and 2 of queues/implementation.md as tested patches, and the program for step 3 with a trial on a copy. The pull requests, the move, the ruleset and the landings each come separately.

**Later,** for the move, with the value filled in:

> Owner yes to moving both queues with the program SHA-256 …, by one plain commit on each queue. Landings separate.
