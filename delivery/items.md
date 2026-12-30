# The commissions

Here stands what is to be made, who makes it, and whether it is done. **What we only say to each other is [a letter](post.md).**

**A commission is a folder, and its records are numbered.** It lies under the thing it is about: `delivery/items/playhouses/grimm/casting-regie/`. `1.md` says what is wanted, and each later file says what happened next. Nobody edits a record that was sent.

**Its folder is for people, and its identity is what counts.** The program makes the identity, and it stays the same if the folder ever gets a better name.

## Commissioning

Write what you want into a file, and let the program do the rest:

```
node delivery/items.ts commission --from impresario --to scene-shop --scope playhouses/grimm \
  --subject "the songs of the cook, in Low German" --name songs-of-the-cook --text words.md
```

It makes the envelope, tries the record, and prints where it lies.

- **You need nobody's leave.** Any seat commissions what lies within its own authority. Whoever looks after this queue is no gate that a commission has to pass.
- **Say what you want and when you will take it.** Whoever reads it shouldn't have to ask first.
- **One commission, one result.** If two seats shall each make something, write two.
- **The scope** is a unit of [the registry](units.json), such as `company` or `plays/andersen-play`, or `delivery` for the way things reach the default branch.
- **`--part-of` names the larger commission,** if there is one.
- **You want something else now?** Withdraw it and write a new one with `--replaces`.

**Write it to somebody.** Say what you want to receive, why it matters, and what shall stay as it is. Then leave the how to the one who makes it. Any seat may do it? Leave `--to` out. Don't write down the thoughts they are to have, and don't ask them to agree with you. Be plain where a limit or a stop has to be exact. That is no place for a picture.

## Working on it

```
node delivery/items.ts claimed playhouses/grimm/songs-of-the-cook --from scene-shop --text words.md
```

| Step | Who | When it is | Then it is |
|---|---|---|---|
| `commissioned` | any seat | new | Commissioned |
| `claimed` | the seat it is written to, or any seat if it is written to none | Commissioned | Claimed |
| `released` | the seat that holds it, with the reason | Claimed | Commissioned, for any seat |
| `created` | the seat that holds it | Claimed | Created |
| `reviewed` | any seat, also several | Created | Created |
| `reworked` | the seat that holds it, with what it did about the reviews | Created | Created |
| `returned` | the seat that commissioned it, with what is missing | Created | Claimed |
| `noted` | the seat that commissioned it, or the seat that holds it | Commissioned, Claimed, Created | unchanged |
| `closed` | the seat that commissioned it. The work is accepted for this commission | Created | Closed |
| `withdrawn` | the seat that commissioned it or the Owner, with the reason | anything but the end | Withdrawn |

**A commission written to you waits for you.** Nobody else can claim it. You can't do it? Claim it and release it, with the reason. From then on any seat can take it.

**For everybody else, the first claim counts.** Both of you wrote `2.md`? Git takes the first push and refuses the second. Fetch, read the other record, and take something else.

**Say which creation you looked at.** Each `created` and each `reworked` is a creation with an identity of its own. A review, a return, a closing and a rework name it with `--creation`, and the check refuses one that has been replaced since. So nobody accepts something they haven't seen. A `reworked` names the reviews it takes up with `--answers`.

**A creation says where the work is and what you checked.** `--revision` names the commit that holds it. Say what really came of it, and also what couldn't be done.

**A note adds a word and changes nothing else.** A correction, a question or an answer on an open commission goes in a note, where the holder looks first, and not in a letter beside it. If it changes what the holder owes or what has to be accepted, it is a return, or a new commission.

**A review is a reading and no gate.** It names what is good and what isn't. Whoever commissioned the work decides.

**The Owner withdraws something:** a seat writes it down with `--from owner --carried <seat>`.

**No record names a pull request.** A pull request names the commission it serves, with a line `Serves:` and its folder or identity, and never the other way round. A bare number such as `#1610` is refused too, because it can stand for one.

**You wait for somebody?** Write them a letter. The commission stays with you.

## Reading

```
git fetch --prune
node delivery/items.ts scene-shop
node delivery/items.ts board
```

The first shows what you can begin, what you hold, which reviews wait for you and what waits for your acceptance. The second shows where everything stands, or with a scope or a seat behind it only that part. GitHub shows the same board on the page of each run of [the workflow Board](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/actions/workflows/board.yml). `read` shows one commission with all its records. All of it is worked out from the records. Nobody keeps a list.

## Sending

It goes as with letters, on a branch of its own. Take the newest commit of `queue/commission`, add your record, and push without force. **It counts from the push,** and that push is a plain commit without a pull request.

**One pull request takes the queue as it is into the default branch,** [as with the letters](post.md#taking-the-letters-home), with `queue/commission` for the queue and `node delivery/items.ts queue` for the description.

**A record that the check refuses holds up the others until a plain commit puts it right.** Its sender repairs it. If the sender isn't there, anybody takes it out, together with those of the same commission that come after it, and writes the sender a letter. The commission then stands where it stood before.

**That holds only while the record waits in the queue.** Once it lies on the default branch it stays as it is. Nobody edits or removes it, and the check refuses that. What was wrong in it is put right by the next record.

**A folder can get a better place later,** by a pull request from `rigging/` that moves whole commissions, or letters, with every text unchanged, and does nothing else.

**The approval says that these records may be kept.** Openings, sessions and merges need their own yes, as always. Everything here is public and stays: write nothing private.

**A commission from before the new form** has a line `formerly` with its old name, and its texts are as they were.
