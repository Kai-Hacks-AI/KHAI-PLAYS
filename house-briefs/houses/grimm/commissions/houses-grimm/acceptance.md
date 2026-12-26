---
title: "Acceptance of the Grimm House"
language: en
unit: houses/grimm
commission: houses-grimm
expected_documents: 4
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts houses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts houses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts houses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts houses/grimm/personas/wilhelm-grimm.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection houses/grimm/house.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection houses/grimm/personas/jacob-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection houses/grimm/personas/wilhelm-grimm.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . houses/grimm/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope houses/grimm --scope patterns
  unit: >-
    node check-unit.mjs houses/grimm --repo . --revision <full sha> --package-dir <tools> --kind house
    --allow-new-form --expect-legacy-gaps 1 --expect-file houses/grimm/house.md --expect-file houses/grimm/personas/jacob-grimm.md --expect-file houses/grimm/personas/wilhelm-grimm.md --expect-file houses/grimm/sourcebook.md
  loan: git diff --exit-code <lender sha> HEAD -- houses/grimm/personas
---

# Acceptance of the Grimm House

The commands stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** Both Personas pass the object check and the Persona check. The House page has no type, so these checks do not run on it.

**Language.** The House page and each Persona pass the language check on their own. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs without an error and lists all four files of the House. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes with this folder in place. It must run on the full revision in a clean copy. It starts the tools from the source, through a small folder made for this, so no built package is needed.

**A loan.** In a scratch copy, one of the two Personas is lent unchanged to a Danish Play that names the House as its lender. The file stays the same Git blob, and the language check passes on the Play.

**Reading.** The readings follow the operator's brief and the authorization. Every quoted error has been settled by hand, and the Casting says what stays unknown.

This acceptance covers the finished House. The Casting that brings in these briefs adds no file of the House itself, so the acceptance script does not apply to it.
