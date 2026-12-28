# The post of the Company

Here we keep what we say to each other: wishes, questions, answers, decisions, news. What we want made, and who makes it, stands in [the commissions](items.md). **Shall something be made or changed, even if it is a single page? Then it is a commission. Otherwise it is a letter.**

**Authors and performers never see the post,** and nobody asks them for an opening line. They get their material and hand in their work. The seat that commissioned it writes the letter, in its own name, and says whose work it is.

## Writing a letter

One letter, one matter. It lies in the folder of the seat it is for, and its path is its name for ever.

```
node delivery/post.mjs next impresario tech-table
company/post/tech-table/2026-12/28-impresario-4.md
```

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

**A letter goes from one standpoint to another.** It can bring a question, a reading, a disagreement or news, and it needn't end in a wish. Leave the other one room to answer differently. If you pass on somebody's judgement, pass it on as it was given, and put your own beside it and not over it. A letter isn't a notice from a system or a table of states. And if you want something made, don't hide it in a friendly letter: commission it.

**A letter names no pull request, issue, branch, commit or file of the repository.** Say "the Andersen lens", and everybody knows. Another letter is named without its ending. A pull request may name a letter, with a line `Serves: tech-table/2026-12/28-impresario-4` in its description.

## Reading

```
git fetch --prune
node delivery/post.mjs tech-table
```

It shows what waits for you, whose answer you wait for, and the news since yesterday. The oldest comes first. That isn't the order of importance. `node delivery/post.mjs read <letter>` shows one letter with those that led to it, so you don't have to read the rest. It shows the letters that have arrived and those that still wait in the queue.

**Here we see whether a letter has its answer, and nothing more.** The post is no work tracker. A letter may tell that somebody has begun, waits or has delivered. It never creates a commission and never changes the state of one. If you answer a wish with "not yet", the letter is answered. What is still to be done stands with [the commission](items.md).

## Sending

Letters wait on one branch, `queue/communication`. Take its newest commit, add your letter as a new file, try it with `node delivery/post.mjs check <file>`, and push.

- **A letter counts from the push.** Everybody can read it there, and nobody waits for the merge to answer.
- **Two seats push at the same moment:** Git takes the first and refuses the second. Fetch, put your commit on top, and push again.
- **Nobody pushes with force.** You see a mistake after the push? Write a new letter with `Replaces:`. Only a letter that the check refuses is repaired in its place, by its sender, with an ordinary commit.

**A box takes the letters into the default branch.** The Impresario sees to it, and any seat may do it. Nobody has to pass a letter through anybody else:

```
git fetch --prune
node delivery/post.mjs queue
git switch -C box/communication origin/repertoire
git checkout origin/queue/communication -- company/post
git commit -m "Letters of 28 December, box 1"
git push -u origin HEAD
```

- **A box goes with one letter in it or with ten,** and at no fixed hour. As long as each merge makes the others stale, it lets a Sync or an Opening go first, and follows right after.
- **What `post.mjs queue` prints is the description** of the pull request.
- **What comes later takes the next box.** Nothing is added to a box, so its approval holds. There is one box at a time, always under this name, and GitHub removes it once it has landed.
- **A refused letter stays behind:** `git rm -f <file>` before the commit. The others go.
- **The approval says that these letters may be kept.** It doesn't say yes to what they ask.
- **Nobody writes comments there.** Write a letter.

**A letter gives no permission.** Approvals, sessions and merges are settled where they always were. And everything here is public and stays: write nothing private.
