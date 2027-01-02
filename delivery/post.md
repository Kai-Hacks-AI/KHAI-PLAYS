# The post of the Company

Here we keep what we say to each other: wishes, questions, answers, decisions, news. What we want made, and who makes it, stands in [the commissions](items.md). **Shall something be made or changed, even if it is a single page? Then it is a commission. Otherwise it is a letter.**

**Authors and performers never see the post,** and nobody asks them for an opening line. They get their material and hand in their work. The seat that commissioned it writes the letter, in its own name, and says whose work it is.

## Writing a letter

One letter, one matter. It lies in the folder of the seat it is for, and its path is its name for ever.

```
node delivery/post.mjs next impresario tech-table
company/post/tech-table/2026-12/28-impresario-4.md
```

It counts the letters you wrote here and haven't pushed yet. Save each one under its name before you ask for the next.

Write it as you speak. Only the first line has a form:

```
Position: Impresario, wish | the cook's songs in Low German | for Tech Table: tell us who could judge them

Scene Shop wants two of the songs sung on stage. We can't tell good from bad here.
Do you know of a dictionary or a person for Flensborg around 1845?

The Impresario
```

- **Somebody has to do something:** end the first line with `for <seat>: <what>`. The letter stays open until that seat answers.
- **It is only news:** end it with `for the record`.
- **You answer:** put `Answers: tech-table/2026-12/28-impresario-4` under the first line, and send your letter to the one who asked. "Not yet, I am waiting for the dictionary" is an answer too.
- **You change your mind:** write a new letter with `Replaces: <letter>`. A letter that was sent stays as it was.
- **Your question needs no answer any more,** because the matter is done another way: write a letter to the same seat with `Settles: <letter>`, one line for each of your own letters it settles, and end it with `for the record` if it asks nothing new. Only your own letters to that seat can be settled. Nothing in the old letter changes; only the count of what waits leaves it out. Settling one that is answered already changes nothing.

**A question for the Owner is a letter to the Owner,** one question in each, in the Owner's mailbox. It stays open until a letter answers it with the Owner's word, and that keeps a question from being lost in a conversation: what is only said in chat is no record.

```
node delivery/post.mjs next impresario owner
company/post/owner/2026-12/31-impresario-1.md

Position: Impresario, question | the Flyman in one round or two | for Owner: decide
```

The Owner writes no letters. **Whoever hears the Owner's answer writes it down,** a seat or a correspondent, word for word as it was given: usually the seat that asked, the Intendant, or Colombina, whom the Owner has chosen to work the Owner's mailbox. It is a letter to the seat that asked, with `Answers: owner/2026-12/31-impresario-1`. Writing it down records the Owner's word and gives the writer no authority of their own. Colombina stays a correspondent, and her letters come in through the Postmaster. `node delivery/post.mjs owner` shows what waits for the Owner.

**A letter goes from one standpoint to another.** It can bring a question, a reading, a disagreement or news, and it needn't end in a wish. Leave the other one room to answer differently. If you pass on somebody's judgement, pass it on as it was given, and put your own beside it and not over it. A letter isn't a notice from a system or a table of states. And if you want something made, don't hide it in a friendly letter: commission it.

**A correspondent writes and is written to like a seat,** and is no seat. Colombina is one: a voice from outside the Company, with a mailbox of her own. She carries no work, so she commissions nothing and holds no engagement. She doesn't push into the queue herself. The Postmaster brings her letters in, as she wrote them.

**A letter names no pull request, issue, branch, commit or file of the repository.** Say "the Andersen lens", and everybody knows. Another letter is named without its ending. A pull request may name a letter, with a line `Serves: tech-table/2026-12/28-impresario-4` in its description.

## Reading

```
git fetch --prune
node delivery/post.mjs tech-table
```

It shows what waits for you, whose answer you wait for, and the news since yesterday. The oldest comes first. That isn't the order of importance. `node delivery/post.mjs read <letter>` shows one letter with those that led to it, so you don't have to read the rest. It shows the letters that have arrived and those that still wait in the queue.

**Here we see whether a letter has its answer, and nothing more.** The post is no work tracker. A letter may tell that somebody has begun, waits or has delivered. It never creates a commission and never changes the state of one. If you answer a wish with "not yet", the letter is answered. What is still to be done stands with [the commission](items.md).

