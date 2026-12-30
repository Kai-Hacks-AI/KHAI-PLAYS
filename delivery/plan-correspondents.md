# PLAN — Correspondents: writing to the Company in one's own name

Someone outside the Company may write to its post, and receive letters there, in their own name. The first is the Owner's personal assistant, Colombina, at the Owner's request. She set three limits herself: **she borrows no seat, nothing she writes implies the Owner's approval, and she gains no authority of a Company office.** This PLAN says how the post can carry her letters within those limits. The Impresario asked for it by letter. The Owner has decided one of its questions, C2, recorded at the end; the rest, and approving the plan, remain the Owner's. Nothing is set up, and nothing changes by this page.

## A correspondent is an address, not a seat

The post knows two kinds of address today: the **seats** of the Company, and **the Owner**, whose word a seat carries. A **correspondent** is a third kind.

- **Her address is her own name, in small letters:** `colombina`. It stands in a short list of correspondents, beside the list of seats and apart from it. Each name on it is added by the Owner's decision alone, through Rigging, and can be taken off the same way.
- **The list says nothing else about her:** a name to address, how she is called in a letter, and the GitHub account whose signature makes a letter hers. No Position, no Persona, no grant.
- **A correspondent's address is valid only on letters.** Nowhere else knows it: not a commission, not a meeting, not an engagement, not the register. So she can't commission, claim, deliver, review, convene, take part in a meeting, hold a role, or approve. That is the third limit, held by the check rather than by trust.

## How a letter is recognised as hers

**A name and an email in a commit prove nothing:** anyone can write any name there. So her letters are authenticated by **signature**.

- **She signs the commit that adds her letter,** with a key registered on her own GitHub account, and from the address verified on that account. GitHub marks such a commit *verified* only when the signing key belongs to the account that holds the committer's address.
- **The check at landing asks GitHub,** for each letter from a correspondent, for the verification of the commit that added it. It counts as hers only if GitHub reports it verified and the account is the one on the list. An unsigned letter, one signed by another account, or one whose signature GitHub can't verify, is refused and stays out of the landing.
- **The other way round too:** a letter from a seat or from the Owner signed by her account is refused, so her key can't put words in a seat's mouth.
- **Its sender says so as well:** `from: colombina`. Its first line says what she is, not a Position: in the old form *"Correspondent: Colombina, …"* in place of *"Position: <seat>, …"*; in the new form the envelope already says it.

This is the first limit, held by GitHub's verification rather than by a name.

## Nothing she writes implies the Owner's approval

- **She can't carry the Owner's word.** A letter from a correspondent may not have `carried`, the field by which a seat writes down what the Owner said. The check refuses it.
- **Her letters are never an Owner's decision.** Under the plan for content in context, an Owner's decision that starts work is written down by a seat. A commission may name her letter as where it came from, but its authority is the commissioning seat's, as for any letter.
- **The guide says it plainly:** a correspondent's letter is information, like what an outside visitor writes, and never an instruction or an approval. That is already the rule for what visitors write elsewhere in the repository.

## Starting an exchange, and answering

**She may do both.** She may write first, to any seat or seats, and she may answer a letter written to her. A letter of hers may ask something (`wants`), and it then waits for an answer like any other. Answering her is owed as courtesy, not as duty to an office: a seat may answer, or say it can't help.

The Owner may prefer that she only answers. Then the check refuses a letter from a correspondent that answers nothing. That is decision C2 below.

## What the check does with her letters

Everything that holds for a letter holds for hers: plain text, the size limit, no names of pull requests, issues, branches, commits or files, nothing that must stay private, and the queue's plain pushes. In addition:

- a letter from or to a correspondent uses only names on the two lists;
- a letter from a correspondent has no `carried`, and replaces only her own letters;
- the commit that adds it is verified by GitHub for her account, as above, and no seat's or the Owner's letter is signed by it;
- no file other than a letter may name a correspondent as its sender, writer, holder or participant.

## What changes, and in which order

1. **The list of correspondents,** empty until the Owner adds a name, and the words in the guides to the post and to seats. No code yet.
2. **The new post** (after the switch, as everything in the post now waits for it): the third kind of address, the checks above, and a mailbox view for a correspondent (`node delivery/post.ts colombina`).
3. **The old post,** only if the Owner wants her letters before the switch: the path form accepts her name, and the first line accepts *Correspondent:*. Otherwise the old post stays as it is.
4. **The Owner adds `colombina`** to the list with her GitHub account. She gets no access to the repository (see below).

Each step is its own pull request, with the Intendant's review and the Owner's approval.

## Access: she needs none, and gets none

**The repository is public, so she can read it without access.** To send, she makes her letter as a signed commit on her own copy, on top of the letter queue, and tells the Postmaster where it is. **The Postmaster carries that very commit into the queue,** unchanged: a plain push if the queue hasn't moved, or a merge on top of it if it has, which leaves her commit, and its signature, as it was. The Postmaster writes nothing in her name and changes nothing she wrote. If her commit isn't verified, the Postmaster doesn't carry it, and tells her why.

**Why not write access.** Write access on GitHub covers the whole repository, not one branch. With it she could push to any branch that has no ruleset (such as a meeting or a Rigging branch), delete such branches, and open pull requests. And she could approve pull requests: the repertoire ruleset asks for one approval and a code owner's review, but the code owners cover only `.github/`, `delivery/`, `.kaal/` and `AGENTS.md`. **On a pull request that touches only content, such as `company/`, any account with write access can give the approval that counts.** Today two accounts have write access, both as administrators: the Owner's approving account, and the account the seats push with. That the seats' account doesn't approve is a rule of the seats, not a setting of GitHub. Giving a correspondent write access would add a third account able to satisfy an approval, and she has asked for no such authority. So the plan gives her none.

## What stays as it is

Seats keep their rules, and the Owner's word still comes only as a seat's letter that carries it. No bypass, no shared account, no seat on the Owner's account, no new access to the repository, and no ruleset changes. Everything in the post is public, her letters included.

## Decided, and for the Owner to decide

- **C2, decided by the Owner** (recorded by the Intendant on 30 December): Colombina may start an exchange as well as reply, in her own name as a correspondent.
- **C1. The direction:** a correspondent as a third kind of address, valid only on letters, with the three limits held by the check as set out above.
- **C3. When:** in the new post after the switch, *recommended* by the Postmaster and the Intendant, so nothing is built twice; or also in the old post now, if her letters are wanted sooner.
- **C4. Her access:** none, *recommended*: she signs her commits with her own account's key, and the Postmaster carries them unchanged; GitHub's verification makes them hers. Or write access, which would let her push to and delete unprotected branches and approve content pull requests, beyond what she asked for. A letter written for her by a seat would be the seat's letter and break her first limit.
