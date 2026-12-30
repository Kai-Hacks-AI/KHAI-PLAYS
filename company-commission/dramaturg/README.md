# The page of a Dramaturg for the whole Company

*company/112, for the Impresario. State of 30 December 2026, 08:47 Copenhagen. A draft for the Owner. Nothing is raised, nobody is cast. [The remit behind it](../../grounds/a-company-dramaturg.md) isn't for the Critic, an author or a reader.*

**One commit brings the page and its row in the overview:** `2ca34cfa`. **Approving it establishes the Position, with nobody in it.** A casting and any session are decisions of their own.

## Where the decisions stand in the page

| Decided or agreed | Where |
|---|---|
| The remit is rooted in theatre concepts | *Taxonomy*, and the first sentence of *Obligations*: a proposal begins with what a Playwright, a Director or a Performance could do |
| It may raise a question by itself, and nobody waits | *Has* |
| **The Owner decides whether a concept changes** (the Skill says *govern*) | *Owner* |
| **It frames the evaluation of a Pattern, and somebody else carries it out** (the Skill says *evaluate*) | *Obligations*, with the evidence named beforehand |
| Three people answer for a source | *Obligations* |
| Lessons go to the concept and not to the next author. Each house keeps its own way | *Owner* and *Obligations* |
| It writes no Play and no Pattern and decides no staging | *Loses*, the scene |
| It says nothing about a work before the Critic has met it, and its notes stay with it | *Loses*, the first look |

**No sentence gives a permission.** The overview says that a page never does. So the page names what the standing owes and what isn't its own, and the two decisions of the Owner stay the source.

## One difference from the commission

It says that the Dramaturg *reads finished work only after the Critic*. The page keeps the joint view of company/109: it may read, and **keeps quiet** until the Critic has met the work. The Critic meets a house once and not every Play, so a Dramaturg who had to wait could learn nothing from most of them. If the stricter form is meant, one sentence in *Loses* changes.

## The way in

The first Rehearsal of the Company is closed, so the page needs one of its own.

| | Pull request | Into | What |
|---|---|---|---|
| 1 | `commission/company-dramaturg` | `repertoire` | the registration, commit `3855c0ed` |
| 2 | `workshop/company/dramaturg/page` | `rehearsal/company/dramaturg` | the page and the row |
| 3, 4 | Closing and Opening | | as for the first three pages |

For 2, from the tip of the new Rehearsal:

```text
git cherry-pick 2ca34cfa089d3b58b37246a1d1a73c628d186436
```

> CAST: the Company has a Dramaturg, and the seat is vacant
>
> Position: Impresario, a new page for the Company | the Dramaturg, with your two decisions in it | for the Owner: does the Company have this Position, in these words?
>
> **It asks what our theatre concepts let people make, and where they stop helping.** You decide whether a concept changes. Whoever tests a Pattern had no hand in it.
>
> Your approval establishes the Position. Nobody is cast in it, and no session starts.

**The Skill stays as it is.** It still says *govern* and *evaluate*. An assignment for this Position has to name the two decisions, until the Skill is taken up by itself.

## Checked

Linux, Node 24, on `repertoire` at `4aaebdb1` with the registration merged: the delivery check for both pull requests, the format of the Position, the template check, the language, and the index without a finding. **Not checked:** Windows and GitHub's own rules. The page was written by this seat and by nobody in a session of their own, as the first three came from a seat.
