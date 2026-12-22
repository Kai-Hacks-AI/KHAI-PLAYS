# Review of #212 at head cf853be, for the Owner

**Revision reviewed:** `cf853bea3f9567219bee5c0692a95fda6675e07a`, against the collector `repertoire/playmaking.opera/retired-references` at `18f39da`.
**Recommendation:** do not approve. Ask for a narrower revision (below).

Legend: **[V]** verified by me in the repository · **[C]** taken from the PR description, not verified.

## What the change is

- [V] 127 paths under `playmaking/opera/`, 426 insertions and 428 deletions against `18f39da` (`git diff --stat -M 18f39da cf853be`). The description's count of 127 holds.
- [V] The delivery note says the merge `cf853be` "brings in only the two architecture documents" and edits no file of the Dramaturg's. `git diff --stat 67e602b cf853be` shows exactly `architecture/migration-impact.md` and `architecture/seven-collections.md`, additions only. The claim holds.
- [V] `67e602b` changes one file, `skills/khai-playwright/references/pitch-defaults.md`.

## What would block approval

**1. Archived evidence is rewritten in place.** [V] Most of the change is not active material. It edits closed records: the run transcripts under `rehearsals/*/04-runs/` (for example `dramaturgy/04-runs/04-clime-complete.md`, where the recorded lender identity in the Production line is replaced by "the earlier KHAI material", and the verification note's fixture paths are changed), the observations, the captured source snapshot `research-lookup/02-company/sources/…-clime-references.md` (renamed and edited), and the captured fixtures under `02-company/fixtures/` (renamed to `legacy-khai`, several edited). These records say what happened, with what inputs, at the time. Changing them, even to remove a retired name, makes them say something that did not happen.
*Ask:* leave archived run evidence, captured snapshots and fixture paths byte-intact. Record any path correction or historical context in a separate note beside them.

**2. Precise provenance is replaced by prose.** [V] In `material/clime/process/clime.md` the line `Lender: … at c8c56c7…` is deleted; the Day and Terms selections become "draws on the earlier KHAI Weather/Climate package", with no repository, revision or path. The same pattern runs through the Clime and Commons READMEs and Sourcebooks. A link that no longer resolves can be dropped; the identity it carried cannot. The separate Skill commit `67e602b` does the same to `pitch-defaults.md`.
*Ask:* keep repository @ revision, path as unlinked provenance wherever a live link is removed, including in `67e602b`.

**3. Clime's contract changes without verification.** [V] `process/clime.md` loses its two `Uses (required)` selections (Day → Weather, Terms → Climate). [C] The description says this removes "those two edges from the live LORE graph" and that "the offline LORE index was not run". So the graph change is asserted, not shown, and nothing says what a host of Clime must now supply in place of the two required dependencies.
*Ask:* state Clime's revised host contract explicitly, and verify the graph change with the LORE index (before and after, edges and diagnostics), not from the delivery record.

## What I did not verify

- [C] "26 orphaned link labels were fixed in revision 6b": I did not identify "revision 6b" or check the labels.
- [C] That "the scientific encodings remain": I read the Clime and Commons Sourcebook diffs (no `encodings` frontmatter changed) but did not run the LORE index.

## Recommendation

Do not approve `cf853be`. Request a narrow revision: change active Commons and Clime material only; keep archived evidence, snapshots and fixture paths byte-intact with separate context notes; keep precise repository @ revision, path identity unlinked; restate Clime's host contract and show the LORE delta. Keep the Skill reference in its own commit so you can decide it separately.
