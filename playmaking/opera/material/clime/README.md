# Clime · Composite and host interface

[Clime](play.md) offers the [Clime Process](process/clime.md). Weather supplies the immediate atmospheric load and Climate supplies the standing regime. Clime relates them at a place where somebody needs to make a decision. A host Place names what can be seen and what a record can establish. A host Plot makes acting or waiting cost something.

| Selection | What the host supplies | What the selection reaches |
| --- | --- | --- |
| [Day](process/clime.md#day) | The live load, when and where it is observed, and a visible or measurable effect. | The pinned Weather Process. |
| [Terms](process/clime.md#terms) | A dated climate reference, a separate local design or practice, and evidence of how that arrangement behaves here. | The pinned Climate Process and the claim about a dated climate reference. |
| [Run](process/clime.md#run) | Dated observations, their comparability and limits, and a choice that cannot wait for the full analysis. | The claim about event attribution and the evidence it requires. |

Use the whole Process when all three parts apply, or write a required selection in the host section that owns it. A Run-only binding supplies its own observations and comparator. Selection of Weather or Climate alone can also go directly to the respective Engine, with the same declared lender. [Weather anchor](https://github.com/ChBrain/khai/blob/c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00/packages/engines/weather/process_weather.md) · [Climate anchor](https://github.com/ChBrain/khai/blob/c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00/packages/engines/climate/process_climate.md)

The [Barrowgate binding](bindings/barrowgate.md) takes all three parts. Receding water makes limited trading available at the same moment the record makes tomorrow's decision harder. The [hot-evening binding](bindings/hot-evening-venue.md) uses Day and Terms in a different place with a different choice.

## Check the selected dependencies

Build the LORE index against a full commit containing this material. Supply a lender snapshot with the name `khai-legacy`, a local checkout of `ChBrain/khai`, revision `c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00` and scopes `packages/engines/weather`, `packages/engines/climate` and `packages/composites/clime`. Use the existing script and confirm that the snapshot matches the declaration in the Process. [LORE index instructions](../../skills/khai-dramaturg/references/lore-index.md)

Query the three fragment addresses and both binding files with `--kind authored`. Day reaches Weather. Terms reaches Climate and `dated-climate-reference`. Run reaches `event-attribution`. Barrowgate reaches both claims and both Engines. The hot-evening binding reaches both Engines and the dated reference while its trace excludes the attribution claim.

Query the two claims in `playmaking/opera/foundations/weather-and-climate-evidence.md` with `--kind claim`. The reverse trace from `dated-climate-reference` reaches both examples via Terms. The reverse trace from `event-attribution` reaches Barrowgate via Run and excludes the hot-evening example. The forward trace from each claim identifies its publication.

With the snapshot supplied, the lender anchors can resolve while the three legacy reference files still report a metadata coverage gap. With the snapshot absent, the index reports an unavailable lender for the two constituent links. See the [Sourcebook](sourcebook.md) for what the verified claims cover.
