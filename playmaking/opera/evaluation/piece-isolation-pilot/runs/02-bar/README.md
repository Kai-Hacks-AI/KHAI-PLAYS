# Late at the bar: Piece trial

**Workable.** Both one-scene Plays use a sober drinker, a bartender, one bottle of spirits, and the bar at closing. Both bottles were independently playable in the masked reading. Both Plays made tonight's custody of the bottle consequential and left its outcome open.

| | A · One More Night | B · Come Round |
| --- | --- | --- |
| Piece template | [Current OPERA reference](../../fixtures/piece-baseline.md) | [Revised candidate](../../fixtures/piece-candidate-revised.md) |
| What a performer can do from the Piece file | Bring up the rye label first, put both thumbs on its worn corners, and inspect the paper seal. | Grip the whisky bottle, twist the cap to break the bridges, and screw it back on with the break still visible. |
| What the Place changes | A shelf hides the rye. Once it clears the narrow counter, both performers can reach it. | The whisky is visible and stays beyond reach. A second request requires walking around the counter, in full view, to stand beside the bartender. |
| What remains open | Kit can take the rye home, or Lou can keep it for one more night after their last shift. | The drinker can come round and ask again, or the two can renegotiate the agreement. Custody and opening the bottle remain live choices. |

The revised Piece file makes an irreversible physical change explicit. The baseline Piece file gives the actor a repeatable, visible test of the seal. Both readers gave 2/2 on all five isolated criteria, including recognition, interaction and effect. They found plausible default homes in both Piece files. Each Plot places the bottle at that home for the opening, so this pair gives no staged instance of the actual placement diverging from the default Place. Both composition readers found the bottle consequential, the opening sobriety explicit, and the choice unresolved. Neither Play assigned private Piece history. The composition readers cite personal motivations or memories in the Plot separately.

The revised scene's reader flagged that a bottle resting at counter height needs a supporting surface if staged literally. The baseline scene also describes placing its bottle on the counter. Both scenes use the counter as a feature of the authored Place. A literal staging needs a surface or a convention that keeps the bottle supported.

## Run evidence

[Commission](commission.md) · [Baseline Play](a/play.md) · [Revised-template Play](b/play.md)

- [Masked Piece reading P01](p01.md) and [masked Piece reading P02](p02.md)
- [Masked composition reading W01](w01.md) and [masked composition reading W02](w02.md)
- [Reading instructions for isolated Pieces](isolated-instructions.md) and [complete Plays](composition-instructions.md)
- [Reading key](reading-key.json) · [Execution record](execution.json)

Both authors received the same commission and the Play, Plot, Persona and Place references from OPERA commit `3ecc0ae8eeae145cbf5f347e466e15831e6ca84a`. The Piece reference was the only input difference. The brief told both authors that all four objects should be usable independently, so this comparison measures the template's contribution above that shared instruction.

Two author processes and four reader processes used Codex CLI 0.179.0 on one Windows host. Each started a fresh ephemeral thread with memory disabled and read-only sandbox settings. The records show one answer and no tool events per process. Each isolated reader saw one Piece file. Their outputs were saved before separate readers saw the corresponding Plays. The model revision was unavailable in the recorded events. This was one matched pair and a simulated reading. The findings demonstrate that the setup works for this kind of trial. The equal verdicts give no template ranking.
