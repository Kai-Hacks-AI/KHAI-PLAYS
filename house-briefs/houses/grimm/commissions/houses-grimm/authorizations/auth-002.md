---
title: "Authorization of the session that writes Wilhelm Grimm"
language: en
type: run-authorization
id: auth-002
guid: "099f763b-6910-51e6-9422-708c6fa2e221"
commission: houses-grimm
unit: houses/grimm
supersedes: null
definition_pin:
  repo: Kai-Hacks-AI/KHAI-PLAYS
  commit: null
evidence_pins:
  promptbook_sha256: null
  scorer_sha256: null
  harness_commit: null
start:
  way: "by hand, with the checklist chosen in #469"
  checklist: "https://github.com/Kai-Hacks-AI/KHAI-PLAYS/issues/297#issuecomment-8100653800"
  receipt: manual-receipt.json
sessions:
  - id: W2
    role: writing
    model: claude-opus-5-6
    effort: medium
    program: "Claude Code 2.1.358"
    tools: [Read, Write, Edit, Skill]
    minutes: 120
    inputs:
      - path: houses/grimm/commissions/houses-grimm/author-brief-wilhelm.md
        sha256: f91a4563eb96edf80be42db81db28012dc6b7cffce4852507419fc1240a0c27a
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
      - path: every file under playmaking/opera/skills/khai-playwright/references/
        sha256: null
reserve:
  writing: 1
  shared_with: auth-001
ceiling: 2
stop_rules:
  - "The session has ended."
  - "Wrong model, tool list or program version, a file read outside the folder, or use of the network: stop at once."
  - "A weak text is never a reason to run again."
  - "The time is used up, or the output of the checks would have to go back a fourth time."
cost_ceiling: null
---

# Authorization of the session that writes Wilhelm Grimm

This authorization covers one session, which writes the Persona of Wilhelm Grimm for the Grimm House. One more is held back for a technical failure. It is shared with the other brother: whoever needs it first uses it up. A failure must be written down before anyone reads the output, and the failed session is kept.

The Impresario operates the session on one machine. It is new and starts in an empty folder outside any repository, without web, connectors, memory or sub-agents. It knows nothing of the other brother's session. It may get the output of the format checks back up to three times in the same conversation. The checklist of #469 says how it is started, and its receipt has to pass before anyone uses the text.

**How the text is written is the author's and the House's choice.** Language of the time or of today, plain or rich: none of it is a reason to stop a session, to hand a text back or to run again. The program that checks the format gives its output back unchanged, and nobody adds a word about style.

The Skill is given as `SKILL.md` and its folder `references/`, with one hash for each file, and without its tests and evaluations.

If the program or the model can't be had, the session waits and the Owner is asked. No other model steps in. If the brief or any other fixed input changes, this authorization no longer holds and a new one is needed.

It does not cover a second version, a reading, a Play, a Performance or a Publication.

Not a content approval.
