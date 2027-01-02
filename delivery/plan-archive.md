# The queue goes on, and a fixed state of it is kept

The page of company/302, for the Impresario and the Owner. Nothing is built from it before both have read it, and nothing of it lands before both Plays have opened and the changes waiting in the Stage Manager's order are in.

**Two things apart.** The queue is where the Company works, and it never stops. An archive is one named state of it that can be reviewed, approved and kept. Until now the request that was to take the commissions home had the queue itself as its head, so every record changed what was to be approved, and a yes was gone with the next record. Nothing from any queue has landed on the default branch so far.

## The way

1. **The Postmaster names one commit of the queue**, at the moment of its choosing, and makes from it a branch of its own, `home/commission/<yyyy-mm-dd>`. That branch holds one merge commit: its first parent is the named commit, its second the tip of the default branch, so it comes in level. Nobody pushes to it afterwards. While nobody holds the Postmaster's seat, any seat does it, as with the letters.
2. **The program writes the description** from that one commit (see below), and the request goes before the Owner.
3. **The queue isn't touched.** New records are pushed to it as always, and come home with the next archive.
4. **After the landing** GitHub deletes the archive's branch by itself. The queue is brought level as usual, and that merge has nothing left to bring.

## What changes in the checks, and what stays

- **The check of the route takes records from an archive branch as well.** Today it takes them only from the queue itself. An archive is judged as the queue is judged, with every record readable and every commission in order, and in addition:
  - its first parent is a commit in the history of the queue, so it is a state the queue really had;
  - its folder of records is the very same tree as that commit's, by Git's own identity of the tree, so it holds exactly what the named state holds, word for word, nothing more and nothing less;
  - outside the folder of records it changes nothing on the default branch.
- **Who may make it** is not something the check can see, since a push carries no seat. So the check makes it not matter who did: an archive branch that holds anything other than a named state of the queue is refused.
- **What stays:** the queue, the way records are pushed to it, the checks of each record, and the approval of the default branch with its pinned head. A push to an archive branch after the yes makes the yes go stale, as on every request.
- **Optional, and the Owner's alone:** a rule of the repository that refuses every push to an existing archive branch. The check doesn't need it.

## Shown on a copy

A throwaway copy of the repository on 2 January, nothing pushed:

| What | Figure |
|---|---|
| The named state of the queue | 1217 records of 303 commissions |
| The archive made from it | 1217 records of 303 commissions |
| Records that differ between the two, word for word | 0 |
| The same path twice | 0 |
| The default branch changed outside the records | 0 |
| Written meanwhile: a third record of a commission already in the archive, and a new commission | in the queue, not in the archive |
| Archived records changed or lost in the queue afterwards | 0 |
| The tool reads the commission that lies partly in the archive, partly in the queue | all three records |
| The tool reads the commission that lies only in the queue | yes |
| A second archive, made after the first landed | lands without a conflict; afterwards the default branch holds 1219 records, the same as the queue |
| The queue | moved only forward |

Since the records are the same bytes, their numbers and steps are the same. **The queue survives the landing**, also when GitHub deletes the request's branch by itself: a rule of the repository forbids deleting any of the three queues and forcing a push to them, with no exception, and GitHub doesn't delete a branch that may not be deleted. An empty push that would have deleted the commission queue was refused that way on 2 January.

**The tools find a commission wherever it lies.** The commission program reads the default branch first and the queue after it, so a commission split across both reads as one. That stays as it is.

## The description, written by the program

`node delivery/items.mjs queue --at <commit>` will write it from the named commit alone: the commit and the identity of its tree of records, how many records and commissions, and **one line for each commission** that the archive brings or adds to, with its first line and how many records. One line for each record doesn't fit: 1217 records come to more than the 64 KiB GitHub allows a description. The records themselves are what the request shows.

## What the approval says and doesn't say

**The records may be kept.** It says yes to no commission in them: each was decided where it always was, by its records.

## The look before it is for good

I searched the state of the queue for mail addresses, home folders, temporary and working paths, links to working sessions, keys and tokens, and phone numbers. **Nothing personal was found.** Four files carry a seat's address on the Company's own domain, two records and two letters. They name no person, but whether they are wanted for good is the Impresario's to say before the first archive. The links lead to public archives and libraries, and those to GitHub to this repository.

## The letters, and the engagements

- **The letters go the same way,** from `home/communication/<yyyy-mm-dd>`, with the same three conditions on the folder of letters and the same kind of description, one line for each mailbox. The look found nothing personal there either.
- **The engagements (company/227) fit with one change.** Their files already lie on the default branch once they have landed, and later archives only add lines at their ends. So the condition is that each file on the default branch is the beginning of the same file in the archive. Today the check says that the engagement queue never lands, and company/227 is what turns that round. Not built here.

## What is left of the standing request

It has no use once this way is there. It stays a draft until then, and is closed with a word of why when the first archive is ready.
