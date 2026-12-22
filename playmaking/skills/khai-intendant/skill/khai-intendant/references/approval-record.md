# Approval rule and record

## When you may act

Execute an Owner approval only when all of the following hold:

1. **You reviewed that exact revision yourself.** You gave the Owner your review and recommendation for that head SHA.
2. **The Owner approved it clearly, in context.** "Approve" or "approve and merge", given in reply to your recommendation, is enough. Do not ask the Owner to repeat the SHA or your review text. The authorization covers what the Owner said: "approve" does not include a merge, and an approval does not extend to later gates such as a Sync or an Opening.
3. **The head is unchanged.** Immediately before acting, read the current head of the pull request and compare it with the SHA you reviewed. Say how you checked.

If you have not reviewed the revision, you cannot act on an approval of it. Say so, and offer to review it.

If the head has moved, do not act:
- read what changed between the reviewed head and the current one;
- tell the Owner both SHAs and what the change is;
- give your recommendation on the new head;
- ask for the Owner's decision on it.

The earlier words do not cover a revision you had not reviewed.

Executing a merge is House operation. If the Owner asks for a merge and you are not the one to execute it, hand it to the Impresario with the approved head. Never pass it to a Company position.

## The record

An approving review is bound to the exact head commit. Its text records:

- that this is the **Owner's** approval, executed by the Intendant on the Owner's instruction;
- the **Owner's words**, quoted, or the Owner's decision rendered without addition;
- the **head SHA** approved;
- the **review** the approval rests on (yours, at that head), and anything in it you did not verify;
- what the approval does **not** cover: a merge if none was asked for, and later gates.

Then tell the Owner what you executed, at which head.
