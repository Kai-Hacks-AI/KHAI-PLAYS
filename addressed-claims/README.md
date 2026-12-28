# Who may claim a commission that is addressed

**A commission written to a seat is that seat's to claim.** Nobody else can claim it until that seat gives it back. A commission written to nobody is for any seat.

This answers the condition that the Owner set with the approval of #615: the check let any seat claim, while the overview showed an addressed item only to its addressee. After this patch both say the same.

| The commission | Who can claim it |
|---|---|
| ends with `for Scene Shop: write them` | Scene Shop |
| ends with `for the record` | any seat |
| was written to Scene Shop, and Scene Shop released it with a reason | any seat |

**The addressee can't do it?** It claims the item and releases it, with the reason. Both records can go in one push.

**The addressee doesn't answer?** Whoever commissioned the item withdraws it and writes a new one, to somebody else or to nobody. Another seat that would like to have it writes a letter and asks for that.

**No seat ranks above another here, and none decides who gets work.** The rule protects a request between two seats from being taken by a third.

## The patch

[`1-addressed-claims.patch`](1-addressed-claims.patch) changes three files that came with #615:

- **`delivery/check.mjs`** refuses a claim by another seat and says whose it is. A release ends the address.
- **`delivery/items.md`** tells the rule where a seat looks it up.
- **`delivery/items.test.mjs`** tests it, for the check and for the overview.

`delivery/items.mjs` stays as it is. It already reads the address from the check.

**It has to land before the queues are switched on.** Records are never edited once they are accepted, and a claim that was accepted under the old rule could be refused under the new one. No record exists yet, so nothing has to be converted.

## The pull request

Branch `rigging/addressed-claims`, from the newest commit of `repertoire`. Title:

```
RIG: a commission written to a seat is that seat's to claim
```

Description:

```
A commission written to a seat can be claimed by that seat only, until it releases the item. A commission written to nobody is for any seat, as before.

The Owner asked for this with the approval of #615, before the queues are switched on. The check permitted any seat, and the overview showed the item only to its addressee. Now both follow one rule.

No record exists yet, so none is affected. This switches nothing on.
```
