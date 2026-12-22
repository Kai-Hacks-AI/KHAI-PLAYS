# Seven collections · Migration impact assessment

Assessment of delivered `main` at `d1fbbafa3c1947fe838edb8c7d2db1e97c7e5e50`, the Clime Opening. The [architecture proposal](seven-collections.md) defines the target boundaries. This assessment gives Delivery the initial move scopes, link edits and acceptance checks. All relocations described here are proposed.

## Inventory by destination

| Intended collection | Current material and proposed disposition |
| --- | --- |
| `patterns/` | `playmaking/opera/material/commons/` and `playmaking/opera/material/clime/` are the two delivered reusable Patterns. Move each six-file directory intact in structure. Their Sourcebooks and Clime's worked binding excerpts travel with them. Pinned legacy Engines, Composites, Misfits and Cultures remain with their lenders. |
| `plays/` | The three delivered Estates are `room-tone`, `the-last-tolt` and `the-last-turn`. Keep their `play.md`, owned material and any Play Sourcebook in place. The Last Turn's Fork and Sourcebook have incoming Commons links to repair. |
| `houses/` | The baseline has no delivered House unit. OPERA's Harbor House and Estate/House examples belong to archived rehearsals. Create a canonical House home when a House is commissioned and link its Repertoire to the material it can use. |
| `productions/` | The Last Tolt's `productions/watching/` contains two Promptbooks, roles, execution and preflight files. It is the first candidate for a Production move. Room Tone's `productions/proposal.md` and `productions/performance/` describe preparation, including four Promptbooks. In-flight separately, `repertoire/the-last-turn/four-invitations` at `7925993` adds four planned Promptbooks. Verify its state again before any affected cutover. |
| `performances/` | The Last Tolt's `performances/watching-2026-12-20/` contains a run account, raw JSONL and run evidence. Room Tone's four captured encounters sit under `rehearsals/four-invitations/` with raw excerpts, a shared source and digest record, self-assessments, and Owner observations. Keep the existing archive intact until the Director reviews how to reference or lodge its four occasions independently. Retain the joint assessment and CASTING proposal as historical development evidence. |
| `publications/` | The baseline has no accepted edition to relocate. Room Tone's `rehearsals/editor-exploration/` holds four sample passages, review and source/treatment notes linked to the four-invitations archive. Keep the samples and their source spans as historical evidence. Use an accepted edition for the first live Publication unit. |
| `playmaking/` | OPERA's two shared foundations, Skills and implementations, evaluations and rehearsals remain in place. The Last Tolt's `workshop/` holds staging development and decision history. Keep it at the recorded paths until the Director identifies any live Production input that needs a separate delivery. Repository infrastructure stays under the current Delivery and KAAL scope. |

Inventory covers tracked material at the baseline and the identified in-flight collector. It groups archived fixtures by purpose. New records and collector changes need another discovery pass at the actual cutover SHA.

## First relocation scopes

Each listed path below is relative to its Pattern directory. The old prefix is `playmaking/opera/material/<pattern>/`. The proposed new prefix is `patterns/<pattern>/`.

| Pattern | Same relative paths at the destination | Address-bearing edits in the move |
| --- | --- | --- |
| Commons | `README.md`, `play.md`, `sourcebook.md`, `place/the-governed-pool.md`, `plot/a-draw-is-called.md`, `pitch/in-sight-of-the-next.md` | `README.md` and `sourcebook.md`, plus the two exact consumer files listed below. |
| Clime | `README.md`, `play.md`, `sourcebook.md`, `process/clime.md`, `bindings/barrowgate.md`, `bindings/hot-evening-venue.md` | `README.md` and `sourcebook.md`. Both bindings move with the Process, so their relative targets remain valid. |

### Commons live links and LORE

- `plays/the-last-turn/place/the-fork.md#holds` has the required selection `../../../playmaking/opera/material/commons/place/the-governed-pool.md#holds` and a navigation link using the same prefix to `play.md`. Replace that prefix with `../../../patterns/commons/`. Preserve the selection mode and fragment.
- `plays/the-last-turn/sourcebook.md#line-of-work` has navigation to `play.md` and the Pool's `#holds` using `../../playmaking/opera/material/commons/`. Replace that prefix with `../../patterns/commons/`. Preserve the historical Opening SHA in the prose and all four Last Turn encodings, claim addresses and publication identities.
- Commons' `README.md` has a host-side link example at `../../playmaking/opera/material/commons/place/the-governed-pool.md`. The corresponding future example uses `../../patterns/commons/place/the-governed-pool.md`. Rebase the README's relative links into OPERA's `foundations/` and `skills/` by replacing `../../foundations/` and `../../skills/` with `../../playmaking/opera/foundations/` and `../../playmaking/opera/skills/`. Apply the foundation-link rebase in Commons' `sourcebook.md` too.
- In the Commons Sourcebook's YAML, change only the Pattern prefix on the five `encodings[].target` values for Pool `#shown`, `#holds`, `#offers`, `#withheld`, and Plot `a-draw-is-called.md#stage`. The existing `basis` entries still point to `playmaking/opera/foundations/common-pool-governance.md`. The three shared claims, Ostrom publication ID, and encoding fragments remain stable.

The Commons README's original statement that The Last Turn was a draft predates #198. Treat a prose refresh as a separate review item. The relocation allowance below covers links and address strings.

### Clime live links and LORE

