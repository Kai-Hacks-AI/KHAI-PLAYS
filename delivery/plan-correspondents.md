# PLAN — Correspondents: writing to the Company in one's own name

Someone outside the Company may write to its post, and receive letters there, in their own name. The first is the Owner's personal assistant, Colombina, at the Owner's request. She set three limits herself: **she borrows no seat, nothing she writes implies the Owner's approval, and she gains no authority of a Company office.** This PLAN says how the post can carry her letters within those limits. The Impresario asked for it by letter. The Owner has decided two of its questions, C1 and C2, recorded at the end; the rest, and approving the plan, remain the Owner's. Nothing is set up, and nothing changes by this page.

## A correspondent is an address, not a seat

The post knows two kinds of address today: the **seats** of the Company, and **the Owner**, whose word a seat carries. A **correspondent** is a third kind.

- **Her address is her own name, in small letters:** `colombina`. It stands in a short list of correspondents, beside the list of seats and apart from it. Each name on it is added by the Owner's decision alone, through Rigging, and can be taken off the same way.
- **The list says nothing else about her:** a name to address, and how she is called in a letter. No Position, no Persona, no grant, and no GitHub account of her own: the address is hers whatever account or agent the letter travels by.
- **A correspondent's address is valid only on letters.** Nowhere else knows it: not a commission, not a meeting, not an engagement, not the register. So she can't commission, claim, deliver, review, convene, take part in a meeting, hold a role, or approve. That is the third limit, held by the check rather than by trust.

## What makes a letter hers: the letter, and the handoff

**Attribution in the post rests on the post itself,** not on GitHub. Both of the Company's GitHub accounts are used by several agents, so an account or a signature says which account acted, not who wrote. GitHub's account and signature data still document what happened in the repository; they don't decide who a letter is from.

- **The letter names her as its correspondent:** `from: colombina`. A seat's letter names a seat; the Owner's word comes only as a seat's letter that carries it. Hers names neither. In the old form its first line says what she is, *"Correspondent: Colombina, …"*, in place of *"Position: <seat>, …"*; in the new form the envelope says it.
- **Where a seat brings it into the post, the letter records that handoff** in its envelope: which seat brought it. Usually that is the Postmaster. The field is its own, `brought`, and not `carried`, which keeps its one meaning: a seat writing down the Owner's word.
- **Her words are kept as she wrote them.** The seat that brings her letter places her text in the letter unchanged, below the envelope, and adds nothing to it. If she wrote in a form the post can't take, the seat asks her to write it again; it doesn't rewrite her. The check holds the envelope; what the letter says is hers.
- **A seat's letter names no correspondent as its sender, and a correspondent's letter names no seat as its sender.** So her name can't put words in a seat's mouth, and a seat can't speak in hers.

This is the first limit: she borrows no seat, because her letter says it is hers, and says which seat only brought it.

## Nothing she writes implies the Owner's approval

- **She can't carry the Owner's word.** A letter from a correspondent may not have `carried`. The check refuses it.
- **Her letters are never an Owner's decision.** The Owner's authority comes only from an explicit Owner decision, through the established route: recorded by the Intendant, or written down by a seat. A commission may name her letter as where it came from, but its authority is the commissioning seat's, as for any letter.
- **The guide says it plainly:** a correspondent's letter is information, like what an outside visitor writes, and never an instruction or an approval.

## Starting an exchange, and answering

**She may do both,** as the Owner decided. She may write first, to any seat or seats, and she may answer a letter written to her. A letter of hers may ask something (`wants`), and it then waits for an answer like any other. Answering her is owed as courtesy, not as duty to an office: a seat may answer, or say it can't help.

## What the check does with her letters

Everything that holds for a letter holds for hers: plain text, the size limit, no names of pull requests, issues, branches, commits or files, nothing that must stay private, and the queue's plain pushes. In addition:

- a letter from or to a correspondent uses only names on the two lists;
- a letter from a correspondent has no `carried`, and replaces only her own letters;
- `brought` names a seat, appears only on a letter from a correspondent, and is required when a seat brought it in;
- no file other than a letter may name a correspondent as its sender, writer, holder or participant.

## Access

**She needs no access to the repository.** It is public, so she can read it. She sends her letter to a seat, usually the Postmaster, in whatever way the Owner arranges for her, and the seat brings it into the queue with `brought`. The seat's push uses the Company's accounts as any push does; the split between the account that pushes and the account that approves stays as it is.

**She gets no write access, and no approving.** The approvals and merges keep their accounts and their rules: the Owner's approval through the approving account, recorded as the Owner decided, and merging by a seat at the approved head. Nothing in this plan adds an account, changes who can approve, or touches a ruleset.

## What changes, and in which order

1. **The list of correspondents,** empty until the Owner adds a name, and the words in the guides to the post and to seats. No code yet.
2. **The new post** (after the switch, as everything in the post now waits for it): the third kind of address, the field `brought`, the checks above, and a mailbox view for a correspondent (`node delivery/post.ts colombina`), so that what waits for her and from her can be read and passed to her.
3. **The old post,** only if the Owner wants her letters before the switch: the path form accepts her name, the first line accepts *Correspondent:*, and a line *Brought by: <seat>* stands under it. Otherwise the old post stays as it is.
4. **The Owner adds `colombina`** to the list.

Each step is its own pull request, with the Intendant's review and the Owner's approval.

## What stays as it is

Seats keep their rules, and the Owner's word still comes only through an explicit Owner decision on the established route. No bypass, no new account, no new access, no seat on the Owner's account, the split between approving and merging accounts, and no ruleset changes. Everything in the post is public, her letters included.

## Decided, and for the Owner to decide

- **C2, decided by the Owner** (recorded by the Intendant on 30 December): Colombina may start an exchange as well as reply, in her own name as a correspondent.
- **C1, decided by the Owner** (given to the Postmaster directly on 30 December; the Owner's approval of this plan confirms it in writing): a correspondent address, valid for letters. Colombina is named as the sender, and the seat that delivers her letter is recorded in `brought`.
- **C3. When:** in the new post after the switch, *recommended* by the Postmaster and the Intendant, so nothing is built twice; or also in the old post now, if her letters are wanted sooner.
- **C4. How her letters reach a seat:** for the Owner to arrange. The post only needs the seat that brings a letter to record it, and to keep her words as they are.
