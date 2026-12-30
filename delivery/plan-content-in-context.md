# PLAN — Content in context: closing by landing, and one-way links

Every piece of delivered content can be understood from the default branch alone, together with the correspondence around it: why it exists, who asked, what was said, who decided under what authority, what was accepted, and how it ended. This PLAN says how. It carries out decision 2 of the meeting `commission-protocol`, which the Owner confirmed when approving its minutes, widened by the Owner afterwards to all content. It serves commission company/121. The Owner has decided its four questions, D1 to D4, recorded at the end. Building it needs a commission of its own and the Owner's authorization for each step. Nothing changes by this page.

Preview Panel, who built the new post's commission side, was asked before the form was settled. Its answer is taken in throughout and marked where it decided something.

## The principle: links run one way

```
  letter ──┐
  meeting ─┼──◀ commission ◀── closing record, landed with the work
  commission ┘

  closing record ◀── decision record, both landed with the work
```

- **A link is written once, in the newer thing, and points back.** A commission names where it came from. A closing names the commission. Nothing earlier is ever changed to point forward.
- **The way forward is found by search.** "Which commissions came from this meeting?" is answered by looking for what names it. Nobody keeps a list. The post's tools already work this way for threads of letters.
- **The newest record names what it rests on.** A decision is taken after the work was closed for acceptance, so the decision record names the closing record, and not the other way round.
- **Why only one way:** nothing that was sent has to change; one fact stands in one place and can't disagree with a copy; whoever writes the newer thing owns the link, so no two files must land together to keep it true; and a link can only name what already exists, so links never run in a circle.

The rules already follow this. An answer names the letter it answers, a pull request names the commission it serves and never the other way round, a delivery names an existing commit, and a meeting names nothing that comes after it. What is missing is a commission's origin, and a closing that lives in the content instead of on GitHub.

## 1. A commission names its origin

**One field, `origin`, in the first record, holding one identity.** Letters, records and commissions already have identities that occur once across all of them, so the tools find out by themselves which kind it names. Three fields, one per kind, would say the kind twice, and the two could disagree. *(Preview Panel.)*

- **It stands beside `part-of`, and says something else.** `part-of` names the larger work this is a piece of. `origin` names what led to it.
- **A meeting is named by a permanent identity in its question.** When a meeting opens, its question gets an identity of its own, a GUID like those of letters and records, and a commission that comes from the meeting names that identity. The meeting's name stays its readable name, for its branch and its folder. *(Owner, D2, as Preview Panel proposed.)*
- **A seat that commissions on its own authority says so with one fixed word,** `origin: own`. An empty field would look like a mistake. *(Preview Panel; the word by the Owner, D3.)*
- **It is required for every new commission.** Commissions from before the switch get no origin. The move stays as it is, because an origin would have to be invented. *(Preview Panel.)*

## 2. A commission closes by landing with its work

**Two records end it, and the whole folder lands together with the accepted work, in the same landing.** Without the earlier records the last ones would point at nothing. *(Preview Panel.)*

1. **The closing record, `closed`, by the commissioner:** this is the version I accept, these are its files, and this is the outcome. The commissioner writes it, not the maker, so a landing can't close a commission from which something is still owed. *(Preview Panel.)*
2. **The decision record, `decided`, by whoever decides the landing:** who decided, under what authority, that this closing may land. It names the closing record. This is the single place where the decision stands, so a reader never has to infer it.

**What the closing record holds:**

- **The accepted files, each with its SHA-256,** not only a commit. A plain copy without Git can check a hash. It can do nothing with a commit. *(Preview Panel.)* The packing list already computes these.
- **The version reviewed and accepted,** as the creation it accepts, so the step from what was made to what was accepted stays visible.
- **The outcome,** in plain words.

**What the decision record holds:**

- **Who decided.** Usually the Owner, who decides what lands on the default branch.
- **Under what authority:** the standing rule by which that seat decides, or the meeting or recorded decision that grants it, named by its identity.
- **Who wrote it down,** where that is someone else. The Owner writes no records, so the Intendant writes down the Owner's decision, as the Intendant already records it by approving on GitHub. The record stands under `carried`, as the record of an Owner's withdrawal already does.
- **Which closing it decides,** by naming the closing record. Through it, the files and their hashes.
- **The decision,** in plain words, and any condition attached to it.

**It is written before the approval on GitHub, and says the same.** Whoever records the decision writes the record, pushes it with the seat's account, and then approves that very head with the approving account, so that the last push and the approval still come from different accounts. The approval on GitHub opens the gate; the record says, in the content, who decided and on what authority. If the two would disagree, there is no approval, and nothing lands.

