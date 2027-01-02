# The Board, computed by hand — a specimen of 1 January 2027

This is the first Board of the Company, computed by hand for the Owner as the meeting on expected work decided, and kept as a **dated specimen**. It is not kept up to date. Later Board pages are computed on demand, and nobody maintains them through pull requests.

It was computed at **2027-01-01 00:28 UTC**, from the default branch, the letter queue, the commission queue, the engagement queue and GitHub's review state at that moment. By the time anyone reads it, several entries have moved on.

## The Owner's observations on it

- **The Board is a projection, not an authority.** Decisions remain in the records they came from.
- **Uncertainty is a legitimate result.** The Board never silently resolves records that disagree.
- **A decision is not its executability.** An approval can exist while landing remains prohibited.
- **Later Board pages are generated on demand,** not maintained through individual pull requests.

## The Owner's page, as computed

**Decisions due from the Owner now: none.**

- **Letters:** none waits in the Owner's mailbox.
- **Engagements:** none waits for approval. Each role's last line is an approval or a replacement.
- **Meetings:** none waits for a decision.
- **Pull requests:** none has reached the Owner's turn.

**Coming to the Owner after the Intendant's review:**

| Pull request | What | Who is next | From which record |
|---|---|---|---|
| #822 | the Flyman: the floor before the call | Intendant, first review | GitHub: no review yet |
| #828 | the records of two sessions in the chair | Intendant, then the Owner | its first line: "for Intendant: review and seek fresh Owner approval" |
| #737 | the record of the Critic round's marks session | Intendant, then the Owner | its first line: "for the Owner: the record"; GitHub: no review |

**Waiting on others:**

| Pull request | Who is next | Why |
|---|---|---|
| #820 | Stage Manager | the Intendant held final approval until the delivery guide and the expected-work conventions had landed. Both had landed by then, so the description is refreshed and the branch brought current |
| #825 | Fly Floor | reviewed: "bring it current in the agreed landing order and return for approval" |
| #721 | Impresario | on hold: a current branch, Tech Table's PASS and evidence from a merge-queue run |
| #821 | Stage Manager, Critic | a draft Opening: waits for its Generalprobe, the Critic's judgements and the Closing |
| #814 | Stage Manager | waits for revision and a renewed approval. See the correction below |

*Note added on review:* the entry for #721 names Tech Table's PASS as the record asked for it. Tech Table had been retired by then, so that requirement was already stale. The entry stays as it was computed, because the Board shows what the records say, and here the record lagged behind the Company.

**Uncertain, because the records disagree:**

| Pull request | GitHub says | The Intendant says | Shown as |
|---|---|---|---|
| #823 | approved, behind, so it looks ready to land | a correction: "hold landing until the Preview Panel confirms that exact head holds" | both, **uncertain**: a decision exists, and landing is held |

**From before the cutoff:** #631, the first landing of the commission queue. The Postmaster has held it as a draft since 29 December, because the Owner asked for the commission queue to be redesigned first. Nothing but a comment says so.

## The correction

The page first showed #814 as uncertain, with an approval that stood on a draft. That was wrong. The Stage Manager had noted on the pull request that the Generalprobe changes after the preview, so the recorded yes does not carry over, and the changed page asks for a new one. The page was computed from first lines only, and the later note overruled the first line. **A Board reads the latest word on a record, not only its first line.**

## What computing it taught

1. **Prose hides whose turn it is.** The Intendant held #820 "until the delivery guide and the conventions land". Both had landed, but no record said that the hold was over, and only reading and comparing showed it. Since the conventions landed, a review that passes a matter on says `for <seat>: <action>` in its first line. The reviews above were written before that.
2. **GitHub alone misleads.** #823 shows as approved while a correction holds it. Without "show both", the Board would call it ready to land.
3. **The order of landing lives only in letters.** "In the agreed landing order" points to the Impresario's letters, not to a record.
4. **A draft carries a meaning that no field states:** held for a redesign, or held for a revision.
5. **The post tool lists one taken-back letter three times** when it shows the Owner's mailbox. That is a fault in the tool, not in the records.
6. **The cases the Impresario named:**
   - **The Flyman's registration, approved three times before it could land.** Each approval went stale because another landing moved the default branch first, and the order of landing stood in no record.
   - **An application waiting for the Owner.** There was none at the moment. The evening before, the Stage Manager's was accepted at 21:30 and approved at 21:32.
   - **A text back from review.** #823 is one, and the same case as the disagreement.

What the Board needs comes from the records the seats already keep, made a little more exact where computing them ran into guessing. It adds no new administration.
