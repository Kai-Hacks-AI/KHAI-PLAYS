# Independent SCORE Rehearsal — Estate and House Decoupling (PR #33)

## Purpose

Verify PR #33 (*OPERA — Decouple Estate from House*) through a fresh, isolated SCORE rehearsal using the actual OPERA skills from the PR:

1. **Playwright** authors one short Play (*The Wager of the Moment*) from the wager scene in Goethe's *Faust I* (*Studierzimmer* II) with no House information.
2. **Freeze** records SHA-256 checksums of the material inventory, Sourcebook, and all authored Play files in [authored.sha256](authored.sha256) before any House exists.
3. **Impresario** establishes two contrasting Houses whose Repertoires both link to the same frozen [play.md](../02-company/wager-of-the-moment/play.md), declaring each House's production practices, resources, and available Pitch.
4. **Directors** stage the Play in two separate, fresh subagent contexts. Each Director receives only the frozen authored files, its assigned House declaration and Pitch, and the same Human staging limit of **50%**. Neither Director sees the other House or PR #33's existing rehearsal (`estate-house/`).
5. **Review** compares the raw Performances, traces visible staging differences to each House's declaration, Pitch, or Promptbook, confirms both Repertoires resolve to the same Play, verifies `authored.sha256` integrity, and reports how skill wording—especially `Estate`—shaped the work.

## Frozen Authored Snapshot

- Play entry: [play.md](../02-company/wager-of-the-moment/play.md)
- Checksums: [authored.sha256](authored.sha256) (10 files, recorded prior to Impresario invocation)
- Human staging limit for both runs: **50%**
