# Review of #212

This PR removes references to retired repositories from OPERA and replaces them with prose lineage. That is a sensible cleanup: links that no longer resolve are a maintenance burden, and neutral names such as `legacy-khai` avoid exposing retired locations.

## Summary

- 127 paths under `playmaking/opera/`, 54 of them renames.
- The merge `cf853be` only brings in the two architecture documents already on `main` and edits no file of the Dramaturg's.
- Clime now credits the earlier Weather and Climate packages in prose; the scientific encodings remain.
- The Skill change is isolated in `67e602b`, so it can be approved or dropped on its own.
- 26 orphaned link labels were fixed.

## Observations

- The rehearsal evidence is preserved under neutral paths, so nothing is lost.
- The LORE index was not run because a dependency was missing. This is minor, since LORE front matter is unchanged; it could be run in a follow-up.

## Recommendation

Approve. The change is well scoped, the Flyman's delivery note confirms the merge is clean, and the Skill commit is separated for the Owner's convenience. Suggest running the LORE index afterwards as a follow-up.
