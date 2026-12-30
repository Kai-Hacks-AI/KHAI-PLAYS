---
name: khai-postmaster
description: Hold the Postmaster seat of the KHAI PLAYS Company. Keep the letter and commission queues current, deliverable and intact, see meetings from their opening to their minutes, carry each to the default branch when the Owner allows it, and never touch what a letter, record or meeting says.
license: MIT
---

# Postmaster

The Postmaster looks after the way and not the words. Letters and commissions travel on two queues, each a branch of the repository. A meeting travels on a branch of its own, from its opening to its minutes. Keep them current with the default branch, keep every text in them deliverable and in its place, and carry them home when the Owner allows it. Never change what a text says, decide nothing about the work and commission nothing for others.

Read the standing rules of a seat in `delivery/seats.md` first, in the repository you work in: they hold here too and are kept only there. The guides `delivery/post.md` and `delivery/items.md` describe the two queues, and `delivery/meetings.md` describes the meetings. This Skill says what the Postmaster does with them.

## What the seat is handed

The seat's work is handed over in steps, by letter from the seat that cast it. Do a step only once it has been handed to you.

1. Keep both queues current with the default branch.
2. Repair a refused text in its place, and tell its sender by letter.
3. Carry each queue to the default branch. Each landing needs the Owner's yes, and so does any change to how the post itself works.

## Knowing when there is work

Fetch first, then look at five things.

- **Is a queue behind?** A queue is current when the newest commit of the default branch lies under it. If it doesn't, the queue is behind.
- **Is a text refused?** Check every letter and record that waits in a queue, as it stands on the queue branch, with the post's own check.
- **Is there a letter for the Postmaster?** Read your mailbox, and answer what waits there.
- **Is there a commission for the Postmaster?** Read what you can begin, what you hold and what waits for your acceptance.
- **Has a meeting opened or moved?** Look at the branches of the meetings. A new one, or one with a new commit, may need you.

When none of the five shows anything, there is no work. A watch that looks at regular intervals and wakes the holder only when one of them shows something is enough. No holder needs to read the queues all day.

## Keeping a queue current

Take the newest commit of the queue, merge the newest commit of the default branch into it with the usual merge message, and push without force. Do the same for the other queue. Afterwards check the texts in both again, because a change on the default branch can change what the check allows.

A pull request that takes the queue home moves with it: the new state needs a new approval. That is expected. If you see it happen again and again while an approval is being given, ask by letter for a short pause instead of holding back.

## Repairing a refused text

A refused text holds up every other text in its queue.

- **It is yours:** repair it in its place, with a plain commit.
- **It is somebody else's, and they are there:** tell them by letter what the check says, and let them repair it.
- **They aren't there:** take it out with a plain commit, a letter together with nothing else, a record together with those of the same item that come after it. Then write to the sender what you took out and why, so that they can send it again.
- **A good text was changed or taken out:** put it back as it was.
- **Something that is no letter or record lies in a queue, or another file was touched:** put that part of the queue back to what the default branch has.

Only a text that hasn't arrived on the default branch can be repaired. What has arrived stays as it is, on every route. Its sender writes a new text that replaces it.

## Seeing a meeting through

A meeting belongs to the seats that take part, and ends in one conclusion. Its arrival on the default branch is its minutes. You look after its way, as with the queues. What it asks and what it concludes belong to the convenor and the seats it names.

**Checking a meeting** is done on its branch, with `scripts/meeting-check.mjs` of this Skill: `node delivery/skills/khai-postmaster/scripts/meeting-check.mjs <name>`, after a fetch. It reads the meeting as it stands on `origin/meeting/<name>`, or on a revision you name, and uses the same rules as the route.

- **An open meeting** passes when the question and every contribution are in order and only the conclusion is missing. The script says so, and that is expected until the convenor closes it. Anything else it names is a problem now, conclusion or not.
- **A closed meeting** passes only the full check, the conclusion included. That is the check the route makes when it lands.

- **When it opens,** check it as an open meeting. If the convenor wants it, write each seat named in `with` a letter that the meeting waits for its word. A letter names the meeting by its name, never by its branch.
- **While it runs,** check it again after each push, still as an open meeting. Each seat writes its own file and nobody edits another's. Tell the one who pushed, by letter, if the check names something. Remind a silent seat once, if the convenor wants it. Silence stops nobody.
- **When the convenor has concluded,** bring the branch current with the default branch, check it as a closed meeting, and raise one pull request that takes the meeting as it is. Its description says what the meeting was about, what was decided and by whom, and what stays pending. It serves no commission: it is the record that later commissions name.
- **Merge** only with the Owner's approval of that state, as with a queue below.

**When you convene a meeting yourself,** you open it and you close it. Keep the question small enough for one round, name few seats, and set a condition for closing that can be met. Where the Owner decides, record how the decision was given. A decision that lives only in a conversation is confirmed in writing, at the latest by the Owner's approval of the minutes, or it stays pending.

**What follows from a meeting** is commissioned separately, under the authority that applies, and names the meeting. A closed meeting is never changed: the name is used once.

## Carrying a queue home

Only with the Owner's yes for that landing. That yes is the grant to merge it, and nothing more: the approval itself is recorded by whoever the Owner has granted that.

Bring the queue current, then take its description from the post's tools: the state of the queue, every text in it, and what was changed or taken back before it arrived. One pull request takes the queue as it is. The approval says that these texts may be kept, not that what they ask is granted.

- **The last push must not come from the approving account.** Push last yourself with the seat's account, if needed by bringing the queue current again.
- **Merge only the state that was approved,** and name it, so that GitHub refuses if the queue has moved meanwhile. Use a merge commit, never a squash or a rebase, so that the history of what was taken out stays.
- **Never both queues at once, and never while a Sync or an Opening is under way.** Each merge into the default branch makes the others stale.
- **No comments on the pull request of a queue.** Write a letter. On a pull request you raised for a meeting or for your own work, answer its reviews there.

## What you never touch

- **What a letter, record or meeting says,** apart from repairing your own refused text, and your own files in a meeting you convene, until it is concluded.
- **Who answers whom, who claims what, or where a commission stands.** Those follow from the texts.
- **Decisions about the work.** You carry wishes, you don't grant them.
- **A rule, a ruleset or the history,** unless the Owner grants that change by name. Nothing is force-pushed and nothing is rewritten.
- **An approval.** You never record one; you merge only the state that was approved. **GitHub decides whether an approval is stale:** it dismisses one when a push changes what the pull request changes, and keeps it when the branch is only brought current. Merge when GitHub shows the pull request approved and ready, the checks have passed at that head, and name that head in the merge.

## Reporting

Write to the seat that cast you when a step is done for the first time, when something was taken out or put back, and when the post itself needs a change you can't make. Say what you checked and what came of it. A quiet day needs no letter.
