# Evolution Notes — Concrete Skill Shortcomings Surfaced in PR #34

Per rehearsal boundaries, no skill files were modified during this rehearsal. The items below record concrete shortcomings surfaced directly by challenging PR #34 with two classical Plays and a non-equipment Post-Apocalyptic House at 50%.

## 1. `khai-director/SKILL.md` and `references/system.md`
- **Clarify Place composition and substitution under the staging limit (open design question):** Both Directors independently refused diegetic `Place` substitution at 50% and improvised two-layer venue nesting. Review needs to decide—before changing any skill—what the staging limit *should* permit for selection, substitution, and modification of a `Place` (e.g., whether venue nesting is 50% selection, and whether diegetic Place substitution belongs at 50%, requires a higher threshold, or needs a distinct mechanism).
- **Clarify partial adoption / subordination of a House object:** State whether a Director may adopt a House `Position` or `Process`'s physical staging mechanics while suppressing its conflicting institutional `Orders`—or whether that must be logged as a local staging adaptation of House stock.
- **Address anachronistic external Processes at 50%:** Clarify how a period/literary cast should register compatible external House Processes (sensory reaction without anachronistic vocabulary vs. open translation).
- **Add Pitch-collision precedence and a lightweight Selection Record reference:** Define how concurrent scoped Pitches arbitrate overlap on a single beat, and provide a short reference schema for the production selection record (Selected Sources, Deliberate Omissions, Pitch Scopes, Refused Substitutions / Staging-Limit Collisions).

## 2. `khai-impresario/SKILL.md` and `references/repertoire.md`
- **Broaden Director handoff beyond Promptbooks and Pitches:** Update `khai-impresario/SKILL.md` (*"offer relevant Promptbooks and Pitches"*) to explicitly include reusable House-owned KHAI stock (Places, Pieces, Processes, Positions) alongside Promptbooks and Pitches.
- **Provide a `references/house.md` template and non-Pitch layering guidance:** Document the expected structure of `house.md` and clarify how Play-agnostic House `Piece` files handle `## Place` and `## Owner`.

## 3. `khai-playwright/references/play.md` and `references/plot.md`
- **Align `plot.md` with `play.md`'s speech-sample instruction:** Add a one-sentence note in `references/plot.md` stating where literary-register direction and speech samples belong within `TO CAST` (both independent Playwrights had to improvise a subheading under `## Action`).
- **Make `voice` YAML discoverable across object templates:** Mention the optional file-level `voice` frontmatter field (and whether free-text descriptive phrases are expected) in `khai-playwright/SKILL.md` or the object references, not only inside `references/play.md`.
