# The records of the five writing sessions

*Items 1663 and 1694. For the Impresario, who has the rooms. Nothing here is cast before the Owner has answered on the first texts.*

**All five records are written, except for what only the rooms know.** One command for each house fills that in.

| House | Session | Room | What it wrote |
|---|---|---|---|
| **Andersen** | [auth-002](prepared/andersen/auth-002-record.md) | room-9 | the Place |
| | [auth-003](prepared/andersen/auth-003-record.md) | room-16 | *Fortæller*, *Eftertryk*, *Andersen* |
| **Grimm** | [auth-003](prepared/grimm/auth-003-record.md) | room-6 | the Place |
| | [auth-004](prepared/grimm/auth-004-record.md) | room-14 | *Regie* |
| | [auth-005](prepared/grimm/auth-005-record.md) | room-15 | *Herausgeber*, *Von Hand zu Hand* |

**Three things are open in each,** marked *from the room*: when the session began, the full list of Skills that the program reported, and the hash of what was said.

## Finishing them

After `assemble.ts`, in the same worktree and for the same pull request:

```
node house-records/from-rooms.ts C:\Users\Public\khai-plays <worktree> andersen
node house-records/from-rooms.ts C:\Users\Public\khai-plays <worktree> grimm
```

Each command reads the rooms, compares them with the prepared pages and puts the finished records beside the authorizations. It changes nothing in a room. **If a room says anything other than what was public, it writes nothing for that house and shows the line.**

A refused text keeps its line under *What the author made*. Only the sentence that names what was taken leaves it out.

## Why the lists can be trusted already

**The files that went in and came out are proven, not copied.** The pull requests gave only the first seven characters of the hash of each list. We rebuilt all ten lists from the authorizations, the texts and the authors' accounts, and every one begins with those seven characters. A single changed file, name or line end would give another hash.

The model, version, seconds and ending come from the packing lists of #614, #616 and #619 to #621. The tools and the absence of connectors follow from the start program, which stops at anything else.

[`session-record.ts`](session-record.ts) writes a single record from any room.