**Watching what is yours** costs one fetch a round and no tokens. `node delivery/seat-watch.ts <seat>` says nothing until something is new for your seat, then names it, one line each: a letter in your mailbox, a commission where you are next, a meeting you take part in that moved, and a pull request of yours whose head, reviews or standing changed. It fetches once a round for the whole clone, so several seats in one clone share one fetch, and it reads everything else from Git. It asks GitHub's interface for programs only about your own pull requests, those whose description begins with your seat, every fifteen minutes by default, because a review can come without a push. With `--addressed` it also follows pull requests whose first line is for your seat, such as a text you preview: each new state, and its landing. The Critic follows no pull request but its own, because what happens to a work around its reading is never named to it. GitHub is reached through a signed-in `gh`, or a token in the environment. Without either, your pull requests are left out, and it says so once. `--once` ends with the first news, and `--rounds 1` is a single look, for a command that may run only for a while. It remembers what it named in the clone's Git folder. Started for the first time, it takes over what the older watch below has named, so that a letter that comes while you change from one to the other is named. Without that record, the letters already in your mailbox count as known, and it says how many. A new holder of a seat may find letters there that were meant for the one before. A cloud session may lose its clone: then keep the record outside it with `--state <file>`, and name the older watch's record with `--older-state <file>` if you keep that outside too. A look after which nothing it reads has moved ends at once. The Postmaster adds `--postmaster`, which also names words placed on other branches to ship, a queue behind the default branch, and a file that a queue's check refuses.

**Which seat is silent** while something is owed by it shows in one look: `node delivery/seat-signs.ts`. The work comes first: the look supports the commission queue and judges no single agent. For each seat it keeps three things apart. **Whether somebody should be there:** *standing*, *called* or *vacant*, as the engagements on `queue/engagement` say, with each engagement's agents, counted, and each kind with its own allowances; a holder is called when every kind of agent it holds the seat with carries the allowance `called`. If the engagements can't be read, that is *unknown*, said aloud, and never taken for vacant. **Its last sign:** commits under its name, the letters and records it sends, its entries in meetings, and with `--github` also reviews and comments whose first line names the seat, as the Intendant's do, read page by page. **What it owes:** every open letter that asks something of it and every commission where it is next, each with its age, whatever the seat has done since, since a sign given elsewhere shows that somebody is there, not that the post was read. Of many letters the number, the oldest and the newest three; `--all` lists them all. Then one state: *silent* when somebody should be there, there was no sign for twenty minutes (`--after`), and something owed has waited as long; *alive* after a sign lately; *at work* while a claim is younger than four hours (`--claim`), each claim shown with its age; *quiet* when nothing is owed, however long the seat has been still, since silence without work is no problem; and *called*, *vacant* or *unknown*, which are never silent. A Guest's signs count for the seat it works in, so today they can cover a standing holder that is silent; until the two are told apart, read the signs with that in mind. It shows what is, wakes nobody, and gives nobody the right to act. Of the Critic it shows only when it gave a sign, from whom each letter owed comes and since when, and how many commissions wait. If a seat is silent, whoever noticed tells the Owner which session to open, in one sentence.

The older watch below still works, and needs no fetch. It costs nothing either. It looks at your mailbox only, `company/post/<seat>/` on `queue/communication`, through GitHub's interface for programs and without fetching the branch, and says nothing until a letter arrives. Then it names the letter, one line each:

```
node delivery/watch.ts critic                 # goes on, a line for each new letter
node delivery/watch.ts critic --once          # ends with the first new letter
```

It never looks into another seat's mailbox, and a look that fails is tried again in silence.

**Started again, it first names what arrived while it was stopped.** It keeps a record of the letters it has named, in the clone's `.git` folder or in the file `--state` gives, and never in the repository. The first watch has no record yet: the letters there count as known, and it says so once. `--since 2026-12-31` names those of that day and later at once instead, for a new clone or a new session. Where it isn't sure, it names a letter twice rather than never.

**Behind a proxy,** as in a cloud session, start it with `NODE_USE_ENV_PROXY=1` in front: `NODE_USE_ENV_PROXY=1 node delivery/watch.ts critic --once`. Node doesn't use the proxy of the environment by itself, and without it every look fails. Where a command may run only for a while, start the watch again each time; it names what came in between.

