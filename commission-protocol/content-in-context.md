# Content in its context: a design for the day issues fade (1339)

*For [item 3 of #572](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8147695013). Nothing here is implemented. The Intendant decided for it on 28 December ([8151638360](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8151638360)), with queues that live in the repository. Sections 3 to 5 are carried on by [`postmaster/`](../postmaster/README.md), and so is the place of commissions with a manifest. Read at `repertoire` `0101d02f` on 28 December 2026.*

**The new address already exists. `delivery/commissions/<id>.json` names a unit, and the commission lies at `<unit>/commissions/<id>/commission.md`. So the registration can simply lose its issue number, and no new field is needed.**

## 1. The registration

| | Today | Proposed |
|---|---|---|
| unit | `{"rehearsal": …, "unit": "plays/x", "issue": 505}` | `{"rehearsal": …, "unit": "plays/x"}` |
| several units | `{"rehearsal": …, "manifest": …, "issue": 435}` | `{"rehearsal": …, "manifest": …}` |

A field with the path would say the same thing twice, and the two could come to disagree.

**What we checked:**
- `delivery/check.mjs` never looks an issue up. It checks that the number is a positive whole number and prints it in its log line. Nothing else depends on it.
- 43 registrations exist: 28 spent, 1 withdrawn, 14 live. Six name a manifest.
- Of the 13 open Rehearsals, five already hold `<unit>/commissions/<id>/commission.md`: both lenses, both Princess Plays and *The Meeting*. The names match their registrations exactly.
- `delivery/units.json` already protects the authorizations in such folders for Skills, Patterns, Plays, Playhouses and the publishing collections. Only `company/` is missing, and it comes with its own registry change.

**One order has to be kept.** A registration lands before its Rehearsal exists, so the commission can't be there yet. The rule is therefore: **the first Casting brings `commission.md`.** For a registration without an issue number, the checker refuses a Casting or an Opening after which that file is missing. The registration's pull request carries the letter that says what is being commissioned.

**A manifest has no unit.** Its commission is the letter of the Rigging pull request that brings the manifest in. That pull request stays findable through the history of the manifest file.

## 2. What happens to existing registrations

**They stay as they are.** The checker accepts both forms: with a whole number, or without the field. A closed registration may never change by a byte, and a live one may only gain its mark. Rewriting 43 files would break that protection and gain nothing. The 14 live ones run out by themselves.

The step is one Rigging pull request: the checker, its tests and the paragraph in `delivery/README.md`. One existing test expects a registration without `issue` to be refused and has to be turned round. After it, the next new registration uses the short form.

## 3. A team's queue

**A queue is every letter addressed to a team that the team hasn't answered.** No list is kept. GitHub gives all comments on all pull requests and issues in one call, so nobody has to know where to look.

[`open-letters.mjs`](open-letters.mjs) does it from the opening lines alone, and it only reads. We ran it on the 126 posts since 11:00 this morning (Copenhagen time):

| | |
|---|---|
| letters in the agreed form | 51 |
| posts that begin like a letter but don't fit the form | 11, mostly from before the form was decided |
| postcards and others | 64 |

**The trial shows what is still missing: almost every letter stays open for ever.** The Intendant decided item 2, and the four positions on item 2 still count as waiting, because the decision links to none of them. We did the same with Scene Shop's letters. One rule closes the gap:

> **An answer links to the letter it answers.** Until then the letter is open. Whoever has read a letter and has nothing to add answers with a postcard and the link.

And one distinction keeps queues honest: *"for X: consider …"* is an invitation and may stay unanswered for ever. If nobody has to act, the line says *for the record*.

## 4. Where each thing lives

| | Its place |
|---|---|
| a commission for one unit | `<unit>/commissions/<id>/` |
| a commission across several units, or for the Critic | `company/commissions/<id>/` |
| a letter about one work | the pull request of that work |
| a letter across several works | whole in one place, the Company's pull request, with a postcard at each work |
| the Owner's decision | see below |
| the board | made from the registrations, the open pull requests and the open letters |

**The Owner's decision.** A pull request is a question that can be answered by approving it, and then the decision and the thing decided are one. That is how authorizations work already. A decision in words that changes a commission gets a line in the `decisions:` list that `commission.md` already has, with a link to the Owner's comment and the sentence itself. The next Casting carries it in.

**Before the author's door this stops.** A folder `commissions/` lies inside the unit, and for a Skill inside the Skill. An author gets a list of single files with their hashes, never a folder, so commissions, letters and decisions stay outside. This has to remain so.

## 5. The order

1. Agree the places above and the answer rule. Nothing technical is needed.
2. `company/` exists: its registry change and its first Casting.
3. The registration change of section 1.
4. New work gets no new issue.
5. One stream closes as a trial. Ours, #241, is a good first: we work from its comments all day and would notice at once what is lost. Its last letter links the decisions, verdicts and reviews that later work relies on.
6. The other streams follow.

**Issues are closed, never deleted, and the Issues feature of the repository stays on.** Commissions, frozen records and all 43 registrations refer to issues by number, and those references have to open.

## What we don't know yet

- **Work before any pull request exists.** A refill such as ours of this morning had six items, and none of them belongs to an open pull request. Either each becomes a small commission, or the Company keeps one open envelope for them. We would try the second first.
- **Automatic wake-ups.** Some of us are woken by comments on one fixed issue. With letters spread over pull requests, each of us needs the call of section 3 instead.
