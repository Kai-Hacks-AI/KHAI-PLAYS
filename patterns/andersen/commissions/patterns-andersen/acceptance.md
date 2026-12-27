---
title: "Acceptance of the Andersen lens"
language: en
unit: patterns/andersen
commission: patterns-andersen
expected_documents: 5
commands:
  format: node playmaking/opera/skills/khai-playwright/scripts/check-object.ts patterns/andersen/play.md patterns/andersen/position/narrator.md patterns/andersen/process/telling.md patterns/andersen/pitch/andersen.md
  language:
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . --gate-detection patterns/andersen/play.md patterns/andersen/position/narrator.md patterns/andersen/process/telling.md patterns/andersen/pitch/andersen.md
    - node playmaking/opera/shared/lang-check/lang-check.mjs --root . patterns/andersen/sourcebook.md
  index: node playmaking/opera/skills/khai-dramaturg/scripts/build-lore-index.ts --repo . --revision <full sha> --scope patterns
  unit: node check-unit.mjs patterns/andersen --repo . --revision <full sha> --package-dir <tools> --kind play --allow-new-form --expect-legacy-gaps 1 --no-o10 --no-other-play
  findings_link: test -f patterns/andersen/rehearsals/evaluation-1/findings.md
---

# Acceptance of the Andersen lens

The commands stand in the front matter. The Casting records each command as it was run, the revision and the result.

**Format.** The play file and the three others pass the object check.

**Language.** The four files pass the language check, and the output shows that all four were read. It must not say `LANG_INHERIT_UNRESOLVED`, because the check still ends without an error when a file does not name its language. The Sourcebook runs separately and must show no language that differs from the one it declares. A passage that stays unclear gets one line in the Casting.

**Index.** The index runs over all Patterns without an error and lists all five files of this one. A mistyped scope also ends without an error, so the list must be read. A publication that another work cites too has the same identifier, title, year and authors there.

**The unit.** The acceptance script passes with this folder in place. It must run on the full revision in a clean copy. It starts the tools from the source, through a small folder made for this, so no built package is needed.

**Reading by hand.** A mechanism stands in one file only, and the Pitch contains no step of the telling. None of the excluded tales gives an example, a phrase or a motif to the four files. The Sourcebook accounts for the artistic choices, their origins, grounding in witnesses, restrictions and encoding, preserving what was read and what stays open without limiting invention.

**Artistic reading.** Read the four files aloud, each as a text for the theatre in its own right. Does the Play invite more than one kind of listener? Is the Position close to children and to the grown-ups who listen too, without playing Andersen himself? Does the Process move between the ordinary and the extraordinary, the small and the immense? Does the Pitch have its lightness, its cadence and its quiet sting? The voices don't have to match, and no device is required. Is each file written from within, and does the whole prose keep to what its line `voice` says? Do Taxonomy and Owner speak about the content, with the facts about the file left to the front matter? Would the Process and the Position still read true if a thing carried them, such as a letter, and not a person? Quote for each file one passage that embodies its subject, and one that only describes it from outside, if there is one. If a passage only gives instructions, quote it and say why it falls short. A voice may never move a mechanism into another file, and it may never turn a guess into a finding. Read the Sourcebook in its own register too: its prose lets the reader follow the question, the limits of the evidence and the artistic decisions, and it never dresses a guess as a finding. Quote one passage the author wrote, not a quotation from a source. This is a person's artistic judgement and not a count. It stands in the Casting beside the results of the commands.

**Old Danish.** If the author has chosen spelling or words of the time, that is not a mistake, and nobody corrects it to today's Danish. If the language check stumbles over it, the Casting names the passage and the reason. A real mistake in the language is still corrected. If the gated check fails, that is settled as the accepted rules for the check say, before the acceptance and never by passing over it.

**The link to the findings.** It arrives with the Casting that brings the record of the tests, and only in the Sourcebook. The last command shows that the linked file is there.

This acceptance covers the finished Pattern. The Casting that brings in these briefs adds no file of the Pattern itself, so the acceptance script does not apply to it.
