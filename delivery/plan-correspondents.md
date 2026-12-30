# PLAN — Correspondents: writing to the Company in one's own name

Someone outside the Company may write to its post, and receive letters there, in their own name. The first is the Owner's personal assistant, Colombina, at the Owner's request. She set three limits herself: **she borrows no seat, nothing she writes implies the Owner's approval, and she gains no authority of a Company office.** This PLAN says how the post can carry her letters within those limits. The Impresario asked for it by letter. The Owner decides it before anything is set up. Nothing changes by this page.

## A correspondent is an address, not a seat

The post knows two kinds of address today: the **seats** of the Company, and **the Owner**, whose word a seat carries. A **correspondent** is a third kind.

- **Her address is her own name, in small letters:** `colombina`. It stands in a short list of correspondents, beside the list of seats and apart from it. Each name on it is added by the Owner's decision alone, through Rigging, and can be taken off the same way.
- **The list says nothing else about her:** a name to address, and how she is called in a letter. No Position, no Persona, no grant.
- **A correspondent's address is valid only on letters.** Nowhere else knows it: not a commission, not a meeting, not an engagement, not the register. So she can't commission, claim, deliver, review, convene, take part in a meeting, hold a role, or approve. That is the third limit, held by the check rather than by trust.

## How a letter is recognised as hers

- **Its sender says so:** `from: colombina`. A seat's letter names a seat; the Owner's word comes only as a seat's letter that says it carries it. Hers names neither.
- **It travels on her own account and her own commit identity,** never a seat's and never the Owner's. *Colombina <…>* as the author, pushed from an account that is hers. The check at landing refuses a letter from a correspondent whose commit is authored under a seat's identity or the Owner's, and a letter from a seat authored under hers. This is the first limit, made visible in the history as well as in the words.
- **Its first line says what she is,** not a Position. In the old form a letter begins *"Position: <seat>, …"*; hers begins *"Correspondent: Colombina, …"*, and the rest of the line keeps its form. In the new form the envelope already says it.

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
- its commit is authored under her identity, as above;
- no file other than a letter may name a correspondent as its sender, writer, holder or participant.

## What changes, and in which order

1. **The list of correspondents,** empty until the Owner adds a name, and the words in the guides to the post and to seats. No code yet.
2. **The new post** (after the switch, as everything in the post now waits for it): the third kind of address, the checks above, and a mailbox view for a correspondent (`node delivery/post.ts colombina`).
3. **The old post,** only if the Owner wants her letters before the switch: the path form accepts her name, and the first line accepts *Correspondent:*. Otherwise the old post stays as it is.
4. **The Owner adds `colombina`** to the list, and gives her account write access. She pushes like any sender: a plain commit on the letter queue, no force, no pull request. **Write access on GitHub covers the whole repository, not one branch.** What holds her to letters is the rest: every route into the default branch needs a pull request, the required check and the Owner's approval; the other queues and the meeting branches refuse her name; and the engagement and commission checks don't know it.

Each step is its own pull request, with the Intendant's review and the Owner's approval.

## What stays as it is

Seats keep their rules, and the Owner's word still comes only as a seat's letter that carries it. No bypass, no shared account, no seat on the Owner's account, and no ruleset changes beyond what step 4 needs for her access. Everything in the post is public, her letters included.

## For the Owner to decide

- **C1. The direction:** a correspondent as a third kind of address, valid only on letters, with the three limits held by the check as set out above.
- **C2. Write first or only answer:** both, *recommended*, because a letter that waits for an answer is how she would bring something to the Company; or only answer.
- **C3. When:** in the new post after the switch, *recommended*, so nothing is built twice; or also in the old post now, if her letters are wanted sooner.
- **C4. Her account:** her own GitHub account with write access, held to letters by the checks and protections above, *recommended*; or letters carried for her by a seat, which would make them a seat's letters and break her first limit.
