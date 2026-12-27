# House becomes Playhouse, the first three steps (1125)

**Held until the Owner says yes to the plan on [#550](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/550).** Every patch applies on `repertoire` at `aceb503`, in this order, one PR each.

| Step | Patch | Branch | Route |
|---|---|---|---|
| 1 | `1-withdraw-grimm.patch` | `commission/houses-grimm` | Withdrawal |
| 1 | `1-withdraw-andersen.patch` | `commission/houses-andersen` | Withdrawal |
| 2 | `2-checker.patch` | `rigging/<topic>` | Rigging |
| 3 | `3-registry.patch`, `units.json` alone | `rigging/<topic>` | Rigging |

Step 3 is refused before step 2 has landed. After step 3 a registry with `houses` is refused, so the rename can't be undone by a simple revert of step 3.

## After Tech Table's check (1140) and with Scene Shop's wording (1105)

- **Step 2 is tighter:** a registry that names `playhouses` without the evidence pattern `playhouses/*/commissions/*/authorizations/**` is refused. So a faulty step 3 can't land, and it can't be turned back.
- **Step 3 before step 1** would pass. Nothing is lost by it, but the order stays as listed.
- **Step 5, the five Skills,** takes the sentences of [1105](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/550#issuecomment-8133348775). "Playhouse" is the institution. An audience, a theatre building, a family home and a historical title keep their word.
- **The name stays the same in every language:** *Grimm Playhouse* and *Andersen Playhouse* in English, German and Danish.
- **Not touched before their tests:** the cast `patterns/andersen/play.md`. Its one line changes afterwards, in the same Casting as its `owner` line.
- **Step 7 is ready (1153):** `7-meeting.patch`, on `e6afee2`, the tip of `rehearsal/plays/meeting-1845`. It joins the new name with the Owner's decisions on #553, in Scene Shop's wording of [1150](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/242#issuecomment-8133500080). One Casting, after both Playhouses are registered. The title stays open.