**Until it lands it counts as proposed.** Otherwise a commission could be closed by a landing that never happens. *(Preview Panel.)* A decision against landing is no record in the landing: the commission is returned or withdrawn in the queue, as today.

**The link stands in the record, not in the work.** A Persona or a Play carries no word about its commission. Whoever looks for the file finds the record that names it. *(Preview Panel.)*

**Where nothing lands, the queue keeps the outcome as today.** An answer, an assessment or a design that ends with a word from whoever asked is its own record, and closes in the commission queue. A withdrawal, and a delivery that was returned, also stay explicit there. A withdrawal stays distinct from a successful closing.

**Several landings for one commission,** such as a Rehearsal and later an Opening: only the last one closes. The earlier ones carry a record that names the commission and the files, without closing it. *(Preview Panel.)*

## 3. Links that live outside the content today

| Today, outside the content | In the content instead |
|---|---|
| `Serves: company/N` in a pull request's description | the closing record, landed with the work, names the commission |
| the packing list in a pull request's description | the closing record names the files and their hashes |
| the approval, on GitHub | the decision record names who decided, under what authority, who wrote it down, and which closing it decides; the approval on GitHub at that head is only the gate |
| a delivery naming a commit | it still does, for those working with Git; the closing adds the hashes for everyone else |
| an Owner's word given in conversation | a letter that records it (section 5) |

The pull request keeps its description for those who review it. It is no longer the only place where the link stands.

## 4. What letters and meetings may name

**The rule today:** a letter names no pull request, issue, branch, commit or file of the repository. Those are machinery. Commissions and meetings are content, and letters already name commissions in practice, which the check allows.

**Proposed:** say so explicitly in the guides. A letter or a meeting may name a letter, a commission or a meeting, by its identity or its name. They still name no machinery. Nothing in the checks changes for this.

## 5. The Owner's decisions become content where a chain begins

A chain must not begin in a conversation that isn't recorded. The first meeting showed why: the Owner's decisions were given in conversation, and the Intendant could not check them until the approval of the minutes confirmed them.

- **A decision of the Owner's that starts work is written down as a letter "for the record",** carried by the seat that received it, as the record of an Owner's withdrawal already is. The commission names that letter as its origin.
- **Or it is decided in a meeting,** whose approved minutes record it.
- **If something must stay out,** because it belongs to a round in which some may not know it, the letter says that something was left out, and only where that harms nothing. *(Preview Panel.)*

## 6. What changes, and in which order

All of it in the new post, after the switch to the new queues, so that nothing is built twice *(Owner, D4)*. The switch and each step below need the Owner's authorization of their own. Each step is its own commission and pull request, with the Intendant's review and the Owner's approval.

1. **The words** (section 4 and 5): the guides say what letters and meetings may name, and how an Owner's decision is recorded. No code.
2. **The origin** (section 1): the field in the first record, required for new commissions, `own` as the fixed word; the identity in a meeting's question, given when it opens, with the meeting check and the guide to meetings changed for it; the views show where a commission came from, and what came of a letter or meeting, by search.
3. **The closing by landing** (section 2), the largest step:
   - the closing record and the decision record, with their fields and who may write each;
   - each route lets through, beside its work, exactly the one folder of its own commission, and nothing else of the queue;
   - **the next number:** while a landing waits, another record may arrive in the same commission. The check looks into the queue once more just before the landing and refuses if a newer record is there. *(Preview Panel.)*
   - the board counts a commission as closed only once the record lies on the default branch. It already counts a record once when the same bytes lie in two places, so the queue needn't be tidied after a landing. *(Preview Panel.)*
4. **The Postmaster's Skill and the guides** take up each step once it has landed.

## What stays as it is

One commission for one piece of work; claiming before working; a delivery naming the version it delivers; nothing that was sent is changed; returning openly, with the reason; zero as a valid answer; the maker's own check kept apart from independent review; and the Owner's acceptance kept apart from the act of merging.

## The Owner's decisions

Recorded by the Intendant on 30 December, each in the Owner's words as given:

- **D1. The direction, accepted:** each new commission identifies its origin, links point back, and the accepted work lands with the closing and decision records. The default branch must show what was accepted, who decided, and under what authority, without Git or GitHub.
- **D2. A meeting as origin:** a permanent GUID is assigned in the meeting's question when it opens, and a commission that comes from the meeting names that GUID. The meeting's name stays the readable name for its branch and folder.
- **D3. A commission on a seat's own authority:** `origin: own`.
- **D4. When:** implementation after the switch to the new Postmaster queues. That sets the order; the switch and each step of the implementation still need the Owner's authorization of their own.
