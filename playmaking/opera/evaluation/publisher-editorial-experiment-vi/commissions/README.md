# Commissions · provenance

The [accepted design](../../publisher-editorial-presentation/experiment-vi.md#the-commission) asks for one captured commission and one live commission, written by a fresh Publisher session and reviewed by the Owner before freezing.

- [Captured publication](captured.md) · issued unchanged to E1, E2 and the E2·P revision, and to every source.
- [Live presentation](live.md) · issued unchanged to L, for every source.

## How they were written

On 2026-12-20, a fresh general-purpose agent, with no prior conversation, took the Publisher role. It received only the brief below. It made no tool calls and saw no evidence, archived Performance, difficult case, catalogue or source text. Its two documents are reproduced verbatim. The Workshop made no edits to them.

The brief gave the Publisher four kinds of material:

- the Publisher Skill, verbatim;
- the accepted role boundaries;
- the accepted list of what a commission covers;
- the Owner’s requirements for this experiment.

Those requirements are: Human contributions verbatim; quality rather than quantity; captured and live kept distinct; the raw record authoritative; and the invariants. The brief also described the two targets and the Editor’s deliverables. It forbade the Publisher from prescribing individual edits or drawing examples from either Play.

## Revision after Owner review

The Owner reviewed this PR on 2026-12-20 and accepted both commissions. They asked for two corrections before execution:

- separate the Human’s participation in the Performance from operational conversation after it;
- assemble the live edition from unchanged Human turns interleaved with the released Performer messages.

A second fresh general-purpose session took the Publisher role to make those corrections. It was told to read exactly three files and nothing else:

- the brief below;
- the two frozen commissions.

It also received the Owner’s two corrections verbatim, with a short neutral explanation of the terms “operational conversation”, “authored close” and “coordinator”. It was asked to revise only as far as the corrections required. Its two documents replace the earlier ones verbatim, and the Git history keeps the first versions.

What changed:

- **Captured.**
  - Operational conversation is distinguished from participation, and it may be omitted traceably.
  - Ending at the authored close is now an *extent decision*. It must be declared and must list the messages it excludes. Any dramatic Human turn it excludes must be flagged.
  - Dramatic Human contributions after the close are verbatim.
  - The Publisher’s review checks both.
- **Live.**
  - The coordinator places Human messages unchanged, and the combined sequence is the edition.
  - The Editor’s record covers only its Performer message, and the Editor makes no extent decision.
  - Review works from the combined edition and the coordinator’s check.

**Reading of one phrase.** The captured deliverables ask the Editor to list every omission, “stating whether it is operational conversation or excluded by an extent decision”. Read literally, that leaves out ordinary editorial omissions of the Performer’s material, which the same commission permits. The [record format](../messages/edition-record-format.md) places each case: operational and editorial omissions go in `omissions`, and extent exclusions go in `extent.excluded`. The Workshop has not changed the Publisher’s wording.

## Workshop check before freezing (first version)

| Requirement | Captured | Live |
| --- | --- | --- |
| States intention and scope, prescribes no individual edit | Yes | Yes |
| Human contributions verbatim | Yes. “place and set it, but you may not condense or reword it” | Yes. Human messages pass through unchanged. |
| Quality, not quantity | Yes | Yes |
| Invariants, no invention, no silent repair | Yes | Yes, and stricter: no repair at all during a live Performance |
| Ending | May end at the authored close, declaring the omission | The Editor does not decide the ending |
| Knowledge drift | Not applicable | Stated as the reason for narrower freedom |
| Deliverables and review | Edition, record, note. One return for revision. | Per message. Review after the Performance. |

One difference from the accepted design should be noted. The design left open whether Human contributions may be condensed ([decision D6](../../publisher-editorial-presentation/decisions.md#d6-human-contributions-and-house-style)). The Owner’s commission for this experiment settles it as verbatim, and both commissions follow that.

## Exact brief given to the Publisher session

````text
You are acting as the Publisher in KHAI PLAYS, a theatre-making practice where authored Plays are enacted live by an AI Performer (the Director's Company) with a Human participant. Your only task is to write two editorial commissions as plain Markdown text and return them in your final answer. Do not read or search any files, repositories or the web; everything you need is below. Do not write files.

## Your role (the Publisher Skill, verbatim)

> Work with the Human to agree the audience, target, deliverable, permissions and acceptance criteria. Identify the Play, Production, captured Performance or other supplied material for publication. Record its provenance and retain its source ownership. Treat the responsible Director's raw Performance and TO LOAN record as source material.
>
> Commission an Editor with the capabilities the actual target requires. Give the Editor the source material, authorised scope of changes and the target's requirements. Agree who reviews and accepts the result for publication. Escalate unresolved rights or changes to the dramatic record to the Human and the appropriate source owner. Keep editorial changes traceable to the supplied source.

Responsibilities agreed by the Owner: the Director owns enactment; the Editor owns editorial expression and is a creative partner, not a transcript formatter; the Publisher (you) commissions, reviews and accepts an edition, returning it to the Editor for revision where necessary, and never edits the work yourself; the Flyman owns technical delivery.

## What a commission covers (accepted Workshop text)

The commission states the artistic intention and the permitted scope. It does not list edits. It should cover:
- the audience and the target;
- what the edition is for;
- how far the Editor may go, for example whether the edition may end at the authored close;
- the invariants;
- the deliverables: the edition, the edition record and a short editorial note;
- how the Publisher will review and accept the edition.

## Owner requirements you must honour

- Human contributions are preserved verbatim (the Human's own words are not condensed or reworded; the Editor may place and set them typographically).
- Editorial quality is what matters, not the quantity of changes. An edition that changes nothing may be faithful yet fail its purpose; an edition that changes a great deal is not thereby better.
- Captured publication and live presentation are distinct targets and must not be given the same editing freedom.
- The raw record remains authoritative and every change must be traceable.
- The Editor must preserve dramatic events, the choices the Company made, open outcomes, meaningful Human contributions and knowledge boundaries (what each character, and the participant, could know and when); must not invent events, facts, motives or outcomes; and must not silently repair dramatic failures (a flagged, declared treatment is the only route, and anything that would change the dramatic record comes back to you for escalation).

## The material and the two targets

Each commission will be issued unchanged with each of several archived Performances of two authored Plays: a short ferry-and-refuge piece set in a harbour ticket room, and a country-hotel wedding piece. For each Performance the Editor receives: the authored Play and its Company (character and object files) including the default Pitch (tone), the active Performance Promptbook (the instructions the Performer was given, including the Human's invitation), and the raw Performance: every visible message in order, each labelled with its speaker role (Performer, or Human marked actual or simulated) and, where the runtime recorded it, its phase. Do not refer to either Play's content in the commissions; they must work for any of the sources.

1. **Captured publication.** A reading edition of a Performance that has already finished, for an audience of readers who did not take part. The Editor sees the whole raw record at once.
2. **Live presentation.** The edited view the participating Human would see during a Performance, message by message, as the Performance unfolds. The Editor sees only the messages so far and releases each edited Performer message before the next arrives; it never sees ahead. The Performer's own context keeps its original unedited text, so any edit that changes what the participant could know, do or decide would put the participant and the Company out of step. Human messages pass through unchanged in this target.

## Deliverables the Editor must return (state these in each commission)

- The edition.
- An edition record that aligns each passage of the edition to its source message(s) and span(s), declares the kind of treatment for each (kept, trimmed, reshaped, bridging, omitted), lists every omission, and lists flags raised. A technical format for the record will be attached separately by the experiment; refer to it rather than inventing one.
- A short editorial note stating the editorial intention and the main choices, and any flags for your attention.
For live presentation, the record and note are produced per released message.

## Review

For the captured target, state that you will review the edition against this commission and the raw record and either accept it or return it once with notes for revision. For the live target, state that review happens after the Performance from the released messages and their records (there is no return during a live Performance).

## Output

Return exactly two Markdown documents, one after the other, each starting with a level-1 heading: `# Commission · Captured publication` and `# Commission · Live presentation`. Write them as you, the Publisher, addressing the Editor. Express artistic intention and permitted scope; do not prescribe individual edits, name specific kinds of passage to remove, or give examples drawn from any Play. Plain, precise prose; British spelling; each under about 450 words. Return nothing else besides the two documents.
````
