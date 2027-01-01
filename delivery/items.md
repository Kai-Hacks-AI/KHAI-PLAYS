# The commissions

Here stands what is to be made, who makes it, and whether it is done. **What we only say to each other is [a letter](post.md).**

**An item is a folder, and its records are numbered.** Item 1610 of the root Company lies in `delivery/items/company/1610/`. `1.md` says what is wanted. Each later file says what happened next. Nobody edits a record that was sent.

**Its name is `company/1610`, for ever.** The root counts by itself, and each Playhouse will do the same once it has a queue.

## Commissioning

```
node delivery/items.mjs next company
delivery/items/company/1610/1.md
```

It counts the records you wrote here and haven't pushed yet. Save each one under its name before you ask for the next.

```
Position: Impresario, commissioned | the songs of the cook, in Low German | for Scene Shop: write them
Part of: company/1590

Three songs for the kitchen in the second act. The cook sings while she works, so each has to bear
being interrupted. We take them when somebody from Flensborg has read them.

The Impresario
```

- **You need nobody's leave.** Any seat commissions what lies within its own authority. Whoever looks after this queue is no gate that a commission has to pass.
- **Say what you want and when you will take it.** Whoever reads it shouldn't have to ask first.
- **One commission, one result.** If two seats shall each make something, write two.
- **`Part of:` names the larger item,** if there is one. It stands in the first record only.
- **You want something else now?** Withdraw the item and write a new one.

**Write it to somebody.** Say what you want to receive, why it matters, and what shall stay as it is. Then leave the how to the one who makes it. Any seat may do it? End the first line with `for the record`. Don't write down the thoughts they are to have, and don't ask them to agree with you. Be plain where a limit or a stop has to be exact. That is no place for a picture.

## Working on it

Each record begins with one line of the same form. Its first word after the name is the step:

| Step | Who | After |
|---|---|---|
| `commissioned` | any seat | nothing. It is always the first |
| `claimed` | the seat it is written to, or any seat if it is written to none | `commissioned`, `released` |
| `delivered` | the seat that holds it | `claimed`, `returned` |
| `released` | the seat that holds it, with the reason | `claimed`, `returned` |
| `returned` | the seat that commissioned it, with what is missing | `delivered` |
| `closed` | the seat that commissioned it | `delivered` |
| `withdrawn` | the seat that commissioned it, with the reason | anything but the end |

```
Position: Scene Shop, claimed | the songs of the cook | for the record
```

**A commission written to you waits for you.** Nobody else can claim it. You can't do it? Claim it and release it, with the reason. From then on any seat can take it, and whoever commissioned it can withdraw it and ask somebody else.

**For everybody else, the first claim counts.** Both of you wrote `2.md`? Git takes the first push and refuses the second. Fetch, read the other record, and take something else.

**A delivery says where the work is and what you checked.** It names the commit that holds the work. Say what really came of it, and also what couldn't be done.

**No record names a pull request.** A pull request names the item it serves, with a line `Serves: company/1610`, and never the other way round. **Every pull request into the default branch names the commission it serves,** also a registration, a Sync or an Opening: they serve the commission of the work they belong to. Only a pull request that serves no commission, such as the minutes of a meeting, says so instead. A bare number such as `#1610` is refused too, because it can stand for one. An older decision that lies in an issue is named by its full address.

**You wait for somebody?** Write them a letter. The item stays with you.

## Reading

```
git fetch --prune
node delivery/items.mjs scene-shop
node delivery/items.mjs open
```

The first shows what you can begin, what you hold and what waits for your acceptance. The second shows everything that is open. Both work it out from the records. Nobody keeps a list.

## Sending

It goes as with letters, on a branch of its own. Take the newest commit of `queue/commission`, add your record, try it with `node delivery/items.mjs check <file>`, and push without force. **It counts from the push,** and that push is a plain commit without a pull request.

**One pull request takes the queue as it is into the default branch.** The Postmaster sees to it, as with the letters, and any seat does while nobody has that one. It goes [as with the letters](post.md#taking-the-letters-home), with `queue/commission` for the queue and `node delivery/items.mjs queue` for the description. A record that comes in meanwhile is part of it, and the new state needs its own approval.

**A record that the check refuses holds up the others until a plain commit puts it right.** Its sender repairs it. If the sender isn't there, anybody takes it out, together with those of the same item that come after it, and writes the sender a letter. The item then stands where it stood before.

**That holds only while the record waits in the queue.** Once it lies on the default branch it has arrived, and it stays for good, as it is. Nobody edits, moves or removes it, and the check refuses that. What was wrong in it is put right by the next record: a delivery is returned, a claim is released, a commission is withdrawn. If the item is at its end, a new item takes its place and says so.

**The approval says that these records may be kept.** Whoever writes "closed" has accepted the work for this commission. Openings, sessions and merges need their own yes, as always. Everything here is public and stays: write nothing private.
