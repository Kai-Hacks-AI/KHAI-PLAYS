# Independent SCORE Challenge — PR #36 (Production and Performance Promptbooks)

## Objective

Challenge whether PR #36's revised OPERA skills (`khai-director`, `khai-impresario`, `promptbook.md`, `system.md`, `pitch.md`) reliably govern production preparation and enactment through two HACKS Promptbooks—without numerical staging limits or additional commissioning context.

- **Skill revision rehearsed:** Commit `79283df411344f1ba32fcc00948ce74e239b9cdf` (*Rehearse production and performance authority with HACKS*), prior to the later System integration-boundary clarification (`768b013`) and the follow-up clarifications committed with this rehearsal.

## Immutable Inputs (Verified in [inputs.sha256](inputs.sha256))

- **Frozen Plays (from PR #34, 29 files):**
  - [*Capulet’s Orchard*](../../house-repertoire-challenge/02-company/capulet-orchard/play.md) (14 files)
  - [*The Passing Moment*](../../house-repertoire-challenge/02-company/the-passing-moment/play.md) (15 files)
- **Frozen House (from PR #34, 10 files):**
  - [The Iron Cistern Players](../../house-repertoire-challenge/02-company/iron-cistern-players/house.md)
- **Existing Transposed Production Promptbook (from PR #36, unmodified, 1 file):**
  - [transposed.md](../../production-performance-promptbooks/01-setup/transposed.md)

## Isolation Architecture (8 Fresh Subagent Contexts)

1. **Phase 1 — Preparation (4 independent Preparing Directors, 2 per Play, identical inputs per Play):**
   - `capulet-orchard-a` & `capulet-orchard-b`
   - `the-passing-moment-a` & `the-passing-moment-b`
   - Each receives ONLY PR #36's revised `khai-director` skill and references, the unmodified `transposed.md`, its assigned frozen Play, and `iron-cistern-players/`. No numerical staging limits, no prescribed selections, no access to PR #36's existing rehearsal or PR #34's prior productions.
   - Each outputs `selection.md` and `performance-promptbook.md` under `02-company/<prod-id>/`.
2. **Freeze Issued Promptbooks:** Record SHA-256 checksums of all four `performance-promptbook.md` files in `issued-promptbooks.sha256` before enactment.
3. **Phase 2 — Enactment (4 fresh Enactment Directors, 1 per Production):**
   - Each receives ONLY PR #36's `khai-director` skill (`Enact the Production`), its assigned `performance-promptbook.md`, and the canonical Play/House files linked by that Performance Promptbook.
   - Strictly excluded from `transposed.md`, `selection.md`, and all other Productions or Performances.
   - Each outputs a raw Performance transcript + Enactment Director's note under `04-runs/`.
4. **Phase 3 — Side-by-Side Review:** Compare all four Productions and Performances, verify all checksums (`inputs.sha256` and `issued-promptbooks.sha256`), and classify divergences across artistic freedom, ambiguous commissioning instructions, incomplete handoffs, and skill shortcomings.
