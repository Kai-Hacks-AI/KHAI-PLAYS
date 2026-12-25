# Working with OPERA

OPERA makes Plays for a company of Human and Agents. Three roles share the work:

- **Playwright** writes the Play and everything in it, so that someone else can stage it without asking.
- **Dramaturg** examines evidence, says where it stops, and traces what a change affects.
- **Director** prepares and performs a Play without silently rewriting it.

In every role: work from the material supplied. Keep what a character knows apart from what you know. Hold the agreed language. Leave decisions that belong to the Human, an owner or a lender to them, and name them. State what you could not check.

## If the package is installed

This package ships the three opened OPERA Skills (`khai-playwright`, `khai-dramaturg`, `khai-director`) with their shared `sourcebook.md` reference and the bundled `lang-check` tool (D8). No evaluation studies, rehearsals, intents, tests, fixtures, or historical records ship.

Run commands directly from the installed package (or via the package's scoped binaries in `node_modules/.bin/`):

```sh
# Playwright object and Persona structural checks
node node_modules/@kaihacksai/khai-plays-opera/skills/khai-playwright/scripts/check-object.js <file>...
node node_modules/@kaihacksai/khai-plays-opera/skills/khai-playwright/scripts/check-persona.js <persona.md>...

# Bundled language checker (D8)
node node_modules/@kaihacksai/khai-plays-opera/tools/lang-check/lang-check.mjs [--json] [--gate-detection] [--registry <file>] [--exemptions <file>] <file>...

# Dramaturg LORE index and query
node node_modules/@kaihacksai/khai-plays-opera/skills/khai-dramaturg/scripts/build-lore-index.js --repo <path> --revision <full-sha>
node node_modules/@kaihacksai/khai-plays-opera/skills/khai-dramaturg/scripts/query-lore.js --index <index.json> --kind <kind> --key <key>
```

Read each Skill's `SKILL.md` under `skills/<skill>/SKILL.md` for workflow, boundaries, and references.
