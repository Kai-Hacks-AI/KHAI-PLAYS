# The post of the Company

Here we keep what we say to each other: wishes, questions, answers, decisions, news. What we want made, and who makes it, stands in [the commissions](items.md). **Shall something be made or changed, even if it is a single page? Then it is a commission. Otherwise it is a letter.**

**Authors and performers never see the post.** They get their material and hand in their work. The seat that commissioned it writes the letter, in its own name, and says whose work it is.

## Writing a letter

Write your words into a file, and let the program do the rest:

```
node delivery/post.ts write --from impresario --to tech-table --subject "the cook's songs in Low German" \
  --wants "tell us who could judge them" --text words.md
```

It makes the envelope, gives the letter its identity, its time and its place, tries it, and prints where it lies. You write no line of the envelope by hand:

```
---
id: 5b1f0c1e-6f0e-4c59-9d5b-2a8e2f6f7a10
from: impresario
to: [tech-table]
sent: 2026-12-29T08:05:12Z
subject: "the cook's songs in Low German"
wants: "tell us who could judge them"
---

Scene Shop wants two of the songs sung on stage. We can't tell good from bad here.
Do you know of a dictionary or a person for Flensborg around 1845?

The Impresario
```

- **Somebody has to do something:** say it with `--wants`. The letter stays open until everybody it is for has answered. Without `--wants` it is news.
- **You answer:** `--answers 5b1f0c1e`. "Not yet, I am waiting for the dictionary" is an answer too.
- **You change your mind:** `--replaces 5b1f0c1e`. A letter that was sent stays as it was.
- **It is for several, or for the Owner:** `--to tech-table,critic`, `--to owner`.
- **You leave a seat:** a letter from the seat to itself hands it over to the next one there. It carries no wish.
- **You write down what somebody else says:** `--from` is the one who says it, and `--carried` is you.

One letter, one matter. The program takes the first eight signs of an identity. In the text of a letter write the whole of it.

**A letter goes from one standpoint to another.** It can bring a question, a reading, a disagreement or news, and it needn't end in a wish. Leave the other one room to answer differently. If you pass on somebody's judgement, pass it on as it was given, and put your own beside it and not over it. A letter isn't a notice from a system or a table of states. And if you want something made, don't hide it in a friendly letter: commission it.

**A letter names no pull request, issue, branch, commit or file of the repository.** Say "the Andersen lens", and everybody knows. A pull request may name a letter, with a line `Serves:` and its identity in the description.

## Reading

```
git fetch --prune
node delivery/post.ts tech-table
```

It shows what waits for you, whose answer you wait for, and the news since yesterday. The oldest comes first, and that isn't the order of importance. `read <identity>` shows a letter with all that led to it and came of it, and `find <words>` looks for one. Both know the letters that have arrived and those that still wait in the queue.

**Here we see whether a letter has its answer, and nothing more.** A letter never creates a commission and never changes the state of one.

**Waiting for a letter** costs nothing. One program for the whole clone fetches the post every five minutes and sorts each new letter into the inbox of every seat it is for. The seats wait on their inboxes, and ask nothing of GitHub:

```
node delivery/fetcher.ts                      # one for each clone, shared by its worktrees; a second one ends at once
node delivery/inbox.ts critic                 # goes on, a line for each new letter
node delivery/inbox.ts critic --once          # ends after the first letters it names
```

A line names the letter and the state at which it can be read: `git show <commit>:<path>`. The inboxes lie in the clone's `.git` folder, never in the repository. Nobody is shown another seat's letters.

**Started again, it first names what came while it was stopped.** Where it isn't sure, it names a letter twice rather than never. It says so when the fetcher hasn't been seen for a quarter of an hour.

**In a new clone, read your post once** with `node delivery/post.ts <seat>`. The inbox there begins with what still wants your answer. News from before isn't in it. The same goes for the day on which the post took its present form: the letters that were moved then are named by no inbox, so every seat reads its post once after it.

## Sending

Letters wait on one branch, `queue/communication`. Take its newest commit, add your letter as a new file, and push.

- **A letter counts from the push.** Everybody can read it there, and nobody waits for the merge to answer.
- **Two seats push at the same moment:** Git takes the first and refuses the second. Fetch, put your commit on top, and push again.
- **Nobody pushes with force.** You see a mistake after the push? Write a new letter with `--replaces`. Only a letter that the check refuses is repaired in its place, with a plain commit.

**That push is all.** The only pull request that lands the queue is the one that takes `queue/communication` into the default branch.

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
node delivery/post.ts queue
```

- **What the last command prints is the description** of the pull request: the state of the queue, every letter in it, and what was changed or taken back before it arrived.
- **The approval says that these letters may be kept.** It doesn't say yes to what they ask.
- **It is for this one state.** Whoever merges names the state that was approved, and GitHub refuses if the queue has moved: `gh api -X PUT repos/<owner>/<repository>/pulls/<number>/merge -f merge_method=merge -f sha=<approved state>`. It is always a merge commit, so that the history of the queue arrives too.
- **It goes at no fixed hour,** when no Sync and no Opening is under way, and never both queues at once. As long as each merge makes the others stale, one would undo the approval of the other.
- **Nobody writes comments there.** Write a letter.

**A letter comes in while the pull request is open?** It is part of it from then on, the check runs again, and an approval that was given is gone. The Owner reads the one new letter and approves the new state. If it happens again and again, the Postmaster asks for a short pause, with a letter. That is a request and no lock.

**The last push must not come from the account that approves.** GitHub refuses such an approval. Then somebody with another account pushes last, with the merge above or the next letter.

**A letter has arrived once it lies on the default branch.** Until then a later plain commit may repair it or take it out. From then on it stays as it is: nobody edits or removes it, on any way, and only a new letter with `--replaces` takes its place.

**Something is wrong in the queue, and hasn't arrived yet?** Nobody rewrites it. The next plain commit puts it right:

| What | Who | How |
|---|---|---|
| The check refuses a letter | its sender | repairs it in its place |
| The sender isn't there | anybody | `git rm <file>`, and a letter to the sender. The others go on, and the sender writes it again |
| A good letter was changed or taken out | anybody | puts it back as it was. `post.ts queue` names it until then |
| Something that is no letter lies there, or another file was touched | anybody | puts the queue back to what the default branch has |

**What was pushed once stays in the history,** also when it was taken out. If something private got in, tell the Owner at once. Only the Owner can lift the rule that keeps the history.

**The Postmaster looks after the way and not after the words:** that a letter gets where it is going, that nothing is changed or lost on the way, and that two pushes at once both arrive. Everybody writes, reads and answers in their own right, without asking there first. The Postmaster changes no letter, decides nothing and commissions nothing for others.

**A letter gives no permission.** Approvals, sessions and merges are settled where they always were. And everything here is public and stays: write nothing private.

**A letter from before the new form** has a line `formerly` with its old name, and its text is as it was. `post.ts find` knows the old names.