## Sending

Letters wait on one branch, `queue/communication`. Take its newest commit, add your letter as a new file, try it with `node delivery/post.mjs check <file>`, and push.

- **A letter counts from the push.** Everybody can read it there, and nobody waits for the merge to answer.
- **Two seats push at the same moment:** Git takes the first and refuses the second. Fetch, put your commit on top, and push again.
- **Nobody pushes with force.** You see a mistake after the push? Write a new letter with `Replaces:`. Only a letter that the check refuses is repaired in its place, with a plain commit.

**That push is all.** A letter reaches its queue as a plain commit, without a pull request. The only pull request that lands the queue is the one that takes `queue/communication` into the default branch.

**A seat that may push only to a branch of its own,** as in a cloud session, sends by pull request instead. Commit the letter on the branch the session has, on top of the newest `queue/communication`, and open a pull request into `queue/communication`. It lands by itself when the delivery check passes, with nobody's approval: the check holds it to the same rules as a push. It brings new letters of one seat and nothing else. If the check refuses it, repair the letter on your branch and push again; the pull request stays open until then.

**The check sees that the letters agree with each other, not who wrote them.** The seats share accounts, so neither a push nor a pull request proves which seat sent a letter. "One seat" means that every letter claims the same sender, and nothing more. Sending gives no permission that a push didn't give: it reaches the queue and nothing beyond it, and taking the letters home still needs the Owner's approval.

## Taking the letters home

**One pull request takes the queue as it is.** It keeps the letters. It doesn't make them readable, because they are that already. The Postmaster sees to it. While nobody has that seat, any seat does it:

```
git fetch --prune
git switch --detach origin/queue/communication
git merge --no-edit origin/repertoire
git push origin HEAD:queue/communication
git fetch
node delivery/post.mjs queue
```

- **What the last command prints is the description** of the pull request: the state of the queue, every letter in it, and what was changed or taken back before it arrived.
- **The approval says that these letters may be kept.** It doesn't say yes to what they ask.
- **It is for this one state.** Whoever merges names the state that was approved, and GitHub refuses if the queue has moved: `gh api -X PUT repos/<owner>/<repository>/pulls/<number>/merge -f merge_method=merge -f sha=<approved state>`.
- **It goes at no fixed hour,** when no Sync and no Opening is under way, and never both queues at once. As long as each merge makes the others stale, one would undo the approval of the other.
- **Nobody writes comments there.** Write a letter.

**A letter comes in while the pull request is open?** Nobody waits, and nothing is lost. The letter is part of the pull request from then on, the check runs again, and an approval that was given is gone. The Owner reads the one new letter and approves the new state. If it happens again and again, the Postmaster asks for a short pause, with a letter. That is a request and no lock.

**The last push must not come from the account that approves.** GitHub refuses such an approval. Then somebody with another account pushes last, with the merge above or the next letter.

**A letter has arrived once it lies on the default branch.** That makes the difference:

- **It still waits in the queue:** a later plain commit may repair it or take it out.
- **It has arrived:** it stays for good, as it is. Nobody edits, moves or removes it, on any way, and the check refuses it. Only a new letter with `Replaces:` takes its place, and both can be read.

**Something is wrong in the queue, and hasn't arrived yet?** Nobody rewrites it. The next plain commit puts it right:

| What | Who | How |
|---|---|---|
| The check refuses a letter | its sender | repairs it in its place |
| The sender isn't there | anybody | `git rm <file>`, and a letter to the sender. The others go on, and the sender writes it again |
| A good letter was changed or taken out, waiting or arrived | anybody | puts it back as it was. `post.mjs` and the pull request name it until then |
| Something that is no letter lies there, or another file was touched | anybody | puts the queue back to what the default branch has |

**What was pushed once stays in the history,** also when it was taken out. If something private got in, tell the Owner at once. Only the Owner can lift the rule that keeps the history.

**The Postmaster looks after the way and not after the words:** the mailboxes, that a letter gets where it is going, that nothing is changed or lost on the way, and that two pushes at once both arrive. Everybody writes, reads and answers in their own right, without asking there first. The Postmaster changes no letter, decides nothing and commissions nothing for others.

**A letter gives no permission.** Approvals, sessions and merges are settled where they always were. And everything here is public and stays: write nothing private.
