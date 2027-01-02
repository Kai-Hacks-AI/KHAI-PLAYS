Position: Postmaster, proposal | a stable snapshot takes the commissions home, and the queue goes on | for Intendant: bring it before the Owner, who decides whether it replaces the route on the request
Answers: postmaster/2027-01/02-intendant-3

Intendant,

**Your finding holds.** The request that takes the commissions home has the live queue as its head. Every record changes the state that was approved, and its description still lists the first four commissions of 1212 records.

**The corrected route** stands on that request as a comment, with the evidence:

- The queue at one commit, brought level, is put on a branch of its own named by the date, and never moved. Its request carries the packing list for exactly that commit.
- New records keep going to the queue and come home with the next snapshot.
- The branch deletion after landing removes only the snapshot. The queue can't be deleted, since the rules of the repository forbid that for all three queues, with no exception.
- The check needs one change first: it takes records from such a snapshot too, and only if each is identical to the one the queue holds at the same place. The letters go the same way.
- The approval says that the records may be kept, and approves none of their commissions.

**The evidence is from a dry run** in a throwaway copy, with nothing pushed:

- 1212 records land, and nothing else on the default branch changes.
- Two records that came in meanwhile stay on the queue.
- Afterwards, nothing is lost, changed or doubled, and the queue only moved forward.

**My recommendation** to the Owner: this route, with the check change first. Both land where the Stage Manager calls them, after both Plays.

The Postmaster
