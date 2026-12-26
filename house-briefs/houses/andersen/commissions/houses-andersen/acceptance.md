---
title: "Acceptance of the Andersen House"
language: en
unit: houses/andersen
commission: houses-andersen
expected_documents: 3
commands:
  format:
    - node playmaking/opera/skills/khai-playwright/scripts/check-object.ts houses/andersen/personas/hans-christian-andersen.md
    - node playmaking/opera/skills/khai-playwright/scripts/check-persona.ts houses/andersen/personas/hans-christian-andersen.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection houses/andersen/house.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection houses/andersen/personas/hans-christian-andersen.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . houses/andersen/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope houses/andersen --scope patterns
  unit: >-
    node check-unit.mjs houses/andersen --repo . --revision <full sha> --package-dir <tools> --kind house
    --allow-new-form --expect-legacy-gaps 1 --expect-file houses/andersen/house.md --expect-file houses/andersen/personas/hans-christian-andersen.md --expect-file houses/andersen/sourcebook.md
  loan: git diff --exit-code <lender sha> HEAD -- houses/andersen/personas
---

# Acceptance of the Andersen House

The commands stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The Persona passes the object check and the Persona check. The House page has no type, so these checks do not run on it.

**Language.** The House page and the Persona pass the language check on their own. The output must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs without an error and lists all three files of the House. A mistyped scope also ends without an error, so the list must be read.

**The unit.** The acceptance script passes with this folder in place. It must run on the full revision in a clean copy. It starts the tools from the source, through a small folder made for this, so no built package is needed.

**A loan.** In a scratch copy, the Persona is lent unchanged to a German Play that names the House as its lender. The file stays the same Git blob, and the language check passes on the Play.

**Reading.** The readings follow the operator's brief and the authorization. Every quoted error has been settled by hand, and the Casting says what stays unknown.

This acceptance covers the finished House. The Casting that brings in these briefs adds no file of the House itself, so the acceptance script does not apply to it.
