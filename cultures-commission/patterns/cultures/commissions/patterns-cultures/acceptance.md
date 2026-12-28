---
title: "Acceptance of the Cultures Pattern"
language: en
unit: patterns/cultures
commission: patterns-cultures
expected_documents: 4
commands:
  format: node playmaking/opera/skills/khai-playwright/scripts/check-object.ts patterns/cultures/play.md patterns/cultures/position/culture.md patterns/cultures/process/cultural-change.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection patterns/cultures/play.md patterns/cultures/position/culture.md patterns/cultures/process/cultural-change.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . patterns/cultures/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope patterns
  unit: node check-unit.mjs patterns/cultures --repo . --revision <full sha> --package-dir <tools> --kind play --allow-new-form --expect-legacy-gaps 1 --no-o10 --no-other-play
  findings_link: test -f patterns/cultures/rehearsals/evaluation-1/findings.md
---

# Acceptance of the Cultures Pattern

The commands stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The play file and the two others pass the object check, with the chapters in the order of the brief.

**Language.** The three files pass the language check, and the output shows that all three were read. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs over all Patterns without an error and lists all four files of this one. A mistyped scope also ends without an error, so the list must be read. Every claim has its evidence and its heading. A publication that another work cites too has the same identifier, title, year and authors there.

**The unit.** The acceptance script passes with this folder in place. It must run on the full revision in a clean copy.

**Reading by hand.** Read for these points and quote a line for each finding:

- **No outcome is written.** No file names a correct response, a reconciliation or a list of endings. An expectation has a source and an occasion, and a choice may have a cost that isn't fixed.
- **Culture is no trait.** Nobody's act is explained by the group they belong to. No real country is the subject, and no invented practice is presented as evidence. If a file does one of these, it goes back.
- **More than one belonging is possible,** and none is declared the true one.
- **Feelings stay with the person.** They may be authored or arise, and no sentence resolves them for somebody.
- **The three files embody and the Sourcebook explains.** Quote every sentence in the three files that only guards against a misunderstanding or announces openness. It isn't a fault by itself. Several of them are.
- **The Sourcebook is true to its material.** It keeps each grade and limit, what was read and how thoroughly. Observed practice, reported practice, wished-for values and a person's convictions stay apart.
- **It stands alone.** No link leads to another Pattern, to a Persona or to a private work.

**Artistic reading.** Read the three files aloud, each as a text for the theatre in its own right. Does the Play open a possibility that a company could act on today? Does the Position let somebody stand among others, with something to gain and something to refuse? Does the Process move the way a practice moves when people keep it, bend it or let it go? Would the Position and the Process still read true if a thing carried them, such as a notice, and not a person? Written from within doesn't mean first person: an observing voice may be close to its subject. Quote for each file one passage that embodies its subject, and one that only describes it from outside, if there is one. This is a person's artistic judgement and not a count. It stands in the Casting beside the results of the commands.

**The link to the findings.** It arrives with the Casting that brings the record of the tests, and only in the Sourcebook. The last command shows that the linked file is there.

This acceptance covers the finished Pattern. The Casting that brings in these briefs adds no file of the Pattern itself, so the acceptance script does not apply to it.
