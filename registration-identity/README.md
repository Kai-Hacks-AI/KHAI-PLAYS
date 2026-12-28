# Whose commission is it? The registrations after GitHub Issues

*A design note (1599), 28 December 2026. It changes nothing. The Owner decided that [the identity of a registration comes from the records of the Commission Queue in future](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8159985998), that old references stay, and that no schema changes yet.*

**One field changes, and only in new registrations. Instead of the number of an issue it holds the name of a commission.** No registration that exists is touched.

## What the number does today

A registration is a small file. It says that a Rehearsal may work on one unit, and which issue asked for it:

```json
{"rehearsal":"rehearsal/playhouses/grimm","unit":"playhouses/grimm","issue":499}
```

**The registration has a name of its own already:** its file, `playhouses-grimm.json`. It is unique and never used twice. So `issue` doesn't identify the registration. It answers another question: **who wanted this, and what exactly?**

**Our checker never looks the issue up.** It wants a whole number above zero and prints it. Any other number would pass as well.

| On `repertoire` at `8309275` | |
|---|---:|
| registrations | 46 |
| still open | 12 |
| different issues that they name | 41 |

Three of these issues are proposals, not commissions: #432, #435 and #512. #512 stands behind three registrations. So the number says where something was talked about, and that isn't always the place where it was ordered.

## What takes its place

```json
{"rehearsal":"rehearsal/plays/…","unit":"plays/…","item":"grimm/12"}
```

**`item`, not `commission`.** In our checker "commission" already means the registration itself: the branch is called `commission/<name>` and the folder `delivery/commissions/`. The [protocol](../commission-protocol/protocol.md) says "item" for what the Commission Queue holds. Two words for two things.

**The name has two parts: who commissions, and a number.** `company/1599` is the 1599th item of the root, and `grimm/12` the twelfth of the Grimm Playhouse. Each house counts by itself, so two houses never reach for the same number, and nobody has to hand numbers out for all. The numbers we use today go on.

**It names the commission for the work, not for its preparation.** The Grimm Play has passed through many items. The registration names the one that says "write the Grimm Play". The others name that one as the larger commission they come from.

**Several registrations may name the same item.** That happens when a registration is withdrawn and the work begins again under a new name.

## Which way the arrow points

```
registration ──▶ item ──▶ the larger item it comes from ──▶ an old issue, if it began there
```

**Always backwards.** The commission is there first and never learns which registration, Rehearsal or pull request came of it. Whoever wants to know that asks a script, and it searches the registrations for the item. No letter in the Company appears in this chain.

## What our checker would ask

**Of a new registration only:**

1. It has `item`, and no `issue`.
2. The item exists on `repertoire` at that moment.
3. It is neither withdrawn nor closed.

**Later it doesn't ask again.** Closing and withdrawing a registration stay as they are. If a commission is taken back while its Rehearsal is running, somebody withdraws the registration, as today. Otherwise two records could disagree about the same work, and the checker would have to choose.

**A registration that is already there may keep its `issue` for ever.** Closing one adds its mark and leaves the rest as it was. So the rule needs no date and no list of exceptions: it looks at what a pull request adds.

## What happens to the old numbers

- **The 46 registrations stay word for word.** So do the numbers in commits and pull requests.
- **We don't make items for work that is finished.** They would look like records of their time and would be written today.
- **For work that goes on, an item may be written when it is needed.** It says in one line where it comes from: `Before: issue 499`.
- **Issues must stay readable.** If they are switched off in the settings of the repository, nobody can open them any more, and 41 numbers lead nowhere. Closing them does no harm. If the Owner wants to switch them off one day, the wording of these 41 has to be saved first. That would be an item of its own.

## The order

| | Step | Needs |
|---:|---|---|
| 1 | The Commission Queue gets its place, its first records, and a way for them to arrive | a design of its own, and the Owner's yes |
| 2 | A few real commissions run through it | nothing that hangs on registrations |
| 3 | The checker accepts `item` beside `issue` | one Rigging pull request |
| 4 | One registration with an `item` goes the whole way, from its landing to its closing | an ordinary commission |
| 5 | The checker refuses `issue` in new registrations | one small Rigging pull request |

**Step 3 can't come first.** Until the queue has a place, there is nothing that an `item` could point to.

**Step 3 is small.** In `check.mjs` the issue appears in one line that prints it and in one rule with its message. No other script on `repertoire` reads it from a registration. The rules of `item` need tests of their own.

**What it costs each time:** the item has to land before the registration. If items travel together in one box, as we proposed for letters, that is one approval for many of them. If each travels alone, every commission needs one approval more than today.

**The way back:** before step 5, new registrations simply name an issue again. After it, one pull request reverses the rule. No record has to be rewritten in either case.

## What the queue has to promise

This note doesn't say how the Commission Queue looks. The registrations need only four things from it:

1. An item has one name, and that name is never given to another.
2. Its wording never changes. A commission that changes in substance is a new one.
3. It lives on `repertoire`, because the checker reads nothing else.
4. *Withdrawn* and *closed* are records that a script can find.

**The fourth isn't solved for registrations themselves.** There, *spent* and *withdrawn* are still written into the old file. That belongs to the design of the queue, and `item` doesn't have to wait for it.

## For the Owner, when the queue is designed

| | Question | We recommend |
|---|---|---|
| 1 | Does each house count its own items? | yes, `grimm/12` |
| 2 | May new registrations go on naming issues for a while? | yes, until one `item` has gone the whole way |
| 3 | Do Issues stay readable? | yes. Closed, but not switched off |

Nothing has to be decided today.
