# Clime · Composite and host interface

[Clime](play.md) offers the [Clime Process](process/clime.md). The host supplies the immediate atmospheric load and a dated reference for the standing regime. Clime relates them at a place where somebody needs to make a decision. A host Place names what can be seen and what a record can establish. A host Plot makes acting or waiting cost something.

| Selection | What the host supplies | What the selection reaches |
| --- | --- | --- |
| [Day](process/clime.md#day) | The live load, when and where it is observed, and a visible or measurable effect. | The authored Day conditions. |
| [Terms](process/clime.md#terms) | A dated climate reference, a separate local design or practice, and evidence of how that arrangement behaves here. | The claim about a dated climate reference. |
| [Run](process/clime.md#run) | Dated observations, their comparability and limits, and a choice that cannot wait for the full analysis. | The claim about event attribution and the evidence it requires. |

Use the whole Process when all three parts apply, or write a required selection in the host section that owns it. A Run-only binding supplies its own observations and comparator.

The [Barrowgate binding](bindings/barrowgate.md) takes all three parts. Receding water makes limited trading available at the same moment the record makes tomorrow's decision harder. The [hot-evening binding](bindings/hot-evening-venue.md) uses Day and Terms in a different place with a different choice.

## Check the selected dependencies

Build the LORE index against a full commit containing this material. [LORE index instructions](../../skills/khai-dramaturg/references/lore-index.md)

Query the three fragment addresses and both binding files with `--kind authored`. Day reaches no scientific claim. Terms reaches `dated-climate-reference`. Run reaches `event-attribution`. Barrowgate reaches both claims. The hot-evening binding reaches the dated reference while its trace excludes the attribution claim.

Query the two claims in `playmaking/opera/foundations/weather-and-climate-evidence.md` with `--kind claim`. The reverse trace from `dated-climate-reference` reaches both examples via Terms. The reverse trace from `event-attribution` reaches Barrowgate via Run and excludes the hot-evening example. The forward trace from each claim identifies its publication.

The earlier Weather and Climate packages are credited in the [Sourcebook](sourcebook.md).
