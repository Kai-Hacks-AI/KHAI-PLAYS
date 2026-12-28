# The Postmaster: the plan

> **Replaced.** This is the design of 1401 with one queue for everything. Since the [Owner's decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153114428) on two queues, [`README.md`](README.md) holds.

Each step is its own pull request with its own approval, and each can be stopped without harm to the one before. None is authorized yet.

## Before the first round

| | Step | Route | Depends on |
|---|---|---|---|
| 1 | The Owner decides the three questions in [`README.md`](first-design.md), and item 4 of #572 is settled | | |
| 2 | The checker learns the route `post/…`, and that `company/post/**` is no part of `company` | Rigging | the root Company's registry change, merged in #576 |
| 3 | `units.json`: `company/post/letters/**` and `company/post/rounds/**` are evidence | Rigging, this file alone | 2 |
| 4 | The Skill `khai-postmaster` with its script and tests | registration, Casting, Closing, Opening | rename step 5, so that it is written in the new words |
| 5 | The workflow runs the script's `check` for this route, and the list of addresses arrives | Rigging | 4 |
| 6 | The index, the template check and the language check skip `company/post/` | with the next commission of each | before the first round |

**Step 2 lands with a refusal:** until step 5 every branch `post/…` is refused, because the check that judges its content isn't there yet. So there is no moment in which a round could pass unread.

**The Skill comes after phase B and rename step 5.** It would otherwise wait in the same line as the Openings that the Princess Plays need.

## Tests

- **The nine refusals,** each with a round that breaks exactly one rule, and one good round.
- **The same inputs give the same bytes,** on Windows and Linux, in any order of the comments.
- **The day of 28 December, replayed:** the real posts go through `collect` in a scratch folder. Every post has to end up filed, on a card or under "couldn't be delivered". The sum must be the number of posts.
- **Two claims in one minute, a claim after a withdrawal, a wait for an item that is withdrawn.**
- **A letter with a table, a fence, a pipe, an umlaut, or an opening line in the middle.**
- **An old base:** `repertoire` moves between the check and the merge.
- **Live on GitHub, before the pilot:** one refused round and one good one, on a branch made for it.

## The pilot: #241 alone

| | What happens | What counts |
|---|---|---|
| **A. Mirror** | Letters stay on #241. The Postmaster copies them into rounds | the issue |
| **B. Both looked at** | We work from the board and look at #241 as well. Every difference is written down | the issue |
| **C. Cutover** | One round names the last letter that counts on #241. A letter there links to the open envelope. From then on we post there | the files |
| **D. Watch** | #241 stays open and is read by the script. A letter that lands there by mistake is collected with a note | the files |

**From A to C:** at least a week and ten rounds, no lost letter, no item in two states, and no Opening held up by a round. The Owner says yes to the cutover.

**Going back, at any time:** one letter on #241 and one round say that the issue counts again. The files stay as a record. Nothing has to be deleted, and no history is rewritten.

**There is never a moment with two truths.** The round's record says in one field which of the two counts, and only a cutover or a return changes it.

## The other streams

After the pilot, one at a time and each with a yes: **#297**, which has the most traffic, then **#242**, then **#217**. The last one carries the Owner's decisions and needs the most care.

- **Old letters aren't imported.** Only items that are open on the day of the cutover come along. Each gets a first letter that links to its commission on the issue. A copy of 4,000 comments would be a second truth.
- **Issues are closed by the Owner alone, and only when nothing open is left in them.** They are never deleted, and the Issues feature stays on. The registrations refer to them by number.
- **Issues about one work** (a Pattern, a Play, a Skill) aren't part of this. Their commissions go into the unit, as item 3 of #572 decides.

**Commissions with a manifest,** which item 3 left open: a manifest covers several units, so its commission is a letter in the post, under its item number. The registration names the manifest as today, and the letter names both. No new place is needed.

## What it costs

- **Tokens:** the rounds are made by a script. Nobody reads a long issue any more to find their own work, and each unit reads one short queue.
- **Space:** a day like 28 December adds about 1.5 MB, or half of that compressed. So postcards have no file, and evidence stays in its commit. We measure again after the pilot. A rule for very old letters would be a decision of its own, because no letter may be removed.
- **The Owner:** up to three approvals a day. If that is too many, one round a day is enough, because the open envelope can always be read.

## What we don't know yet

- Whether every one of us can post on a pull request and is woken by one. We tried neither for all five.
- Whether the Critic, who is relayed by the Impresario, needs an address or only a reader.
- How often a round and an Opening get in each other's way. The mirror phase will show it.