- Clime's `README.md` links to the Skill's LORE guide using `../../skills/`. Rebase it to `../../playmaking/opera/skills/`. Its repository-root foundation query example already names the stable path.
- Clime's `sourcebook.md` links to the assessment with `../../foundations/`. Rebase it to `../../playmaking/opera/foundations/`. Change the prefix on the two YAML targets `process/clime.md#terms` and `process/clime.md#run`. Keep their `reference-and-design` and `decision-before-attribution` fragments, and the two `basis` claim addresses in `playmaking/opera/foundations/weather-and-climate-evidence.md`.
- `play.md#company` selects the whole Process. Barrowgate selects `#day`, `#terms` and `#run`. The hot-evening venue selects `#day` and `#terms`. Those selectors remain relative inside the Pattern. Day and Terms retain their distinct lender addresses `lender:khai-legacy/packages/engines/weather/process_weather.md` and `lender:khai-legacy/packages/engines/climate/process_climate.md`, with revision `c8c56c7e843eac2eb33709d06ad1d7aca4dd8c00`. The reviewed baseline has no live consumer outside the Clime directory.

The prefix map applies to each moved `authored:` address and the `decision:` addresses on the two moved Sourcebooks. It preserves all fragments. There are no claim declarations in the two moved Sourcebooks. Claims, researcher and publication identities, lender revisions, deliberately pinned GitHub URLs and archived BASS and Dramaturgy fixtures retain their addresses. The Skill's current LORE tests include synthetic paths under `playmaking/opera/material/`. Preserve their historical path coverage and add a new-root case in the later tooling change.

## Validation before and after each move

The shipped build and query scripts were run on the pinned baseline with the three lender scopes `packages/composites/clime`, `packages/engines/weather` and `packages/engines/climate`. The index covered 125 documents, 846 nodes and 749 edges, with zero diagnostics. The four metadata coverage gaps were the Clime, Weather and Climate legacy references and The Last Tolt's Sourcebook. A separate build without the lender reported the two unavailable constituent addresses. These counts describe the baseline only.

| Query and direction | Observed baseline and required result after mapping |
| --- | --- |
| Commons Pool `#holds`, forward | Reaches only the shared `bounded-access-and-allocation` claim and Ostrom's 2010 publication from this selection. A whole-Pool query reaches all three Commons claims. |
| The Fork `#holds` and The Last Turn Play, forward | The Fork reaches Pool `#holds`, allocation and the Play's `timed-gate-turns`. The full Play also reaches `successive-users-observe-turns`. Neither inherits the Pool's `subtractable-use` or `monitoring-and-response` claim. |
| Three Commons claims, reverse | Allocation reaches the Holds encoding, the Pattern and The Last Turn. The other two claims continue to reach Commons material while excluding The Last Turn. |
| Clime `#day`, `#terms` and `#run`, forward | Day reaches only Weather of the two Engines and no scientific claim. Terms reaches Climate and `dated-climate-reference` with its WMO publication. Run reaches `event-attribution` and DOI `10.17226/21852`, excluding Terms, its claim and both Engines. |
| Both Clime bindings, forward | Barrowgate reaches both Engines and both claims. The hot-evening venue reaches both Engines and the dated reference while excluding `#run`, the attribution claim and its publication. |
| Two Clime claims, the attribution DOI and both Engines, reverse | The dated reference and both Engines reach both examples through the applicable sections. The attribution claim and DOI reach Barrowgate and exclude the hot-evening venue. Weather's reverse trace reaches Day. Climate's reaches Terms. |

1. On the exact pre-move and candidate revisions, run `build-lore-index.ts --repo <repo> --revision <full-sha> --lender <snapshot-json>`. Supply the same lender to each build. Use `query-lore.ts --index <index> --kind authored|claim|publication --key <address-or-id>` for the table. Use repository-relative addresses without the graph's `authored:` or `claim:` prefix when passing a key. Save the generated outputs as review evidence outside the canonical holdings.
2. Compare definite and optional sets, relevant edge endpoints and kinds, encoding IDs, and unresolved addresses in both directions. Normalize only the approved path map. Verify the same coverage classifications and exclude unused paths from both reachability sets. Run the existing optional-selection fixture as a regression check. Rebuild once without the lender to confirm the same two explicit unavailable addresses.
3. Use a no-rename diff to check exact deletions and additions. Compare blobs for all files outside the allowed link edits and inspect link-only diffs for the rest. Resolve every mapped Markdown path and fragment at the candidate revision. Re-run the Playwright structure checker on moved authored objects and the affected Fork. Confirm shared foundation blobs, pinned evidence and unrelated Play and archival bytes match the baseline.

## Delivery handoff

After architecture approval, the Impresario coordinates timing with the Flyman. Rigging must establish the new unit scopes and verify effective protections before a collector uses them. Commons needs one atomic move with exactly its six source paths, six destination paths and the two in-place Last Turn consumer files. Clime needs a later move with exactly its six source paths and six destination paths. The current checker counts both sides of renames, so each needs its own base-authorized, single-use scope if moved atomically. Require independent Owner approval and keep normal freshness and status rules. Record the recovery baseline and expire each allowance after Opening.

Recheck or synchronize the active Last Turn collector under the checker its base carries. Later Production and Performance moves must also account for Room Tone's linked Promptbooks and captured-run provenance, and The Last Tolt's pinned Watching Production and raw digest. Treat those as later scoped moves. Here the two proposal files remain in the existing OPERA delivery scope.
