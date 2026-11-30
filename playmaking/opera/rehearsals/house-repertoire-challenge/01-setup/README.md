# Independent SCORE Rehearsal — Challenging PR #34 (House Repertoire and Director Selection)

## Objective

Challenge PR #34 (*OPERA — House Repertoire and Director Selection*) with a more ambitious production test than `house-repertoire-selection/`:

- Author independent adaptations of Shakespeare's *Romeo and Juliet* and Goethe's *Faust* with **no House information**, explicitly exercising file-level `voice` YAML frontmatter, authored Pitches, Plot speech samples/direction, and complete Bills of Materials (BOMs) distinguishing required from optional material.
- Freeze and checksum all authored files before any House exists ([authored.sha256](authored.sha256)).
- Establish a **Post-Apocalyptic House** whose Repertoire holds reusable KHAI objects **beyond theatrical equipment** (Places, Pieces, Processes, Positions, and Pitches) and links both frozen Plays by reference.
- Have two independent Directors (in separate fresh contexts, at a **50%** Human staging limit, without prescribing which assets to select) stage each Play in a **genuinely post-apocalyptic production environment**, selecting and omitting from both the Play BOM and the House Repertoire while strictly distinguishing **selection**, **omission**, and **modification**.
- Verify that both authored Plays and Estates remain byte-for-byte unchanged, and report what worked, what failed, and which limitations originate from PR #34's skills rather than the authored material.

## Isolation & Boundaries

- Existing PR #34 rehearsal evidence (`../house-repertoire-selection/`) is never modified and is excluded from all Playwright, Impresario, and Director contexts.
- Skills in `playmaking/opera/skills/` and `playmaking/opera/references/` are not modified during this rehearsal.
- No specific House assets are prescribed to the Directors.
- Human staging limit for both runs: **50%**.
- Commissioning briefs are preserved in [commissions.md](commissions.md).
