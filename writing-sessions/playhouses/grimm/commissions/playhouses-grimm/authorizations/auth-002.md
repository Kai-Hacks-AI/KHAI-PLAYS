---
title: Authorization of the session that writes Wilhelm Grimm
language: en
type: run-authorization
id: auth-002
guid: "9f3ae915-acc2-459b-a3f7-87287138dbe8"
commission: playhouses-grimm
unit: playhouses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
sessions:
  - id: W1
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: Claude Code 2.1.358
    tools:
      - Read
      - Write
      - Edit
      - Skill
    minutes: 120
    inputs:
      - path: playhouses/grimm/commissions/playhouses-grimm/author-brief-wilhelm.md
        sha256: null
      - path: patterns/tongues/position/de.md
        sha256: null
      - path: patterns/tongues/position/da.md
        sha256: null
      - path: patterns/language/process/speaking/worn.md
        sha256: null
      - path: patterns/language/process/speaking/carried.md
        sha256: null
      - path: patterns/language/process/speaking/borrowed.md
        sha256: null
      - path: patterns/language/process/writing/polished.md
        sha256: null
      - path: patterns/language/process/writing/drafted.md
        sha256: null
      - path: patterns/language/process/writing/copied.md
        sha256: null
      - path: patterns/language/process/hearing/followed.md
        sha256: null
      - path: patterns/language/process/hearing/caught.md
        sha256: null
      - path: patterns/language/process/hearing/decoded.md
        sha256: null
      - path: patterns/language/process/reading/caught.md
        sha256: null
      - path: patterns/language/process/reading/followed.md
        sha256: null
      - path: patterns/language/process/reading/deciphered.md
        sha256: null
      - path: patterns/cultures/position/culture.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/SKILL.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/choosing-material.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/persona.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/piece.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/pitch-defaults.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/pitch.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/place.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/plan.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/play.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/plot.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/position.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/process.md
        sha256: null
      - path: playmaking/opera/skills/khai-playwright/references/sourcebook.md
        sha256: null
reserve:
  writing: 1
  shared_with: auth-001
ceiling: 2
stop_rules:
  - The planned number of sessions is reached.
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - A weak text is never a reason to run again.
cost_ceiling: null
---

# Authorization of the session that writes Wilhelm Grimm

This authorization covers one session, which writes one Persona and a short text for the Sourcebook. One more is held back for a technical failure. It is shared with the other brother: whoever needs it first uses it up. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It knows nothing of any other session. It may get the output of the format checks back up to three times in the same conversation.

The Cultures file belongs to it only if that Pattern has opened by then. Otherwise the stamping leaves it out.

How the text is written is the author's choice. Nobody adds a word about style, and an invented mother tongue, dialect or accent is no reason to hand a text back.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a reading, a second version, a loan, a Play, a Performance or a Publication.

Not a content approval.
