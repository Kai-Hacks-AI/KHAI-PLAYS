# The Postmaster: how the Company's queues move into the repository

> **Replaced.** This is the design of 1401 with one queue for everything. Since the [Owner's decision](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/581#issuecomment-8153114428) on two queues, [`README.md`](README.md) holds.

*Design and plan (1401), asked for by the Owner on 28 December 2026 ([#217](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/217#issuecomment-8150502045)) and aligned with the decision on item 3 of #572 ([8151638360](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/572#issuecomment-8151638360)). Nothing here is implemented, and no issue is moved or closed by it.*

**The Postmaster collects the letters, files them, and shows who has the next move. It decides nothing.** The Impresario commissions, the units work, the Owner decides. The Postmaster only makes sure that no letter is lost and that everybody sees the same board.

## What we learned from one day

We read all 757 posts between midnight and 13:31 UTC on 28 December, by a script and without changing anything ([`measure.mjs`](measure.mjs)). The counts come from the opening lines and are approximate.

| | |
|---|---|
| Posts, and their size | 757, about 1.5 MB |
| Of these on #241, #242, #297 and #217 | 649 |
| Items that had a number | 236 |
| Dispatches with more than one item | 40 of 74 |
| Deliveries that link to their commission | 7 of 174 |
| Posts under 700 bytes, mostly postcards | 288 |

**This settles the most important question of the design.** One pull request for each letter can't work. Every merge moves `repertoire`, and then an open Opening is out of date: it needs a new Sync and a new approval. With hundreds of letters a day no Opening would ever land. So the post travels in **rounds**.

## The round

**One envelope is always open.** It is a pull request from a branch `post/<date>-<number>`, and it is the letter box of the moment.

1. **Posting.** A Position or a unit writes its letter or postcard as a comment on the open envelope. It writes prose, with the opening line of #572.
2. **Collecting.** The Postmaster runs its script. The script opens the next envelope first, so there is always a box. Then it copies every letter of the old one into files, word for word, and writes the round's record and the new board.
3. **Checking.** CI makes the board again from the files. If one byte differs, the round is refused.
4. **Merging.** After the approval the round merges by itself. From then on the files are what counts.

An open envelope shows a red check until its round is collected. That is right, because there is nothing to merge yet.

**At most three rounds a day, and none while an Opening is under way.** Between two rounds the comments on the open envelope can be read as always. The board is a few hours old at worst, and the script can show the newest state at any time without writing it.

**A side effect we would like very much:** several of us can be woken by a comment on a pull request, but not by one on an issue. With one open envelope nobody has to look every ten minutes.

## Where things lie

```
company/post/
  README.md                        the board: who has the next move           written by the script
  queues/<address>.md              the queue of one address                   written by the script
  letters/<hundred>/<item>/
    1-commissioned.md              the letters of one item, word for word     only ever added
    2-delivered.md
  rounds/<date>-<number>.json      what the round brought                     only ever added
delivery/post-addresses.json       who has a queue                            changed by Rigging only
```

- **A letter is a file, a postcard is a line in the round's record.** A postcard only carries a state, so it needs no file.
- **The round's record** names, for each letter and card: the item, the state, the sender and the recipient, the comment's address and author, its time, the file and its SHA-256, and the round before. Only the script reads and writes it.
- **The files are flat, not sorted by queue.** An item can change hands, and its address should stay the same. The queue is a view of the files.
- **Long evidence stays where it is,** as a link to a fixed commit, as #572 item 2 already asks.
- **Playhouses use the same post office.** A Position in the Grimm Playhouse has the address `playhouses/grimm/director` and a queue here. Its own folder holds only the art, and its Rehearsals aren't disturbed by the post.

**An address belongs to a seat and never to a person.** The record names the Position. Who is cast in it changes nothing about its queue.

## An item and its states

**The number is the item.** The Impresario gives it with the commission, one item for each commission, and it is never used twice. The numbers in use go on: whatever comes after today's highest.

| State | Who can bring it about | By |
|---|---|---|
| **commissioned** | the Impresario, or the Intendant for the Owner | a letter |
| **claimed** | the addressee | a postcard |
| **waiting for** an item, a standing or a fact | the addressee | a postcard |
| **released** | the addressee | a postcard, the item is startable again |
| **delivered** | the addressee | a letter |
| **closed** | the one who commissioned it | a postcard |
| **claimed** again, after a return | the one who commissioned it writes a letter, the addressee claims | both |
| **withdrawn** | the one who commissioned it | a postcard, with the reason or the number that takes its place |

The words follow item 4 of #572 and change with it, if it is decided differently.

- **Dependencies:** "waiting for 1400" is the only form. When 1400 is closed, the board shows the item as startable.
- **Acknowledgement:** an answer links to the letter it answers. The board shows letters without an answer in the queue of the one they are for.
- **Evidence of completion:** a delivery names a pull request, a full commit or a letter. The board links it. It says "delivered", never "correct".
- **Two claims at once:** the earlier comment has the item. The other one sees it on the board.
- **A letter that doesn't fit:** it is filed as well, under "couldn't be delivered", and the sender gets a line saying what is missing. No letter is thrown away, and none is guessed at.
- **The Owner has a queue too:** every question that waits for the Owner, in one list, with the oldest first. Nobody can commission the Owner. It is a view for their convenience.

## Who may do what

| | May | May not |
|---|---|---|
| **Postmaster** | collect, file, number the rounds, show the board, send back what can't be read | commission, assign, judge, close or withdraw an item, change a letter, answer in anybody's name |
| **Impresario** | commission, close, withdraw | |
| **Units and Positions** | claim, wait, release, deliver, answer | commission somebody else |
| **Owner** | everything above, and the approval of every round | |

**What the record can't prove: who wrote a letter.** Today the Impresario, Tech Table and we all post as ChBrain, and Scene Shop and the Intendant both post as kaihacksai. The script takes the sender from the opening line and writes the account beside it. So a sentence on the board that the Owner decided something is a pointer to the letter, not a proof. What needs a proof still goes through an approval on GitHub, and no merge, session or permission may ever hang on the board.

## The Skill and the route

**`khai-postmaster` is a Skill of its own,** and Script does nearly everything in it, as the Owner's BASS rule asks:

| | |
|---|---|
| **The Skill's prose** | what a round is, when to wait, how to answer a letter that can't be read, and the limits above |
| **The script,** `scripts/post.mjs` | `open` an envelope, `collect` a round, `board` to show the newest state, `check` a round. It writes all JSON and all tables |
| **Everybody else** | writes prose, and never sees the JSON |

**The delivery checker gets one new route:**

| Branch | Into | Owns |
|---|---|---|
| `post/<date>-<number>` | `repertoire` | `company/post/**` and nothing else |

The pattern exists already: `delivery/commissions/**` lies inside `delivery/`, and one route alone may touch it. `company/post/**` lies inside `company/` in the same way. It is no part of the unit `company`, so the art of the Company and its post can never travel together.

**A round is refused if** (each one is a test):

1. it touches a path outside `company/post/`, or any other route touches a path inside it;
2. the branch isn't of the form above, comes from a fork or goes anywhere but `repertoire`;
3. a letter or a record that exists is changed, renamed or removed;
4. a file isn't a plain text file in UTF-8 at the place the record names, or its SHA-256 differs;
5. the record doesn't name the round before it, or the round's number is taken;
6. a number is used for a second commission, or a state follows that the table above doesn't allow;
7. an address isn't on the list;
8. the board or a queue isn't, byte for byte, what the script makes;
9. a letter is larger than 64 KB or the round larger than 2 MB.

**The script that judges comes from `repertoire`, never from the pull request.** The template check works like this already. The new step runs inside the existing required check `Delivery route`, so the ruleset doesn't change.

**Three neighbours have to look away from the post:** the Dramaturg's index, the template check and the language check skip `company/post/`. A letter isn't a P-file.

## Merging fast and safely

Every pull request into `repertoire` needs today: the check `Delivery route`, the newest base, and one approval by somebody other than the last to push. A push throws old approvals away.

**We recommend to begin with exactly these rules.** Automatic merging is already switched on for the repository. So the Owner approves a round, and GitHub merges it when the check is green. That is one look at the board and one click, up to three times a day.

**An approval by a machine can come later, and only if all of this is true:**

- the review of the trusted workflow that the Owner asked for in [#565](https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/565#issuecomment-8151653947) is done;
- a GitHub App of its own gives the approval. It holds no other right, and it is neither ChBrain nor kaihacksai;
- it approves only a branch `post/…` whose check is green at exactly that head, and it runs no code from the pull request;
- refused trials show it: a foreign path, a changed letter, an old base, a second push after the approval;
- at least twenty rounds have been merged by hand without a correction;
- the Owner approves that change by itself.

## What must never happen

- **The board enters no room.** Letters speak of tests, conditions and other people's drafts. An author or performer gets single files with their hashes, never a folder. This rule stands already and gets a line in the Skill.
- **Nothing private is posted.** The repository is public, and a letter in it stays for ever. A comment can be deleted, a file in the history can't. The Postmaster files only what was posted publicly.
- **No artistic judgement.** The board has no scores, no ranking and no "late".

## The name

**"Postmaster" is free.** We found the word nowhere on `repertoire`. It fits the words that #572 uses already, postcards, letters, envelopes and packing lists, and it doesn't collide with any of them. One word needs care: an *envelope* in #572 is any pull request that carries a letter. The Postmaster's own is the *round*. The Owner's name for it, "Postmaster PR", is good for conversation.

## What we recommend to decide

1. **The three units have addresses beside the Positions.** The Owner's words speak of Positions. But Preview Panel, Scene Shop and Tech Table do most of the claiming and delivering, and they are no Positions. Without addresses for them the board would be nearly empty.
2. **Rounds, at most three a day and none during an Opening,** instead of a merge for each letter.
3. **The Owner approves each round by hand at first.**

**What could change our mind about `repertoire` as the place:** if the pilot shows that rounds hold up Openings all the same, a protected branch of its own for the post would solve it. It would keep the same files and the same check. The Owner has decided for `repertoire`, and we don't recommend a second place before we have seen the first one work.

The way there, with cutover and rollback, stands in [`first-plan.md`](first-plan.md).
